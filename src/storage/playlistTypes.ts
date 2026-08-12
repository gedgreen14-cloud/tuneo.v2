/**
 * Playlist créée manuellement par l'utilisateur.
 * songIds préserve l'ordre d'ajout : le dernier élément est le dernier
 * morceau ajouté, utilisé pour déterminer la miniature de la playlist.
 *
 * Portage direct de PlaylistModels.kt.
 */
export type Playlist = {
  id: string;
  name: string;
  songIds: string[];
};

/**
 * Historique minimal nécessaire pour calculer les playlists automatiques
 * (Chansons aimées, Lues récemment, Les plus jouées) sans dupliquer les
 * données déjà disponibles via localLibraryIndex.
 */
export type PlaybackHistoryEntry = {
  songId: string;
  lastPlayedAtMs: number;
  playCount: number;
};
