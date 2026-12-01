import type { ComponentType } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { IconCheck, IconClinic, IconDevice } from '@/shared/components/Icons/Icons';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';

import { STAGE_TEXT, type BuildStage } from '../../hooks/useBuildRecord';
import BuildProgress from '../BuildProgress/BuildProgress';
import RecordCard from '../RecordCard/RecordCard';

type Props = {
  stage: Exclude<BuildStage, 'done'>;
  percent: number;
  /** Records that have landed so far. */
  total: number;
  /** The patient's clinic, the first source to answer. */
  clinicName: string;
};

/** The record while it builds: running total and stage, one bar filling, then where it reads from. */
export default function BuildingPanel({ stage, percent, total, clinicName }: Props) {
  const clinicIn = stage !== 'finding';
  const phoneIn = stage === 'organizing';

  return (
    <View style={styles.build}>
      <Text style={styles.sub}>
        Your clinic’s record is in. Other providers answer over the next few minutes, sometimes up
        to a day.
      </Text>
      <RecordCard>
        <View style={styles.head}>
          <Text style={styles.value}>{total}</Text>
          <Text style={[styles.label, styles.grow]}>records so far</Text>
          <Text style={styles.searching}>Still searching</Text>
        </View>
        <BuildProgress percent={percent} label={STAGE_TEXT[stage]} />
        <View style={styles.legend}>
          <SourceRow
            icon={IconClinic}
            name={clinicName}
            note="Your clinic · in seconds"
            count={clinicIn ? total : undefined}
            first
          />
          <SourceRow
            icon={IconDevice}
            name="Apple Health"
            note="Connected · importing past data"
            count={phoneIn ? total : undefined}
          />
        </View>
      </RecordCard>
      <Text style={styles.note}>
        Nothing next waits on the search. New records land on their own and show up in To do.
      </Text>
    </View>
  );
}

type RowProps = {
  icon: ComponentType<{ color: string; size?: number }>;
  name: string;
  note: string;
  count?: number;
  first?: boolean;
};

/** One place the record is read from: a check with the count once it is in, a spinner until then. */
function SourceRow({ icon: Icon, name, note, count, first }: RowProps) {
  return (
    <View style={[styles.row, !first && styles.rule]}>
      <View style={styles.sourceIcon}>
        <Icon color={Colors.primary} size={16} />
      </View>
      <View style={styles.grow}>
        <Text style={styles.sourceName}>{name}</Text>
        <Text style={styles.label}>{note}</Text>
      </View>
      {count !== undefined ? (
        <View style={styles.done}>
          <IconCheck size={14} color={Colors.inkPrimary} />
          <Text style={styles.count}>{count}</Text>
        </View>
      ) : (
        <ActivityIndicator size="small" color={Colors.primary} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  build: { gap: 20 },
  grow: { flex: 1 },
  sub: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.detail,
    textAlign: 'center',
  },
  head: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  value: { fontFamily: FontFamily.semibold, fontSize: 20, lineHeight: 28, color: Colors.inkStrong },
  label: { fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 16, color: Colors.secondary },
  searching: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    lineHeight: 16,
    color: Colors.inkPrimary,
  },
  legend: { marginTop: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10 },
  rule: { borderTopWidth: 0.8, borderTopColor: Colors.rule },
  sourceIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primaryTint,
  },
  sourceName: { fontFamily: FontFamily.medium, fontSize: 14, lineHeight: 20, color: Colors.content },
  done: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  count: { fontFamily: FontFamily.semibold, fontSize: 14, lineHeight: 20, color: Colors.inkPrimary },
  note: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    lineHeight: 16,
    color: Colors.secondary,
    textAlign: 'center',
  },
});
