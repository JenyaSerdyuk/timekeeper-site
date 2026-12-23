#!/usr/bin/env python3
"""After the build: one main heading per page, facts for search engines, sitemap, robots. usage: seo.py REPO"""
import re,sys,json,html
R=sys.argv[1].rstrip('/')+'/'; U='https://time.whytfnot.studio/'
LANGS=['','es','pt','fr','de','it','zh','ja','ko','hi','ar']
rd=lambda f:open(R+f,encoding='utf-8').read()
def wr(f,s): open(R+f,'w',encoding='utf-8').write(s)
for l in LANGS+['mini']:
    f=(l+'/' if l else '')+'index.html'; s=rd(f)
    t=re.search(r'<title>([^<]*)</title>',s)[1]; h=t.split('·',1)[-1].strip()
    if 'id="tkH1"' not in s: s=s.replace('<body>','<body><h1 id="tkH1" style="position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;font-size:16px">'+h+'</h1>',1)
    if l=='mini': s=re.sub(r'<link rel="canonical"[^>]*>','<link rel="canonical" href="'+U+'mini/">',s,1); s=re.sub(r'<link rel="alternate" hreflang[^>]*>','',s)
    s=re.sub(r'<script type="application/ld\+json">.*?</script>','',s,flags=re.S)
    if l!='mini':
        d=html.unescape(re.search(r'<meta name="description" content="([^"]*)"',s)[1])
        org={'@type':'Organization','@id':U+'#org','name':'WHY TF NOT startup-studio','legalName':'WHYTFNOT LLC','url':'https://whytfnot.studio/','email':'whytfnotinc@gmail.com','address':{'@type':'PostalAddress','streetAddress':'525 Randall Ave Ste 100','addressLocality':'Cheyenne','addressRegion':'WY','postalCode':'82001','addressCountry':'US'}}
        P=lambda n,p,i,x:{'@type':'Product','name':'Time Keeper '+n,'description':d,'image':U+'img/w/'+i,'brand':{'@type':'Brand','name':'Time Keeper'},**x,'offers':{'@type':'Offer','price':p,'priceCurrency':'USD','itemCondition':'https://schema.org/NewCondition','url':U+(l+'/' if l else '')+'#device','seller':{'@id':U+'#org'}}}
        g=[org,{'@type':'WebSite','url':U,'name':'Time Keeper','publisher':{'@id':U+'#org'}},P('keychain','96','keychain-main.webp',{'material':'Metal','weight':{'@type':'QuantitativeValue','value':20,'unitCode':'GRM'}}),P('painting','477','painting-wall.webp',{'material':'Metal'})]
        s=s.replace('</head>','<script type="application/ld+json">'+json.dumps({'@context':'https://schema.org','@graph':g},ensure_ascii=False,separators=(',',':'))+'</script></head>',1)
    wr(f,s)
    if l!='mini':
        f=(l+'/' if l else '')+'owners.html'; s=rd(f); d=re.sub(r'<[^>]+>','',re.search(r'<p class="lead">(.*?)</p>',s,re.S)[1]).replace('"','&quot;')
        if 'name="description"' not in s: s=s.replace('</title>','</title><meta name="description" content="'+d+'"><link rel="canonical" href="'+U+f+'">',1)
        wr(f,s)
u=lambda l:U+(l+'/' if l else '')
alt=''.join('<xhtml:link rel="alternate" hreflang="%s" href="%s"/>'%(l or 'en',u(l)) for l in LANGS)
wr('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'+''.join('<url><loc>%s</loc>%s</url>\n'%(u(l),alt) for l in LANGS)+''.join('<url><loc>%s</loc></url>\n'%(U+p+'.html') for p in ['what-you-get','owners','terms','shipping','returns','privacy','cookies'])+'</urlset>\n')
wr('robots.txt','User-agent: *\nAllow: /\n\nSitemap: '+U+'sitemap.xml\n')
print('seo ok')
