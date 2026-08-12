import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTuneoTheme } from '../theme/useTuneoTheme';
import { feedAccentPurple } from '../theme/colors';
import { ALL_DESTINATIONS, DESTINATION_LABELS, DESTINATION_ICONS, TuneoDestination } from './types';

type Props = {
  selected: TuneoDestination;
  onSelect: (destination: TuneoDestination) => void;
};

/** Barre de navigation du bas, toujours visible sur l'écran principal. Portage direct de BottomNavBar.kt. */
export function BottomNavBar({ selected, onSelect }: Props) {
  const { background, textSecondary } = useTuneoTheme();

  return (
    <View style={[styles.row, { backgroundColor: background }]}>
      {ALL_DESTINATIONS.map((destination) => {
        const isSelected = destination === selected;
        return (
          <Pressable key={destination} onPress={() => onSelect(destination)} style={styles.item}>
            <Icon name={DESTINATION_ICONS[destination]} size={24} color={isSelected ? feedAccentPurple : textSecondary} />
            <Text style={{ color: isSelected ? feedAccentPurple : textSecondary, fontSize: 10, marginTop: 2 }}>
              {DESTINATION_LABELS[destination]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', paddingVertical: 8, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(128,128,128,0.2)' },
  item: { flex: 1, alignItems: 'center' },
});
