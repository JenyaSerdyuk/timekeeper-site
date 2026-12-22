# TK-01/WEB-02: one verified way to send every form; failures keep the fields and let the person try again.
import re,sys,os
FAIL={'en':'Not sent. Check your connection and try again','es':'No se envió. Revisa tu conexión e inténtalo de nuevo','pt':'Não foi enviado. Verifique sua conexão e tente de novo','fr':'Non envoyé. Vérifiez votre connexion et réessayez','de':'Nicht gesendet. Prüfe deine Verbindung und versuche es noch einmal','it':'Non inviato. Controlla la connessione e riprova','zh':'未发送。请检查网络后重试','ja':'送信できませんでした。接続を確認して、もう一度お試しください','ko':'전송되지 않았습니다. 연결을 확인하고 다시 시도해 주세요','hi':'नहीं भेजा गया। अपना कनेक्शन जाँचें और फिर से कोशिश करें','ar':'لم يتم الإرسال. تحقق من اتصالك وحاول مرة أخرى'}
ADAPTER=r'''const TK_FAIL=%s;
  // one way to send any request: JSON to the site's own endpoint with an Idempotency-Key. Success only on the server's receipt {saved:true,id};
  // a lost answer is retried with the same key (one row on the server), the same request is never sent twice at once
  const saveRequest=window.saveRequest=(()=>{ const pending=new Map();
    const fnv=t=>{ let h=2166136261; for(let i=0;i<t.length;i++){ h^=t.charCodeAt(i); h=Math.imul(h,16777619) } return (h>>>0).toString(36) };
    const uuid=()=>{ if(crypto.randomUUID) return crypto.randomUUID(); const b=crypto.getRandomValues(new Uint8Array(16)); b[6]=b[6]&15|64; b[8]=b[8]&63|128; const x=[...b].map(v=>v.toString(16).padStart(2,'0')).join(''); return x.slice(0,8)+'-'+x.slice(8,12)+'-'+x.slice(12,16)+'-'+x.slice(16,20)+'-'+x.slice(20) };
    return function(payload){ const body=JSON.stringify(payload); if(pending.has(body)) return pending.get(body);
      const task=(async()=>{ const sk='tk_req:'+fnv(body); let id=null; try{ id=sessionStorage.getItem(sk) }catch(e){} if(!id){ id=uuid(); try{ sessionStorage.setItem(sk,id) }catch(e){} }
        const ctl=new AbortController(), tm=setTimeout(()=>ctl.abort(),12000);
        try{ const r=await fetch(window.TK_API,{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':id},body,signal:ctl.signal,credentials:'same-origin',redirect:'error'});
          if(!r.ok) throw Error('http '+r.status); const rec=await r.json(); if(!rec||rec.saved!==true||rec.id!==id) throw Error('no receipt');
          try{ sessionStorage.removeItem(sk) }catch(e){} return rec }
        finally{ clearTimeout(tm) } })();
      pending.set(body,task); task.then(()=>pending.delete(body),()=>pending.delete(body)); return task } })();
  async function reserve(email, format, extra){
    if(!tkStart){ tkStart=Date.now(); try{ localStorage.setItem('tk_start',String(tkStart)) }catch(e){} }
    try{ localStorage.setItem('tk_email',email) }catch(e){}
    if(window.TK_API){ const o=extra&&extra.order, lang=(document.documentElement.lang||'').slice(0,8);
      const payload=o?{type:'order',email,order:{name:o.name,items:o.items.map(l=>({product:l.product,version:l.version||'',qty:l.qty})),gift:!!o.gift,comment:o.comment||'',country:o.country||'',chat:o.chat||''},lang}
                     :{type:'reservation',email,format:String(format||'').slice(0,200),start:Math.round(tkStart),lang};
      try{ await saveRequest(payload); return true }catch(e){ return false } }'''
def sub1(pat,rep,s,flags=0,name=''):
    n=len(re.findall(pat,s,flags)); assert n==1,(name,n)
    return re.sub(pat,lambda m:m.expand(rep),s,count=1,flags=flags)
for f in sys.argv[1:]:
    lang=os.path.basename(os.path.dirname(f)); lang=lang if lang in FAIL else 'en'
    s=open(f,encoding='utf-8').read()
    if 'TK_FAIL' in s: print('skip',f); continue
    head="async function reserve(email, format, extra){\n    if(!tkStart){ tkStart=Date.now(); try{ localStorage.setItem('tk_start',String(tkStart)) }catch(e){} }\n    try{ localStorage.setItem('tk_email',email) }catch(e){}"
    assert s.count(head)==1,f
    s=s.replace(head,ADAPTER%repr(FAIL[lang]).replace("'",'"',2) if False else ADAPTER%('"'+FAIL[lang]+'"'))
    s=sub1(r"\$\('rsvBtn'\)\.disabled=true;",r"if($('rsvBtn').disabled) return; const b0=$('rsvBtn').textContent; $('rsvBtn').disabled=true;",s,name='rsv1')
    s=sub1(r"(const r=await reserve\(v,'[^']*'\);)(\s*)",r"\1 if(!r){ $('rsvBtn').disabled=false; $('rsvBtn').textContent=b0; $('rsvMsg').classList.remove('ok'); $('rsvMsg').textContent=TK_FAIL; return }\2",s,name='rsv2')
    s=sub1(r"const r=await reserve\(v,([^;]*)\); sentTo\(inp\);",r"if($('pBtn').disabled) return; $('pBtn').disabled=true; const r=await reserve(v,\1); $('pBtn').disabled=false; if(!r){ $('pOk').textContent=TK_FAIL; $('pOk').hidden=false; return } sentTo(inp);",s,name='p')
    s=sub1(r"await reserve\(v,'seconds'\); sentTo\(inp\);",r"if(!await reserve(v,'seconds')){ $('mOk').textContent=TK_FAIL; $('mOk').hidden=false; return } sentTo(inp);",s,name='m')
    s=sub1(r"await reserve\(v,('[^']*')\); sentTo\(i\);",r"if(!await reserve(v,\1)){ $('tlOk').textContent=TK_FAIL; $('tlOk').hidden=false; return } sentTo(i);",s,name='tl')
    s=sub1(r"await reserve\(v,'life line'\); regEmail=v;",r"if(!await reserve(v,'life line')){ $('llRegMsg').textContent=TK_FAIL; return } regEmail=v;",s,name='ll')
    s=sub1(r"\$\('coSend'\)\.disabled=true;(\s*)await reserve\(email,item,(\{order:.*?\}\})\);(\s*)\$\('coSend'\)\.disabled=false;",r"if($('coSend').disabled) return; $('coSend').disabled=true;\1const ok=await reserve(email,item,\2);\3$('coSend').disabled=false; if(!ok){ $('coErr').textContent=TK_FAIL; return }",s,flags=re.S,name='co')
    s=sub1(r"version:P\[l\.i\]\.vars\?P\[l\.i\]\.vars\[l\.v\]\.n:''",r"version:P[l.i].vars?P[l.i].vars[l.v].key:''",s,name='ver')
    s=sub1(r"const save=\(\)=>\{ try\{ localStorage\.setItem\('tk_cart'",r"const save=()=>{ cart.forEach(l=>{ if(l.q>10) l.q=10 }); try{ localStorage.setItem('tk_cart'",s,name='cap')
    open(f,'w',encoding='utf-8').write(s); print('ok',lang,f)
