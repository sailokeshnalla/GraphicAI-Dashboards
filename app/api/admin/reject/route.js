import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireAdmin } from '@/lib/requireAdmin';
import { PREVIEW_BUCKET, FILE_BUCKET } from '@/lib/categories';

export async function POST(req) {
  const auth = await requireAdmin(req);
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { id } = await req.json();
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

  const { data: row, error: rErr } = await supabaseAdmin
    .from('template_queue')
    .select('*')
    .eq('id', id)
    .single();
  if (rErr || !row) return NextResponse.json({ error: 'Template not found' }, { status: 404 });

  // Delete the uploaded files from both buckets
  if (row.preview_path) await supabaseAdmin.storage.from(PREVIEW_BUCKET).remove([row.preview_path]);
  if (row.file_path) await supabaseAdmin.storage.from(FILE_BUCKET).remove([row.file_path]);

  // Remove from the queue
  const { error: delErr } = await supabaseAdmin.from('template_queue').delete().eq('id', id);
  if (delErr) return NextResponse.json({ error: delErr.message }, { status: 500 });

  return NextResponse.json({ ok: true });
}