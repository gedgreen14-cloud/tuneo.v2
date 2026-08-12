import React, { useState } from 'react';
import { View, Text, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { TuneoTextField } from '../components/TuneoTextField';
import { signIn, currentProfile } from '../api/auth';
import { feedAccentPurple, feedBackground, feedTextPrimary, feedTextSecondary, feedLikeRed } from '../theme/colors';
import type { Profile } from '../types/models';

type Props = {
  onBack: () => void;
  onSignedIn: (profile: Profile) => void;
  onGoToSignUp: () => void;
};

/** Écran de connexion. Portage direct de LoginScreen.kt. */
export function LoginScreen({ onBack, onSignedIn, onGoToSignUp }: Props) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit() {
    if (username.trim() === '' || password.trim() === '') {
      setErrorMessage('Renseigne ton pseudo et ton mot de passe.');
      return;
    }
    setErrorMessage(null);
    setIsLoading(true);

    const result = await signIn(username.trim(), password);
    setIsLoading(false);

    if (result.success) {
      const profile = await currentProfile();
      if (profile) onSignedIn(profile);
    } else {
      setErrorMessage('Pseudo ou mot de passe incorrect.');
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: feedBackground }]}>
      <Pressable onPress={onBack} style={styles.backButton}>
        <Icon name="arrow-back" size={24} color={feedTextPrimary} />
      </Pressable>

      <Text style={styles.title}>Content de te revoir</Text>
      <Text style={styles.subtitle}>Connecte-toi pour partager ce que tu écoutes.</Text>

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
        {isLoading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.submitLabel}>Se connecter</Text>}
      </Pressable>

      <View style={styles.footerRow}>
        <Text style={styles.footerText}>Pas encore de compte ?</Text>
        <Pressable onPress={onGoToSignUp}>
          <Text style={styles.footerLink}> S'inscrire</Text>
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
