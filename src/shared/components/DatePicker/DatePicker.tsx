import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Keyboard, Platform, StyleSheet, View } from 'react-native';

import BottomSheet from '@/shared/components/BottomSheet/BottomSheet';
import Button from '@/shared/components/Button/Button';
import { Colors } from '@/shared/constants/colors';
import { formatDateValue } from '@/shared/utils/date';

import { DateField, startDate, type DatePickerProps } from './DateField';

/**
 * Date field: type MM/DD/YYYY, or tap the calendar icon for the phone's own date picker, with
 * month, day and year wheels.
 * - iOS: the wheels in a sheet; Done fills the field, a tap outside leaves it as it was.
 * - Android: the system date dialog in its wheel style; OK fills the field.
 * The web build uses DatePicker.web.tsx (no native picker there).
 */
export default function DatePicker({ minDate, maxDate, initialDate, ...field }: DatePickerProps) {
  const [draft, setDraft] = useState<Date | null>(null);

  const open = () => {
    Keyboard.dismiss();
    const start = startDate({ ...field, minDate, maxDate, initialDate });
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        mode: 'date',
        display: 'spinner',
        value: start,
        minimumDate: minDate,
        maximumDate: maxDate,
        onValueChange: (_event, date) => field.onChangeText(formatDateValue(date)),
      });
    } else {
      setDraft(start);
    }
  };

  return (
    <>
      <DateField {...field} onPick={open} />
      {Platform.OS === 'ios' ? (
        <BottomSheet visible={draft !== null} title={field.label} onClose={() => setDraft(null)}>
          {draft ? (
            <View style={styles.sheet}>
              <DateTimePicker
                mode="date"
                display="spinner"
                value={draft}
                minimumDate={minDate}
                maximumDate={maxDate}
                onValueChange={(_event, date) => setDraft(date)}
                themeVariant="light"
                textColor={Colors.text}
                locale="en-US"
                style={styles.wheels}
              />
              <Button
                title="Done"
                onPress={() => {
                  field.onChangeText(formatDateValue(draft));
                  setDraft(null);
                }}
                testID={field.testID ? `${field.testID}-done` : undefined}
              />
            </View>
          ) : null}
        </BottomSheet>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  sheet: { gap: 12 },
  wheels: { alignSelf: 'stretch' },
});
