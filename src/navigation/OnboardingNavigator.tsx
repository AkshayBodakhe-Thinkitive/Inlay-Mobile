import { createNativeStackNavigator } from '@react-navigation/native-stack';

import AboutYouScreen from '@/features/onboarding/screens/AboutYouScreen';
import BuildRecordScreen from '@/features/onboarding/screens/BuildRecordScreen';
import ConnectRecordsScreen from '@/features/onboarding/screens/ConnectRecordsScreen';
import ConsentScreen from '@/features/onboarding/screens/ConsentScreen';
import UpdatesAboutCareScreen from '@/features/onboarding/screens/UpdatesAboutCareScreen';
import WhatMattersMostScreen from '@/features/onboarding/screens/WhatMattersMostScreen';
import YourWhyScreen from '@/features/onboarding/screens/YourWhyScreen';

import type { OnboardingStackParamList } from './types';

const Stack = createNativeStackNavigator<OnboardingStackParamList>();

type Props = { onDone: () => void };

export default function OnboardingNavigator({ onDone }: Props) {
  return (
    <Stack.Navigator initialRouteName="AboutYou" screenOptions={{ headerShown: false }}>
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
