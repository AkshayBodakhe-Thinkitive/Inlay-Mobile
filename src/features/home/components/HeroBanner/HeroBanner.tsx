import { useId, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { IconChevronRight } from '@/shared/components/Icons/Icons';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';

/** The design's sparkle: two four-point stars (the Ask banner's glyph). */
export function SparkleGlyph({ size = 18, tone = '#417D88' }: { size?: number; tone?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 18 18" fill="none">
      <Path
        d="M11.25 1.5L11.654 3.29368C11.9968 4.81511 13.1849 6.00323 14.7063 6.34595L16.5 6.75L14.7063 7.15405C13.1849 7.49677 11.9968 8.68485 11.654 10.2063L11.25 12L10.846 10.2063C10.5032 8.68485 9.31515 7.49677 7.7937 7.15405L6 6.75L7.7937 6.34595C9.31507 6.00323 10.5032 4.81511 10.846 3.29369L11.25 1.5Z"
        fill={tone}
        stroke={tone}
        strokeWidth={1.125}
        strokeLinejoin="round"
      />
      <Path
        d="M5.25 9L5.53861 10.2812C5.78341 11.3679 6.63206 12.2166 7.71878 12.4614L9 12.75L7.71878 13.0386C6.63206 13.2834 5.78341 14.132 5.53861 15.2188L5.25 16.5L4.96139 15.2188C4.71659 14.132 3.86794 13.2834 2.7812 13.0386L1.5 12.75L2.7812 12.4614C3.86794 12.2166 4.71659 11.368 4.96139 10.2812L5.25 9Z"
        fill={tone}
        stroke={tone}
        strokeWidth={1.125}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

type Props = {
  icon: ReactNode;
  title: string;
  line?: string;
  onPress?: () => void;
};

/**
 * The collapsed grey-teal banner ("Ask about your results"): a glyph on a round tile, a white
 * title, one line under it and a white caret. The gradient is drawn at the measured size, since
 * on a phone react-native-svg sizes a percentage Svg only once.
 */
export default function HeroBanner({ icon, title, line, onPress }: Props) {
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const gradient = `hero${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize((s) => (s && Math.abs(s.w - width) < 0.5 && Math.abs(s.h - height) < 0.5 ? s : { w: width, h: height }));
  };

  return (
    <Pressable
      onPress={onPress}
      onLayout={onLayout}
      accessibilityRole="button"
      accessibilityLabel={line ? `${title}. ${line}` : title}
      style={({ pressed }) => [styles.hero, pressed && styles.pressed]}>
      {size ? (
        <Svg style={StyleSheet.absoluteFill} width={size.w} height={size.h}>
          <Defs>
            <LinearGradient id={gradient} x1="0.41" y1="0" x2="0.59" y2="1">
              <Stop offset="0" stopColor={Colors.heroMutedFrom} />
              <Stop offset="1" stopColor={Colors.heroMutedTo} />
            </LinearGradient>
          </Defs>
          <Rect width={size.w} height={size.h} fill={`url(#${gradient})`} />
        </Svg>
      ) : null}
      {/* Three soft circles, kept at their size from the top left corner. */}
      <Svg style={styles.circles} width={387} height={251} viewBox="10 95 387 251">
        <Circle cx={64.5} cy={151.5} r={64.5} fill="#000" fillOpacity={0.1} />
        <Circle cx={297} cy={161} r={90} fill="#000" fillOpacity={0.1} />
        <Circle cx={216} cy={63} r={63} fill="#FFF" fillOpacity={0.1} />
      </Svg>
      <View style={styles.row}>
        <View style={styles.tile}>{icon}</View>
        <View style={styles.words}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          {line ? (
            <Text style={styles.line} numberOfLines={2}>
              {line}
            </Text>
          ) : null}
        </View>
        <IconChevronRight size={16} color={Colors.onPrimary} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: 8,
    overflow: 'hidden',
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 12,
    backgroundColor: Colors.heroTeal,
  },
  pressed: { opacity: 0.85 },
  circles: { position: 'absolute', top: 0, left: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  tile: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.askTile,
  },
  words: { flex: 1, gap: 4 },
  title: { fontFamily: FontFamily.medium, fontSize: 14, lineHeight: 20, color: Colors.onPrimary },
  line: { fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 16, color: '#F7F7F7' },
});
