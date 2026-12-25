
import React, { useMemo, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GlassBackground } from "@/components/GlassBackground";
import { GlassCard } from "@/components/GlassCard";
import { COLORS, SPACING } from "@/constants/theme";
import { useMusicStore } from "@/store/useMusicStore";
import { Playlist } from "@/types/music";

export default function PlaylistsScreen() {
  const insets = useSafeAreaInsets();

  const playlists = useMusicStore((s) => s.playlists);
  const tracks = useMusicStore((s) => s.tracks);

  const createPlaylist = useMusicStore((s) => s.createPlaylist);
  const renamePlaylist = useMusicStore((s) => s.renamePlaylist);
  const deletePlaylist = useMusicStore((s) => s.deletePlaylist);
  const addTrackToPlaylist = useMusicStore((s) => s.addTrackToPlaylist);
  const removeTrackFromPlaylist = useMusicStore(
    (s) => s.removeTrackFromPlaylist
  );
  const playTrack = useMusicStore((s) => s.playTrack);

  const [newName, setNewName] = useState("");
  const [editing, setEditing] = useState<Playlist | null>(null);
  const [renameText, setRenameText] = useState("");
  const [pickerPlaylistId, setPickerPlaylistId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const trackMap = useMemo(
    () => new Map(tracks.map((track) => [track.id, track])),
    [tracks]
  );

  const totalSongs = useMemo(
    () => playlists.reduce((sum, playlist) => sum + playlist.trackIds.length, 0),
    [playlists]
  );

  const selectedPlaylist = playlists.find(
    (playlist) => playlist.id === pickerPlaylistId
  );

  const availableTracks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return tracks.filter((track) => {
      const matchesSearch =
        !query ||
        track.title.toLowerCase().includes(query) ||
        track.artist.toLowerCase().includes(query);

      const alreadyAdded =
        selectedPlaylist?.trackIds.includes(track.id) ?? false;

      return matchesSearch && !alreadyAdded;
    });
  }, [tracks, searchQuery, selectedPlaylist]);

  const handleCreate = () => {
    const name = newName.trim();

    if (!name) return;

    const duplicate = playlists.some(
      (playlist) => playlist.name.toLowerCase() === name.toLowerCase()
    );

    if (duplicate) {
      Alert.alert("Playlist exists", "Choose a different playlist name.");
      return;
    }

    createPlaylist(name);
    setNewName("");
  };

  const handleRename = () => {
    if (!editing) return;

    const name = renameText.trim();

    if (!name) {
      Alert.alert("Invalid name", "Please enter a playlist name.");
      return;
    }

    const duplicate = playlists.some(
      (playlist) =>
        playlist.id !== editing.id &&
        playlist.name.toLowerCase() === name.toLowerCase()
    );

    if (duplicate) {
      Alert.alert("Playlist exists", "Choose a different playlist name.");
      return;
    }

    renamePlaylist(editing.id, name);
    setEditing(null);
  };

  const handleDelete = (playlist: Playlist) => {
    Alert.alert(
      "Delete playlist?",
      `Are you sure you want to delete "${playlist.name}"?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deletePlaylist(playlist.id),
        },
      ]
    );
  };

  const handleAddTrack = (trackId: string) => {
    if (!pickerPlaylistId || !selectedPlaylist) return;

    if (selectedPlaylist.trackIds.includes(trackId)) return;

    addTrackToPlaylist(pickerPlaylistId, trackId);
  };

  const closePicker = () => {
    setPickerPlaylistId(null);
    setSearchQuery("");
  };

  return (
    <GlassBackground>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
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
            <Text style={styles.eyebrow}>YOUR MUSIC LIBRARY</Text>
            <Text style={styles.title}>Playlists</Text>
            <Text style={styles.subtitle}>
              Your music. Your mood. Your collection.
            </Text>
          </View>

          <View style={styles.headerIcon}>
            <Ionicons
              name="albums"
              size={24}
              color={COLORS.accent}
            />
          </View>
        </View>

        {/* COLLECTION OVERVIEW */}
        <GlassCard style={styles.overviewCard}>
          <View style={styles.overviewTop}>
            <View style={styles.overviewIcon}>
              <Ionicons
                name="musical-notes"
                size={20}
                color={COLORS.accent}
              />
            </View>

            <View style={styles.statusPill}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>YOUR LIBRARY</Text>
            </View>
          </View>

          <View style={styles.statsRow}>
            <View>
              <Text style={styles.statNumber}>
                {playlists.length.toString().padStart(2, "0")}
              </Text>
              <Text style={styles.statLabel}>Playlists</Text>
            </View>

            <View style={styles.statDivider} />

            <View>
              <Text style={styles.statNumber}>
                {totalSongs.toString().padStart(2, "0")}
              </Text>
              <Text style={styles.statLabel}>Songs collected</Text>
            </View>
          </View>

          <View style={styles.overviewDivider} />

          <View style={styles.overviewBottom}>
            <Text style={styles.overviewHint}>
              Curate your soundtrack, one playlist at a time.
            </Text>
            <Ionicons
              name="headset-outline"
              size={19}
              color={COLORS.textSecondary}
            />
          </View>
        </GlassCard>

        {/* CREATE PLAYLIST */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Create something new</Text>
            <Text style={styles.sectionSubtitle}>
              Give your next collection a name.
            </Text>
          </View>
        </View>

        <GlassCard style={styles.createCard}>
          <View style={styles.createIcon}>
            <Ionicons
              name="add"
              size={23}
              color={COLORS.accent}
            />
          </View>

          <View style={styles.createContent}>
            <Text style={styles.createTitle}>New playlist</Text>
            <Text style={styles.createSubtitle}>
              Build a collection around your mood.
            </Text>
          </View>

          <View style={styles.createInputRow}>
            <TextInput
              value={newName}
              onChangeText={setNewName}
              placeholder="e.g. Late Night Vibes"
              placeholderTextColor={COLORS.textMuted}
              style={styles.input}
              returnKeyType="done"
              onSubmitEditing={handleCreate}
              maxLength={40}
            />

            <Pressable
              onPress={handleCreate}
              disabled={!newName.trim()}
              style={[
                styles.createBtn,
                {
                  backgroundColor: newName.trim()
                    ? COLORS.accent
                    : "rgba(255,255,255,0.08)",
                },
              ]}
            >
              <Ionicons
                name="arrow-forward"
                size={20}
                color="#ffffff"
              />
            </Pressable>
          </View>
        </GlassCard>

        {/* PLAYLIST COLLECTION */}
        <View style={[styles.sectionHeader, styles.playlistSection]}>
          <View>
            <Text style={styles.sectionTitle}>Your collections</Text>
            <Text style={styles.sectionSubtitle}>
              {playlists.length > 0
                ? `${playlists.length} playlists in your library`
                : "Your personal music collections"}
            </Text>
          </View>

          {playlists.length > 0 && (
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>
                {playlists.length}
              </Text>
            </View>
          )}
        </View>

        {/* EMPTY STATE */}
        {playlists.length === 0 ? (
          <GlassCard style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="albums-outline"
                size={34}
                color={COLORS.accent}
              />
            </View>

            <Text style={styles.emptyTitle}>
              Your story starts here
            </Text>

            <Text style={styles.emptyDescription}>
              Create your first playlist and bring
              together the songs that define your mood.
            </Text>

            <View style={styles.emptyHint}>
              <Ionicons
                name="sparkles"
                size={13}
                color={COLORS.accent}
              />
              <Text style={styles.emptyHintText}>
                Make every playlist personal.
              </Text>
            </View>
          </GlassCard>
        ) : (
          <View style={styles.playlistList}>
            {playlists.map((playlist, index) => {
              const playlistTracks = playlist.trackIds
                .map((id) => trackMap.get(id))
                .filter((track) => track !== undefined);

              return (
                <GlassCard
                  key={playlist.id}
                  style={styles.playlistCard}
                >
                  <View style={styles.playlistContent}>
                    {/* PLAYLIST HEADER */}
                    <View style={styles.plHeader}>
                      <View style={styles.playlistArtwork}>
                        <Ionicons
                          name={
                            index % 3 === 0
                              ? "musical-notes"
                              : index % 3 === 1
                              ? "headset"
                              : "disc"
                          }
                          size={25}
                          color={COLORS.accent}
                        />
                      </View>

                      <View style={styles.plInfo}>
                        <Text
                          style={styles.plTitle}
                          numberOfLines={1}
                        >
                          {playlist.name}
                        </Text>

                        <Text style={styles.plCount}>
                          {playlist.trackIds.length}{" "}
                          {playlist.trackIds.length === 1
                            ? "song"
                            : "songs"}
                        </Text>
                      </View>

                      <View style={styles.plActions}>
                        <Pressable
                          onPress={() => {
                            setPickerPlaylistId(playlist.id);
                            setSearchQuery("");
                          }}
                          style={styles.iconBtn}
                          hitSlop={8}
                        >
                          <Ionicons
                            name="add"
                            size={20}
                            color={COLORS.text}
                          />
                        </Pressable>

                        <Pressable
                          onPress={() => {
                            setEditing(playlist);
                            setRenameText(playlist.name);
                          }}
                          style={styles.iconBtn}
                          hitSlop={8}
                        >
                          <Ionicons
                            name="pencil-outline"
                            size={17}
                            color={COLORS.textSecondary}
                          />
                        </Pressable>

                        <Pressable
                          onPress={() => handleDelete(playlist)}
                          style={styles.iconBtn}
                          hitSlop={8}
                        >
                          <Ionicons
                            name="trash-outline"
                            size={17}
                            color={COLORS.accent}
                          />
                        </Pressable>
                      </View>
                    </View>

                    {/* PLAYLIST SONGS */}
                    {playlistTracks.length === 0 ? (
                      <Pressable
                        onPress={() => {
                          setPickerPlaylistId(playlist.id);
                          setSearchQuery("");
                        }}
                        style={styles.noSongs}
                      >
                        <Ionicons
                          name="add-circle-outline"
                          size={18}
                          color={COLORS.accent}
                        />

                        <Text style={styles.noSongsText}>
                          Add songs to this playlist
                        </Text>
                      </Pressable>
                    ) : (
                      <View style={styles.songList}>
                        {playlistTracks.map((track, songIndex) => (
                          <View
                            key={track.id}
                            style={styles.songRow}
                          >
                            <Pressable
                              onPress={() =>
                                playTrack(
                                  track.id,
                                  playlistTracks.map((t) => t.id)
                                )
                              }
                              style={styles.songPlay}
                            >
                              <View style={styles.songNumber}>
                                <Text style={styles.songNumberText}>
                                  {String(songIndex + 1).padStart(2, "0")}
                                </Text>
                              </View>

                              <View style={styles.songInfo}>
                                <Text
                                  style={styles.songTitle}
                                  numberOfLines={1}
                                >
                                  {track.title}
                                </Text>

                                <Text
                                  style={styles.songArtist}
                                  numberOfLines={1}
                                >
                                  {track.artist}
                                </Text>
                              </View>
                            </Pressable>

                            <Pressable
                              onPress={() =>
                                removeTrackFromPlaylist(
                                  playlist.id,
                                  track.id
                                )
                              }
                              style={styles.removeBtn}
                              hitSlop={10}
                            >
                              <Ionicons
                                name="close-circle-outline"
                                size={19}
                                color={COLORS.iconMuted}
                              />
                            </Pressable>
                          </View>
                        ))}
                      </View>
                    )}

                    {/* CARD FOOTER */}
                    <View style={styles.cardFooter}>
                      <Text style={styles.footerText}>
                        {playlistTracks.length > 0
                          ? "READY TO PLAY"
                          : "EMPTY COLLECTION"}
                      </Text>

                      <Ionicons
                        name="musical-note-outline"
                        size={14}
                        color={COLORS.textMuted}
                      />
                    </View>
                  </View>
                </GlassCard>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* RENAME PLAYLIST MODAL */}
      <Modal
        visible={!!editing}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setEditing(null)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setEditing(null)}
          />

          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={styles.modalWrapper}
          >
            <GlassCard
              intensity={90}
              variant="elevated"
              style={styles.modalCard}
            >
              <View style={styles.modalHeader}>
                <View style={styles.modalIcon}>
                  <Ionicons
                    name="pencil"
                    size={20}
                    color={COLORS.accent}
                  />
                </View>

                <Pressable
                  onPress={() => setEditing(null)}
                  style={styles.modalClose}
                >
                  <Ionicons
                    name="close"
                    size={21}
                    color={COLORS.textSecondary}
                  />
                </Pressable>
              </View>

              <Text style={styles.modalTitle}>
                Rename playlist
              </Text>

              <Text style={styles.modalSubtitle}>
                Give your collection a fresh identity.
              </Text>

              <TextInput
                value={renameText}
                onChangeText={setRenameText}
                placeholder="Playlist name"
                placeholderTextColor={COLORS.textMuted}
                style={styles.modalInput}
                autoFocus
                maxLength={40}
                returnKeyType="done"
                onSubmitEditing={handleRename}
              />

              <View style={styles.modalActions}>
                <Pressable
                  onPress={() => setEditing(null)}
                  style={styles.cancelBtn}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </Pressable>

                <Pressable
                  onPress={handleRename}
                  disabled={!renameText.trim()}
                  style={[
                    styles.saveBtn,
                    {
                      opacity: renameText.trim() ? 1 : 0.5,
                    },
                  ]}
                >
                  <Text style={styles.saveText}>Save changes</Text>
                </Pressable>
              </View>
            </GlassCard>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      {/* ADD SONGS MODAL */}
      <Modal
        visible={!!pickerPlaylistId}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={closePicker}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={closePicker}
          />

          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={styles.pickerWrapper}
          >
            <GlassCard
              intensity={95}
              variant="elevated"
              style={[
                styles.pickerCard,
                { maxHeight: "85%" },
              ]}
            >
              <View style={styles.pickerHandle} />

              <View style={styles.pickerHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalTitle}>Add songs</Text>

                  <Text style={styles.modalSubtitle}>
                    {selectedPlaylist?.name ?? "Your playlist"}
                  </Text>
                </View>

                <Pressable
                  onPress={closePicker}
                  style={styles.modalClose}
                >
                  <Ionicons
                    name="close"
                    size={21}
                    color={COLORS.textSecondary}
                  />
                </Pressable>
              </View>

              {/* SEARCH */}
              <View style={styles.searchContainer}>
                <Ionicons
                  name="search"
                  size={19}
                  color={COLORS.textSecondary}
                />

                <TextInput
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder="Search songs or artists..."
                  placeholderTextColor={COLORS.textMuted}
                  style={styles.searchInput}
                />

                {searchQuery.length > 0 && (
                  <Pressable onPress={() => setSearchQuery("")}>
                    <Ionicons
                      name="close-circle"
                      size={18}
                      color={COLORS.textSecondary}
                    />
                  </Pressable>
                )}
              </View>

              <Text style={styles.pickerSectionTitle}>
                AVAILABLE SONGS
              </Text>

              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                style={styles.pickerList}
              >
                {availableTracks.length === 0 ? (
                  <View style={styles.pickerEmpty}>
                    <Ionicons
                      name="musical-notes-outline"
                      size={30}
                      color={COLORS.textSecondary}
                    />

                    <Text style={styles.pickerEmptyTitle}>
                      {tracks.length === 0
                        ? "No music available"
                        : searchQuery
                        ? "No matching songs"
                        : "All songs added"}
                    </Text>

                    <Text style={styles.pickerEmptyText}>
                      {tracks.length === 0
                        ? "Your music library is currently empty."
                        : searchQuery
                        ? "Try searching for another song or artist."
                        : "This playlist already contains all your tracks."}
                    </Text>
                  </View>
                ) : (
                  availableTracks.map((track) => (
                    <Pressable
                      key={track.id}
                      onPress={() => handleAddTrack(track.id)}
                      style={styles.pickerRow}
                    >
                      <View style={styles.pickerSongIcon}>
                        <Ionicons
                          name="musical-note"
                          size={17}
                          color={COLORS.accent}
                        />
                      </View>

                      <View style={styles.pickerSongInfo}>
                        <Text
                          style={styles.songTitle}
                          numberOfLines={1}
                        >
                          {track.title}
                        </Text>

                        <Text
                          style={styles.songArtist}
                          numberOfLines={1}
                        >
                          {track.artist}
                        </Text>
                      </View>

                      <View style={styles.addSongIcon}>
                        <Ionicons
                          name="add"
                          size={19}
                          color={COLORS.accent}
                        />
                      </View>
                    </Pressable>
                  ))
                )}
              </ScrollView>

              <Pressable
                onPress={closePicker}
                style={styles.doneBtn}
              >
                <Text style={styles.doneText}>Done</Text>
              </Pressable>
            </GlassCard>
          </KeyboardAvoidingView>
        </View>
      </Modal>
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

  // OVERVIEW
  overviewCard: {
    padding: 20,
    borderRadius: 22,
    marginBottom: 32,
  },

  overviewTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  overviewIcon: {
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

  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 22,
    gap: 28,
  },

  statNumber: {
    color: COLORS.text,
    fontSize: 39,
    fontWeight: "800",
    letterSpacing: -1.5,
  },

  statLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },

  statDivider: {
    width: 1,
    height: 43,
    backgroundColor: "rgba(255,255,255,0.12)",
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
    flex: 1,
    marginRight: 10,
  },

  // SECTIONS
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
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

  playlistSection: {
    marginTop: 32,
    marginBottom: 17,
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

  // CREATE
  createCard: {
    padding: 17,
    borderRadius: 21,
  },

  createIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.07)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 13,
  },

  createContent: {
    marginBottom: 14,
  },

  createTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "800",
  },

  createSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 4,
  },

  createInputRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  input: {
    flex: 1,
    color: COLORS.text,
    fontSize: 13,
    paddingHorizontal: 14,
    paddingVertical: 13,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    borderRadius: 14,
  },

  createBtn: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 9,
  },

  // PLAYLIST CARDS
  playlistList: {
    gap: 15,
  },

  playlistCard: {
    borderRadius: 21,
    overflow: "hidden",
  },

  playlistContent: {
    padding: 16,
  },

  plHeader: {
    flexDirection: "row",
    alignItems: "center",
  },

  playlistArtwork: {
    width: 53,
    height: 53,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.07)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
  },

  plInfo: {
    flex: 1,
    marginLeft: 12,
    marginRight: 5,
  },

  plTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "800",
  },

  plCount: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 5,
  },

  plActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },

  iconBtn: {
    width: 32,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.045)",
  },

  // SONG LIST
  songList: {
    marginTop: 15,
  },

  songRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 11,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.07)",
  },

  songPlay: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },

  songNumber: {
    width: 31,
  },

  songNumberText: {
    color: COLORS.textMuted,
    fontSize: 10,
    fontWeight: "700",
  },

  songInfo: {
    flex: 1,
    paddingRight: 8,
  },

  songTitle: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "700",
  },

  songArtist: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 3,
  },

  removeBtn: {
    padding: 7,
  },

  noSongs: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginTop: 17,
    paddingVertical: 13,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.07)",
  },

  noSongsText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: "600",
  },

  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 7,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.07)",
  },

  footerText: {
    color: COLORS.textMuted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.2,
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

  // MODALS
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.72)",
    justifyContent: "center",
    padding: 22,
  },

  modalWrapper: {
    width: "100%",
  },

  modalCard: {
    padding: 22,
    borderRadius: 25,
  },

  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 17,
  },

  modalIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.07)",
    alignItems: "center",
    justifyContent: "center",
  },

  modalClose: {
    width: 35,
    height: 35,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.07)",
    alignItems: "center",
    justifyContent: "center",
  },

  modalTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.5,
  },

  modalSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 5,
  },

  modalInput: {
    color: COLORS.text,
    fontSize: 14,
    paddingHorizontal: 15,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    marginTop: 22,
  },

  modalActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 17,
  },

  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.07)",
  },

  cancelText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: "700",
  },

  saveBtn: {
    flex: 1.5,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    backgroundColor: COLORS.accent,
  },

  saveText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "800",
  },

  // SONG PICKER
  pickerWrapper: {
    flex: 1,
    justifyContent: "flex-end",
  },

  pickerCard: {
    padding: 19,
    borderRadius: 26,
    overflow: "hidden",
  },

  pickerHandle: {
    width: 38,
    height: 4,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.25)",
    alignSelf: "center",
    marginBottom: 20,
  },

  pickerHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
  },

  searchContainer: {
    height: 47,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
    gap: 10,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    borderRadius: 14,
    marginBottom: 20,
  },

  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 12,
    paddingVertical: 10,
  },

  pickerSectionTitle: {
    color: COLORS.textMuted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginBottom: 10,
  },

  pickerList: {
    flexGrow: 0,
  },

  pickerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.06)",
  },

  pickerSongIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.06)",
    alignItems: "center",
    justifyContent: "center",
  },

  pickerSongInfo: {
    flex: 1,
    marginLeft: 12,
    marginRight: 10,
  },

  addSongIcon: {
    width: 32,
    height: 32,
    borderRadius: 11,
    backgroundColor: "rgba(255,255,255,0.07)",
    alignItems: "center",
    justifyContent: "center",
  },

  pickerEmpty: {
    alignItems: "center",
    paddingVertical: 35,
  },

  pickerEmptyTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "700",
    marginTop: 12,
  },

  pickerEmptyText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 18,
  },

  doneBtn: {
    height: 48,
    borderRadius: 15,
    backgroundColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 17,
  },

  doneText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "800",
  },
});
