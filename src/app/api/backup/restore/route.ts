import { createClient } from '@/lib/supabase/server';
export async function POST(request: Request) {
 if(request.headers.get('origin')!==new URL(request.url).origin)return Response.json({error:'Invalid origin'},{status:403});
 const db=await createClient();
 const {data:{user}}=await db.auth.getUser();
 if(!user)return Response.json({error:'Sign in first'},{status:401});
 try {
 const raw=await request.text();
 if(raw.length>4000000)return Response.json({error:'Backup exceeds size limit'},{status:413});
 const snapshot=JSON.parse(raw);
 const {error}=await db.rpc('job_db_restore',{snapshot});
 if(error)return Response.json({error:'Invalid backup or conflicting records. No changes applied.'},{status:400});
 return Response.json({success:true});
 }catch{return Response.json({error:'Invalid backup'},{status:400});}
}
