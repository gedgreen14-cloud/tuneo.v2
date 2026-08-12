import React, { useState } from 'react';
import { View, Text, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import FastImage from 'react-native-fast-image';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { TuneoTextField } from '../components/TuneoTextField';
import { signUp, currentProfile } from '../api/auth';
import {
  feedAccentPurple,
  feedBackground,
  feedPillBackground,
  feedTextPrimary,
  feedTextSecondary,
  feedLikeRed,
} from '../theme/colors';
import type { Profile } from '../types/models';

type Props = {
  onBack: () => void;
  onSignedUp: (profile: Profile) => void;
  onGoToLogin: () => void;
};

/** Écran de création de compte. Portage direct de SignUpScreen.kt. */
export function SignUpScreen({ onBack, onSignedUp, onGoToLogin }: Props) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function pickPhoto() {
    const result = await launchImageLibrary({ mediaType: 'photo' });
    const uri = result.assets?.[0]?.uri;
    if (uri) setAvatarUri(uri);
  }

  async function handleSubmit() {
    if (username.trim() === '' || password.trim() === '') {
      setErrorMessage('Renseigne un pseudo et un mot de passe.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Le mot de passe doit faire au moins 6 caractères.');
      return;
    }
    setErrorMessage(null);
    setIsLoading(true);

    const avatarFile = avatarUri ? { uri: avatarUri, type: 'image/jpeg', name: 'avatar.jpg' } : null;
    const result = await signUp(username.trim(), password, avatarFile);
    setIsLoading(false);

    if (result.success) {
      const profile = await currentProfile();
      if (profile) onSignedUp(profile);
    } else {
      setErrorMessage(result.error);
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: feedBackground }]}>
      <Pressable onPress={onBack} style={styles.backButton}>
        <Icon name="arrow-back" size={24} color={feedTextPrimary} />
      </Pressable>

      <Text style={styles.title}>Crée ton compte Tuneo</Text>
      <Text style={styles.subtitle}>Partage ce que tu écoutes avec tes amis.</Text>

      <Pressable onPress={pickPhoto} style={styles.avatarWrapper}>
        {avatarUri ? (
          <FastImage source={{ uri: avatarUri }} style={styles.avatarImage} />
        ) : (
          <Icon name="add-a-photo" size={32} color={feedTextSecondary} />
        )}
      </Pressable>

      <View style={styles.form}>
        <TuneoTextField value={username} onChangeText={setUsername} placeholder="Pseudo" iconName="person" />
        <TuneoTextField
          value={password}
          onChangeText={setPassword}
          placeholder="Mot de passe"
          iconName="lock"
          secureTextEntry
        />
      </View>

      {errorMessage && <Text style={styles.error}>{errorMessage}</Text>}

      <Pressable onPress={handleSubmit} disabled={isLoading} style={styles.submitButton}>
        {isLoading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.submitLabel}>Créer mon compte</Text>}
      </Pressable>

      <View style={styles.footerRow}>
        <Text style={styles.footerText}>Déjà un compte ?</Text>
        <Pressable onPress={onGoToLogin}>
          <Text style={styles.footerLink}> Se connecter</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24, paddingTop: 16 },
  backButton: { padding: 8, alignSelf: 'flex-start' },
  title: { color: feedTextPrimary, fontSize: 26, fontWeight: '700', marginTop: 12 },
  subtitle: { color: feedTextSecondary, fontSize: 14, marginTop: 6 },
  avatarWrapper: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: feedPillBackground,
    alignSelf: 'center',
    marginTop: 28,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: { width: '100%', height: '100%' },
  form: { marginTop: 28, gap: 14 },
  error: { color: feedLikeRed, fontSize: 13, marginTop: 12 },
  submitButton: {
    marginTop: 24,
    height: 52,
    borderRadius: 26,
    backgroundColor: feedAccentPurple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitLabel: { color: '#FFFFFF', fontWeight: '700' },
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 16 },
  footerText: { color: feedTextSecondary, fontSize: 13 },
  footerLink: { color: feedAccentPurple, fontSize: 13, fontWeight: '700' },
});
