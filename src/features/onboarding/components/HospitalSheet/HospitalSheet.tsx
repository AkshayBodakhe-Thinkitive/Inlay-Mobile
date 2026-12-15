import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';

import BottomSheet from '@/shared/components/BottomSheet/BottomSheet';
import { IconChevronRight, IconClinic, IconSearch } from '@/shared/components/Icons/Icons';
import LoadProblem from '@/shared/components/LoadProblem/LoadProblem';
import TextInput from '@/shared/components/TextInput/TextInput';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';

import { useHospitalSearch } from '../../hooks/useHospitalSearch';
import type { Hospital, RecordSource } from '../../types';

type Props = {
  /** The record system to search; the sheet is open while it is set. */
  source: RecordSource | undefined;
  onPick: (hospital: Hospital) => void;
  onClose: () => void;
};

/**
 * "Find your hospital": search the hospitals and clinics on a record system, then pick one to log
 * in to its patient portal. Not in the design (the prototype connects without asking); it uses
 * the app's bottom sheet, field and list rows. A hospital already connected shows as such.
 */
export default function HospitalSheet({ source, onPick, onClose }: Props) {
  const list = useHospitalSearch(source?.id);

  return (
    <BottomSheet visible={!!source} title="Find your hospital" onClose={onClose} avoidKeyboard>
      <TextInput
        label={`Hospitals and clinics on ${source?.name ?? 'your record system'}`}
        icon={IconSearch}
        value={list.search}
        onChangeText={list.setSearch}
        placeholder="Search by name"
        autoCorrect={false}
        returnKeyType="search"
        testID="hospital-search"
      />

      {list.loading ? (
        <ActivityIndicator color={Colors.primary} style={styles.loading} />
      ) : list.failed ? (
        <LoadProblem problem={list.problem} fallback="We couldn’t load the hospitals." onRetry={list.retry} />
      ) : list.hospitals.length === 0 ? (
        <Text style={styles.note}>
          {list.searched ? `No hospitals match “${list.searched}”.` : 'No hospitals to show yet.'}
        </Text>
      ) : (
        <View style={styles.list}>
          {list.hospitals.map((h) => (
            <HospitalRow key={h.id} hospital={h} onPress={() => onPick(h)} />
          ))}
          {list.hasMore ? <Text style={styles.note}>Keep typing to narrow the list.</Text> : null}
        </View>
      )}
    </BottomSheet>
  );
}

function HospitalRow({ hospital, onPress }: { hospital: Hospital; onPress: () => void }) {
  const connected = hospital.alreadyConnected;
  return (
    <Pressable
      onPress={onPress}
      disabled={connected}
      accessibilityRole="button"
      accessibilityState={{ disabled: connected }}
      accessibilityLabel={`${hospital.name}, ${hospital.place}${connected ? ', connected' : ''}`}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
      <View style={styles.logo}>
        {hospital.logoUrl ? (
          <Image source={{ uri: hospital.logoUrl }} style={styles.logoImage} accessible={false} />
        ) : (
          <IconClinic size={18} color={Colors.primary} />
        )}
      </View>
      <View style={styles.text}>
        <Text style={styles.name} numberOfLines={2}>
          {hospital.name}
        </Text>
        {hospital.place ? <Text style={styles.place}>{hospital.place}</Text> : null}
      </View>
      {connected ? (
        <View style={styles.status}>
          <View style={styles.dot} />
          <Text style={styles.connected}>Connected</Text>
        </View>
      ) : (
        <IconChevronRight color={Colors.muted} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  loading: { paddingVertical: 24 },
  list: { marginTop: 8 },
  note: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.muted,
    textAlign: 'center',
    paddingVertical: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  rowPressed: { backgroundColor: Colors.primaryTint },
  logo: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logoImage: { width: 36, height: 36 },
  text: { flex: 1, gap: 2 },
  name: { fontFamily: FontFamily.medium, fontSize: 15, lineHeight: 20, color: Colors.text },
  place: { fontFamily: FontFamily.regular, fontSize: 13, lineHeight: 18, color: Colors.muted },
  status: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.success },
  connected: { fontFamily: FontFamily.regular, fontSize: 13, color: Colors.muted },
});
