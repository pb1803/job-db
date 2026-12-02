import { createClient } from '@/lib/supabase/server';
export const dynamic = 'force-dynamic';
export async function GET() {
  const db = await createClient();
  const { data: { user }, error: authError } = await db.auth.getUser();
  if (authError || !user) return Response.json({ error: 'Sign in first.' }, { status: 401 });
  const tables = ['companies', 'employees', 'applications', 'activities'] as const;
  try {
    const entries = await Promise.all(tables.map(async (table) => {
      const rows: unknown[] = [];
      for (let offset = 0; ; offset += 500) {
        const { data, error } = await db.from(table).select('*').order('id').range(offset, offset + 499);
        if (error) throw new Error('Unable to export ' + table);
        rows.push(...(data ?? []));
        if (!data || data.length < 500) break;
      }
      return [table, rows] as const;
    }));
    return new Response(JSON.stringify({ format: 'job-db', version: 1, exportedAt: new Date().toISOString(), tables: Object.fromEntries(entries) }, null, 2), {
      headers: { 'Content-Type': 'application/json', 'Content-Disposition': 'attachment; filename="job-db-latest.json"', 'Cache-Control': 'private, no-store' }
    });
  } catch {
    return Response.json({ error: 'Backup failed. No partial backup was generated. Please retry.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
