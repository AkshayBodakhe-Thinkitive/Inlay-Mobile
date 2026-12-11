import { useEffect, useState, type ReactNode } from 'react';
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import Appear from '@/shared/components/Appear/Appear';
import { IconMic, IconSend } from '@/shared/components/Icons/Icons';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { useReducedMotion } from '@/shared/hooks/useReducedMotion';

/*
 * The setup chat's pieces, after the prototype's components/chat.tsx: the assistant speaks on the
 * teal tint with its name over a run of messages, the patient's replies sit on the right on the
 * brand teal, and the bar is a white footer with a field and a send button.
 */

const native = Platform.OS !== 'web';
const BODY = { fontFamily: FontFamily.regular, fontSize: 14, lineHeight: 21 } as const;

/** The assistant's run of messages, with its name over the first. */
export function AssistantGroup({ children }: { children: ReactNode }) {
  return (
    <View style={styles.group}>
      <Text style={styles.sender} accessibilityLabel="Inlay assistant">
        Inlay
      </Text>
      {children}
    </View>
  );
}

/** One of the assistant's messages. `wide` for one that holds rating chips. */
export function TheirBubble({ wide, children }: { wide?: boolean; children: ReactNode }) {
  return <View style={[styles.bubble, styles.theirs, wide && styles.wide]}>{children}</View>;
}

/** The patient's reply. */
export function MyBubble({ text }: { text: string }) {
  return (
    <Appear lift={4} style={[styles.bubble, styles.mine]}>
      <Text style={[styles.text, styles.mineText]}>{text}</Text>
    </Appear>
  );
}

export const bubbleText: StyleProp<TextStyle> = BODY;

/** Three dots that rise in turn while the assistant "writes". */
export function TypingBubble() {
  const still = useReducedMotion();
  const [dots] = useState(() => [0, 1, 2].map(() => new Animated.Value(0)));

  useEffect(() => {
    if (still) return;
    const loops = dots.map((d, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 150),
          Animated.timing(d, { toValue: 1, duration: 300, easing: Easing.out(Easing.quad), useNativeDriver: native }),
          Animated.timing(d, { toValue: 0, duration: 300, easing: Easing.in(Easing.quad), useNativeDriver: native }),
          Animated.delay((2 - i) * 150 + 200),
        ]),
      ),
    );
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, [dots, still]);

  return (
    <Appear lift={4} style={styles.typing}>
      <View style={styles.dots} accessibilityLabel="Inlay is typing" accessibilityLiveRegion="polite">
        {dots.map((d, i) => (
          <Animated.View
            key={i}
            style={[
              styles.dot,
              {
                opacity: d.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }),
                transform: [{ translateY: d.interpolate({ inputRange: [0, 1], outputRange: [0, -3] }) }],
              },
            ]}
          />
        ))}
      </View>
    </Appear>
  );
}

