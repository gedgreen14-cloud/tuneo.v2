import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TextInput, Pressable, Modal, FlatList, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { AlbumArtThumbnail } from '../components/AlbumArtThumbnail';
import { SongListScreen } from './SongListScreen';
import { useTuneoTheme } from '../theme/useTuneoTheme';
import { accentBlue } from '../theme/colors';
import * as playlistStorage from '../storage/playlistStorage';
import type { Playlist } from '../storage/playlistTypes';
import type { Song } from '../media/types';

const AUTO_LIKED_ID = 'auto_liked';
const AUTO_RECENT_ID = 'auto_recent';
const AUTO_MOST_PLAYED_ID = 'auto_most_played';

type PlaylistEntry = { id: string; name: string; songs: Song[]; isAutomatic: boolean };

type Props = {
  allSongs: Song[];
  currentSong: Song | null;
  isPlaying: boolean;
  onSongClick: (groupSongs: Song[], index: number) => void;
};

/** Onglet Playlists (playlists auto + manuelles). Portage direct de PlaylistScreen.kt. */
export function PlaylistScreen({ allSongs, currentSong, isPlaying, onSongClick }: Props) {
  const [entries, setEntries] = useState<PlaylistEntry[]>([]);
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [addSongsPlaylistId, setAddSongsPlaylistId] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const songsById = useMemo(() => new Map(allSongs.map((s) => [s.id, s])), [allSongs]);

  useEffect(() => {
    (async () => {
      const [likedIds, history, manualPlaylists] = await Promise.all([
        playlistStorage.getLikedSongIds(),
        playlistStorage.getHistory(),
        playlistStorage.getPlaylists(),
      ]);

      const likedSongs = [...likedIds].map((id) => songsById.get(id)).filter((s): s is Song => !!s);
      const recentSongs = [...history]
        .sort((a, b) => b.lastPlayedAtMs - a.lastPlayedAtMs)
        .map((h) => songsById.get(h.songId))
        .filter((s): s is Song => !!s);
      const mostPlayedSongs = [...history]
        .sort((a, b) => b.playCount - a.playCount)
        .map((h) => songsById.get(h.songId))
        .filter((s): s is Song => !!s);

      const manualEntries: PlaylistEntry[] = manualPlaylists.map((playlist: Playlist) => ({
        id: playlist.id,
        name: playlist.name,
        songs: playlist.songIds.map((id) => songsById.get(id)).filter((s): s is Song => !!s),
        isAutomatic: false,
      }));

      setEntries([
        { id: AUTO_LIKED_ID, name: 'Chansons aimées', songs: likedSongs, isAutomatic: true },
        { id: AUTO_RECENT_ID, name: 'Lues récemment', songs: recentSongs, isAutomatic: true },
        { id: AUTO_MOST_PLAYED_ID, name: 'Les plus jouées', songs: mostPlayedSongs, isAutomatic: true },
        ...manualEntries,
      ]);
    })();
  }, [songsById, refreshTick]);

  const selectedEntry = entries.find((e) => e.id === selectedEntryId) ?? null;
  const addSongsPlaylist = entries.find((e) => e.id === addSongsPlaylistId) ?? null;

  async function handleCreatePlaylist(name: string) {
    await playlistStorage.createPlaylist(name);
    setRefreshTick((t) => t + 1);
    setShowCreateDialog(false);
  }

  async function handleAddSong(songId: string) {
    if (!addSongsPlaylistId) return;
    await playlistStorage.addSongToPlaylist(addSongsPlaylistId, songId);
    setRefreshTick((t) => t + 1);
  }

  if (selectedEntry) {
    return (
      <PlaylistDetailScreen
        entry={selectedEntry}
        currentSong={currentSong}
        isPlaying={isPlaying}
        onBack={() => setSelectedEntryId(null)}
        onSongClick={(index) => onSongClick(selectedEntry.songs, index)}
        onAddSongsClick={() => setAddSongsPlaylistId(selectedEntry.id)}
      />
    );
  }

  return (
    <>
      <PlaylistListScreen entries={entries} onEntryClick={(e) => setSelectedEntryId(e.id)} onCreateClick={() => setShowCreateDialog(true)} />

      {showCreateDialog && <CreatePlaylistDialog onDismiss={() => setShowCreateDialog(false)} onCreate={handleCreatePlaylist} />}

      {addSongsPlaylist && (
        <AddSongsDialog
          allSongs={allSongs}
          alreadyInPlaylist={new Set(addSongsPlaylist.songs.map((s) => s.id))}
          onDismiss={() => setAddSongsPlaylistId(null)}
          onAddSong={handleAddSong}
        />
      )}
    </>
  );
}

