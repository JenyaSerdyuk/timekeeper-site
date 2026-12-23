// POST /api/poll  {poll,voter}            -> the results, only for a browser that has voted: {voted:true,mine,people,counts} or {voted:false}
//                 {poll,voter,options:[]} -> saves the vote (one row per browser, a new vote replaces the old one) and answers with the results
// The answer is read back from the database after the write: no row, no "voted". Other people's rows are never returned, only the totals.
// Bindings: VOTES (D1, schema db/poll.sql), LIMITER (rate limit), POLL_ORIGINS (addresses of the site, with commas).
export const POLLS={likes_1:7}; // how many answers each poll has: option_01 … option_07. Six answers = 6
const MAX=2048, UUID4=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const id=n=>'option_'+String(n).padStart(2,'0');
const sha=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,'0')).join('');

export async function onRequest({request,env}){
 const origin=request.headers.get('Origin')||'', own=new URL(request.url).origin, allowed=origin===own||String(env.POLL_ORIGINS||'').split(',').map(x=>x.trim()).filter(Boolean).includes(origin);
 const head={'Cache-Control':'no-store','Vary':'Origin',...(allowed?{'Access-Control-Allow-Origin':origin}:{})}, reply=(status,data={error:status})=>Response.json(data,{status,headers:head});
 if(!allowed) return reply(403);
 if(request.method==='OPTIONS') return new Response(null,{status:204,headers:{...head,'Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'content-type','Access-Control-Max-Age':'86400'}});
 if(request.method!=='POST') return reply(405);
 if((request.headers.get('content-type')||'').split(';')[0].trim().toLowerCase()!=='application/json') return reply(415);
 if(!env.VOTES) return reply(503);
 try{
  if(env.LIMITER&&!(await env.LIMITER.limit({key:'poll '+(request.headers.get('CF-Connecting-IP')||'unknown')})).success) return reply(429);
  if(+request.headers.get('content-length')>MAX) return reply(413);
  const raw=await request.text(); if(raw.length>MAX) return reply(413);
  let p; try{ p=JSON.parse(raw) }catch{ return reply(400) }
  if(!p||typeof p!=='object'||typeof p.poll!=='string'||!Object.hasOwn(POLLS,p.poll)||typeof p.voter!=='string'||!UUID4.test(p.voter)) return reply(422);
  const ids=Array.from({length:POLLS[p.poll]},(_,i)=>id(i+1)), voter=await sha(p.poll+' '+p.voter); // the browser's own number is not stored, only its hash
  let want=null;
  if(p.options!==undefined){
   const o=p.options; if(!Array.isArray(o)||!o.length||o.length>ids.length||new Set(o).size!==o.length||!o.every(x=>ids.includes(x))) return reply(422);
   want=ids.filter(x=>o.includes(x)).join(' ');
   const r=await env.VOTES.prepare('INSERT INTO poll_votes(poll_id,voter,options) VALUES(?,?,?) ON CONFLICT(poll_id,voter) DO UPDATE SET options=excluded.options,updated_at=CURRENT_TIMESTAMP WHERE options<>excluded.options').bind(p.poll,voter,want).run();
   if(!r||!r.success) return reply(503);
  }
  const row=await env.VOTES.prepare('SELECT options FROM poll_votes WHERE poll_id=? AND voter=?').bind(p.poll,voter).first();
  if(want!==null&&(!row||row.options!==want)) return reply(503);
  if(!row) return reply(200,{voted:false});
  const {results}=await env.VOTES.prepare('SELECT options,people FROM poll_totals WHERE poll_id=? AND people>0').bind(p.poll).all();
  const counts=Object.fromEntries(ids.map(x=>[x,0])); let people=0;
  for(const t of results){ people+=t.people; for(const x of t.options.split(' ')) if(x in counts) counts[x]+=t.people }
  if(!people) return reply(503);
  return reply(200,{voted:true,mine:row.options.split(' ').filter(x=>x in counts),people,counts});
 }catch{ console.error('vote not stored'); return reply(503) }
}
