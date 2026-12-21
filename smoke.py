from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from functools import partial
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
import json
with TemporaryDirectory() as tmp,sync_playwright() as pw:
 d=Path(tmp)/'test site'
 with ZipFile('downloads/Mistfall-Live.zip') as archive:
  assert archive.testzip() is None
  archive.extractall(d)
 assert (d/'index.html').read_bytes()==Path('index.html').read_bytes()
 for file,key in [('LivelyInfo','FileName'),('project','file')]:
  assert json.loads((d/(file+'.json')).read_text(encoding='utf8'))[key]=='index.html'
 server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=tmp))
 Thread(target=server.serve_forever,daemon=True).start()
 b=pw.chromium.launch(channel='msedge',args=['--enable-unsafe-swiftshader'])
 for local in [True,False]:
  t=b.new_page(viewport=dict(width=800,height=450))
  errors=[]; requests=[]
  t.on('pageerror',lambda e: errors.append(str(e)))
  t.on('request',lambda r:requests.append(r.url[:70]) if r.url.startswith('http') else None)
  t.context.set_offline(local)
  t.goto((d/'index.html').as_uri() if local else f'http://127.0.0.1:{server.server_port}/test%20site/index.html?fps=45&fire=0.9')
  t.wait_for_function('document.body.dataset.clip==="idle"&&!document.querySelector("#status")')
  t.evaluate("""()=>{window.clips=[];new MutationObserver(()=>clips.push(document.body.dataset.clip)).observe(document.body,{attributes:true,attributeFilter:['data-clip']});livelyPropertyListener('fire',100);wallpaperPropertyListener.applyUserProperties({fps:{value:60}})}""")
  if local:
   for x in [80,700,80]: t.mouse.click(x,214)
   t.wait_for_function('clips.length>=6',timeout=45000)
   assert t.evaluate('clips')==['cast1_shadowraze_a','cast1_shadowraze_b','cast1_shadowraze_c','cast6_requiem_arcana','taunt_fiendish_swag','idle']
  else:
   t.set_viewport_size(dict(width=390,height=844))
   t.wait_for_timeout(600)
   assert t.evaluate('document.querySelector("canvas").clientHeight')==844
  print(local,requests,errors)
  assert len(requests)==int(not local) and not errors
  t.close()
 b.close()
 server.shutdown()
