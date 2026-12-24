export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationSec: number;
  plays: number;
  artwork: string;
  audioUrl: string;
  waveform: number[];
  isPopular?: boolean;
  downloaded?: boolean;
}

export interface Playlist {
  id: string;
  name: string;
  trackIds: string[];
  createdAt: number;
}

export type RepeatMode = "off" | "all" | "one";
export type DiscoverTab = "Overview" | "Songs" | "Albums" | "Artists";
