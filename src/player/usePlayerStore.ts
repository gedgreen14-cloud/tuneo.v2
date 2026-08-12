import { create } from 'zustand';
import TrackPlayer, {
  Event,
  RepeatMode,
  State,
  usePlaybackState,
  useProgress,
} from 'react-native-track-player';
import type { Song } from '../media/types';

/**
 * Source unique de vérité pour l'état de lecture. Équivalent de
 * PlayerController.kt. Aucun écran ne doit parler à react-native-track-player
 * directement — tout passe par les fonctions exportées ici, pour éviter
 * d'avoir la logique de lecture éparpillée dans 10 écrans différents.
 */

type PlayerStore = {
  queue: Song[];
  currentIndex: number;
  isShuffled: boolean;
  repeatMode: RepeatMode;
  setQueue: (queue: Song[], startIndex: number) => void;
  setShuffled: (value: boolean) => void;
  setRepeatMode: (mode: RepeatMode) => void;
  currentSong: () => Song | null;
};

export const usePlayerStore = create<PlayerStore>((set, get) => ({
  queue: [],
  currentIndex: -1,
  isShuffled: false,
  repeatMode: RepeatMode.Off,

  setQueue: (queue, startIndex) => set({ queue, currentIndex: startIndex }),
  setShuffled: (value) => set({ isShuffled: value }),
  setRepeatMode: (mode) => set({ repeatMode: mode }),

  currentSong: () => {
    const { queue, currentIndex } = get();
    return queue[currentIndex] ?? null;
  },
}));

/** Convertit une Song de l'app en Track compris par react-native-track-player. */
function toTrack(song: Song) {
  return {
    id: song.id,
    url: song.uri,
    title: song.title,
    artist: song.artist,
    album: song.album,
    artwork: song.albumArtUri ?? undefined,
    duration: song.durationMs / 1000,
  };
}

/** Lance la lecture d'une liste de chansons à partir d'un index donné. */
export async function playQueue(songs: Song[], startIndex: number): Promise<void> {
  await TrackPlayer.reset();
  await TrackPlayer.add(songs.map(toTrack));
  await TrackPlayer.skip(startIndex);
  await TrackPlayer.play();
  usePlayerStore.getState().setQueue(songs, startIndex);
}

export async function togglePlayPause(): Promise<void> {
  const state = await TrackPlayer.getPlaybackState();
  if (state.state === State.Playing) {
    await TrackPlayer.pause();
  } else {
    await TrackPlayer.play();
  }
}

export async function skipToNext(): Promise<void> {
  await TrackPlayer.skipToNext();
  syncIndexFromNative();
}

export async function skipToPrevious(): Promise<void> {
  await TrackPlayer.skipToPrevious();
  syncIndexFromNative();
}

export async function seekTo(seconds: number): Promise<void> {
  await TrackPlayer.seekTo(seconds);
}

export async function setRepeat(mode: RepeatMode): Promise<void> {
  await TrackPlayer.setRepeatMode(mode);
  usePlayerStore.getState().setRepeatMode(mode);
}

/** Garde currentIndex du store aligné sur l'index réel côté natif après un skip. */
async function syncIndexFromNative(): Promise<void> {
  const nativeIndex = await TrackPlayer.getActiveTrackIndex();
  if (nativeIndex != null) {
    usePlayerStore.setState({ currentIndex: nativeIndex });
  }
}

// Hooks prêts à l'emploi pour les écrans (progression, état lecture/pause).
export { usePlaybackState, useProgress, State, RepeatMode, Event };
