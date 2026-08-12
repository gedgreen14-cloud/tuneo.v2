import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTuneoTheme } from '../theme/useTuneoTheme';

type Props = {
  label: string;
};

/** Écran d'attente pour une fonctionnalité pas encore construite. Portage direct de PlaceholderScreen.kt. */
export function PlaceholderScreen({ label }: Props) {
  const { background, textSecondary } = useTuneoTheme();

  return (
    <View style={[styles.container, { backgroundColor: background }]}>
      <Icon name="construction" size={48} color={textSecondary} />
      <Text style={[styles.label, { color: textSecondary }]}>{label} — bientôt disponible</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  label: { fontSize: 16, marginTop: 16 },
});
