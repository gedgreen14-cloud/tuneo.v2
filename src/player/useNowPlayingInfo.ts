import { useEffect, useState } from 'react';
import { usePlayerStore, usePlaybackState, useProgress, State, togglePlayPause, playQueue } from '../player/usePlayerStore';
import { getHistory, getLikedSongIds, toggleLiked as toggleLikedStorage } from '../storage/playlistStorage';
import type { Song } from '../media/types';

/**
 * Détermine le morceau à afficher dans CompactNowPlayingBar : celui en
 * cours de lecture si le player tourne déjà, sinon le plus récent de
 * l'historique local (persiste après redémarrage de l'app).
 *
 * Centralise cette logique pour éviter de la dupliquer dans chaque écran
 * qui affiche la barre "en cours de lecture" (LibraryScreen, AlbumScreen,
 * ArtistScreen, FolderScreen...).
 */
export function useNowPlayingInfo(songs: Song[]) {
  const currentSong = usePlayerStore((state) => state.currentSong());
  const queue = usePlayerStore((state) => state.queue);
  const isShuffled = usePlayerStore((state) => state.isShuffled);
  const repeatMode = usePlayerStore((state) => state.repeatMode);
  const playbackState = usePlaybackState();
  const progress = useProgress();

  const [displayedSong, setDisplayedSong] = useState<Song | null>(null);
  const [isLiked, setIsLiked] = useState(false);

  // Si rien n'est en cours dans le player, retombe sur le dernier morceau
  // de l'historique local.
  useEffect(() => {
    if (currentSong) {
      setDisplayedSong(currentSong);
      return;
    }
    if (songs.length === 0) return;

    getHistory().then((history) => {
      const lastEntry = history.reduce<{ songId: string; lastPlayedAtMs: number } | null>((latest, entry) => {
        if (!latest || entry.lastPlayedAtMs > latest.lastPlayedAtMs) return entry;
        return latest;
      }, null);
      const found = songs.find((s) => s.id === lastEntry?.songId) ?? null;
      setDisplayedSong(found);
    });
  }, [currentSong, songs]);

  useEffect(() => {
    if (!displayedSong) {
      setIsLiked(false);
      return;
    }
    getLikedSongIds().then((liked) => setIsLiked(liked.has(displayedSong.id)));
  }, [displayedSong]);

  async function onTogglePlay() {
    if (!displayedSong) return;

    if (!currentSong) {
      // Rien en cours dans le player : relance depuis la bibliothèque.
      const index = songs.findIndex((s) => s.id === displayedSong.id);
      if (index >= 0) await playQueue(songs, index);
    } else {
      await togglePlayPause();
    }
  }

  async function onLikeToggle() {
    if (!displayedSong) return;
    await toggleLikedStorage(displayedSong.id);
    setIsLiked((prev) => !prev);
  }

  return {
    displayedSong,
    isPlaying: playbackState.state === State.Playing && currentSong?.id === displayedSong?.id,
    isLiked,
    positionMs: progress.position * 1000,
    isShuffled,
    repeatMode,
    queue,
    onTogglePlay,
    onLikeToggle,
  };
}
