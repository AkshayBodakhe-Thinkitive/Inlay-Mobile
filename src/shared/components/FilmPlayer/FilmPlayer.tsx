import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { Colors } from '@/shared/constants/colors';

const CLIPS = {
  welcome: require('../../../../assets/videos/welcome.mp4'),
};

/** Every clip's shape: 1200 by 936. */
const RATIO = 1200 / 936;

type Props = { film: keyof typeof CLIPS; label: string; autoplay?: boolean };

/** A short video in a rounded frame at its own shape, with the player's own controls. Silent. */
export default function FilmPlayer({ film, label, autoplay = false }: Props) {
  const player = useVideoPlayer(CLIPS[film], (p) => {
    p.muted = true;
  });

  // Starts once it is on screen, when the picture has somewhere to draw.
  useEffect(() => {
    if (autoplay) player.play();
  }, [player, autoplay]);

  return (
    <View style={styles.video}>
      <VideoView
        player={player}
        style={styles.picture}
        contentFit="contain"
        nativeControls
        accessibilityLabel={label}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  // A light edge, so the pale picture doesn't melt into the page.
  video: {
    width: '100%',
    aspectRatio: RATIO,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    backgroundColor: Colors.primaryTint,
  },
  // On the web the video element keeps its own size unless told.
  picture: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
});
