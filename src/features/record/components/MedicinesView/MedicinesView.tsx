import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import ChipRow from '@/shared/components/ChipRow/ChipRow';
import { IconChevronRight } from '@/shared/components/Icons/Icons';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { Type } from '@/shared/constants/typography';

import { usePractice } from '../../hooks/usePractice';
import type { Medicine, MedicineAnswer } from '../../types';
import { shortDate } from '../../utils/dates';
import { mainList } from '../../utils/medicines';
import { MedicineCard, MedicineRow, PillTile } from '../MedicineCard/MedicineCard';

type Shelf = 'action' | 'active' | 'past';

const SHELVES: { value: Shelf; label: string }[] = [
  { value: 'action', label: 'Action needed' },
  { value: 'active', label: 'Active' },
  { value: 'past', label: 'Past' },
];

type Props = {
  items: Medicine[];
  /** Ids that needed an answer when the list opened. Fixed, so answering never moves a card away. */
  needs: string[];
  onAnswer: (id: string, a: MedicineAnswer) => void;
  onOpen: (m: Medicine) => void;
  /** Adds a supplement (the Supplements section's "Add"). Milestone 2. */
  onAddSupplement?: () => void;
};

/** Every medicine and supplement, on Action needed / Active / Past chips. */
export default function MedicinesView({ items, needs, onAnswer, onOpen, onAddSupplement }: Props) {
  // The practice, for the "call us" line when a side effect is reported.
  const practice = usePractice();
  const current = items.filter((m) => !m.ended);
  const past = items.filter((m) => m.ended);
  const action = current.filter((m) => needs.includes(m.id));
  const active = current.filter((m) => !needs.includes(m.id));
  const [shelf, setShelf] = useState<Shelf>(action.length ? 'action' : 'active');

  const shelves = SHELVES.filter((o) => o.value !== 'action' || action.length > 0);
  const medicines = active.filter((m) => m.kind === 'medicine');
  const supplements = current.filter((m) => m.kind === 'supplement');

  return (
    <>
      <ChipRow options={shelves} value={shelf} onChange={setShelf} tick={false} label="Medicines" />

      {shelf === 'action'
        ? action.map((m) => (
            <MedicineCard key={m.id} medicine={m} saved={m.answer} onAnswer={(a) => onAnswer(m.id, a)} practice={practice} />
          ))
        : null}

      {shelf === 'active' && medicines.length > 0 ? (
        <Group title="Medicines">
          {medicines.map((m) => (
            <MedicineRow
              key={m.id}
              medicine={m}
              saved={m.answer}
              onAnswer={(a) => onAnswer(m.id, a)}
              onOpen={() => onOpen(m)}
              practice={practice}
            />
          ))}
        </Group>
      ) : null}

      {shelf === 'past' ? (
        <View style={styles.card}>
          {past.map((m, i) => {
            const line = mainList(m);
            return (
              <Pressable
                key={m.id}
                onPress={() => onOpen(m)}
                accessibilityRole="button"
                style={({ pressed }) => [styles.pastRow, i < past.length - 1 && styles.ruleBelow, pressed && styles.pressed]}>
                <PillTile />
                <View style={styles.words}>
                  <Text style={[Type.title, { color: Colors.detail }]}>{m.name}</Text>
                  <Text style={Type.label}>{[line.dose, line.date && shortDate(line.date)].filter(Boolean).join(', ')}</Text>
                  {m.ended ? <Text style={Type.label}>{m.ended}</Text> : null}
                </View>
                <IconChevronRight size={16} color={Colors.chevron} />
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {shelf !== 'past' && supplements.length > 0 ? (
        <Group title="Supplements" action={onAddSupplement ? { label: 'Add', onPress: onAddSupplement } : undefined}>
          {supplements.map((m) => (
            <MedicineRow key={m.id} medicine={m} saved={m.answer} onAnswer={(a) => onAnswer(m.id, a)} onOpen={() => onOpen(m)} />
          ))}
        </Group>
      ) : null}
    </>
  );
}

/** A heading over a card of rows, 12 either side of a hairline. */
function Group({ title, action, children }: { title: string; action?: { label: string; onPress: () => void }; children: React.ReactNode[] }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHead}>
        <Text style={Type.sectionLabel} accessibilityRole="header">
          {title}
        </Text>
        {action ? (
          <Pressable onPress={action.onPress} hitSlop={8} accessibilityRole="button">
            <Text style={styles.action}>{action.label}</Text>
          </Pressable>
        ) : null}
      </View>
      <View style={[styles.card, styles.rows]}>
        {children.map((row, i) => (
          <View key={i} style={styles.rowGap}>
            {i > 0 ? <View style={styles.rule} /> : null}
            {row}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 12 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  action: { fontFamily: FontFamily.medium, fontSize: 14, color: Colors.inkPrimary },
  card: {
    backgroundColor: Colors.cardFill,
    borderRadius: 8,
    paddingHorizontal: 12,
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.03)',
  },
  rows: { paddingVertical: 12, gap: 12 },
  rowGap: { gap: 12 },
  rule: { height: 0.8, backgroundColor: Colors.rule },
  ruleBelow: { borderBottomWidth: 1, borderBottomColor: Colors.rule },
  pastRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  words: { flex: 1, gap: 4 },
  pressed: { opacity: 0.7 },
});
