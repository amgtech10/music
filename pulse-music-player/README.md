# Nocturne — Dark Glassmorphism Music Player

Built with Expo, Expo Router, TypeScript, NativeWind, `expo-blur`, `expo-linear-gradient`, `expo-audio`, `react-native-svg`, Zustand, and AsyncStorage.

## Quick Start
```bash
npm install
npx expo start --tunnel   # iPhone 11 Expo Go (Codespaces)
npx expo start --web      # Safari preview
```

## Background Audio Note
Background playback on iOS requires a **Development Build** (`npx expo run:ios` or `eas build --profile development`), as Expo Go does not enable custom `UIBackgroundModes: ["audio"]` lock-screen entitlements.
