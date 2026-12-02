'use client';
import { useState } from 'react';

export default function BackupPage() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function download(mode: 'json' | 'csv' | 'replace' = 'json') {
    setBusy(true); setMessage('');
    type Handle = { createWritable(): Promise<{write(data: Blob): Promise<void>; close(): Promise<void>}> };
    let handle: Handle | undefined;
    try {
      if (mode === 'replace') {
        const picker = (window as unknown as {showSaveFilePicker?: (options: unknown) => Promise<Handle>}).showSaveFilePicker;
        if (!picker) { setMessage('File replacement is not supported by this browser. Use Download instead.'); return; }
        handle = await picker.call(window, {suggestedName:'job-db-latest.json',types:[{description:'JSON backup',accept:{'application/json':['.json']}}]});
      }
      const response = await fetch('/api/backup', { cache: 'no-store', signal: AbortSignal.timeout(45000) });
      if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw new Error();
      const data = await response.json();
      if (data.format !== 'job-db' || !data.tables) throw new Error();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      if (handle) {
        const writer = await handle.createWritable(); await writer.write(blob); await writer.close();
        setMessage('Backup saved to the selected file.'); return;
      }
      if (mode === 'csv') {
        const escape = (value: unknown) => {
          let s = value == null ? '' : String(value);
          if (/^[=+@\\-\\t\\r]/.test(s)) s = "'" + s;
          return '"' + s.replaceAll('"','""') + '"';
        };
        for (const [table, records] of Object.entries(data.tables) as [string, Record<string, unknown>[]][]) {
          const keys = Array.from(new Set(records.flatMap(row=>Object.keys(row))));
          const csv = [keys.map(escape).join(','), ...records.map(row=>keys.map(k=>escape(row[k])).join(','))].join('\\r\\n');
          const url = URL.createObjectURL(new Blob(['\\uFEFF',csv],{type:'text/csv;charset=utf-8'}));
          const a = document.createElement('a'); a.href=url; a.download=table+'.csv'; a.click(); setTimeout(()=>URL.revokeObjectURL(url),10000);
        }
        setMessage('CSV exports prepared. Allow multiple downloads if prompted.'); return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url; link.download = 'job-db-latest.json';
      document.body.appendChild(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      setMessage('Backup prepared. Check your Downloads folder and keep a safe copy.');
    } catch { setMessage('Could not create a complete backup. Your previous backup is unchanged. Try again.'); }
    finally { setBusy(false); }
  }
  async function restore(file: File) {
    if (!window.confirm('Import missing records from this backup? Existing records will not be overwritten.')) return;
    setBusy(true); setMessage('');
    try {
      const response = await fetch('/api/backup/restore', {method:'POST',headers:{'Content-Type':'application/json'},body:await file.text()});
      if(!response.ok) throw new Error();
      setMessage('Backup imported. Existing records were preserved.');
    } catch {setMessage('Import failed. No partial import was saved.');}
    finally {setBusy(false);}
  }
  return <section className="mx-auto max-w-2xl space-y-6">
    <header><p className="text-sm font-semibold text-blue-600">YOUR DATA, YOUR CONTROL</p><h1 className="mt-2 text-3xl font-bold tracking-tight">Backup center</h1><p className="mt-2 text-slate-600">Save a complete copy of your career records whenever you want.</p></header>
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
      <h2 className="text-xl font-semibold">Full database export</h2>
      <p className="text-sm text-slate-600">Includes companies, contacts, applications and activities. Each export includes all currently accessible records, not just recent changes.</p>
      <button disabled={busy} onClick={()=>download()} className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white disabled:opacity-50">{busy ? 'Preparing backup…' : 'Download complete JSON backup'}</button>
      <button disabled={busy} onClick={()=>download('replace')} className="w-full rounded-xl border border-slate-300 px-5 py-3 font-semibold">Save or replace backup file</button>
      <button disabled={busy} onClick={()=>download('csv')} className="w-full rounded-xl border border-slate-300 px-5 py-3 font-semibold">Export CSV tables for Excel / Google Sheets</button>
      <p role="status" className="text-sm text-slate-600">{message}</p>
      <p className="text-xs text-slate-500">Your browser may save a numbered copy rather than overwrite the old file. Keep backups private: they contain personal contact information.</p>
    </div>
  <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3"><h2 className="text-xl font-semibold">Restore missing records</h2><p className="text-sm text-slate-600">Choose a Job DB JSON backup. Existing IDs are skipped, never overwritten.</p><input type="file" accept=".json,application/json" disabled={busy} onChange={e=>{const file=e.target.files?.[0];if(file)void restore(file);e.target.value='';}} className="block w-full text-sm"/></div>
  </section>;
}
