// WEB-01 as given by the QA spec. Node 22.5+ (node:sqlite), ESM. Local SQLite only.
import {onRequestPost} from '../functions/api/requests.js';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const db=new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('../db/requests.sql',import.meta.url),'utf8'));
const env={LEADS:{prepare:sql=>({bind:(...p)=>({run:()=>({success:true,meta:db.prepare(sql).run(...p)}),first:()=>db.prepare(sql).get(...p)})})}};
const origin='https://preview.test';
const results=[];
for(const item of [null,{product:'',qty:1},{product:'fake',qty:999999},{product:'fake',qty:1},{product:'Keychain',qty:999999}]){
 const body=JSON.stringify({type:'order',email:'test@example.org',order:{name:'Test',items:[item]}});
 const request=new Request(origin+'/api/requests',{method:'POST',headers:{origin,'content-type':'application/json','idempotency-key':crypto.randomUUID()},body});
 const {status}=await onRequestPost({request,env});
 console.log(JSON.stringify(item),status);
 results.push(status);
}
const count=db.prepare('select count(*) n from requests').get().n;
console.log('rows',count);
assert.deepEqual([...results,count],[422,422,422,422,422,0]);
console.log('PASS WEB-01 invalid order lines rejected with 422, nothing stored');
