import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import FormError from '@/shared/components/FormError/FormError';
import { IconCheck } from '@/shared/components/Icons/Icons';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';

import { kindOf, MAX_RATING } from '../../utils/symptoms';

type Props = {
  symptoms: string[];
  ratings: (number | undefined)[];
  /** Only the newest card can be answered. */
  live: boolean;
  saving?: boolean;
  error?: string;
  onContinue: () => void;
  onChange: (indexes: number[]) => void;
};

/**
 * The symptoms read back with their ratings, each tagged Emotional or Physical. "Change one" turns
 * the rows into toggles; the patient picks one or more to replace.
 */
export default function SymptomCard({ symptoms, ratings, live, saving, error, onContinue, onChange }: Props) {
  const [picking, setPicking] = useState(false);
  const [chosen, setChosen] = useState<number[]>([]);

  const toggle = (i: number) =>
    setChosen((c) => (c.includes(i) ? c.filter((n) => n !== i) : [...c, i].sort((a, b) => a - b)));
  const stop = () => {
    setPicking(false);
    setChosen([]);
  };

  return (
    <View style={styles.card}>
      <View>
        {symptoms.map((s, i) => {
          const kind = kindOf(s);
          const on = chosen.includes(i);
          const rating = ratings[i];
          return (
            <Pressable
              key={`${s}-${i}`}
              disabled={!live || !picking}
              onPress={() => toggle(i)}
              accessibilityRole={picking ? 'checkbox' : undefined}
              accessibilityState={picking ? { checked: on } : undefined}
              accessibilityLabel={picking ? `Change ${s}` : undefined}
              style={[styles.row, i > 0 && styles.rowRule, picking && styles.rowPicking, on && styles.rowChosen]}>
              <IconCheck size={14} color={Colors.primary} />
              <Text style={styles.symptom} numberOfLines={2}>
                {s}
              </Text>
              {rating !== undefined ? <Text style={styles.rating}>{`${rating}/${MAX_RATING}`}</Text> : null}
              <View style={[styles.tag, kind === 'Emotional' ? styles.tagEmotional : styles.tagPhysical]}>
                <Text style={[styles.tagText, { color: kind === 'Emotional' ? Colors.violet : Colors.inkPrimary }]}>
                  {kind}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {live ? (
        <>
          <FormError message={error} />
          <View style={styles.actions}>
            {picking && chosen.length > 0 ? (
              <Pressable
                onPress={() => {
                  onChange(chosen);
                  stop();
                }}
                accessibilityRole="button"
                style={({ pressed }) => [styles.go, pressed && styles.pressed]}>
                <Text style={styles.goText}>
                  {chosen.length === 1 ? 'Change this one' : `Change these ${chosen.length}`}
                </Text>
              </Pressable>
            ) : (
              <Pressable
                onPress={onContinue}
                disabled={saving}
                accessibilityRole="button"
                accessibilityState={{ busy: saving }}
                style={({ pressed }) => [styles.go, pressed && styles.pressed]}>
                {saving ? (
                  <ActivityIndicator color={Colors.onPrimary} />
                ) : (
                  <Text style={styles.goText}>Looks right, continue</Text>
                )}
              </Pressable>
            )}
            <Pressable
              onPress={() => (picking ? stop() : setPicking(true))}
              disabled={saving}
              accessibilityRole="button"
              accessibilityState={{ selected: picking }}
              style={({ pressed }) => [styles.alter, picking && styles.alterOn, pressed && styles.pressed]}>
              <Text style={styles.alterText}>
                {picking ? (chosen.length ? 'Cancel' : 'Pick the ones to change') : 'Change one'}
              </Text>
            </Pressable>
          </View>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.8 },
  card: {
    alignSelf: 'stretch',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.outline,
    backgroundColor: Colors.background,
  },
  row: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingHorizontal: 4 },
  rowRule: { borderTopWidth: 1, borderTopColor: Colors.outline },
  rowPicking: { borderRadius: 8, borderWidth: 1, borderColor: 'transparent' },
  rowChosen: { backgroundColor: Colors.primaryTint, borderColor: Colors.primaryLine },
  symptom: { flex: 1, fontFamily: FontFamily.regular, fontSize: 14, lineHeight: 20, color: Colors.content },
  rating: { fontFamily: FontFamily.medium, fontSize: 12, lineHeight: 16, color: Colors.secondary },
  tag: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999 },
  tagEmotional: { backgroundColor: Colors.violetTint },
  tagPhysical: { backgroundColor: Colors.primaryTint, borderWidth: 1, borderColor: Colors.primaryEdge },
  tagText: { fontFamily: FontFamily.medium, fontSize: 12, lineHeight: 16 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  go: {
    minHeight: 44,
    minWidth: 120,
    paddingHorizontal: 18,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goText: { fontFamily: FontFamily.medium, fontSize: 14, lineHeight: 18, color: Colors.onPrimary },
  alter: {
    minHeight: 44,
    paddingHorizontal: 18,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: Colors.primaryEdge,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alterOn: { backgroundColor: Colors.primaryTint },
  alterText: { fontFamily: FontFamily.medium, fontSize: 14, lineHeight: 18, color: Colors.inkPrimary },
});
