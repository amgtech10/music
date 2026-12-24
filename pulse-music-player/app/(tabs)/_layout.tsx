import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GlassCard } from "@/components/GlassCard";
import { MiniPlayer } from "@/components/MiniPlayer";
import { COLORS } from "@/constants/theme";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";

const TAB_CONFIG: Record<string, { label: string; icon: keyof typeof Ionicons.glyphMap }> = {
  index: { label: "Discover", icon: "compass" },
  favorites: { label: "Favorites", icon: "heart" },
  downloads: { label: "Downloads", icon: "download" },
  playlists: { label: "Playlists", icon: "musical-notes" },
  settings: { label: "Settings", icon: "settings" },
};

function FloatingGlassTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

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
          {state.routes.map((route, index) => {
            const focused = state.index === index;
            const cfg = TAB_CONFIG[route.name] ?? {
              label: route.name,
              icon: "ellipse",
            };

            const onPress = () => {
              const event = navigation.emit({
                type: "tabPress",
                target: route.key,
                canPreventDefault: true,
              });
              if (!focused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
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
      tabBar={(props) => <FloatingGlassTabBar {...props} />}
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
