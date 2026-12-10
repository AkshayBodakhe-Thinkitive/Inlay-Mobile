import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type AuthStackParamList = {
  Activate: undefined;
  SetPassword: { email: string };
  Login: { created?: boolean; email?: string } | undefined;
};

export type OnboardingStackParamList = {
  AboutYou: undefined;
  Consent: undefined;
  ConnectRecords: undefined;
  UpdatesAboutCare: undefined;
  YourWhy: undefined;
  BuildRecord: undefined;
};

export type AppTabParamList = {
  Home: undefined;
  ToDo: undefined;
  Record: undefined;
  Plan: undefined;
  Care: undefined;
};

export type AuthScreenProps<T extends keyof AuthStackParamList> = NativeStackScreenProps<
  AuthStackParamList,
  T
>;

/** Pages opened over the tabs (the tab bar is hidden on them), plus the tabs themselves. */
export type AppStackParamList = {
  /** A tab can be named: navigate('Tabs', { screen: 'Plan' }). */
  Tabs: NavigatorScreenParams<AppTabParamList> | undefined;
  Biomarker: { id: string };
  Report: { id: string };
  RecordItem: { id: string };
  Medications: { id?: string } | undefined;
  Medicine: { id: string };
  Profile: undefined;
  Access: undefined;
  Notifications: undefined;
};

export type AppStackScreenProps<T extends keyof AppStackParamList> = NativeStackScreenProps<AppStackParamList, T>;

/** A tab screen: its own tab navigation, plus the stack it sits in. */
export type AppScreenProps<T extends keyof AppTabParamList> = CompositeScreenProps<
  BottomTabScreenProps<AppTabParamList, T>,
  NativeStackScreenProps<AppStackParamList>
>;

export type OnboardingScreenProps<T extends keyof OnboardingStackParamList> = NativeStackScreenProps<
  OnboardingStackParamList,
  T
>;
