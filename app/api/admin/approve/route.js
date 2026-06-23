import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireAdmin } from '@/lib/requireAdmin';
import { tableForCategory } from '@/lib/categories';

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

  const table = tableForCategory(row.category);
  if (!table) return NextResponse.json({ error: `Unknown category: ${row.category}` }, { status: 400 });

  // Insert into the live category table (files stay in the buckets)
  const { error: insErr } = await supabaseAdmin.from(table).insert({
    title: row.title,
    category: row.category,
    preview_image: row.preview_image,
    download_url: row.download_url,
    tags: row.tags,
    schema: row.schema,
    file_type: row.file_type,
  });
  if (insErr) return NextResponse.json({ error: insErr.message }, { status: 500 });

  // Remove from the queue
  const { error: delErr } = await supabaseAdmin.from('template_queue').delete().eq('id', id);
  if (delErr) return NextResponse.json({ error: delErr.message }, { status: 500 });

  return NextResponse.json({ ok: true });
}