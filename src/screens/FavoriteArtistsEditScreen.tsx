import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, FlatList, ActivityIndicator, StyleSheet } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import FastImage from 'react-native-fast-image';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { fetchFavoriteArtists, setFavoriteArtists, uploadFavoriteArtistPhoto } from '../api/profiles';
import { useTuneoTheme } from '../theme/useTuneoTheme';
import { feedAccentPurple } from '../theme/colors';
import type { FavoriteArtist } from '../types/models';

type EditableArtist = { localId: string; name: string; avatarUrl: string | null; localUri: string | null };

type Props = {
  userId: string;
  onCancel: () => void;
  onSaved: (artists: FavoriteArtist[]) => void;
};

/**
 * Écran de choix des artistes préférés affichés sur le profil.
 * Portage direct de FavoriteArtistsEditScreen.kt.
 */
export function FavoriteArtistsEditScreen({ userId, onCancel, onSaved }: Props) {
  const { feedBackground, feedTextPrimary, feedTextSecondary } = useTuneoTheme();

  const [artists, setArtists] = useState<EditableArtist[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [newArtistName, setNewArtistName] = useState('');

  useEffect(() => {
    (async () => {
      const existing = await fetchFavoriteArtists(userId);
      setArtists(existing.map((a) => ({ localId: generateLocalId(), name: a.artist_name, avatarUrl: a.avatar_url, localUri: null })));
      setIsLoading(false);
    })();
  }, [userId]);

  async function pickPhotoFor(localId: string) {
    const result = await launchImageLibrary({ mediaType: 'photo' });
    const uri = result.assets?.[0]?.uri;
    if (!uri) return;
    setArtists((prev) => prev.map((a) => (a.localId === localId ? { ...a, localUri: uri } : a)));
  }

  function addArtist() {
    if (newArtistName.trim() === '') return;
    setArtists((prev) => [...prev, { localId: generateLocalId(), name: newArtistName.trim(), avatarUrl: null, localUri: null }]);
    setNewArtistName('');
  }

  function removeArtist(localId: string) {
    setArtists((prev) => prev.filter((a) => a.localId !== localId));
  }

  async function handleSave() {
    setIsSaving(true);
    try {
      const saved: FavoriteArtist[] = [];
      for (const artist of artists.filter((a) => a.name.trim() !== '')) {
        let finalUrl = artist.avatarUrl;
        if (artist.localUri) {
          finalUrl = await uploadFavoriteArtistPhoto(userId, artist.localId, { uri: artist.localUri, type: 'image/jpeg' });
        }
        saved.push({ id: null, user_id: userId, artist_name: artist.name.trim(), avatar_url: finalUrl, position: saved.length });
      }
      await setFavoriteArtists(userId, saved);
      onSaved(saved);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: feedBackground }]}>
      <View style={styles.headerRow}>
        <Pressable onPress={onCancel}>
          <Icon name="close" size={24} color={feedTextPrimary} />
        </Pressable>
        <Text style={{ color: feedTextPrimary, fontWeight: '700', fontSize: 16 }}>Artistes préférés</Text>
        <Pressable onPress={handleSave} disabled={isSaving}>
          <Text style={{ color: feedAccentPurple, fontWeight: '700' }}>{isSaving ? '...' : 'Enregistrer'}</Text>
        </Pressable>
      </View>

      {isLoading ? (
        <View style={styles.centerFill}>
          <ActivityIndicator color={feedAccentPurple} />
        </View>
      ) : (
        <>
          <View style={styles.addRow}>
            <TextInput
              value={newArtistName}
              onChangeText={setNewArtistName}
              placeholder="Nom de l'artiste"
              placeholderTextColor={feedTextSecondary}
              style={[styles.addInput, { color: feedTextPrimary, borderColor: `${feedTextSecondary}66` }]}
            />
            <Pressable onPress={addArtist} disabled={newArtistName.trim() === ''} style={styles.addButton}>
              <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 14 }}>Ajouter</Text>
            </Pressable>
          </View>

          {artists.length === 0 ? (
            <View style={styles.centerFill}>
              <Text style={{ color: feedTextSecondary, fontSize: 14, textAlign: 'center', padding: 32 }}>
                Ajoute tes artistes préférés pour qu'ils apparaissent sur ton profil.
              </Text>
            </View>
          ) : (
            <FlatList
              data={artists}
              keyExtractor={(artist) => artist.localId}
              renderItem={({ item: artist }) => {
                const displaySource = artist.localUri ?? artist.avatarUrl;
                return (
                  <View style={styles.artistRow}>
                    <Pressable onPress={() => pickPhotoFor(artist.localId)} style={styles.artistPhoto}>
                      {displaySource ? (
                        <FastImage source={{ uri: displaySource }} style={styles.artistPhotoImage} />
                      ) : (
                        <Icon name="add-a-photo" size={20} color="#FFFFFF" />
                      )}
                    </Pressable>
                    <Text style={{ color: feedTextPrimary, fontSize: 15, flex: 1, marginLeft: 14 }}>{artist.name}</Text>
                    <Pressable onPress={() => removeArtist(artist.localId)}>
                      <Icon name="delete" size={22} color={feedTextSecondary} />
                    </Pressable>
                  </View>
                );
              }}
            />
          )}
        </>
      )}
    </View>
  );
}

function generateLocalId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  centerFill: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  addRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 12, gap: 10 },
  addInput: { flex: 1, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, height: 48 },
  addButton: { backgroundColor: feedAccentPurple, borderRadius: 10, paddingHorizontal: 18, paddingVertical: 14 },
  artistRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8 },
  artistPhoto: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#333333',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  artistPhotoImage: { width: '100%', height: '100%' },
});
