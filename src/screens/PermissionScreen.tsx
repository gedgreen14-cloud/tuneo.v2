import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTuneoTheme } from '../theme/useTuneoTheme';
import { accentBlue } from '../theme/colors';

type Props = {
  onRequestAccess: () => void;
};

/** Écran d'accès à la bibliothèque locale (permission MediaStore). Portage direct de PermissionScreen.kt. */
export function PermissionScreen({ onRequestAccess }: Props) {
  const { background, textPrimary, textSecondary } = useTuneoTheme();

  return (
    <View style={[styles.container, { backgroundColor: background }]}>
      <Icon name="library-music" size={72} color={accentBlue} />

      <Text style={[styles.title, { color: textPrimary }]}>Accède à ta musique et tes vidéos</Text>

      <Text style={[styles.subtitle, { color: textSecondary }]}>
        Tuneo a besoin d'accéder à tes fichiers audio et vidéo pour construire ta bibliothèque locale.
      </Text>

      <Pressable onPress={onRequestAccess} style={[styles.button, { backgroundColor: accentBlue }]}>
        <Text style={styles.buttonLabel}>Autoriser l'accès</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  title: { fontSize: 22, fontWeight: '700', textAlign: 'center', marginTop: 24 },
  subtitle: { fontSize: 15, textAlign: 'center', marginTop: 12 },
  button: { marginTop: 32, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 24 },
  buttonLabel: { color: '#FFFFFF', fontWeight: '600' },
});
