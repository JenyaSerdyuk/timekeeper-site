// Local test server: the site's static files plus the real /api/requests handler on an in-memory SQLite.
// mode lets a test break the answer on purpose: 'ok' | 'html' | 'wrongid' | 'drop' (store, then lose the answer) | 'offline'.
import http from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {extname,join,normalize as norm} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {onRequestPost} from '../../functions/api/requests.js';
const ROOT=new URL('../../',import.meta.url).pathname;
const TYPES={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.mp4':'video/mp4','.ico':'image/x-icon'};
export function start(port=0){
 const db=new DatabaseSync(':memory:'); db.exec(readFileSync(join(ROOT,'db/requests.sql'),'utf8'));
 const env={LEADS:{prepare:sql=>({bind:(...p)=>({run:()=>({success:true,meta:db.prepare(sql).run(...p)}),first:()=>db.prepare(sql).get(...p)})})}};
 const st={mode:'ok',posts:[],other:[],block:new Set(),db,rows:()=>db.prepare('select count(*) n from requests').get().n};
 const srv=http.createServer(async(req,res)=>{
  const u=new URL(req.url,'http://x');
  if(u.pathname==='/api/requests'){
   const chunks=[]; for await(const c of req) chunks.push(c); const body=Buffer.concat(chunks);
   st.posts.push({method:req.method,type:req.headers['content-type'],key:req.headers['idempotency-key'],body:body.toString()});
   if(st.mode==='offline'){ req.socket.destroy(); return }
   if(st.mode==='html'){ res.writeHead(200,{'content-type':'text/html'}); res.end('<html>ok</html>'); return }
   const origin='http://'+req.headers.host;
   const r=await onRequestPost({request:new Request(origin+u.pathname,{method:'POST',headers:req.headers,body}),env,waitUntil:()=>{}});
   if(st.mode==='drop'){ req.socket.destroy(); return }
   let out=await r.text(); if(st.mode==='wrongid') out=JSON.stringify({saved:true,id:'00000000-0000-4000-8000-000000000000'});
   res.writeHead(r.status,{'content-type':'application/json'}); res.end(out); return;
  }
  let p=decodeURIComponent(u.pathname); if(p.endsWith('/')) p+='index.html';
  const f=norm(join(ROOT,p)); if(!f.startsWith(ROOT)||!existsSync(f)||statSync(f).isDirectory()||[...st.block].some(b=>p.includes(b))){ res.writeHead(404); res.end(); return }
  res.writeHead(200,{'content-type':TYPES[extname(f)]||'application/octet-stream'}); res.end(readFileSync(f));
 });
 return new Promise(ok=>srv.listen(port,'127.0.0.1',()=>{ st.url='http://127.0.0.1:'+srv.address().port; st.close=()=>srv.close(); ok(st) }));
}
