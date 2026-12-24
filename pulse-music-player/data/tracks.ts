import { Track } from "@/types/music";

export const DEMO_TRACKS: Track[] = [
  {
    id: "trk-01",
    title: "Velvet Static",
    artist: "Kora Halen",
    album: "Midnight Transit",
    durationSec: 214,
    plays: 148200,
    artwork: "https://picsum.photos/seed/velvetstatic/600/600",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    isPopular: true,
    downloaded: true,
    waveform: [
      18, 32, 45, 28, 60, 74, 52, 38, 80, 92, 68, 44, 55, 86, 95, 70, 48, 30,
      62, 88, 76, 50, 42, 66, 90, 82, 58, 36, 48, 72, 84, 60, 40, 26, 54, 70,
      46, 34, 24, 18,
    ],
  },
  {
    id: "trk-02",
    title: "Amber Subways",
    artist: "Darius Vey",
    album: "Low Signal",
    durationSec: 198,
    plays: 112450,
    artwork: "https://picsum.photos/seed/ambersubways/600/600",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    isPopular: true,
    downloaded: false,
    waveform: [
      22, 40, 56, 48, 70, 62, 84, 90, 72, 54, 40, 64, 78, 86, 60, 42, 36, 58,
      74, 92, 80, 66, 48, 52, 76, 68, 44, 38, 60, 82, 70, 50, 34, 46, 62, 48,
      36, 28, 22, 16,
    ],
  },
  {
    id: "trk-03",
    title: "Glass Horizon",
    artist: "Nadia Osei",
    album: "After Hours",
    durationSec: 236,
    plays: 96310,
    artwork: "https://picsum.photos/seed/glasshorizon/600/600",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    isPopular: true,
    downloaded: true,
    waveform: [
      14, 28, 38, 52, 66, 58, 76, 88, 70, 62, 48, 54, 72, 94, 86, 64, 46, 38,
      58, 76, 82, 68, 52, 44, 66, 78, 64, 50, 42, 60, 74, 58, 44, 32, 40, 54,
      38, 26, 20, 14,
    ],
  },
  {
    id: "trk-04",
    title: "Redline Echo",
    artist: "Tarek Sol",
    album: "Night Shift",
    durationSec: 185,
    plays: 84120,
    artwork: "https://picsum.photos/seed/redlineecho/600/600",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    isPopular: false,
    downloaded: false,
    waveform: [
      24, 36, 50, 68, 82, 74, 60, 48, 70, 90, 84, 66, 52, 44, 62, 78, 92, 76,
      58, 46, 54, 72, 86, 74, 56, 40, 50, 68, 76, 60, 48, 36, 42, 58, 46, 34,
      28, 22, 18, 12,
    ],
  },
  {
    id: "trk-05",
    title: "Hollow Neon",
    artist: "Mina Park",
    album: "Chrome Letters",
    durationSec: 205,
    plays: 71980,
    artwork: "https://picsum.photos/seed/hollowneon/600/600",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    isPopular: false,
    downloaded: true,
    waveform: [
      16, 30, 44, 56, 48, 64, 78, 86, 72, 58, 46, 52, 68, 84, 90, 74, 56, 44,
      60, 76, 68, 54, 42, 50, 66, 80, 72, 58, 46, 38, 52, 64, 48, 36, 44, 34,
      26, 20, 16, 12,
    ],
  },
];

export function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

export function formatPlays(plays: number): string {
  if (plays >= 1_000_000) return `${(plays / 1_000_000).toFixed(1)}M plays`;
  if (plays >= 1_000) return `${(plays / 1_000).toFixed(1)}K plays`;
  return `${plays} plays`;
}
