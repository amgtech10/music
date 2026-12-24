import React from "react";
import { ScrollView, StyleSheet, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GlassBackground } from "@/components/GlassBackground";
import { GlassCard } from "@/components/GlassCard";
import { TrackRow } from "@/components/TrackRow";
import { COLORS, SPACING } from "@/constants/theme";
import { useMusicStore } from "@/store/useMusicStore";

export default function DownloadsScreen() {
  const insets = useSafeAreaInsets();
  const tracks = useMusicStore((s) => s.tracks);
  const downloads = useMusicStore((s) => s.downloads);
  const currentTrackId = useMusicStore((s) => s.currentTrackId);
  const playTrack = useMusicStore((s) => s.playTrack);
  const toggleDownload = useMusicStore((s) => s.toggleDownload);

  const downloadedTracks = tracks.filter((t) => downloads.includes(t.id));

  return (
    <GlassBackground>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 14,
          paddingBottom: 170,
          paddingHorizontal: SPACING.screenX,
        }}
      >
        <Text style={styles.title}>Downloads</Text>
        <Text style={styles.subtitle}>
          {downloadedTracks.length} tracks marked for offline access
        </Text>

        {downloadedTracks.length === 0 ? (
          <GlassCard style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No downloads</Text>
            <Text style={styles.emptySub}>
              Open a song menu on Discover to mark tracks as downloaded.
            </Text>
          </GlassCard>
        ) : (
          downloadedTracks.map((track) => (
            <TrackRow
              key={track.id}
              track={track}
              isActive={track.id === currentTrackId}
              onPress={() =>
                playTrack(
                  track.id,
                  downloadedTracks.map((t) => t.id)
                )
              }
              onMenuPress={() => toggleDownload(track.id)}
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
