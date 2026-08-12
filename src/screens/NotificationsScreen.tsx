import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, FlatList, ActivityIndicator, StyleSheet } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useTuneoTheme } from '../theme/useTuneoTheme';
import { feedAccentPurple } from '../theme/colors';
import { fetchNotifications, markAllAsRead } from '../api/notifications';
import type { NotificationWithActor, NotificationType } from '../types/models';

type Props = {
  userId: string;
  onNotificationClick: (item: NotificationWithActor) => void;
};

const LABELS: Record<NotificationType, (username: string) => string> = {
  like: (u) => `${u} a aimé ta publication`,
  comment: (u) => `${u} a commenté ta publication`,
  follow: (u) => `${u} a commencé à te suivre`,
  share: (u) => `${u} a partagé ta publication`,
};

/**
 * Écran Notifications : like, comment, follow, share, chacun avec son
 * libellé en une phrase courte. Marque tout comme lu à l'ouverture.
 *
 * Portage direct de NotificationsScreen.kt.
 */
export function NotificationsScreen({ userId, onNotificationClick }: Props) {
  const { background, textPrimary, textSecondary } = useTuneoTheme();
  const [notifications, setNotifications] = useState<NotificationWithActor[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setNotifications(await fetchNotifications(userId));
      setIsLoading(false);
      await markAllAsRead(userId);
    })();
  }, [userId]);

  return (
    <View style={[styles.container, { backgroundColor: background }]}>
      <Text style={[styles.title, { color: textPrimary }]}>Notifications</Text>

      {isLoading ? (
        <View style={styles.centerFill}>
          <ActivityIndicator color={feedAccentPurple} />
        </View>
      ) : notifications.length === 0 ? (
        <View style={styles.centerFill}>
          <Text style={{ color: textSecondary, fontSize: 14 }}>Aucune notification pour le moment</Text>
        </View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.notification.id}
          ItemSeparatorComponent={() => <View style={[styles.divider, { backgroundColor: `${textSecondary}1A` }]} />}
          renderItem={({ item }) => (
            <Pressable onPress={() => onNotificationClick(item)} style={styles.row}>
              <FastImage source={{ uri: item.actor.avatar_url ?? undefined }} style={styles.avatar} />
              <Text style={{ color: textPrimary, fontSize: 14, flex: 1, marginLeft: 12 }}>
                {(LABELS[item.notification.type] ?? ((u: string) => `${u} a interagi avec ton contenu`))(item.actor.username)}
              </Text>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: { fontSize: 24, fontWeight: '700', padding: 16 },
  centerFill: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: feedAccentPurple },
  divider: { height: 1 },
});
