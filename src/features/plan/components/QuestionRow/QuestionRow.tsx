import { Pressable, StyleSheet, Text, View } from 'react-native';

import { IconMoon, IconSmile } from '@/shared/components/Icons/Icons';
import SmallAction from '@/shared/components/SmallAction/SmallAction';
import Tag from '@/shared/components/Tag/Tag';
import { Colors } from '@/shared/constants/colors';
import { Type } from '@/shared/constants/typography';

import { questionnaireMeta } from '../../hooks/usePlanOffer';
import type { PlanQuestionnaire } from '../../types';

type Props = { questionnaire: PlanQuestionnaire; onStart: () => void };

/**
 * One questionnaire on the free Plan tab: open, it shows how long it takes (or how far it got)
 * with Start or Continue, and the whole row starts it; answered, it shows a Done tag.
 */
export default function QuestionRow({ questionnaire: q, onStart }: Props) {
  const Icon = q.id === 'sleep' ? IconMoon : IconSmile;
  const verb = q.answered > 0 ? 'Continue' : 'Start';
  const meta = questionnaireMeta(q);

  const body = (
    <>
      <View style={styles.tile}>
        <Icon size={16} color={Colors.primary} />
      </View>
      <View style={styles.words}>
        <Text style={Type.title}>{q.title}</Text>
        {q.done ? null : <Text style={Type.label}>{meta}</Text>}
      </View>
      {q.done ? (
        <Tag tone="ok">Done</Tag>
      ) : (
        <SmallAction label={verb} onPress={onStart} accessibilityLabel={`${verb}: ${q.title}`} />
      )}
    </>
  );

  if (q.done) {
    return (
      <View style={styles.row} accessible accessibilityLabel={`${q.title}. Done`}>
        {body}
      </View>
    );
  }
  return (
    <Pressable
      onPress={onStart}
      accessibilityRole="button"
      accessibilityLabel={`${q.title}. ${meta}`}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 12 },
  pressed: { opacity: 0.7 },
  tile: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primaryTint,
  },
  words: { flex: 1, gap: 2, paddingTop: 4 },
});
