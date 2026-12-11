import { IconCalendar } from '@/shared/components/Icons/Icons';
import TextInput, { type AppTextInputProps } from '@/shared/components/TextInput/TextInput';
import { formatDateInput, parseDateInput } from '@/shared/utils/date';

export type DatePickerProps = Omit<
  AppTextInputProps,
  'onChangeText' | 'value' | 'onIconPress' | 'iconLabel'
> & {
  /** MM/DD/YYYY, as typed or picked. */
  value: string;
  onChangeText: (value: string) => void;
  /** The first and last days the picker offers. Typed dates are checked by the form's validation. */
  minDate?: Date;
  maxDate?: Date;
  /** Where the picker starts when the field is empty (default: maxDate, or today). */
  initialDate?: Date;
};

/**
 * The date the picker opens on: the field's date when it holds a real one, else `initialDate`,
 * kept between min and max.
 */
export function startDate({ value, minDate, maxDate, initialDate }: DatePickerProps): Date {
  const start = parseDateInput(value) ?? initialDate ?? maxDate ?? new Date();
  if (minDate && start < minDate) return minDate;
  if (maxDate && start > maxDate) return maxDate;
  return start;
}

/**
 * The typed half of a date field: the number keypad, MM/DD/YYYY with slashes added as you type,
 * and the calendar icon, which opens the platform's picker (`onPick`).
 */
export function DateField({
  label,
  onPick,
  onChangeText,
  ...rest
}: Omit<DatePickerProps, 'minDate' | 'maxDate' | 'initialDate'> & { onPick: () => void }) {
  return (
    <TextInput
      icon={IconCalendar}
      onIconPress={onPick}
      iconLabel={`Choose ${label.toLowerCase()}`}
      keyboardType="number-pad"
      placeholder="MM/DD/YYYY"
      maxLength={10}
      autoComplete="birthdate-full"
      label={label}
      {...rest}
      onChangeText={(text) => onChangeText(formatDateInput(text))}
    />
  );
}
