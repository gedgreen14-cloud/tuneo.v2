import React from 'react';
import { TextInput, View, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { feedAccentPurple, feedPillBackground, feedTextPrimaryDark, feedTextSecondaryDark } from '../theme/colors';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  iconName: string;
  secureTextEntry?: boolean;
};

/**
 * Champ de saisie stylé commun aux écrans Login et SignUp. Extrait en
 * composant partagé (au lieu d'être dupliqué dans chaque écran comme
 * TuneoTextField l'était dans SignUpScreen.kt) pour respecter la règle
 * "jamais écrit en double".
 *
 * Ces deux écrans gardent un rendu fixe (fond noir, voir Color.kt côté
 * Kotlin), donc les couleurs sont prises directement, pas via useTuneoTheme.
 */
export function TuneoTextField({ value, onChangeText, placeholder, iconName, secureTextEntry }: Props) {
  return (
    <View style={styles.container}>
      <Icon name={iconName} size={20} color={feedTextSecondaryDark} style={styles.icon} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={feedTextSecondaryDark}
        secureTextEntry={secureTextEntry}
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: feedPillBackground,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'transparent',
    paddingHorizontal: 14,
    height: 52,
  },
  icon: { marginRight: 10 },
  input: { flex: 1, color: feedTextPrimaryDark, fontSize: 15 },
});
