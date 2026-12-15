import { createNativeStackNavigator } from '@react-navigation/native-stack';

import AboutYouScreen from '@/features/onboarding/screens/AboutYouScreen';
import BuildRecordScreen from '@/features/onboarding/screens/BuildRecordScreen';
import ConnectRecordsScreen from '@/features/onboarding/screens/ConnectRecordsScreen';
import ConsentScreen from '@/features/onboarding/screens/ConsentScreen';
import UpdatesAboutCareScreen from '@/features/onboarding/screens/UpdatesAboutCareScreen';
import WhatMattersMostScreen from '@/features/onboarding/screens/WhatMattersMostScreen';
import YourWhyScreen from '@/features/onboarding/screens/YourWhyScreen';
import type { OnboardingStep } from '@/shared/types/account';

import type { OnboardingStackParamList } from './types';

const Stack = createNativeStackNavigator<OnboardingStackParamList>();

/** The screen for each backend setup step (YourWhy and WhatMattersMost are app-only). */
const STEP_SCREEN: Record<OnboardingStep, keyof OnboardingStackParamList> = {
  confirm_details: 'AboutYou',
  consent: 'Consent',
  connect_records: 'ConnectRecords',
  care_updates: 'UpdatesAboutCare',
  building_record: 'BuildRecord',
};

type Props = {
  /** The step the backend says is next: a relaunch or a later sign-in resumes there. */
  start?: OnboardingStep;
  /** Setup is done, but a legal document changed: only the consent screen, then Home. */
  consentsOnly?: boolean;
  onDone: () => void;
};

export default function OnboardingNavigator({ start = 'confirm_details', consentsOnly, onDone }: Props) {
  if (consentsOnly) {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Consent" initialParams={{ updateOnly: true }}>
          {(props) => <ConsentScreen {...props} onAccepted={onDone} />}
        </Stack.Screen>
      </Stack.Navigator>
    );
  }

  return (
    <Stack.Navigator initialRouteName={STEP_SCREEN[start]} screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AboutYou" component={AboutYouScreen} />
      <Stack.Screen name="Consent" component={ConsentScreen} />
      <Stack.Screen name="ConnectRecords" component={ConnectRecordsScreen} />
      <Stack.Screen name="UpdatesAboutCare" component={UpdatesAboutCareScreen} />
      <Stack.Screen name="YourWhy" component={YourWhyScreen} />
      {/* Fades in rather than sliding, and can't be swiped away: leaving would restart the build. */}
      <Stack.Screen
        name="BuildRecord"
        options={{ animation: 'fade', animationDuration: 400, gestureEnabled: false }}>
        {(props) => <BuildRecordScreen {...props} onDone={onDone} />}
      </Stack.Screen>
      <Stack.Screen name="WhatMattersMost" component={WhatMattersMostScreen} />
    </Stack.Navigator>
  );
}
