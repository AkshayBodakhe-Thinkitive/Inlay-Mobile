import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import ChipRow, { type Choice } from '@/shared/components/ChipRow/ChipRow';
import { IconPhone } from '@/shared/components/Icons/Icons';
import TextInput from '@/shared/components/TextInput/TextInput';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { Type } from '@/shared/constants/typography';

import type { MedicineAnswer, SavedAnswer } from '../../types';
import { saidOf } from '../../utils/medicines';

type Why = NonNullable<Extract<MedicineAnswer, { answer: 'stopped' }>['stoppedReason']>;

const CONFIRM: Choice<'listed' | 'differently'>[] = [
  { value: 'listed', label: 'Taking as listed' },
  { value: 'differently', label: 'Taking differently' },
];

export const WHY_STOPPED: Choice<Why>[] = [
  { value: 'side_effect', label: 'A side effect' },
  { value: 'doctor_told_me', label: 'A doctor told me to' },
  { value: 'ran_out', label: 'I ran out' },
  { value: 'other', label: 'Something else' },
];

type Mode = 'listed' | 'differently' | 'stopped' | 'ended' | undefined;

const modeOf = (a?: SavedAnswer['answer']): Mode =>
  a === 'as_listed' ? 'listed' : a === 'differently' ? 'differently' : a === 'stopped' ? 'stopped' : a === 'never_started' ? 'ended' : undefined;

const HOW_PLACEHOLDER = 'Dose, how often, time of day';

type Props = {
  name: string;
  saved?: SavedAnswer;
  onAnswer: (a: MedicineAnswer) => void;
  /** The question over the chips, when the card asks it (a medicine whose lists differ). */
  ask?: string;
  /** The practice's number, shown when a side effect is reported. */
  practice?: { name: string; phone: string };
};

/**
 * Says what the patient actually takes. "Taking as listed" saves at once; "Taking differently"
 * asks how, in their own words; stopped and never started sit inside "Taking differently". The doctor
 * reads the answer as it was written.
 */
export default function ConfirmControl({ name, saved, onAnswer, ask, practice }: Props) {
  const [mode, setMode] = useState<Mode>(() => modeOf(saved?.answer));
  const [how, setHow] = useState(saved?.answer === 'differently' ? saved.detail : '');
  const [note, setNote] = useState(saved?.answer === 'stopped' ? (saved.note ?? '') : '');
  const stoppedWhy = saved?.answer === 'stopped' ? saved.stoppedReason : undefined;
  const savedNote = saved?.answer === 'stopped' ? saved.note : undefined;

  const pick = (v: 'listed' | 'differently') => {
    if (v === 'listed') {
      setMode('listed');
      onAnswer({ answer: 'as_listed' });
    } else if (mode === 'listed' || !mode) {
      setMode('differently');
    }
  };
  const saveHow = () => {
    const h = how.trim();
    if (h) onAnswer({ answer: 'differently', detail: h });
  };
  const stop = () => {
    setMode('stopped');
    if (saved?.answer !== 'stopped') onAnswer({ answer: 'stopped' });
  };
  const never = () => {
    setMode('ended');
    onAnswer({ answer: 'never_started' });
  };
  const pickWhy = (why: Why) => {
    if (why !== 'other' || stoppedWhy !== 'other') onAnswer({ answer: 'stopped', stoppedReason: why });
  };
  const saveNote = () => {
    const n = note.trim();
    if (n && n !== savedNote) onAnswer({ answer: 'stopped', stoppedReason: 'other', note: n });
  };

  return (
    <View style={styles.confirm}>
      <View style={styles.question}>
        {ask ? <Text style={styles.ask}>{ask}</Text> : null}
        <ChipRow
          wrap
          label={ask ?? `Do you take ${name} as listed?`}
          options={CONFIRM}
          value={mode === 'listed' ? 'listed' : mode ? 'differently' : undefined}
          onChange={pick}
        />
      </View>

      {mode === 'differently' ? (
        <>
          <TextInput
            label="How do you take it?"
            value={how}
            onChangeText={setHow}
            placeholder={HOW_PLACEHOLDER}
            returnKeyType="done"
            onSubmitEditing={saveHow}
            trailing={
              <Pressable onPress={saveHow} hitSlop={8} accessibilityRole="button" style={styles.fieldAction}>
                <Text style={[styles.action, !how.trim() && styles.actionMuted]}>Save</Text>
              </Pressable>
            }
          />
          <View style={styles.also}>
            <Pressable onPress={stop} hitSlop={8}>
              <Text style={styles.quiet}>I stopped it</Text>
            </Pressable>
            <Pressable onPress={never} hitSlop={8}>
              <Text style={styles.quiet}>I never started it</Text>
            </Pressable>
          </View>
        </>
      ) : null}

      {mode === 'stopped' ? (
        <>
          <View style={styles.question}>
            <Text style={styles.ask}>Why did you stop?</Text>
            <ChipRow wrap label="Why did you stop?" options={WHY_STOPPED} value={stoppedWhy} onChange={pickWhy} />
          </View>
          {stoppedWhy === 'other' ? (
            <TextInput
              label="What made you stop?"
              value={note}
              onChangeText={setNote}
              returnKeyType="done"
              onSubmitEditing={saveNote}
              trailing={
                <Pressable onPress={saveNote} hitSlop={8} accessibilityRole="button" style={styles.fieldAction}>
                  <Text style={styles.action}>Done</Text>
                </Pressable>
              }
            />
          ) : null}
        </>
      ) : null}

      {mode === 'ended' && saved ? <Text style={styles.body}>{`${saidOf(saved)}.`}</Text> : null}

      {mode === 'stopped' || mode === 'ended' ? (
        <View style={styles.also}>
          <Pressable onPress={() => setMode('differently')} hitSlop={8}>
            <Text style={styles.quiet}>Say how I take it instead</Text>
          </Pressable>
        </View>
      ) : null}

      {mode === 'stopped' && stoppedWhy === 'side_effect' && practice ? (
        <Pressable onPress={() => Linking.openURL(`tel:${practice.phone}`)} style={styles.banner} accessibilityRole="button">
          <IconPhone size={16} color={Colors.primary} />
          <Text style={styles.bannerText}>{`If you have symptoms now, call ${practice.name} at ${practice.phone}.`}</Text>
          <Text style={styles.action}>Call</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  confirm: { gap: 12 },
  question: { gap: 10 },
  ask: { ...Type.title, color: Colors.secondary },
  body: { fontFamily: FontFamily.regular, fontSize: 14, lineHeight: 21, color: Colors.detail },
  // "Save" and "Done" sit inside the field's box, clear of its edge.
  fieldAction: { paddingRight: 12 },
  action: { fontFamily: FontFamily.medium, fontSize: 14, color: Colors.inkPrimary },
  actionMuted: { color: Colors.tertiary },
  also: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 16 },
  quiet: { fontFamily: FontFamily.medium, fontSize: 13, color: Colors.tertiary },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 8,
    backgroundColor: Colors.primaryTintPressed,
  },
  bannerText: { flex: 1, fontFamily: FontFamily.regular, fontSize: 13, lineHeight: 18, color: Colors.content },
});
