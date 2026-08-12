import React from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useTuneoTheme } from '../theme/useTuneoTheme';
import { feedAccentPurple } from '../theme/colors';

export type TuneoTab = 'SONGS' | 'ALBUMS' | 'ARTISTS' | 'PLAYLISTS' | 'FOLDERS';

const TAB_LABELS: Record<TuneoTab, string> = {
  SONGS: 'Chansons',
  ALBUMS: 'Albums',
  ARTISTS: 'Artistes',
  PLAYLISTS: 'Playlists',
  FOLDERS: 'Dossier',
};

const ALL_TABS: TuneoTab[] = ['SONGS', 'ALBUMS', 'ARTISTS', 'PLAYLISTS', 'FOLDERS'];

type Props = {
  selected: TuneoTab;
  onSelect: (tab: TuneoTab) => void;
};

/**
 * Onglets minimalistes de la Bibliothèque : simple texte + fin
 * soulignement violet sous l'onglet actif, sans fond ni pilule.
 *
 * Portage direct de TabsRow.kt.
 */
export function TabsRow({ selected, onSelect }: Props) {
  const { textPrimary, textSecondary } = useTuneoTheme();

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {ALL_TABS.map((tab) => {
        const isSelected = tab === selected;
        return (
          <Pressable key={tab} onPress={() => onSelect(tab)} style={styles.tab}>
            <Text
              style={{
                color: isSelected ? textPrimary : textSecondary,
                fontWeight: isSelected ? '700' : '400',
                fontSize: 14,
              }}
            >
              {TAB_LABELS[tab]}
            </Text>
            <View
              style={[
                styles.underline,
                { width: isSelected ? 24 : 0, backgroundColor: isSelected ? feedAccentPurple : 'transparent' },
              ]}
            />
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { paddingHorizontal: 16, paddingVertical: 8, gap: 20 },
  tab: { alignItems: 'center' },
  underline: { height: 2, borderRadius: 1, marginTop: 6 },
});
