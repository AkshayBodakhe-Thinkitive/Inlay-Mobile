import { useMutation } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';

import { problemMessage } from '@/shared/api/problem';
import { greetingName, usePatientDetails } from '@/shared/hooks/usePatient';

import { saveWhatMattersMost } from '../services/onboardingService';
import { ratingFrom, ratingQuestion, symptomsFrom } from '../utils/symptoms';

/*
 * "What Matters Most": a short scripted chat while the record builds.
 *   1. the patient types up to three symptoms;
 *   2. the assistant asks for a 1 to 10 rating of each, one at a time;
 *   3. a card reads them back: "Looks right, continue" saves them (ONB-12), "Change one" lets the
 *      patient pick symptoms to replace, each new one rated in turn.
 * The replies are scripted, not AI.
 */

/** How long the assistant "types" before a line, and the pause between two lines. */
const THINK_MS = 800;
const BETWEEN_MS = 600;

/** What the newest assistant message asks for. */
export type ChatAsk = 'symptoms' | 'rate' | 'confirm' | 'replace';

export type ChatMessage = {
  id: number;
  from: 'bot' | 'me';
  text: string;
  ask?: ChatAsk;
  /** The read-back card under a "confirm" message, as it was when asked. */
  card?: { symptoms: string[]; ratings: (number | undefined)[] };
};

const OPENING = [
  'A few questions while your record builds. Type or tap the mic, whichever is easier.',
  'What are the three physical or emotional symptoms that bother you most right now? Answer in your own words.',
];

const countWord = (n: number) => (n === 3 ? 'three' : n === 2 ? 'two' : 'one');

export function useWhatMattersMost(onSaved: () => void) {
  const { data: details } = usePatientDetails();
  const name = greetingName(details);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  // The opening lines are on their way when the screen opens.
  const [typing, setTyping] = useState(true);
  const [draft, setDraft] = useState('');
  const [symptoms, setSymptoms] = useState<string[]>([]);
  /** Lined up with `symptoms`; undefined until that one is rated. */
  const [ratings, setRatings] = useState<(number | undefined)[]>([]);
  /** The symptom being rated in the first pass. */
  const [at, setAt] = useState(0);
  /** "Change one": the indexes still to replace, and the new symptom waiting for its rating. */
  const [queue, setQueue] = useState<number[]>([]);
  const [replacing, setReplacing] = useState<{ index: number; symptom: string }>();

  const nextId = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const save = useMutation({ mutationFn: saveWhatMattersMost, onSuccess: onSaved });

  const add = useCallback((m: Omit<ChatMessage, 'id'>) => {
    nextId.current += 1;
    const id = nextId.current;
    setMessages((all) => [...all, { ...m, id }]);
  }, []);

  /** The assistant's `lines` land one after another; `ask` lands on the last. */
  const schedule = useCallback(
    (lines: string[], ask: ChatAsk, card?: ChatMessage['card']) => {
      lines.forEach((text, i) => {
        const last = i === lines.length - 1;
        timers.current.push(
          setTimeout(
            () => {
              add({ from: 'bot', text, ...(last ? { ask, card } : {}) });
              if (last) setTyping(false);
            },
            THINK_MS + i * (THINK_MS + BETWEEN_MS),
          ),
        );
      });
    },
    [add],
  );

  useEffect(() => {
    schedule(OPENING, 'symptoms');
  }, [schedule]);

  /** The assistant "types", then writes `lines`. */
  const say = (lines: string[], ask: ChatAsk, card?: ChatMessage['card']) => {
    setTyping(true);
    schedule(lines, ask, card);
  };

  const mine = (text: string) => {
    add({ from: 'me', text });
    setDraft('');
  };

  const last = messages[messages.length - 1];
  /** What the chat waits for now; nothing while the assistant is typing. */
  const live: ChatAsk | undefined = !typing && last?.from === 'bot' ? last.ask : undefined;

  function readBack(list: string[], given: (number | undefined)[], lead: string) {
    const these = list.length === 1 ? 'is the one' : `are the ${countWord(list.length)}`;
    say([`${lead} Here ${these} I'll track. Change any of them before I save.`], 'confirm', {
      symptoms: list,
      ratings: given,
    });
  }

  function sendSymptoms(text: string) {
    const list = symptomsFrom(text);
    if (!list.length) return;
    mine(text.trim());
    setSymptoms(list);
    setRatings(list.map(() => undefined));
    setAt(0);
    const each = list.length === 1 ? 'it bothers' : 'each one bothers';
    say(
      [
        `Thanks. I'll ask how much ${each} you, starting with ${list[0].toLowerCase()}.`,
        `Thinking about the past two weeks: ${ratingQuestion(list[0])}`,
      ],
      'rate',
    );
  }

  function replaceWith(text: string) {
    const [next] = symptomsFrom(text);
    if (!next || !queue.length) return;
    mine(text.trim());
    // The list changes once the new symptom is rated.
    setReplacing({ index: queue[0], symptom: next });
    say([ratingQuestion(next)], 'rate');
  }

  function rate(n: number) {
    mine(String(n));
    if (replacing) {
      const list = symptoms.map((s, i) => (i === replacing.index ? replacing.symptom : s));
      const given = ratings.map((r, i) => (i === replacing.index ? n : r));
      const rest = queue.slice(1);
      setSymptoms(list);
      setRatings(given);
      setQueue(rest);
      setReplacing(undefined);
      if (rest.length) say([`Sure. What would you like in place of ${list[rest[0]].toLowerCase()}?`], 'replace');
      else readBack(list, given, 'Updated.');
      return;
    }
    const given = ratings.map((r, i) => (i === at ? n : r));
    setRatings(given);
    const following = given.findIndex((r, i) => i > at && r === undefined);
    if (following >= 0) {
      setAt(following);
      say([ratingQuestion(symptoms[following])], 'rate');
      return;
    }
    readBack(symptoms, given, `That's helpful${name ? `, ${name}` : ''}.`);
  }

  /** "Change one": the picked symptoms are replaced one at a time. */
  function change(indexes: number[]) {
    if (!indexes.length) return;
    save.reset();
    mine(`Change ${indexes.map((i) => symptoms[i].toLowerCase()).join(', ')}`);
    setQueue(indexes);
    say([`Sure. What would you like in place of ${symptoms[indexes[0]].toLowerCase()}?`], 'replace');
  }

  /** "Looks right, continue": saves every symptom with its rating. */
  function confirm() {
    if (save.isPending) return;
    save.mutate(symptoms.map((s, i) => ({ name: s, rating: ratings[i] ?? 0 })));
  }

  function send() {
    if (live === 'symptoms') sendSymptoms(draft);
    else if (live === 'replace') replaceWith(draft);
    else if (live === 'rate') {
      const n = ratingFrom(draft);
      if (n !== undefined) rate(n);
    }
  }

  const canSend =
    live === 'symptoms' || live === 'replace'
      ? symptomsFrom(draft).length > 0
      : live === 'rate'
        ? ratingFrom(draft) !== undefined
        : false;

  const placeholder =
    live === 'rate'
      ? 'Or type a number from 1 to 10'
      : live === 'replace'
        ? 'Type the new symptom...'
        : 'Type your three symptoms...';

  return {
    messages,
    typing,
    live,
    draft,
    setDraft,
    canSend,
    placeholder,
    send,
    rate,
    change,
    confirm,
    saving: save.isPending,
    saveError: save.error ? problemMessage(save.error, 'Couldn’t save your answers. Please try again.') : undefined,
  };
}
