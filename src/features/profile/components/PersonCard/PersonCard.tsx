import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import PageGround from '@/shared/components/PageGround/PageGround';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { Type } from '@/shared/constants/typography';

type Props = { name: string; email: string; photoUrl: string | null };

/** Who the patient is: photo (or initials), name and email, on the page's gradient in a hairline. */
export default function PersonCard({ name, email, photoUrl }: Props) {
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
  // The photo link expires after 15 minutes: a link that fails shows the initials instead.
  const [broken, setBroken] = useState<string | null>(null);
  const photo = photoUrl && photoUrl !== broken ? photoUrl : null;

  return (
    <View style={styles.card}>
      <PageGround />
      {photo ? (
        <Image
          source={{ uri: photo }}
          style={styles.photo}
          onError={() => setBroken(photo)}
          accessibilityIgnoresInvertColors
        />
      ) : (
        <View style={[styles.photo, styles.initials]} accessible={false}>
          <Text style={styles.initialsText}>{initials}</Text>
        </View>
      )}
      <View style={styles.words}>
        <Text style={Type.section} numberOfLines={1} accessibilityRole="header">
          {name}
        </Text>
        <Text style={styles.email} numberOfLines={1}>
          {email}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    overflow: 'hidden',
  },
  photo: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: Colors.rule },
  initials: { alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primaryTint },
  initialsText: { fontFamily: FontFamily.semibold, fontSize: 15, lineHeight: 20, color: Colors.inkPrimary },
  words: { flex: 1, gap: 2 },
  email: { fontFamily: FontFamily.regular, fontSize: 14, lineHeight: 20, color: Colors.secondary },
});
