import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconBack } from '@/shared/components/Icons/Icons';
import PageGround from '@/shared/components/PageGround/PageGround';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { usePullToRefresh } from '@/shared/hooks/usePullToRefresh';

type Props = {
  title: string;
  onBack?: () => void;
  /** A text action at the right of the header, e.g. "Mark all read". */
  action?: { label: string; onPress: () => void };
  /** Pinned under the page, e.g. the "Ask about …" button. */
  footer?: ReactNode;
  /** Pull to refresh: reloads what the page shows. Leave out on a page with nothing to reload. */
  onRefresh?: () => Promise<unknown>;
  /** Items 20 apart (the default), or none when the page lays itself out. */
  children: ReactNode;
};

const noRefresh = () => Promise.resolve();

/** A page opened over the tabs: a white header with a back caret and the title, content on the page gradient. */
export default function PageScreen({ title, onBack, action, footer, onRefresh, children }: Props) {
  const insets = useSafeAreaInsets();
  const refreshControl = usePullToRefresh(onRefresh ?? noRefresh);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View style={styles.headerInner}>
          {onBack ? (
            <Pressable
              onPress={onBack}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="Back"
              style={({ pressed }) => pressed && styles.pressed}>
              <IconBack size={24} color={Colors.detail} />
            </Pressable>
          ) : null}
          <Text style={styles.title} numberOfLines={1} accessibilityRole="header">
            {title}
          </Text>
          {action ? (
            <Pressable
              onPress={action.onPress}
              hitSlop={10}
              accessibilityRole="button"
              style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
              <Text style={styles.actionText}>{action.label}</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
      <View style={styles.fill}>
        <PageGround />
        <ScrollView
          contentContainerStyle={[styles.body, { paddingBottom: footer ? 24 : insets.bottom + 24 }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={onRefresh ? refreshControl : undefined}>
          {children}
        </ScrollView>
      </View>
      {footer ? (
        <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
          <View style={styles.footerInner}>{footer}</View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  fill: { flex: 1 },
  pressed: { opacity: 0.7 },
  header: {
    backgroundColor: Colors.background,
    borderBottomWidth: 1,
    borderBottomColor: Colors.rule,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  headerInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  title: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: 18,
    lineHeight: 26,
    color: Colors.content,
  },
  action: { marginLeft: 8 },
  actionText: { fontFamily: FontFamily.medium, fontSize: 14, lineHeight: 20, color: Colors.inkPrimary },
  // The signed-in page gutter (16); the column stays 420 wide on a large screen.
  body: {
    width: '100%',
    maxWidth: 420 + 32,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 20,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: Colors.cardBorder,
    backgroundColor: Colors.background,
    paddingTop: 12,
    paddingHorizontal: 16,
  },
  footerInner: { width: '100%', maxWidth: 420, alignSelf: 'center' },
});
