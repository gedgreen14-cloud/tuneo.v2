import { useEffect, useState, useCallback } from 'react';
import { PermissionsAndroid, Platform } from 'react-native';

/**
 * Demande READ_MEDIA_AUDIO + READ_MEDIA_VIDEO (Android 13+, API 33) ou
 * READ_EXTERNAL_STORAGE (Android < 13). Équivalent de mediaPermissions()
 * + le launcher de permission dans MainActivity.kt.
 */
export function useMediaPermission() {
  const [granted, setGranted] = useState(false);

  const permissionsToRequest = () =>
    Platform.Version >= 33
      ? [PermissionsAndroid.PERMISSIONS.READ_MEDIA_AUDIO, PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO]
      : [PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE];

  const checkPermission = useCallback(async () => {
    const results = await Promise.all(permissionsToRequest().map((p) => PermissionsAndroid.check(p)));
    setGranted(results.every(Boolean));
  }, []);

  useEffect(() => {
    checkPermission();
  }, [checkPermission]);

  async function requestPermission() {
    const results = await PermissionsAndroid.requestMultiple(permissionsToRequest());
    const allGranted = Object.values(results).every((r) => r === PermissionsAndroid.RESULTS.GRANTED);
    setGranted(allGranted);
  }

  return { granted, requestPermission };
}
