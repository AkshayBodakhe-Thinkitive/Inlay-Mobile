import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { problemMessage } from '@/shared/api/problem';
import BottomSheet from '@/shared/components/BottomSheet/BottomSheet';
import Button from '@/shared/components/Button/Button';
import FormError from '@/shared/components/FormError/FormError';
import { IconPhone } from '@/shared/components/Icons/Icons';
import Tag from '@/shared/components/Tag/Tag';
import TextInput from '@/shared/components/TextInput/TextInput';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { Type } from '@/shared/constants/typography';

import { useDoctor, usePractice } from '../../hooks/usePractice';
import type { Medicine, MedicineAnswer } from '../../types';
import { WHY_STOPPED } from '../ConfirmControl/ConfirmControl';
import RadioRows from '../RadioRows/RadioRows';

type Now = 'listed' | 'differently' | 'stopped' | 'never';

const NOW: { value: Now; label: string }[] = [
  { value: 'listed', label: 'Taking as listed' },
  { value: 'differently', label: 'Taking differently' },
  { value: 'stopped', label: 'I stopped it' },
  { value: 'never', label: 'I never started it' },
];

type Why = (typeof WHY_STOPPED)[number]['value'];

type Props = {
  medicine: Medicine;
  visible: boolean;
  onClose: () => void;
  onSave: (a: MedicineAnswer) => Promise<void>;
};

/**
 * "Update what you take": one choice from radio rows. Taking differently asks how, and I stopped it
 * asks why, in place under the choice. Save sends the dated answer for the doctor to see.
 */
export default function UpdateSheet({ medicine: m, visible, onClose, onSave }: Props) {
  const [now, setNow] = useState<Now>();
  const [why, setWhy] = useState<Why>();
  const [how, setHow] = useState('');
  const [note, setNote] = useState('');
  const practice = usePractice();
  const doctor = useDoctor();
  const [saveError, setSaveError] = useState<string>();
  const [saving, setSaving] = useState(false);

  const answer: MedicineAnswer | undefined =
    now === 'listed'
      ? { answer: 'as_listed' }
      : now === 'never'
        ? { answer: 'never_started' }
        : now === 'differently'
          ? how.trim()
            ? { answer: 'differently', detail: how.trim() }
            : undefined
          : now === 'stopped' && why
            ? { answer: 'stopped', stoppedReason: why, ...(why === 'other' && note.trim() ? { note: note.trim() } : {}) }
            : undefined;

  const save = async () => {
    if (!answer || saving) return;
    setSaving(true);
    setSaveError(undefined);
    try {
      await onSave(answer);
      onClose();
    } catch (e) {
      setSaveError(problemMessage(e, 'We couldn’t save that. Please try again.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <BottomSheet visible={visible} title={m.name} titleRight={<Tag tone="ok">Active</Tag>} onClose={onClose}>
      <Text style={styles.ask}>What do you take now?</Text>
      <RadioRows label="What do you take now?" options={NOW} value={now} onChange={setNow} />

      {now === 'differently' ? (
        <TextInput
          label="How do you take it?"
          value={how}
          onChangeText={setHow}
          placeholder="Dose, how often, time of day"
          returnKeyType="done"
          onSubmitEditing={save}
        />
      ) : null}

      {now === 'stopped' ? (
        <>
          <Text style={styles.ask}>Why did you stop?</Text>
          <RadioRows label="Why did you stop?" options={WHY_STOPPED} value={why} onChange={setWhy} />
        </>
      ) : null}

      {now === 'stopped' && why === 'other' ? (
        <TextInput label="What made you stop?" value={note} onChangeText={setNote} returnKeyType="done" onSubmitEditing={save} />
      ) : null}

      {now === 'stopped' && why === 'side_effect' && practice ? (
        <Pressable onPress={() => Linking.openURL(`tel:${practice.phone}`)} style={styles.banner} accessibilityRole="button">
          <IconPhone size={16} color={Colors.primary} />
          <Text style={styles.bannerText}>{`If you have symptoms now, call ${practice.name} at ${practice.phone}.`}</Text>
          <Text style={styles.call}>Call</Text>
        </Pressable>
      ) : null}

      <View style={styles.foot}>
        <FormError message={saveError} />
        <Button title="Save" onPress={save} loading={saving} disabled={!answer} />
        <Text style={[Type.label, styles.centered]}>{`${doctor} will see this.`}</Text>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  ask: { ...Type.title, color: Colors.secondary, marginBottom: -8 },
  foot: { gap: 10 },
  centered: { textAlign: 'center' },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 8,
    backgroundColor: Colors.primaryTintPressed,
  },
  bannerText: { flex: 1, fontFamily: FontFamily.regular, fontSize: 13, lineHeight: 18, color: Colors.content },
  call: { fontFamily: FontFamily.medium, fontSize: 14, color: Colors.inkPrimary },
});