/** A 1 to `max` rating as small chips. One tap answers at once. */
export function ScoreChips({
  max,
  onSelect,
  low = 'Not at all',
  high = 'Very much',
}: {
  max: number;
  onSelect: (n: number) => void;
  low?: string;
  high?: string;
}) {
  const scores = Array.from({ length: max }, (_, i) => i + 1);
  return (
    <View style={styles.scores}>
      <View style={styles.chips}>
        {scores.map((n) => (
          <Pressable
            key={n}
            onPress={() => onSelect(n)}
            accessibilityRole="button"
            accessibilityLabel={`${n} out of ${max}`}
            style={({ pressed }) => [styles.score, pressed && styles.pressed]}>
            <Text style={styles.scoreText}>{n}</Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.ends}>
        <Text style={styles.endText}>1 {low}</Text>
        <Text style={styles.endText}>
          {max} {high}
        </Text>
      </View>
    </View>
  );
}

type BarProps = {
  value: string;
  onChange: (text: string) => void;
  onSend: () => void;
  canSend: boolean;
  placeholder: string;
  /** The safe area under the bar. */
  bottom: number;
  keyboardType?: KeyboardTypeOptions;
};

// One line when empty; it grows to two lines as the answer wraps, then scrolls.
const FIELD_MIN = 44;
const FIELD_MAX = 21 * 2 + 11 * 2;

/** The chat bar pinned under the thread: the field with a microphone, and the send button. */
export function ChatBar({ value, onChange, onSend, canSend, placeholder, bottom, keyboardType }: BarProps) {
  const [height, setHeight] = useState(FIELD_MIN);
  const [voiceNote, setVoiceNote] = useState(false);
  const grow = (h: number) => setHeight(h <= FIELD_MIN + 2 ? FIELD_MIN : Math.min(FIELD_MAX, Math.ceil(h)));
  const off = !canSend;

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(bottom, 16) }]}>
      <View style={styles.barInner}>
        {voiceNote ? (
          // Speech input needs a native module that isn't in the app yet.
          <Text style={styles.voiceNote} accessibilityRole="alert">
            Speaking your answer isn’t available yet. Please type it instead.
          </Text>
        ) : null}
        <View style={styles.barRow}>
          <View style={styles.field}>
            <TextInput
              value={value}
              onChangeText={(t) => {
                setVoiceNote(false);
                onChange(t);
              }}
              onSubmitEditing={() => canSend && onSend()}
              placeholder={placeholder}
              placeholderTextColor={Colors.placeholder}
              returnKeyType="send"
              submitBehavior="submit"
              multiline
              keyboardType={keyboardType}
              maxLength={600}
              onContentSizeChange={native ? (e) => grow(e.nativeEvent.contentSize.height) : undefined}
              style={[styles.input, { height: value ? height : FIELD_MIN }]}
              accessibilityLabel="Message"
            />
            <Pressable
              onPress={() => setVoiceNote(true)}
              accessibilityRole="button"
              accessibilityLabel="Speak your answer"
              hitSlop={6}
              style={({ pressed }) => [styles.mic, pressed && styles.pressed]}>
              <IconMic size={20} color={Colors.detail} />
            </Pressable>
          </View>
          <Pressable
            onPress={onSend}
            disabled={off}
            accessibilityRole="button"
            accessibilityLabel="Send"
            accessibilityState={{ disabled: off }}
            style={({ pressed }) => [styles.send, off && styles.sendOff, pressed && styles.pressed]}>
            <IconSend size={20} color={Colors.onPrimary} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

/** The thread's column: phone width, centred on a large screen. */
export const chatColumn: ViewStyle = { width: '100%', maxWidth: 420 + 32, alignSelf: 'center' };

const styles = StyleSheet.create({
  pressed: { opacity: 0.8 },
  group: { gap: 6, alignItems: 'flex-start' },
  sender: { fontFamily: FontFamily.medium, fontSize: 12, lineHeight: 16, color: Colors.inkPrimary },

  bubble: { maxWidth: '85%', borderRadius: 12, paddingHorizontal: 12, paddingTop: 10, paddingBottom: 8, gap: 4 },
  theirs: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.primaryTint,
    borderWidth: 1,
    borderColor: Colors.primaryEdge,
    borderBottomLeftRadius: 4,
  },
  wide: { width: '88%', maxWidth: '88%' },
  // A one-character reply (a rating) still reads as a bubble.
  mine: {
    alignSelf: 'flex-end',
    minWidth: 52,
    alignItems: 'center',
    paddingHorizontal: 14,
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 4,
    marginVertical: 4,
  },
  text: { ...BODY, color: Colors.content },
  mineText: { color: Colors.onPrimary },

  typing: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.primaryTint,
    borderWidth: 1,
    borderColor: Colors.primaryEdge,
    borderRadius: 12,
    borderBottomLeftRadius: 4,
    padding: 14,
  },
  dots: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: Colors.primary },

  scores: { gap: 10, marginTop: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  score: {
    width: 44,
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.outline,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreText: { fontFamily: FontFamily.regular, fontSize: 16, lineHeight: 20, color: Colors.content },
  ends: { flexDirection: 'row', justifyContent: 'space-between' },
  endText: { fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 16, color: Colors.secondary },

  bar: {
    backgroundColor: Colors.background,
    borderTopWidth: 1,
    borderTopColor: Colors.cardBorder,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  barInner: { ...chatColumn, gap: 8 },
  barRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  field: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: 8,
  },
  input: {
    flex: 1,
    paddingLeft: 12,
    paddingRight: 4,
    paddingTop: 11,
    paddingBottom: 11,
    ...BODY,
    color: Colors.content,
    ...Platform.select({ web: { outlineStyle: 'none' } as unknown as TextStyle }),
  },
  mic: { width: 36, height: 36, margin: 3, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  voiceNote: { fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 16, color: Colors.amber },
  send: {
    width: 46,
    height: 46,
    borderRadius: 8,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendOff: { opacity: 0.4 },
});
