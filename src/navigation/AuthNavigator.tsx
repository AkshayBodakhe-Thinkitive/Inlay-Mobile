import { createNativeStackNavigator } from '@react-navigation/native-stack';

import ActivateAccountScreen from '@/features/auth/screens/ActivateAccountScreen';
import ForgotPasswordScreen from '@/features/auth/screens/ForgotPasswordScreen';
import LoginScreen from '@/features/auth/screens/LoginScreen';
import ResetPasswordScreen from '@/features/auth/screens/ResetPasswordScreen';
import SetPasswordScreen from '@/features/auth/screens/SetPasswordScreen';
import TwoFactorScreen from '@/features/auth/screens/TwoFactorScreen';
import type { AccountStatus } from '@/shared/types/account';

import type { AuthStackParamList } from './types';

const Stack = createNativeStackNavigator<AuthStackParamList>();

type Props = {
  /** Someone has signed in on this device before: open at Sign in instead of Activate. */
  returning: boolean;
  /** Signed in. `status` says where the patient belongs: a setup step, consent, or Home. */
  onSignedIn: (status: AccountStatus) => void;
};

/*
 *   New install:  Activate -> Create password -> setup (an existing login: Activate -> signed in)
 *   Returning:    Sign in -> 2FA code (every time) -> where the backend says
 *   Forgotten:    Sign in -> Forgot password -> Reset password -> Sign in
 */
export default function AuthNavigator({ returning, onSignedIn }: Props) {
  return (
    <Stack.Navigator
      initialRouteName={returning ? 'Login' : 'Activate'}
      screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Activate">
        {(props) => <ActivateAccountScreen {...props} onSignIn={onSignedIn} />}
      </Stack.Screen>
      <Stack.Screen name="SetPassword">
        {(props) => <SetPasswordScreen {...props} onSignIn={onSignedIn} />}
      </Stack.Screen>
      <Stack.Screen name="Login">
        {(props) => <LoginScreen {...props} onSignIn={onSignedIn} />}
      </Stack.Screen>
      <Stack.Screen name="TwoFactor">
        {(props) => <TwoFactorScreen {...props} onSignIn={onSignedIn} />}
      </Stack.Screen>
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
    </Stack.Navigator>
  );
}
