import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
export default async function Search({searchParams}:{searchParams:Promise<{q?:string}>}) {
 const q=(await searchParams).q?.trim().slice(0,100)??'';
 const db=await createClient();
 const term='%'+q.replace(/[\\%_]/g,'\\$&')+'%';
 const results=q?await Promise.all([db.from('companies').select('id,name').ilike('name',term).limit(50),db.from('employees').select('id,name,job_title').ilike('name',term).limit(50),db.from('applications').select('id,company_id,job_title').ilike('job_title',term).limit(50)]):null;
 if(results?.some(r=>r.error))throw new Error('Search failed');
 return <section className="space-y-5"><h1 className="text-3xl font-bold">Search workspace</h1><form className="flex gap-2"><input name="q" defaultValue={q} placeholder="Company, contact or job title" className="min-w-0 flex-1 rounded-xl border border-slate-300 p-3"/><button className="rounded-xl bg-blue-600 px-4 text-white">Search</button></form>{results&&<div className="space-y-4">{results[0].data?.map(r=><Link key={r.id} href={'/companies/'+r.id} className="block rounded-xl border p-4">Company · {r.name}</Link>)}{results[1].data?.map(r=><Link key={r.id} href={'/employees/'+r.id} className="block rounded-xl border p-4">Contact · {r.name} · {r.job_title}</Link>)}{results[2].data?.map(r=><Link key={r.id} href={'/companies/'+r.company_id} className="block rounded-xl border p-4">Application · {r.job_title}</Link>)}{results.every(r=>!r.data?.length)&&<p>No matching records.</p>}</div>}</section>;
}
