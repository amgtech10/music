
import React, { useMemo } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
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

  const downloadedTracks = useMemo(
    () => tracks.filter((track) => downloads.includes(track.id)),
    [tracks, downloads]
  );

  const hasDownloads = downloadedTracks.length > 0;

  return (
    <GlassBackground>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.container,
          {
            paddingTop: insets.top + 18,
            paddingBottom: insets.bottom + 150,
          },
        ]}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>YOUR LIBRARY</Text>
            <Text style={styles.title}>Downloads</Text>
            <Text style={styles.subtitle}>
              Your music, ready whenever you are.
            </Text>
          </View>

          <View style={styles.headerIcon}>
            <Ionicons
              name="cloud-download-outline"
              size={23}
              color={COLORS.text}
            />
          </View>
        </View>

        {/* DOWNLOAD OVERVIEW */}
        <GlassCard style={styles.overviewCard}>
          <View style={styles.overviewTop}>
            <View style={styles.downloadIcon}>
              <Ionicons
                name="download"
                size={20}
                color={COLORS.accent}
              />
            </View>

            <View style={styles.statusPill}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>
                {hasDownloads ? "AVAILABLE" : "EMPTY"}
              </Text>
            </View>
          </View>

          <Text style={styles.trackCount}>
            {downloadedTracks.length.toString().padStart(2, "0")}
          </Text>

          <Text style={styles.overviewLabel}>
            Downloaded tracks
          </Text>

          <View style={styles.overviewDivider} />

          <View style={styles.overviewBottom}>
            <Text style={styles.overviewHint}>
              {hasDownloads
                ? "Your saved music is ready to play."
                : "Start building your offline collection."}
            </Text>

            <Ionicons
              name="musical-notes-outline"
              size={19}
              color={COLORS.textSecondary}
            />
          </View>
        </GlassCard>

        {/* TRACK LIST */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              Your music
            </Text>
            <Text style={styles.sectionSubtitle}>
              {hasDownloads
                ? `${downloadedTracks.length} songs in your collection`
                : "Your downloaded songs will appear here"}
            </Text>
          </View>

          {hasDownloads && (
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>
                {downloadedTracks.length}
              </Text>
            </View>
          )}
        </View>

        {/* EMPTY STATE */}
        {!hasDownloads ? (
          <GlassCard style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="musical-notes-outline"
                size={32}
                color={COLORS.accent}
              />
            </View>

            <Text style={styles.emptyTitle}>
              Nothing here yet
            </Text>

            <Text style={styles.emptyDescription}>
              Songs you mark for offline access will
              appear here. Head to Discover and start
              building your collection.
            </Text>
          </GlassCard>
        ) : (
          <View style={styles.trackList}>
            {downloadedTracks.map((track) => (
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
            ))}
          </View>
        )}
      </ScrollView>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SPACING.screenX,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 26,
  },

  eyebrow: {
    color: COLORS.accent,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 8,
  },

  title: {
    color: COLORS.text,
    fontSize: 34,
    fontWeight: "800",
    letterSpacing: -1.2,
  },

  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 6,
  },

  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.07)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.09)",
    alignItems: "center",
    justifyContent: "center",
  },

  overviewCard: {
    padding: 20,
    borderRadius: 22,
    marginBottom: 32,
  },

  overviewTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  downloadIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.07)",
    alignItems: "center",
    justifyContent: "center",
  },

  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.06)",
  },

  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.accent,
  },

  statusText: {
    color: COLORS.textSecondary,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },

  trackCount: {
    color: COLORS.text,
    fontSize: 46,
    fontWeight: "800",
    letterSpacing: -2,
    marginTop: 18,
  },

  overviewLabel: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 1,
  },

  overviewDivider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.09)",
    marginVertical: 17,
  },

  overviewBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  overviewHint: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 17,
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: "800",
    letterSpacing: -0.4,
  },

  sectionSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 4,
  },

  countBadge: {
    minWidth: 29,
    height: 29,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
  },

  countBadgeText: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: "700",
  },

  trackList: {
    gap: 5,
  },

  emptyCard: {
    paddingHorizontal: 25,
    paddingVertical: 35,
    borderRadius: 22,
    alignItems: "center",
  },

  emptyIcon: {
    width: 68,
    height: 68,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.06)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },

  emptyTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "800",
  },

  emptyDescription: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 20,
    textAlign: "center",
    marginTop: 9,
    maxWidth: 250,
  },
});
