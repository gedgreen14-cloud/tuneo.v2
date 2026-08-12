/**
 * Types du média local (chansons, vidéos). Utilisés par TOUTE l'app :
 * player, écrans, playlists. Ne jamais redéfinir ces formes ailleurs.
 *
 * Equivalent de MediaModels.kt.
 */

export type Song = {
  id: string; // string partout (Android renvoie un long, iOS un identifiant fichier)
  title: string;
  artist: string;
  album: string;
  durationMs: number;
  uri: string; // content:// sur Android, file:// sur iOS (fichier importé)
  albumArtUri: string | null;
  hasLyrics: boolean;
  // Dossier d'origine (Android: dossier réel du fichier ; iOS: toujours "Importé",
  // pas de vraie arborescence de dossiers côté iOS).
  folderPath: string;
};

export type VideoItem = {
  id: string;
  displayName: string;
  durationMs: number;
  resolutionLabel: string; // ex "576P", vide si inconnu
  uri: string;
  thumbnailUri: string | null;
};
