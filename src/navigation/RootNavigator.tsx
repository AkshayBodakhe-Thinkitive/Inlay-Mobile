import { useState } from 'react';

import AppNavigator from './AppNavigator';
import AuthNavigator from './AuthNavigator';
import OnboardingNavigator from './OnboardingNavigator';

type Session = 'signedOut' | 'onboarding' | 'ready';

// Placeholder until the auth store exists: swap this state for the real session.
// Mock mode sends every sign-in through onboarding; a real isNewPatient flag replaces that.
export default function RootNavigator() {
  const [session, setSession] = useState<Session>('signedOut');
  // Finishing setup is the patient's first arrival on Home, so the welcome video shows then.
  // TODO: remember that it was seen once there is somewhere to store it ("closed for good").
  const [welcome, setWelcome] = useState(false);

  if (session === 'ready') {
    return <AppNavigator showWelcome={welcome} onWelcomeClose={() => setWelcome(false)} />;
  }
  if (session === 'onboarding') {
    return (
      <OnboardingNavigator
        onDone={() => {
          setWelcome(true);
          setSession('ready');
        }}
      />
    );
  }
  return <AuthNavigator onSignIn={() => setSession('onboarding')} />;
}
