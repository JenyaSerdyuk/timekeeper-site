// Server contract: validation (WEB-01), idempotency (WEB-02), refusals before storage (WEB-03). Local SQLite only.
import {onRequestPost,normalize} from '../functions/api/requests.js';
import {CATALOG} from '../functions/api/catalog.js';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const db=new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('../db/requests.sql',import.meta.url),'utf8'));
let forwarded=0;
const env={LEADS:{prepare:sql=>({bind:(...p)=>({run:()=>({success:true,meta:db.prepare(sql).run(...p)}),first:()=>db.prepare(sql).get(...p)})})}};
const url='https://preview.test';
const rows=()=>db.prepare('select count(*) n from requests').get().n;
const post=(body,{id=crypto.randomUUID(),origin=url,type='application/json',e=env}={})=>onRequestPost({request:new Request(url+'/api/requests',{method:'POST',headers:{origin,'content-type':type,'idempotency-key':id},body:typeof body==='string'?body:JSON.stringify(body)}),env:e,waitUntil:()=>{forwarded++}});
const order=items=>({type:'order',email:'test@example.org',order:{name:'Test',items}});
const draw={type:'reservation',email:'Test@Example.org',format:'Daily draw · First 1000',start:Date.now()};
let r,n0;

// WEB-01: real catalog products pass, total computed on the server
r=await post(order([{product:'Watch',version:'watch2',qty:2},{product:'Keychain',qty:1,price:1}]));
assert.equal(r.status,200); const rec=await r.json(); assert.equal(rec.saved,true); assert.equal(rec.total,2*345+96);
const stored=JSON.parse(db.prepare('select payload from requests where id=?').get(rec.id).payload);
assert.equal(stored.order.items[1].price,96,'price comes from the catalog, not the browser');
assert.equal((await post(draw)).status,200);
assert.equal(rows(),2);
// the fullest cart the page allows is accepted
assert.equal((await (await post(order([['Keychain',''],['Pendant',''],['Watch','watch'],['Watch','watch2'],['Watch','watch3'],['Painting','']].map(([product,version])=>({product,version,qty:10}))))).json()).total,10*(96+133+3*345+477));
n0=rows();
// WEB-01: every bad line is 422 and nothing is stored
for(const bad of [
 order([null]),order([{product:'',qty:1}]),order([{product:'fake',qty:1}]),order([{product:'Keychain',qty:999999}]),
 order([{product:'Keychain',qty:1.5}]),order([{product:'Keychain',qty:0}]),order([{product:'Keychain',qty:-1}]),order([{product:'Keychain',qty:'2'}]),
 order([{product:'Watch',version:'Gold',qty:1}]),order([{product:'Keychain',version:'watch2',qty:1}]),
 order([{product:'Keychain',qty:1},{product:'Keychain',qty:1}]),order([]),order(Array(9).fill(0).map(()=>({product:'Keychain',qty:1}))),
 order([{product:'Keychain',qty:11}]),
 {...order([{product:'Keychain',qty:1}]),order:{name:'',items:[{product:'Keychain',qty:1}]}},
 {...order([{product:'Keychain',qty:1}]),email:'not-an-email'},
 {...order([{product:'Keychain',qty:1}]),order:{name:'T',items:[{product:'Keychain',qty:1}],comment:{x:1}}},
 {...draw,email:''},{...draw,format:'x'.repeat(201)},{...draw,start:'today'},{...draw,website:'spam'},
 {...order([{product:'constructor',qty:1}])},{...order([{product:'__proto__',qty:1}])},
 {type:'payment'},null,[]
]){ r=await post(bad); assert.equal(r.status,422,JSON.stringify(bad).slice(0,80)) }
assert.equal(rows(),n0); assert.equal(forwarded,0);
// catalog matches the prices shown on the page
const page=readFileSync(new URL('../index.html',import.meta.url),'utf8');
for(const [k,v] of Object.entries(CATALOG)) assert.match(page,new RegExp("\\{k:'"+k+"',p:'\\$"+v.price+"'"),k+' price differs from the page');

// WEB-02: same key + same body = one row, same receipt; same key + other body = 409
const id=crypto.randomUUID(), body=JSON.stringify(order([{product:'Painting',qty:1}]));
assert.equal((await post(body,{id})).status,200); assert.equal((await post(body,{id})).status,200);
r=await post(body,{id}); assert.equal((await r.json()).id,id);
assert.equal(rows(),n0+1);
assert.equal((await post(order([{product:'Painting',qty:2}]),{id})).status,409);
assert.equal(rows(),n0+1);

// WEB-03: refused before anything is stored
const good=order([{product:'Keychain',qty:1}]);
assert.equal((await post(good,{origin:'https://other.example'})).status,403);
assert.equal((await post(good,{type:'text/plain'})).status,415);
assert.equal((await post({...good,pad:'x'.repeat(33000)})).status,413);
assert.equal((await post(good,{e:{...env,LIMITER:{limit:async()=>({success:false})}}})).status,429);
assert.equal((await post(good,{e:{}})).status,503);
assert.equal((await post(good,{id:'not-a-uuid'})).status,400);
assert.equal((await post('{broken')).status,400);
assert.equal((await post(good,{e:{LEADS:{prepare:()=>({bind:()=>({run:()=>{throw Error('db down')}})})}}})).status,503);
assert.equal(rows(),n0+1);
// no contact data in logs
const logs=[];const ce=console.error,cw=console.warn;console.error=console.warn=(...a)=>logs.push(a.join(' '));
await post(good,{e:{LEADS:{prepare:()=>({bind:()=>({run:()=>{throw Error('test@example.org')}})})}}});
console.error=ce;console.warn=cw; assert.ok(!logs.join(' ').includes('@'),'logs must not hold emails');
assert.equal(normalize({type:'order',email:'a@b.co',order:{name:'A',items:[{product:'Watch',version:'watch',qty:1}]}}).order.total,345);
console.log('PASS server: catalog validation, server totals, idempotency 409, 400/403/413/415/422/429/503, no PII in logs');
