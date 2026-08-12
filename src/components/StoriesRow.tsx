import React from 'react';
import { View, Text, Pressable, FlatList, StyleSheet } from 'react-native';
import FastImage from 'react-native-fast-image';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTuneoTheme } from '../theme/useTuneoTheme';
import { feedAccentPurple } from '../theme/colors';
import type { StoryWithProfile } from '../types/models';

const RING_GRADIENTS: [string, string][] = [
  ['#8B5CF6', '#EC4899'], // violet -> rose
  ['#8B5CF6', '#6D28D9'], // violet -> violet foncé
  ['#3B82F6', '#1D4ED8'], // bleu
  ['#EF4444', '#B91C1C'], // rouge
  ['#EC4899', '#DB2777'], // rose
];

// Anneau dédié à "ma" story en cours d'écoute (violet -> rose, comme sur la maquette).
const MY_LISTENING_RING: [string, string] = ['#8B5CF6', '#EC4899'];

type Props = {
  myAvatarUrl: string | null;
  isListeningNow: boolean;
  stories: StoryWithProfile[];
  onAddStoryClick: () => void;
  onMyStoryClick: () => void;
  onStoryClick: (story: StoryWithProfile) => void;
};

/**
 * Bandeau horizontal de stories en haut du feed. Portage direct de
 * StoriesRow.kt.
 */
export function StoriesRow({ myAvatarUrl, isListeningNow, stories, onAddStoryClick, onMyStoryClick, onStoryClick }: Props) {
  // "En écoute" (ma story) n'est injectée dans la liste que si applicable,
  // pour garder un seul FlatList plutôt que de la logique conditionnelle éclatée.
  const leadingItems = isListeningNow ? ['add', 'my-listening'] as const : ['add'] as const;

  return (
    <FlatList
      horizontal
      showsHorizontalScrollIndicator={false}
      data={stories}
      keyExtractor={(item) => item.profile.id}
      contentContainerStyle={styles.rowPadding}
      ListHeaderComponent={
        <View style={styles.row}>
          {leadingItems.map((kind) =>
            kind === 'add' ? (
              <AddStoryItem key="add" onPress={onAddStoryClick} />
            ) : (
              <MyListeningStoryItem key="my-listening" avatarUrl={myAvatarUrl} onPress={onMyStoryClick} />
            ),
          )}
        </View>
      }
      renderItem={({ item }) => {
        const ring = RING_GRADIENTS[hashUsername(item.profile.username) % RING_GRADIENTS.length];
        return (
          <StoryItem
            username={item.profile.username}
            avatarUrl={item.profile.avatar_url}
            ringColors={ring}
            onPress={() => onStoryClick(item)}
          />
        );
      }}
    />
  );
}

function AddStoryItem({ onPress }: { onPress: () => void }) {
  const { feedTextSecondary } = useTuneoTheme();

  return (
    <Pressable onPress={onPress} style={styles.itemColumn}>
      <View style={[styles.ringCircle, styles.addBorder]}>
        <Icon name="add" size={22} color="#FFFFFF" />
      </View>
      <Text style={[styles.caption, { color: feedTextSecondary }]} numberOfLines={1}>
        Votre story
      </Text>
    </Pressable>
  );
}

/** Ma propre story, affichée avec le label "En écoute" (pas mon pseudo) + égaliseur en overlay. */
function MyListeningStoryItem({ avatarUrl, onPress }: { avatarUrl: string | null; onPress: () => void }) {
  const { feedTextPrimary } = useTuneoTheme();

  return (
    <Pressable onPress={onPress} style={styles.itemColumn}>
      <LinearGradient colors={MY_LISTENING_RING} style={styles.gradientRing}>
        <View style={styles.avatarInner}>
          <FastImage source={{ uri: avatarUrl ?? undefined }} style={StyleSheet.absoluteFill} />
          <View style={styles.listeningOverlay}>
            <Icon name="equalizer" size={16} color="#FFFFFF" />
          </View>
        </View>
      </LinearGradient>
      <Text style={[styles.caption, styles.captionBold, { color: feedTextPrimary }]} numberOfLines={1}>
        En écoute
      </Text>
    </Pressable>
  );
}

function StoryItem({
  username,
  avatarUrl,
  ringColors,
  onPress,
}: {
  username: string;
  avatarUrl: string | null;
  ringColors: [string, string];
  onPress: () => void;
}) {
  const { feedTextPrimary } = useTuneoTheme();

  return (
    <Pressable onPress={onPress} style={styles.itemColumn}>
      <LinearGradient colors={ringColors} style={styles.gradientRing}>
        <View style={styles.avatarInner}>
          <FastImage source={{ uri: avatarUrl ?? undefined }} style={StyleSheet.absoluteFill} />
        </View>
      </LinearGradient>
      <Text style={[styles.caption, styles.captionBold, { color: feedTextPrimary }]} numberOfLines={1}>
        @{username}
      </Text>
    </Pressable>
  );
}

/** Équivalent simple de username.hashCode() côté Kotlin, pour varier l'anneau de couleur. */
function hashUsername(username: string): number {
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    hash = (hash * 31 + username.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

const styles = StyleSheet.create({
  rowPadding: { paddingHorizontal: 16, paddingVertical: 8 },
  row: { flexDirection: 'row', gap: 16, marginRight: 16 },
  itemColumn: { width: 58, alignItems: 'center', marginRight: 16 },
  ringCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBorder: { borderWidth: 2, borderColor: feedAccentPurple },
  gradientRing: { width: 56, height: 56, borderRadius: 28, padding: 3, alignItems: 'center', justifyContent: 'center' },
  avatarInner: { width: '100%', height: '100%', borderRadius: 25, overflow: 'hidden' },
  listeningOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  caption: { fontSize: 11, marginTop: 6 },
  captionBold: { fontWeight: '500' },
});
