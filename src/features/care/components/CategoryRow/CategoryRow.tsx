import type { ComponentType } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  IconBrain,
  IconChevronRight,
  IconFlask,
  IconLeaf,
  IconMoon,
  IconPackage,
  IconScales,
  IconScan,
  IconShieldPlus,
  IconWatch,
} from '@/shared/components/Icons/Icons';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { Type } from '@/shared/constants/typography';

import { formatPrice } from '../../hooks/useCareCatalog';
import type { CareCategory, CareCategoryId, CareHue } from '../../types';

const ICONS: Record<CareCategoryId, ComponentType<{ color: string; size?: number }>> = {
  lab: IconFlask,
  body: IconScales,
  imaging: IconScan,
  cancer: IconShieldPlus,
  brain: IconBrain,
  sleep: IconMoon,
  devices: IconWatch,
  programmes: IconLeaf,
  home: IconPackage,
};

const HUES: Record<CareHue, { ink: string; tint: string }> = {
  teal: { ink: Colors.primary, tint: Colors.primaryTint },
  red: { ink: Colors.high, tint: Colors.highTint },
  amber: { ink: Colors.amber, tint: Colors.amberTint },
  green: { ink: Colors.ok, tint: Colors.okTint },
  blue: { ink: Colors.blue, tint: Colors.blueTint },
};

type Props = { category: CareCategory; onPress: () => void };

/** One catalog category: its tile, name, what it covers and who provides it, and its price. */
export default function CategoryRow({ category: c, onPress }: Props) {
  const Icon = ICONS[c.id];
  const hue = HUES[c.hue];
  const price = formatPrice(c.price);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${c.title}. ${c.meta}. ${c.exact ? price : `From ${price}`}`}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={[styles.tile, { backgroundColor: hue.tint }]}>
        <Icon size={16} color={hue.ink} />
      </View>
      <View style={styles.words}>
        <Text style={Type.title}>{c.title}</Text>
        <Text style={Type.label}>{c.meta}</Text>
      </View>
      <View style={styles.price}>
        {c.exact ? null : <Text style={Type.caption}>from</Text>}
        <Text style={styles.amount}>{price}</Text>
      </View>
      <IconChevronRight size={16} color={Colors.chevron} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  pressed: { opacity: 0.7 },
  tile: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  words: { flex: 1, gap: 2 },
  price: { alignItems: 'flex-end', minWidth: 44 },
  amount: {
    fontFamily: FontFamily.semibold,
    fontSize: 16,
    lineHeight: 20,
    color: Colors.inkStrong,
    fontVariant: ['tabular-nums'],
  },
});
