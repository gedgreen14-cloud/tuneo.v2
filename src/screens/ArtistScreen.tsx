import React from 'react';
import { GroupedListScreen } from './GroupedListScreen';
import type { Song } from '../media/types';

type Props = {
  songs: Song[];
  currentSong: Song | null;
  isPlaying: boolean;
  onSongClick: (groupSongs: Song[], index: number) => void;
};

/** Onglet Artistes. Portage direct de ArtistScreen.kt (factorisé via GroupedListScreen). */
export function ArtistScreen({ songs, currentSong, isPlaying, onSongClick }: Props) {
  return (
    <GroupedListScreen
      songs={songs}
      currentSong={currentSong}
      isPlaying={isPlaying}
      onSongClick={onSongClick}
      groupBy={(song) => (song.artist.toLowerCase() === '<unknown>' ? '' : song.artist)}
      unknownLabel="Artistes inconnus"
      rowIcon="person"
    />
  );
}
