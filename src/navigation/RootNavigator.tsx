import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import FaceIdLock from '@/features/auth/components/FaceIdLock/FaceIdLock';
import SessionExpiredScreen from '@/features/auth/screens/SessionExpiredScreen';
import { logOut } from '@/features/auth/services/authService';
import { apiError } from '@/shared/api/apiError';
import { onConsentRequired } from '@/shared/api/consentGate';
import { clearQueryCache } from '@/shared/api/queryClient';
import { onSessionExpired } from '@/shared/api/tokenRefresh';
import { Colors } from '@/shared/constants/colors';
import { SessionProvider } from '@/shared/context/SessionContext';
import { setFaceIdSetting } from '@/shared/hooks/useFaceIdSetting';
import { getAccountStatus } from '@/shared/services/accountService';
import { loadSession, saveSession, type SavedSession } from '@/shared/services/sessionStore';
import type { AccountStatus, OnboardingStep } from '@/shared/types/account';

import AppNavigator from './AppNavigator';
import AuthNavigator from './AuthNavigator';
import OnboardingNavigator from './OnboardingNavigator';

/*
 * `checking`: a relaunch while signed in, asking the backend where the patient belongs.
 * `consents`: setup is done but a legal document changed, so only the consent screen shows.
 * `expired`: the session couldn't be renewed, so the patient was signed out (Session expired).
 */
type Session = 'checking' | 'signedOut' | 'onboarding' | 'consents' | 'ready' | 'expired';

/** Where a signed-in patient belongs, from the sign-in answer or GET /user/profile/. */
function landing(status: AccountStatus): { session: Session; step?: OnboardingStep } {
  if (!status.onboardingDone) return { session: 'onboarding', step: status.step ?? 'confirm_details' };
  if (status.pendingConsents.length > 0) return { session: 'consents' };
  return { session: 'ready' };
}

/** What a relaunch remembers. Consents saves `ready`: the launch check asks the backend again. */
function remembered(session: Session): SavedSession {
  if (session === 'onboarding') return 'onboarding';
  if (session === 'consents' || session === 'ready') return 'ready';
  return 'returning';
}

// TEMPORARY: the step is saved (sessionStore), so a relaunch stays signed in until Log out.
export default function RootNavigator() {
  const [saved] = useState(loadSession);
  const [session, setSession] = useState<Session>(
    saved === 'onboarding' || saved === 'ready' ? 'checking' : 'signedOut',
  );
  // The setup screen to open: the backend works it out, so a killed app resumes in the right place.
  const [step, setStep] = useState<OnboardingStep>('confirm_details');
  // Anyone signed in here before (saved anything) gets Sign in, not Activate, when signed out.
  const [returning, setReturning] = useState(saved !== null);
  // Finishing setup is the patient's first arrival on Home, so the welcome video shows then.
  // TODO: remember that it was seen once there is somewhere to store it ("closed for good").
  const [welcome, setWelcome] = useState(false);

  const go = (next: Session) => {
    saveSession(remembered(next));
    setSession(next);
  };

  const land = (status: AccountStatus) => {
    const where = landing(status);
    if (where.step) setStep(where.step);
    go(where.session);
  };

  // A relaunch while signed in: open where the backend says. A refused session opens Sign in;
  // offline (or the server down), the saved step opens instead.
  useEffect(() => {
    if (session !== 'checking') return;
    let active = true;
    getAccountStatus()
      .then((status) => {
        if (!active) return;
        const where = landing(status);
        if (where.step) setStep(where.step);
        saveSession(remembered(where.session));
        setSession(where.session);
      })
      .catch((e: unknown) => {
        if (!active) return;
        const next: Session =
          apiError(e)?.status === 401 ? 'signedOut' : saved === 'ready' ? 'ready' : 'onboarding';
        saveSession(remembered(next));
        setSession(next);
      });
    return () => {
      active = false;
    };
  }, [session, saved]);

  const signOut = () => {
    void logOut(); // forgets the tokens, then ends the session on the server (never throws)
    clearQueryCache();
    setFaceIdSetting(false); // the next person to sign in here starts with Face ID off
    setWelcome(false);
    setReturning(true);
    go('signedOut');
  };

  // The refresh token was refused (expired or revoked): the tokens are already forgotten.
  // Show Session expired over whatever was open; a relaunch opens Sign in.
  useEffect(
    () =>
      onSessionExpired(() => {
        clearQueryCache();
        setFaceIdSetting(false);
        saveSession('returning');
        setWelcome(false);
        setReturning(true);
        setSession((current) => (current === 'signedOut' ? current : 'expired'));
      }),
    [],
  );

  // A new version of a legal document was published while the app was open: the patient calls
  // answer 403 consent_required until it is accepted, so show the consent screen.
  useEffect(
    () => onConsentRequired(() => setSession((current) => (current === 'ready' ? 'consents' : current))),
    [],
  );

  if (session === 'checking') return <View style={styles.blank} />;
  if (session === 'expired') {
    return (
      <SessionExpiredScreen
        onSignIn={() => {
          setReturning(true); // someone signed in here, so Sign in, not Activate
          go('signedOut');
        }}
      />
    );
  }
  if (session === 'ready') {
    return (
      <SessionProvider value={{ signOut }}>
        {/* Covers the app while "Face ID to open the app" is on; the password is the fallback. */}
        <FaceIdLock onUsePassword={signOut}>
          <AppNavigator showWelcome={welcome} onWelcomeClose={() => setWelcome(false)} />
        </FaceIdLock>
      </SessionProvider>
    );
  }
  if (session === 'consents') {
    return <OnboardingNavigator key="consents" consentsOnly onDone={() => go('ready')} />;
  }
  if (session === 'onboarding') {
    return (
      <OnboardingNavigator
        key="onboarding"
        start={step}
        onDone={() => {
          setWelcome(true);
          go('ready');
        }}
      />
    );
  }
  return <AuthNavigator returning={returning} onSignedIn={land} />;
}

const styles = StyleSheet.create({
  blank: { flex: 1, backgroundColor: Colors.surface },
});
