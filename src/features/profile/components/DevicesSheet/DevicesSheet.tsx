import { StyleSheet, Text, View } from 'react-native';

import BottomSheet from '@/shared/components/BottomSheet/BottomSheet';
import Button from '@/shared/components/Button/Button';
import TextButton from '@/shared/components/TextButton/TextButton';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';

type Props = { visible: boolean; onClose: () => void; onSeePlan: () => void };

/**
 * "Watch, ring or scale" for a patient who isn't a member: devices come with the paid plan, so
 * this says what syncing one would do and offers the plan. No price.
 */
export default function DevicesSheet({ visible, onClose, onSeePlan }: Props) {
  return (
    <BottomSheet visible={visible} title="Watch and scale sync comes with the plan" onClose={onClose}>
      <Text style={styles.text}>
        With the plan, connect a watch, ring or scale and your plan uses your steps, sleep and weight to
        adjust each week. Your record keeps updating from your doctors either way.
      </Text>
      <View style={styles.actions}>
        <Button title="See the plan" onPress={onSeePlan} />
        <View style={styles.quiet}>
          <TextButton title="Not now" onPress={onClose} />
        </View>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  text: { fontFamily: FontFamily.regular, fontSize: 15, lineHeight: 22, color: Colors.secondary },
  actions: { gap: 8 },
  quiet: { alignItems: 'center' },
});
