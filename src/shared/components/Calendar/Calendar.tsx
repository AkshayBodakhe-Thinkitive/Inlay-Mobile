import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
} from '@/shared/components/Icons/Icons';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { Type } from '@/shared/constants/typography';

/*
 * A calendar to pick one day, after the prototype's DatePickerSheet
 * (Inlay-Project/src/components/date-time-picker.tsx): a month with Back and Next, the weekday
 * letters and the days in a grid, today on a grey tint, the chosen day filled teal, days that
 * can't be picked faded.
 *
 * Added for dates far back, such as a date of birth: the month's title opens a grid of years,
 * then of months, so 1965 is three taps away instead of seven hundred.
 */

export type CalendarView = 'days' | 'months' | 'years';

type Props = {
  /** The chosen day. */
  value?: Date;
  /** The first and last days that can be picked. */
  min?: Date;
  max?: Date;
  onPick: (date: Date) => void;
  /** Where it opens without a value: the month of `value ?? max ?? today`, or the years around it. */
  initialView?: CalendarView;
  /** The month (or, in the years view, the years) it opens on without a value. Default: max, or today. */
  initialMonth?: Date;
};

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
/** Years shown at once in the years view: four across, five down. */
const YEARS_PER_PAGE = 20;

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const sameDay = (a: Date, b?: Date) =>
  !!b &&
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();
/** Months counted from year 0, so two months compare as numbers. */
const monthIndex = (y: number, m: number) => y * 12 + m;

/** The weeks of a month, Sunday first, with blanks before the 1st and after the last day. */
function weeksOf(year: number, month: number): (Date | null)[][] {
  const blanks = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array<null>(blanks).fill(null),
    ...Array.from({ length: days }, (_, i) => new Date(year, month, i + 1)),
  ];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
}

