"""python3 film.py still 0.3 4.2 ...  -> st_*.jpg   |   python3 film.py render 0 2 4 -> s0.mp4 ...
world.js muss bereitstellen: window.scenes=[[start,ende],...], window.END, window.shot(t)->JPEG-dataURL, window.ready"""
import sys,base64,subprocess,time,os,threading,functools,http.server
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=os.getcwd()));threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport=dict(width=1080,height=1920));pg.set_default_timeout(280000)
    pg.on('console',lambda m:print('LOG',m.text[:900]) if m.type in('error','warning') and 'ReadPixels' not in m.text else None);pg.on('pageerror',lambda e:print('FEHLER',e))
    pg.goto(f'http://localhost:{srv.server_port}/index.html');pg.wait_for_function('window.ready')
    g=lambda t:base64.b64decode(pg.evaluate('t=>shot(t)',t).split(',')[1])
    if sys.argv[1]=='still':
        for t in sys.argv[2:]:
            s=time.time();open(f'st_{t}.jpg','wb').write(g(float(t)));print(t,round(time.time()-s,2),'s')
    else:
        sc=pg.evaluate('scenes');N=round(pg.evaluate('END')*30)
        for i in map(int,sys.argv[2:]):
            f0=round(sc[i][0]*30);f1=N if i==len(sc)-1 else round(sc[i][1]*30);s=time.time()
            ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-vf','scale=in_range=full:out_range=tv,format=yuv420p','-c:v','libx264','-crf','16','-preset','veryfast','-r','30',f't{i}.mp4'],stdin=subprocess.PIPE)
            for f in range(f0,f1): ff.stdin.write(g(max(f/30,sc[i][0]+1e-4)))
            ff.stdin.close();assert ff.wait()==0;os.rename(f't{i}.mp4',f's{i}.mp4');print('Szene',i,f1-f0,'Bilder',round(time.time()-s),'s',flush=True)
    b.close()
