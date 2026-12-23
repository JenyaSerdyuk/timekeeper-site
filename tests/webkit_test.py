# The engine of Safari (WebKitGTK), Linux only:  apt install webkit2gtk-driver xvfb && pip install selenium
# xvfb-run -a -s "-screen 0 1600x1000x24" python3 tests/webkit_test.py      It is not an iPhone: no touch, no Safari bars.
import glob,json,os,signal,subprocess,time
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.webkitgtk.options import Options
from selenium.webdriver.webkitgtk.service import Service
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS="import {start} from './tests/e2e/serve.mjs';const s=await start();console.log(s.url);process.stdin.on('data',m=>{m=String(m).trim();if(m==='rows')console.log(s.rows());else{s.mode=m;console.log('ok')}})"
srv=subprocess.Popen(['node','--no-warnings','--input-type=module','-e',JS],cwd=ROOT,stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True);U=srv.stdout.readline().strip()
def ask(m):srv.stdin.write(m+'\n');srv.stdin.flush();return srv.stdout.readline().strip()
o=Options();o.binary_location=(glob.glob('/usr/lib/*/webkit2gtk-4.1/MiniBrowser')+['MiniBrowser'])[0];o.add_argument('--automation')
bad=[];n=0
def bell(*a):raise TimeoutError('the browser is stuck')
signal.signal(signal.SIGALRM,bell)
def start():
    for k in range(3):
        try:signal.alarm(40);d=webdriver.WebKitGTK(options=o,service=Service('/usr/bin/WebKitWebDriver'));signal.alarm(300);return d
        except Exception:signal.alarm(0);subprocess.run(['pkill','WebKitWebDriver']);subprocess.run(['pkill','MiniBrowser']);time.sleep(1)
    raise SystemExit('WebKit does not start')
def until(f,sec=20):
    e=time.time()+sec
    while time.time()<e:
        if f():return True
        time.sleep(.2)
    return bool(f())
def ok(name,c,info=''):
    global n;n+=1
    if not c:bad.append(name)
    print('PASS' if c else 'FAIL',name,'' if c else info,flush=True)
DONE="return !document.getElementById('coDone').hidden&&document.getElementById('coDone').getClientRects().length>0"
for w,h in((390,844),(820,1100),(1440,900)):
    for path in('/','/de/','/ar/','/mini/'):
        t=f'[{w} {path}]';d=start();J=d.execute_script
        try:
            d.set_window_size(w,h);d.get(U+path);time.sleep(2.5);J("window.__e=[];addEventListener('error',e=>__e.push(e.message))")
            ok(t+' opens, nothing wider than the screen',J("return document.documentElement.scrollWidth-innerWidth")<=1,J("return [document.documentElement.scrollWidth,innerWidth]"))
            J("document.body.focus();dispatchEvent(new Event('pointerdown'))");b=d.find_element(By.TAG_NAME,'body');m=J("return document.documentElement.scrollHeight-innerHeight")
            def press(key,done):   # as a person does: Page Down to the end, Page Up to the top
                last=-1;still=0
                for k in range(60):
                    b.send_keys(key);time.sleep(.8);y=J("return Math.round(scrollY)")
                    if done(y):return y
                    still=still+1 if y==last else 0;last=y
                    if still>9:return y
                return last
            low=press(Keys.PAGE_DOWN,lambda y:y>=J("return document.documentElement.scrollHeight-innerHeight")-8);top=press(Keys.PAGE_UP,lambda y:y<=8)
            ok(t+' Page Down reaches the end, Page Up the top',low>=m*(.8 if 'mini' in path else .97) and top<=8,[m,low,top])
            J("localStorage.setItem('tk_cart',JSON.stringify([{i:2,v:1,q:2},{i:0,v:0,q:1}]))");d.refresh();time.sleep(2.5)
            J("window.__e=[];addEventListener('error',e=>__e.push(e.message));cartB.click();coEmail.value='test@example.org';coName.value='QA'");time.sleep(.6)
            r=int(ask('rows'));ask('offline');J("coForm.requestSubmit()")
            ok(t+' no connection: a reason is shown, no success',until(lambda:J("return !coSend.disabled&&coErr.textContent.length>5")) and not J(DONE) and int(ask('rows'))==r,J("return [coErr.textContent,coSend.disabled]"))
            ask('ok');J("coForm.requestSubmit();coForm.requestSubmit()")
            ok(t+' the order is saved once and success is shown',until(lambda:J(DONE)) and int(ask('rows'))==r+1,[ask('rows'),r,J("return coErr.textContent")])
            ok(t+' no errors on the page',not J("return __e"),J("return __e"))
        except Exception as e:ok(t+' '+type(e).__name__,False,str(e)[:300])
        finally:
            signal.alarm(0)
            try:signal.alarm(10);d.quit()
            except Exception:pass
            signal.alarm(0)
print('PASS' if not bad else 'FAILED',n-len(bad),'of',n,'webkit');srv.kill();os._exit(bool(bad))
