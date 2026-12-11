import { Fragment, useRef } from 'react';
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { OnboardingScreenProps } from '@/navigation/types';
import Appear from '@/shared/components/Appear/Appear';
import { IconBack } from '@/shared/components/Icons/Icons';
import PageGround from '@/shared/components/PageGround/PageGround';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';

import {
  AssistantGroup,
  bubbleText,
  ChatBar,
  chatColumn,
  MyBubble,
  ScoreChips,
  TheirBubble,
  TypingBubble,
} from '../components/Chat/Chat';
import SymptomCard from '../components/SymptomCard/SymptomCard';
import { useWhatMattersMost, type ChatMessage } from '../hooks/useWhatMattersMost';
import { MAX_RATING } from '../utils/symptoms';

const EXAMPLE = 'e.g., back pain, poor sleep, anxiety.';

/** Setup's "What Matters Most": a short chat about symptoms while the record builds. */
export default function WhatMattersMostScreen({ navigation }: OnboardingScreenProps<'WhatMattersMost'>) {
  const insets = useSafeAreaInsets();
  const scroll = useRef<ScrollViewInstance>(null);
  // Back to the build, which has kept running; it opens on the ready state once done.
  const chat = useWhatMattersMost(() => navigation.popTo('BuildRecord', { asked: true }));
  const { messages, typing, live } = chat;
  const last = messages[messages.length - 1];

  // The assistant's consecutive messages sit under one name.
  const groups: ChatMessage[][] = [];
  messages.forEach((m) => {
    const tail = groups[groups.length - 1];
    if (tail && tail[0].from === m.from) tail.push(m);
    else groups.push([m]);
  });

  return (
    <KeyboardAvoidingView style={styles.screen} behavior="padding">
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View style={styles.headerInner}>
          <Pressable
            onPress={() => navigation.goBack()}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Back"
            style={({ pressed }) => pressed && styles.pressed}>
            <IconBack size={24} color={Colors.detail} />
          </Pressable>
          <Text style={styles.title} numberOfLines={1} accessibilityRole="header">
            What Matters Most
          </Text>
        </View>
      </View>

      <View style={styles.fill}>
        <PageGround />
        <ScrollView
          ref={scroll}
          onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}
          contentContainerStyle={styles.thread}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {groups.map((g) =>
            g[0].from === 'me' ? (
              g.map((m) => <MyBubble key={m.id} text={m.text} />)
            ) : (
              <AssistantGroup key={g[0].id}>
                {g.map((m) => {
                  const newest = m === last;
                  const rating = m.ask === 'rate' && newest && live === 'rate';
                  return (
                    <Fragment key={m.id}>
                      <Appear lift={4} style={rating ? styles.stretch : undefined}>
                        <TheirBubble wide={rating}>
                          <Text style={bubbleText}>{m.text}</Text>
                          {m.ask === 'symptoms' ? <Text style={styles.example}>{EXAMPLE}</Text> : null}
                          {rating ? <ScoreChips max={MAX_RATING} onSelect={chat.rate} /> : null}
                        </TheirBubble>
                      </Appear>
                      {m.card ? (
                        <Appear lift={4} delay={120} style={styles.stretch}>
                          <SymptomCard
                            symptoms={m.card.symptoms}
                            ratings={m.card.ratings}
                            live={newest && live === 'confirm'}
                            saving={chat.saving}
                            error={newest ? chat.saveError : undefined}
                            onContinue={chat.confirm}
                            onChange={chat.change}
                          />
                        </Appear>
                      ) : null}
                    </Fragment>
                  );
                })}
              </AssistantGroup>
            ),
          )}
          {typing ? <TypingBubble /> : null}
        </ScrollView>
      </View>

      {/* The read-back card has its own buttons; the bar comes back when a step asks for typing. */}
      {live === 'confirm' ? (
        <View style={{ height: insets.bottom, backgroundColor: Colors.background }} />
      ) : (
        <ChatBar
          value={chat.draft}
          onChange={chat.setDraft}
          onSend={chat.send}
          canSend={chat.canSend}
          placeholder={chat.placeholder}
          bottom={insets.bottom}
          keyboardType={live === 'rate' ? 'number-pad' : 'default'}
        />
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  fill: { flex: 1 },
  pressed: { opacity: 0.7 },
  header: {
    backgroundColor: Colors.background,
    borderBottomWidth: 1,
    borderBottomColor: Colors.rule,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  headerInner: { ...chatColumn, maxWidth: 420, flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { flex: 1, fontFamily: FontFamily.medium, fontSize: 18, lineHeight: 26, color: Colors.content },
  thread: { ...chatColumn, paddingHorizontal: 16, paddingTop: 20, paddingBottom: 20, gap: 10 },
  stretch: { alignSelf: 'stretch' },
  example: { fontFamily: FontFamily.regular, fontSize: 13, lineHeight: 18, color: Colors.secondary, marginTop: 2 },
});
