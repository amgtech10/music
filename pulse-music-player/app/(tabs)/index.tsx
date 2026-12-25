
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
import { useRouter } from "expo-router";

import { GlassBackground } from "@/components/GlassBackground";
import { TrackRow } from "@/components/TrackRow";
import { COLORS } from "@/constants/theme";
import { useMusicStore } from "@/store/useMusicStore";
import type { DiscoverTab, Track, YouTubeTrack } from "@/types/music";
import {
  searchYouTubeMusic,
  type YouTubeItem,
} from "@/services/youtube";

const TABS: DiscoverTab[] = ["Overview", "Songs", "Albums", "Artists"];

const FEATURED_GRADIENT = [
  "#4A1016",
  "#242024",
  "#141515",
] as const;

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const {
    tracks,
    hydrated,
    currentTrackId,
    searchQuery,
    setSearchQuery,
    playTrack,
    playYouTubeTrack,
    favorites,
    downloads,
    playlists,
    toggleFavorite,
    toggleDownload,
    addTrackToPlaylist,
  } = useMusicStore();

  const [activeTab, setActiveTab] =
    useState<DiscoverTab>("Overview");

  const [selectedTrack, setSelectedTrack] =
    useState<Track | null>(null);

  const [menuVisible, setMenuVisible] = useState(false);
  const [playlistVisible, setPlaylistVisible] = useState(false);

  const [youtubeResults, setYoutubeResults] =
    useState<YouTubeItem[]>([]);

  const [youtubeLoading, setYoutubeLoading] = useState(false);
  const [youtubeError, setYoutubeError] = useState<string | null>(null);

  const filteredTracks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (query) return [];

    return tracks;
  }, [tracks, searchQuery]);

  const popularTracks = useMemo(
    () =>
      [...filteredTracks].sort(
        (a, b) => b.plays - a.plays
      ),
    [filteredTracks]
  );

  const recentTracks = useMemo(
    () => [...filteredTracks].reverse().slice(0, 8),
    [filteredTracks]
  );

  const albums = useMemo(() => {
    const map = new Map<string, Track>();

    filteredTracks.forEach((track) => {
      const key = `${track.album}-${track.artist}`;

      if (!map.has(key)) {
        map.set(key, track);
      }
    });

    return Array.from(map.values());
  }, [filteredTracks]);

  const artists = useMemo(() => {
    const map = new Map<string, Track>();

    filteredTracks.forEach((track) => {
      if (!map.has(track.artist)) {
        map.set(track.artist, track);
      }
    });

    return Array.from(map.entries()).map(([name, track]) => ({
      name,
      track,
    }));
  }, [filteredTracks]);

  const isFavorite = (track: Track | null) => {
    if (!track) return false;

    return favorites.some((item: any) =>
      typeof item === "string"
        ? item === track.id
        : item.id === track.id
    );
  };

  const isDownloaded = (track: Track | null) => {
    if (!track) return false;

    return downloads.some((item: any) =>
      typeof item === "string"
        ? item === track.id
        : item.id === track.id
    );
  };

  const openTrackMenu = (track: Track) => {
    setSelectedTrack(track);
    setMenuVisible(true);
  };

  const closeMenus = () => {
    setMenuVisible(false);
    setPlaylistVisible(false);
  };

  const handleFavorite = () => {
    if (!selectedTrack) return;

    toggleFavorite(selectedTrack.id);
    closeMenus();
  };

  const handleDownload = () => {
    if (!selectedTrack) return;

    toggleDownload(selectedTrack.id);
    closeMenus();
  };

  const handlePlaylistAdd = (playlistId: string) => {
    if (!selectedTrack) return;

    addTrackToPlaylist(playlistId, selectedTrack.id);
    closeMenus();
  };

  // Search YouTube
  const handleYouTubeSearch = async () => {
    const query = searchQuery.trim();

    if (!query) {
      setYoutubeResults([]);
      setYoutubeError(null);
      return;
    }

    try {
      setYoutubeLoading(true);
      setYoutubeError(null);

      const results = await searchYouTubeMusic(query);

      setYoutubeResults(results);

      if (results.length === 0) {
        setYoutubeError(
          "No YouTube results found. Try another search."
        );
      }
    } catch (error) {
      console.error("YouTube search error:", error);

      setYoutubeError(
        error instanceof Error
          ? error.message
          : "Something went wrong while searching."
      );

      setYoutubeResults([]);
    } finally {
      setYoutubeLoading(false);
    }
  };

  // Select a YouTube result and open Now Playing
  const handleYouTubeSelect = (item: YouTubeItem) => {
    const selectedTrack: YouTubeTrack = {
      videoId: item.videoId,
      title: item.title,
      channelTitle: item.channelTitle,
      thumbnail: item.thumbnail,
    };

    playYouTubeTrack(selectedTrack);

    router.push("/now-playing");
  };

  // Local music playback remains unchanged
  const play = (track: Track) => {
    playTrack(track.id);
  };

  if (!hydrated) {
    return (
      <GlassBackground>
        <View style={styles.loading}>
          <ActivityIndicator
            size="large"
            color={COLORS.accent}
          />

          <Text style={styles.loadingText}>
            Preparing your music...
          </Text>
        </View>
      </GlassBackground>
    );
  }

  return (
    <GlassBackground>
      <View
        style={[
          styles.container,
          { paddingTop: insets.top + 12 },
        ]}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          {/* HEADER */}
          <View style={styles.header}>
            <View>
              <Text style={styles.eyebrow}>
                YOUR SOUNDTRACK
              </Text>

              <Text style={styles.headerTitle}>
                Discover
              </Text>
            </View>

            <View style={styles.profileButton}>
              <Ionicons
                name="musical-notes"
                size={21}
                color={COLORS.accent}
              />
            </View>
          </View>

          {/* SEARCH */}
          <View style={styles.searchContainer}>
            <Ionicons
              name="search-outline"
              size={20}
              color={COLORS.iconMuted}
            />

            <TextInput
              value={searchQuery}
              onChangeText={(value) => {
                setSearchQuery(value);
                setYoutubeResults([]);
                setYoutubeError(null);
              }}
              onSubmitEditing={handleYouTubeSearch}
              placeholder="Search millions of songs, artists..."
              placeholderTextColor={COLORS.textMuted}
              style={styles.searchInput}
              returnKeyType="search"
            />

            {youtubeLoading ? (
              <ActivityIndicator
                size="small"
                color={COLORS.accent}
              />
            ) : searchQuery.trim().length > 0 ? (
              <Pressable
                onPress={handleYouTubeSearch}
                hitSlop={10}
              >
                <Ionicons
                  name="arrow-forward-circle"
                  size={26}
                  color={COLORS.accent}
                />
              </Pressable>
            ) : null}
          </View>

          {/* YOUTUBE RESULTS */}
          {searchQuery.trim().length > 0 && (
            <View style={styles.youtubeSection}>
              <SectionHeader
                title="YouTube results"
                subtitle="DISCOVER MUSIC FROM YOUTUBE"
              />

              {youtubeLoading ? (
                <View style={styles.youtubeLoading}>
                  <ActivityIndicator
                    size="large"
                    color={COLORS.accent}
                  />

                  <Text style={styles.youtubeLoadingText}>
                    Searching YouTube...
                  </Text>
                </View>
              ) : youtubeError ? (
                <View style={styles.emptyState}>
                  <Ionicons
                    name="alert-circle-outline"
                    size={35}
                    color={COLORS.textMuted}
                  />

                  <Text style={styles.emptyDescription}>
                    {youtubeError}
                  </Text>
                </View>
              ) : youtubeResults.length > 0 ? (
                youtubeResults.map((item) => (
                  <Pressable
                    key={item.videoId}
                    onPress={() => handleYouTubeSelect(item)}
                    style={styles.youtubeResult}
                  >
                    <Image
                      source={{ uri: item.thumbnail }}
                      style={styles.youtubeThumbnail}
                    />

                    <View style={styles.youtubeInfo}>
                      <Text
                        numberOfLines={2}
                        style={styles.youtubeTitle}
                      >
                        {item.title}
                      </Text>

                      <Text
                        numberOfLines={1}
                        style={styles.youtubeChannel}
                      >
                        {item.channelTitle}
                      </Text>
                    </View>

                    <Ionicons
                      name="play-circle"
                      size={29}
                      color={COLORS.accent}
                    />
                  </Pressable>
                ))
              ) : (
                <Text style={styles.youtubeHint}>
                  Search for a song or artist and press enter.
                </Text>
              )}
            </View>
          )}

          {/* TABS */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabList}
          >
            {TABS.map((tab) => {
              const active = activeTab === tab;

              return (
                <Pressable
                  key={tab}
                  onPress={() => setActiveTab(tab)}
                  style={styles.tabButton}
                >
                  <Text
                    style={[
                      styles.tabText,
                      active && styles.tabTextActive,
                    ]}
                  >
                    {tab}
                  </Text>

                  {active && (
                    <View style={styles.tabIndicator} />
                  )}
                </Pressable>
              );
            })}
          </ScrollView>

          {/* OVERVIEW */}
          {activeTab === "Overview" && (
            <>
              {/* FEATURED */}
              <SectionHeader
                title="Featured for you"
                subtitle="HANDPICKED SOUNDS"
              />

              <Pressable
                onPress={() =>
                  popularTracks[0] && play(popularTracks[0])
                }
                style={styles.featuredCard}
              >
                <LinearGradient
                  colors={FEATURED_GRADIENT}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={StyleSheet.absoluteFill}
                />

                <View style={styles.featuredGlow} />

                {popularTracks[0]?.artwork ? (
                  <Image
                    source={{ uri: popularTracks[0].artwork }}
                    style={styles.featuredArtwork}
                  />
                ) : null}

                <View style={styles.featuredContent}>
                  <View style={styles.featuredBadge}>
                    <View style={styles.liveDot} />

                    <Text style={styles.featuredBadgeText}>
                      EDITOR'S PICK
                    </Text>
                  </View>

                  <Text style={styles.featuredTitle}>
                    Find your{"\n"}next obsession.
                  </Text>

                  <Text style={styles.featuredDescription}>
                    Fresh sounds. Timeless favourites.
                    All in one place.
                  </Text>

                  <View style={styles.featuredButton}>
                    <Text style={styles.featuredButtonText}>
                      Explore now
                    </Text>

                    <Ionicons
                      name="arrow-forward"
                      size={15}
                      color="#FFFFFF"
                    />
                  </View>
                </View>
              </Pressable>

              {/* POPULAR */}
              <SectionHeader
                title="Popular this week"
                subtitle="The tracks making waves"
                action="See all"
                onPress={() => setActiveTab("Songs")}
              />

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalCards}
              >
                {popularTracks.slice(0, 8).map((track, index) => (
                  <Pressable
                    key={track.id}
                    onPress={() => play(track)}
                    style={styles.popularCard}
                  >
                    <View style={styles.popularArtworkWrap}>
                      <Image
                        source={{ uri: track.artwork }}
                        style={styles.popularArtwork}
                      />

                      <View style={styles.playOverlay}>
                        <Ionicons
                          name="play"
                          size={18}
                          color="#FFFFFF"
                        />
                      </View>

                      {index === 0 && (
                        <View style={styles.trendingBadge}>
                          <Ionicons
                            name="trending-up"
                            size={11}
                            color="#FFFFFF"
                          />

                          <Text style={styles.trendingText}>
                            HOT
                          </Text>
                        </View>
                      )}
                    </View>

                    <Text
                      numberOfLines={1}
                      style={styles.cardTitle}
                    >
                      {track.title}
                    </Text>

                    <Text
                      numberOfLines={1}
                      style={styles.cardSubtitle}
                    >
                      {track.artist}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>

              {/* RECENT */}
              <SectionHeader
                title="Jump back in"
                subtitle="Pick up where you left off"
                action="View all"
                onPress={() => setActiveTab("Songs")}
              />

              <View>
                {recentTracks.slice(0, 4).map((track) => (
                  <TrackRow
                    key={track.id}
                    track={track}
                    onPress={() => play(track)}
                    onMenuPress={() => openTrackMenu(track)}
                    isActive={currentTrackId === track.id}
                  />
                ))}
              </View>

              {/* ARTIST RADIO */}
              <SectionHeader
                title="Artist radio"
                subtitle="More music from artists you love"
              />

              <View style={styles.radioGrid}>
                {artists.slice(0, 2).map(({ name, track }) => (
                  <Pressable
                    key={name}
                    onPress={() => play(track)}
                    style={styles.radioCard}
                  >
                    <Image
                      source={{ uri: track.artwork }}
                      style={styles.radioArtwork}
                    />

                    <LinearGradient
                      colors={[
                        "transparent",
                        "rgba(0,0,0,0.9)",
                      ]}
                      style={styles.radioGradient}
                    />

                    <View style={styles.radioContent}>
                      <Text style={styles.radioEyebrow}>
                        RADIO
                      </Text>

                      <Text
                        style={styles.radioArtist}
                        numberOfLines={1}
                      >
                        {name}
                      </Text>

                      <Text style={styles.radioCaption}>
                        Inspired by this artist
                      </Text>
                    </View>

                    <View style={styles.radioPlay}>
                      <Ionicons
                        name="play"
                        size={16}
                        color="#FFFFFF"
                      />
                    </View>
                  </Pressable>
                ))}
              </View>

              {/* ARTIST CIRCLES */}
              <SectionHeader
                title="Popular artists"
                subtitle="Explore the voices behind the music"
                action="See all"
                onPress={() => setActiveTab("Artists")}
              />

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.artistCarousel}
              >
                {artists.map(({ name, track }, index) => (
                  <Pressable
                    key={name}
                    onPress={() => play(track)}
                    style={styles.artistItem}
                  >
                    <View style={styles.artistImageOuter}>
                      <View style={styles.artistImageBorder}>
                        <Image
                          source={{ uri: track.artwork }}
                          style={styles.artistImage}
                        />
                      </View>

                      {index === 0 && (
                        <View style={styles.artistFeaturedDot}>
                          <Ionicons
                            name="checkmark"
                            size={10}
                            color="#FFFFFF"
                          />
                        </View>
                      )}
                    </View>

                    <Text
                      numberOfLines={1}
                      style={styles.artistName}
                    >
                      {name}
                    </Text>

                    <Text style={styles.artistCaption}>
                      Artist
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>

              {/* ALBUMS */}
              <SectionHeader
                title="Popular albums"
                subtitle="Albums worth listening to"
                action="See all"
                onPress={() => setActiveTab("Albums")}
              />

              <View style={styles.albumGrid}>
                {albums.slice(0, 4).map((track) => (
                  <Pressable
                    key={`${track.album}-${track.artist}`}
                    onPress={() => play(track)}
                    style={styles.albumItem}
                  >
                    <Image
                      source={{ uri: track.artwork }}
                      style={styles.albumArtwork}
                    />

                    <Text
                      numberOfLines={1}
                      style={styles.albumTitle}
                    >
                      {track.album || "Unknown Album"}
                    </Text>

                    <Text
                      numberOfLines={1}
                      style={styles.albumArtist}
                    >
                      {track.artist}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </>
          )}

          {/* SONGS */}
          {activeTab === "Songs" && (
            <>
              <SectionHeader
                title="All songs"
                subtitle={`${filteredTracks.length} tracks`}
              />

              {filteredTracks.map((track) => (
                <TrackRow
                  key={track.id}
                  track={track}
                  onPress={() => play(track)}
                  onMenuPress={() => openTrackMenu(track)}
                  isActive={currentTrackId === track.id}
                />
              ))}
            </>
          )}

          {/* ALBUMS */}
          {activeTab === "Albums" && (
            <>
              <SectionHeader
                title="Your albums"
                subtitle={`${albums.length} albums`}
              />

              <View style={styles.albumGrid}>
                {albums.map((track) => (
                  <Pressable
                    key={`${track.album}-${track.artist}`}
                    onPress={() => play(track)}
                    style={styles.albumItem}
                  >
                    <Image
                      source={{ uri: track.artwork }}
                      style={styles.albumArtwork}
                    />

                    <Text
                      numberOfLines={1}
                      style={styles.albumTitle}
                    >
                      {track.album || "Unknown Album"}
                    </Text>

                    <Text
                      numberOfLines={1}
                      style={styles.albumArtist}
                    >
                      {track.artist}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </>
          )}

          {/* ARTISTS */}
          {activeTab === "Artists" && (
            <>
              <SectionHeader
                title="All artists"
                subtitle={`${artists.length} artists`}
              />

              {artists.map(({ name, track }) => (
                <Pressable
                  key={name}
                  onPress={() => play(track)}
                  style={styles.artistListItem}
                >
                  <Image
                    source={{ uri: track.artwork }}
                    style={styles.artistListImage}
                  />

                  <View style={{ flex: 1 }}>
                    <Text style={styles.artistListName}>
                      {name}
                    </Text>

                    <Text style={styles.artistListCaption}>
                      Artist · Explore tracks
                    </Text>
                  </View>

                  <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={COLORS.iconMuted}
                  />
                </Pressable>
              ))}
            </>
          )}

          {!searchQuery.trim() &&
            filteredTracks.length === 0 && (
              <View style={styles.emptyState}>
                <Ionicons
                  name="musical-notes-outline"
                  size={38}
                  color={COLORS.textMuted}
                />

                <Text style={styles.emptyTitle}>
                  Nothing found
                </Text>

                <Text style={styles.emptyDescription}>
                  Try another search.
                </Text>
              </View>
            )}
        </ScrollView>

        {/* TRACK OPTIONS */}
        <Modal
          visible={menuVisible}
          transparent
          animationType="fade"
          onRequestClose={closeMenus}
        >
          <Pressable
            style={styles.modalBackdrop}
            onPress={closeMenus}
          >
            <Pressable
              style={styles.menuSheet}
              onPress={() => {}}
            >
              <View style={styles.sheetHandle} />

              <Text style={styles.menuHeading}>
                Track options
              </Text>

              {selectedTrack && (
                <View style={styles.selectedTrack}>
                  <Image
                    source={{ uri: selectedTrack.artwork }}
                    style={styles.selectedArtwork}
                  />

                  <View style={{ flex: 1 }}>
                    <Text style={styles.selectedTitle}>
                      {selectedTrack.title}
                    </Text>

                    <Text style={styles.selectedArtist}>
                      {selectedTrack.artist}
                    </Text>
                  </View>
                </View>
              )}

              <MenuAction
                icon={
                  isFavorite(selectedTrack)
                    ? "heart"
                    : "heart-outline"
                }
                label={
                  isFavorite(selectedTrack)
                    ? "Remove from favourites"
                    : "Add to favourites"
                }
                onPress={handleFavorite}
              />

              <MenuAction
                icon={
                  isDownloaded(selectedTrack)
                    ? "checkmark-circle-outline"
                    : "download-outline"
                }
                label={
                  isDownloaded(selectedTrack)
                    ? "Remove download"
                    : "Download track"
                }
                onPress={handleDownload}
              />

              <MenuAction
                icon="list-outline"
                label="Add to playlist"
                onPress={() => {
                  setMenuVisible(false);
                  setPlaylistVisible(true);
                }}
              />

              <Pressable
                style={styles.cancelButton}
                onPress={closeMenus}
              >
                <Text style={styles.cancelText}>
                  Cancel
                </Text>
              </Pressable>
            </Pressable>
          </Pressable>
        </Modal>

        {/* PLAYLIST PICKER */}
        <Modal
          visible={playlistVisible}
          transparent
          animationType="slide"
          onRequestClose={closeMenus}
        >
          <Pressable
            style={styles.modalBackdrop}
            onPress={closeMenus}
          >
            <Pressable
              style={styles.menuSheet}
              onPress={() => {}}
            >
              <View style={styles.sheetHandle} />

              <Text style={styles.menuHeading}>
                Add to playlist
              </Text>

              {playlists.map((playlist) => (
                <MenuAction
                  key={playlist.id}
                  icon="musical-notes-outline"
                  label={playlist.name}
                  onPress={() => handlePlaylistAdd(playlist.id)}
                />
              ))}

              {playlists.length === 0 && (
                <Text style={styles.emptyDescription}>
                  You haven't created any playlists yet.
                </Text>
              )}

              <Pressable
                style={styles.cancelButton}
                onPress={closeMenus}
              >
                <Text style={styles.cancelText}>
                  Cancel
                </Text>
              </Pressable>
            </Pressable>
          </Pressable>
        </Modal>
      </View>
    </GlassBackground>
  );
}

function SectionHeader({
  title,
  subtitle,
  action,
  onPress,
}: {
  title: string;
  subtitle?: string;
  action?: string;
  onPress?: () => void;
}) {
  return (
    <View style={styles.sectionHeader}>
      <View style={{ flex: 1 }}>
        <Text style={styles.sectionTitle}>
          {title}
        </Text>

        {subtitle ? (
          <Text style={styles.sectionSubtitle}>
            {subtitle}
          </Text>
        ) : null}
      </View>

      {action && onPress && (
        <Pressable
          onPress={onPress}
          style={styles.seeAll}
        >
          <Text style={styles.seeAllText}>
            {action}
          </Text>

          <Ionicons
            name="chevron-forward"
            size={14}
            color={COLORS.accent}
          />
        </Pressable>
      )}
    </View>
  );
}

function MenuAction({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={styles.menuAction}
      onPress={onPress}
    >
      <Ionicons
        name={icon}
        size={21}
        color={COLORS.text}
      />

      <Text style={styles.menuActionText}>
        {label}
      </Text>

      <Ionicons
        name="chevron-forward"
        size={16}
        color={COLORS.iconMuted}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  scrollContent: {
    paddingBottom: 130,
  },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  loadingText: {
    color: COLORS.textMuted,
    fontSize: 13,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 23,
  },
  eyebrow: {
    color: COLORS.accent,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 2.2,
    marginBottom: 5,
  },
  headerTitle: {
    color: COLORS.text,
    fontSize: 31,
    fontWeight: "800",
    letterSpacing: -1,
  },
  profileButton: {
    width: 43,
    height: 43,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(212,0,0,0.10)",
    borderWidth: 1,
    borderColor: "rgba(212,0,0,0.25)",
  },
  searchContainer: {
    height: 53,
    borderRadius: 17,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    gap: 11,
    backgroundColor: "rgba(255,255,255,0.045)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.075)",
  },
  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 13,
  },
  youtubeSection: {
    marginTop: 5,
  },
  youtubeLoading: {
    paddingVertical: 35,
    alignItems: "center",
  },
  youtubeLoadingText: {
    color: COLORS.textMuted,
    marginTop: 12,
    fontSize: 12,
  },
  youtubeHint: {
    color: COLORS.textMuted,
    fontSize: 11,
    paddingVertical: 16,
  },
  youtubeResult: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.06)",
  },
  youtubeThumbnail: {
    width: 105,
    height: 65,
    borderRadius: 10,
    backgroundColor: "#252525",
  },
  youtubeInfo: {
    flex: 1,
  },
  youtubeTitle: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "700",
  },
  youtubeChannel: {
    color: COLORS.textMuted,
    fontSize: 10,
    marginTop: 5,
  },
  tabList: {
    gap: 27,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.07)",
    marginTop: 23,
    marginBottom: 3,
  },
  tabButton: {
    paddingBottom: 13,
    position: "relative",
  },
  tabText: {
    color: COLORS.textMuted,
    fontSize: 13,
    fontWeight: "600",
  },
  tabTextActive: {
    color: COLORS.text,
    fontWeight: "800",
  },
  tabIndicator: {
    position: "absolute",
    bottom: -1,
    left: 0,
    right: 0,
    height: 2,
    borderRadius: 3,
    backgroundColor: COLORS.accent,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 28,
    marginBottom: 15,
    gap: 10,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: -0.35,
  },
  sectionSubtitle: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 4,
  },
  seeAll: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  seeAllText: {
    color: COLORS.accent,
    fontSize: 11,
    fontWeight: "700",
  },
  featuredCard: {
    minHeight: 220,
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(212,0,0,0.22)",
    justifyContent: "center",
  },
  featuredGlow: {
    position: "absolute",
    width: 190,
    height: 190,
    borderRadius: 100,
    backgroundColor: "rgba(212,0,0,0.17)",
    right: -60,
    top: -30,
  },
  featuredArtwork: {
    position: "absolute",
    width: 145,
    height: 145,
    right: -17,
    top: 37,
    borderRadius: 19,
    transform: [{ rotate: "9deg" }],
    opacity: 0.8,
  },
  featuredContent: {
    padding: 21,
    width: "78%",
    zIndex: 2,
  },
  featuredBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 7,
    backgroundColor: "rgba(212,0,0,0.18)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 30,
    marginBottom: 16,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 5,
    backgroundColor: "#FF3434",
  },
  featuredBadgeText: {
    color: "#FFB4B4",
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1.3,
  },
  featuredTitle: {
    color: "#FFFFFF",
    fontSize: 27,
    lineHeight: 31,
    fontWeight: "900",
    letterSpacing: -1,
  },
  featuredDescription: {
    color: "#C2C2C2",
    fontSize: 10,
    lineHeight: 16,
    marginTop: 9,
    maxWidth: 190,
  },
  featuredButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    alignSelf: "flex-start",
    marginTop: 17,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 11,
  },
  featuredButtonText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
  },
  horizontalCards: {
    gap: 14,
    paddingRight: 5,
  },
  popularCard: {
    width: 132,
  },
  popularArtworkWrap: {
    width: 132,
    height: 132,
    borderRadius: 17,
    overflow: "hidden",
    position: "relative",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  popularArtwork: {
    width: "100%",
    height: "100%",
  },
  playOverlay: {
    position: "absolute",
    bottom: 9,
    right: 9,
    width: 33,
    height: 33,
    borderRadius: 12,
    backgroundColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  trendingBadge: {
    position: "absolute",
    top: 9,
    left: 9,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 7,
  },
  trendingText: {
    color: "#FFFFFF",
    fontSize: 8,
    fontWeight: "900",
  },
  cardTitle: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "700",
    marginTop: 10,
  },
  cardSubtitle: {
    color: COLORS.textMuted,
    fontSize: 10,
    marginTop: 4,
  },
  radioGrid: {
    flexDirection: "row",
    gap: 12,
  },
  radioCard: {
    flex: 1,
    height: 155,
    borderRadius: 18,
    overflow: "hidden",
    position: "relative",
    backgroundColor: "#252525",
  },
  radioArtwork: {
    width: "100%",
    height: "100%",
    position: "absolute",
  },
  radioGradient: {
    ...StyleSheet.absoluteFill,
  },
  radioContent: {
    position: "absolute",
    bottom: 13,
    left: 12,
    right: 12,
  },
  radioEyebrow: {
    color: "#FF7777",
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1.3,
  },
  radioArtist: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
    marginTop: 3,
  },
  radioCaption: {
    color: "#D0D0D0",
    fontSize: 9,
    marginTop: 3,
  },
  radioPlay: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  artistCarousel: {
    gap: 21,
    paddingVertical: 5,
    paddingRight: 8,
  },
  artistItem: {
    width: 91,
    alignItems: "center",
  },
  artistImageOuter: {
    width: 86,
    height: 86,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
    position: "relative",
  },
  artistImageBorder: {
    width: 82,
    height: 82,
    padding: 3,
    borderRadius: 50,
    borderWidth: 1.5,
    borderColor: "rgba(212,0,0,0.7)",
    backgroundColor: "rgba(212,0,0,0.12)",
  },
  artistImage: {
    width: "100%",
    height: "100%",
    borderRadius: 50,
  },
  artistFeaturedDot: {
    position: "absolute",
    right: 0,
    bottom: 3,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.accent,
    borderWidth: 2,
    borderColor: "#1D1F23",
    alignItems: "center",
    justifyContent: "center",
  },
  artistName: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: "700",
    maxWidth: 90,
  },
  artistCaption: {
    color: COLORS.textMuted,
    fontSize: 9,
    marginTop: 4,
  },
  albumGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 20,
  },
  albumItem: {
    width: "47.5%",
  },
  albumArtwork: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: 17,
    backgroundColor: "#252525",
  },
  albumTitle: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "700",
    marginTop: 9,
  },
  albumArtist: {
    color: COLORS.textMuted,
    fontSize: 10,
    marginTop: 4,
  },
  artistListItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    paddingVertical: 8,
  },
  artistListImage: {
    width: 53,
    height: 53,
    borderRadius: 30,
  },
  artistListName: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "700",
  },
  artistListCaption: {
    color: COLORS.textMuted,
    fontSize: 10,
    marginTop: 4,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 65,
    gap: 10,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "800",
  },
  emptyDescription: {
    color: COLORS.textMuted,
    fontSize: 11,
    textAlign: "center",
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.68)",
  },
  menuSheet: {
    backgroundColor: "#202226",
    borderTopLeftRadius: 27,
    borderTopRightRadius: 27,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 35,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  sheetHandle: {
    width: 39,
    height: 4,
    borderRadius: 5,
    backgroundColor: "rgba(255,255,255,0.22)",
    alignSelf: "center",
    marginBottom: 20,
  },
  menuHeading: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 17,
  },
  selectedTrack: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingBottom: 17,
    marginBottom: 7,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.08)",
  },
  selectedArtwork: {
    width: 48,
    height: 48,
    borderRadius: 10,
  },
  selectedTitle: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "700",
  },
  selectedArtist: {
    color: COLORS.textMuted,
    fontSize: 10,
    marginTop: 4,
  },
  menuAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.045)",
  },
  menuActionText: {
    flex: 1,
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "600",
  },
  cancelButton: {
    marginTop: 17,
    height: 48,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.06)",
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "700",
  },
});
