import "../global.css";
import React, { useEffect, useRef } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { COLORS } from "@/constants/theme";
import { useMusicStore } from "@/store/useMusicStore";

function AudioEngine() {
  const track = useMusicStore((state) =>
    state.tracks.find((item) => item.id === state.currentTrackId) ?? null,
  );
  const isPlaying = useMusicStore((state) => state.isPlaying);
  const playbackSource = useMusicStore((state) => state.playbackSource);
  const setProgress = useMusicStore((state) => state.setProgress);
  const skipNext = useMusicStore((state) => state.skipNext);
  const player = useAudioPlayer(track?.audioUrl);
  const status = useAudioPlayerStatus(player);
  const lastLoadedId = useRef<string | null>(null);

  useEffect(() => {
    if (playbackSource !== "local" || !track) return;

    if (lastLoadedId.current !== track.id) {
      lastLoadedId.current = track.id;

      try {
        player.replace(track.audioUrl);

        if (isPlaying) {
          player.play();
        }
      } catch {
        // Handle restricted audio environments.
      }
    }
  }, [track?.id, track?.audioUrl, playbackSource, player]);

  useEffect(() => {
    if (playbackSource !== "local") {
      try {
        player.pause();
      } catch {}

      return;
    }

    try {
      if (isPlaying) {
        player.play();
      } else {
        player.pause();
      }
    } catch {}
  }, [isPlaying, playbackSource, player]);

  useEffect(() => {
    if (playbackSource !== "local" || !status) return;

    const pos = status.currentTime ?? 0;
    const dur = status.duration ?? track?.durationSec ?? 0;

    setProgress(pos, dur);

    if (status.didJustFinish) {
      skipNext();
    }
  }, [
    playbackSource,
    status?.currentTime,
    status?.duration,
    status?.didJustFinish,
  ]);

  return null;
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <AudioEngine />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: COLORS.background },
            animation: "fade",
          }}
        >
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="now-playing"
            options={{
              presentation: "modal",
              animation: "slide_from_bottom",
            }}
          />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}