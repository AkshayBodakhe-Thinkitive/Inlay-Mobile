import type { ComponentType } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  IconChartLine,
  IconFlask,
  IconHeart,
  IconShieldCheck,
  IconTask,
} from '@/shared/components/Icons/Icons';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { Type } from '@/shared/constants/typography';

import type { PlanBenefit } from '../../constants/benefits';

const ICONS: Record<PlanBenefit['id'], ComponentType<{ color: string; size?: number }>> = {
  plans: IconHeart,
  tests: IconFlask,
  daily: IconTask,
  progress: IconChartLine,
  physician: IconShieldCheck,
};

/** One thing the membership adds: an icon tile, what it is and what that means. */
export default function BenefitCard({ benefit: b }: { benefit: PlanBenefit }) {
  const Icon = ICONS[b.id];
  return (
    <View style={styles.card} accessible accessibilityLabel={`${b.title}. ${b.says}`}>
      <View style={styles.tile}>
        {/* The heart is red, as in the design; the rest are teal. */}
        <Icon size={18} color={b.id === 'plans' ? Colors.high : Colors.inkPrimary} />
      </View>
      <View style={styles.words}>
        <Text style={styles.title}>{b.title}</Text>
        <Text style={styles.says}>{b.says}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    backgroundColor: Colors.background,
  },
  tile: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
  },
  words: { flex: 1, gap: 2 },
  title: { ...Type.title, fontFamily: FontFamily.semibold, color: Colors.inkStrong },
  says: { ...Type.label, lineHeight: 17 },
});
