import React from 'react';
import { GroupedListScreen } from './GroupedListScreen';
import type { Song } from '../media/types';

type Props = {
  songs: Song[];
  currentSong: Song | null;
  isPlaying: boolean;
  onSongClick: (groupSongs: Song[], index: number) => void;
};

/**
 * Onglet Dossiers : regroupe les morceaux par leur dossier réel sur le
 * stockage (Song.folderPath), avec leur vrai nom (dernier segment du
 * chemin) plutôt que le chemin complet.
 *
 * Portage direct de FolderScreen.kt (factorisé via GroupedListScreen).
 */
export function FolderScreen({ songs, currentSong, isPlaying, onSongClick }: Props) {
  return (
    <GroupedListScreen
      songs={songs}
      currentSong={currentSong}
      isPlaying={isPlaying}
      onSongClick={onSongClick}
      groupBy={(song) => song.folderPath}
      unknownLabel="Autres"
      rowIcon="folder"
      displayLabel={(rawPath) => rawPath.replace(/\/+$/, '').split('/').pop() || rawPath}
    />
  );
}
