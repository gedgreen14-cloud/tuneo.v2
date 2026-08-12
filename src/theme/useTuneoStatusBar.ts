import { useEffect } from 'react';
import { StatusBar } from 'react-native';

/**
 * Ajuste la couleur/style de la status bar pour correspondre au fond de
 * l'écran actuellement affiché. Équivalent de TuneoStatusBar (StatusBar.kt).
 * À appeler en tête de chaque écran plein écran (Library, Now Playing, etc.).
 */
export function useTuneoStatusBar(backgroundColor: string, useDarkIcons: boolean) {
  useEffect(() => {
    StatusBar.setBarStyle(useDarkIcons ? 'dark-content' : 'light-content');
    if (StatusBar.setBackgroundColor) {
      StatusBar.setBackgroundColor(backgroundColor);
    }
  }, [backgroundColor, useDarkIcons]);
}
