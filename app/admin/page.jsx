'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import PremiumBackground from '@/components/PremiumBackground';
import Navbar from '@/components/Navbar';

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState(null);

  const loadPending = async (tk) => {
    const res = await fetch('/api/admin/pending', {
      headers: { Authorization: `Bearer ${tk}` },
    });
    const json = await res.json();
    setItems(json.items || []);
  };

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session) {
        router.replace('/');
        return;
      }
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.session.user.id)
        .single();

      if (profile?.role !== 'admin') {
        router.replace('/contributor');
        return;
      }
      setUser(data.session.user);
      setToken(data.session.access_token);
      await loadPending(data.session.access_token);
      setLoading(false);
    });
  }, [router]);

  const act = async (id, action) => {
    setWorkingId(id);
    try {
      const res = await fetch(`/api/admin/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        setItems((prev) => prev.filter((x) => x.id !== id));
      } else {
        const j = await res.json();
        alert(j.error || 'Action failed');
      }
    } finally {
      setWorkingId(null);
    }
  };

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
        <Navbar email={user.email} role="admin" />
        <div className="container">
          <div className="card glass">
            <h2 className="card-title">Pending Templates ({items.length})</h2>
            {items.length === 0 && <div className="empty">Nothing waiting for review.</div>}
          </div>

          <div className="grid">
            {items.map((t) => (
              <div className="t-card glass" key={t.id}>
                {t.preview_image && <img src={t.preview_image} alt={t.title} />}
                <div className="t-body">
                  <h3>{t.title}</h3>
                  <div className="t-meta">{t.category} · {t.file_type}</div>
                  <div className="t-meta">by {t.contributor_email}</div>

                  <div style={{ marginTop: 8 }}>
                    {(t.tags || '').split(',').filter(Boolean).map((tag) => (
                      <span className="chip" key={tag}>{tag.trim()}</span>
                    ))}
                  </div>

                  {t.download_url && (
                    <a className="dl-link" href={t.download_url} target="_blank" rel="noreferrer">
                      ↓ Download PPT
                    </a>
                  )}

                  {t.schema && (
                    <details style={{ marginTop: 10 }}>
                      <summary className="t-meta">View schema</summary>
                      <pre style={{ fontSize: 12, overflow: 'auto', marginTop: 6 }}>
                        {JSON.stringify(t.schema, null, 2)}
                      </pre>
                    </details>
                  )}

                  <div className="t-actions">
                    <button className="btn-approve" disabled={workingId === t.id} onClick={() => act(t.id, 'approve')}>
                      {workingId === t.id ? '…' : 'Approve'}
                    </button>
                    <button className="btn-reject" disabled={workingId === t.id} onClick={() => act(t.id, 'reject')}>
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}