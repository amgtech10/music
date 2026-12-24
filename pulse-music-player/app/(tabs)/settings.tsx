import React from "react";
import { ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GlassBackground } from "@/components/GlassBackground";
import { GlassCard } from "@/components/GlassCard";
import { COLORS, SPACING } from "@/constants/theme";
import { useMusicStore } from "@/store/useMusicStore";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const highBlurGlass = useMusicStore((s) => s.highBlurGlass);
  const toggleHighBlurGlass = useMusicStore((s) => s.toggleHighBlurGlass);

  return (
    <GlassBackground>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 14,
          paddingBottom: 170,
          paddingHorizontal: SPACING.screenX,
        }}
      >
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>Playback, glassmorphism, and device info</Text>

        <GlassCard style={{ marginBottom: 14 }}>
          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 12 }}>
              <Text style={styles.rowTitle}>Stronger Glass Blur</Text>
              <Text style={styles.rowSub}>
                Increases BlurView intensity across cards and bars
              </Text>
            </View>
            <Switch
              value={highBlurGlass}
              onValueChange={toggleHighBlurGlass}
              trackColor={{ false: "rgba(255,255,255,0.18)", true: COLORS.accent }}
              thumbColor="#ffffff"
            />
          </View>
        </GlassCard>

        <GlassCard>
          <View style={{ padding: 16, gap: 10 }}>
            <Text style={styles.rowTitle}>Audio & Runtime Notes</Text>
            <Text style={styles.rowSub}>
              • Background audio on iOS requires a Development Build (not Expo Go).
            </Text>
            <Text style={styles.rowSub}>
              • Favorites, downloads, and playlists persist locally via AsyncStorage.
            </Text>
            <Text style={styles.rowSub}>
              • Web preview supported via Expo Router + React Native Web.
            </Text>
          </View>
        </GlassCard>
      </ScrollView>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  title: { color: COLORS.text, fontSize: 30, fontWeight: "700" },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 4,
    marginBottom: 20,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  rowTitle: { color: COLORS.text, fontSize: 15, fontWeight: "600" },
  rowSub: { color: COLORS.textSecondary, fontSize: 12, marginTop: 3 },
});
