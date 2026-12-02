'use client';
import { useState } from 'react';

export default function BackupPage() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function download() {
    setBusy(true); setMessage('');
    try {
      const response = await fetch('/api/backup', { cache: 'no-store', signal: AbortSignal.timeout(45000) });
      if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw new Error();
      const data = await response.json();
      if (data.format !== 'job-db' || !data.tables) throw new Error();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url; link.download = 'job-db-latest.json';
      document.body.appendChild(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      setMessage('Backup prepared. Check your Downloads folder and keep a safe copy.');
    } catch { setMessage('Could not create a complete backup. Your previous backup is unchanged. Try again.'); }
    finally { setBusy(false); }
  }
  return <section className="mx-auto max-w-2xl space-y-6">
    <header><p className="text-sm font-semibold text-blue-600">YOUR DATA, YOUR CONTROL</p><h1 className="mt-2 text-3xl font-bold tracking-tight">Backup center</h1><p className="mt-2 text-slate-600">Save a complete copy of your career records whenever you want.</p></header>
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
      <h2 className="text-xl font-semibold">Full database export</h2>
      <p className="text-sm text-slate-600">Includes companies, contacts, applications and activities. Each export includes all currently accessible records, not just recent changes.</p>
      <button disabled={busy} onClick={download} className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white disabled:opacity-50">{busy ? 'Preparing backup…' : 'Download complete JSON backup'}</button>
      <p role="status" className="text-sm text-slate-600">{message}</p>
      <p className="text-xs text-slate-500">Your browser may save a numbered copy rather than overwrite the old file. Keep backups private: they contain personal contact information.</p>
    </div>
  </section>;
}
