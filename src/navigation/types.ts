import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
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

export type AppScreenProps<T extends keyof AppTabParamList> = BottomTabScreenProps<
  AppTabParamList,
  T
>;

export type OnboardingScreenProps<T extends keyof OnboardingStackParamList> = NativeStackScreenProps<
  OnboardingStackParamList,
  T
>;
