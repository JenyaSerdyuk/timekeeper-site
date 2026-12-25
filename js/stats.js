/* Statistics and advertising. Nothing is loaded without an id below AND the visitor's "Yes". With empty ids the site asks nothing and sends nothing. */
(function(){
  var IDS={ga:'',px:''}; /* ga: G-XXXXXXXXXX (Google Analytics 4), px: Meta Pixel number */
  if(window.__TK_IDS) IDS=window.__TK_IDS; /* a page with its own ids (/buy/) and tests */
  var KEY='tk_stat', on=false, d=document, T={
   en:['We use Google Analytics and Meta Pixel to see how the site works and to show our ads. Is that fine with you?','Yes','No','More'],
   es:['Usamos Google Analytics y Meta Pixel para ver cómo funciona el sitio y mostrar nuestros anuncios. ¿Te parece bien?','Sí','No','Más'],
   pt:['Usamos o Google Analytics e o Meta Pixel para ver como o site funciona e mostrar nossos anúncios. Tudo bem para você?','Sim','Não','Mais'],
   fr:['Nous utilisons Google Analytics et Meta Pixel pour voir comment le site fonctionne et montrer nos publicités. Tu es d’accord ?','Oui','Non','En savoir plus'],
   de:['Wir nutzen Google Analytics und Meta Pixel, um zu sehen, wie die Seite funktioniert, und um unsere Werbung zu zeigen. Ist das für dich in Ordnung?','Ja','Nein','Mehr'],
   it:['Usiamo Google Analytics e Meta Pixel per capire come funziona il sito e mostrare i nostri annunci. Va bene per te?','Sì','No','Altro'],
   zh:['我们使用 Google Analytics 和 Meta Pixel 了解网站的使用情况并展示我们的广告。你同意吗？','同意','不同意','更多'],
   ja:['サイトの利用状況の把握と広告表示のために、Google Analytics と Meta Pixel を使います。よろしいですか？','はい','いいえ','詳しく'],
   ko:['사이트 이용 현황을 보고 광고를 보여 주기 위해 Google Analytics와 Meta Pixel을 사용해요. 괜찮으신가요?','네','아니요','더 보기'],
   hi:['साइट कैसे काम करती है यह देखने और अपने विज्ञापन दिखाने के लिए हम Google Analytics और Meta Pixel का उपयोग करते हैं। क्या यह आपको ठीक लगता है?','हाँ','नहीं','और जानें'],
   ar:['نستخدم Google Analytics وMeta Pixel لنرى كيف يعمل الموقع ولنعرض إعلاناتنا. هل توافق على ذلك؟','نعم','لا','المزيد']};
  function get(){ try{ return localStorage.getItem(KEY) }catch(e){ return null } }
  function put(v){ try{ localStorage.setItem(KEY,v) }catch(e){} }
  function add(src){ var s=d.createElement('script'); s.async=true; s.src=src; d.head.appendChild(s) }
  function start(){ if(on) return; on=true;
    if(IDS.ga){ window.dataLayer=window.dataLayer||[]; window.gtag=window.gtag||function(){ dataLayer.push(arguments) }; gtag('js',new Date()); gtag('config',IDS.ga); add('https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(IDS.ga)) }
    if(IDS.px&&!window.fbq){ var n=window.fbq=function(){ n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments) }; if(!window._fbq) window._fbq=n; n.push=n; n.loaded=true; n.version='2.0'; n.queue=[]; add('https://connect.facebook.net/en_US/fbevents.js'); fbq('set','autoConfig',false,IDS.px); /* Meta must not collect clicks and form fields by itself */ fbq('init',IDS.px); fbq('track','PageView') } try{ dispatchEvent(new Event('tkstat')) }catch(e){} }
  /* what: add_to_cart | begin_checkout | order | email; lines: [[name,'$96',quantity],…]. Never a name, an email or a comment */
  var GA={add_to_cart:'add_to_cart',begin_checkout:'begin_checkout',order:'generate_lead',email:'sign_up'}, FB={add_to_cart:'AddToCart',begin_checkout:'InitiateCheckout',order:'Lead',email:'CompleteRegistration'};
  window.tkStat=function(what,lines){ if(!on||!GA[what]) return; try{
    var num=function(p){ return +String(p).replace(/[^\d.]/g,'')||0 }, L=lines||[], v=L.reduce(function(s,l){ return s+num(l[1])*l[2] },0);
    if(window.gtag) gtag('event',GA[what],L.length?{currency:'USD',value:v,items:L.map(function(l){ return {item_id:l[0],item_name:l[0],price:num(l[1]),quantity:l[2]} })}:{});
    if(window.fbq) fbq('track',FB[what],L.length?{currency:'USD',value:v,content_type:'product',content_ids:L.map(function(l){ return l[0] })}:{}) }catch(e){} };
  function ask(){ if(!(IDS.ga||IDS.px)||navigator.globalPrivacyControl||d.getElementById('tkAsk')) return false;
    var t=T[(d.documentElement.lang||'en').slice(0,2)]||T.en, b=d.createElement('div'); b.id='tkAsk'; b.setAttribute('role','region'); b.setAttribute('aria-label',t[3]);
    b.innerHTML='<style>#tkAsk{position:fixed;z-index:9990;left:16px;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));max-width:460px;margin:0 auto;background:#fff;color:#0a0a0a;border:1px solid #0a0a0a;padding:16px 18px;font:400 15px/1.45 "Hanken Grotesk",system-ui,sans-serif;display:grid;gap:12px}#tkAsk p{margin:0}#tkAsk a{color:inherit;text-underline-offset:3px}#tkAsk div{display:grid;grid-template-columns:1fr 1fr;gap:10px}#tkAsk button{height:44px;border:1px solid #0a0a0a;border-radius:999px;background:#fff;color:#0a0a0a;font:inherit;cursor:pointer}#tkAsk button:hover{background:#0a0a0a;color:#fff}html:has(#co:not([hidden])) #tkAsk{display:none}</style><p></p><div><button type="button"></button><button type="button"></button></div>';
    b.querySelector('p').textContent=t[0]+' '; var a=d.createElement('a'); a.href='/cookies.html'; a.textContent=t[3]; b.querySelector('p').appendChild(a);
    var B=b.querySelectorAll('button'); B[0].textContent=t[1]; B[1].textContent=t[2]; B[0].onclick=function(){ put('yes'); b.remove(); start() }; B[1].onclick=function(){ put('no'); b.remove(); if(on) location.reload() };
    d.body.appendChild(b); return true }
  window.tkAsk=ask;
  if(navigator.globalPrivacyControl) return;
  if((IDS.ga||IDS.px)&&get()==='yes') start(); else if(get()!=='no') setTimeout(ask,4000);
})();
