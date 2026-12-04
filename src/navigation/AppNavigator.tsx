import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StyleSheet, View } from 'react-native';

import CareScreen from '@/features/care/screens/CareScreen';
import HomeScreen from '@/features/home/screens/HomeScreen';
import WelcomeVideo from '@/features/home/components/WelcomeVideo/WelcomeVideo';
import PlanScreen from '@/features/plan/screens/PlanScreen';
import RecordScreen from '@/features/record/screens/RecordScreen';
import ToDoScreen from '@/features/todo/screens/ToDoScreen';
import GlassTabBar from '@/shared/components/GlassTabBar/GlassTabBar';

import type { AppTabParamList } from './types';

const Tab = createBottomTabNavigator<AppTabParamList>();

type Props = {
  /** The welcome video popup, over Home the first time the patient arrives. */
  showWelcome: boolean;
  onWelcomeClose: () => void;
};

export default function AppNavigator({ showWelcome, onWelcomeClose }: Props) {
  return (
    <View style={styles.fill}>
      {/* Home is the first tab. The custom bar floats over the screens, so they run beneath it. */}
      <Tab.Navigator
        initialRouteName="Home"
        tabBar={(props) => <GlassTabBar {...props} />}
        screenOptions={{ headerShown: false }}>
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="ToDo" component={ToDoScreen} />
        <Tab.Screen name="Record" component={RecordScreen} />
        <Tab.Screen name="Plan" component={PlanScreen} />
        <Tab.Screen name="Care" component={CareScreen} />
      </Tab.Navigator>
      {showWelcome ? <WelcomeVideo onClose={onWelcomeClose} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
