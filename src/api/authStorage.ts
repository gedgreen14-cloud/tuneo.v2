import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Le SDK JS Supabase attend un storage avec cette forme (comme
 * localStorage côté web). AsyncStorage la fournit déjà quasiment telle
 * quelle, ce fichier fait juste le lien.
 */
export const supabaseAuthStorage = {
  getItem: (key: string) => AsyncStorage.getItem(key),
  setItem: (key: string, value: string) => AsyncStorage.setItem(key, value),
  removeItem: (key: string) => AsyncStorage.removeItem(key),
};
