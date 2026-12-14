import { useEffect, useState } from 'react';

import FaceIdLock from '@/features/auth/components/FaceIdLock/FaceIdLock';
import SessionExpiredScreen from '@/features/auth/screens/SessionExpiredScreen';
import { logOut } from '@/features/auth/services/authService';
import { clearQueryCache } from '@/shared/api/queryClient';
import { onSessionExpired } from '@/shared/api/tokenRefresh';
import { SessionProvider } from '@/shared/context/SessionContext';
import { setFaceIdSetting } from '@/shared/hooks/useFaceIdSetting';
import { loadSession, saveSession } from '@/shared/services/sessionStore';

import AppNavigator from './AppNavigator';
import AuthNavigator from './AuthNavigator';
import OnboardingNavigator from './OnboardingNavigator';

/** `expired`: the session couldn't be renewed, so the patient was signed out (Session expired). */
type Session = 'signedOut' | 'onboarding' | 'ready' | 'expired';

// Activation leads into first-time setup; a sign-in goes straight to Home.
// TODO: send a returning patient who never finished setup back into it, once the backend says so.
// TEMPORARY: the step is saved (sessionStore), so a relaunch stays signed in until Log out.
export default function RootNavigator() {
  const [saved] = useState(loadSession);
  const [session, setSession] = useState<Session>(
    saved === 'onboarding' || saved === 'ready' ? saved : 'signedOut',
  );
  // Anyone signed in here before (saved anything) gets Sign in, not Activate, when signed out.
  const [returning, setReturning] = useState(saved !== null);
  // Finishing setup is the patient's first arrival on Home, so the welcome video shows then.
  // TODO: remember that it was seen once there is somewhere to store it ("closed for good").
  const [welcome, setWelcome] = useState(false);

  const go = (next: Session) => {
    saveSession(next === 'signedOut' || next === 'expired' ? 'returning' : next);
    setSession(next);
  };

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
  if (session === 'onboarding') {
    return (
      <OnboardingNavigator
        onDone={() => {
          setWelcome(true);
          go('ready');
        }}
      />
    );
  }
  return (
    <AuthNavigator
      returning={returning}
      onSignedIn={(firstTime) => go(firstTime ? 'onboarding' : 'ready')}
    />
  );
}
