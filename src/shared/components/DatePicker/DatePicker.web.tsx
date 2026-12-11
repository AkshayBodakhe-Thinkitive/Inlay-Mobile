import { useState } from 'react';

import BottomSheet from '@/shared/components/BottomSheet/BottomSheet';
import Calendar from '@/shared/components/Calendar/Calendar';
import { formatDateValue, parseDateInput } from '@/shared/utils/date';

import { DateField, startDate, type DatePickerProps } from './DateField';

/**
 * Web build of the date field. The native picker (DatePicker.tsx) has no web version, so the
 * calendar icon opens a calendar sheet instead: years, then months, then days.
 */
export default function DatePicker({ minDate, maxDate, initialDate, ...field }: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const value = parseDateInput(field.value);

  return (
    <>
      <DateField {...field} onPick={() => setOpen(true)} />
      <BottomSheet visible={open} title={field.label} onClose={() => setOpen(false)}>
        {/* Mounted only while open, so it starts again from the field's current value each time. */}
        {open ? (
          <Calendar
            value={value}
            min={minDate}
            max={maxDate}
            initialView={value ? 'days' : 'years'}
            initialMonth={startDate({ ...field, minDate, maxDate, initialDate })}
            onPick={(date) => {
              field.onChangeText(formatDateValue(date));
              setOpen(false);
            }}
          />
        ) : null}
      </BottomSheet>
    </>
  );
}
