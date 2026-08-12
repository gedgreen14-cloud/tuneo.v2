import { createClient } from '@supabase/supabase-js';
import { supabaseAuthStorage } from './authStorage';

/**
 * Client Supabase unique pour toute l'app (backend du feed social Tuneo).
 * Projet Supabase : "Tuneo" — même projet que la version Kotlin.
 *
 * Équivalent de SupabaseClientProvider.kt. Toujours importer `supabase`
 * depuis ce fichier, jamais recréer de client ailleurs.
 */

const SUPABASE_URL = 'https://cgzfvxqzbpdaqbvqfbsy.supabase.co';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNnemZ2eHF6YnBkYXFidnFmYnN5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU5NjIxMzIsImV4cCI6MjEwMTUzODEzMn0.hztAzwRjvP3SLG3Yyp4QCPkBBnZrF-C1oq5vmGOjUnE';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: supabaseAuthStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});
