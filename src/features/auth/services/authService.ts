import { apiError } from '@/shared/api/apiError';
import { authChangePasswordCreate } from '@/shared/api/generated/clients/authChangePasswordCreate';
import { authForgotPasswordCreate } from '@/shared/api/generated/clients/authForgotPasswordCreate';
import { authLogoutCreate } from '@/shared/api/generated/clients/authLogoutCreate';
import { authPatientActivateCreate } from '@/shared/api/generated/clients/authPatientActivateCreate';
import { authPatientActivatePasswordCreate } from '@/shared/api/generated/clients/authPatientActivatePasswordCreate';
import { authPatientSignInCreate } from '@/shared/api/generated/clients/authPatientSignInCreate';
import { authResetPasswordCreate } from '@/shared/api/generated/clients/authResetPasswordCreate';
import { authTwoFactorCodeCreate } from '@/shared/api/generated/clients/authTwoFactorCodeCreate';
import { authTwoFactorVerifyCreate } from '@/shared/api/generated/clients/authTwoFactorVerifyCreate';
import type { AuthResult } from '@/shared/api/generated/types/AuthResult';
import type { ErrorEnvelope } from '@/shared/api/generated/types/ErrorEnvelope';
import type { SessionTokens } from '@/shared/api/generated/types/SessionTokens';
import { USE_MOCK_AUTH } from '@/shared/config/env';
import { getMockAccountStatus, setMockOnboardingStep } from '@/shared/mock/accountMocks';
import { toAccountStatus } from '@/shared/services/accountService';
import { clearTokens, getRefreshToken, saveTenant, saveTokens } from '@/shared/services/tokenStore';
import type { AccountStatus } from '@/shared/types/account';
import { delay } from '@/shared/utils/delay';
import { toIsoDate } from '@/shared/utils/date';

import { MOCK_ACTIVATION_TOKEN, MOCK_MFA_TOKEN, MOCK_PATIENT, mockAccount } from '../mock/authMocks';
import {
  ActivationError,
  AuthError,
  ChangePasswordError,
  CodeError,
  InvalidCredentialsError,
  PasswordRejectedError,
  StepExpiredError,
  type ActivationRequest,
  type ActivationResult,
  type SignInResult,
} from '../types';

/*
 * Patient sign-in against the core-service API (patient-app-login in its schema):
 *
 *   first time:  activate (AUTH-01) -> create password (AUTH-02), which signs the patient in
 *                (an invitation for an existing login signs in at activate already)
 *   returning:   sign in (AUTH-03) -> 2FA code (AUTH-04), at every sign-in: patients never get
 *                a "trust this device" option
 *   forgotten:   email a reset code (AUTH-07) -> new password with the code (AUTH-08) -> sign in
 *
 * Each step that leads on returns a short-lived token for the next one. Every signed-in answer
 * carries `onboarding` and `pending_consents`, returned here as an AccountStatus: RootNavigator
 * opens the setup step, the consent screen or Home from it.
 *
 * Sign-in checks USE_MOCK_AUTH, so it can run against the backend while the rest of the app
 * stays on sample data. In mock mode nothing touches the network.
 */

/** Step 1: checks the invitation (email, date of birth, the code it emailed). */
export async function activateAccount(request: ActivationRequest): Promise<ActivationResult> {
  if (USE_MOCK_AUTH) {
    await delay(800);
    const matches =
      request.email.trim().toLowerCase() === MOCK_PATIENT.email &&
      request.dateOfBirth === MOCK_PATIENT.dateOfBirth &&
      request.code === MOCK_PATIENT.code;
    if (!matches) throw new ActivationError(ACTIVATION_FAILED);
    return { next: 'createPassword', activationToken: MOCK_ACTIVATION_TOKEN };
  }

  let result: AuthResult;
  try {
    result = await authPatientActivateCreate({
      body: {
        email: request.email.trim(),
        date_of_birth: toIsoDate(request.dateOfBirth),
        code: request.code,
      },
    });
  } catch (e) {
    const error = apiError(e);
    if (error?.code === 'invalid_code') throw new ActivationError(say(error, ACTIVATION_FAILED));
    throw refusal(error) ?? e;
  }

  if (result.status === 'password_setup_required' && result.activation_token) {
    return { next: 'createPassword', activationToken: result.activation_token };
  }
  // An existing Inlay login (e.g. from another practice): the server signed the patient in.
  if (result.status === 'authenticated') return { next: 'done', status: await keepSession(result) };
  throw new AuthError(SOMETHING_WRONG);
}

