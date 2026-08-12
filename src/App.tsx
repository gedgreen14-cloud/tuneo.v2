import React, { useEffect } from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { setupPlayer } from './player/setupPlayer';
import { RootNavigator } from './navigation/RootNavigator';

export default function App() {
  useEffect(() => {
    setupPlayer();
  }, []);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }}>
        <RootNavigator />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
