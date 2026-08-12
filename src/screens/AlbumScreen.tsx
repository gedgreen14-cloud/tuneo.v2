import React from 'react';
import { GroupedListScreen } from './GroupedListScreen';
import type { Song } from '../media/types';

type Props = {
  songs: Song[];
  currentSong: Song | null;
  isPlaying: boolean;
  onSongClick: (groupSongs: Song[], index: number) => void;
};

/** Onglet Albums. Portage direct de AlbumScreen.kt (factorisé via GroupedListScreen). */
export function AlbumScreen({ songs, currentSong, isPlaying, onSongClick }: Props) {
  return (
    <GroupedListScreen
      songs={songs}
      currentSong={currentSong}
      isPlaying={isPlaying}
      onSongClick={onSongClick}
      groupBy={(song) => song.album}
      unknownLabel="Album inconnu"
      rowIcon="album"
    />
  );
}
