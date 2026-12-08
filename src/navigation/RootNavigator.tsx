import { useState } from 'react';

import { clearQueryCache } from '@/shared/api/queryClient';
import { SessionProvider } from '@/shared/context/SessionContext';
import { clearSession, loadSession, saveSession } from '@/shared/services/sessionStore';

import AppNavigator from './AppNavigator';
import AuthNavigator from './AuthNavigator';
import OnboardingNavigator from './OnboardingNavigator';

type Session = 'signedOut' | 'onboarding' | 'ready';

// Placeholder until the auth store exists: swap this state for the real session.
// Mock mode sends every sign-in through onboarding; a real isNewPatient flag replaces that.
// TEMPORARY: the step is saved (sessionStore), so a relaunch stays signed in until Log out.
export default function RootNavigator() {
  const [session, setSession] = useState<Session>(() => loadSession() ?? 'signedOut');
  // Finishing setup is the patient's first arrival on Home, so the welcome video shows then.
  // TODO: remember that it was seen once there is somewhere to store it ("closed for good").
  const [welcome, setWelcome] = useState(false);

  const go = (next: Session) => {
    if (next === 'signedOut') clearSession();
    else saveSession(next);
    setSession(next);
  };

  const signOut = () => {
    clearQueryCache();
    setWelcome(false);
    go('signedOut');
  };

  if (session === 'ready') {
    return (
      <SessionProvider value={{ signOut }}>
        <AppNavigator showWelcome={welcome} onWelcomeClose={() => setWelcome(false)} />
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
  return <AuthNavigator onSignIn={() => go('onboarding')} />;
}
