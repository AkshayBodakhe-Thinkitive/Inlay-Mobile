import { useId, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { Colors } from '@/shared/constants/colors';

/**
 * The page's soft gradient (158deg, #F8F8F8 to #F1F5F9), drawn at the measured size: on a phone
 * react-native-svg sizes a percentage Svg only once. Put it first inside the view that holds the
 * page's content.
 */
export default function PageGround() {
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const id = `ground${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize((s) => (s && Math.abs(s.w - width) < 0.5 && Math.abs(s.h - height) < 0.5 ? s : { w: width, h: height }));
  };

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: Colors.page }]} onLayout={onLayout} pointerEvents="none">
      {size ? (
        <Svg width={size.w} height={size.h}>
          <Defs>
            <LinearGradient id={id} x1="0.32" y1="0" x2="0.68" y2="1">
              <Stop offset="0" stopColor={Colors.pageFrom} />
              <Stop offset="1" stopColor={Colors.page} />
            </LinearGradient>
          </Defs>
          <Rect width={size.w} height={size.h} fill={`url(#${id})`} />
        </Svg>
      ) : null}
    </View>
  );
}
