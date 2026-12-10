import { Pressable, StyleSheet, Text, View } from 'react-native';

import { IconHeart } from '@/shared/components/Icons/Icons';
import PageGround from '@/shared/components/PageGround/PageGround';
import RowCard from '@/shared/components/RowCard/RowCard';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { Type } from '@/shared/constants/typography';

import type { MembershipStatus } from '../../types';
import SettingsRow from '../SettingsRow/SettingsRow';

type Props = { status: MembershipStatus; onSeePlan: () => void };

const STATUS: Record<Exclude<MembershipStatus, 'free' | 'cancelled'>, string> = {
  active: 'Active',
  paused: 'Paused',
};

/**
 * The membership in one card. Free (or cancelled): "Free record" and a look at the Optimization
 * plan, with no price. A member: the plan and where it stands.
 */
export default function MembershipCard({ status, onSeePlan }: Props) {
  if (status === 'free' || status === 'cancelled') {
    return (
      <View style={styles.free}>
        <PageGround />
        <View style={styles.words}>
          <Text style={[Type.label, styles.label]}>Plan</Text>
          <Text style={styles.value}>Free record</Text>
        </View>
        <Pressable
          onPress={onSeePlan}
          accessibilityRole="button"
          style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
          <Text style={styles.linkText}>See the Optimization plan</Text>
        </Pressable>
      </View>
    );
  }
  // TODO: open the Membership page (billing, pause, cancel) once it exists; it isn't Milestone 1.
  return (
    <RowCard>
      <SettingsRow
        icon={<IconHeart size={16} color={Colors.primary} />}
        title="Optimization plan"
        meta={STATUS[status]}
      />
    </RowCard>
  );
}

const styles = StyleSheet.create({
  free: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 53,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    overflow: 'hidden',
  },
  words: { flex: 1, gap: 4 },
  label: { color: Colors.detail },
  value: { fontFamily: FontFamily.medium, fontSize: 13, lineHeight: 18, color: Colors.inkStrong },
  link: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Colors.cardFill,
    boxShadow: '2px 4px 12px rgba(0, 0, 0, 0.06)',
  },
  linkText: { fontFamily: FontFamily.medium, fontSize: 14, lineHeight: 20, color: Colors.inkPrimary },
  pressed: { opacity: 0.7 },
});
