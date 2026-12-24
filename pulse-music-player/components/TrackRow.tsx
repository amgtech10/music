import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { GlassCard } from "@/components/GlassCard";
import { COLORS } from "@/constants/theme";
import { formatPlays } from "@/data/tracks";
import { Track } from "@/types/music";

interface TrackRowProps {
  track: Track;
  isActive?: boolean;
  onPress: () => void;
  onMenuPress: () => void;
}

export function TrackRow({ track, isActive, onPress, onMenuPress }: TrackRowProps) {
  return (
    <GlassCard variant="subtle" style={styles.card}>
      <Pressable onPress={onPress} style={styles.row}>
        <Image source={{ uri: track.artwork }} style={styles.thumb} />
        <View style={styles.meta}>
          <Text
            numberOfLines={1}
            style={[styles.title, isActive && { color: COLORS.text }]}
          >
            {track.title}
          </Text>
          <Text numberOfLines={1} style={styles.subtitle}>
            {track.artist} · {formatPlays(track.plays)}
          </Text>
        </View>
        {isActive && (
          <Ionicons
            name="stats-chart"
            size={16}
            color={COLORS.accent}
            style={{ marginRight: 8 }}
          />
        )}
        <Pressable
          onPress={onMenuPress}
          hitSlop={10}
          style={styles.menuBtn}
          accessibilityLabel={`More options for ${track.title}`}
        >
          <Ionicons name="ellipsis-horizontal" size={18} color={COLORS.icon} />
        </Pressable>
      </Pressable>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
  },
  thumb: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  meta: {
    flex: 1,
    marginLeft: 12,
  },
  title: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "600",
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  menuBtn: {
    padding: 6,
  },
});
