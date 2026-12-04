import { useEffect, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import Button from '@/shared/components/Button/Button';
import FilmPlayer from '@/shared/components/FilmPlayer/FilmPlayer';
import { IconClose } from '@/shared/components/Icons/Icons';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';

const native = Platform.OS !== 'web';

/**
 * The welcome video: a short video of the whole program, as a popup over Home the first time the
 * patient reaches it. It plays on opening, with the player's own controls; the X and "Get started"
 * both close it.
 */
export default function WelcomeVideo({ onClose }: { onClose: () => void }) {
  const [enter] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.spring(enter, { toValue: 1, friction: 8, tension: 80, useNativeDriver: native }).start();
  }, [enter]);

  return (
    <View style={styles.frame} accessibilityViewIsModal>
      <Animated.View style={[styles.scrim, { opacity: enter }]} />
      <Animated.View
        style={[
          styles.card,
          {
            opacity: enter,
            transform: [
              { translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [28, 0] }) },
              { scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] }) },
            ],
          },
        ]}>
        <View style={styles.head}>
          <Text style={styles.title} accessibilityRole="header">
            What optimization gets you
          </Text>
          <Pressable
            onPress={onClose}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Close"
            style={styles.close}>
            <IconClose size={18} color={Colors.secondary} />
          </Pressable>
        </View>

        <FilmPlayer film="welcome" autoplay label="What optimization gets you, a 42 second video" />

        <View style={styles.action}>
          <Button title="Get started" onPress={onClose} />
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    zIndex: 10,
  },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0, 0, 0, 0.35)' },
  card: {
    width: '100%',
    maxWidth: 380,
    padding: 16,
    borderRadius: 24,
    backgroundColor: Colors.background,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: { fontFamily: FontFamily.semibold, fontSize: 18, lineHeight: 24, color: Colors.inkStrong },
  close: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
  },
  action: { marginTop: 20 },
});
