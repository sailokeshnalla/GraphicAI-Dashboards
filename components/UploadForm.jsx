'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { CATEGORIES, PREVIEW_BUCKET, FILE_BUCKET } from '@/lib/categories';

export default function UploadForm({ user, onUploaded }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0].label);
  const [tags, setTags] = useState('');
  const [fileType, setFileType] = useState('pptx');
  const [previewFile, setPreviewFile] = useState(null);
  const [pptFile, setPptFile] = useState(null);
  const [schemaText, setSchemaText] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  const resetForm = () => {
    setTitle('');
    setTags('');
    setSchemaText('');
    setPreviewFile(null);
    setPptFile(null);
    setFileType('pptx');
  };

  const safeName = (n) => n.replace(/[^a-zA-Z0-9.\-_]/g, '_');

  const handleSubmit = async () => {
    setMsg(null);

    if (!title.trim() || !previewFile || !pptFile) {
      setMsg({ type: 'error', text: 'Title, preview image and PPT file are required.' });
      return;
    }

    let schemaJson = null;
    if (schemaText.trim()) {
      try {
        schemaJson = JSON.parse(schemaText);
      } catch {
        setMsg({ type: 'error', text: 'Schema must be valid JSON.' });
        return;
      }
    }

    setBusy(true);
    try {
      const stamp = Date.now();
      const previewPath = `${category}/${stamp}-${safeName(previewFile.name)}`;
      const filePath = `${category}/${stamp}-${safeName(pptFile.name)}`;

      const up1 = await supabase.storage
        .from(PREVIEW_BUCKET)
        .upload(previewPath, previewFile, { upsert: false });
      if (up1.error) throw up1.error;

      const up2 = await supabase.storage
        .from(FILE_BUCKET)
        .upload(filePath, pptFile, { upsert: false });
      if (up2.error) throw up2.error;

      const previewUrl = supabase.storage.from(PREVIEW_BUCKET).getPublicUrl(previewPath).data.publicUrl;
      const fileUrl = supabase.storage.from(FILE_BUCKET).getPublicUrl(filePath).data.publicUrl;

      const { error: insErr } = await supabase.from('template_queue').insert({
        title: title.trim(),
        category,
        tags: tags.trim() || null,
        preview_image: previewUrl,
        preview_path: previewPath,
        download_url: fileUrl,
        file_path: filePath,
        schema: schemaJson,
        file_type: fileType,
        status: 'pending',
        contributor_id: user.id,
        contributor_email: user.email,
      });
      if (insErr) throw insErr;

      setMsg({ type: 'success', text: 'Template submitted for review.' });
      resetForm();
      onUploaded && onUploaded();
    } catch (e) {
      setMsg({ type: 'error', text: e.message || 'Upload failed.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card glass">
      <h2 className="card-title">Upload a Template</h2>

      {msg && <div className={`msg ${msg.type}`}>{msg.text}</div>}

      <label className="field-label">Title</label>
      <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. 5-Step Horizontal Timeline" />

      <div className="row">
        <div className="col">
          <label className="field-label">Category</label>
          <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c.table} value={c.label}>{c.label}</option>
            ))}
          </select>
        </div>
        <div className="col">
          <label className="field-label">File type</label>
          <select className="input" value={fileType} onChange={(e) => setFileType(e.target.value)}>
            <option value="pptx">pptx</option>
            <option value="ppt">ppt</option>
            <option value="svg">svg</option>
          </select>
        </div>
      </div>

      <label className="field-label">Tags (comma separated)</label>
      <input className="input" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="modern, blue, business" />

      <div className="row">
        <div className="col">
          <label className="field-label">Preview Image</label>
          <input className="input file" type="file" accept="image/*" onChange={(e) => setPreviewFile(e.target.files[0])} />
        </div>
        <div className="col">
          <label className="field-label">PPT File</label>
          <input className="input file" type="file" accept=".pptx,.ppt,.svg" onChange={(e) => setPptFile(e.target.files[0])} />
        </div>
      </div>

      <label className="field-label">Schema (JSON, optional)</label>
      <textarea className="input textarea" rows={6} value={schemaText} onChange={(e) => setSchemaText(e.target.value)} placeholder='{"placeholders": ["title", "step1", "step2"]}' />

      <button className="btn-primary" onClick={handleSubmit} disabled={busy}>
        {busy ? 'Uploading…' : 'Submit for Review'}
      </button>
    </div>
  );
}