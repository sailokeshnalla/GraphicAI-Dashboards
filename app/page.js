'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import PremiumBackground from '@/components/PremiumBackground';
import { ensureProfile } from '@/lib/ensureProfile';

export default function Home() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let mounted = true;

    const routeByRole = async (session) => {
      if (!session) {
        if (mounted) setChecking(false);
        return;
      }

       // store the email in profiles if it isn't there yet
  await ensureProfile(session.user);

      const { data } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', session.user.id)
        .single();
      const role = data?.role || 'contributor';
      router.replace(role === 'admin' ? '/admin' : '/contributor');
    };

    supabase.auth.getSession().then(({ data }) => routeByRole(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => routeByRole(session));

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [router]);

  const signIn = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
  };

  return (
    <main className="screen">
      <PremiumBackground />
      <div className="login-wrap">
        <div className="login-card">
          <h1>GraphicAI</h1>
          <p>Template Contributor &amp; Admin Portal</p>
          {checking ? (
            <p>Loading…</p>
          ) : (
            <button className="google-btn" onClick={signIn}>Continue with Google</button>
          )}
        </div>
      </div>
    </main>
  );
}