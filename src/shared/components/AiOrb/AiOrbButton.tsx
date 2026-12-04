import { Pressable, StyleSheet, View } from 'react-native';

import { Colors } from '@/shared/constants/colors';

import { SiriSheet } from './SiriSheet';

type Props = { onPress: () => void };

/** The assistant's circle beside the tab bar: the live orb in a teal-edged, see-through ring. */
export default function AiOrbButton({ onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Ask the assistant"
      style={({ pressed }) => [styles.ring, pressed && styles.pressed]}>
      <View style={styles.orb}>
        <SiriSheet size={44} background={Colors.orbGround} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ring: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: Colors.glassEdge,
    // See-through over the blur the tab bar draws behind it.
    backgroundColor: Colors.glassFill,
  },
  pressed: { opacity: 0.7 },
  // The orb sits 4 in from the ring's outer edge all round (3 from inside its 1pt border).
  orb: {
    position: 'absolute',
    left: 3,
    top: 3,
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: Colors.primaryLine,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
