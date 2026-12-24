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
  const tracks = useMusicStore((s) => s.tracks);
  const currentTrackId = useMusicStore((s) => s.currentTrackId);
  const isPlaying = useMusicStore((s) => s.isPlaying);
  const setProgress = useMusicStore((s) => s.setProgress);
  const skipNext = useMusicStore((s) => s.skipNext);

  const track = tracks.find((t) => t.id === currentTrackId) ?? tracks[0];
  const player = useAudioPlayer(track?.audioUrl ?? "");
  const status = useAudioPlayerStatus(player);
  const lastLoadedId = useRef<string | null>(null);

  useEffect(() => {
    if (!track) return;
    if (lastLoadedId.current !== track.id) {
      lastLoadedId.current = track.id;
      try {
        player.replace(track.audioUrl);
        if (isPlaying) player.play();
      } catch {
        // Fallback for web/sandboxed audio errors
      }
    }
  }, [track?.id, player]);

  useEffect(() => {
    try {
      if (isPlaying) {
        player.play();
      } else {
        player.pause();
      }
    } catch {
      // Ignore audio errors in restricted environments
    }
  }, [isPlaying, player]);

  useEffect(() => {
    if (!status) return;
    const pos = status.currentTime ?? 0;
    const dur = status.duration ?? track?.durationSec ?? 0;
    setProgress(pos, dur);
    if (status.didJustFinish) {
      skipNext();
    }
  }, [status?.currentTime, status?.duration, status?.didJustFinish]);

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
