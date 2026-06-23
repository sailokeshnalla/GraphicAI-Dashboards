'use client';

import { supabase } from '@/lib/supabaseClient';

export default function Navbar({ email, role }) {
  const signOut = async () => {
    await supabase.auth.signOut();
    window.location.href = '/';
  };

  return (
    <header className="navbar glass">
      <div className="brand">
        GraphicAI <span className="role-tag">{role === 'admin' ? 'Admin' : 'Contributor'}</span>
      </div>
      <div className="nav-right">
        <span className="nav-email">{email}</span>
        <button className="btn-ghost" onClick={signOut}>Sign out</button>
      </div>
    </header>
  );
}