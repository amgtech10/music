
import React, { useMemo, useState } from "react";
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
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
  const { width, height } = useWindowDimensions();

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

  const track = useMemo(
    () => tracks.find((item) => item.id === currentTrackId) ?? tracks[0],
    [tracks, currentTrackId]
  );

  const progress =
    durationSec > 0
      ? Math.min(1, Math.max(0, positionSec / durationSec))
      : 0;

  const artworkSize = Math.min(width - 64, height * 0.39, 350);

  if (!track) {
    return (
      <GlassBackground>
        <View
          style={[
            styles.emptyContainer,
            {
              paddingTop: insets.top + 20,
              paddingBottom: insets.bottom + 20,
            },
          ]}
        >
          <Pressable
            onPress={() => router.back()}
            style={styles.iconCircle}
          >
            <Ionicons
              name="arrow-back"
              size={21}
              color={COLORS.icon}
            />
          </Pressable>

          <View style={styles.emptyContent}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="musical-notes-outline"
                size={48}
                color={COLORS.accent}
              />
            </View>

            <Text style={styles.emptyTitle}>Nothing playing yet</Text>
            <Text style={styles.emptyDescription}>
              Choose a song from your library and let the music take over.
            </Text>

            <Pressable
              onPress={() => router.back()}
              style={styles.browseButton}
            >
              <Text style={styles.browseButtonText}>Explore music</Text>
              <Ionicons
                name="arrow-forward"
                size={17}
                color="#FFFFFF"
              />
            </Pressable>
          </View>
        </View>
      </GlassBackground>
    );
  }

  const isFav = favorites.includes(track.id);

  return (
    <GlassBackground>
      <View
        style={[
          styles.container,
          {
            paddingTop: insets.top + 8,
            paddingBottom: Math.max(insets.bottom, 14),
          },
        ]}
      >
        {/* HEADER */}
        <View style={styles.topBar}>
          <Pressable
            onPress={() => router.back()}
            style={styles.iconCircle}
            accessibilityLabel="Go back"
          >
            <Ionicons
              name="chevron-down"
              size={23}
              color={COLORS.icon}
            />
          </Pressable>

          <View style={styles.headerCenter}>
            <Text style={styles.headerEyebrow}>NOW PLAYING</Text>
            <Text style={styles.headerLabel}>Your soundtrack</Text>
          </View>

          <Pressable
            onPress={() => setQueueOpen(true)}
            style={styles.iconCircle}
            accessibilityLabel="Open queue"
          >
            <Ionicons
              name="list-outline"
              size={21}
              color={COLORS.icon}
            />
          </Pressable>
        </View>

        {/* ARTWORK */}
        <View style={styles.artStage}>
          <View
            style={[
              styles.artGlow,
              {
                width: artworkSize + 35,
                height: artworkSize + 35,
                borderRadius: (artworkSize + 35) / 2,
              },
            ]}
          />

          <LinearGradient
            colors={[
              "rgba(220,0,0,0.23)",
              "rgba(220,0,0,0.04)",
              "transparent",
            ]}
            style={[
              styles.artAmbient,
              {
                width: artworkSize + 65,
                height: artworkSize + 65,
                borderRadius: (artworkSize + 65) / 2,
              },
            ]}
          />

          <GlassCard
            intensity={85}
            variant="elevated"
            style={[
              styles.artCard,
              {
                width: artworkSize,
                height: artworkSize,
              },
            ]}
          >
            <Image
              source={{ uri: track.artwork }}
              style={styles.artwork}
              resizeMode="cover"
            />

            <LinearGradient
              colors={[
                "transparent",
                "rgba(0,0,0,0.12)",
              ]}
              style={styles.artworkShade}
            />
          </GlassCard>
        </View>

        {/* TRACK DETAILS */}
        <View style={styles.metaBlock}>
          <View style={styles.trackInfo}>
            <Text numberOfLines={1} style={styles.title}>
              {track.title}
            </Text>

            <Text numberOfLines={1} style={styles.artist}>
              {track.artist}
            </Text>

            <Text numberOfLines={1} style={styles.album}>
              {track.album}
            </Text>
          </View>

          <Pressable
            onPress={() => toggleFavorite(track.id)}
            hitSlop={12}
            style={styles.favoriteButton}
            accessibilityLabel={
              isFav ? "Remove from favourites" : "Add to favourites"
            }
          >
            <Ionicons
              name={isFav ? "heart" : "heart-outline"}
              size={25}
              color={isFav ? COLORS.accent : COLORS.iconMuted}
            />
          </Pressable>
        </View>

        {/* WAVEFORM */}
        <View style={styles.waveBlock}>
          <Waveform
            bars={track.waveform}
            progress={progress}
            height={56}
            onSeek={(ratio) =>
              seekTo(ratio * (durationSec || track.durationSec))
            }
          />

          <View style={styles.timeRow}>
            <Text style={styles.currentTime}>
              {formatTime(positionSec)}
            </Text>

            <View style={styles.timeProgress}>
              <View
                style={[
                  styles.timeProgressFill,
                  { width: `${progress * 100}%` },
                ]}
              />
            </View>

            <Text style={styles.timeText}>
              {formatTime(durationSec || track.durationSec)}
            </Text>
          </View>
        </View>

        {/* PLAYBACK CONTROLS */}
        <View style={styles.controls}>
          <Pressable
            onPress={toggleShuffle}
            style={styles.sideBtn}
            accessibilityLabel="Toggle shuffle"
          >
            <Ionicons
              name="shuffle"
              size={23}
              color={shuffle ? COLORS.accent : COLORS.iconMuted}
            />

            {shuffle && <View style={styles.activeDot} />}
          </Pressable>

          <Pressable
            onPress={skipPrev}
            style={styles.skipButton}
            accessibilityLabel="Previous track"
          >
            <Ionicons
              name="play-skip-back"
              size={27}
              color={COLORS.icon}
            />
          </Pressable>

          <Pressable
            onPress={togglePlayPause}
            style={styles.mainPlayOuter}
            accessibilityLabel={isPlaying ? "Pause" : "Play"}
          >
            <LinearGradient
              colors={["#F00000", "#B80000"]}
              style={styles.mainPlay}
            >
              <Ionicons
                name={isPlaying ? "pause" : "play"}
                size={31}
                color="#FFFFFF"
                style={!isPlaying ? { marginLeft: 4 } : undefined}
              />
            </LinearGradient>
          </Pressable>

          <Pressable
            onPress={skipNext}
            style={styles.skipButton}
            accessibilityLabel="Next track"
          >
            <Ionicons
              name="play-skip-forward"
              size={27}
              color={COLORS.icon}
            />
          </Pressable>

          <Pressable
            onPress={cycleRepeat}
            style={styles.sideBtn}
            accessibilityLabel="Change repeat mode"
          >
            <Ionicons
              name={repeatMode === "one" ? "repeat-outline" : "repeat"}
              size={23}
              color={
                repeatMode !== "off"
                  ? COLORS.accent
                  : COLORS.iconMuted
              }
            />

            {repeatMode === "one" && (
              <View style={styles.repeatOneBadge}>
                <Text style={styles.repeatOneText}>1</Text>
              </View>
            )}
          </Pressable>
        </View>

        {/* BOTTOM QUEUE BAR */}
        <Pressable
          onPress={() => setQueueOpen(true)}
          style={styles.queueTrigger}
        >
          <View style={styles.queueTriggerLeft}>
            <Ionicons
              name="list"
              size={17}
              color={COLORS.accent}
            />
            <Text style={styles.queueLabel}>UP NEXT</Text>
          </View>

          <Text style={styles.queueCount}>
            {queue.length} songs
          </Text>

          <Ionicons
            name="chevron-up"
            size={18}
            color={COLORS.iconMuted}
          />
        </Pressable>
      </View>

      {/* QUEUE MODAL */}
      <Modal
        visible={queueOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setQueueOpen(false)}
      >
        <View style={styles.queueBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setQueueOpen(false)}
          />

          <GlassCard
            intensity={95}
            variant="elevated"
            style={[
              styles.queueSheet,
              {
                paddingBottom: Math.max(insets.bottom, 22),
              },
            ]}
          >
            <View style={styles.sheetHandle} />

            <View style={styles.queueHeader}>
              <View>
                <Text style={styles.queueEyebrow}>YOUR LISTENING SESSION</Text>
                <Text style={styles.queueTitle}>Up Next</Text>
              </View>

              <Pressable
                onPress={() => setQueueOpen(false)}
                style={styles.queueClose}
              >
                <Ionicons
                  name="close"
                  size={21}
                  color={COLORS.icon}
                />
              </Pressable>
            </View>

            <View style={styles.nowPlayingQueue}>
              <Image
                source={{ uri: track.artwork }}
                style={styles.queueCurrentArtwork}
              />

              <View style={{ flex: 1 }}>
                <Text style={styles.nowPlayingEyebrow}>
                  CURRENTLY PLAYING
                </Text>
                <Text numberOfLines={1} style={styles.nowPlayingTitle}>
                  {track.title}
                </Text>
                <Text numberOfLines={1} style={styles.nowPlayingArtist}>
                  {track.artist}
                </Text>
              </View>

              <Ionicons
                name="stats-chart"
                size={18}
                color={COLORS.accent}
              />
            </View>

            <View style={styles.queueDivider} />

            <View style={styles.upNextHeader}>
              <Text style={styles.upNextTitle}>Coming up</Text>
              <Text style={styles.upNextCount}>
                {queue.length} TRACKS
              </Text>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              style={styles.queueScroll}
            >
              {queue.length === 0 ? (
                <View style={styles.emptyQueue}>
                  <Ionicons
                    name="musical-notes-outline"
                    size={32}
                    color={COLORS.textMuted}
                  />
                  <Text style={styles.emptyQueueTitle}>
                    Your queue is empty
                  </Text>
                  <Text style={styles.emptyQueueDescription}>
                    Add more music to keep the vibe going.
                  </Text>
                </View>
              ) : (
                queue.map((id, index) => {
                  const item = tracks.find((t) => t.id === id);

                  if (!item) return null;

                  const active = item.id === track.id;

                  return (
                    <Pressable
                      key={`${id}-${index}`}
                      onPress={() => {
                        playTrack(item.id, queue);
                        setQueueOpen(false);
                      }}
                      style={[
                        styles.queueRow,
                        active && styles.queueRowActive,
                      ]}
                    >
                      <View style={styles.queueIndex}>
                        {active ? (
                          <Ionicons
                            name="stats-chart"
                            size={15}
                            color={COLORS.accent}
                          />
                        ) : (
                          <Text style={styles.queueIndexText}>
                            {String(index + 1).padStart(2, "0")}
                          </Text>
                        )}
                      </View>

                      <Image
                        source={{ uri: item.artwork }}
                        style={styles.queueThumb}
                      />

                      <View style={styles.queueItemMeta}>
                        <Text
                          numberOfLines={1}
                          style={[
                            styles.queueItemTitle,
                            active && { color: COLORS.accent },
                          ]}
                        >
                          {item.title}
                        </Text>

                        <Text
                          numberOfLines={1}
                          style={styles.queueItemArtist}
                        >
                          {item.artist}
                        </Text>
                      </View>

                      <Text style={styles.queueDuration}>
                        {formatTime(item.durationSec)}
                      </Text>
                    </Pressable>
                  );
                })
              )}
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
    paddingHorizontal: 23,
    justifyContent: "space-between",
  },

  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 48,
  },

  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.glassFill,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
  },

  headerCenter: {
    alignItems: "center",
  },

  headerEyebrow: {
    color: COLORS.accent,
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 2,
  },

  headerLabel: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "700",
    marginTop: 4,
  },

  artStage: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    marginVertical: 5,
  },

  artGlow: {
    position: "absolute",
    backgroundColor: "rgba(220,0,0,0.12)",
    shadowColor: COLORS.accent,
    shadowOpacity: 0.55,
    shadowRadius: 55,
    elevation: 15,
  },

  artAmbient: {
    position: "absolute",
  },

  artCard: {
    borderRadius: 25,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.13)",
  },

  artwork: {
    width: "100%",
    height: "100%",
    borderRadius: 24,
  },

  artworkShade: {
    ...StyleSheet.absoluteFill,
  },

  metaBlock: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 15,
    marginTop: 5,
  },

  trackInfo: {
    flex: 1,
  },

  title: {
    color: COLORS.text,
    fontSize: 23,
    fontWeight: "800",
    letterSpacing: -0.7,
  },

  artist: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: "600",
    marginTop: 5,
  },

  album: {
    color: COLORS.textMuted,
    fontSize: 10,
    marginTop: 4,
  },

  favoriteButton: {
    width: 44,
    height: 44,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.glassFill,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
  },

  waveBlock: {
    width: "100%",
    marginTop: 5,
  },

  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 9,
    gap: 10,
  },

  currentTime: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },

  timeText: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontVariant: ["tabular-nums"],
  },

  timeProgress: {
    flex: 1,
    height: 3,
    borderRadius: 5,
    backgroundColor: "rgba(255,255,255,0.09)",
    overflow: "hidden",
  },

  timeProgressFill: {
    height: "100%",
    backgroundColor: COLORS.accent,
    borderRadius: 5,
  },

  controls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 1,
    marginTop: 7,
  },

  sideBtn: {
    width: 38,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },

  skipButton: {
    width: 42,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },

  mainPlayOuter: {
    width: 78,
    height: 78,
    borderRadius: 26,
    padding: 4,
    backgroundColor: "rgba(220,0,0,0.13)",
    borderWidth: 1,
    borderColor: "rgba(220,0,0,0.28)",
  },

  mainPlay: {
    flex: 1,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: COLORS.accent,
    shadowOpacity: 0.35,
    shadowRadius: 13,
    elevation: 8,
  },

  activeDot: {
    position: "absolute",
    bottom: 1,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.accent,
  },

  repeatOneBadge: {
    position: "absolute",
    right: 2,
    top: 3,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
  },

  repeatOneText: {
    color: "#FFFFFF",
    fontSize: 8,
    fontWeight: "900",
  },

  queueTrigger: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    borderRadius: 15,
    backgroundColor: COLORS.glassFill,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    marginTop: 6,
  },

  queueTriggerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  queueLabel: {
    color: COLORS.text,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.2,
  },

  queueCount: {
    color: COLORS.textMuted,
    fontSize: 10,
    fontWeight: "600",
  },

  queueBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.68)",
  },

  queueSheet: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    borderTopLeftRadius: 27,
    borderTopRightRadius: 27,
    padding: 21,
    paddingBottom: 22,
    maxHeight: "82%",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
  },

  sheetHandle: {
    width: 39,
    height: 4,
    borderRadius: 5,
    backgroundColor: "rgba(255,255,255,0.22)",
    alignSelf: "center",
    marginBottom: 22,
  },

  queueHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
  },

  queueEyebrow: {
    color: COLORS.accent,
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1.6,
  },

  queueTitle: {
    color: COLORS.text,
    fontSize: 23,
    fontWeight: "900",
    marginTop: 4,
  },

  queueClose: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.glassFill,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
  },

  nowPlayingQueue: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 17,
    backgroundColor: "rgba(220,0,0,0.09)",
    borderWidth: 1,
    borderColor: "rgba(220,0,0,0.18)",
  },

  queueCurrentArtwork: {
    width: 52,
    height: 52,
    borderRadius: 12,
  },

  nowPlayingEyebrow: {
    color: COLORS.accent,
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1,
  },

  nowPlayingTitle: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "800",
    marginTop: 4,
  },

  nowPlayingArtist: {
    color: COLORS.textSecondary,
    fontSize: 10,
    marginTop: 3,
  },

  queueDivider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.07)",
    marginVertical: 20,
  },

  upNextHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },

  upNextTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "800",
  },

  upNextCount: {
    color: COLORS.textMuted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },

  queueScroll: {
    flexGrow: 0,
    maxHeight: 390,
  },

  queueRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    gap: 11,
    borderRadius: 13,
  },

  queueRowActive: {
    backgroundColor: "rgba(220,0,0,0.07)",
    paddingHorizontal: 7,
  },

  queueIndex: {
    width: 20,
    alignItems: "center",
  },

  queueIndexText: {
    color: COLORS.textMuted,
    fontSize: 10,
    fontWeight: "700",
  },

  queueThumb: {
    width: 45,
    height: 45,
    borderRadius: 11,
  },

  queueItemMeta: {
    flex: 1,
  },

  queueItemTitle: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "700",
  },

  queueItemArtist: {
    color: COLORS.textSecondary,
    fontSize: 10,
    marginTop: 4,
  },

  queueDuration: {
    color: COLORS.textMuted,
    fontSize: 10,
    fontVariant: ["tabular-nums"],
  },

  emptyQueue: {
    alignItems: "center",
    paddingVertical: 35,
    gap: 10,
  },

  emptyQueueTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "800",
  },

  emptyQueueDescription: {
    color: COLORS.textMuted,
    fontSize: 11,
    textAlign: "center",
  },

  emptyContainer: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: "space-between",
  },

  emptyContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyIcon: {
    width: 100,
    height: 100,
    borderRadius: 30,
    backgroundColor: "rgba(220,0,0,0.09)",
    borderWidth: 1,
    borderColor: "rgba(220,0,0,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 25,
  },

  emptyTitle: {
    color: COLORS.text,
    fontSize: 21,
    fontWeight: "900",
  },

  emptyDescription: {
    color: COLORS.textMuted,
    fontSize: 12,
    lineHeight: 20,
    textAlign: "center",
    maxWidth: 260,
    marginTop: 10,
  },

  browseButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 23,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 24,
  },

  browseButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
});
