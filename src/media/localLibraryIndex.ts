import type { Song, VideoItem } from './types';
import { scanAndroidSongs, scanAndroidVideos } from './android/androidScanner';

/**
 * SEUL point d'entrée de l'app vers la bibliothèque musicale locale.
 *
 * Règle stricte : aucun écran, aucun composant ne doit importer
 * androidScanner.ts directement. Tout passe par les fonctions ci-dessous.
 *
 * Pour l'instant, Android uniquement (scan MediaStore). Le support iOS
 * (import manuel de fichiers, Apple n'exposant pas d'équivalent de
 * MediaStore) sera ajouté plus tard sans toucher au reste de l'app :
 * il suffira de rebrancher ce fichier, aucun écran n'aura à changer.
 */

export async function getSongs(): Promise<Song[]> {
  return scanAndroidSongs();
}

export async function getVideos(): Promise<VideoItem[]> {
  return scanAndroidVideos();
}

/** Relance un scan MediaStore (l'utilisateur a pu ajouter des fichiers depuis le scan précédent). */
export async function addOrRefreshSongs(): Promise<Song[]> {
  return scanAndroidSongs();
}