function PlaylistListScreen({
  entries,
  onEntryClick,
  onCreateClick,
}: {
  entries: PlaylistEntry[];
  onEntryClick: (entry: PlaylistEntry) => void;
  onCreateClick: () => void;
}) {
  const { background, textPrimary, textSecondary } = useTuneoTheme();

  return (
    <FlatList
      data={entries}
      keyExtractor={(entry) => entry.id}
      style={{ backgroundColor: background }}
      ListHeaderComponent={
        <Pressable onPress={onCreateClick} style={styles.row}>
          <View style={[styles.roundIcon, { backgroundColor: `${accentBlue}26` }]}>
            <Icon name="add" size={22} color={accentBlue} />
          </View>
          <Text style={{ color: accentBlue, fontWeight: '700', fontSize: 16, marginLeft: 14 }}>Créer une playlist</Text>
        </Pressable>
      }
      renderItem={({ item: entry }) => {
        const lastAddedSong = entry.songs[entry.songs.length - 1];
        const iconName = entry.id === AUTO_LIKED_ID ? 'favorite' : entry.id === AUTO_RECENT_ID ? 'history' : 'trending-up';

        return (
          <Pressable onPress={() => onEntryClick(entry)} style={styles.row}>
            {entry.isAutomatic ? (
              <View style={[styles.roundIcon, { backgroundColor: `${textSecondary}26` }]}>
                <Icon name={iconName} size={22} color={textSecondary} />
              </View>
            ) : (
              <AlbumArtThumbnail albumArtUri={lastAddedSong?.albumArtUri ?? null} size={56} cornerRadius={14} />
            )}
            <View style={{ marginLeft: 14, flex: 1 }}>
              <Text style={{ color: textPrimary, fontWeight: '700', fontSize: 16 }} numberOfLines={1}>
                {entry.name}
              </Text>
              <Text style={{ color: textSecondary, fontSize: 13 }}>
                {entry.songs.length} morceau{entry.songs.length > 1 ? 'x' : ''}
              </Text>
            </View>
          </Pressable>
        );
      }}
      ListFooterComponent={<View style={{ height: 80 }} />}
    />
  );
}

function PlaylistDetailScreen({
  entry,
  currentSong,
  isPlaying,
  onBack,
  onSongClick,
  onAddSongsClick,
}: {
  entry: PlaylistEntry;
  currentSong: Song | null;
  isPlaying: boolean;
  onBack: () => void;
  onSongClick: (index: number) => void;
  onAddSongsClick: () => void;
}) {
  const { background, textPrimary } = useTuneoTheme();

  return (
    <View style={[styles.container, { backgroundColor: background }]}>
      <View style={styles.headerRow}>
        <Pressable onPress={onBack} style={styles.backButton}>
          <Icon name="arrow-back" size={22} color={textPrimary} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: textPrimary }]} numberOfLines={1}>
          {entry.name}
        </Text>
        {!entry.isAutomatic && (
          <Pressable onPress={onAddSongsClick} style={styles.backButton}>
            <Icon name="playlist-add" size={22} color={textPrimary} />
          </Pressable>
        )}
      </View>
      <SongListScreen songs={entry.songs} currentSong={currentSong} isPlaying={isPlaying} onSongPress={onSongClick} />
    </View>
  );
}

function CreatePlaylistDialog({ onDismiss, onCreate }: { onDismiss: () => void; onCreate: (name: string) => void }) {
  const { background, textPrimary, textSecondary } = useTuneoTheme();
  const [name, setName] = useState('');

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onDismiss}>
      <View style={styles.dialogScrim}>
        <View style={[styles.dialogBox, { backgroundColor: background }]}>
          <Text style={{ color: textPrimary, fontWeight: '700', fontSize: 16 }}>Nouvelle playlist</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Nom de la playlist"
            placeholderTextColor={textSecondary}
            style={[styles.dialogInput, { color: textPrimary, borderColor: `${textSecondary}4D` }]}
          />
          <View style={styles.dialogActions}>
            <Pressable onPress={onDismiss}>
              <Text style={{ color: textSecondary, fontWeight: '600' }}>Annuler</Text>
            </Pressable>
            <Pressable onPress={() => name.trim() !== '' && onCreate(name.trim())} disabled={name.trim() === ''}>
              <Text style={{ color: accentBlue, fontWeight: '700', marginLeft: 20 }}>Créer</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function AddSongsDialog({
  allSongs,
  alreadyInPlaylist,
  onDismiss,
  onAddSong,
}: {
  allSongs: Song[];
  alreadyInPlaylist: Set<string>;
  onDismiss: () => void;
  onAddSong: (songId: string) => void;
}) {
  const { background, textPrimary } = useTuneoTheme();

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onDismiss}>
      <View style={styles.dialogScrim}>
        <View style={[styles.dialogBox, styles.dialogBoxTall, { backgroundColor: background }]}>
          <Text style={{ color: textPrimary, fontWeight: '700', fontSize: 16, marginBottom: 12 }}>Ajouter des morceaux</Text>
          <FlatList
            data={allSongs}
            keyExtractor={(song) => song.id}
            style={{ maxHeight: 360 }}
            renderItem={({ item: song }) => {
              const added = alreadyInPlaylist.has(song.id);
              return (
                <Pressable onPress={() => !added && onAddSong(song.id)} disabled={added} style={styles.addSongRow}>
                  <AlbumArtThumbnail albumArtUri={song.albumArtUri} size={40} cornerRadius={10} />
                  <Text style={{ color: textPrimary, flex: 1, marginLeft: 10 }} numberOfLines={1}>
                    {song.title}
                  </Text>
                  {added && <Icon name="check" size={20} color={accentBlue} />}
                </Pressable>
              );
            }}
          />
          <Pressable onPress={onDismiss} style={{ alignSelf: 'flex-end', marginTop: 12 }}>
            <Text style={{ color: accentBlue, fontWeight: '700' }}>Terminé</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10 },
  roundIcon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  headerRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 8 },
  backButton: { padding: 8 },
  headerTitle: { fontSize: 18, fontWeight: '700', flex: 1 },
  dialogScrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' },
  dialogBox: { width: '85%', borderRadius: 16, padding: 20 },
  dialogBoxTall: { maxHeight: '70%' },
  dialogInput: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, height: 44, marginTop: 16 },
  dialogActions: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 20 },
  addSongRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
});
