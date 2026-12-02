import { createClient } from '@/lib/supabase/server';
export const dynamic = 'force-dynamic';
export async function GET() {
 const db = await createClient();
 const {data:{user},error:authError}=await db.auth.getUser();
 if(authError||!user)return Response.json({error:'Sign in first.'},{status:401});
 const {data,error}=await db.rpc('job_db_snapshot');
 if(error||!data)return Response.json({error:'Backup failed. Try again.'},{status:503});
 return new Response(JSON.stringify(data,null,2),{headers:{'Content-Type':'application/json','Content-Disposition':'attachment; filename="job-db-latest.json"','Cache-Control':'private, no-store'}});
}
