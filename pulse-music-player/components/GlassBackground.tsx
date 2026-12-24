import React from "react";
import { StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Defs, RadialGradient, Rect, Stop } from "react-native-svg";
import { COLORS } from "@/constants/theme";

export function GlassBackground({ children }: { children: React.ReactNode }) {
  return (
    <View style={styles.root}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
          <Defs>
            <RadialGradient id="glowTopRight" cx="85%" cy="14%" r="58%">
              <Stop offset="0%" stopColor={COLORS.accent} stopOpacity="0.42" />
              <Stop offset="45%" stopColor={COLORS.accent} stopOpacity="0.14" />
              <Stop offset="100%" stopColor={COLORS.background} stopOpacity="0" />
            </RadialGradient>
            <RadialGradient id="glowMidLeft" cx="12%" cy="46%" r="55%">
              <Stop offset="0%" stopColor={COLORS.accent} stopOpacity="0.34" />
              <Stop offset="50%" stopColor={COLORS.accent} stopOpacity="0.10" />
              <Stop offset="100%" stopColor={COLORS.background} stopOpacity="0" />
            </RadialGradient>
            <RadialGradient id="glowBottom" cx="55%" cy="90%" r="52%">
              <Stop offset="0%" stopColor={COLORS.accent} stopOpacity="0.28" />
              <Stop offset="55%" stopColor={COLORS.accent} stopOpacity="0.08" />
              <Stop offset="100%" stopColor={COLORS.background} stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#glowTopRight)" />
          <Rect width="100%" height="100%" fill="url(#glowMidLeft)" />
          <Rect width="100%" height="100%" fill="url(#glowBottom)" />
        </Svg>
        <LinearGradient
          colors={[
            "rgba(29, 31, 35, 0.12)",
            "rgba(29, 31, 35, 0.35)",
            "rgba(29, 31, 35, 0.65)",
          ]}
          style={StyleSheet.absoluteFill}
        />
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
});