export default function Calendar({ value, min, max, onPick, initialView = 'days', initialMonth }: Props) {
  const today = startOfDay(new Date());
  const lo = min ? startOfDay(min) : undefined;
  const hi = max ? startOfDay(max) : undefined;
  const start = value ?? initialMonth ?? hi ?? today;

  const [view, setView] = useState<CalendarView>(value ? 'days' : initialView);
  const [month, setMonth] = useState({ y: start.getFullYear(), m: start.getMonth() });
  // Year pages end on the last year that can be picked, so the newest page is full.
  const anchor = hi?.getFullYear() ?? start.getFullYear();
  const pageEndOf = (y: number) => anchor - YEARS_PER_PAGE * Math.floor((anchor - y) / YEARS_PER_PAGE);
  const [pageEnd, setPageEnd] = useState(() => pageEndOf(start.getFullYear()));

  const loYear = lo?.getFullYear() ?? -Infinity;
  const hiYear = hi?.getFullYear() ?? Infinity;
  const loMonth = lo ? monthIndex(lo.getFullYear(), lo.getMonth()) : -Infinity;
  const hiMonth = hi ? monthIndex(hi.getFullYear(), hi.getMonth()) : Infinity;
  const current = monthIndex(month.y, month.m);

  const moveMonth = (by: number) =>
    setMonth(({ y, m }) => {
      const i = monthIndex(y, m) + by;
      return { y: Math.floor(i / 12), m: ((i % 12) + 12) % 12 };
    });

  const openYear = (y: number) => {
    setMonth(({ m }) => {
      // Keep the month when it can be picked in that year; otherwise the nearest one that can.
      const i = Math.min(Math.max(monthIndex(y, m), loMonth), hiMonth);
      return { y, m: i - y * 12 };
    });
    setView('months');
  };

  let caption: { title: string; hint: string; onTitle?: () => void; back: Nav; next: Nav };
  let body: ReactNode;

  if (view === 'years') {
    const first = pageEnd - YEARS_PER_PAGE + 1;
    const years = Array.from({ length: YEARS_PER_PAGE }, (_, i) => first + i);
    caption = {
      title: `${first} – ${pageEnd}`,
      hint: 'Pick a year',
      back: { disabled: first <= loYear, onPress: () => setPageEnd(pageEnd - YEARS_PER_PAGE), label: 'Earlier years' },
      next: { disabled: pageEnd >= hiYear, onPress: () => setPageEnd(pageEnd + YEARS_PER_PAGE), label: 'Later years' },
    };
    body = (
      <Grid columns={4}>
        {years.map((y) => (
          <Cell
            key={y}
            text={String(y)}
            label={String(y)}
            chosen={value?.getFullYear() === y}
            today={today.getFullYear() === y}
            disabled={y < loYear || y > hiYear}
            onPress={() => openYear(y)}
          />
        ))}
      </Grid>
    );
  } else if (view === 'months') {
    caption = {
      title: String(month.y),
      hint: 'Pick a month, or tap the year to change it',
      onTitle: () => {
        setPageEnd(pageEndOf(month.y));
        setView('years');
      },
      back: { disabled: month.y - 1 < loYear, onPress: () => setMonth(({ y, m }) => ({ y: y - 1, m })), label: 'Previous year' },
      next: { disabled: month.y + 1 > hiYear, onPress: () => setMonth(({ y, m }) => ({ y: y + 1, m })), label: 'Next year' },
    };
    body = (
      <Grid columns={3}>
        {MONTHS.map((name, m) => {
          const i = monthIndex(month.y, m);
          return (
            <Cell
              key={name}
              text={name.slice(0, 3)}
              label={`${name} ${month.y}`}
              chosen={!!value && monthIndex(value.getFullYear(), value.getMonth()) === i}
              today={monthIndex(today.getFullYear(), today.getMonth()) === i}
              disabled={i < loMonth || i > hiMonth}
              onPress={() => {
                setMonth({ y: month.y, m });
                setView('days');
              }}
            />
          );
        })}
      </Grid>
    );
  } else {
    caption = {
      title: `${MONTHS[month.m]} ${month.y}`,
      hint: 'Tap to pick the month and year',
      onTitle: () => setView('months'),
      back: { disabled: current - 1 < loMonth, onPress: () => moveMonth(-1), label: 'Previous month' },
      next: { disabled: current + 1 > hiMonth, onPress: () => moveMonth(1), label: 'Next month' },
    };
    body = (
      <View>
        <View style={styles.week}>
          {WEEKDAYS.map((w) => (
            <Text key={w} style={[styles.dayCell, styles.weekday]} accessibilityLabel={w}>
              {w.slice(0, 2)}
            </Text>
          ))}
        </View>
        {weeksOf(month.y, month.m).map((week, i) => (
          <View key={i} style={styles.week}>
            {week.map((d, j) => {
              if (!d) return <View key={j} style={styles.dayCell} />;
              const chosen = sameDay(d, value);
              const disabled = (!!lo && d < lo) || (!!hi && d > hi);
              return (
                <View key={j} style={styles.dayCell}>
                  <Pressable
                    onPress={() => onPick(d)}
                    disabled={disabled}
                    accessibilityRole="button"
                    accessibilityState={{ selected: chosen, disabled }}
                    accessibilityLabel={`${WEEKDAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`}
                    style={({ pressed }) => [
                      styles.day,
                      sameDay(d, today) && styles.today,
                      chosen && styles.chosen,
                      pressed && styles.pressed,
                    ]}>
                    <Text style={[styles.cellText, disabled && styles.off, chosen && styles.chosenText]}>
                      {d.getDate()}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </View>
        ))}
      </View>
    );
  }

  return (
    <View style={styles.calendar}>
      <View style={styles.caption}>
        <NavButton dir="back" {...caption.back} />
        <Pressable
          onPress={caption.onTitle}
          disabled={!caption.onTitle}
          accessibilityRole={caption.onTitle ? 'button' : 'header'}
          accessibilityHint={caption.onTitle ? caption.hint : undefined}
          accessibilityLiveRegion="polite"
          hitSlop={8}
          style={({ pressed }) => [styles.titleButton, pressed && styles.pressed]}>
          <Text style={styles.title}>{caption.title}</Text>
          {caption.onTitle ? <IconChevronDown size={16} color={Colors.inkStrong} /> : null}
        </Pressable>
        <NavButton dir="next" {...caption.next} />
      </View>
      {body}
    </View>
  );
}

type Nav = { disabled: boolean; onPress: () => void; label: string };

function NavButton({ dir, disabled, onPress, label }: Nav & { dir: 'back' | 'next' }) {
  const Icon = dir === 'back' ? IconChevronLeft : IconChevronRight;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [styles.nav, disabled && styles.navOff, pressed && styles.pressed]}>
      <Icon size={16} color={Colors.inkStrong} />
    </Pressable>
  );
}

/** Cells in rows of `columns`, each taking an equal share of the row. */
function Grid({ columns, children }: { columns: number; children: ReactNode[] }) {
  const width = `${100 / columns}%` as const;
  return (
    <View style={styles.grid}>
      {children.map((child, i) => (
        <View key={i} style={[styles.gridCell, { width }]}>
          {child}
        </View>
      ))}
    </View>
  );
}

function Cell({
  text,
  label,
  chosen,
  today,
  disabled,
  onPress,
}: {
  text: string;
  label: string;
  chosen: boolean;
  today: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: chosen, disabled }}
      style={({ pressed }) => [
        styles.option,
        today && styles.today,
        chosen && styles.chosen,
        pressed && styles.pressed,
      ]}>
      <Text style={[styles.cellText, disabled && styles.off, chosen && styles.chosenText]}>{text}</Text>
    </Pressable>
  );
}

/** A day cell, and how tall each week row is. */
const DAY = 40;

const styles = StyleSheet.create({
  pressed: { opacity: 0.7 },
  calendar: { gap: 4 },
  caption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  titleButton: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, paddingVertical: 4 },
  title: { ...Type.section },
  nav: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  navOff: { opacity: 0.35 },

  week: { flexDirection: 'row' },
  dayCell: { flex: 1, height: DAY, alignItems: 'center', justifyContent: 'center' },
  weekday: { ...Type.label, textAlign: 'center', lineHeight: DAY },
  day: { width: DAY, height: DAY, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  cellText: {
    fontFamily: FontFamily.medium,
    fontSize: 15,
    color: Colors.inkStrong,
    fontVariant: ['tabular-nums'],
  },
  off: { color: Colors.tertiary, opacity: 0.45 },
  today: { backgroundColor: Colors.surface },
  chosen: { backgroundColor: Colors.primary },
  chosenText: { color: Colors.onPrimary },

  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 },
  gridCell: { padding: 4 },
  option: { height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
