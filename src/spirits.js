 const fxLoader=new T.TextureLoader()
 const vfx=Object.fromEntries(Object.entries(assets.effects).map(([name,url])=>{
   const tex=fxLoader.load(url);tex.wrapS=tex.wrapT=T.RepeatWrapping
   return [name,tex]
 }))
 const handSource=await new GLTFLoader().parseAsync(Uint8Array.from(atob(assets.hand),c=>c.charCodeAt(0)).buffer,'')
 const handMat=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{clock:time,fade:{value:1},lava:{value:inferno}},
 vertexShader:`
 #include <common>
 #include <skinning_pars_vertex>
 varying vec3 norm;varying vec3 rest;
 void main(){
 #include <beginnormal_vertex>
 #include <skinbase_vertex>
 #include <skinnormal_vertex>
 #include <begin_vertex>
 #include <skinning_vertex>
 norm=normalize(normalMatrix*objectNormal);rest=position;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);
 }`,
 fragmentShader:`varying vec3 norm;varying vec3 rest;uniform float clock,fade;uniform sampler2D lava;
 void main(){
 float edge=pow(1.-abs(normalize(norm).z),1.6);
 float fire=texture2D(lava,vec2(rest.x+rest.y*.68,rest.z-clock*.32)).r;
 vec3 c=vec3(.024,.012,.009)+vec3(.15,.048,.009)*fire+pow(edge,1.55)*vec3(1.43,.88,.22)+smoothstep(.59,.87,fire)*vec3(.86,.43,.04);
 gl_FragColor=vec4(c,fade);
 }`})
 const spirits=new T.Group()
 scene.add(spirits)
 const countSouls=18
 const tile=new T.PlaneGeometry(1,1)
 const blaze=new T.ShaderMaterial({...add,uniforms:{clock:time,fade:{value:0},lava:{value:inferno},shell:{value:vfx.particle_sphere_02}},
 vertexShader:`varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 p;uniform float clock,fade;uniform sampler2D lava,shell;
 void main(){
 float r=length(p),a=atan(p.y,p.x);
 vec2 uv=vec2(a*.31831+clock*.33,r*.75-clock*.66);
 float n=texture2D(lava,uv).r+texture2D(lava,p*.57+clock*.23).r;
 float h=texture2D(shell,p*.5+.5).r;
 float w=r-.15*n-.03*sin(9.*a+clock*11.);
 vec3 c=vec3(1.,.034,.003)*exp(-r*r*3.4)*1.25;
 c+=vec3(1.,.29,.012)*(1.-smoothstep(.21,.5,w))*(.85+h);
 c+=vec3(1.,.86,.34)*(1.-smoothstep(.16,.36,w))*(.75+n);
 gl_FragColor=vec4(c,fade*(1.-smoothstep(.66,1.,r)));
 }`})
 const thread=new T.ShaderMaterial({...add,side:T.DoubleSide,uniforms:{fade:{value:0},clock:time},
 vertexShader:`varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 p;uniform float fade,clock;
 void main(){
 float u=abs(2.*p.x-1.),v=p.y;
 float hot=exp(-u*16.)+.42*exp(-u*4.);
 vec3 c=mix(vec3(1.,.31,.026),vec3(1.,.86,.38),v);
 gl_FragColor=vec4(c,fade*hot*smoothstep(.04,.51,v)*(.78+.22*sin(42.*v-13.*clock)));
 }`})
 const coalMat=new T.MeshStandardMaterial({color:0x160d0a,emissive:0x0c0401,flatShading:true,transparent:true,roughness:.88})
 const rocks=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),coalMat,countSouls*9)
 rocks.frustumCulled=false;rocks.renderOrder=4;spirits.add(rocks)
 const temp=new T.Object3D()
 const sparks=new T.BufferAttribute(new Float32Array(countSouls*30*3),3)
 const ash=new T.Points(new T.BufferGeometry().setAttribute('position',sparks),new T.PointsMaterial({...add,color:0xffdd64,size:.18,map:spark}))
 ash.frustumCulled=false;spirits.add(ash)
 const ghosts=Array.from({length:countSouls},(_,k)=>{
  const group=new T.Group(),theta=k*tau/countSouls+.08
  group.rotation.y=theta;spirits.add(group)
  const hand=cloneRig(handSource.scene)
  hand.traverse(m=>{if(m.isSkinnedMesh){m.material=handMat;m.frustumCulled=false;m.renderOrder=5}})
  group.add(hand)
  const mix=new T.AnimationMixer(hand)
  mix.clipAction(handSource.animations[0]).play()
  const core=new T.Mesh(tile,blaze);group.add(core)
  const line=new T.Mesh(new T.PlaneGeometry(1,1,1,21),thread)
  line.frustumCulled=false;group.add(line)
  const wisps=Array.from({length:7},(_,j)=>{
   const smoke=j<3
   const sp=new T.Sprite(new T.SpriteMaterial({transparent:true,depthWrite:false,blending:smoke?T.NormalBlending:T.AdditiveBlending,map:smoke?vfx['smoke1_seq'+(j+k)%6]:vfx.fire_particle_10_low_seq0_10,color:smoke?0x44332e:0xffce52}))
   group.add(sp);sp.renderOrder=smoke?-2:2;return sp
  })
  return (t,v,alpha)=>{
   const d=1.05+v*(11.7+.23*Math.sin(k*17)),h=.86+.19*Math.sin(t*5+k)
   const size=smooth(v*5)*(.66+.34*v)
   mix.setTime(t+k*.173)
   hand.position.set(0,h+.25,d+.04)
   hand.rotation.set(-.42+.18*Math.sin(t*7+k),Math.PI,.24*Math.sin(t*4+k))
   hand.scale.setScalar(1.43*size)
   core.position.set(0,h,d)
   core.quaternion.copy(group.quaternion).invert().multiply(camera.quaternion)
   core.rotateZ(k*5+t*1.6);core.scale.setScalar(4.5*size)
   const attr=line.geometry.attributes.position
   for(let i=0;i<=21;i++){
    const u=1-i/21,x=.08*Math.sin(9*u+t*4+k)+.02*Math.sin(28*u+k)
    const w=.08+.21*u
    for(let j=0;j<2;j++)attr.setXYZ(2*i+j,x+(j?1:-1)*w,h+.08*Math.sin(6*u+k),d*u)
   }
   attr.needsUpdate=true
   wisps.forEach((sp,j)=>{
    const smoke=j<3,u=(t*1.23+j*.37+k*.149)%1,a=j*7+k*5+u
    const scale=size*(smoke?1.8+u:1.55+u*.36)
    sp.scale.set(scale,scale,1)
    sp.position.set(Math.sin(a)*.64*size,h+.15+u*.45,d+Math.cos(a)*.57*size-u*(smoke?2.45:.73))
    sp.material.rotation=a
    sp.material.opacity=alpha*Math.sin(Math.PI*u)*(smoke?.98:1.38)
    if(!smoke)sp.material.map=vfx['fire_particle_10_low_seq0_'+Math.floor(45*u)]
   })
   const sn=Math.sin(theta),cs=Math.cos(theta)
   for(let j=0;j<30;j++){
    const u=(t*1.4+j*.618+k*.13)%1,a=13*j+t+k
    let x=Math.sin(a)*(.44+u*.64),z=d*(1-u*.89)
    sparks.setXYZ(k*30+j,x*cs+z*sn,h+Math.cos(a)*.55,x*-sn+z*cs)
    if(j>=9)continue
    const angle=j*2.39+k*17+t*1.75,rad=(.9+.34*Math.sin(j*17+k))*size
    x=rad*Math.cos(angle);z=d+rad*Math.sin(angle)-(j<3?u*2.5:0)
    temp.position.set(x*cs+z*sn,h+.28+.28*Math.sin(j*7+t*4),z*cs-x*sn)
    temp.rotation.set(j+t*4,theta+j*.32,t+j)
    const sc=size*(j<3?.2*(1-u):.18+.07*Math.sin(k*13+j))
    temp.scale.set(sc,sc*.88,sc*1.63);temp.updateMatrix()
    rocks.setMatrixAt(k*9+j,temp.matrix)
   }
  }
 })
 function souls(t,p){
  spirits.visible=p>0&&p<1
  if(!spirits.visible)return
  const alpha=smooth(p*9)*(1-smooth((p-.74)/.26)),v=1-(1-p)**1.43
  blaze.uniforms.fade.value=thread.uniforms.fade.value=alpha*brightness
  handMat.uniforms.fade.value=coalMat.opacity=ash.material.opacity=alpha
  ghosts.forEach(fn=>fn(t,v,alpha))
  sparks.needsUpdate=rocks.instanceMatrix.needsUpdate=true
 }
