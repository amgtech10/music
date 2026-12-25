
import React, { useMemo } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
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

  const favTracks = useMemo(
    () => tracks.filter((track) => favorites.includes(track.id)),
    [tracks, favorites]
  );

  const hasFavorites = favTracks.length > 0;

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
            <Text style={styles.eyebrow}>YOUR COLLECTION</Text>
            <Text style={styles.title}>Favorites</Text>
            <Text style={styles.subtitle}>
              The songs that mean something to you.
            </Text>
          </View>

          <View style={styles.headerIcon}>
            <Ionicons
              name="heart"
              size={23}
              color={COLORS.accent}
            />
          </View>
        </View>

        {/* FAVORITES OVERVIEW */}
        <GlassCard style={styles.overviewCard}>
          <View style={styles.overviewTop}>
            <View style={styles.favoriteIcon}>
              <Ionicons
                name="heart"
                size={20}
                color={COLORS.accent}
              />
            </View>

            <View style={styles.statusPill}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>
                {hasFavorites ? "YOUR FAVORITES" : "GET STARTED"}
              </Text>
            </View>
          </View>

          <Text style={styles.trackCount}>
            {favTracks.length.toString().padStart(2, "0")}
          </Text>

          <Text style={styles.overviewLabel}>
            Loved tracks
          </Text>

          <View style={styles.overviewDivider} />

          <View style={styles.overviewBottom}>
            <Text style={styles.overviewHint}>
              {hasFavorites
                ? "All your favorite music in one place."
                : "Save the songs you never want to lose."}
            </Text>

            <Ionicons
              name="musical-notes-outline"
              size={19}
              color={COLORS.textSecondary}
            />
          </View>
        </GlassCard>

        {/* TRACK SECTION */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              Your favorites
            </Text>

            <Text style={styles.sectionSubtitle}>
              {hasFavorites
                ? `${favTracks.length} songs you love`
                : "Your favorite songs will appear here"}
            </Text>
          </View>

          {hasFavorites && (
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>
                {favTracks.length}
              </Text>
            </View>
          )}
        </View>

        {/* EMPTY STATE */}
        {!hasFavorites ? (
          <GlassCard style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="heart-outline"
                size={32}
                color={COLORS.accent}
              />
            </View>

            <Text style={styles.emptyTitle}>
              Nothing to love yet
            </Text>

            <Text style={styles.emptyDescription}>
              Found a song you love? Tap its heart icon
              in Discover or Now Playing and it will
              be waiting for you right here.
            </Text>

            <View style={styles.emptyHint}>
              <Ionicons
                name="heart"
                size={12}
                color={COLORS.accent}
              />
              <Text style={styles.emptyHintText}>
                Your music, your collection.
              </Text>
            </View>
          </GlassCard>
        ) : (
          <View style={styles.trackList}>
            {favTracks.map((track) => (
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

  // HEADER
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

  // OVERVIEW CARD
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

  favoriteIcon: {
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

  // TRACK SECTION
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

  // EMPTY STATE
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
    maxWidth: 260,
  },

  emptyHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 20,
  },

  emptyHintText: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: "600",
  },
});
