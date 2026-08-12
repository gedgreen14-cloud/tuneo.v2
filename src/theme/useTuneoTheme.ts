import { useColorScheme } from 'react-native';
import * as colors from './colors';

/**
 * Renvoie le jeu de couleurs "Accueil" (fond/surface/texte) adapté au mode
 * clair ou sombre du système. Équivalent de la logique choisie dans
 * Theme.kt côté app Kotlin.
 *
 * Les couleurs qui NE changent PAS selon le mode (player, mini-player,
 * accents) sont à importer directement depuis colors.ts.
 */
export function useTuneoTheme() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  return {
    isDark,
    background: isDark ? colors.backgroundDark : colors.backgroundLight,
    surface: isDark ? colors.surfaceDark : colors.surfaceLight,
    textPrimary: isDark ? colors.textPrimaryDark : colors.textPrimaryLight,
    textSecondary: isDark ? colors.textSecondaryDark : colors.textSecondaryLight,
    feedBackground: isDark ? colors.feedBackgroundDark : colors.feedBackgroundLight,
    feedTextPrimary: isDark ? colors.feedTextPrimaryDark : colors.feedTextPrimaryLight,
    feedTextSecondary: isDark ? colors.feedTextSecondaryDark : colors.feedTextSecondaryLight,
  };
}
