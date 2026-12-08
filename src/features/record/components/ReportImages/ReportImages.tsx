import { useState } from 'react';
import {
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type ImageSourcePropType,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconClose } from '@/shared/components/Icons/Icons';
import { Colors } from '@/shared/constants/colors';
import { Type } from '@/shared/constants/typography';

/** The scans sit on a neutral tint, so a pale page doesn't melt into the screen. */
const GROUND = '#F5F5F3';

/** The report's images, swiped one at a time with a count under them. Tapping one opens it full screen. */
export default function ReportImages({ images }: { images: ImageSourcePropType[] }) {
  const [width, setWidth] = useState(0);
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState<number>();

  return (
    <View style={styles.gallery} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {width > 0 ? (
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
          onScroll={(e) => Platform.OS === 'web' && setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
          scrollEventThrottle={64}
          style={styles.frames}>
          {images.map((src, i) => (
            <Pressable
              key={i}
              onPress={() => setOpen(i)}
              accessibilityRole="imagebutton"
              accessibilityLabel={`Image ${i + 1} of ${images.length}. Opens full screen.`}
              style={{ width: width - 2, height: width - 2 }}>
              <Image source={src} style={styles.frame} resizeMode="contain" />
            </Pressable>
          ))}
        </ScrollView>
      ) : null}
      <Text style={[Type.label, styles.count]}>{`${page + 1} of ${images.length}`}</Text>
      <FullScreen images={images} start={open} onClose={() => setOpen(undefined)} />
    </View>
  );
}

/** One image over everything, swiped like the gallery. On iPhone it pinches to zoom. */
function FullScreen({ images, start, onClose }: { images: ImageSourcePropType[]; start?: number; onClose: () => void }) {
  const { width, height } = useWindowDimensions();
  const inset = useSafeAreaInsets();
  const [page, setPage] = useState(0);

  return (
    <Modal visible={start !== undefined} animationType="fade" onRequestClose={onClose}>
      <View style={styles.dark}>
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          contentOffset={{ x: (start ?? 0) * width, y: 0 }}
          onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}>
          {images.map((src, i) => (
            <ScrollView
              key={i}
              style={{ width, height }}
              contentContainerStyle={styles.center}
              maximumZoomScale={4}
              minimumZoomScale={1}
              centerContent
              showsHorizontalScrollIndicator={false}
              showsVerticalScrollIndicator={false}>
              <Image source={src} style={{ width, height }} resizeMode="contain" accessibilityLabel="Report image" />
            </ScrollView>
          ))}
        </ScrollView>
        <View style={[styles.bar, { paddingTop: inset.top + 12 }]} pointerEvents="box-none">
          <Text style={Type.label}>{`${(start !== undefined && page === 0 ? start : page) + 1} of ${images.length}`}</Text>
          <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button" accessibilityLabel="Close" style={styles.close}>
            <IconClose size={20} color={Colors.inkStrong} />
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  gallery: { gap: 12 },
  frames: { borderRadius: 8, backgroundColor: GROUND, borderWidth: 1, borderColor: '#EAECF0', overflow: 'hidden' },
  frame: { width: '100%', height: '100%' },
  count: { textAlign: 'center' },
  dark: { flex: 1, backgroundColor: GROUND },
  center: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
  bar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  close: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: '#DFDFE4',
  },
});
