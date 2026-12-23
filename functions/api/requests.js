// Cloudflare Pages Function: POST /api/requests
// Stores a draw sign-up ("reservation") or a pre-order ("order") and answers with a receipt {saved:true,id}.
// The receipt means "stored", never "paid". Order totals are computed here from the catalog, never taken from the browser.
// Bindings: LEADS (D1, schema db/requests.sql) and LIMITER (rate limit). Nothing is ever sent to any other address.
import {CATALOG,LIMITS} from './catalog.js';

const MAX_BODY=32768;
const UUID4=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const reply=(status,data={saved:false})=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
const isObj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const str=(x,max,need)=>{ if(x==null||x==='') return need?null:''; if(typeof x!=='string') return null; const t=x.trim().replace(/\s+/g,' '); if(need&&!t) return null; return t.length<=max?t:null };
const mail=x=>{ const t=str(x,254,true); return t&&/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t)?t.toLowerCase():null };

// the second when the count started on the visitor's page: null when absent, undefined when it is not a real time
const begin=x=>x==null?null:Number.isSafeInteger(x)&&x>946684800000&&x<4102444800000?x:undefined;

// Returns a normalized request or null. Nothing that fails here is ever stored.
export function normalize(p){
 if(!isObj(p)||p.website) return null;
 if(p.type==='reservation'){
  const email=mail(p.email), format=str(p.format,LIMITS.format,false);
  if(!email||format==null) return null;
  const start=begin(p.start);
  if(start===undefined) return null;
  return {type:'reservation',email,format,start,lang:str(p.lang,8,false)||''};
 }
 if(p.type==='order'){
  const email=mail(p.email), o=p.order; if(!email||!isObj(o)) return null;
  const name=str(o.name,LIMITS.name,true); if(!name) return null;
  if(!Array.isArray(o.items)||!o.items.length||o.items.length>LIMITS.lines) return null;
  const seen=new Set(), items=[]; let units=0, total=0;
  for(const l of o.items){
   if(!isObj(l)) return null;
   if(typeof l.product!=='string'||!Object.hasOwn(CATALOG,l.product)) return null; const item=CATALOG[l.product];
   const version=l.version==null?'':l.version; if(typeof version!=='string'||!Object.hasOwn(item.versions,version)) return null;
   if(!Number.isSafeInteger(l.qty)||l.qty<1||l.qty>LIMITS.qtyPerLine) return null;
   const key=l.product+'|'+version; if(seen.has(key)) return null; seen.add(key);
   units+=l.qty; total+=item.price*l.qty; items.push({product:l.product,version,variant:item.versions[version],qty:l.qty,price:item.price});
  }
  if(units>LIMITS.units) return null;
  const opt=k=>str(o[k],LIMITS.text,false), start=begin(p.start); if(start===undefined) return null;
  const comment=opt('comment'), country=opt('country'), chat=opt('chat');
  if(comment==null||country==null||chat==null||(o.gift!=null&&typeof o.gift!=='boolean')) return null;
  return {type:'order',email,order:{name,items,units,total,gift:!!o.gift,comment,country,chat},start,lang:str(p.lang,8,false)||''};
 }
 return null;
}

async function sha256(text){ const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)); return [...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,'0')).join('') }

export async function onRequestPost({request,env}){
 const origin=request.headers.get('Origin');
 if(!origin||new URL(request.url).origin!==origin) return reply(403);
 if((request.headers.get('content-type')||'').split(';')[0].trim().toLowerCase()!=='application/json') return reply(415);
 const id=request.headers.get('idempotency-key');
 if(!id||!UUID4.test(id)) return reply(400);
 const declared=+request.headers.get('content-length');
 if(declared>MAX_BODY) return reply(413);
 if(!env.LEADS) return reply(503);
 try{
  if(env.LIMITER&&!(await env.LIMITER.limit({key:request.headers.get('CF-Connecting-IP')||'unknown'})).success) return reply(429);
  const bytes=await request.arrayBuffer();
  if(bytes.byteLength>MAX_BODY) return reply(413);
  const raw=new TextDecoder().decode(bytes);
  let p; try{ p=JSON.parse(raw) }catch{ return reply(400) }
  const n=normalize(p);
  if(!n) return reply(422);
  const hash=await sha256(raw);
  const result=await env.LEADS.prepare('INSERT INTO requests(id,kind,body_hash,payload,total_usd) VALUES(?,?,?,?,?) ON CONFLICT(id) DO NOTHING')
   .bind(id,n.type,hash,JSON.stringify(n),n.type==='order'?n.order.total:null).run();
  if(!result||!result.success) return reply(503);
  if(!result.meta||!result.meta.changes){
   const existing=await env.LEADS.prepare('SELECT body_hash FROM requests WHERE id=?').bind(id).first();
   if(!existing) return reply(503);
   if(existing.body_hash!==hash) return reply(409);
  }
  return reply(200,{saved:true,id,...(n.type==='order'?{total:n.order.total}:{})});
 }catch{ console.error('request not stored'); return reply(503) }
}
