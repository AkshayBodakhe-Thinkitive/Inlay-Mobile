import { StyleSheet, Text } from 'react-native';

import BottomSheet from '@/shared/components/BottomSheet/BottomSheet';
import Button from '@/shared/components/Button/Button';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';

type Props = {
  visible: boolean;
  name: string;
  onClose: () => void;
  onLogOut: () => void;
};

/**
 * TEMPORARY: what the profile photo opens until the Profile screen exists. For now it only
 * offers Log out, which ends the saved session.
 */
export default function AccountSheet({ visible, name, onClose, onLogOut }: Props) {
  return (
    <BottomSheet visible={visible} title="Your account" onClose={onClose}>
      {name ? <Text style={styles.line}>Signed in as {name}</Text> : null}
      <Button title="Log out" variant="outline" onPress={onLogOut} />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  line: { fontFamily: FontFamily.regular, fontSize: 15, lineHeight: 22, color: Colors.muted },
});
