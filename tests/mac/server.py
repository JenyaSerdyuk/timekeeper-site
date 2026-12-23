# Time Keeper: local test stand. Serves only the folder "site" next to this file. Orders and votes stay here, nothing goes to the internet.
import http.server,json,os,re,subprocess,sys,time,urllib.parse
B=os.path.dirname(os.path.abspath(__file__)); SITE=os.path.join(B,'site'); PORT=8787; HOST='0.0.0.0' if 'wifi' in sys.argv else '127.0.0.1'
T={'html':'text/html; charset=utf-8','css':'text/css','js':'text/javascript','json':'application/json','webp':'image/webp','png':'image/png','jpg':'image/jpeg','svg':'image/svg+xml','woff2':'font/woff2','mp4':'video/mp4','ico':'image/x-icon'}
votes={}; orders={}
SIM=os.environ.get('TKSIM')  # simulator run: other open tabs must not write into its log
def rd(p): return open(p,encoding='utf-8').read()
class H(http.server.BaseHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(self,*a): pass
    def out(self,code,body,ct='application/json'):
        b=body if isinstance(body,bytes) else body.encode(); self.send_response(code); self.send_header('Content-Type',ct); self.send_header('Content-Length',str(len(b))); self.send_header('Cache-Control','no-store'); self.end_headers(); self.wfile.write(b)
    def do_GET(self):
        p=urllib.parse.unquote(self.path.split('?')[0])
        if SIM and 'iPhone' not in (self.headers.get('User-Agent') or ''): return self.out(403,'only the simulator now','text/plain')
        if p=='/qa': seen.append(1); return self.out(200,rd(B+'/qa.html'),T['html'])
        if p=='/qa.js': return self.out(200,rd(B+'/qa.js'),T['js'])
        if p.endswith('/'): p+='index.html'
        f=os.path.realpath(SITE+p)
        if not f.startswith(os.path.realpath(SITE)+os.sep) or not os.path.isfile(f): return self.out(404,'no','text/plain')
        if f.endswith('.html'):
            s=rd(f); s=re.sub(r'window\.TK_API="[^"]*"','window.TK_API="/api/requests"',s)
            k='<section class="cw cw-dev" id="device">'
            if k in s and '/mini/' not in p: s=s.replace(k,'<section class="cw" id="poll" aria-labelledby="pollQ" hidden><style>'+rd(SITE+'/js/poll.css')+'</style><h2></h2></section><script>window.TK_POLL=location.origin+"/api/poll"</script><script>'+rd(SITE+'/js/poll.js')+'</script>'+k,1)
            s=s.replace('<head>','<head><script src="/qa.js"></script>',1); return self.out(200,s,T['html'])
        self.out(200,open(f,'rb').read(),T.get(f.rsplit('.',1)[-1],'application/octet-stream'))
    def do_POST(self):
        b=self.rfile.read(int(self.headers.get('Content-Length') or 0)); p=self.path.split('?')[0]
        if SIM and 'iPhone' not in (self.headers.get('User-Agent') or ''): return self.out(403,'{}')
        try: d=json.loads(b or b'{}')
        except Exception: d={}
        if p=='/api/requests':
            i=self.headers.get('Idempotency-Key') or ''; orders[i]=d; return self.out(200,json.dumps({'saved':True,'id':i}))
        if p=='/api/poll':
            v=str(d.get('voter')); 
            if d.get('options'): votes[v]=list(d['options'])
            if v not in votes: return self.out(200,'{"voted":false}')
            c={'option_%02d'%i:0 for i in range(1,8)}
            for x in votes.values():
                for o in x: c[o]=c.get(o,0)+1
            return self.out(200,json.dumps({'voted':True,'mine':votes[v],'people':len(votes),'counts':c}))
        if p=='/shot':
            u=os.environ.get('TKSIM'); n=re.sub(r'[^A-Za-z0-9_-]','',str(d.get('n')))[:60]
            if u and n:
                os.makedirs(B+'/shots',exist_ok=True); subprocess.run(['xcrun','simctl','io',u,'screenshot','--type=jpeg',B+'/shots/'+os.environ.get('TKNAME','x')+'_'+n+'.jpg'],capture_output=True,timeout=40)
            return self.out(200,'{}')
        if p=='/log':
            with open(B+'/result.txt','a',encoding='utf-8') as f: f.write(time.strftime('%H:%M:%S ')+str(d.get('t'))[:4000]+'\n')
            print(str(d.get('t'))[:160],flush=True); return self.out(200,'{}')
        self.out(404,'{}')
print('Time Keeper test stand: http://localhost:%d/qa'%PORT,flush=True)
seen=[]
def opener():
    # a new simulator needs minutes to wake up: ask it to open the page again and again until the page really comes
    u=os.environ['TKSIM']
    for i in range(40):
        if seen: return
        try: r=subprocess.run(['xcrun','simctl','openurl',u,'http://localhost:%d/qa'%PORT],capture_output=True,text=True,timeout=90); m='open %d: %s %s'%(i,r.returncode,(r.stderr or '')[:160].replace(chr(10),' '))
        except Exception as e: m='open %d: %s'%(i,str(e)[:120])
        with open(B+'/open.txt','a') as f: f.write(time.strftime('%H:%M:%S ')+m+chr(10))
        for _ in range(20):
            if seen: return
            time.sleep(1)
        try: subprocess.run(['xcrun','simctl','io',u,'screenshot','--type=jpeg',B+'/wake.jpg'],capture_output=True,timeout=40)
        except Exception: pass
if os.environ.get('TKSIM'):
    import threading; threading.Thread(target=opener,daemon=True).start()
http.server.ThreadingHTTPServer((HOST,PORT),H).serve_forever()
