import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import { IconSpark } from '@/shared/components/Icons/Icons';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';

/** A small dark orb with a teal glow, the assistant's mark. */
function MiniOrb({ size = 28 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      <Defs>
        <RadialGradient id="orb" cx="0.5" cy="0.6" r="0.6">
          <Stop offset="0" stopColor="#7FE3D6" />
          <Stop offset="0.55" stopColor="#2A9F9A" />
          <Stop offset="1" stopColor={Colors.orbGround} />
        </RadialGradient>
      </Defs>
      <Circle cx="14" cy="14" r="13" fill={Colors.orbGround} />
      <Circle cx="14" cy="14" r="11" fill="url(#orb)" />
    </Svg>
  );
}

type Props = { about: string; onPress?: () => void };

/** The pinned "Ask about X" button at the foot of a record page. */
export default function AskButton({ about, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Ask about ${about}`}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <View style={styles.row}>
        <MiniOrb />
        <Text style={styles.text} numberOfLines={1}>{`Ask about ${about}`}</Text>
        <IconSpark size={18} color={Colors.inkPrimary} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.primaryEdge,
    backgroundColor: Colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  pressed: { opacity: 0.85 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  text: { fontFamily: FontFamily.semibold, fontSize: 16, lineHeight: 22, color: Colors.inkPrimary, flexShrink: 1 },
});
