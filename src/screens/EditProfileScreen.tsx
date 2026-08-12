import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import FastImage from 'react-native-fast-image';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { updateProfile, uploadAvatar, updateAvatarUrl } from '../api/profiles';
import { useTuneoTheme } from '../theme/useTuneoTheme';
import { feedAccentPurple, feedLikeRed } from '../theme/colors';
import type { Profile } from '../types/models';

const BIO_MAX_LENGTH = 150;

type Props = {
  profile: Profile;
  onCancel: () => void;
  onSaved: (profile: Profile) => void;
};

/**
 * Écran d'édition du profil connecté : pseudo, bio, lien, photo. Upload
 * direct dans le bucket Supabase "avatars" (même convention que SignUpScreen).
 *
 * Portage direct de EditProfileScreen.kt.
 */
export function EditProfileScreen({ profile, onCancel, onSaved }: Props) {
  const { feedBackground, feedTextPrimary, feedTextSecondary } = useTuneoTheme();

  const [username, setUsername] = useState(profile.username);
  const [bio, setBio] = useState(profile.bio ?? '');
  const [link, setLink] = useState(profile.link_url ?? '');
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url);
  const [pickedAvatarUri, setPickedAvatarUri] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function pickPhoto() {
    const result = await launchImageLibrary({ mediaType: 'photo' });
    const uri = result.assets?.[0]?.uri;
    if (uri) setPickedAvatarUri(uri);
  }

  async function handleSave() {
    setIsSaving(true);
    setErrorMessage(null);

    try {
      let finalAvatarUrl = avatarUrl;
      if (pickedAvatarUri) {
        finalAvatarUrl = await uploadAvatar(profile.id, { uri: pickedAvatarUri, type: 'image/jpeg' });
        await updateAvatarUrl(profile.id, finalAvatarUrl);
        setAvatarUrl(finalAvatarUrl);
      }

      const trimmedBio = bio.trim() === '' ? null : bio.trim();
      const trimmedLink = link.trim() === '' ? null : link.trim();
      await updateProfile(profile.id, username.trim(), trimmedBio, trimmedLink);

      onSaved({ ...profile, username: username.trim(), bio: trimmedBio, link_url: trimmedLink, avatar_url: finalAvatarUrl });
    } catch {
      setErrorMessage("Impossible d'enregistrer les modifications.");
    } finally {
      setIsSaving(false);
    }
  }

  const displayAvatar = pickedAvatarUri ?? avatarUrl;

  return (
    <View style={[styles.container, { backgroundColor: feedBackground }]}>
      <View style={styles.headerRow}>
        <Pressable onPress={onCancel}>
          <Icon name="close" size={24} color={feedTextPrimary} />
        </Pressable>
        <Text style={{ color: feedTextPrimary, fontWeight: '700', fontSize: 16 }}>Modifier le profil</Text>
        <Pressable onPress={handleSave} disabled={isSaving || username.trim() === ''}>
          <Text style={{ color: feedAccentPurple, fontWeight: '700' }}>{isSaving ? '...' : 'Enregistrer'}</Text>
        </Pressable>
      </View>

      <Pressable onPress={pickPhoto} style={styles.avatarWrapper}>
        {displayAvatar && <FastImage source={{ uri: displayAvatar }} style={styles.avatarImage} />}
        <View style={styles.cameraBadge}>
          <Icon name="camera-alt" size={16} color="#FFFFFF" />
        </View>
      </Pressable>

      <EditField label="Pseudo" value={username} onChangeText={setUsername} />
      <BioEditField value={bio} onChangeText={setBio} />
      <EditField label="Lien" value={link} onChangeText={setLink} />

      {errorMessage && <Text style={styles.error}>{errorMessage}</Text>}
    </View>
  );
}

function EditField({ label, value, onChangeText }: { label: string; value: string; onChangeText: (t: string) => void }) {
  const { feedTextPrimary, feedTextSecondary } = useTuneoTheme();

  return (
    <View style={styles.fieldBlock}>
      <Text style={{ color: feedTextSecondary, fontSize: 13, fontWeight: '500' }}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        style={[styles.fieldInput, { color: feedTextPrimary, borderColor: `${feedTextSecondary}66` }]}
      />
    </View>
  );
}

/** Champ Bio limité à 150 caractères (standard Instagram), compteur visible pendant la saisie. */
function BioEditField({ value, onChangeText }: { value: string; onChangeText: (t: string) => void }) {
  const { feedTextPrimary, feedTextSecondary } = useTuneoTheme();

  return (
    <View style={styles.fieldBlock}>
      <View style={styles.bioLabelRow}>
        <Text style={{ color: feedTextSecondary, fontSize: 13, fontWeight: '500' }}>Bio</Text>
        <Text style={{ color: feedTextSecondary, fontSize: 12 }}>
          {value.length}/{BIO_MAX_LENGTH}
        </Text>
      </View>
      <TextInput
        value={value}
        onChangeText={(text) => text.length <= BIO_MAX_LENGTH && onChangeText(text)}
        multiline
        numberOfLines={4}
        style={[styles.fieldInput, styles.bioInput, { color: feedTextPrimary, borderColor: `${feedTextSecondary}66` }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 16, paddingBottom: 8 },
  avatarWrapper: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: feedAccentPurple,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 28,
    overflow: 'hidden',
  },
  avatarImage: { width: '100%', height: '100%' },
  cameraBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: feedAccentPurple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fieldBlock: { marginBottom: 18 },
  bioLabelRow: { flexDirection: 'row', justifyContent: 'space-between' },
  fieldInput: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, height: 44, marginTop: 6 },
  bioInput: { height: 90, textAlignVertical: 'top', paddingTop: 10 },
  error: { color: feedLikeRed, fontSize: 13, marginTop: 8 },
});
