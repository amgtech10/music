import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router, Tabs } from "expo-router";
import type { Href } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GlassCard } from "@/components/GlassCard";
import { MiniPlayer } from "@/components/MiniPlayer";
import { COLORS } from "@/constants/theme";

type TabRoute = { key: string; name: string };

type FloatingTabBarProps = {
  state?: {
    index: number;
    routes: TabRoute[];
  };
  navigation?: {
    navigate?: (routeName: string) => void;
    emit?: (event: {
      type: "tabPress";
      target: string;
      canPreventDefault: boolean;
    }) => { defaultPrevented?: boolean } | undefined;
  };
};

const TAB_CONFIG: Record<string, { label: string; icon: keyof typeof Ionicons.glyphMap }> = {
  index: { label: "Discover", icon: "compass" },
  favorites: { label: "Favorites", icon: "heart" },
  downloads: { label: "Downloads", icon: "download" },
  playlists: { label: "Playlists", icon: "musical-notes" },
  settings: { label: "Settings", icon: "settings" },
};

const FALLBACK_ROUTES: TabRoute[] = [
  { key: "index", name: "index" },
  { key: "favorites", name: "favorites" },
  { key: "downloads", name: "downloads" },
  { key: "playlists", name: "playlists" },
  { key: "settings", name: "settings" },
];

function FloatingGlassTabBar({ state, navigation }: FloatingTabBarProps) {
  const insets = useSafeAreaInsets();
  const routes = state?.routes ?? FALLBACK_ROUTES;
  const activeIndex = state?.index ?? 0;

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.dockContainer,
        { paddingBottom: Math.max(insets.bottom, 12) },
      ]}
    >
      <MiniPlayer />
      <GlassCard intensity={85} variant="elevated" style={styles.tabBarCard}>
        <View style={styles.tabRow}>
          {routes.map((route: TabRoute, index: number) => {
            const focused = activeIndex === index;
            const cfg = TAB_CONFIG[route.name] ?? {
              label: route.name,
              icon: "ellipse",
            };

            const onPress = () => {
              const event = navigation?.emit?.({
                type: "tabPress",
                target: route.key,
                canPreventDefault: true,
              });

              if (focused || event?.defaultPrevented) {
                return;
              }

              if (typeof navigation?.navigate === "function") {
                navigation.navigate(route.name);
                return;
              }

              const href =
                route.name === "index"
                  ? "/(tabs)"
                  : `/(tabs)/${route.name}`;

              router.navigate(href as Href);
            };

            return (
              <Pressable
                key={route.key}
                onPress={onPress}
                style={styles.tabItem}
                accessibilityRole="tab"
                accessibilityState={{ selected: focused }}
              >
                <Ionicons
                  name={cfg.icon}
                  size={20}
                  color={focused ? COLORS.accent : COLORS.iconMuted}
                />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.tabLabel,
                    { color: focused ? COLORS.text : COLORS.textMuted },
                  ]}
                >
                  {cfg.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </GlassCard>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => (
        <FloatingGlassTabBar {...(props as unknown as FloatingTabBarProps)} />
      )}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="favorites" />
      <Tabs.Screen name="downloads" />
      <Tabs.Screen name="playlists" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  dockContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
  tabBarCard: {
    marginHorizontal: 16,
  },
  tabRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingVertical: 10,
    paddingHorizontal: 6,
  },
  tabItem: {
    alignItems: "center",
    justifyContent: "center",
    minWidth: 54,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: "600",
    marginTop: 3,
  },
});