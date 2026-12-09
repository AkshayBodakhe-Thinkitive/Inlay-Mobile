import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { IconChevronRight } from '@/shared/components/Icons/Icons';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { Type } from '@/shared/constants/typography';

type Props = {
  title: string;
  /** A link on the right with a caret, e.g. "See all". */
  link?: { label: string; onPress: () => void };
  /** A quiet fact on the right instead of a link, e.g. "9 categories". */
  meta?: string;
  children: ReactNode;
};

/** A section's quiet label, with an optional link on the right, over its content. */
export default function Section({ title, link, meta, children }: Props) {
  return (
    <View style={styles.block}>
      <View style={styles.heading}>
        <Text style={[Type.sectionLabel, styles.title]} accessibilityRole="header">
          {title}
        </Text>
        {link ? (
          <Pressable
            onPress={link.onPress}
            hitSlop={8}
            accessibilityRole="link"
            style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
            <Text style={Type.seeAll}>{link.label}</Text>
            <IconChevronRight size={16} color={Colors.primary} />
          </Pressable>
        ) : meta ? (
          <Text style={[Type.sectionLabel, styles.meta]}>{meta}</Text>
        ) : null}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: 12 },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    minHeight: 20,
  },
  title: { flexShrink: 1 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  meta: { fontFamily: FontFamily.regular },
  pressed: { opacity: 0.8 },
});
