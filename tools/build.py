import re,sys,json
def cut(s,start):
    # removes one <div>/<section> element together with everything inside it
    i=s.index(start); tag=re.match(r'<(\w+)',start).group(1); d=0
    for m in re.finditer(r'<(/?)'+tag+r'\b',s[i:]):
        d+=-1 if m.group(1) else 1
        if d==0: e=i+m.end(); return s[:i]+s[s.index('>',e)+1:]
    raise SystemExit('unclosed '+start)
def drafts(s):
    # reviews and the founder's letter stay in the prototype until the real text is there: the site never shows "to fill in"
    if 'to fill in' in s: s=cut(s,'<section class="cw rv-sec" id="reviews">')
    if 'class="fd-ph"' in s: s=cut(s,'<div class="fd">')
    return s
def tools_out(s):
    # the owner's layout and text editors belong to the prototype; on the site anyone could open them with ?edit
    for a in (r'<style>\n/\* layout editor: only for the owner',r'<script>\n\(\(\)=>\{\n  // Layout editor\.',r'<style>\n\.te-tog\{',r'<script>\n// simple text editor \(owner only\)'):
        m=re.search(a,s)
        if not m: continue
        end='</style>' if m.group(0).startswith('<style') else '</script>'; e=s.index(end,m.start())+len(end); s=s[:m.start()]+s[e:]
    return s
def build(proto,live):
    s=tools_out(drafts(proto))
    # head: take the live head (lang, meta, icons, leads) up to and including the title
    lt=live.index('</title>')+8; pt=s.index('</title>')+8
    s=live[:lt]+s[pt:]
    s=re.sub(r'\n?<script>/\* prototype only: #preview[^<]*</script>','',s)
    s=re.sub(r'\n?<script>\n/\* TK-EMU:.*?</script>\n?','',s,flags=re.S)
    s=re.sub(r'<link rel="preconnect"[^>]*>\n?','',s)
    s=re.sub(r'<link rel="stylesheet" href="https://fonts\.googleapis\.com[^"]*">','<link rel="stylesheet" href="fonts/fonts.css">',s)
    s=s.replace('https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js','js/lenis.min.js')
    # requests go to the studio's Google Sheet (server/apps-script.gs answers with a receipt); the old fire-and-forget address is not used by the page
    s=re.sub(r'<script>window\.TK_LEADS="[^"]*"</script>','<script>window.TK_API="https://script.google.com/macros/s/AKfycbwlFiNNGP6N2kFq-pUsi3Ta6pME2kFvvc7BXgNq2YiRtTakF9eQ5YUQwp2m9KZmTdPCpQ/exec"</script>',s)
    if 'window.TK_API=' not in s: s=s.replace('</head>','<script>window.TK_API="https://script.google.com/macros/s/AKfycbwlFiNNGP6N2kFq-pUsi3Ta6pME2kFvvc7BXgNq2YiRtTakF9eQ5YUQwp2m9KZmTdPCpQ/exec"</script></head>',1)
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
