
import React, { useEffect } from "react";
import {
  Pressable,
  StyleSheet,
  View,
  LayoutChangeEvent,
} from "react-native";
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { COLORS } from "@/constants/theme";

interface WaveformProps {
  bars: number[];
  progress: number;
  height?: number;
  onSeek?: (ratio: number) => void;
  isPlaying?: boolean;
}

interface WaveBarProps {
  value: number;
  index: number;
  height: number;
  played: boolean;
  isPlaying: boolean;
}

function WaveBar({
  value,
  index,
  height,
  played,
  isPlaying,
}: WaveBarProps) {
  const pulse = useSharedValue(1);

  useEffect(() => {
    cancelAnimation(pulse);

    if (isPlaying) {
      pulse.value = withDelay(
        index * 18,
        withRepeat(
          withSequence(
            withTiming(0.48, { duration: 340 }),
            withTiming(1, { duration: 420 })
          ),
          -1,
          true
        )
      );
    } else {
      pulse.value = withTiming(1, { duration: 250 });
    }

    return () => cancelAnimation(pulse);
  }, [isPlaying, index, pulse]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scaleY: pulse.value }],
  }));

  const barHeight = Math.max(7, (value / 100) * (height - 5));

  return (
    <Animated.View
      style={[
        styles.bar,
        {
          height: barHeight,
          backgroundColor: played
            ? COLORS.accent
            : "rgba(190,194,200,0.26)",
        },
        animatedStyle,
      ]}
    />
  );
}

export function Waveform({
  bars,
  progress,
  height = 56,
  onSeek,
  isPlaying = false,
}: WaveformProps) {
  const [width, setWidth] = React.useState(0);

  const clamped = Math.max(0, Math.min(1, progress));

  const handleLayout = (event: LayoutChangeEvent) => {
    setWidth(event.nativeEvent.layout.width);
  };

  const handlePress = (event: {
    nativeEvent: { locationX: number };
  }) => {
    if (!onSeek || width <= 0) return;

    const ratio = Math.max(
      0,
      Math.min(1, event.nativeEvent.locationX / width)
    );

    onSeek(ratio);
  };

  return (
    <Pressable
      onLayout={handleLayout}
      onPress={handlePress}
      style={[styles.container, { height }]}
      accessibilityRole="adjustable"
      accessibilityLabel="Track playback progress"
    >
      {bars.map((value, index) => {
        const ratio = (index + 0.5) / bars.length;

        return (
          <WaveBar
            key={`${index}-${value}`}
            value={value}
            index={index}
            height={height}
            played={ratio <= clamped}
            isPlaying={isPlaying}
          />
        );
      })}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 3,
  },
  bar: {
    flex: 1,
    maxWidth: 5,
    minWidth: 2,
    borderRadius: 5,
  },
});
