import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GlassBackground } from "@/components/GlassBackground";
import { GlassCard } from "@/components/GlassCard";
import { TrackRow } from "@/components/TrackRow";
import { COLORS, SPACING } from "@/constants/theme";
import { useMusicStore } from "@/store/useMusicStore";
import { DiscoverTab, Track } from "@/types/music";

const TABS: DiscoverTab[] = ["Overview", "Songs", "Albums", "Artists"];

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<DiscoverTab>("Overview");
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuTrack, setMenuTrack] = useState<Track | null>(null);

  const tracks = useMusicStore((s) => s.tracks);
  const hydrated = useMusicStore((s) => s.hydrated);
  const currentTrackId = useMusicStore((s) => s.currentTrackId);
  const searchQuery = useMusicStore((s) => s.searchQuery);
  const setSearchQuery = useMusicStore((s) => s.setSearchQuery);
  const playTrack = useMusicStore((s) => s.playTrack);
  const favorites = useMusicStore((s) => s.favorites);
  const downloads = useMusicStore((s) => s.downloads);
  const playlists = useMusicStore((s) => s.playlists);
  const toggleFavorite = useMusicStore((s) => s.toggleFavorite);
  const toggleDownload = useMusicStore((s) => s.toggleDownload);
  const addTrackToPlaylist = useMusicStore((s) => s.addTrackToPlaylist);

  const filteredTracks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return tracks;
    return tracks.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.album.toLowerCase().includes(q)
    );
  }, [tracks, searchQuery]);

  const popularTracks = useMemo(
    () => filteredTracks.filter((t) => t.isPopular),
    [filteredTracks]
  );

  const topSongs = useMemo(
    () => [...filteredTracks].sort((a, b) => b.plays - a.plays),
    [filteredTracks]
  );

  const albums = useMemo(() => {
    const map = new Map<string, Track>();
    filteredTracks.forEach((t) => {
      if (!map.has(t.album)) map.set(t.album, t);
    });
    return Array.from(map.entries());
  }, [filteredTracks]);

  const artists = useMemo(() => {
    const map = new Map<string, { track: Track; count: number }>();
    filteredTracks.forEach((t) => {
      const existing = map.get(t.artist);
      if (existing) existing.count += 1;
      else map.set(t.artist, { track: t, count: 1 });
    });
    return Array.from(map.entries());
  }, [filteredTracks]);

  return (
    <GlassBackground>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 14,
          paddingBottom: 170,
          paddingHorizontal: SPACING.screenX,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Discover</Text>
          <Pressable
            onPress={() => {
              setSearchOpen((v) => !v);
              if (searchOpen) setSearchQuery("");
            }}
            style={styles.searchBtn}
            accessibilityLabel="Search music"
          >
            <Ionicons
              name={searchOpen ? "close" : "search"}
              size={22}
              color={COLORS.icon}
            />
          </Pressable>
        </View>

        {searchOpen && (
          <GlassCard variant="subtle" style={styles.searchBox}>
            <View style={styles.searchInner}>
              <Ionicons name="search" size={18} color={COLORS.iconMuted} />
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search songs, artists, albums..."
                placeholderTextColor={COLORS.textMuted}
                style={styles.searchInput}
                autoFocus
              />
            </View>
          </GlassCard>
        )}

        {/* Tabs */}
        <View style={styles.tabsRow}>
          {TABS.map((tab) => {
            const active = activeTab === tab;
            return (
              <Pressable
                key={tab}
                onPress={() => setActiveTab(tab)}
                style={styles.tabBtn}
              >
                <Text
                  style={[
                    styles.tabText,
                    { color: active ? COLORS.text : COLORS.textMuted },
                  ]}
                >
                  {tab}
                </Text>
                <View
                  style={[
                    styles.tabIndicator,
                    { backgroundColor: active ? COLORS.accent : "transparent" },
                  ]}
                />
              </Pressable>
            );
          })}
        </View>

        {!hydrated ? (
          <View style={styles.centerState}>
            <ActivityIndicator color={COLORS.accent} />
          </View>
        ) : filteredTracks.length === 0 ? (
          <GlassCard style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No matches found</Text>
            <Text style={styles.emptySub}>
              Try another keyword or clear your search filter.
            </Text>
          </GlassCard>
        ) : (
          <>
            {activeTab === "Overview" && (
              <>
                <Text style={styles.sectionTitle}>Popular This Week</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.carousel}
                >
                  {popularTracks.map((track, index) => (
                    <View
                      key={`${track.id}-${index}`}
                      style={styles.popularWrap}
                    >
                      {/* Red gradient glow behind card */}
                      <LinearGradient
                        colors={[COLORS.accentGlowStrong, COLORS.accentGlowFade]}
                        style={styles.cardGlow}
                        pointerEvents="none"
                      />
                      <GlassCard intensity={85} style={styles.popularCard}>
                        <Pressable
                          onPress={() =>
                            playTrack(
                              track.id,
                              tracks.map((t) => t.id)
                            )
                          }
                        >
                          <Image
                            source={{ uri: track.artwork }}
                            style={styles.popularArt}
                          />
                          <View style={styles.popularBody}>
                            <Text numberOfLines={1} style={styles.popularTitle}>
                              {track.title}
                            </Text>
                            <Text numberOfLines={1} style={styles.popularArtist}>
                              {track.artist}
                            </Text>
                            <View
                              style={[
                                styles.miniPlay,
                                { backgroundColor: COLORS.accent },
                              ]}
                            >
                              <Ionicons name="play" size={14} color="#ffffff" />
                            </View>
                          </View>
                        </Pressable>
                      </GlassCard>
                    </View>
                  ))}
                </ScrollView>

                <Text style={[styles.sectionTitle, { marginTop: 26 }]}>
                  Top Songs
                </Text>
                {topSongs.map((track) => (
                  <TrackRow
                    key={track.id}
                    track={track}
                    isActive={track.id === currentTrackId}
                    onPress={() =>
                      playTrack(
                        track.id,
                        topSongs.map((t) => t.id)
                      )
                    }
                    onMenuPress={() => setMenuTrack(track)}
                  />
                ))}
              </>
            )}

            {activeTab === "Songs" && (
              <>
                <Text style={styles.sectionTitle}>All Songs</Text>
                {filteredTracks.map((track) => (
                  <TrackRow
                    key={track.id}
                    track={track}
                    isActive={track.id === currentTrackId}
                    onPress={() =>
                      playTrack(
                        track.id,
                        filteredTracks.map((t) => t.id)
                      )
                    }
                    onMenuPress={() => setMenuTrack(track)}
                  />
                ))}
              </>
            )}

            {activeTab === "Albums" && (
              <>
                <Text style={styles.sectionTitle}>Albums</Text>
                {albums.map(([albumName, sample]) => (
                  <GlassCard key={albumName} style={{ marginBottom: 12 }}>
                    <Pressable
                      onPress={() => {
                        const albumTracks = tracks.filter(
                          (t) => t.album === albumName
                        );
                        if (albumTracks[0]) {
                          playTrack(
                            albumTracks[0].id,
                            albumTracks.map((t) => t.id)
                          );
                        }
                      }}
                      style={styles.listCardRow}
                    >
                      <Image
                        source={{ uri: sample.artwork }}
                        style={styles.listArt}
                      />
                      <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text style={styles.popularTitle}>{albumName}</Text>
                        <Text style={styles.popularArtist}>
                          {sample.artist}
                        </Text>
                      </View>
                      <Ionicons
                        name="play-circle"
                        size={28}
                        color={COLORS.accent}
                      />
                    </Pressable>
                  </GlassCard>
                ))}
              </>
            )}

            {activeTab === "Artists" && (
              <>
                <Text style={styles.sectionTitle}>Artists</Text>
                {artists.map(([artistName, info]) => (
                  <GlassCard key={artistName} style={{ marginBottom: 12 }}>
                    <Pressable
                      onPress={() => {
                        const artistTracks = tracks.filter(
                          (t) => t.artist === artistName
                        );
                        if (artistTracks[0]) {
                          playTrack(
                            artistTracks[0].id,
                            artistTracks.map((t) => t.id)
                          );
                        }
                      }}
                      style={styles.listCardRow}
                    >
                      <Image
                        source={{ uri: info.track.artwork }}
                        style={[styles.listArt, { borderRadius: 28 }]}
                      />
                      <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text style={styles.popularTitle}>{artistName}</Text>
                        <Text style={styles.popularArtist}>
                          {info.count} {info.count === 1 ? "track" : "tracks"}
                        </Text>
                      </View>
                      <Ionicons
                        name="chevron-forward"
                        size={20}
                        color={COLORS.icon}
                      />
                    </Pressable>
                  </GlassCard>
                ))}
              </>
            )}
          </>
        )}
      </ScrollView>

      {/* Track Menu Modal */}
      <Modal
        visible={!!menuTrack}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuTrack(null)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setMenuTrack(null)}>
          <GlassCard intensity={90} variant="elevated" style={styles.modalCard}>
            {menuTrack && (
              <View style={{ padding: 20 }}>
                <Text style={styles.modalTitle}>{menuTrack.title}</Text>
                <Text style={styles.modalSub}>{menuTrack.artist}</Text>

                <Pressable
                  onPress={() => {
                    toggleFavorite(menuTrack.id);
                    setMenuTrack(null);
                  }}
                  style={styles.modalAction}
                >
                  <Ionicons
                    name={
                      favorites.includes(menuTrack.id)
                        ? "heart"
                        : "heart-outline"
                    }
                    size={20}
                    color={
                      favorites.includes(menuTrack.id)
                        ? COLORS.accent
                        : COLORS.icon
                    }
                  />
                  <Text style={styles.modalActionText}>
                    {favorites.includes(menuTrack.id)
                      ? "Remove from Favorites"
                      : "Add to Favorites"}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    toggleDownload(menuTrack.id);
                    setMenuTrack(null);
                  }}
                  style={styles.modalAction}
                >
                  <Ionicons
                    name={
                      downloads.includes(menuTrack.id)
                        ? "checkmark-circle"
                        : "download-outline"
                    }
                    size={20}
                    color={COLORS.icon}
                  />
                  <Text style={styles.modalActionText}>
                    {downloads.includes(menuTrack.id)
                      ? "Remove Download"
                      : "Download Track"}
                  </Text>
                </Pressable>

                {playlists.map((pl) => (
                  <Pressable
                    key={pl.id}
                    onPress={() => {
                      addTrackToPlaylist(pl.id, menuTrack.id);
                      setMenuTrack(null);
                    }}
                    style={styles.modalAction}
                  >
                    <Ionicons
                      name="add-circle-outline"
                      size={20}
                      color={COLORS.icon}
                    />
                    <Text style={styles.modalActionText}>
                      Add to &quot;{pl.name}&quot;
                    </Text>
                  </Pressable>
                ))}
              </View>
            )}
          </GlassCard>
        </Pressable>
      </Modal>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    color: COLORS.text,
    fontSize: 30,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  searchBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.glassFill,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
  },
  searchBox: {
    marginTop: 14,
  },
  searchInner: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  searchInput: {
    flex: 1,
    color: COLORS.text,
    marginLeft: 10,
    fontSize: 14,
  },
  tabsRow: {
    flexDirection: "row",
    marginTop: 18,
    marginBottom: 22,
    gap: 20,
  },
  tabBtn: {
    alignItems: "flex-start",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
  },
  tabIndicator: {
    height: 2.5,
    width: 24,
    borderRadius: 2,
    marginTop: 6,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 14,
  },
  carousel: {
    paddingRight: 20,
  },
  popularWrap: {
    width: 178,
    marginRight: 16,
    position: "relative",
  },
  cardGlow: {
    position: "absolute",
    top: 12,
    left: -10,
    right: -10,
    bottom: -14,
    borderRadius: 32,
  },
  popularCard: {
    width: 178,
  },
  popularArt: {
    width: "100%",
    height: 152,
  },
  popularBody: {
    padding: 12,
  },
  popularTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "700",
  },
  popularArtist: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  miniPlay: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },
  listCardRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
  },
  listArt: {
    width: 56,
    height: 56,
    borderRadius: 14,
  },
  centerState: {
    paddingVertical: 60,
    alignItems: "center",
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
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "center",
    padding: 24,
  },
  modalCard: {
    width: "100%",
  },
  modalTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "700",
  },
  modalSub: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginBottom: 16,
  },
  modalAction: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 12,
  },
  modalActionText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "500",
  },
});