import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import FastImage from 'react-native-fast-image';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { albumArtCornerRadius } from '../theme/radius';

type Props = {
  albumArtUri: string | null;
  size: number;
  cornerRadius?: number;
};

/**
 * Miniature de pochette d'album, style commun à toute l'app : coins
 * arrondis. Si aucune pochette n'existe pour le morceau, affiche un fond
 * transparent avec une icône de musique centrée, plutôt qu'une image
 * cassée ou vide.
 *
 * Portage direct de AlbumArtThumbnail.kt.
 */
export function AlbumArtThumbnail({ albumArtUri, size, cornerRadius = albumArtCornerRadius }: Props) {
  const [loadFailed, setLoadFailed] = useState(false);
  const showFallback = albumArtUri == null || loadFailed;

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: cornerRadius,
          backgroundColor: showFallback ? 'transparent' : 'rgba(0,0,0,0.06)',
        },
      ]}
    >
      {showFallback ? (
        <Icon name="music-note" size={size / 2.2} color="rgba(128,128,128,0.6)" />
      ) : (
        <FastImage
          source={{ uri: albumArtUri! }}
          style={StyleSheet.absoluteFill}
          resizeMode={FastImage.resizeMode.cover}
          onError={() => setLoadFailed(true)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