/** Step 2: sets the password, which activates the account and signs the patient in. */
export async function setPassword(activationToken: string, password: string): Promise<SignInResult> {
  if (USE_MOCK_AUTH) {
    await delay(600);
    mockAccount.password = password; // the updated account, kept in memory for this session
    setMockOnboardingStep('confirm_details'); // a new account starts setup at "Is this you?"
    return { next: 'done', status: getMockAccountStatus() };
  }

  let result: AuthResult;
  try {
    result = await authPatientActivatePasswordCreate({
      body: { activation_token: activationToken, password },
    });
  } catch (e) {
    const error = apiError(e);
    if (error?.status === 401) throw new StepExpiredError(say(error, ACTIVATION_EXPIRED));
    const rule = error?.errors.find((item) => item.field === 'password')?.message;
    if (rule) throw new PasswordRejectedError(rule);
    throw refusal(error) ?? e;
  }

  return nextStep(result);
}

/** Step 3: checks the email and password. Usually leads to a 2FA code. */
export async function signIn(email: string, password: string): Promise<SignInResult> {
  if (USE_MOCK_AUTH) {
    await delay(800);
    if (email.trim().toLowerCase() !== MOCK_PATIENT.email || password !== mockAccount.password) {
      throw new InvalidCredentialsError(SIGN_IN_FAILED);
    }
    return { next: 'code', mfaToken: MOCK_MFA_TOKEN };
  }

  // No organization ID (the patient app) and no device token: the code is asked every time.
  let result: AuthResult;
  try {
    result = await authPatientSignInCreate({
      body: {
        email: email.trim(),
        password,
        remember_me: true, // a phone stays signed in until Log out
      },
    });
  } catch (e) {
    const error = apiError(e);
    if (error?.code === 'invalid_credentials') {
      throw new InvalidCredentialsError(say(error, SIGN_IN_FAILED));
    }
    throw refusal(error) ?? e;
  }

  return nextStep(result);
}

/** Step 4: checks the emailed 2FA code and signs the patient in. Says where they belong. */
export async function verifyCode(mfaToken: string, code: string): Promise<AccountStatus> {
  if (USE_MOCK_AUTH) {
    await delay(700);
    if (code !== MOCK_PATIENT.code) throw new CodeError(WRONG_CODE);
    return getMockAccountStatus();
  }

  let result: AuthResult;
  try {
    result = await authTwoFactorVerifyCreate({ body: { mfa_token: mfaToken, code } });
  } catch (e) {
    const error = apiError(e);
    if (error?.code === 'invalid_code') throw new CodeError(say(error, WRONG_CODE));
    if (error?.status === 401) throw new StepExpiredError(say(error, CODE_EXPIRED));
    throw refusal(error) ?? e;
  }

  if (result.status !== 'authenticated') throw new AuthError(SOMETHING_WRONG);
  return keepSession(result);
}

/** Emails a new 2FA code. The server answers the same whether or not one went out (cooldown). */
export async function resendCode(mfaToken: string) {
  if (USE_MOCK_AUTH) {
    await delay(500);
    return;
  }

  try {
    await authTwoFactorCodeCreate({ body: { mfa_token: mfaToken } });
  } catch (e) {
    const error = apiError(e);
    if (error?.status === 401) throw new StepExpiredError(say(error, CODE_EXPIRED));
    throw refusal(error) ?? e;
  }
}

/**
 * Forgot password, step 1 (AUTH-07): emails a 6-digit reset code. The server answers the same
 * whether or not the email has an account, so the app always moves on to the code screen.
 * Also the "Resend code" on that screen.
 */
export async function requestPasswordReset(email: string) {
  if (USE_MOCK_AUTH) {
    await delay(700);
    return;
  }

  try {
    // A blank organization_id (the default) means the patient app.
    await authForgotPasswordCreate({ body: { email: email.trim() } });
  } catch (e) {
    throw refusal(apiError(e)) ?? e;
  }
}

/** Forgot password, step 2 (AUTH-08): the emailed code and the new password. Then: sign in. */
export async function resetPassword(email: string, code: string, newPassword: string) {
  if (USE_MOCK_AUTH) {
    await delay(800);
    if (code !== MOCK_PATIENT.code) throw new CodeError(WRONG_RESET_CODE);
    mockAccount.password = newPassword;
    return;
  }

  try {
    await authResetPasswordCreate({
      body: { email: email.trim(), code, new_password: newPassword },
    });
  } catch (e) {
    const error = apiError(e);
    const rule = error?.errors.find((item) => item.field === 'new_password')?.message;
    if (rule) throw new PasswordRejectedError(rule);
    if (error?.code === 'invalid_code') throw new CodeError(say(error, WRONG_RESET_CODE));
    throw refusal(error) ?? e;
  }
}

/**
 * Log out (AUTH-09): forgets this phone's session at once, then asks the server to end it.
 * Never fails: a missed server call only leaves a session that expires by itself.
 */
export async function logOut() {
  const refresh = await getRefreshToken();
  await clearTokens();
  if (USE_MOCK_AUTH || !refresh) return;
  try {
    await authLogoutCreate({ body: { refresh } });
  } catch {
    // Offline or already ended.
  }
}

