import re,sys,json
def build(proto,live):
    s=proto
    # head: take the live head (lang, meta, icons, leads) up to and including the title
    lt=live.index('</title>')+8; pt=s.index('</title>')+8
    s=live[:lt]+s[pt:]
    s=re.sub(r'\n?<script>/\* prototype only: #preview[^<]*</script>','',s)
    s=re.sub(r'\n?<script>\n/\* TK-EMU:.*?</script>\n?','',s,flags=re.S)
    s=re.sub(r'<link rel="preconnect"[^>]*>\n?','',s)
    s=re.sub(r'<link rel="stylesheet" href="https://fonts\.googleapis\.com[^"]*">','<link rel="stylesheet" href="fonts/fonts.css">',s)
    s=s.replace('https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js','js/lenis.min.js')
    # requests go to the site's own verified endpoint (functions/api/requests.js); the old fire-and-forget address is not used by the page
    s=re.sub(r'<script>window\.TK_LEADS="[^"]*"</script>','<script>window.TK_API="/api/requests"</script>',s)
    if 'window.TK_API=' not in s: s=s.replace('</head>','<script>window.TK_API="/api/requests"</script></head>',1)
    # on the site there is no local fallback: not stored on the server = not sent
    s=s.replace("return 'local'","return false")
    m=re.search(r'<p class="tk-cons tk-cons-static">.*?</p>',live); s=s.replace('<button type="submit" class="btn co-send" id="coSend">',m.group(0)+'<button type="submit" class="btn co-send" id="coSend">',1)
    i=live.index("<style>.tk-cons{"); tail=live[i:]
    s=s.rstrip()
    if s.endswith('</body></html>'): s=s[:-14]
    j=tail.rindex('</script>')+9
    return s+tail[:j]+live[len(live.rstrip()):] if False else s+tail
if __name__=='__main__':
    p,l,o=sys.argv[1:4]
    r=build(open(p,encoding='utf-8').read(),open(l,encoding='utf-8').read())
    open(o,'w',encoding='utf-8').write(r)
