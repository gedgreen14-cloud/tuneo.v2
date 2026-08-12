import React from 'react';
import { View, Text, Pressable, FlatList, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { SongGridItem } from '../components/SongGridItem';
import { useTuneoTheme } from '../theme/useTuneoTheme';
import type { Song } from '../media/types';

/**
 * En-tête minimaliste de l'écran Bibliothèque fusionné : titre
 * "Bibliothèque" + icône de recherche seule.
 *
 * Portage direct de LibraryHeader (HomeScreen.kt).
 */
export function LibraryHeader({ onSearchPress }: { onSearchPress: () => void }) {
  const { background, textPrimary } = useTuneoTheme();

  return (
    <View style={[styles.headerRow, { backgroundColor: background }]}>
      <Text style={[styles.headerTitle, { color: textPrimary }]}>Bibliothèque</Text>
      <Pressable onPress={onSearchPress}>
        <Icon name="search" size={24} color={textPrimary} />
      </Pressable>
    </View>
  );
}

type Props = {
  songs: Song[];
  currentSong?: Song | null;
  isPlaying?: boolean;
  onSongPress: (index: number) => void;
};

/**
 * Grille de chansons de la Bibliothèque, 3 colonnes. Portage direct de
 * SongListScreen (HomeScreen.kt).
 */
export function SongListScreen({ songs, currentSong = null, isPlaying = false, onSongPress }: Props) {
  const { background } = useTuneoTheme();

  return (
    <FlatList
      data={songs}
      keyExtractor={(song) => song.id}
      numColumns={3}
      style={{ backgroundColor: background }}
      contentContainerStyle={styles.gridPadding}
      columnWrapperStyle={styles.gridRow}
      renderItem={({ item, index }) => {
        const isCurrent = currentSong != null && item.id === currentSong.id;
        return (
          <View style={styles.gridCell}>
            <SongGridItem
              song={item}
              isCurrent={isCurrent}
              isPlaying={isCurrent && isPlaying}
              onPress={() => onSongPress(index)}
            />
          </View>
        );
      }}
      ListFooterComponent={<View style={{ height: 80 }} /> /* place pour le mini-player */}
    />
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: { fontSize: 24, fontWeight: '700' },
  gridPadding: { paddingHorizontal: 16, paddingVertical: 12, gap: 18 },
  gridRow: { gap: 14 },
  gridCell: { flex: 1, maxWidth: '33%' },
});
