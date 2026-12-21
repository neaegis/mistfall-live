import {readFileSync as read, writeFileSync as write, mkdirSync} from 'node:fs'
import {build} from 'esbuild'
import {zipSync} from 'fflate'

const normalize=s=>s.replace(/\r\n/g,"\n")
// Preserve the embedded model and textures without tracking a second copy.
const assets=read('index.html','utf8').match(/<script id="assets" type="application\/json">[^<]+<\/script>/)?.[0]
if(!assets) throw Error('Restore index.html from Git to recover the embedded assets.')
const code=read('src/scene.js','utf8').replace('// SPIRITS',()=>read('src/spirits.js','utf8'))
const result=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,minify:true,target:'es2022'})
const html=normalize(read('src/template.html','utf8')).replace('<!-- assets -->',()=>assets).replace('<!-- script -->',()=>result.outputFiles[0].text)
const files={'index.html':Buffer.from(html)}
for(const name of ['CREDITS.txt','LICENSE-three.txt','project.json','preview.jpg','LivelyInfo.json','LivelyProperties.json','START.txt']){
 const bytes=read('package/'+name)
 if(name.endsWith('.json'))JSON.parse(bytes.toString())
 files[name]=name.endsWith('.jpg')?bytes:Buffer.from(normalize(bytes.toString()))
}
const zip=zipSync(files,{level:6,mtime:new Date(2026,0,1)})
mkdirSync('downloads',{recursive:true})
write('index.html',html)
write('downloads/Mistfall-Live.zip',zip)
