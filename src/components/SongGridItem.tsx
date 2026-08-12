import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { AlbumArtThumbnail } from './AlbumArtThumbnail';
import { EqualizerBars } from './EqualizerBars';
import { MarqueeText } from './MarqueeText';
import { useTuneoTheme } from '../theme/useTuneoTheme';
import type { Song } from '../media/types';

type Props = {
  song: Song;
  isCurrent: boolean;
  isPlaying: boolean;
  onPress: () => void;
};

/**
 * Carte indépendante pour la grille de bibliothèque : pochette carrée
 * (toujours recadrée au centre, jamais déformée), avec un léger espace
 * autour d'elle par rapport aux cartes voisines. Le morceau en cours de
 * lecture affiche un égaliseur animé superposé.
 *
 * Portage direct de SongGridItem.kt.
 */
export function SongGridItem({ song, isCurrent, isPlaying, onPress }: Props) {
  const { textPrimary, textSecondary } = useTuneoTheme();

  return (
    <Pressable onPress={onPress} style={styles.container}>
      <View style={styles.artworkWrapper}>
        <AlbumArtThumbnail albumArtUri={song.albumArtUri} size={THUMBNAIL_SIZE} cornerRadius={10} />

        {isCurrent && (
          <View style={styles.equalizerBadge}>
            <EqualizerBars isPlaying={isPlaying} color="#FFFFFF" barWidth={2.5} maxHeight={14} />
          </View>
        )}
      </View>

      <View style={styles.textBlock}>
        <MarqueeText text={song.title} color={textPrimary} fontSize={13} fontWeight="600" />
        <MarqueeText text={song.artist} color={textSecondary} fontSize={11} />
      </View>
    </Pressable>
  );
}

// Taille de référence pour une grille à 2 colonnes ; les écrans qui
// utilisent ce composant en grille ajustent la largeur via leur propre layout.
const THUMBNAIL_SIZE = 160;

const styles = StyleSheet.create({
  container: { flex: 1 },
  artworkWrapper: { width: '100%', aspectRatio: 1 },
  equalizerBadge: { position: 'absolute', right: 8, bottom: 8 },
  textBlock: { marginTop: 6, gap: 2 },
});
