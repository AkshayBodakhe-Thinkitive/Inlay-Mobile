import { Pressable, StyleSheet, Text, View } from 'react-native';

import { IconChevronRight, IconPill } from '@/shared/components/Icons/Icons';
import PageGround from '@/shared/components/PageGround/PageGround';
import { Colors } from '@/shared/constants/colors';
import { Type } from '@/shared/constants/typography';

import type { Medicine, MedicineAnswer, SavedAnswer } from '../../types';
import { shortDate } from '../../utils/dates';
import { useDoctor } from '../../hooks/usePractice';
import { lineOf, nameOf } from '../../utils/medicines';
import ConfirmControl from '../ConfirmControl/ConfirmControl';

/** The pill on its round teal tile. */
export function PillTile() {
  return (
    <View style={styles.tile}>
      <IconPill size={16} color={Colors.primary} />
    </View>
  );
}

type CardProps = {
  medicine: Medicine;
  saved?: SavedAnswer;
  onAnswer: (a: MedicineAnswer) => void;
  practice?: { name: string; phone: string };
};

/** One medicine whose lists differ: each list's line side by side, then the question to say what they take. */
export function MedicineCard({ medicine: m, saved, onAnswer, practice }: CardProps) {
  const onDoctorList = m.lists.some((l) => l.origin === 'doctor');
  const doctor = useDoctor();
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <View style={styles.name}>
          <PillTile />
          <Text style={[Type.title, { color: Colors.detail }]}>{m.name}</Text>
        </View>
        {/* The backend sends null when it can't tell yet: no tag then. */}
        {!saved && m.recordsDiffer !== null ? (
          <View style={styles.differ}>
            <View style={styles.ring} />
            <Text style={[Type.captionStrong, { color: Colors.detail }]}>Records differ</Text>
          </View>
        ) : null}
      </View>
      <View style={styles.rule} />

      {/* Each list's line on its own tile, side by side: the page's gradient inside a hairline. */}
      <View style={styles.sources}>
        {m.lists.map((l) => (
          <View
            key={`${l.origin}-${l.source}-${l.dose}`}
            style={styles.source}
            accessible
            accessibilityLabel={[l.dose, nameOf(l, doctor), l.date && shortDate(l.date)].filter(Boolean).join(', ')}>
            <PageGround />
            <Text style={[Type.title, { color: Colors.detail }]} numberOfLines={1}>
              {l.dose}
            </Text>
            <Text style={Type.label} numberOfLines={1}>
              {[nameOf(l, doctor), l.date && shortDate(l.date)].filter(Boolean).join(', ')}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.rule} />
      <ConfirmControl
        name={m.name}
        saved={saved}
        onAnswer={onAnswer}
        practice={practice}
        ask={onDoctorList ? `Do you take it as ${doctor} lists it?` : 'Do you take it as listed?'}
      />
    </View>
  );
}

type RowProps = {
  medicine: Medicine;
  saved?: SavedAnswer;
  onAnswer: (a: MedicineAnswer) => void;
  onOpen: () => void;
  practice?: { name: string; phone: string };
};

/** A medicine or supplement on the Active list: its line (opening its page), then the control to confirm it. */
export function MedicineRow({ medicine: m, saved, onAnswer, onOpen, practice }: RowProps) {
  const doctor = useDoctor();
  return (
    <View style={styles.agree}>
      <Pressable
        onPress={onOpen}
        accessibilityRole="button"
        accessibilityLabel={`${m.name}, ${lineOf(m, doctor)}`}
        style={({ pressed }) => [styles.listRow, pressed && styles.pressed]}>
        <PillTile />
        <View style={styles.words}>
          <Text style={[Type.title, { color: Colors.detail }]}>{m.name}</Text>
          <Text style={Type.label}>{lineOf(m, doctor)}</Text>
        </View>
        <IconChevronRight size={16} color={Colors.chevron} />
      </Pressable>
      <ConfirmControl name={m.name} saved={saved} onAnswer={onAnswer} practice={practice} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    gap: 12,
    backgroundColor: Colors.cardFill,
    borderRadius: 8,
    padding: 12,
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.03)',
  },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  name: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  differ: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  ring: { width: 8, height: 8, borderRadius: 4, borderWidth: 1.8, borderColor: Colors.borderlineMark },
  rule: { height: 0.8, backgroundColor: Colors.rule },
  sources: { flexDirection: 'row', gap: 13 },
  source: {
    flex: 1,
    gap: 4,
    paddingTop: 8,
    paddingBottom: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#EAECF0',
    overflow: 'hidden',
  },
  agree: { gap: 12 },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  words: { flex: 1, gap: 4 },
  pressed: { opacity: 0.7 },
});
