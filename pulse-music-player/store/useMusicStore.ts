
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { DEMO_TRACKS } from "@/data/tracks";
import {
  Playlist,
  RepeatMode,
  Track,
  PlaybackSource,
  YouTubeTrack,
} from "@/types/music";

interface MusicState {
  tracks: Track[];
  queue: string[];

  currentTrackId: string;
  isPlaying: boolean;
  positionSec: number;
  durationSec: number;

  playbackSource: PlaybackSource;
  youtubeTrack: YouTubeTrack | null;

  shuffle: boolean;
  repeatMode: RepeatMode;

  favorites: string[];
  downloads: string[];
  playlists: Playlist[];

  searchQuery: string;
  highBlurGlass: boolean;
  hydrated: boolean;

  setHydrated: (v: boolean) => void;
  setSearchQuery: (q: string) => void;
  toggleHighBlurGlass: () => void;

  playTrack: (trackId: string, customQueue?: string[]) => void;
  playYouTubeTrack: (track: YouTubeTrack) => void;

  setPlaybackSource: (source: PlaybackSource) => void;
  togglePlayPause: () => void;
  setPlaying: (playing: boolean) => void;

  seekTo: (sec: number) => void;
  setProgress: (pos: number, dur?: number) => void;

  skipNext: () => void;
  skipPrev: () => void;

  toggleShuffle: () => void;
  cycleRepeat: () => void;

  toggleFavorite: (trackId: string) => void;
  toggleDownload: (trackId: string) => void;

  createPlaylist: (name: string) => void;
  renamePlaylist: (id: string, name: string) => void;
  deletePlaylist: (id: string) => void;

  addTrackToPlaylist: (playlistId: string, trackId: string) => void;
  removeTrackFromPlaylist: (playlistId: string, trackId: string) => void;

  reorderQueue: (newQueue: string[]) => void;
}

const initialIds = DEMO_TRACKS.map((t) => t.id);

