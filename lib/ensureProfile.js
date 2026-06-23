import { supabase } from '@/lib/supabaseClient';

// Creates a profile row for this user if one doesn't already exist.
// ignoreDuplicates = true means it will NOT overwrite an existing row,
// so an admin's role is never reset back to 'contributor'.
export async function ensureProfile(user) {
  if (!user) return;
  await supabase
    .from('profiles')
    .upsert(
      { id: user.id, email: user.email },
      { onConflict: 'id', ignoreDuplicates: true }
    );
}