/**
 * Les 5 destinations de la barre de navigation du bas. Équivalent de
 * TuneoDestination (BottomNavBar.kt).
 */
export type TuneoDestination = 'ACCUEIL' | 'DECOUVERTE' | 'BIBLIOTHEQUE' | 'NOTIFICATIONS' | 'PROFIL';

export const ALL_DESTINATIONS: TuneoDestination[] = ['ACCUEIL', 'DECOUVERTE', 'BIBLIOTHEQUE', 'NOTIFICATIONS', 'PROFIL'];

export const DESTINATION_LABELS: Record<TuneoDestination, string> = {
  ACCUEIL: 'Accueil',
  DECOUVERTE: 'Découverte',
  BIBLIOTHEQUE: 'Bibliothèque',
  NOTIFICATIONS: 'Notifications',
  PROFIL: 'Profil',
};

export const DESTINATION_ICONS: Record<TuneoDestination, string> = {
  ACCUEIL: 'home',
  DECOUVERTE: 'search',
  BIBLIOTHEQUE: 'library-music',
  NOTIFICATIONS: 'notifications',
  PROFIL: 'person',
};

/**
 * Écrans plein écran par-dessus la navigation principale (auth, édition,
 * partage). Équivalent de l'enum Screen dans MainActivity.kt.
 */
export type OverlayScreen = 'NONE' | 'LOGIN' | 'SIGN_UP' | 'SHARE_CAPTION' | 'EDIT_PROFILE' | 'EDIT_FAVORITE_ARTISTS';
