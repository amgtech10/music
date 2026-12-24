import React, { useState } from "react";
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GlassBackground } from "@/components/GlassBackground";
import { GlassCard } from "@/components/GlassCard";
import { Waveform } from "@/components/Waveform";
import { COLORS } from "@/constants/theme";
import { formatTime } from "@/data/tracks";
import { useMusicStore } from "@/store/useMusicStore";

export default function NowPlayingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [queueOpen, setQueueOpen] = useState(false);

  const tracks = useMusicStore((s) => s.tracks);
  const queue = useMusicStore((s) => s.queue);
  const currentTrackId = useMusicStore((s) => s.currentTrackId);
  const isPlaying = useMusicStore((s) => s.isPlaying);
  const positionSec = useMusicStore((s) => s.positionSec);
  const durationSec = useMusicStore((s) => s.durationSec);
  const shuffle = useMusicStore((s) => s.shuffle);
  const repeatMode = useMusicStore((s) => s.repeatMode);
  const favorites = useMusicStore((s) => s.favorites);

  const playTrack = useMusicStore((s) => s.playTrack);
  const togglePlayPause = useMusicStore((s) => s.togglePlayPause);
  const seekTo = useMusicStore((s) => s.seekTo);
  const skipNext = useMusicStore((s) => s.skipNext);
  const skipPrev = useMusicStore((s) => s.skipPrev);
  const toggleShuffle = useMusicStore((s) => s.toggleShuffle);
  const cycleRepeat = useMusicStore((s) => s.cycleRepeat);
  const toggleFavorite = useMusicStore((s) => s.toggleFavorite);

  const track = tracks.find((t) => t.id === currentTrackId) ?? tracks[0];
  const progress = durationSec > 0 ? Math.min(1, positionSec / durationSec) : 0;
  const isFav = favorites.includes(track.id);

  return (
    <GlassBackground>
      <View
        style={[
          styles.container,
          {
            paddingTop: insets.top + 10,
            paddingBottom: Math.max(insets.bottom, 20),
          },
        ]}
      >
        {/* Top bar */}
        <View style={styles.topBar}>
          <Pressable
            onPress={() => router.back()}
            style={styles.iconCircle}
            accessibilityLabel="Back"
          >
            <Ionicons name="arrow-back" size={20} color={COLORS.icon} />
          </Pressable>
          <Text style={styles.headerLabel}>Now Playing</Text>
          <Pressable
            onPress={() => toggleFavorite(track.id)}
            style={styles.iconCircle}
            accessibilityLabel="Favorite"
          >
            <Ionicons
              name={isFav ? "heart" : "heart-outline"}
              size={20}
              color={isFav ? COLORS.accent : COLORS.icon}
            />
          </Pressable>
        </View>

        {/* Artwork with red glass glow */}
        <View style={styles.artStage}>
          <LinearGradient
            colors={[COLORS.accentGlowStrong, COLORS.accentGlowFade]}
            style={styles.artGlow}
            pointerEvents="none"
          />
          <GlassCard intensity={85} style={styles.artCard}>
            <Image source={{ uri: track.artwork }} style={styles.artwork} />
          </GlassCard>
        </View>

        {/* Title & Artist */}
        <View style={styles.metaBlock}>
          <Text numberOfLines={1} style={styles.title}>
            {track.title}
          </Text>
          <Text numberOfLines={1} style={styles.artist}>
            {track.artist}
          </Text>
        </View>

        {/* Waveform & Timestamps */}
        <View style={styles.waveBlock}>
          <Waveform
            bars={track.waveform}
            progress={progress}
            height={60}
            onSeek={(ratio) => seekTo(ratio * durationSec)}
          />
          <View style={styles.timeRow}>
            <Text style={styles.timeText}>{formatTime(positionSec)}</Text>
            <Text style={styles.timeText}>{formatTime(durationSec)}</Text>
          </View>
        </View>

        {/* Transport controls */}
        <View style={styles.controls}>
          <Pressable onPress={toggleShuffle} style={styles.sideBtn}>
            <Ionicons
              name="shuffle"
              size={22}
              color={shuffle ? COLORS.accent : COLORS.iconMuted}
            />
          </Pressable>

          <Pressable onPress={skipPrev} style={styles.sideBtn}>
            <Ionicons name="play-skip-back" size={28} color={COLORS.icon} />
          </Pressable>

          <Pressable
            onPress={togglePlayPause}
            style={[styles.mainPlay, { backgroundColor: COLORS.accent }]}
          >
            <Ionicons
              name={isPlaying ? "pause" : "play"}
              size={30}
              color="#ffffff"
            />
          </Pressable>

          <Pressable onPress={skipNext} style={styles.sideBtn}>
            <Ionicons name="play-skip-forward" size={28} color={COLORS.icon} />
          </Pressable>

          <Pressable onPress={cycleRepeat} style={styles.sideBtn}>
            <Ionicons
              name={repeatMode === "one" ? "repeat-outline" : "repeat"}
              size={22}
              color={repeatMode !== "off" ? COLORS.accent : COLORS.iconMuted}
            />
          </Pressable>
        </View>

        {/* Swipe-up / tap Queue trigger */}
        <Pressable onPress={() => setQueueOpen(true)} style={styles.queueTrigger}>
          <Ionicons name="chevron-up" size={18} color={COLORS.icon} />
          <Text style={styles.queueLabel}>SONGS ({queue.length})</Text>
        </Pressable>
      </View>

      {/* Queue Modal */}
      <Modal
        visible={queueOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setQueueOpen(false)}
      >
        <View style={styles.queueBackdrop}>
          <GlassCard intensity={92} variant="elevated" style={styles.queueSheet}>
            <View style={styles.queueHeader}>
              <Text style={styles.queueTitle}>Up Next</Text>
              <Pressable onPress={() => setQueueOpen(false)}>
                <Ionicons name="close" size={22} color={COLORS.icon} />
              </Pressable>
            </View>
            <ScrollView style={{ maxHeight: 420 }}>
              {queue.map((id, idx) => {
                const item = tracks.find((t) => t.id === id);
                if (!item) return null;
                const active = item.id === track.id;
                return (
                  <Pressable
                    key={`${id}-${idx}`}
                    onPress={() => {
                      playTrack(item.id, queue);
                      setQueueOpen(false);
                    }}
                    style={styles.queueRow}
                  >
                    <Image source={{ uri: item.artwork }} style={styles.queueThumb} />
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text
                        style={[
                          styles.queueItemTitle,
                          active && { color: COLORS.accent },
                        ]}
                      >
                        {item.title}
                      </Text>
                      <Text style={styles.queueItemArtist}>{item.artist}</Text>
                    </View>
                    <Text style={styles.timeText}>
                      {formatTime(item.durationSec)}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </GlassCard>
        </View>
      </Modal>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 22,
    justifyContent: "space-between",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.glassFill,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
  },
  headerLabel: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "600",
  },
  artStage: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  artGlow: {
    position: "absolute",
    width: 310,
    height: 310,
    borderRadius: 155,
  },
  artCard: {
    width: 280,
    height: 280,
  },
  artwork: {
    width: "100%",
    height: "100%",
  },
  metaBlock: {
    alignItems: "center",
  },
  title: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: "700",
  },
  artist: {
    color: COLORS.textSecondary,
    fontSize: 15,
    marginTop: 4,
  },
  waveBlock: {
    width: "100%",
  },
  timeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  timeText: {
    color: COLORS.textMuted,
    fontSize: 12,
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 6,
  },
  sideBtn: {
    padding: 8,
  },
  mainPlay: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: "center",
    justifyContent: "center",
  },
  queueTrigger: {
    alignItems: "center",
    paddingVertical: 6,
  },
  queueLabel: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.2,
    marginTop: 2,
  },
  queueBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  queueSheet: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    padding: 20,
  },
  queueHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  queueTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "700",
  },
  queueRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
  },
  queueThumb: {
    width: 44,
    height: 44,
    borderRadius: 10,
  },
  queueItemTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "600",
  },
  queueItemArtist: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
});
