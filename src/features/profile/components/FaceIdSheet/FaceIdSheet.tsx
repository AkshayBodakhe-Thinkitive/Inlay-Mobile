import { StyleSheet, Text, View } from 'react-native';

import BottomSheet from '@/shared/components/BottomSheet/BottomSheet';
import Button from '@/shared/components/Button/Button';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { FaceIdWords } from '@/shared/services/faceId';

/** Shown when Face ID is switched on but the phone has no face or fingerprint set up. */
export default function FaceIdSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  return (
    <BottomSheet visible={visible} title={FaceIdWords.notSetUpTitle} onClose={onClose}>
      <Text style={styles.text}>{FaceIdWords.notSetUp}</Text>
      <View style={styles.actions}>
        <Button title="OK" onPress={onClose} />
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  text: { fontFamily: FontFamily.regular, fontSize: 14, lineHeight: 21, color: Colors.content },
  actions: { marginTop: 20 },
});
