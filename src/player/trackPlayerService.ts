import TrackPlayer, { Event } from 'react-native-track-player';
import { usePlayerStore } from './usePlayerStore';

/**
 * Service enregistré auprès de react-native-track-player pour tourner en
 * fond (notification, écran éteint, Bluetooth). Équivalent de
 * PlaybackService.kt.
 *
 * Ce fichier ne fait qu'une chose : écouter les événements natifs
 * (changement de piste, action notification) et garder le store Zustand
 * synchronisé. La logique de lecture elle-même vit dans usePlayerStore.ts.
 */
module.exports = async function trackPlayerService() {
  TrackPlayer.addEventListener(Event.RemotePlay, () => TrackPlayer.play());
  TrackPlayer.addEventListener(Event.RemotePause, () => TrackPlayer.pause());
  TrackPlayer.addEventListener(Event.RemoteNext, () => TrackPlayer.skipToNext());
  TrackPlayer.addEventListener(Event.RemotePrevious, () => TrackPlayer.skipToPrevious());
  TrackPlayer.addEventListener(Event.RemoteSeek, (event) => TrackPlayer.seekTo(event.position));

  TrackPlayer.addEventListener(Event.PlaybackActiveTrackChanged, async (event) => {
    if (event.index != null) {
      usePlayerStore.setState({ currentIndex: event.index });
    }
  });
};
