import {clone as cloneRig} from 'three/addons/utils/SkeletonUtils.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
const assets=JSON.parse(document.getElementById('assets').textContent)
document.getElementById('assets').remove()
const r=new T.WebGLRenderer({antialias:true,alpha:false})
document.body.append(r.domElement)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.05,160)
const V=T.Vector3, tau=2*Math.PI, rand=Math.random
let sensitivity=1,brightness=1,limit=60,paused=false
window.wallpaperPropertyListener={applyUserProperties(p){
 sensitivity=p.sensitivity?.value??sensitivity
 brightness=p.fire?.value??brightness
 limit=p.fps?.value??limit
}}
window.wallpaperPlaybackListener={setPaused(v){paused=v}}
window.wallpaperPropertyListener.setPaused=window.wallpaperPlaybackListener.setPaused;
const controls={sensitivity:[0,1.4],fire:[0,1.5],fps:[30,120]}
function setting(name,value){
 if(!Object.hasOwn(controls,name)||value==null||value===''||!Number.isFinite(+value))return
 const [min,max]=controls[name]
 window.wallpaperPropertyListener.applyUserProperties({[name]:{value:Math.max(min,Math.min(max,+value))}})
}
window.livelyPropertyListener=(name,value)=>setting(name,name==='fps'?value:value/100)
const params=new URLSearchParams(location.search)
for(const name of Object.keys(controls))setting(name,params.get(name))
function resize(){
 r.setPixelRatio(Math.min(1.5,devicePixelRatio,2400/Math.max(innerWidth,innerHeight,1)));r.setSize(innerWidth,innerHeight)
 camera.aspect=Math.max(innerWidth,1)/Math.max(innerHeight,1);camera.updateProjectionMatrix()
}
onresize=resize;resize()
scene.add(new T.HemisphereLight(0xffdfbc,0x845458,1.35))
function light(color,power,...pos){let l=new T.DirectionalLight(color,power);l.position.set(...pos);scene.add(l)}
light(0xffd5aa,1.3,4,6,5);light(0xff4915,2.1,-3,3,-4);light(0xaccaff,1.1,-5,2,2)
const flare=new T.PointLight(0xff4410,12,15)
scene.add(flare)
function texture(stops){
 let c=document.createElement('canvas');c.width=c.height=256
 let ctx=c.getContext('2d'),g=ctx.createRadialGradient(128,128,0,128,128,128)
 for(let [s,a] of stops)g.addColorStop(s,'rgba(255,255,255,'+a+')')
 ctx.fillStyle=g;ctx.fillRect(0,0,256,256);return new T.CanvasTexture(c)
}
const soft=texture([[0,1],[.12,.6],[.45,.16],[1,0]])
const spark=texture([[0,1],[.24,.95],[.42,.25],[1,0]])
const add={transparent:true,blending:T.AdditiveBlending,depthWrite:false}
function glow(color,x,y,z,w,h){
 let sp=new T.Sprite(new T.SpriteMaterial({...add,color,map:soft}))
 sp.position.set(x,y,z);sp.scale.set(w,h,1);scene.add(sp);return sp
}
const embers=Array.from({length:1350},()=>({x:rand()*32-16,y:rand()*15-4,z:rand()*9-7,s:rand(),phase:rand()*tau}))
const pos=new Float32Array(embers.length*3),col=new Float32Array(pos.length)
const geo=new T.BufferGeometry()
geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('color',new T.BufferAttribute(col,3))
const motes=new T.Points(geo,new T.PointsMaterial({...add,map:spark,size:.118,vertexColors:true}))
motes.frustumCulled=false;scene.add(motes)
const headFire=glow(0xff4205,0,0,0,1.7,2.2)
const shafts=Array.from({length:17},()=>glow(0xff5311,0,0,0,.4,3))
const bytes=Uint8Array.from(atob(assets.model),c=>c.charCodeAt(0))
const flame={value:1},time={value:0}
const inferno=new T.TextureLoader().load(assets.inferno)
inferno.wrapS=inferno.wrapT=T.RepeatWrapping
inferno.flipY=false;inferno.colorSpace=T.SRGBColorSpace
function firePlume(size,seed){
 const m=new T.ShaderMaterial({...add,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,uniforms:{clock:time,intensity:flame,seed:{value:seed}},
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;uniform float clock,intensity,seed;
 float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float noise(vec2 p){vec2 b=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(b),hash(b+vec2(1,0)),f.x),mix(hash(b+vec2(0,1)),hash(b+1.),f.x),f.y);}
 float fb(vec2 p){return noise(p)*.52+noise(p*2.08)*.28+noise(p*4.32)*.14+noise(p*8.9)*.06;}
 void main(){
 float t=clock*1.52+seed;
 vec2 p=vec2((v.x-.5)*2.,v.y);
 vec2 a=vec2(p.x*3.,p.y*3.-t);
 float x=p.x+(fb(a*.91)-.5)*(.5+p.y);
 float n=fb(vec2(x*5.,p.y*2.-t*1.9)+fb(a)*2.);
 float d=(1.-abs(x)*1.24-p.y*1.16)+(n-.5)*1.72;
 float h=smoothstep(.015,.33,p.y+.065*(n-.5))*(1.-smoothstep(.76,1.,p.y))*(1.-smoothstep(.7,1.,abs(p.x)));
 vec3 c=vec3(1.,.17,.003)*smoothstep(.02,.45,d)+vec3(1.,.63,.045)*smoothstep(.37,.84,d)+vec3(1.,.9,.68)*smoothstep(.57,1.13,d);
 gl_FragColor=vec4(c,intensity*h*1.25);
 }`})
 const plane=new T.Mesh(new T.PlaneGeometry(size,size*1.28),m);scene.add(plane);return plane
}
const crown=firePlume(1.38,0),baseFire=firePlume(1.47,31),second=firePlume(.96,12)
function anchor(mesh,x,y){
 const attr=mesh.geometry.attributes.position
 let best=Infinity,index=0
 for(let i=0;i<attr.count;i++){
  const cost=(attr.getX(i)-x)**2+(attr.getY(i)-y)**2-.007*attr.getZ(i)
  if(cost<best){best=cost;index=i}
 }
 return v=>mesh.getVertexPosition(index,v)
}
const bolts=[]
// Follow the outer edge of each skinned blade, including while the camera orbits.
function shoulderEffect(mesh,side,vfx){
 const vertices=mesh.geometry.attributes.position
 const edge=[[1,4.86,-1.95],[1.31,4.75,-1.83],[1.54,4.55,-1.62],[1.69,4.35,-1.32],[1.73,4.25,-1.14],[1.86,4.25,-1.04]]
 const nodes=edge.map(([x,y,z])=>{
  let best=Infinity,index=0
  for(let i=0;i<vertices.count;i++){
   const cost=(vertices.getX(i)-x*side)**2+(vertices.getY(i)-y)**2+(vertices.getZ(i)-z)**2
   if(cost<best){best=cost;index=i}
  }
  return {index,p:new V(),light:glow(0x8dbaff,0,0,0,1.08,1.08)}
 })
 const arc=new T.BufferAttribute(new Float32Array(51*3),3)
 const line=new T.Line(new T.BufferGeometry().setAttribute('position',arc),new T.LineBasicMaterial({...add,color:0xc2e4ff}))
 line.frustumCulled=false;scene.add(line)
 const haze=nodes.map((_,j)=>{
  const sp=new T.Sprite(new T.SpriteMaterial({...add,color:0x9acfff,map:vfx['smoke1_seq'+j]}))
  scene.add(sp)
  return sp
 })
 const lift=new V(),v=new V()
 bolts.push(t=>{
  const strength=flame.value*(.88+.12*Math.sin(5.1*t+side))
  camera.getWorldDirection(lift).multiplyScalar(-.09)
  nodes.forEach(({index,p,light},j)=>{
   mesh.getVertexPosition(index,p).add(lift)
   light.position.copy(p)
   const fog=haze[j],u=(t*.57+j*.39+side*.22)%1
   fog.position.copy(p)
   fog.position.y+=u*.21
   fog.position.x+=side*(.045+u*.09)
   fog.material.rotation=t*.38+side*j
   fog.material.opacity=.32*strength*Math.sin(Math.PI*u)
   fog.scale.setScalar(.51+u*.51)
   light.material.opacity=strength*(j===0?.18:.28)
  })
  const beat=Math.floor(t*11)
  for(let i=0;i<=50;i++){
   const k=Math.min(4,Math.floor(i/10)),u=i/10-k
   v.lerpVectors(nodes[k].p,nodes[k+1].p,u)
   const a=beat*7.31+side*2.7+i*11.13
   const drift=Math.sin(Math.PI*i/50)*(.07+.07*Math.sin(7*t+i*.21))
   arc.setXYZ(i,v.x+side*(drift+.024*Math.sin(a)),v.y+drift+.035*Math.sin(a*3.1),v.z+.029*Math.cos(a*1.7))
  }
  arc.needsUpdate=true
  line.material.opacity=strength*(.36+.19*Math.sin(12*t+side))
 })
}
function armEffect(mesh,side){
 const pts=[[1.35,3.8],[1.83,3.24],[2.5,2.85],[2.83,3.46],[2.16,2.35],[2.62,2.17]].map(([x,y])=>anchor(mesh,x*side,y))
 const a=new V(),b=new V()
 for(const [u,v] of [[0,1],[1,2],[2,3],[2,4],[4,5]]){
 const geo=new T.BufferGeometry(),buf=new T.BufferAttribute(new Float32Array(19*3),3)
 geo.setAttribute('position',buf)
 const line=new T.Line(geo,new T.LineBasicMaterial({...add,color:0xffe6f4}))
 line.frustumCulled=false;scene.add(line)
 const core=glow(0xff454c,0,0,0,1.12,1.12),shine=glow(0xffeeee,0,0,0,.4,.4)
 const seed=rand()*tau
 bolts.push(t=>{
  pts[u](a);pts[v](b);a.z+=.13;b.z+=.13
  const p=new V(),beat=Math.floor(t*13)
  for(let i=0;i<=18;i++){
   p.lerpVectors(a,b,i/18)
   const d=.052*Math.sin(Math.PI*i/18)
   buf.setXYZ(i,p.x+d*Math.cos(beat+seed+27*i),p.y+d*Math.sin(beat*2+seed+31*i),p.z)
  }
  buf.needsUpdate=true
  core.position.copy(b);shine.position.copy(b)
  shine.material.opacity=line.material.opacity=core.material.opacity=brightness*(.74+.23*Math.sin(11*t+seed))
 })
 }
}

new GLTFLoader().parse(bytes.buffer,'',async ({scene:model,animations})=>{
 scene.add(model)
 let armor,wings,topAnchor,bottomAnchor
 const eyes=[]
 model.traverse(o=>{
  if(!o.isSkinnedMesh)return
  o.frustumCulled=false
  const part=o.material.name.split(' ')[0]
  if(part==='wings')wings=o
  const lava=part==='arcana_head'||part==='arms'||part==='wings'
  const mask=part==='arcana_head',body=part==='arcana'&&!o.name.includes('rocks'),arms=part==='arms',pauldron=part==='shoulders'
  if(mask){
   topAnchor=anchor(o,0,4.87)
   for(let sign of [-1,1])eyes.push([anchor(o,sign*.172,4.51),glow(0xff8f18,0,0,0,.34,.18),glow(0xffffee,0,0,0,.115,.076)])
  }
  if(pauldron)armor=o
  if(arms){armEffect(o,-1);armEffect(o,1)}
  if(body)bottomAnchor=anchor(o,0,.25)
  const mat=o.material
  mat.map.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy())
  mat.side=T.DoubleSide
  mat.onBeforeCompile=shader=>{
   if(pauldron){
    shader.vertexShader='varying vec3 armorPos;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n armorPos=position;')
    shader.fragmentShader='varying vec3 armorPos;\n'+shader.fragmentShader
   }
   shader.uniforms.fire=flame;shader.uniforms.uTime=time;shader.uniforms.inferno={value:inferno}
   shader.fragmentShader='uniform sampler2D inferno;uniform float fire,uTime;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.5);
   float amount=texture2D(roughnessMap,vRoughnessMapUv).r;
   vec3 tint=diffuseColor.rgb;
   ${pauldron?`
    float x=abs(armorPos.x),y=armorPos.y,z=armorPos.z;
    float high=smoothstep(4.05,4.58,y)*smoothstep(.75,1.18,x);
    float rear=smoothstep(1.48,2.4,-z)*smoothstep(3.2,4.04,y)*smoothstep(1.1,1.48,x);
    float frost=max(high,rear);
    float crest=smoothstep(1.44,1.57,x+(y-4.55)*1.32)*high;
    totalEmissiveRadiance+=fire*vec3(.54,.79,1.)*crest*.79;
    float pulse=.93+.07*sin(5.*uTime+z*4.+x*3.);
    vec3 blue=vec3(.484529,.797738,.906332);
    float vein=smoothstep(.03,.46,tint.r+tint.g+tint.b);
    totalEmissiveRadiance+=fire*pulse*(blue*rim*(.105+frost*1.56)
        +frost*vec3(.66,.83,1.)*(.006+vein*.096+amount*.025));
   `:arms?`
    totalEmissiveRadiance+=tint*.25+vec3(.11,.16,.22)*rim*.17;
    totalEmissiveRadiance+=amount*tint*fire*.75;
   `:`
    vec3 lava=texture2D(inferno,vMapUv*vec2(2.,3.)+fract(vec2(.197,.035)*uTime)).rgb;
    totalEmissiveRadiance=fire*(totalEmissiveRadiance*1.35+lava*amount*(.42+1.35*tint)+tint*.19);
    totalEmissiveRadiance+=rim*tint*.19;
   `}
   `)
  }
  mat.customProgramCacheKey=()=>part
 })
 // Keep the wings on their original standalone skeleton. Only transfer the attachment position.
 wings.visible=false
 const wingFile=await new GLTFLoader().parseAsync(Uint8Array.from(atob(assets.wings),c=>c.charCodeAt(0)).buffer,'')
 const rig=wingFile.scene,wingRoot=rig.getObjectByName('spine2_jnt')
 const wingMix=new T.AnimationMixer(rig),wingMat=wings.material
 wingMat.transparent=true
 wingMat.depthWrite=true
 wingMat.forceSinglePass=true
 rig.traverse(o=>{if(o.isSkinnedMesh){o.visible=!o.name.includes('lod1');o.material=wingMat;o.frustumCulled=false}})
 scene.add(rig)
 wingMix.clipAction(wingFile.animations[0]).play()
 const offset=new V(),attach=new V()
 const ultClip=animations[4]
 const bodyTracks=new Set(animations[0].tracks.map(tr=>tr.name))
 ultClip.tracks=ultClip.tracks.filter(tr=>bodyTracks.has(tr.name))
 ultClip.resetDuration()
 const mixer=new T.AnimationMixer(model),acts=animations.map(a=>mixer.clipAction(a))
 const head=model.getObjectByName('Head0_JNT'),neck=model.getObjectByName('Neck0_JNT'),spine=model.getObjectByName('Spine2_JNT')
 let state=0,queue=[],side=1,count=0,action,elapsed=0,tx=0,ty=0,x=0,y=0,weight=1,dist=12,height=2.65
 const saved=new Map(),point=new V()
 const initialWeights=acts.map(()=>0)
 let transition=0,blendTime=0
 function start(i,dir=0){
  side=dir
  // Preserve all current weights if a new click interrupts a crossfade.
  acts.forEach((a,j)=>initialWeights[j]=a.isScheduled()?a.getEffectiveWeight():0)
  blendTime=!action?0:i===0?.32:i===5?.18:i===4?.22:.155
  transition=0
  state=i
  elapsed=0
  action=acts[i]
  if(i||!action.isScheduled())action.reset()
  action.setLoop(i?T.LoopOnce:T.LoopRepeat,i?1:Infinity)
  action.clampWhenFinished=!!i
  action.setEffectiveWeight(blendTime?initialWeights[i]:1).play()
  document.body.dataset.clip=animations[i].name
  if(i===5)count=0
 }
 start(0)
 function click(dir){
  if(paused||state>=4||count>=3)return
  count++
  if(!state)start(count,dir);else queue.push(dir)
 }
 onpointerdown=e=>{if(e.button===0&&e.isPrimary)click(e.clientX<innerWidth*.5?-1:1)}
 onpointermove=e=>{tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1}
 document.onpointerleave=()=>{tx=ty=0}
 function turn(bone,k){
  saved.set(bone,bone.quaternion.clone())
  const q=bone.parent.getWorldQuaternion(new T.Quaternion())
  const turn=new T.Quaternion().setFromEuler(new T.Euler(y*k*.56,x*k,0,'YXZ'))
  bone.quaternion.premultiply(q.clone().invert().multiply(turn).multiply(q))
 }
 // SPIRITS
 for(const sign of [-1,1])shoulderEffect(armor,sign,vfx)
 const sat=v=>Math.max(0,Math.min(1,v)),smooth=v=>sat(v)**2*(3-2*sat(v))
 const burst=Array.from({length:7},(_,i)=>firePlume(2.35,i*5))
 let returnTime=1,angle=.09,orbit=0,last=0
 rig.visible=true
 r.compile(scene,camera)
 rig.visible=false
 document.getElementById('status').remove()
 r.setAnimationLoop(now=>{
  if(paused||document.hidden){last=now;return}
  if(now-last<1000/limit-.6)return
  const dt=Math.min(.12,(now-last)/1000);last=now
  const t=time.value+=dt
  for(const [b,q] of saved)b.quaternion.copy(q)
  if(state&&(action.paused||(state===4&&action.time>=2.49))){
   if(state===3)start(4)
   else if(state===4)start(5)
   else if(queue.length)start(state+1,queue.shift())
   else start(0)
  }
  transition+=dt
  const mix=blendTime?smooth(transition/blendTime):1
  acts.forEach((a,j)=>{
   if(!a.isScheduled())return
   if(mix===1&&a!==action){a.stop();return}
   a.setEffectiveWeight(initialWeights[j]*(1-mix)+(a===action?mix:0))
  })
  action.timeScale=state===4?1-.42*smooth((action.time-1.38)/.22)*(1-smooth((action.time-2.18)/.21)):1
  mixer.update(dt)
  elapsed=action.time
  const ease=(v,w,k)=>T.MathUtils.damp(v,w,k,dt)
  x=ease(x,tx,6);y=ease(y,ty,6);weight=ease(weight,state?0:1,10)
  const follow=weight*sensitivity
  turn(spine,.14*follow);turn(neck,.18*follow);turn(head,.40*follow)
  head.getWorldPosition(point)
  const ult=state===4,cast=state>0&&state<4
  const progress=elapsed/animations[state].duration
  const phase=ult?sat((elapsed-1.52)/.84):cast?sat((progress-.52)/.48)**.68:-1
  const f=Math.max(0,Math.min(1,phase)),power=Math.sin(f*Math.PI)
  const radius=ult?f*12:1.55*f+.3
  const center=0
  const depth=cast?state*1.65:0
  rig.visible=ult&&elapsed>.13&&elapsed<2.39
  if(rig.visible){
    wingMix.setTime(Math.min(3.96,elapsed*1.52+.22))
    rig.position.set(0,0,0)
    wingRoot.getWorldPosition(offset)
    spine.getWorldPosition(attach)
    rig.position.subVectors(attach,offset)
    rig.position.z-=.32
    wingMat.opacity=smooth((elapsed-.13)/.3)*smooth((2.39-elapsed)/.28)
  }
  const release=ult?(elapsed-1.52)/.84:-1
  if(ult&&elapsed<2.10)returnTime=0
  else returnTime+=dt
  const overhead=(ult?smooth((elapsed-1.20)/.62):state===5?1:0)*(1-smooth(returnTime/.77))
  const wide=ult
  const zoom=wide?26:state===5?16:cast?17.6+state*.82:13.6
  dist=ease(dist,zoom,5)
  height=ease(height,ult?4.85:cast?2.45:state===5?3.2:2.98,5)
  angle=ease(angle,.093+(cast?.14:ult?.15:0),6)
  orbit=ease(orbit,cast?-side*.81:0,8)
  const pitch=T.MathUtils.lerp(angle,Math.PI/2,overhead)
  const yaw=orbit*(1-overhead)
  const d=T.MathUtils.lerp(dist*Math.max(1,1.13/camera.aspect),47*Math.max(1,1/camera.aspect),1-(1-overhead)**2)
  camera.rotation.set(-pitch,yaw,0,'YXZ')
  camera.position.set(0,0,d).applyQuaternion(camera.quaternion)
  camera.position.y+=height*(1-overhead)
  for(const plane of [crown,second,baseFire])plane.quaternion.copy(camera.quaternion)
  souls(t,release)
  burst.forEach((p,i)=>{
    p.visible=cast&&power>.001
    if(!p.visible)return
    const a=i*tau/7,h=power*(1.15+.45*Math.sin(i*11))
    p.position.set(Math.sin(a)*radius*.67,h*1.15,depth+Math.cos(a)*radius*.67)
    p.scale.set(power*.85,h,1);p.quaternion.copy(camera.quaternion)
  })
  flame.value=(.93+.075*Math.sin(4*t)+power*.45)*brightness
  model.updateMatrixWorld(true)
  topAnchor(point)
  crown.position.copy(point);crown.position.y+=.48;crown.position.z+=.24
  second.position.copy(point);second.position.y+=.48;second.position.z+=.31;second.position.x-=.09
  bottomAnchor(baseFire.position);baseFire.position.y+=.35;baseFire.position.z+=.16
  headFire.position.copy(point);headFire.position.y+=.2;headFire.position.z+=.36
  for(const [get,sp,eye] of eyes){
    get(sp.position);sp.position.z+=.048;eye.position.copy(sp.position)
    eye.material.opacity=sp.material.opacity=brightness
  }
  bolts.forEach(fn=>fn(t))
  headFire.material.opacity=.36*flame.value
  flare.position.set(center,1.3,1+depth);flare.intensity=(5+power*50)*brightness

  shafts.forEach((s,i)=>{
   const a=tau*i/17,h=(ult?5:4)*(1+.34*Math.sin(73*i))*power
   s.position.set(center+Math.cos(a)*radius,h*.36,depth+Math.sin(a)*radius)
   s.scale.set(ult?1.5:.68,h,1);s.material.opacity=cast?brightness*power*.54:0
  })
  embers.forEach(({x,y,z,s,phase},i)=>{
   const j=i*3
   let amp=s*s
   if(i<620){
    pos[j]=x+.42*Math.sin(t*s+phase);pos[j+1]=(y+5+t*(.26+s*.6))%15-4;pos[j+2]=z
    amp*=.15+.12*Math.sin(t*2+phase)
   }else if(i<860){
    const u=(t*(.55+s*.4)+s*8)%1
    pos[j]=point.x+.33*Math.sin(phase+t)*(1-u)+.09*Math.sin(u*6+t)
    pos[j+1]=point.y+.18+u*1.45;pos[j+2]=point.z+.23*Math.cos(phase)
    amp=1-u
   }else{
    const a=ult?Math.round(phase/tau*17)*tau/17:phase,d=radius*(.68+s*.42)
    pos[j]=center+d*Math.cos(a);pos[j+1]=power*(.2+Math.abs(y)*.44);pos[j+2]=depth+d*Math.sin(a)
    amp=cast?power*1.8:0
   }
   col[j]=amp;col[j+1]=amp*(.075+.36*s);col[j+2]=amp*.026
  })
  geo.attributes.position.needsUpdate=geo.attributes.color.needsUpdate=true
  motes.material.opacity=brightness
  r.render(scene,camera)
 })
})

