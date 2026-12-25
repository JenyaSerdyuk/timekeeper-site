# the copy of the English page that only measures clicks: choice → payment button → "none available, join the queue". No order is made, no money or card data is asked for.
import re,sys,os
P='/home/claude/proto/'; s=open(P+'live/index.html',encoding='utf-8').read()
def one(a,b,n=1):
    global s
    if s.count(a)!=n: sys.exit(f'{s.count(a)} x {a[:120]}')
    s=s.replace(a,b)
one('<title>Time Keeper</title>','<title>Time Keeper click test</title><meta name="claude:search" content="Click test copy of the Time Keeper landing page. A visitor chooses a painting or a keychain, picks a way to pay and presses Continue to payment; the page then says none are available and offers to join the queue by email. Black and white design with red digits."><meta name="robots" content="noindex,nofollow">')
one('      <li><a href="what-you-get.html">What you get</a></li>\n','')
s=re.sub(r'<span class="lg"([^>]*)>(?:<a [^>]*>[^<]*</a>)+</span>',lambda m:'<span class="lg"'+m.group(1)+'><a href="https://time.whytfnot.studio/privacy.html" target="_blank" rel="noopener"'+(' tabindex="-1"' if 'hidden' in m.group(1) else '')+'>Privacy</a></span>',s)
assert 'terms.html' not in s and 'what-you-get.html' not in s, re.findall(r'.{60}(?:terms|what-you-get)\.html.{20}',s)[:4]
# the window: only the choice and the payment
i=s.index('      <div class="co-row"><input type="email" id="coEmail"'); e=s.index('<p class="co-lab">Payment</p>',i); s=s[:i]+'      <p class="co-err" id="coErr" role="status"></p>\n      '+s[e:]
one('    <div class="co-done" id="coDone" hidden></div>','''    <form class="co-done co-queue" id="coDone" novalidate hidden>
      <p>You have not been charged. Leave your email, and we will write to you first when it is available</p>
      <input type="email" id="qEmail" maxlength="254" placeholder="Email" autocomplete="email" aria-label="Email" required>
      <p class="co-err" id="qErr" role="status"></p>
      <button type="submit" class="btn co-send" id="qSend">Join the queue</button>
    </form>''')
