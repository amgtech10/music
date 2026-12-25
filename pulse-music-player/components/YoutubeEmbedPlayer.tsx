
import React, { useRef } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import YoutubePlayer, {
  YoutubeIframeRef,
} from "react-native-youtube-iframe";
import { COLORS, GLASS } from "@/constants/theme";

interface YouTubeEmbedPlayerProps {
  videoId: string | null;
  playing?: boolean;
  onStateChange?: (state: string) => void;
  onReady?: () => void;
}

export function YouTubeEmbedPlayer({
  videoId,
  playing = false,
  onStateChange,
  onReady,
}: YouTubeEmbedPlayerProps) {
  const playerRef = useRef<YoutubeIframeRef>(null);

  if (!videoId) {
    return (
      <View style={styles.placeholder}>
        <Text style={styles.placeholderText}>
          Select a YouTube track to play
        </Text>
      </View>
    );
  }

  if (Platform.OS === "web") {
    return (
      <View style={styles.frame}>
        {React.createElement("iframe", {
          key: videoId,
          src: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&playsinline=1`,
          title: "YouTube player",
          allow:
            "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
          allowFullScreen: true,
          style: {
            width: "100%",
            height: "100%",
            border: 0,
          },
        })}
      </View>
    );
  }

  return (
    <View style={styles.frame}>
      <YoutubePlayer
        ref={playerRef}
        height={220}
        width="100%"
        videoId={videoId}
        play={playing}
        onChangeState={onStateChange}
        onReady={onReady}
        initialPlayerParams={{
          controls: true,
          modestbranding: true,
          rel: false,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: "100%",
    aspectRatio: 16 / 9,
    borderRadius: GLASS.borderRadius,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    backgroundColor: "#000",
  },
  placeholder: {
    width: "100%",
    aspectRatio: 16 / 9,
    borderRadius: GLASS.borderRadius,
    backgroundColor: COLORS.glassFill,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  placeholderText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    textAlign: "center",
  },
});
