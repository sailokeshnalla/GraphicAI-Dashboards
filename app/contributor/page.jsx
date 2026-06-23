'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import PremiumBackground from '@/components/PremiumBackground';
import Navbar from '@/components/Navbar';
import UploadForm from '@/components/UploadForm';
import { ensureProfile } from '@/lib/ensureProfile';

export default function ContributorPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadSubs = async (uid) => {
    const { data } = await supabase
      .from('template_queue')
      .select('*')
      .eq('contributor_id', uid)
      .order('created_at', { ascending: false });
    setSubs(data || []);
  };

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session) {
        router.replace('/');
        return;
      }
      setUser(data.session.user);
      await ensureProfile(data.session.user);  
      await loadSubs(data.session.user.id);
      setLoading(false);
    });
  }, [router]);

  if (loading) {
    return (
      <main className="screen">
        <PremiumBackground />
        <div className="center-screen">Loading…</div>
      </main>
    );
  }

  return (
    <main className="screen app">
      <PremiumBackground />
      <div className="content">
        <Navbar email={user.email} role="contributor" />
        <div className="container">
          <UploadForm user={user} onUploaded={() => loadSubs(user.id)} />

          <div className="card glass">
            <h2 className="card-title">My Submissions</h2>
            {subs.length === 0 ? (
              <div className="empty">No submissions yet.</div>
            ) : (
              <div className="sub-list">
                {subs.map((s) => (
                  <div className="sub-row" key={s.id}>
                    <div>
                      <strong>{s.title}</strong>
                      <div className="t-meta">{s.category} · {s.file_type}</div>
                    </div>
                    <span className={`status ${s.status}`}>{s.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}