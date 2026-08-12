import { NativeModules } from 'react-native';
import type { Song, VideoItem } from '../types';

/**
 * Pont vers le module natif Kotlin `TuneoMediaScanner` (voir
 * native-android-module/.../TuneoMediaScannerModule.kt).
 *
 * Le module natif fait exactement ce que faisait MediaScanner.kt côté
 * app Kotlin d'origine : requête MediaStore, fallback de titre, dossier
 * réel du fichier. On ne réimplémente rien ici, on appelle juste le pont.
 */
const { TuneoMediaScanner } = NativeModules as {
  TuneoMediaScanner: {
    scanSongs(): Promise<Song[]>;
    scanVideos(): Promise<VideoItem[]>;
  };
};

export async function scanAndroidSongs(): Promise<Song[]> {
  return TuneoMediaScanner.scanSongs();
}

export async function scanAndroidVideos(): Promise<VideoItem[]> {
  return TuneoMediaScanner.scanVideos();
}
