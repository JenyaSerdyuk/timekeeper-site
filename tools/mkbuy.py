# /buy/: the copy for measuring clicks. usage: mkbuy.py PROTO REPO   (PROTO/clicktest/index.html comes from docs/clicktest/mktest.py)
import re,sys,json,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from build import build
PIXEL='1508867647841521'  # Meta Pixel number of the click test; empty = no question about statistics and nothing is sent to Meta
P,R=sys.argv[1:3]
s=build(open(P+'/clicktest/index.html',encoding='utf-8').read(),open(R+'/index.html',encoding='utf-8').read())
s=re.sub(r'<link rel="alternate" hreflang[^>]*>','',s); s=re.sub(r'<link rel="canonical"[^>]*>','<link rel="canonical" href="https://time.whytfnot.studio/buy/">',s,count=1).replace('property="og:url" content="https://time.whytfnot.studio/"','property="og:url" content="https://time.whytfnot.studio/buy/"')
if not re.search(r'<meta name="robots"',s): s=s.replace('<meta name="description"','<meta name="robots" content="noindex,nofollow"><meta name="description"',1)
s=re.sub(r'<meta name="claude:search"[^>]*>','',s)
# nothing is sent by the payment button, so the "by sending" line stands at the queue button and speaks of privacy only
s,n=re.subn(r'<p class="tk-cons tk-cons-static">.*?</p>(?=<button type="submit" class="btn co-send" id="coSend">)','',s); assert n==1
a='<button type="submit" class="btn co-send" id="qSend">'; assert s.count(a)==1
s=s.replace(a,'<p class="tk-cons tk-cons-static">By joining, you agree to our <a href="/privacy.html" target="_blank" rel="noopener">Privacy policy</a></p>'+a)
s=s.replace('https://time.whytfnot.studio/privacy.html" target','/privacy.html" target')
s=re.sub(r'(["\'(])(?:\./)?(img|fonts|js)/',r'\1/\2/',s); s=re.sub(r'''(href=["'])(tk-icon|privacy|owners|terms|cookies)''',r'\1/\2',s)
if PIXEL:
    if not re.fullmatch(r'\d{10,20}',PIXEL): raise SystemExit('wrong pixel number')
    s=s.replace('<script src="/js/stats.js" defer>','<script>window.__TK_IDS={ga:"",px:"'+PIXEL+'"}</script><script src="/js/stats.js" defer>',1); assert '__TK_IDS' in s
left=re.findall(r'''(?:src|href)=["'](?!/|https?:|#|data:|mailto:)[^"']+''',s)
for w in ('TK-EMU','data-draft','terms.html','what-you-get.html','cdn.jsdelivr'):
    if w in s: print('CHECK',w,s.count(w))
os.makedirs(R+'/buy',exist_ok=True); open(R+'/buy/index.html','w',encoding='utf-8').write(s); print('buy ok',len(s),'relative left',sorted(set(left))[:8])
