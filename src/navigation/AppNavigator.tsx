import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StyleSheet, View } from 'react-native';

import BiomarkerScreen from '@/features/record/screens/BiomarkerScreen';
import MedicationsScreen from '@/features/record/screens/MedicationsScreen';
import MedicineScreen from '@/features/record/screens/MedicineScreen';
import RecordItemScreen from '@/features/record/screens/RecordItemScreen';
import ReportScreen from '@/features/record/screens/ReportScreen';
import TimelineScreen from '@/features/record/screens/TimelineScreen';
import CareScreen from '@/features/care/screens/CareScreen';
import HomeScreen from '@/features/home/screens/HomeScreen';
import WelcomeVideo from '@/features/home/components/WelcomeVideo/WelcomeVideo';
import NotificationsScreen from '@/features/notifications/screens/NotificationsScreen';
import PlanScreen from '@/features/plan/screens/PlanScreen';
import AccessScreen from '@/features/profile/screens/AccessScreen';
import ProfileScreen from '@/features/profile/screens/ProfileScreen';
import RecordScreen from '@/features/record/screens/RecordScreen';
import ToDoScreen from '@/features/todo/screens/ToDoScreen';
import GlassTabBar from '@/shared/components/GlassTabBar/GlassTabBar';

import type { AppStackParamList, AppTabParamList } from './types';

const Tab = createBottomTabNavigator<AppTabParamList>();
const Stack = createNativeStackNavigator<AppStackParamList>();

type Props = {
  /** The welcome video popup, over Home the first time the patient arrives. */
  showWelcome: boolean;
  onWelcomeClose: () => void;
};

function Tabs() {
  return (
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
  );
}

export default function AppNavigator({ showWelcome, onWelcomeClose }: Props) {
  return (
    <View style={styles.fill}>
      {/* Home is the first tab. The custom bar floats over the screens, so they run beneath it.
          Pages like a biomarker open over the tabs, with no tab bar. */}
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Tabs" component={Tabs} />
        <Stack.Screen name="Biomarker" component={BiomarkerScreen} />
        <Stack.Screen name="Report" component={ReportScreen} />
        <Stack.Screen name="RecordItem" component={RecordItemScreen} />
        <Stack.Screen name="Medications" component={MedicationsScreen} />
        <Stack.Screen name="Medicine" component={MedicineScreen} />
        <Stack.Screen name="Timeline" component={TimelineScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="Access" component={AccessScreen} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
      </Stack.Navigator>
      {showWelcome ? <WelcomeVideo onClose={onWelcomeClose} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
