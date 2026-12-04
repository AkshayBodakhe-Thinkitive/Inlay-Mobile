import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { BlurView } from 'expo-blur';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import AiOrbButton from '@/shared/components/AiOrb/AiOrbButton';
import {
  IconTabCare,
  IconTabHome,
  IconTabPlan,
  IconTabRecord,
  IconTabToDo,
  type TabIconProps,
} from '@/shared/components/Icons/Icons';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import type { AppTabParamList } from '@/navigation/types';
import type { ComponentType } from 'react';

/*
 * The signed-in app's bottom navigation: a floating, see-through pill that blurs the page under
 * it, five tabs (outline at rest, filled when selected), and beside it the assistant's orb.
 * It floats with no background of its own, so a screen scrolls right down beneath it.
 */

const TABS: Record<keyof AppTabParamList, { label: string; Icon: ComponentType<TabIconProps> }> = {
  Home: { label: 'Home', Icon: IconTabHome },
  ToDo: { label: 'To do', Icon: IconTabToDo },
  Record: { label: 'Record', Icon: IconTabRecord },
  Plan: { label: 'Plan', Icon: IconTabPlan },
  Care: { label: 'Care', Icon: IconTabCare },
};

const BLUR = 40;

/** The pill's height. */
export const TAB_BAR_HEIGHT = 54;

/** 8 above the screen edge, more over a home indicator. */
const barBottom = (insetBottom: number) => Math.max(insetBottom - 16, 8);

/** Room a scrolling screen leaves at its foot so its last card ends clear of the floating bar. */
export function useTabBarClearance() {
  const insets = useSafeAreaInsets();
  return barBottom(insets.bottom) + TAB_BAR_HEIGHT + 8;
}

export default function GlassTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const bottom = barBottom(insets.bottom);

  return (
    <View style={[styles.bar, { bottom }]} pointerEvents="box-none">
      <View style={styles.inner} pointerEvents="box-none">
        <View style={styles.pill} accessibilityRole="tablist">
          {/* The blur is rounded itself: on the web the wrapper's clip misses it. */}
          <BlurView intensity={BLUR} tint="light" style={[StyleSheet.absoluteFill, styles.pillBlur]} />
          {state.routes.map((route, index) => {
            const { label, Icon } = TABS[route.name as keyof AppTabParamList];
            const on = state.index === index;
            const ink = on ? Colors.tabInk : Colors.tabRest;

            const press = () => {
              const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!on && !event.defaultPrevented) navigation.navigate(route.name, route.params);
            };

            return (
              <Pressable
                key={route.key}
                onPress={press}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                accessibilityLabel={label}
                style={({ pressed }) => [styles.tab, pressed && styles.pressed]}>
                <View style={styles.tabInner}>
                  <Icon size={18} color={ink} active={on} cut={Colors.primaryTint} />
                  <Text style={[styles.label, { color: ink }]} numberOfLines={1}>
                    {label}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.orbWrap}>
          <BlurView intensity={BLUR} tint="light" style={[StyleSheet.absoluteFill, styles.orbBlur]} />
          {/* TODO: open the assistant once that screen exists. */}
          <AiOrbButton onPress={() => {}} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Floats over the page, 16 in from its sides.
  bar: { position: 'absolute', left: 0, right: 0, paddingHorizontal: 16 },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  pill: {
    flex: 1,
    height: TAB_BAR_HEIGHT,
    borderRadius: 50,
    borderWidth: 1,
    borderColor: Colors.glassEdge,
    // The tint at about half, so the blur shows through it.
    backgroundColor: Colors.glassFill,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.06)',
  },
  pillBlur: { borderRadius: 50 },
  orbBlur: { borderRadius: 26 },
  orbWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    overflow: 'hidden',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.06)',
  },
  tab: { flex: 1, height: 52, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.7 },
  tabInner: { alignItems: 'center', gap: 3 },
  label: { fontFamily: FontFamily.medium, fontSize: 10.5, lineHeight: 13 },
});
