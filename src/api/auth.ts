import { supabase } from './supabaseClient';
import type { Profile } from '../types/models';

/**
 * Gère la création de compte (pseudo + mot de passe + photo de profil) et
 * la connexion. Supabase Auth attend un e-mail : on en dérive un en
 * interne à partir du pseudo, l'utilisateur ne voit et ne saisit jamais
 * que son pseudo.
 *
 * Portage direct de AuthRepository.kt.
 */

function emailFor(username: string): string {
  const cleaned = username.trim().toLowerCase().replace(/[^a-z0-9_.]/g, '');
  return `${cleaned}@tuneo.local`;
}

/** true si une session valide existe déjà. */
export async function isAuthenticated(): Promise<boolean> {
  const { data } = await supabase.auth.getSession();
  return data.session != null;
}

export async function getCurrentUserId(): Promise<string | null> {
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

export async function isUsernameTaken(username: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id')
    .eq('username', username);

  if (error) throw error;
  return (data?.length ?? 0) > 0;
}

type SignUpResult = { success: true } | { success: false; error: string };

/** Crée le compte, uploade la photo de profil si fournie, puis crée la ligne `profiles`. */
export async function signUp(
  username: string,
  password: string,
  avatarFile: { uri: string; type: string; name: string } | null,
): Promise<SignUpResult> {
  try {
    if (await isUsernameTaken(username)) {
      return { success: false, error: 'Ce pseudo est déjà pris.' };
    }

    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email: emailFor(username),
      password,
    });
    if (signUpError) return { success: false, error: signUpError.message };

    const userId = signUpData.user?.id;
    if (!userId) {
      return { success: false, error: 'Compte créé mais session introuvable.' };
    }

    let avatarUrl: string | null = null;
    if (avatarFile) {
      const path = `${userId}/avatar.jpg`;
      const response = await fetch(avatarFile.uri);
      const blob = await response.blob();

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(path, blob, { upsert: true, contentType: avatarFile.type });
      if (uploadError) return { success: false, error: uploadError.message };

      avatarUrl = supabase.storage.from('avatars').getPublicUrl(path).data.publicUrl;
    }

    const newProfile: Partial<Profile> = { id: userId, username, avatar_url: avatarUrl };
    const { error: insertError } = await supabase.from('profiles').insert(newProfile);
    if (insertError) return { success: false, error: insertError.message };

    return { success: true };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : 'Erreur inconnue.' };
  }
}

export async function signIn(username: string, password: string): Promise<SignUpResult> {
  const { error } = await supabase.auth.signInWithPassword({
    email: emailFor(username),
    password,
  });
  if (error) return { success: false, error: error.message };
  return { success: true };
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
}

export async function currentProfile(): Promise<Profile | null> {
  const userId = await getCurrentUserId();
  if (!userId) return null;

  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error) throw error;
  return data as Profile | null;
}
