import { useCallback, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import type { AppStackScreenProps } from '@/navigation/types';
import { problemMessage } from '@/shared/api/problem';
import {
  IconClinic,
  IconDownload,
  IconFaceId,
  IconKey,
  IconLock,
  IconLogout,
  IconStethoscope,
  IconWatch,
} from '@/shared/components/Icons/Icons';
import LoadProblem from '@/shared/components/LoadProblem/LoadProblem';
import PageMessage from '@/shared/components/PageMessage/PageMessage';
import PageScreen from '@/shared/components/PageScreen/PageScreen';
import RowCard from '@/shared/components/RowCard/RowCard';
import Section from '@/shared/components/Section/Section';
import SmallAction from '@/shared/components/SmallAction/SmallAction';
import Switch from '@/shared/components/Switch/Switch';
import Tag from '@/shared/components/Tag/Tag';
import Toast from '@/shared/components/Toast/Toast';
import { ENABLE_FACE_ID_SIGN_IN } from '@/shared/config/env';
import { Colors } from '@/shared/constants/colors';
import { Type } from '@/shared/constants/typography';
import { useSignOut } from '@/shared/context/SessionContext';
import { FaceIdWords } from '@/shared/services/faceId';
import { formatPhone } from '@/shared/utils/phone';

import ChangePasswordSheet from '../components/ChangePasswordSheet/ChangePasswordSheet';
import DevicesSheet from '../components/DevicesSheet/DevicesSheet';
import FaceIdSheet from '../components/FaceIdSheet/FaceIdSheet';
import LogOutDialog from '../components/LogOutDialog/LogOutDialog';
import MembershipCard from '../components/MembershipCard/MembershipCard';
import PersonCard from '../components/PersonCard/PersonCard';
import SettingsRow from '../components/SettingsRow/SettingsRow';
import { useFaceIdSwitch } from '../hooks/useFaceIdSwitch';
import { useProfile, useRecordExport } from '../hooks/useProfile';

type Open = 'devices' | 'password' | 'logOut' | null;

/**
 * The patient's own page (spec 71), opened from the photo on Home: who they are, their doctor and
 * practice, membership, devices, security, privacy, and logging out.
 */
export default function ProfileScreen({ navigation }: AppStackScreenProps<'Profile'>) {
  const { loading, details, me, careTeam, connectedCount, devices, problem, retry, refresh } = useProfile();
  const signOut = useSignOut();
  const recordExport = useRecordExport();
  const [open, setOpen] = useState<Open>(null);
  const faceId = useFaceIdSwitch();
  const [toast, setToast] = useState<string>();
  const hideToast = useCallback(() => setToast(undefined), []);

  const close = () => setOpen(null);
  const seePlan = () => {
    close();
    navigation.navigate('Tabs', { screen: 'Plan' });
  };
  const download = () =>
    recordExport.mutate(undefined, {
      onSuccess: (r) => setToast(`We’ll email a copy to ${r.emailTo}.`),
      onError: (e) => setToast(problemMessage(e, 'We couldn’t start the download. Please try again.')),
    });

  const free = !me || me.membership.status === 'free' || me.membership.status === 'cancelled';
  const access = me && !me.sharing.enabled ? 'Not sharing' : connectedCount !== undefined ? `${connectedCount} connected` : undefined;

  return (
    <View style={styles.fill}>
      <PageScreen title="Profile" onBack={navigation.goBack} onRefresh={refresh}>
        {/* Cached until Log out and loaded from Home, so this is shown whenever it's there. */}
        {!me || !details ? (
          loading ? (
            <PageMessage>Loading…</PageMessage>
          ) : (
            <LoadProblem problem={problem} fallback="We couldn’t load your profile." onRetry={retry} />
          )
        ) : (
          <>
            <PersonCard name={details.fullName} email={details.email} photoUrl={me.photoUrl} />

            {careTeam ? (
              <Section title="Your doctor and practice">
                <RowCard>
                  <SettingsRow
                    icon={<IconStethoscope size={16} color={Colors.primary} />}
                    title={careTeam.physician.name}
                    meta={`${careTeam.physician.role}, ${careTeam.practiceName}`}
                  />
                  <SettingsRow
                    icon={<IconClinic size={16} color={Colors.primary} />}
                    title={careTeam.practiceName}
                    meta={formatPhone(careTeam.location.phone)}
                    right={
                      <SmallAction
                        label="Call"
                        onPress={() => void Linking.openURL(`tel:${careTeam.location.phone}`)}
                        accessibilityLabel={`Call ${careTeam.practiceName}, ${formatPhone(careTeam.location.phone)}`}
                      />
                    }
                  />
                </RowCard>
              </Section>
            ) : null}

            <Section title="Membership">
              <MembershipCard status={me.membership.status} onSeePlan={seePlan} />
            </Section>

            {/* Devices come with the paid plan: a free patient sees the row and what the plan adds. */}
            <Section title="Devices">
              <RowCard>
                {free ? (
                  <SettingsRow
                    icon={<IconWatch size={16} color={Colors.primary} />}
                    title="Watch, ring or scale"
                    right={<Tag tone="primary">Included in paid plan</Tag>}
                    onPress={() => setOpen('devices')}
                    accessibilityLabel="Watch, ring or scale, included in paid plan"
                  />
                ) : devices.length > 0 ? (
                  devices.map((d) => (
                    <SettingsRow key={d.id} icon={<IconWatch size={16} color={Colors.primary} />} title={d.name} />
                  ))
                ) : (
                  // TODO: "Add a device" (Terra, INLAY-411) once connecting a device is built.
                  <SettingsRow
                    icon={<IconWatch size={16} color={Colors.primary} />}
                    title="No devices connected"
                  />
                )}
              </RowCard>
            </Section>

            <Section title="Security">
              <RowCard>
                <SettingsRow
                  icon={<IconKey size={16} color={Colors.primary} />}
                  title="Change password"
                  onPress={() => setOpen('password')}
                />
                {ENABLE_FACE_ID_SIGN_IN ? (
                  <SettingsRow
                    icon={<IconFaceId size={16} color={Colors.primary} />}
                    title={FaceIdWords.setting}
                    right={
                      <Switch
                        value={faceId.on}
                        onChange={(next) => void faceId.change(next)}
                        label={FaceIdWords.setting}
                      />
                    }
                  />
                ) : null}
              </RowCard>
            </Section>

            <Section title="Privacy">
              <RowCard>
                <SettingsRow
                  icon={<IconLock size={16} color={Colors.primary} />}
                  title="Access"
                  meta={access}
                  onPress={() => navigation.navigate('Access')}
                />
                <SettingsRow
                  icon={<IconDownload size={16} color={Colors.primary} />}
                  title="Download my record"
                  onPress={recordExport.isPending ? undefined : download}
                  chevron
                />
              </RowCard>
            </Section>
          </>
        )}

        {/* Always there, even while loading or when the profile couldn't load. */}
        <Pressable
          onPress={() => setOpen('logOut')}
          accessibilityRole="button"
          style={({ pressed }) => [styles.logOut, pressed && styles.pressed]}>
          <View style={styles.logOutTile}>
            <IconLogout size={16} color={Colors.highIcon} />
          </View>
          <Text style={[Type.title, styles.logOutText]}>Log out</Text>
        </Pressable>
      </PageScreen>

      <DevicesSheet visible={open === 'devices'} onClose={close} onSeePlan={seePlan} />
      <FaceIdSheet visible={faceId.notSetUp} onClose={faceId.closeNotSetUp} />
      <ChangePasswordSheet
        visible={open === 'password'}
        onClose={close}
        onChanged={() => {
          close();
          setToast('Password changed');
        }}
      />
      <LogOutDialog
        visible={open === 'logOut'}
        onClose={close}
        onLogOut={() => {
          close();
          signOut();
        }}
      />
      <Toast message={toast} onHide={hideToast} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  pressed: { opacity: 0.7 },
  logOut: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.highEdge,
    backgroundColor: Colors.highGround,
    boxShadow: '0 1px 2px rgba(16, 24, 40, 0.05)',
  },
  logOutTile: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.highTint,
  },
  logOutText: { color: Colors.detail },
});
