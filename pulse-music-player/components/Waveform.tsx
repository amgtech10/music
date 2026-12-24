import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Svg, { Rect } from "react-native-svg";
import { COLORS } from "@/constants/theme";

interface WaveformProps {
  bars: number[];
  progress: number; // 0..1
  height?: number;
  onSeek?: (ratio: number) => void;
}

export function Waveform({
  bars,
  progress,
  height = 56,
  onSeek,
}: WaveformProps) {
  const clamped = Math.max(0, Math.min(1, progress));
  const barCount = bars.length;
  const barWidth = 5;
  const gap = 3;
  const totalWidth = barCount * (barWidth + gap);

  const handlePress = (e: { nativeEvent: { locationX: number } }) => {
    if (!onSeek) return;
    const ratio = Math.max(0, Math.min(1, e.nativeEvent.locationX / totalWidth));
    onSeek(ratio);
  };

  return (
    <Pressable onPress={handlePress} style={[styles.container, { height }]}>
      <Svg width="100%" height={height} viewBox={`0 0 ${totalWidth} ${height}`}>
        {bars.map((val, i) => {
          const barHeight = Math.max(8, (val / 100) * (height - 4));
          const y = (height - barHeight) / 2;
          const x = i * (barWidth + gap);
          const ratio = (i + 0.5) / barCount;
          const isPlayed = ratio <= clamped;

          return (
            <Rect
              key={i}
              x={x}
              y={y}
              width={barWidth}
              height={barHeight}
              rx={2.5}
              fill={isPlayed ? COLORS.accent : "rgba(190, 194, 200, 0.26)"}
            />
          );
        })}
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    justifyContent: "center",
  },
});