export const useMusicStore = create<MusicState>()(
  persist(
    (set, get) => ({
      tracks: DEMO_TRACKS,
      queue: initialIds,

      currentTrackId: DEMO_TRACKS[0].id,
      isPlaying: false,
      positionSec: 0,
      durationSec: DEMO_TRACKS[0].durationSec,

      playbackSource: "local",
      youtubeTrack: null,

      shuffle: false,
      repeatMode: "off",

      favorites: ["trk-01", "trk-03"],

      downloads: DEMO_TRACKS
        .filter((t) => t.downloaded)
        .map((t) => t.id),

      playlists: [
        {
          id: "pl-1",
          name: "Late Drive",
          trackIds: ["trk-01", "trk-02", "trk-04"],
          createdAt: Date.now() - 86400000,
        },
      ],

      searchQuery: "",
      highBlurGlass: true,
      hydrated: false,

      setHydrated: (hydrated) => set({ hydrated }),

      setSearchQuery: (searchQuery) => set({ searchQuery }),

      toggleHighBlurGlass: () =>
        set((s) => ({
          highBlurGlass: !s.highBlurGlass,
        })),

      // LOCAL PLAYBACK
      playTrack: (trackId, customQueue) => {
        const state = get();

        const track = state.tracks.find(
          (t) => t.id === trackId
        );

        if (!track) return;

        set({
          currentTrackId: trackId,

          queue:
            customQueue && customQueue.length > 0
              ? customQueue
              : state.queue,

          playbackSource: "local",
          youtubeTrack: null,

          isPlaying: true,
          positionSec: 0,
          durationSec: track.durationSec,
        });
      },

      // YOUTUBE PLAYBACK
      playYouTubeTrack: (track) => {
        set({
          playbackSource: "youtube",
          youtubeTrack: track,

          isPlaying: true,
          positionSec: 0,
          durationSec: 0,
        });
      },

      setPlaybackSource: (playbackSource) =>
        set({ playbackSource }),

      togglePlayPause: () =>
        set((s) => ({
          isPlaying: !s.isPlaying,
        })),

      setPlaying: (isPlaying) =>
        set({ isPlaying }),

      seekTo: (sec) =>
        set((s) => ({
          positionSec: Math.max(
            0,
            Math.min(sec, s.durationSec || 1)
          ),
        })),

      setProgress: (positionSec, durationSec) =>
        set((s) => ({
          positionSec,
          durationSec:
            durationSec && durationSec > 0
              ? durationSec
              : s.durationSec,
        })),

      // QUEUE
      skipNext: () => {
        const {
          queue,
          currentTrackId,
          shuffle,
          repeatMode,
          tracks,
        } = get();

        if (queue.length === 0) return;

        if (repeatMode === "one") {
          set({
            positionSec: 0,
            isPlaying: true,
          });
          return;
        }

        const idx = queue.indexOf(currentTrackId);

        let nextIdx = idx + 1;

        if (shuffle) {
          nextIdx = Math.floor(
            Math.random() * queue.length
          );
        } else if (nextIdx >= queue.length) {
          if (repeatMode === "all") {
            nextIdx = 0;
          } else {
            set({
              isPlaying: false,
              positionSec: 0,
            });
            return;
          }
        }

        const nextId = queue[nextIdx];

        const nextTrack = tracks.find(
          (t) => t.id === nextId
        );

        if (!nextTrack) return;

        set({
          currentTrackId: nextId,

          playbackSource: "local",
          youtubeTrack: null,

          positionSec: 0,
          durationSec: nextTrack.durationSec,
          isPlaying: true,
        });
      },

      skipPrev: () => {
        const {
          queue,
          currentTrackId,
          positionSec,
          tracks,
        } = get();

        if (queue.length === 0) return;

        if (positionSec > 3) {
          set({ positionSec: 0 });
          return;
        }

        const idx = queue.indexOf(currentTrackId);

        const prevIdx =
          idx <= 0 ? queue.length - 1 : idx - 1;

        const prevId = queue[prevIdx];

        const prevTrack = tracks.find(
          (t) => t.id === prevId
        );

        if (!prevTrack) return;

        set({
          currentTrackId: prevId,

          playbackSource: "local",
          youtubeTrack: null,

          positionSec: 0,
          durationSec: prevTrack.durationSec,
          isPlaying: true,
        });
      },

      // PLAYBACK SETTINGS
      toggleShuffle: () =>
        set((s) => ({
          shuffle: !s.shuffle,
        })),

      cycleRepeat: () =>
        set((s) => ({
          repeatMode:
            s.repeatMode === "off"
              ? "all"
              : s.repeatMode === "all"
              ? "one"
              : "off",
        })),

      // FAVORITES
      toggleFavorite: (trackId) =>
        set((s) => ({
          favorites: s.favorites.includes(trackId)
            ? s.favorites.filter(
                (id) => id !== trackId
              )
            : [...s.favorites, trackId],
        })),

      // DOWNLOADS
      toggleDownload: (trackId) =>
        set((s) => ({
          downloads: s.downloads.includes(trackId)
            ? s.downloads.filter(
                (id) => id !== trackId
              )
            : [...s.downloads, trackId],
        })),

      // PLAYLISTS
      createPlaylist: (name) => {
        const trimmed = name.trim();

        if (!trimmed) return;

        const newPlaylist: Playlist = {
          id: `pl-${Date.now()}`,
          name: trimmed,
          trackIds: [],
          createdAt: Date.now(),
        };

        set((s) => ({
          playlists: [
            newPlaylist,
            ...s.playlists,
          ],
        }));
      },

      renamePlaylist: (id, name) => {
        const trimmed = name.trim();

        if (!trimmed) return;

        set((s) => ({
          playlists: s.playlists.map((p) =>
            p.id === id
              ? { ...p, name: trimmed }
              : p
          ),
        }));
      },

      deletePlaylist: (id) =>
        set((s) => ({
          playlists: s.playlists.filter(
            (p) => p.id !== id
          ),
        })),

      addTrackToPlaylist: (playlistId, trackId) =>
        set((s) => ({
          playlists: s.playlists.map((p) =>
            p.id === playlistId &&
            !p.trackIds.includes(trackId)
              ? {
                  ...p,
                  trackIds: [
                    ...p.trackIds,
                    trackId,
                  ],
                }
              : p
          ),
        })),

      removeTrackFromPlaylist: (
        playlistId,
        trackId
      ) =>
        set((s) => ({
          playlists: s.playlists.map((p) =>
            p.id === playlistId
              ? {
                  ...p,
                  trackIds: p.trackIds.filter(
                    (id) => id !== trackId
                  ),
                }
              : p
          ),
        })),

      reorderQueue: (queue) =>
        set({ queue }),
    }),

    {
      name: "nocturne-music-storage",

      storage: createJSONStorage(
        () => AsyncStorage
      ),

      partialize: (state) => ({
        favorites: state.favorites,
        downloads: state.downloads,
        playlists: state.playlists,
        shuffle: state.shuffle,
        repeatMode: state.repeatMode,
        highBlurGlass: state.highBlurGlass,
        currentTrackId: state.currentTrackId,
        queue: state.queue,
      }),

      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    }
  )
);