one('\n.co-pay{display:grid;grid-template-columns:repeat(4','\n.co-f>.co-err:empty{display:none}.co-queue{display:grid;gap:14px;width:100%}.co-queue p{margin:0}.co-queue input{width:100%;height:48px;border:1px solid rgba(10,10,10,.25);border-radius:999px;padding:0 20px;font:inherit;font-size:16px;text-align:center;background:#fff;color:#0a0a0a}.co-queue input.bad{border-color:#b00}.co-queue .co-err:empty{display:none}.co-pay{display:grid;grid-template-columns:repeat(4')
one("$('coChat').placeholder=innerWidth<=480?'WhatsApp / TG':'WhatsApp or Telegram'; ","")
one("      try{ const em=localStorage.getItem('tk_email'); if(em&&!$('coEmail').value) $('coEmail').value=em }catch(e){} }","      }")
one("    ['coEmail','coName'].forEach(id=>$(id).addEventListener('input',()=>$(id).classList.remove('bad')));\n","")
i=s.index("    $('coForm').addEventListener('submit',async e=>{"); e=s.index("    // the cart is the same in every open tab",i)
s=s[:i]+"""    // the payment button is the end of the measurement: the click is counted, nothing is charged, the visitor is told at once that nothing is available
    $('coForm').addEventListener('submit',e=>{ e.preventDefault(); if(!cart.length) return; const pay=(co.querySelector('#coPay input:checked')||{}).value||''; tkEv('pay_click',{pay,items:cart.map(l=>P[l.i].k+' x '+l.q).join(', ')});
      $('coForm').hidden=true; [...co.querySelectorAll('.co-lines,.co-tot,.co-lab,.co-ps,.co-empty')].forEach(x=>x.style.display='none'); $('coTitle').textContent='None available right now'; const d=$('coDone'); d.hidden=false; $('qEmail').hidden=$('qSend').hidden=false; d.querySelector('p').textContent='You have not been charged. Leave your email, and we will write to you first when it is available'; $('qErr').textContent=''; try{ const em=localStorage.getItem('tk_email'); if(em&&!$('qEmail').value) $('qEmail').value=em }catch(x){} co.querySelector('.co-in').scrollTop=0; if(matchMedia('(pointer:fine)').matches) $('qEmail').focus({preventScroll:true}) });
    $('qEmail').addEventListener('input',()=>$('qEmail').classList.remove('bad'));
    $('coDone').addEventListener('submit',async e=>{ e.preventDefault(); if($('qSend').disabled) return; const v=$('qEmail').value.trim(); if(!okEmail(v)){ $('qEmail').classList.add('bad'); $('qErr').textContent='Enter a valid email, like name@mail.com'; return }
      const pay=(co.querySelector('#coPay input:checked')||{}).value||'', b=$('qSend'), t=b.textContent; $('qErr').textContent=''; b.disabled=true; b.textContent=SENDING; let ok=false; try{ ok=await reserve(v,'Queue · '+cart.map(l=>lname(l)+' × '+l.q).join(', ')+' · '+pay) }finally{ b.disabled=false; b.textContent=t }
      if(!ok){ $('qErr').textContent=failText(); return } tkEv('queue_join',{pay}); cart=[]; save(); badge(); $('coTitle').textContent='You are in the queue'; $('coDone').querySelector('p').textContent='We will write to '+v+' first when it is available'; $('qEmail').hidden=b.hidden=true; $('coX').focus({preventScroll:true}) });
"""+s[e:]
# counting: names of steps only, never an email
one('<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js"></script>',"""<script>/* the funnel: page, order, choose, pay_click, queue_join. Each step once per visit, only its name, never an email. A step made before the visitor says Yes to statistics waits and is sent after it; after No nothing is sent */
(function(){var done={},wait=[],FB={page:'ViewContent',order:'*OrderOpen',choose:'AddToCart',pay_click:'InitiateCheckout',queue_join:'Lead'},GA={page:'view_item',order:'order_open',choose:'add_to_cart',pay_click:'begin_checkout',queue_join:'generate_lead'};window.tkFunnel=[];function send(n,d){try{if(window.gtag)gtag('event',GA[n],d);if(window.fbq)fbq(FB[n][0]==='*'?'trackCustom':'track',FB[n].replace('*',''),d)}catch(e){}}window.tkEv=function(n,d){if(done[n])return;done[n]=1;tkFunnel.push(n);d=d||{};if(window.fbq||window.gtag)send(n,d);else wait.push([n,d])};addEventListener('tkstat',function(){wait.splice(0).forEach(function(x){send(x[0],x[1])})});addEventListener('load',function(){tkEv('page')});window.tkStep=function(w){if(w==='begin_checkout')tkEv('order');if(w==='add_to_cart')tkEv('choose')}})()</script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js"></script>""")
one("if(cart.length&&window.tkStat) tkStat('begin_checkout'","tkEv('order'); if(cart.length&&window.tkStat) tkStat('begin_checkout'")
s=s.replace('</body>','<style>.tk-lang{display:none!important}</style></body>') if '</body>' in s else s+'<style>.tk-lang{display:none!important}</style>'
s=s.replace('window.tkStat','window.tkStep').replace('tkStat(','tkStep(') # the steps are counted by tkEv only, never twice
os.makedirs(P+'clicktest',exist_ok=True); open(P+'clicktest/index.html','w',encoding='utf-8').write(s); print('ok',len(s), re.findall(r"\$\('(?:coEmail|coName|coGift|coMsg|coCountry|coChat)'\)",s))
