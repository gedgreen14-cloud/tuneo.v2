import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Playlist, PlaybackHistoryEntry } from './playlistTypes';

/**
 * Persistance locale simple (AsyncStorage + JSON) pour les playlists créées
 * par l'utilisateur, les morceaux aimés, et l'historique de lecture qui
 * alimente les playlists automatiques (Chansons aimées, Lues récemment,
 * Les plus jouées). Pas de backend requis : ce sont des données propres à
 * l'appareil.
 *
 * Portage direct de PlaylistRepository.kt. Équivalent SharedPreferences → AsyncStorage.
 */

const KEY_PLAYLISTS = 'tuneo:playlists';
const KEY_LIKED = 'tuneo:liked_songs';
const KEY_HISTORY = 'tuneo:playback_history';

// ---- Playlists manuelles ----

export async function getPlaylists(): Promise<Playlist[]> {
  const raw = await AsyncStorage.getItem(KEY_PLAYLISTS);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as Playlist[];
  } catch {
    return [];
  }
}

async function savePlaylists(playlists: Playlist[]): Promise<void> {
  await AsyncStorage.setItem(KEY_PLAYLISTS, JSON.stringify(playlists));
}

export async function createPlaylist(name: string): Promise<Playlist> {
  const playlist: Playlist = { id: generateId(), name, songIds: [] };
  const existing = await getPlaylists();
  await savePlaylists([...existing, playlist]);
  return playlist;
}

export async function addSongToPlaylist(playlistId: string, songId: string): Promise<void> {
  const playlists = await getPlaylists();
  const updated = playlists.map((playlist) => {
    if (playlist.id === playlistId && !playlist.songIds.includes(songId)) {
      return { ...playlist, songIds: [...playlist.songIds, songId] };
    }
    return playlist;
  });
  await savePlaylists(updated);
}

export async function removeSongFromPlaylist(playlistId: string, songId: string): Promise<void> {
  const playlists = await getPlaylists();
  const updated = playlists.map((playlist) => {
    if (playlist.id === playlistId) {
      return { ...playlist, songIds: playlist.songIds.filter((id) => id !== songId) };
    }
    return playlist;
  });
  await savePlaylists(updated);
}

export async function deletePlaylist(playlistId: string): Promise<void> {
  const playlists = await getPlaylists();
  await savePlaylists(playlists.filter((playlist) => playlist.id !== playlistId));
}

// ---- Morceaux aimés ----

export async function getLikedSongIds(): Promise<Set<string>> {
  const raw = await AsyncStorage.getItem(KEY_LIKED);
  if (!raw) return new Set();
  try {
    return new Set(JSON.parse(raw) as string[]);
  } catch {
    return new Set();
  }
}

export async function toggleLiked(songId: string): Promise<void> {
  const current = await getLikedSongIds();
  if (current.has(songId)) {
    current.delete(songId);
  } else {
    current.add(songId);
  }
  await AsyncStorage.setItem(KEY_LIKED, JSON.stringify([...current]));
}

// ---- Historique de lecture (alimente Lues récemment / Les plus jouées) ----

export async function getHistory(): Promise<PlaybackHistoryEntry[]> {
  const raw = await AsyncStorage.getItem(KEY_HISTORY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as PlaybackHistoryEntry[];
  } catch {
    return [];
  }
}

export async function recordPlayback(songId: string): Promise<void> {
  const now = Date.now();
  const history = await getHistory();
  const existingIndex = history.findIndex((entry) => entry.songId === songId);

  if (existingIndex >= 0) {
    history[existingIndex] = {
      ...history[existingIndex],
      lastPlayedAtMs: now,
      playCount: history[existingIndex].playCount + 1,
    };
  } else {
    history.push({ songId, lastPlayedAtMs: now, playCount: 1 });
  }

  // Borne raisonnable pour éviter une croissance illimitée du stockage local.
  const trimmed = history.sort((a, b) => b.lastPlayedAtMs - a.lastPlayedAtMs).slice(0, 500);
  await AsyncStorage.setItem(KEY_HISTORY, JSON.stringify(trimmed));
}

function generateId(): string {
  // Pas besoin d'une vraie lib uuid : un identifiant local unique suffit ici.
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
