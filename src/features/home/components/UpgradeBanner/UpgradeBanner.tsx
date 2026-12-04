import { memo, useId } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { IconChevronRight, IconHeartPulse } from '@/shared/components/Icons/Icons';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';

type Props = { title: string; line: string; onPress?: () => void };

/**
 * The way into the plan ("A healthier you is possible"): a teal gradient with soft circles, a
 * heart tile, a title, one line and a caret. Drawn in code so its words scale with text size and
 * read as real text. The gradient is one static SVG and the circles are plain views.
 */
export default memo(function UpgradeBanner({ title, line, onPress }: Props) {
  const gradient = useId().replace(/:/g, '');

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${line}`}
      accessibilityHint="Opens your plan options"
      android_ripple={{ color: 'rgba(255,255,255,0.2)' }}
      style={({ pressed }) => [styles.banner, pressed && styles.pressed]}>
      <View style={styles.art} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Svg style={StyleSheet.absoluteFill} viewBox="0 0 1 1" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id={gradient} x1="0.41" y1="0" x2="0.59" y2="1">
              <Stop offset="0" stopColor={Colors.upgradeFrom} />
              <Stop offset="1" stopColor={Colors.upgradeTo} />
            </LinearGradient>
          </Defs>
          <Rect width="1" height="1" fill={`url(#${gradient})`} />
        </Svg>
        <View style={[styles.circle, styles.circleBig]} />
        <View style={[styles.circle, styles.circleSmall]} />
        <View style={[styles.circle, styles.circleDark]} />
      </View>
      <View style={styles.tile} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <IconHeartPulse size={24} color={Colors.upgradeFrom} />
      </View>
      <View style={styles.words}>
        <Text style={styles.title} maxFontSizeMultiplier={1.4}>
          {title}
        </Text>
        <Text style={styles.line} maxFontSizeMultiplier={1.4}>
          {line}
        </Text>
      </View>
      <View style={styles.caret} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <IconChevronRight size={14} color={Colors.onPrimary} />
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  // Full width of the page column, taller with larger text.
  banner: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 68,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 8,
    overflow: 'hidden',
    boxShadow: '0 6px 16px rgba(45, 111, 123, 0.2)',
  },
  pressed: { opacity: 0.85 },
  art: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  circle: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.08)' },
  circleBig: { width: 150, height: 150, right: -30, top: -50 },
  circleSmall: { width: 90, height: 90, right: 60, bottom: -50 },
  // A darker circle, low on the left.
  circleDark: { width: 130, height: 130, left: -40, bottom: -80, backgroundColor: 'rgba(0,0,0,0.1)' },
  tile: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.94)',
  },
  words: { flex: 1, gap: 2 },
  title: { fontFamily: FontFamily.semibold, fontSize: 16, lineHeight: 22, color: Colors.onPrimary },
  line: { fontFamily: FontFamily.regular, fontSize: 13, lineHeight: 18, color: '#F2FBF7' },
  caret: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
});
