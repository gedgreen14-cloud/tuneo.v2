import React from 'react';
import { View, Text, Pressable, Modal, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTuneoTheme } from '../theme/useTuneoTheme';

type Props = {
  onDismiss: () => void;
  onPublishToProfile: () => void;
  onSendToFriend: () => void;
};

/** Menu "Partager mon écoute" (Publier sur le profil / Envoyer à un ami). Portage direct de ShareOptionsMenu. */
export function ShareOptionsMenu({ onDismiss, onPublishToProfile, onSendToFriend }: Props) {
  const { background, textPrimary } = useTuneoTheme();

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onDismiss}>
      <Pressable style={styles.scrim} onPress={onDismiss} />
      <View style={[styles.sheet, { backgroundColor: background }]}>
        <Pressable onPress={onPublishToProfile} style={styles.item}>
          <Icon name="share" size={22} color={textPrimary} />
          <Text style={{ color: textPrimary, fontSize: 15, marginLeft: 14 }}>Publier sur ton profil Tuneo</Text>
        </Pressable>
        <Pressable onPress={onSendToFriend} style={styles.item}>
          <Icon name="send" size={22} color={textPrimary} />
          <Text style={{ color: textPrimary, fontSize: 15, marginLeft: 14 }}>Envoyer à un ami</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  sheet: { paddingVertical: 8, paddingBottom: 24, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  item: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14 },
});
