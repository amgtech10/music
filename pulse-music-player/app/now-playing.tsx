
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
import Animated, {
  FadeInDown,
  FadeOutDown,
  ZoomIn,
  ZoomOut,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GlassBackground } from "@/components/GlassBackground";
import { COLORS } from "@/constants/theme";
import { formatTime } from "@/data/tracks";
import { useMusicStore } from "@/store/useMusicStore";
import { Waveform } from "@/components/WaveForm";

export default function NowPlayingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  const [queueOpen, setQueueOpen] = useState(false);
  const [failedArtwork, setFailedArtwork] = useState<string | null>(null);

  // MUSIC STORE
  const tracks = useMusicStore((s) => s.tracks);
  const queue = useMusicStore((s) => s.queue);
  const currentTrackId = useMusicStore((s) => s.currentTrackId);
  const isPlaying = useMusicStore((s) => s.isPlaying);
  const positionSec = useMusicStore((s) => s.positionSec);
  const durationSec = useMusicStore((s) => s.durationSec);
  const shuffle = useMusicStore((s) => s.shuffle);
  const repeatMode = useMusicStore((s) => s.repeatMode);
  const favorites = useMusicStore((s) => s.favorites);

  // ACTIONS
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

  const artworkSize = Math.max(
    190,
    Math.min(width - 64, height * 0.39, 350)
  );

  const artworkUri =
    typeof track?.artwork === "string" ? track.artwork.trim() : "";

  const artworkAvailable =
    Boolean(artworkUri) && failedArtwork !== artworkUri;

  // SAFE NAVIGATION
  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  const isFav = track ? favorites.includes(track.id) : false;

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
          <Pressable onPress={handleBack} style={styles.iconCircle}>
            <Ionicons name="arrow-back" size={21} color={COLORS.icon} />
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

            <Pressable onPress={handleBack} style={styles.browseButton}>
              <Text style={styles.browseButtonText}>Explore music</Text>
              <Ionicons name="arrow-forward" size={17} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>
      </GlassBackground>
    );
  }

  const upcomingTracks = queue.filter((id) => id !== track.id);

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
            onPress={handleBack}
            style={styles.iconCircle}
            accessibilityLabel="Go back"
          >
            <Ionicons name="chevron-down" size={23} color={COLORS.icon} />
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
            <Ionicons name="list-outline" size={21} color={COLORS.icon} />
          </Pressable>
        </View>

        {/* ALBUM ART */}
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

          <Animated.View
            key={`art-${track.id}`}
            entering={ZoomIn.duration(420).springify().damping(18)}
            exiting={ZoomOut.duration(180)}
            style={[
              styles.artCard,
              {
                width: artworkSize,
                height: artworkSize,
              },
            ]}
          >
            {artworkAvailable ? (
              <Image
                key={artworkUri}
                source={{ uri: artworkUri }}
                style={styles.artwork}
                resizeMode="cover"
                onError={() => setFailedArtwork(artworkUri)}
              />
            ) : (
              <View style={styles.artworkFallback}>
                <Ionicons
                  name="musical-notes"
                  size={64}
                  color={COLORS.accent}
                />
                <Text style={styles.artworkFallbackTitle}>
                  {track.title}
                </Text>
              </View>
            )}

            <LinearGradient
              pointerEvents="none"
              colors={["transparent", "rgba(0,0,0,0.16)"]}
              style={styles.artworkShade}
            />
          </Animated.View>
        </View>

        {/* TRACK INFORMATION */}
        <View style={styles.metaBlock}>
          <Animated.View
            key={`meta-${track.id}`}
            entering={FadeInDown.duration(380).springify().damping(18)}
            exiting={FadeOutDown.duration(140)}
            style={styles.trackInfo}
          >
            <Text numberOfLines={1} style={styles.title}>
              {track.title}
            </Text>

            <Text numberOfLines={1} style={styles.artist}>
              {track.artist}
            </Text>

            <Text numberOfLines={1} style={styles.album}>
              {track.album}
            </Text>
          </Animated.View>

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
            isPlaying={isPlaying}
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
                repeatMode !== "off" ? COLORS.accent : COLORS.iconMuted
              }
            />

            {repeatMode === "one" && (
              <View style={styles.repeatOneBadge}>
                <Text style={styles.repeatOneText}>1</Text>
              </View>
            )}
          </Pressable>
        </View>

        {/* UP NEXT BAR */}
        <Pressable
          onPress={() => setQueueOpen(true)}
          style={styles.queueTrigger}
        >
          <View style={styles.queueTriggerLeft}>
            <Ionicons name="list" size={17} color={COLORS.accent} />
            <Text style={styles.queueLabel}>UP NEXT</Text>
          </View>

          {/* RIGHT SIDE: COUNT + CHEVRON */}
          <View style={styles.queueTriggerRight}>
            <Text style={styles.queueCount}>
              {queue.length} songs
            </Text>

            <Ionicons
              name="chevron-up"
              size={18}
              color={COLORS.iconMuted}
            />
          </View>
        </Pressable>
      </View>

      {/* QUEUE MODAL */}
      <Modal
        visible={queueOpen}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() => setQueueOpen(false)}
      >
        <View style={styles.queueBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setQueueOpen(false)}
          />

          <View
            style={[
              styles.queueSheet,
              {
                paddingBottom: Math.max(insets.bottom, 24),
                maxHeight: height * 0.82,
              },
            ]}
          >
            {/* HANDLE */}
            <View style={styles.sheetHandle} />

            {/* QUEUE HEADER */}
            <View style={styles.queueHeader}>
              <View style={styles.queueHeaderText}>
                <Text style={styles.queueEyebrow}>
                  YOUR LISTENING SESSION
                </Text>
                <Text style={styles.queueTitle}>Up Next</Text>
              </View>

              <Pressable
                onPress={() => setQueueOpen(false)}
                style={styles.queueClose}
                accessibilityLabel="Close queue"
              >
                <Ionicons name="close" size={24} color={COLORS.icon} />
              </Pressable>
            </View>

            {/* CURRENTLY PLAYING */}
            <View style={styles.nowPlayingQueue}>
              {artworkAvailable ? (
                <Image
                  source={{ uri: artworkUri }}
                  style={styles.queueCurrentArtwork}
                  resizeMode="cover"
                />
              ) : (
                <View
                  style={[
                    styles.queueCurrentArtwork,
                    styles.queueArtworkFallback,
                  ]}
                >
                  <Ionicons
                    name="musical-notes"
                    size={23}
                    color={COLORS.accent}
                  />
                </View>
              )}

              <View style={styles.nowPlayingMeta}>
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
                size={19}
                color={COLORS.accent}
              />
            </View>

            <View style={styles.queueDivider} />

            {/* UPCOMING HEADER */}
            <View style={styles.upNextHeader}>
              <Text style={styles.upNextTitle}>Coming up</Text>

              <Text style={styles.upNextCount}>
                {upcomingTracks.length} TRACKS
              </Text>
            </View>

            {/* UPCOMING TRACKS */}
            <ScrollView
              showsVerticalScrollIndicator={false}
              style={styles.queueScroll}
              contentContainerStyle={[
                styles.queueScrollContent,
                upcomingTracks.length === 0 && styles.emptyScrollContent,
              ]}
            >
              {upcomingTracks.length === 0 ? (
                <View style={styles.emptyQueue}>
                  <View style={styles.emptyQueueIcon}>
                    <Ionicons
                      name="musical-notes-outline"
                      size={35}
                      color={COLORS.textMuted}
                    />
                  </View>

                  <Text style={styles.emptyQueueTitle}>
                    No more songs
                  </Text>

                  <Text style={styles.emptyQueueDescription}>
                    Add more music to keep the vibe going.
                  </Text>
                </View>
              ) : (
                queue.map((id, index) => {
                  if (id === track.id) return null;

                  const item = tracks.find((t) => t.id === id);
                  if (!item) return null;

                  return (
                    <Pressable
                      key={`${id}-${index}`}
                      onPress={() => {
                        playTrack(item.id, queue);
                        setQueueOpen(false);
                      }}
                      style={styles.queueRow}
                    >
                      <View style={styles.queueIndex}>
                        <Text style={styles.queueIndexText}>
                          {String(index + 1).padStart(2, "0")}
                        </Text>
                      </View>

                      <Image
                        source={{ uri: item.artwork }}
                        style={styles.queueThumb}
                        resizeMode="cover"
                      />

                      <View style={styles.queueItemMeta}>
                        <Text numberOfLines={1} style={styles.queueItemTitle}>
                          {item.title}
                        </Text>

                        <Text numberOfLines={1} style={styles.queueItemArtist}>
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
          </View>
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

  // ARTWORK IS NOW INDEPENDENT OF GLASSCARD
  artCard: {
    borderRadius: 25,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.16)",
    backgroundColor: "#241516",
    position: "relative",
  },

  artwork: {
    ...StyleSheet.absoluteFill,
    width: "100%",
    height: "100%",
    borderRadius: 24,
  },

  artworkShade: {
    ...StyleSheet.absoluteFill,
    borderRadius: 24,
  },

  artworkFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 25,
    backgroundColor: "#211517",
    gap: 14,
  },

  artworkFallbackTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "800",
    textAlign: "center",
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

  // UP NEXT BAR
  queueTrigger: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 17,
    borderRadius: 16,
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

  queueTriggerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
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

  // QUEUE MODAL
  queueBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.72)",
    paddingHorizontal: 12,
    paddingTop: 40,
  },

  queueSheet: {
    width: "100%",
    alignSelf: "center",
    borderTopLeftRadius: 29,
    borderTopRightRadius: 29,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    paddingHorizontal: 23,
    paddingTop: 12,
    backgroundColor: "#191617",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.13)",
    overflow: "hidden",
  },

  sheetHandle: {
    width: 43,
    height: 5,
    borderRadius: 5,
    backgroundColor: "rgba(255,255,255,0.24)",
    alignSelf: "center",
    marginBottom: 25,
  },

  queueHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 22,
    paddingHorizontal: 3,
  },

  queueHeaderText: {
    flex: 1,
  },

  queueEyebrow: {
    color: COLORS.accent,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.8,
  },

  queueTitle: {
    color: COLORS.text,
    fontSize: 27,
    fontWeight: "900",
    marginTop: 6,
    letterSpacing: -0.6,
  },

  queueClose: {
    width: 43,
    height: 43,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.glassFill,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    marginLeft: 14,
  },

  nowPlayingQueue: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    padding: 14,
    minHeight: 94,
    borderRadius: 19,
    backgroundColor: "rgba(220,0,0,0.10)",
    borderWidth: 1,
    borderColor: "rgba(220,0,0,0.22)",
  },

  queueCurrentArtwork: {
    width: 66,
    height: 66,
    borderRadius: 14,
    backgroundColor: "#302324",
  },

  queueArtworkFallback: {
    alignItems: "center",
    justifyContent: "center",
  },

  nowPlayingMeta: {
    flex: 1,
    minWidth: 0,
  },

  nowPlayingEyebrow: {
    color: COLORS.accent,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.2,
  },

  nowPlayingTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "800",
    marginTop: 6,
  },

  nowPlayingArtist: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 4,
  },

  queueDivider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.09)",
    marginTop: 23,
    marginBottom: 21,
  },

  upNextHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
    paddingHorizontal: 2,
  },

  upNextTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "800",
  },

  upNextCount: {
    color: COLORS.textMuted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.2,
  },

  queueScroll: {
    flexGrow: 0,
    flexShrink: 1,
    minHeight: 100,
  },

  queueScrollContent: {
    paddingBottom: 12,
  },

  emptyScrollContent: {
    flexGrow: 1,
  },

  queueRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 11,
    paddingHorizontal: 3,
    gap: 12,
    borderRadius: 13,
  },

  queueIndex: {
    width: 22,
    alignItems: "center",
  },

  queueIndexText: {
    color: COLORS.textMuted,
    fontSize: 10,
    fontWeight: "700",
  },

  queueThumb: {
    width: 49,
    height: 49,
    borderRadius: 12,
    backgroundColor: "#302324",
  },

  queueItemMeta: {
    flex: 1,
    minWidth: 0,
  },

  queueItemTitle: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "700",
  },

  queueItemArtist: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 4,
  },

  queueDuration: {
    color: COLORS.textMuted,
    fontSize: 10,
    fontVariant: ["tabular-nums"],
  },

  // EMPTY QUEUE
  emptyQueue: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 15,
    paddingVertical: 38,
    gap: 11,
  },

  emptyQueueIcon: {
    width: 68,
    height: 68,
    borderRadius: 22,
    backgroundColor: "rgba(220,0,0,0.07)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },

  emptyQueueTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "800",
    marginTop: 2,
  },

  emptyQueueDescription: {
    color: COLORS.textMuted,
    fontSize: 12,
    textAlign: "center",
    lineHeight: 19,
    maxWidth: 260,
  },

  // EMPTY PLAYER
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
