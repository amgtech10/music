import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { GlassCard } from "@/components/GlassCard";
import { COLORS } from "@/constants/theme";
import { useMusicStore } from "@/store/useMusicStore";

export function MiniPlayer() {
  const router = useRouter();
  const tracks = useMusicStore((s) => s.tracks);
  const currentTrackId = useMusicStore((s) => s.currentTrackId);
  const isPlaying = useMusicStore((s) => s.isPlaying);
  const positionSec = useMusicStore((s) => s.positionSec);
  const durationSec = useMusicStore((s) => s.durationSec);
  const togglePlayPause = useMusicStore((s) => s.togglePlayPause);
  const skipNext = useMusicStore((s) => s.skipNext);
  const playbackSource = useMusicStore((s) => s.playbackSource);
  const youtubeTrack = useMusicStore((s) => s.youtubeTrack);

  const track = tracks.find((t) => t.id === currentTrackId) ?? tracks[0];
  const isYouTube = playbackSource === "youtube";

  const title = isYouTube ? youtubeTrack?.title : track?.title;
  const artist = isYouTube ? youtubeTrack?.channelTitle : track?.artist;
  const artwork = isYouTube ? youtubeTrack?.thumbnail : track?.artwork;

  if (!title) return null;

  const progress = durationSec > 0 ? Math.min(1, positionSec / durationSec) : 0;


  return (
    <GlassCard variant="elevated" style={styles.wrapper}>
      <Pressable
        onPress={() => router.push("/now-playing")}
        style={styles.row}
      >
        <Image
          source={{ uri: artwork }}
          style={styles.artwork}
        />

        <View style={styles.info}>
          <Text numberOfLines={1} style={styles.title}>
            {title}
          </Text>
          <Text numberOfLines={1} style={styles.artist}>
            {artist}
          </Text>
        </View>

        <Pressable
          
          onPress={(e) => {
  e.stopPropagation();

  if (isYouTube) {
    router.push("/now-playing");
    return;
  }

  togglePlayPause();
}}

          style={[styles.playBtn, { backgroundColor: COLORS.accent }]}
          accessibilityLabel={isPlaying ? "Pause" : "Play"}
        >
          <Ionicons
            name={isPlaying ? "pause" : "play"}
            size={18}
            color="#ffffff"
          />
        </Pressable>
        <Pressable
          onPress={(e) => {
            e.stopPropagation();
            skipNext();
          }}
          style={styles.nextBtn}
          accessibilityLabel="Next track"
        >
          <Ionicons name="play-skip-forward" size={20} color={COLORS.icon} />
        </Pressable>
      </Pressable>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: 16,
    marginBottom: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  artwork: {
    width: 44,
    height: 44,
    borderRadius: 12,
  },
  info: {
    flex: 1,
    marginHorizontal: 12,
  },
  title: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "700",
  },
  artist: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 1,
  },
  playBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  nextBtn: {
    padding: 8,
    marginLeft: 4,
  },
  progressTrack: {
    height: 2.5,
    backgroundColor: "rgba(255,255,255,0.12)",
    width: "100%",
  },
  progressFill: {
    height: "100%",
    backgroundColor: COLORS.accent,
  },
});
