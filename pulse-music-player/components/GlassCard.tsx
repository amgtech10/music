import React from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import { BlurView } from "expo-blur";
import { COLORS, GLASS } from "@/constants/theme";
import { useMusicStore } from "@/store/useMusicStore";

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  intensity?: number;
  variant?: "subtle" | "default" | "elevated";
}

export function GlassCard({
  children,
  style,
  contentStyle,
  intensity,
  variant = "default",
}: GlassCardProps) {
  const highBlur = useMusicStore((s) => s.highBlurGlass);
  const resolvedIntensity =
    intensity ?? (highBlur ? GLASS.blurIntensityStrong : GLASS.blurIntensity);

  const fillColor =
    variant === "subtle"
      ? COLORS.glassFillSubtle
      : variant === "elevated"
        ? COLORS.glassFillElevated
        : COLORS.glassFill;

  return (
    <View style={[styles.shadowWrapper, style]}>
      <BlurView
        intensity={resolvedIntensity}
        tint="dark"
        style={[styles.surface, { backgroundColor: fillColor }, contentStyle]}
      >
        {children}
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  shadowWrapper: {
    borderRadius: GLASS.borderRadius,
    ...GLASS.shadow,
  },
  surface: {
    borderRadius: GLASS.borderRadius,
    borderWidth: GLASS.borderWidth,
    borderColor: COLORS.glassBorder,
    overflow: "hidden",
  },
});
