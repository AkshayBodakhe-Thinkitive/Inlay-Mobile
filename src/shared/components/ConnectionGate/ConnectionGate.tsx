import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { BackHandler, StyleSheet, Text, View } from "react-native";
import {
  SafeAreaInsetsContext,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import { queryClient } from "@/shared/api/queryClient";
import Button from "@/shared/components/Button/Button";
import { IconWifiOff } from "@/shared/components/Icons/Icons";
import { Colors } from "@/shared/constants/colors";
import { FontFamily } from "@/shared/constants/FontConstants";
import { Width } from "@/shared/constants/layout";
import { Type } from "@/shared/constants/typography";
import { useOnline } from "@/shared/hooks/useOnline";
import { checkConnection } from "@/shared/services/connection";

/*
 * What the app shows about the connection, around everything else:
 * - Offline with nothing loaded yet (the app was opened offline, or signed out): a full screen
 *   "No internet connection" covers the app. The app stays mounted underneath, so it carries on
 *   where it was when the connection returns, and the screen closes by itself.
 * - Offline with data already loaded: a slim bar across the top, above the status bar's space; the
 *   screens move down under it (their top inset becomes 0) and keep what they have.
 * The cache lives in memory only (queryClient.ts), so "loaded" means since the app was opened.
 */

const cache = queryClient.getQueryCache();
const subscribe = (onChange: () => void) => cache.subscribe(onChange);
const hasData = () => cache.getAll().some((q) => q.state.dataUpdatedAt > 0);

export default function ConnectionGate({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const online = useOnline();
  const loaded = useSyncExternalStore(subscribe, hasData, hasData);
  const blocked = !online && !loaded;
  const bar = !online && !blocked;

  // Android's back button would move the hidden screens behind the full screen.
  useEffect(() => {
    if (!blocked) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => true);
    return () => sub.remove();
  }, [blocked]);

  return (
    <View style={styles.fill}>
      {bar ? <OfflineBar top={insets.top} /> : null}
      <SafeAreaInsetsContext.Provider
        value={bar ? { ...insets, top: 0 } : insets}
      >
        <View
          style={styles.fill}
          accessibilityElementsHidden={blocked}
          importantForAccessibility={blocked ? "no-hide-descendants" : "auto"}
        >
          {children}
        </View>
      </SafeAreaInsetsContext.Provider>
      {blocked ? <NoInternetScreen /> : null}
    </View>
  );
}

function NoInternetScreen() {
  const [checking, setChecking] = useState(false);
  const [stillOffline, setStillOffline] = useState(false);

  const retry = async () => {
    setChecking(true);
    const online = await checkConnection();
    setChecking(false);
    setStillOffline(!online);
  };

  return (
    <View
      style={[StyleSheet.absoluteFill, styles.page]}
      accessibilityViewIsModal
    >
      <View style={styles.column}>
        <View style={styles.badge}>
          <IconWifiOff size={32} color={Colors.primary} />
        </View>
        <Text style={styles.title} accessibilityRole="header">
          No internet connection
        </Text>
        <Text style={styles.body}>
          Check your Wi-Fi or mobile data, then try again.
        </Text>
        {stillOffline ? (
          <Text
            style={[Type.label, styles.still]}
            accessibilityLiveRegion="polite"
          >
            Still no connection.
          </Text>
        ) : null}
        <View style={styles.button}>
          <Button
            title="Try again"
            onPress={() => void retry()}
            loading={checking}
          />
        </View>
      </View>
    </View>
  );
}

function OfflineBar({ top }: { top: number }) {
  return (
    <View
      style={[styles.bar, { paddingTop: top + 6 }]}
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
    >
      <IconWifiOff size={16} color={Colors.amber} />
      <Text style={styles.barText}>You’re offline.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: {
    backgroundColor: Colors.background,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    zIndex: 20,
  },
  column: {
    width: "100%",
    maxWidth: Width.column,
    alignItems: "center",
    gap: 12,
  },
  badge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.primaryTint,
    marginBottom: 8,
  },
  title: {
    fontFamily: FontFamily.semibold,
    fontSize: 20,
    lineHeight: 28,
    color: Colors.content,
    textAlign: "center",
  },
  body: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.secondary,
    textAlign: "center",
  },
  still: { textAlign: "center" },
  button: { alignSelf: "stretch", marginTop: 12 },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 6,
    backgroundColor: Colors.amberTint,
  },
  barText: {
    flexShrink: 1,
    fontFamily: FontFamily.medium,
    fontSize: 13,
    lineHeight: 18,
    color: Colors.content,
  },
});