/**
 * Changes a signed-in patient's password (AUTH-10). The server ends the old session and returns a
 * new one, which is kept, so this device stays signed in.
 */
export async function changePassword(currentPassword: string, newPassword: string) {
  if (USE_MOCK_AUTH) {
    await delay(700);
    if (currentPassword !== mockAccount.password) {
      throw new ChangePasswordError(WRONG_CURRENT, 'current');
    }
    if (newPassword === currentPassword) throw new ChangePasswordError(SAME_PASSWORD, 'password');
    mockAccount.password = newPassword;
    return;
  }

  let tokens: SessionTokens;
  try {
    tokens = await authChangePasswordCreate({
      body: { current_password: currentPassword, new_password: newPassword },
      // The schema lists no security for this signed-in call, so the token is asked for here.
      security: [{ type: 'http', scheme: 'bearer' }],
    });
  } catch (e) {
    const error = apiError(e);
    if (error?.code === 'wrong_password' || error?.code === 'invalid_credentials') {
      throw new ChangePasswordError(say(error, WRONG_CURRENT), 'current');
    }
    if (error?.code === 'same_password') throw new ChangePasswordError(say(error, SAME_PASSWORD), 'password');
    const field = error?.errors.find((item) => item.field === 'new_password' || item.field === 'current_password');
    if (field) throw new ChangePasswordError(field.message, field.field === 'new_password' ? 'password' : 'current');
    throw refusal(error) ?? e;
  }
  await saveTokens(tokens);
}

/** Signed in (tokens kept), or a 2FA code to enter first. */
async function nextStep(result: AuthResult): Promise<SignInResult> {
  if (result.status === 'mfa_required' && result.mfa_token) {
    return { next: 'code', mfaToken: result.mfa_token };
  }
  if (result.status === 'authenticated') return { next: 'done', status: await keepSession(result) };
  // mfa_setup_required is the staff authenticator-app setup: patients get emailed codes.
  throw new AuthError(TWO_FACTOR_SETUP);
}

/**
 * Keeps the tokens and practice of a signed-in result (the practice goes in the Tenant-Name
 * header of every patient call), and returns where the patient belongs.
 */
async function keepSession(result: AuthResult): Promise<AccountStatus> {
  if (!result.access || !result.refresh) throw new AuthError(SOMETHING_WRONG);
  await saveTokens({ access: result.access, refresh: result.refresh });
  if (result.user?.organization_id) await saveTenant(result.user.organization_id);
  return toAccountStatus(result.onboarding, result.pending_consents);
}

/**
 * What to tell the patient about a refusal: the server's own `detail` when it sent one, else
 * our wording for that case. An error body without a detail never leaves the patient with nothing.
 */
function say(error: ErrorEnvelope, fallback: string) {
  return error.detail || fallback;
}

/**
 * Any other refusal from the server, as an error with a message to show. Undefined when there
 * was no server answer at all (offline, timeout): the caller rethrows and the screen shows its
 * generic "Something went wrong".
 */
function refusal(error: ErrorEnvelope | undefined): AuthError | undefined {
  if (!error) return undefined;
  switch (error.code) {
    case 'throttled':
    case 'too_many_attempts':
      return new AuthError(say(error, TOO_MANY));
    case 'patient_in_other_practice':
      return new ActivationError(say(error, OTHER_PRACTICE));
    case 'account_deactivated':
    case 'patient_inactive':
    case 'patient_app_disabled':
      return new AuthError(say(error, ACCOUNT_OFF));
    default:
      return new AuthError(say(error, SOMETHING_WRONG));
  }
}

const ACTIVATION_FAILED =
  'We couldn’t verify those details. Check your invitation email and try again.';
const ACTIVATION_EXPIRED =
  'This step timed out. Go back and enter your invitation details again.';
const SIGN_IN_FAILED = 'That email and password don’t match our records.';
const WRONG_CODE = 'That code isn’t right. Check the email and try again.';
const WRONG_RESET_CODE = 'That code isn’t right or has expired. Check the email, or send a new code.';
const CODE_EXPIRED = 'This code has expired. Sign in again to get a new one.';
const TOO_MANY = 'Too many tries. Wait a few minutes, then try again.';
const OTHER_PRACTICE =
  'This invitation is for another practice. Contact your practice for a new one.';
const ACCOUNT_OFF = 'Your account isn’t active. Contact your practice for help.';
const TWO_FACTOR_SETUP =
  'Your account needs two-step verification set up. Contact your practice for help.';
const SOMETHING_WRONG = 'Something went wrong. Please try again.';
const WRONG_CURRENT = 'That isn’t your current password.';
const SAME_PASSWORD = 'Choose a password you haven’t used for this account.';
