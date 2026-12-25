import re,sys,json
# The poll after "Ways to use it". Empty = the poll is not on the site. The address of the votes server goes here after the owner approves the answers and the server is deployed.
POLL_API=''
def poll(s):
    if not POLL_API or 'id="poll"' not in s: return s
    a=s.index('/*POLL-START*/'); b=s.index('/*POLL-END*/'); js=s[a:b]
    if 'text:null' in js or not re.fullmatch(r'https://[\w.-]+/api/poll',POLL_API): raise SystemExit('the poll has answers without a text or a wrong address')
    s=s.replace(' data-draft id="poll"',' id="poll"',1).replace('<script data-draft id="pollJs">','<script id="pollJs">window.TK_POLL='+json.dumps(POLL_API)+';',1)
    return s
def cut(s,start):
    # removes one <div>/<section> element together with everything inside it
    i=s.index(start); tag=re.match(r'<(\w+)',start).group(1); d=0
    for m in re.finditer(r'<(/?)'+tag+r'\b',s[i:]):
        d+=-1 if m.group(1) else 1
        if d==0: e=i+m.end(); return s[:i]+s[s.index('>',e)+1:]
    raise SystemExit('unclosed '+start)
def drafts(s):
    # reviews and the founder's letter stay in the prototype until the real text is there: the site never shows "to fill in"
    if 'Pain · to fill in' in s: s=cut(s,'<section class="cw rv-sec" id="reviews">')
    # anything marked data-draft waits for the owner's facts or approval
    while True:
        m=re.search(r'<\w+[^>]*\sdata-draft(?=[\s>])[^>]*>',s)
        if not m: break
        s=cut(s,m.group(0))
    return s
def tools_out(s):
    # the owner's layout and text editors belong to the prototype; on the site anyone could open them with ?edit
    for a in (r'<style>\n/\* layout editor: only for the owner',r'<script>\n\(\(\)=>\{\n  // Layout editor\.',r'<style>\n\.te-tog\{',r'<script>\n// simple text editor \(owner only\)'):
        m=re.search(a,s)
        if not m: continue
        end='</style>' if m.group(0).startswith('<style') else '</script>'; e=s.index(end,m.start())+len(end); s=s[:m.start()]+s[e:]
    return s
def build(proto,live):
    s=tools_out(drafts(poll(proto)))
    # head: the live head (lang, meta, icons, statistics) with the title inside it; the page itself comes from the prototype
    pt=s.index('</title>')+8; hb=live.index('<body>'); head=live[:hb]
    if '</title>' not in head: t=live[hb+6:live.index('</title>')+8]; assert t.startswith('<title>'); head=head.replace('</head>',t+'</head>',1)
    if '/js/stats.js' not in head: head=head.replace('</head>','<script src="/js/stats.js" defer></script></head>',1)
    s=head+'<body>'+s[pt:]
    s=re.sub(r'\n?<script>/\* prototype only: #preview[^<]*</script>','',s)
    s=re.sub(r'\n?<script>\n/\* TK-EMU:.*?</script>\n?','',s,flags=re.S)
    s=re.sub(r'<link rel="preconnect"[^>]*>\n?','',s)
    s=re.sub(r'<link rel="stylesheet" href="https://fonts\.googleapis\.com[^"]*">','<link rel="stylesheet" href="fonts/fonts.css">',s)
    s=s.replace('https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js','js/lenis.min.js')
    # requests go to the studio's Google Sheet (server/apps-script.gs answers with a receipt); no other address is allowed in the page
    s=re.sub(r'<script>window\.TK_API="[^"]*"</script>','',s); s=s.replace('</head>','<script>window.TK_API="https://script.google.com/macros/s/AKfycbwlFiNNGP6N2kFq-pUsi3Ta6pME2kFvvc7BXgNq2YiRtTakF9eQ5YUQwp2m9KZmTdPCpQ/exec"</script></head>',1)
    # on the site there is no local fallback: not stored on the server = not sent
    s=s.replace("return 'local'","return false")
    m=re.search(r'<p class="tk-cons tk-cons-static">.*?</p>',live); s=s.replace('<button type="submit" class="btn co-send" id="coSend">',m.group(0)+'<button type="submit" class="btn co-send" id="coSend">',1)
    i=live.index("<style>.tk-cons{"); tail=live[i:]
    # the first screen has the Order button, no email field: no "by submitting" line there
    if 'id="iOrder"' in s: tail=tail.replace("['rsvForm','pForm',","['pForm',")
    s=s.rstrip()
    if s.endswith('</body></html>'): s=s[:-14]
    j=tail.rindex('</script>')+9
    return s+tail[:j]+live[len(live.rstrip()):] if False else s+tail
if __name__=='__main__':
    p,l,o=sys.argv[1:4]
    r=build(open(p,encoding='utf-8').read(),open(l,encoding='utf-8').read())
    if re.search(r'yandex|TK_LEADS',r,re.I): raise SystemExit('a foreign request address is in the page')
    open(o,'w',encoding='utf-8').write(r)
