import React from "react";
import { ScrollView, StyleSheet, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GlassBackground } from "@/components/GlassBackground";
import { GlassCard } from "@/components/GlassCard";
import { TrackRow } from "@/components/TrackRow";
import { COLORS, SPACING } from "@/constants/theme";
import { useMusicStore } from "@/store/useMusicStore";

export default function FavoritesScreen() {
  const insets = useSafeAreaInsets();
  const tracks = useMusicStore((s) => s.tracks);
  const favorites = useMusicStore((s) => s.favorites);
  const currentTrackId = useMusicStore((s) => s.currentTrackId);
  const playTrack = useMusicStore((s) => s.playTrack);
  const toggleFavorite = useMusicStore((s) => s.toggleFavorite);

  const favTracks = tracks.filter((t) => favorites.includes(t.id));

  return (
    <GlassBackground>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 14,
          paddingBottom: 170,
          paddingHorizontal: SPACING.screenX,
        }}
      >
        <Text style={styles.title}>Favorites</Text>
        <Text style={styles.subtitle}>Saved tracks on this device</Text>

        {favTracks.length === 0 ? (
          <GlassCard style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No favorites yet</Text>
            <Text style={styles.emptySub}>
              Tap the heart icon on any song or in Now Playing to save it here.
            </Text>
          </GlassCard>
        ) : (
          favTracks.map((track) => (
            <TrackRow
              key={track.id}
              track={track}
              isActive={track.id === currentTrackId}
              onPress={() =>
                playTrack(
                  track.id,
                  favTracks.map((t) => t.id)
                )
              }
              onMenuPress={() => toggleFavorite(track.id)}
            />
          ))
        )}
      </ScrollView>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  title: {
    color: COLORS.text,
    fontSize: 30,
    fontWeight: "700",
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 4,
    marginBottom: 20,
  },
  emptyCard: {
    padding: 24,
    alignItems: "center",
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "700",
  },
  emptySub: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 6,
    textAlign: "center",
  },
});
