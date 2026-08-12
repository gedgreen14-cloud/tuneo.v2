import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, FlatList, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { AlbumArtThumbnail } from '../components/AlbumArtThumbnail';
import { SongListScreen } from './SongListScreen';
import { useTuneoTheme } from '../theme/useTuneoTheme';
import type { Song } from '../media/types';

type Group = { key: string; label: string; songs: Song[] };

type Props = {
  songs: Song[];
  currentSong: Song | null;
  isPlaying: boolean;
  onSongClick: (groupSongs: Song[], index: number) => void;
  groupBy: (song: Song) => string; // clé de regroupement brute (album, artiste, dossier)
  unknownLabel: string;
  rowIcon: 'album' | 'person' | 'folder'; // 'album' utilise la pochette réelle, les autres une icône générique
  displayLabel?: (rawKey: string) => string; // ex: dernier segment d'un chemin de dossier
};

/**
 * Factorise le motif commun à AlbumScreen, ArtistScreen, FolderScreen côté
 * Kotlin : regrouper les chansons par une clé, afficher une liste de
 * groupes, puis afficher les chansons du groupe sélectionné. Les 3 écrans
 * Kotlin étaient de larges copier-collers les uns des autres ; ici un seul
 * composant paramétré évite cette duplication.
 */
export function GroupedListScreen({ songs, currentSong, isPlaying, onSongClick, groupBy, unknownLabel, rowIcon, displayLabel }: Props) {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const { background, textPrimary, textSecondary } = useTuneoTheme();

  const groups = useMemo<Group[]>(() => {
    const map = new Map<string, Song[]>();
    for (const song of songs) {
      const rawKey = groupBy(song).trim();
      const key = rawKey === '' ? unknownLabel : rawKey;
      map.set(key, [...(map.get(key) ?? []), song]);
    }
    const entries = [...map.entries()].map(([key, groupSongs]) => ({
      key,
      label: displayLabel ? displayLabel(key) : key,
      songs: groupSongs,
    }));
    // Trie alphabétiquement, groupe "inconnu" toujours en dernier.
    entries.sort((a, b) => {
      if (a.key === unknownLabel) return 1;
      if (b.key === unknownLabel) return -1;
      return a.key.localeCompare(b.key);
    });
    return entries;
  }, [songs, groupBy, unknownLabel, displayLabel]);

  const selectedGroup = groups.find((g) => g.key === selectedKey) ?? null;

  if (selectedGroup) {
    return (
      <View style={[styles.container, { backgroundColor: background }]}>
        <View style={styles.headerRow}>
          <Pressable onPress={() => setSelectedKey(null)} style={styles.backButton}>
            <Icon name="arrow-back" size={22} color={textPrimary} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: textPrimary }]} numberOfLines={1}>
            {selectedGroup.label}
          </Text>
        </View>
        <SongListScreen
          songs={selectedGroup.songs}
          currentSong={currentSong}
          isPlaying={isPlaying}
          onSongPress={(index) => onSongClick(selectedGroup.songs, index)}
        />
      </View>
    );
  }

  return (
    <FlatList
      data={groups}
      keyExtractor={(group) => group.key}
      style={{ backgroundColor: background }}
      renderItem={({ item: group }) => {
        const artUri = rowIcon === 'album' ? group.songs.find((s) => s.albumArtUri)?.albumArtUri ?? null : null;
        const songCount = group.songs.length;

        return (
          <Pressable onPress={() => setSelectedKey(group.key)} style={styles.row}>
            {rowIcon === 'album' ? (
              <AlbumArtThumbnail albumArtUri={artUri} size={56} cornerRadius={14} />
            ) : (
              <View style={[styles.roundIcon, { backgroundColor: `${textSecondary}26` }]}>
                <Icon name={rowIcon === 'person' ? 'person' : 'folder'} size={22} color={textSecondary} />
              </View>
            )}
            <View style={styles.rowText}>
              <Text style={[styles.rowTitle, { color: textPrimary }]} numberOfLines={1}>
                {group.label}
              </Text>
              <Text style={{ color: textSecondary, fontSize: 13 }} numberOfLines={1}>
                {rowIcon === 'album' ? group.songs[0]?.artist ?? '' : `${songCount} morceau${songCount > 1 ? 'x' : ''}`}
              </Text>
            </View>
          </Pressable>
        );
      }}
      ListFooterComponent={<View style={{ height: 80 }} />}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 8 },
  backButton: { padding: 8 },
  headerTitle: { fontSize: 18, fontWeight: '700', flexShrink: 1 },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10 },
  roundIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  rowText: { marginLeft: 14, flex: 1 },
  rowTitle: { fontSize: 16, fontWeight: '700' },
});
