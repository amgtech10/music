import React, { useState } from "react";
import {
  Modal,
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
  const removeTrackFromPlaylist = useMusicStore((s) => s.removeTrackFromPlaylist);
  const playTrack = useMusicStore((s) => s.playTrack);

  const [newName, setNewName] = useState("");
  const [editing, setEditing] = useState<Playlist | null>(null);
  const [renameText, setRenameText] = useState("");
  const [pickerPlaylistId, setPickerPlaylistId] = useState<string | null>(null);

  const handleCreate = () => {
    if (!newName.trim()) return;
    createPlaylist(newName);
    setNewName("");
  };

  return (
    <GlassBackground>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 14,
          paddingBottom: 170,
          paddingHorizontal: SPACING.screenX,
        }}
      >
        <Text style={styles.title}>Playlists</Text>
        <Text style={styles.subtitle}>Create, rename, organize, and play</Text>

        <GlassCard style={{ marginBottom: 20 }}>
          <View style={styles.createRow}>
            <TextInput
              value={newName}
              onChangeText={setNewName}
              placeholder="New playlist name..."
              placeholderTextColor={COLORS.textMuted}
              style={styles.input}
            />
            <Pressable
              onPress={handleCreate}
              style={[styles.createBtn, { backgroundColor: COLORS.accent }]}
            >
              <Ionicons name="add" size={22} color="#ffffff" />
            </Pressable>
          </View>
        </GlassCard>

        {playlists.length === 0 ? (
          <GlassCard style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No playlists yet</Text>
            <Text style={styles.emptySub}>Create one above to start curating.</Text>
          </GlassCard>
        ) : (
          playlists.map((pl) => (
            <GlassCard key={pl.id} style={{ marginBottom: 16 }}>
              <View style={{ padding: 16 }}>
                <View style={styles.plHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.plTitle}>{pl.name}</Text>
                    <Text style={styles.plCount}>
                      {pl.trackIds.length} {pl.trackIds.length === 1 ? "song" : "songs"}
                    </Text>
                  </View>
                  <View style={styles.plActions}>
                    <Pressable
                      onPress={() => setPickerPlaylistId(pl.id)}
                      style={styles.iconBtn}
                    >
                      <Ionicons name="add-circle-outline" size={20} color={COLORS.icon} />
                    </Pressable>
                    <Pressable
                      onPress={() => {
                        setEditing(pl);
                        setRenameText(pl.name);
                      }}
                      style={styles.iconBtn}
                    >
                      <Ionicons name="pencil-outline" size={18} color={COLORS.icon} />
                    </Pressable>
                    <Pressable
                      onPress={() => deletePlaylist(pl.id)}
                      style={styles.iconBtn}
                    >
                      <Ionicons name="trash-outline" size={18} color={COLORS.accent} />
                    </Pressable>
                  </View>
                </View>

                {pl.trackIds.map((tid) => {
                  const t = tracks.find((tr) => tr.id === tid);
                  if (!t) return null;
                  return (
                    <View key={tid} style={styles.songRow}>
                      <Pressable
                        onPress={() => playTrack(t.id, pl.trackIds)}
                        style={{ flex: 1 }}
                      >
                        <Text style={styles.songTitle}>{t.title}</Text>
                        <Text style={styles.songArtist}>{t.artist}</Text>
                      </Pressable>
                      <Pressable onPress={() => removeTrackFromPlaylist(pl.id, tid)}>
                        <Ionicons
                          name="remove-circle-outline"
                          size={18}
                          color={COLORS.iconMuted}
                        />
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            </GlassCard>
          ))
        )}
      </ScrollView>

      {/* Rename Modal */}
      <Modal
        visible={!!editing}
        transparent
        animationType="fade"
        onRequestClose={() => setEditing(null)}
      >
        <Pressable style={styles.backdrop} onPress={() => setEditing(null)}>
          <GlassCard intensity={90} variant="elevated" style={styles.sheet}>
            <Text style={styles.sheetTitle}>Rename Playlist</Text>
            <TextInput
              value={renameText}
              onChangeText={setRenameText}
              style={[styles.input, { marginVertical: 14 }]}
              placeholderTextColor={COLORS.textMuted}
            />
            <Pressable
              onPress={() => {
                if (editing) renamePlaylist(editing.id, renameText);
                setEditing(null);
              }}
              style={[styles.saveBtn, { backgroundColor: COLORS.accent }]}
            >
              <Text style={styles.saveText}>Save</Text>
            </Pressable>
          </GlassCard>
        </Pressable>
      </Modal>

      {/* Add Songs Modal */}
      <Modal
        visible={!!pickerPlaylistId}
        transparent
        animationType="fade"
        onRequestClose={() => setPickerPlaylistId(null)}
      >
        <Pressable style={styles.backdrop} onPress={() => setPickerPlaylistId(null)}>
          <GlassCard intensity={90} variant="elevated" style={styles.sheet}>
            <Text style={styles.sheetTitle}>Add Songs</Text>
            {tracks.map((t) => (
              <Pressable
                key={t.id}
                onPress={() => {
                  if (pickerPlaylistId) addTrackToPlaylist(pickerPlaylistId, t.id);
                }}
                style={styles.pickerRow}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.songTitle}>{t.title}</Text>
                  <Text style={styles.songArtist}>{t.artist}</Text>
                </View>
                <Ionicons name="add" size={20} color={COLORS.accent} />
              </Pressable>
            ))}
          </GlassCard>
        </Pressable>
      </Modal>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  title: { color: COLORS.text, fontSize: 30, fontWeight: "700" },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 4,
    marginBottom: 20,
  },
  createRow: { flexDirection: "row", alignItems: "center", padding: 8 },
  input: {
    flex: 1,
    color: COLORS.text,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 14,
  },
  createBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  plHeader: { flexDirection: "row", alignItems: "center" },
  plTitle: { color: COLORS.text, fontSize: 17, fontWeight: "700" },
  plCount: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  plActions: { flexDirection: "row", gap: 6 },
  iconBtn: { padding: 6 },
  songRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.08)",
    marginTop: 8,
  },
  songTitle: { color: COLORS.text, fontSize: 14, fontWeight: "600" },
  songArtist: { color: COLORS.textSecondary, fontSize: 12 },
  emptyCard: { padding: 24, alignItems: "center" },
  emptyTitle: { color: COLORS.text, fontSize: 16, fontWeight: "700" },
  emptySub: { color: COLORS.textSecondary, fontSize: 13, marginTop: 6 },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "center",
    padding: 24,
  },
  sheet: { padding: 20 },
  sheetTitle: { color: COLORS.text, fontSize: 18, fontWeight: "700" },
  saveBtn: {
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: "center",
  },
  saveText: { color: "#ffffff", fontWeight: "700" },
  pickerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },
});
