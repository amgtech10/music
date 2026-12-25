import React from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { COLORS, GLASS } from "@/constants/theme";

interface YouTubeEmbedPlayerProps {
  videoId: string | null;
}

export function YouTubeEmbedPlayer({ videoId }: YouTubeEmbedPlayerProps) {
  if (!videoId) {
    return React.createElement(
      View,
      { style: styles.placeholder },
      React.createElement(Text, { style: styles.placeholderText }, "Select a YouTube track to embed")
    );
  }

  if (Platform.OS === "web") {
    return React.createElement(
      View,
      { style: styles.frame },
      React.createElement("iframe", {
        src: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`,
        title: "YouTube player",
        allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
        allowFullScreen: true,
        style: { width: "100%", height: "100%", border: 0 },
      })
    );
  }

  // Native fallback: plug in react-native-webview or react-native-youtube-iframe here
  return React.createElement(
    View,
    { style: styles.placeholder },
    React.createElement(
      Text,
      { style: styles.placeholderText },
      `Native YouTube WebView player goes here (videoId: ${videoId})`
    )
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