import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type AuthStackParamList = {
  Activate: undefined;
  /** activationToken: from the verified invitation, sent with the new password. */
  SetPassword: { email: string; activationToken: string };
  /** passwordChangedAt: set by Reset password, to show "Password changed" once. */
  Login: { email?: string; passwordChangedAt?: number } | undefined;
  ForgotPassword: { email?: string } | undefined;
  /** email: where the reset code went. */
  ResetPassword: { email: string };
  /** mfaToken: from sign-in, sent with the emailed code. */
  TwoFactor: { mfaToken: string; email: string };
};

export type OnboardingStackParamList = {
  AboutYou: undefined;
  /** updateOnly: setup is done, but a legal document changed ("We updated our privacy policy"). */
  Consent: { updateOnly?: boolean } | undefined;
  ConnectRecords: undefined;
  UpdatesAboutCare: undefined;
  YourWhy: undefined;
  /** asked: back from What Matters Most, so the footer finishes setup once the record is ready. */
  BuildRecord: { asked?: boolean } | undefined;
  WhatMattersMost: undefined;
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
  /** `kind` is the backend's item kind (lab_report, visit…); missing for mock data. */
  RecordItem: { id: string; kind?: 'lab_report' | 'imaging_report' | 'condition' | 'visit' | 'allergy' };
  Medications: { id?: string } | undefined;
  Medicine: { id: string };
  Timeline: undefined;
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
