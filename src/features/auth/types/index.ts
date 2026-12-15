import type { AccountStatus } from '@/shared/types/account';

export type ActivationRequest = {
  email: string;
  dateOfBirth: string; // MM/DD/YYYY
  code: string; // 6 digits
};

/** Where a verified invitation leads. */
export type ActivationResult =
  /** A new patient: create a password, sending this token with it. */
  | { next: 'createPassword'; activationToken: string }
  /**
   * The invitation belongs to a login that already exists (e.g. from another practice): the
   * server signed the patient in. `status` says where they belong (setup step, consent or Home).
   */
  | { next: 'done'; status: AccountStatus };

/** Where a password leads. */
export type SignInResult =
  /** Signed in (Create password needs no code: the invitation code proved the email). */
  | { next: 'done'; status: AccountStatus }
  /** A code was emailed: enter it on the 2FA screen, sending this token with it. */
  | { next: 'code'; mfaToken: string };

/** The server refused, and the message is fit to show the patient as it is. */
export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthError';
  }
}

/** The invitation details don't match (email, date of birth or code: the server won't say which). */
export class ActivationError extends AuthError {
  constructor(message: string) {
    super(message);
    this.name = 'ActivationError';
  }
}

export class InvalidCredentialsError extends AuthError {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidCredentialsError';
  }
}

/** The new password breaks a server rule. The message goes under the password field. */
export class PasswordRejectedError extends AuthError {
  constructor(message: string) {
    super(message);
    this.name = 'PasswordRejectedError';
  }
}

/** The 2FA code is wrong. */
export class CodeError extends AuthError {
  constructor(message: string) {
    super(message);
    this.name = 'CodeError';
  }
}

/** The step's token expired or ran out of attempts: the patient must start the step again. */
export class StepExpiredError extends AuthError {
  constructor(message: string) {
    super(message);
    this.name = 'StepExpiredError';
  }
}

/** Change password was refused: which field the message belongs under, and what it says. */
export class ChangePasswordError extends Error {
  constructor(
    message: string,
    readonly field: 'current' | 'password',
  ) {
    super(message);
    this.name = 'ChangePasswordError';
  }
}
