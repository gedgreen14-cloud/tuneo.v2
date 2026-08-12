import { useEffect, useState } from 'react';
import { getColors } from 'react-native-image-colors';
import { playerBackground } from './colors';

/**
 * Couleur de secours utilisée tant que l'extraction n'a pas encore de
 * résultat, ou si la pochette est absente / illisible.
 */
const FALLBACK_PLAYER_COLOR = playerBackground;

/**
 * Extrait la couleur dominante d'une pochette d'album et la renvoie comme
 * état React. Recalcule automatiquement quand albumArtUri change.
 *
 * Le fond de l'écran "En cours de lecture" et du mini-player doivent tous
 * les deux utiliser ce hook avec la même URI, pour rester visuellement
 * cohérents. Équivalent de rememberDominantColor (DominantColor.kt).
 */
export function useDominantColor(albumArtUri: string | null): string {
  const [color, setColor] = useState(FALLBACK_PLAYER_COLOR);

  useEffect(() => {
    let cancelled = false;

    if (!albumArtUri) {
      setColor(FALLBACK_PLAYER_COLOR);
      return;
    }

    getColors(albumArtUri, { fallback: FALLBACK_PLAYER_COLOR, cache: true })
      .then((result) => {
        if (cancelled) return;
        // react-native-image-colors renvoie une forme différente selon la
        // plateforme (Android: vibrant/dominant/muted ; iOS: primary/secondary).
        const extracted =
          result.platform === 'android'
            ? result.vibrant ?? result.dominant ?? result.muted
            : result.primary ?? result.secondary;
        setColor(extracted ?? FALLBACK_PLAYER_COLOR);
      })
      .catch(() => {
        if (!cancelled) setColor(FALLBACK_PLAYER_COLOR);
      });

    return () => {
      cancelled = true;
    };
  }, [albumArtUri]);

  return color;
}

/** Couleur de texte/icônes lisible (blanc ou noir) selon la luminosité du fond donné. */
export function contentColorFor(hexBackground: string): string {
  const hex = hexBackground.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;

  const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
  return luminance > 0.5 ? '#1A1A1A' : '#FFFFFF';
}
