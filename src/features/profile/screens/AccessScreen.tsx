import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { AppStackScreenProps } from '@/navigation/types';
import { problemMessage } from '@/shared/api/problem';
import BottomSheet from '@/shared/components/BottomSheet/BottomSheet';
import Button from '@/shared/components/Button/Button';
import { IconClinic, IconWatch } from '@/shared/components/Icons/Icons';
import LoadProblem from '@/shared/components/LoadProblem/LoadProblem';
import PageMessage from '@/shared/components/PageMessage/PageMessage';
import PageScreen from '@/shared/components/PageScreen/PageScreen';
import RowCard from '@/shared/components/RowCard/RowCard';
import Section from '@/shared/components/Section/Section';
import Switch from '@/shared/components/Switch/Switch';
import Toast from '@/shared/components/Toast/Toast';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';

import PairRow from '../components/PairRow/PairRow';
import SettingsRow from '../components/SettingsRow/SettingsRow';
import { shortDate, useAccess, useWithdrawSharing } from '../hooks/useProfile';

/**
 * Access (spec 72), from Profile: the permission to collect the patient's records, and what the
 * record is connected to. Turning Sharing off asks first, then stops collection (withdraws
 * consent); what's already collected stays. Nothing is disconnected one by one.
 */
export default function AccessScreen({ navigation }: AppStackScreenProps<'Access'>) {
  const { loading, failed, sharing, records, devices, problem, retry, refresh } = useAccess();
  const withdraw = useWithdrawSharing();
  const [asking, setAsking] = useState(false);
  const [toast, setToast] = useState<string>();
  const hideToast = useCallback(() => setToast(undefined), []);

  // TODO: lead back to the connect flow (sign consent again, ONB-06) once it opens from here.
  const connect = () => {};

  const stopSharing = () =>
    withdraw.mutate(undefined, {
      onSuccess: () => {
        setAsking(false);
        setToast('Sharing turned off');
      },
      onError: (e) => {
        setAsking(false);
        setToast(problemMessage(e, 'We couldn’t stop sharing. Please try again.'));
      },
    });

  return (
    <View style={styles.fill}>
      <PageScreen title="Access" onBack={navigation.goBack} onRefresh={refresh}>
        {loading ? (
          <PageMessage>Loading…</PageMessage>
        ) : failed || !sharing ? (
          <LoadProblem problem={problem} fallback="We couldn’t load your sharing settings." onRetry={retry} />
        ) : sharing.enabled ? (
          <>
            <Section title="Sharing your records">
              <RowCard>
                <PairRow label="Sharing">
                  <Switch value onChange={(on) => !on && setAsking(true)} label="Share my records" />
                </PairRow>
                <PairRow label="Signed">{sharing.signedAt ? shortDate(sharing.signedAt) : 'At setup'}</PairRow>
                {sharing.signedAs ? <PairRow label="Signed as">{sharing.signedAs}</PairRow> : null}
                {sharing.sharedWith.length > 0 ? (
                  <PairRow label="Shared with">{sharing.sharedWith.map((s) => s.name).join(', ')}</PairRow>
                ) : null}
              </RowCard>
            </Section>

            {records.length > 0 ? (
              <Section title="Health records">
                <RowCard>
                  {records.map((r) => (
                    <SettingsRow
                      key={r.id}
                      icon={<IconClinic size={16} color={Colors.primary} />}
                      title={r.name}
                      meta={r.system}
                    />
                  ))}
                </RowCard>
              </Section>
            ) : null}

            {/* Only a member has devices; a free patient sees no Devices group. */}
            {devices.length > 0 ? (
              <Section title="Devices">
                <RowCard>
                  {devices.map((d) => (
                    <SettingsRow key={d.id} icon={<IconWatch size={16} color={Colors.primary} />} title={d.name} />
                  ))}
                </RowCard>
              </Section>
            ) : null}
          </>
        ) : (
          <Section title="Sharing your records">
            <RowCard>
              <PairRow label="Not sharing">
                <Switch value={false} onChange={(on) => on && connect()} label="Share my records" />
              </PairRow>
              {sharing.withdrawnAt ? <PairRow label="Turned off">{shortDate(sharing.withdrawnAt)}</PairRow> : null}
            </RowCard>
            <Text style={styles.text}>
              We’ve stopped collecting new records. What’s already in your record stays, and your care
              team can still see it.
            </Text>
            <Button title="Connect my records" onPress={connect} />
          </Section>
        )}
      </PageScreen>

      <BottomSheet visible={asking} title="Stop sharing your records?" onClose={() => setAsking(false)}>
        <Text style={styles.text}>
          We’ll stop collecting new records. What’s already in your record stays, and your care team can
          still see it.
        </Text>
        <View style={styles.actions}>
          <Button title="Stop sharing" variant="danger" onPress={stopSharing} loading={withdraw.isPending} />
          <Button title="Keep sharing" variant="outline" onPress={() => setAsking(false)} />
        </View>
      </BottomSheet>
      <Toast message={toast} onHide={hideToast} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  text: { fontFamily: FontFamily.regular, fontSize: 15, lineHeight: 22, color: Colors.secondary },
  actions: { gap: 8 },
});
