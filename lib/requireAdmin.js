import { supabaseAdmin } from '@/lib/supabaseAdmin';

// Reads the Bearer token sent by the admin page, verifies the user,
// and checks that their profile role is "admin".
export async function requireAdmin(req) {
  const header = req.headers.get('authorization') || '';
  const token = header.replace('Bearer ', '').trim();
  if (!token) return { error: 'No token', status: 401 };

  const { data: userData, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !userData?.user) return { error: 'Invalid session', status: 401 };

  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('role')
    .eq('id', userData.user.id)
    .single();

  if (profile?.role !== 'admin') return { error: 'Not authorized', status: 403 };

  return { user: userData.user };
}