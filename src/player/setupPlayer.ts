import TrackPlayer, { Capability, AppKilledPlaybackBehavior } from 'react-native-track-player';

/**
 * Initialise react-native-track-player une seule fois au démarrage de
 * l'app (appelé depuis App.tsx). Définit les boutons visibles sur la
 * notification/lockscreen et le comportement quand l'app est tuée.
 */
export async function setupPlayer(): Promise<void> {
  await TrackPlayer.setupPlayer();

  await TrackPlayer.updateOptions({
    android: {
      appKilledPlaybackBehavior: AppKilledPlaybackBehavior.StopPlaybackAndRemoveNotification,
    },
    capabilities: [
      Capability.Play,
      Capability.Pause,
      Capability.SkipToNext,
      Capability.SkipToPrevious,
      Capability.SeekTo,
    ],
    compactCapabilities: [Capability.Play, Capability.Pause, Capability.SkipToNext],
  });
}
