import type { ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Button from "@/shared/components/Button/Button";
import FormError from "@/shared/components/FormError/FormError";
import { IconBack } from "@/shared/components/Icons/Icons";
import { Colors } from "@/shared/constants/colors";
import { FontFamily } from "@/shared/constants/FontConstants";
import { Space, Width } from "@/shared/constants/layout";
import { usePullToRefresh } from "@/shared/hooks/usePullToRefresh";

// The design's side margin on setup screens (the auth screens use the wider Space.gutter).
const GUTTER = 16;

type Props = {
  /** Large heading at the top. Omit when the screen leads with an illustration. */
  title?: string;
  /** One line under the title. */
  description?: string;
  /** Shows a back button; leave out on the first setup screen. */
  onBack?: () => void;
  footerTitle: string;
  onFooterPress: () => void;
  footerLoading?: boolean;
  footerDisabled?: boolean;
  /** Shown above the button, e.g. "Tick the box to agree first." */
  error?: string;
  /** Pull to refresh: reloads what the screen shows. Leave out on a screen with nothing to reload. */
  onRefresh?: () => Promise<unknown>;
  children: ReactNode;
};

const noRefresh = () => Promise.resolve();

/** Setup screen: scrolling content on a soft background with a fixed footer button. */
export default function OnboardingScreen({
  title,
  description,
  onBack,
  footerTitle,
  onFooterPress,
  footerLoading,
  footerDisabled,
  error,
  onRefresh,
  children,
}: Props) {
  const refreshControl = usePullToRefresh(onRefresh ?? noRefresh);
  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScrollView
        style={styles.fill}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={onRefresh ? refreshControl : undefined}
      >
        {onBack ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={onBack}
            hitSlop={8}
            style={styles.back}
          >
            <IconBack color={Colors.muted} />
          </Pressable>
        ) : null}
        {title ? (
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
        ) : null}
        {description ? <Text style={styles.description}>{description}</Text> : null}
        <View style={styles.body}>{children}</View>
      </ScrollView>
      <View style={styles.footer}>
        <View style={styles.footerInner}>
          <FormError message={error} />
          <Button
            title={footerTitle}
            onPress={onFooterPress}
            loading={footerLoading}
            disabled={footerDisabled}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.surface },
  fill: { flex: 1 },
  // On a tablet the content stays a phone-width column in the middle.
  scroll: {
    flexGrow: 1,
    width: "100%",
    maxWidth: Width.column + GUTTER * 2,
    alignSelf: "center",
    paddingHorizontal: GUTTER,
    paddingTop: 16,
    paddingBottom: 24,
  },
  back: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.cardBorder,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  title: {
    fontFamily: FontFamily.semibold,
    fontSize: 24,
    lineHeight: 34,
    letterSpacing: -0.5,
    color: Colors.text,
    marginBottom: 20,
  },
  // Pulls up under the title, whose bottom margin is sized for a body that follows directly.
  description: {
    fontFamily: FontFamily.regular,
    fontSize: 16,
    lineHeight: 24,
    color: Colors.muted,
    marginTop: -12,
    marginBottom: 20,
  },
  body: { gap: Space.section },
  footerInner: { gap: 12, width: "100%", maxWidth: Width.column, alignSelf: "center" },
  footer: {
    paddingHorizontal: GUTTER,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: Colors.background,
    borderTopWidth: 1,
    borderTopColor: Colors.cardBorder,
  },
});
