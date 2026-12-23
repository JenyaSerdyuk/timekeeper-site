// Local test server: the site's static files, and on another origin a stand-in for the Google script: the same form, always status 200, the verdict in the text.
// Every request is judged by the real server/apps-script.gs AND by functions/api/requests.js (which keeps the rows in SQLite); if they disagree the answer is 500.
// mode lets a test break the answer on purpose: 'ok' | 'html' | 'wrongid' | 'drop' (store, then lose the answer) | 'offline'.
import http from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {extname,join,normalize as norm} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import vm from 'node:vm';
import {onRequestPost} from '../../functions/api/requests.js';
const ROOT=new URL('../../',import.meta.url).pathname;
const TYPES={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.mp4':'video/mp4','.ico':'image/x-icon'};
// st.all=true: the test page sells every product. The watch is the only one with versions, so the cart rules for versions stay tested while the watch itself is not on sale
export async function start(port=0){
 const db=new DatabaseSync(':memory:'); db.exec(readFileSync(join(ROOT,'db/requests.sql'),'utf8'));
 const env={LEADS:{prepare:sql=>({bind:(...p)=>({run:()=>({success:true,meta:db.prepare(sql).run(...p)}),first:()=>db.prepare(sql).get(...p)})})}};
 const st={mode:'ok',posts:[],other:[],block:new Set(),db,rows:()=>db.prepare('select count(*) n from requests').get().n};
 const gs=vm.createContext({}); vm.runInContext(readFileSync(join(ROOT,'server/apps-script.gs'),'utf8'),gs);
 const api=http.createServer(async(req,res)=>{
   const chunks=[]; for await(const c of req) chunks.push(c); const f=new URLSearchParams(Buffer.concat(chunks).toString()), body=f.get('body')||'';
   st.posts.push({method:req.method,type:req.headers['content-type'],site:f.get('site'),key:f.get('id'),body});
   if(st.mode==='offline'){ req.socket.destroy(); return }
   const cors={'access-control-allow-origin':'*'};
   if(st.mode==='html'){ res.writeHead(200,{'content-type':'text/html',...cors}); res.end('<html>ok</html>'); return }
   const origin='http://'+req.headers.host; let ok=false; gs.__b=body; try{ ok=f.get('site')==='tk'&&!!vm.runInContext('tkClean(JSON.parse(__b))',gs) }catch(e){}
   const r=await onRequestPost({request:new Request(origin+'/api/requests',{method:'POST',headers:{origin,'content-type':'application/json','idempotency-key':f.get('id')||''},body}),env,waitUntil:()=>{}});
   if(ok!==(r.status===200||r.status===409)){ console.error('the two servers disagree',r.status,body); res.writeHead(500,cors); res.end('{}'); return }
   if(st.mode==='drop'){ req.socket.destroy(); return }
   let out=await r.json(); if(r.status!==200) out={saved:false,error:r.status}; if(st.pay&&out.saved) out.pay=st.pay; if(st.mode==='wrongid') out={saved:true,id:'00000000-0000-4000-8000-000000000000'};
   res.writeHead(200,{'content-type':'application/json',...cors}); res.end(JSON.stringify(out));
 });
 const srv=http.createServer(async(req,res)=>{
  const u=new URL(req.url,'http://x');
  let p=decodeURIComponent(u.pathname); if(p.endsWith('/')) p+='index.html';
  const f=norm(join(ROOT,p)); if(!f.startsWith(ROOT)||!existsSync(f)||statSync(f).isDirectory()||[...st.block].some(b=>p.includes(b))){ res.writeHead(404); res.end(); return }
  res.writeHead(200,{'content-type':TYPES[extname(f)]||'application/octet-stream'}); res.end(extname(f)==='.html'?(x=>st.all?x.replaceAll('dev:true','dev:false'):x)(readFileSync(f,'utf8')).replace(/https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec/g,st.api):readFileSync(f));
 });
 await new Promise(ok=>api.listen(0,'127.0.0.1',ok)); st.api='http://127.0.0.1:'+api.address().port+'/api/requests';
 return new Promise(ok=>srv.listen(port,'127.0.0.1',()=>{ st.url='http://127.0.0.1:'+srv.address().port; st.close=()=>{srv.close();api.close()}; ok(st) }));
}
