import {useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react'
import {Canvas,useFrame,useThree} from '@react-three/fiber'
import {OrbitControls,Environment,Lightformer,PerformanceMonitor} from '@react-three/drei'
import * as T from 'three'
import {EffectComposer,Bloom,ToneMapping} from '@react-three/postprocessing'
import {ToneMappingMode} from 'postprocessing'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import gsap from 'gsap'
import {useStore,STYLES} from './store'
const BASE=.7
export const boom={p:0}
const fly=(i,v)=>{const a=i*2.39996,y=((i*.618)%1)*2-.7,d=1.4+((i*.377)%1)*2.8;return v.set(Math.cos(a)*d,y*d*.8,Math.sin(a)*d)}
function Flying({i,children}){const ref=useRef();useFrame(()=>fly(i*7+3,ref.current.position).multiplyScalar(boom.p));return<group ref={ref}>{children}</group>}
function Spin(){const burst=useStore(s=>s.burst),{gl,controls,camera}=useThree(),st=useRef({down:false,up:0,last:null,sum:0})
useEffect(()=>{const c=st.current,d=e=>{if(e.target.tagName==='CANVAS')c.down=true},u=()=>{if(c.down){c.down=false;c.up=performance.now()}};addEventListener('pointerdown',d);addEventListener('pointerup',u);addEventListener('pointercancel',u);return()=>{removeEventListener('pointerdown',d);removeEventListener('pointerup',u);removeEventListener('pointercancel',u)}},[])
useEffect(()=>{if(controls)controls.enabled=!burst;st.current.sum=0;const tw=gsap.to(boom,{p:burst?1:0,duration:burst?2.2:1.8,ease:burst?'expo.out':'power3.inOut'});return()=>tw.kill()},[burst,controls])
useFrame((_,dt)=>{const c=st.current,a=Math.atan2(camera.position.x,camera.position.z);if(c.last!==null&&!burst){let d=Math.abs(a-c.last);if(d>Math.PI)d=6.283-d
const active=c.down||performance.now()-c.up<600;c.sum=active&&d/Math.min(dt,.05)>3?c.sum+d:Math.max(0,c.sum-Math.min(dt,.05)*4);if(c.sum>4)useStore.setState({burst:true,selected:null})}c.last=a})
return null}
const rand=s=>()=>(s=(s*16807)%2147483647)/2147483647
const radius=(s,h)=>s.R*Math.pow(1-h,.9)+.08
const cache=new Map(),custom=new Map()
// Fit the model to a style, then keep its outermost vertex per height and angle as an attachment point
function fit(src,s){const m=src.clone(),g=new T.Group();g.add(m);const box=new T.Box3().setFromObject(m),size=box.getSize(new T.Vector3()),c=box.getCenter(new T.Vector3())
const k=(s.H+BASE)/size.y,w=k*s.R/1.7;g.scale.set(w,k,w);g.position.set(-c.x*w,-box.min.y*k,-c.z*w);g.updateMatrixWorld(true)
const bins=new Map(),v=new T.Vector3()
g.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=true;o.raycast=()=>null;const p=o.geometry.attributes.position
for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);const h=(v.y-BASE)/s.H,r=Math.hypot(v.x,v.z),a=Math.atan2(v.x,v.z);if(h<0||h>.97||r<.12)continue
const key=Math.floor(h*36)*100+Math.floor((a+3.1416)*5);if(!bins.has(key)||bins.get(key).r<r)bins.set(key,{h,a,r,x:v.x,y:v.y,z:v.z})}})
return{object:g,anchors:[...bins.keys()].sort((a,b)=>a-b).map(k=>bins.get(k))}}
function useModel(s){const[src,setSrc]=useState(null)
useEffect(()=>{new GLTFLoader().loadAsync('/models/tree.glb').then(g=>setSrc(g.scene),()=>{})},[])
const out=useMemo(()=>{if(!src)return null;const f=fit(src,s);if(f.anchors.length<50)return null;custom.set(s,f.anchors);return f},[src,s])
useEffect(()=>{if(out)useStore.setState({model:s})},[out,s])
return out}
function Tree({children}){const s=STYLES[useStore(x=>x.design.style)],model=useModel(s);return model?<primitive object={model.object}/>:children}
function branches(s){if(custom.has(s))return{anchors:custom.get(s)}
if(!cache.has(s)){const r=rand(42),N=380,list=[]
for(let i=0;i<N;i++){const h=Math.pow(i/N,1.08)*.97,a=i*2.39996+r()*.3,len=radius(s,h)*(.84+r()*.22);list.push({h,a,len,y:BASE+h*s.H})}
const anchors=list.flatMap(b=>[-.16,.16].map((o,k)=>{const a=b.a+o*(k?1:.8),d=b.len*(k?.97:.86);return{h:b.h,a,y:b.y,x:Math.sin(a)*d,z:Math.cos(a)*d}}))
cache.set(s,{list,anchors})}return cache.get(s)}
function nearest(s,h,a){let best,m=1e9;const r=radius(s,h),x=Math.sin(a)*r,z=Math.cos(a)*r,y=BASE+h*s.H
for(const p of branches(s).anchors){const d=(p.x-x)**2+(p.y-y)**2+(p.z-z)**2;if(d<m){m=d;best=p}}return best}
function sprig(){const r=rand(7),p=[],c=[],tri=(v,k)=>{p.push(...v);for(let i=0;i<3;i++)c.push(...k(i))}
for(let i=0;i<64;i++){const z=r(),a=r()*6.283,l=.17+r()*.15,x=Math.cos(a)*l,y=Math.sin(a)*l*.6,v=.7+r()*.35;tri([-.017,0,z,.017,0,z,x,y,z+.16],q=>q===2?[v*1.35,v*1.35,v*1.1]:[v*.7,v*.7,v*.7])}
for(const[a,b]of[[.02,0],[0,.02]])tri([-a,-b,0,a,b,0,0,0,1.05],()=>[.9,.45,.3])
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return g}
function Foliage(){const{style,snowCover}=useStore(s=>s.design),s=STYLES[style],ref=useRef(),geo=useMemo(sprig,[])
const items=useMemo(()=>{const r=rand(42),out=[],o=new T.Object3D()
for(const{h,a,len,y}of branches(s).list){const n=3+Math.round(len*4)
for(let j=0;j<n;j++){const t=(j+.5)/n,side=j%2?1:-1,d=len*t*.8,yy=y-Math.sin(t*2.6)*len*.16+t*t*len*.1
o.position.set(Math.sin(a)*d,yy,Math.cos(a)*d);o.rotation.set(.15-r()*.35,a+(j===n-1?0:side*(.5+r()*.5)),r()*6,'YXZ');const k=.22+len*.17;o.scale.set(k,k,k*1.15);o.updateMatrix();out.push({m:o.matrix.clone(),t,v:r()})}}
for(let i=0;i<750;i++){const h=r()*.9,a=r()*6.283,d=radius(s,h)*r()*.45;o.position.set(Math.sin(a)*d*.5,BASE+h*s.H,Math.cos(a)*d*.5);o.rotation.set(-r()*.6,a,r()*6,'YXZ');o.scale.setScalar(.2+radius(s,h)*.2);o.updateMatrix();out.push({m:o.matrix.clone(),t:.05,v:r()*.5})}
for(let j=0;j<14;j++){o.position.set(0,BASE+s.H*(.82+j*.012),0);o.rotation.set(j<3?-1.57:-.9,j*2.4,0,'YXZ');o.scale.setScalar(.34-j*.012);o.updateMatrix();out.push({m:o.matrix.clone(),t:1,v:r()})}return out},[s])
useLayoutEffect(()=>{const c=new T.Color(),white=new T.Color('#e8f0f6'),cover=Math.min(1,s.snow+snowCover)
items.forEach((it,i)=>{ref.current.setMatrixAt(i,it.m);c.set(s.c).offsetHSL((it.v-.5)*.04,0,(it.v-.5)*.08+it.t*.04);if(it.v<cover*it.t*1.2)c.lerp(white,.8);ref.current.setColorAt(i,c)})
ref.current.instanceMatrix.needsUpdate=true;ref.current.instanceColor.needsUpdate=true},[items,s,snowCover])
const tmp=useMemo(()=>({o:new T.Object3D(),v:new T.Vector3(),q:new T.Quaternion(),e:new T.Euler(),was:0}),[])
useLayoutEffect(()=>{tmp.was=-1},[items])
useFrame(()=>{const p=boom.p;if(p===tmp.was||!ref.current||(p===0&&tmp.was===0))return;tmp.was=p;const{o,v,q,e}=tmp
items.forEach((it,i)=>{it.m.decompose(o.position,o.quaternion,o.scale);o.position.addScaledVector(fly(i,v),p).applyAxisAngle(T.Object3D.DEFAULT_UP,p*2.2);o.quaternion.multiply(q.setFromEuler(e.set(p*(i%7),p*(i%5),p*(i%3))));o.scale.multiplyScalar(1-p*.45);o.updateMatrix();ref.current.setMatrixAt(i,o.matrix)});ref.current.instanceMatrix.needsUpdate=true})
return<instancedMesh frustumCulled={false} key={items.length} ref={ref} args={[geo,null,items.length]} castShadow receiveShadow raycast={()=>null}><meshStandardMaterial vertexColors side={T.DoubleSide} roughness={.72}/></instancedMesh>}
const starShape=(n,R,r)=>{const s=new T.Shape();for(let i=0;i<n*2;i++){const a=i*Math.PI/n,q=i%2?r:R;s[i?'lineTo':'moveTo'](Math.sin(a)*q,Math.cos(a)*q)}return s}
const STAR=starShape(5,.18,.075),BELL=[[0,.14],[.05,.13],[.075,.07],[.085,-.03],[.13,-.1],[.115,-.11]].map(p=>new T.Vector2(...p))
const CANE=new T.CatmullRomCurve3([[0,-.18,0],[0,.08,0],[.03,.15,0],[.09,.15,0],[.12,.08,0]].map(p=>new T.Vector3(...p)))
let stripes
function candyTex(){if(!stripes){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,64,64);g.fillStyle='#888';g.fillRect(0,0,32,64);stripes=new T.CanvasTexture(c);stripes.wrapS=stripes.wrapT=T.RepeatWrapping;stripes.repeat.set(7,1)}return stripes}
function Model({type,color}){const m=(p)=><meshPhysicalMaterial color={color} {...p}/>,gold=<meshStandardMaterial color="#c9a352" metalness={1} roughness={.3}/>
const cap=<mesh position={[0,.15,0]}><cylinderGeometry args={[.035,.035,.05,12]}/>{gold}</mesh>
const ball=(g,p)=><><mesh castShadow>{g}{m(p)}</mesh>{cap}</>
if(type==='glass')return ball(<sphereGeometry args={[.13,32,24]}/>,{roughness:.04,clearcoat:1,metalness:.55})
if(type==='metal')return ball(<sphereGeometry args={[.13,32,24]}/>,{roughness:.32,metalness:1})
if(type==='crystal')return ball(<octahedronGeometry args={[.15]}/>,{roughness:0,metalness:.3,transparent:true,opacity:.75,flatShading:true,iridescence:1})
if(type==='sphere')return ball(<icosahedronGeometry args={[.13,2]}/>,{roughness:.25,metalness:.7,flatShading:true})
if(type==='star')return<mesh><extrudeGeometry args={[STAR,{depth:.035,bevelSize:.012,bevelThickness:.012}]}/>{m({metalness:.9,roughness:.22,emissive:color,emissiveIntensity:useStore.getState().design.lights?.9:.1})}</mesh>
if(type==='bell')return<><mesh><latheGeometry args={[BELL,32]}/>{m({metalness:1,roughness:.22,side:T.DoubleSide})}</mesh><mesh position={[0,-.11,0]}><sphereGeometry args={[.028]}/>{gold}</mesh></>
if(type==='candy')return<mesh><tubeGeometry args={[CANE,48,.026,12]}/>{m({map:candyTex(),roughness:.2,clearcoat:1})}</mesh>
if(type==='ribbon')return<group>{[-1,1].map(i=><group key={i}><mesh position={[i*.09,.02,0]} rotation={[0,0,i*.3]} scale={[1.4,.8,.5]}><torusGeometry args={[.06,.022,10,24]}/>{m({roughness:.45,sheen:1})}</mesh><mesh position={[i*.05,-.11,0]} rotation={[0,0,i*.4]}><boxGeometry args={[.045,.19,.012]}/>{m({roughness:.45})}</mesh></group>)}<mesh><sphereGeometry args={[.035]}/>{m({roughness:.4})}</mesh></group>
return<group>{[0,1,2].map(i=><group key={i} rotation={[0,0,i*Math.PI/3]}><mesh><boxGeometry args={[.022,.34,.018]}/>{m({metalness:.6,roughness:.25})}</mesh>{[-.1,.1].map(y=><mesh key={y} position={[0,y,0]} rotation={[0,0,1.57]}><boxGeometry args={[.016,.09,.016]}/>{m({metalness:.6})}</mesh>)}</group>)}</group>}
const onDeco=o=>{for(;o;o=o.parent)if(o.userData.deco)return true}
function Decorations(){const{design,selected,set,place,updateDeco,mode}=useStore(),s=STYLES[design.style],edit=mode==='edit'
const{camera,gl,controls}=useThree(),env=useRef(),[drag,setDrag]=useState(null),end=useRef()
useEffect(()=>()=>end.current?.(),[])
const spot=(world,obj)=>{const p=obj.worldToLocal(world.clone());return{h:Math.min(.96,Math.max(.02,(p.y-BASE)/s.H)),a:Math.atan2(p.x,p.z)}}
const grab=(e,d)=>{if(!edit||e.button>0)return;e.stopPropagation();end.current?.();set({selected:d.id});if(controls)controls.enabled=false
const ray=new T.Raycaster(),x0=e.clientX,y0=e.clientY;let next
const move=ev=>{if(Math.hypot(ev.clientX-x0,ev.clientY-y0)<5&&!next)return;const b=gl.domElement.getBoundingClientRect()
ray.setFromCamera(new T.Vector2((ev.clientX-b.left)/b.width*2-1,1-(ev.clientY-b.top)/b.height*2),camera);const hit=ray.intersectObject(env.current)[0];if(hit){next=spot(hit.point,env.current.parent);setDrag({id:d.id,...next})}}
const up=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);if(controls)controls.enabled=true;end.current=null;if(next)updateDeco(next);setDrag(null)}
addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up);end.current=up}
return<>{design.decos.map((d,n)=>{const q=drag?.id===d.id?drag:d,p=nearest(s,q.h,q.a),out=.09*d.scale
return<Flying key={d.id} i={n}><group userData={{deco:1}} position={[p.x+Math.sin(p.a)*out,p.y-.07*d.scale,p.z+Math.cos(p.a)*out]} rotation={[0,p.a,0]} onPointerDown={e=>grab(e,d)}>
<group rotation={[0,d.rot,0]} scale={d.scale}><Model type={d.type} color={d.color}/></group>
{edit&&selected===d.id&&<mesh name="ring" raycast={()=>null}><torusGeometry args={[.23*d.scale,.008,8,48]}/><meshBasicMaterial color="#ffe3a0" depthTest={false}/></mesh>}</group></Flying>})}
<mesh ref={env} position={[0,BASE+s.H/2,0]} onClick={e=>{if(!edit||e.delta>5||e.intersections.some(i=>onDeco(i.object)))return;e.stopPropagation();const q=spot(e.point,e.object.parent);place(q.h,q.a)}}>
<cylinderGeometry args={[.08,s.R+.08,s.H,48,8,true]}/><meshBasicMaterial visible={false}/></mesh></>}
let glow
function dot(){if(!glow){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.18,'#fff');q.addColorStop(.4,'#fff5');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,64,64);glow=new T.CanvasTexture(c)}return glow}
function Bulbs(){const model=useStore(x=>x.model),{style,tone,intensity,twinkle,lights}=useStore(s=>s.design),s=STYLES[style],N=220,ref=useRef()
const pos=useMemo(()=>{const a=branches(s).anchors;return new Float32Array(Array.from({length:N},(_,i)=>{const p=a[Math.floor(i/N*a.length*.97)+(i*7)%2];return[p.x*.98,p.y+.03,p.z*.98]}).flat())},[s,model])
const col=useMemo(()=>new Float32Array(N*3),[])
useFrame(({clock})=>{const c=new T.Color(),set={warm:['#ffb45a'],cool:['#cfe2ff'],multi:['#ff3b30','#ffc247','#34d26a','#3d8bff']}[tone]
for(let i=0;i<N;i++){c.set(set[i%set.length]).multiplyScalar(2.4*intensity*(twinkle?.7+.3*Math.sin(clock.elapsedTime*2+i*13):1));c.toArray(col,i*3)}
const g=ref.current.geometry.attributes.position,v=new T.Vector3();for(let i=0;i<N;i++){fly(i*13+1,v).multiplyScalar(boom.p);g.array[i*3]=pos[i*3]+v.x;g.array[i*3+1]=pos[i*3+1]+v.y;g.array[i*3+2]=pos[i*3+2]+v.z}g.needsUpdate=true;ref.current.geometry.attributes.color.needsUpdate=true})
return<group visible={lights}><points frustumCulled={false} key={style+(model===s)} ref={ref} raycast={()=>null}><bufferGeometry><bufferAttribute attach="attributes-position" args={[pos.slice(),3]}/><bufferAttribute attach="attributes-color" args={[col,3]}/></bufferGeometry><pointsMaterial map={dot()} size={.13+.05*intensity} vertexColors transparent depthWrite={false} blending={T.AdditiveBlending} toneMapped={false}/></points>
{[1.6,3.2].map(y=><pointLight key={y} position={[0,y,1.6]} color={tone==='cool'?'#bcd4ff':'#ffad55'} intensity={3*intensity}/>)}</group>}
function Snow(){const on=useStore(s=>s.design.snow),ref=useRef(),p=useMemo(()=>{const r=rand(3);return new Float32Array(Array.from({length:4200},(_,i)=>i%3===1?r()*9:(r()-.5)*18))},[])
useFrame((st,dt)=>{for(let i=0;i<p.length;i+=3){p[i+1]-=Math.min(dt,.05)*(.25+(i%7)*.05);p[i]+=Math.sin(st.clock.elapsedTime+i)*.0012;if(p[i+1]<0)p[i+1]=9}ref.current.geometry.attributes.position.needsUpdate=true})
return<points ref={ref} visible={on} raycast={()=>null}><bufferGeometry><bufferAttribute attach="attributes-position" args={[p,3]}/></bufferGeometry><pointsMaterial map={dot()} size={.06} transparent opacity={.8} depthWrite={false}/></points>}
function Perf(){const g=useRef(),last=useRef();useFrame(({gl,scene,clock})=>{const d=useStore.getState().design,tree=scene.getObjectByName('tree');gl.shadowMap.autoUpdate=false;if(d!==last.current||boom.p>0||clock.elapsedTime<5){gl.shadowMap.needsUpdate=true;last.current=d}
if(tree)tree.rotation.y=boom.p>0?(useStore.getState().burst?tree.rotation.y+.004*boom.p:tree.rotation.y*.93):0});return null}
const GIFTS=[[-1.25,.75,.55,.42,'#7d1020','#d8b56a'],[1.2,.85,.46,.55,'#123c2a','#e8e0d0'],[.65,1.35,.4,.28,'#b08a3c','#6e0b19'],[-.7,1.3,.34,.34,'#d9d2c2','#8d0f1f'],[1.7,.1,.38,.3,'#4a0a14','#d8b56a']]
const Gifts=()=>GIFTS.map(([x,z,w,h,c,r],i)=><group key={i} position={[x,h/2,z]} rotation={[0,i*1.3,0]}><mesh castShadow receiveShadow><boxGeometry args={[w,h,w]}/><meshStandardMaterial color={c} roughness={.38} metalness={.35}/></mesh>{[[.07,w+.012],[w+.012,.07]].map(([a,b],k)=><mesh key={k}><boxGeometry args={[a,h+.012,b]}/><meshStandardMaterial color={r} metalness={.6} roughness={.3}/></mesh>)}{[-1,1].map(s=><mesh key={s} position={[s*.06,h/2+.035,0]} rotation={[0,0,s*.6]} scale={[1.5,.8,1]}><torusGeometry args={[.045,.014,8,20]}/><meshStandardMaterial color={r} metalness={.6} roughness={.3}/></mesh>)}</group>)
const BOKEH=new Float32Array(Array.from({length:70},(_,i)=>{const h=k=>(Math.abs(Math.sin((i+1)*k)*43758.5))%1;return[(h(12.9)-.5)*28,.5+h(78.2)*7,-8-h(39.4)*4]}).flat())
const Bokeh=()=><points raycast={()=>null}><bufferGeometry><bufferAttribute attach="attributes-position" args={[BOKEH,3]}/></bufferGeometry><pointsMaterial map={dot()} color="#ffb45a" size={.55} transparent opacity={.28} depthWrite={false} fog={false}/></points>
let skyTex,pineTex
function sky(){if(!skyTex){const c=document.createElement('canvas');c.width=1024;c.height=576;const g=c.getContext('2d'),v=g.createLinearGradient(0,0,0,576);[[0,'#020611'],[.45,'#0a1a2e'],[.68,'#1b3440'],[1,'#08130f']].forEach(x=>v.addColorStop(...x));g.fillStyle=v;g.fillRect(0,0,1024,576)
const m=g.createRadialGradient(800,120,0,800,120,210);m.addColorStop(0,'#eef4ff');m.addColorStop(.07,'#dbe6fa');m.addColorStop(.085,'#8fa8d055');m.addColorStop(1,'#8fa8d000');g.fillStyle=m;g.fillRect(0,0,1024,576)
for(let i=0;i<260;i++){g.fillStyle=`rgba(230,238,255,${.2+(i%7)*.1})`;g.fillRect((i*397.7)%1024,(i*i*13.7)%300,i%29?1:2,i%29?1:2)}skyTex=new T.CanvasTexture(c);skyTex.colorSpace=T.SRGBColorSpace}return skyTex}
function pine(){if(!pineTex){const c=document.createElement('canvas');c.width=128;c.height=256;const g=c.getContext('2d');g.strokeStyle='#fff';for(let y=8;y<250;y+=3){const w=(y/250)*58;for(let k=0;k<7;k++){g.beginPath();g.moveTo(64,y-8);g.lineTo(64+(k/3-1)*w*(.8+((y*k)%11)/40),y+6-Math.abs(k-3));g.lineWidth=3;g.stroke()}}pineTex=new T.CanvasTexture(c)}return pineTex}
function Forest(){const ref=useRef();useLayoutEffect(()=>{const o=new T.Object3D();for(let i=0;i<110;i++){const a=i/110*6.283,r=18.5+(i*7%5)*.8,h=2.2+(i*13%9)*.33;o.position.set(Math.sin(a)*r,h/2-.1,Math.cos(a)*r);o.rotation.set(0,a+Math.PI,0);o.scale.set(h*.55,h,1);o.updateMatrix();ref.current.setMatrixAt(i,o.matrix)}ref.current.instanceMatrix.needsUpdate=true},[])
return<instancedMesh ref={ref} args={[null,null,110]} raycast={()=>null} frustumCulled={false}><planeGeometry/><meshBasicMaterial map={pine()} color="#0b1d22" alphaTest={.4} side={T.DoubleSide} fog={false}/></instancedMesh>}
const Ground=()=><><Forest/><mesh rotation={[-1.5708,0,0]} position={[0,.02,0]} raycast={()=>null}><planeGeometry args={[9,9]}/><meshBasicMaterial map={dot()} color="#ff9a3c" transparent opacity={.13} depthWrite={false} blending={T.AdditiveBlending}/></mesh></>
function Camera(){const mode=useStore(s=>s.mode),{camera,size}=useThree(),ref=useRef()
useEffect(()=>{const k=size.width<size.height?1.4:1,[x,y,z]={landing:[0,3.6,12],edit:[0,3.3,8.6],final:[2.4,3.1,9.6]}[mode],c=ref.current
const tw=gsap.to(camera.position,{x:x*k,y,z:z*k,duration:2.2,ease:'power3.inOut',onUpdate:()=>c.update()});return()=>tw.kill()},[mode,size.width<size.height])
return<OrbitControls ref={ref} makeDefault enablePan={false} enableDamping dampingFactor={.07} rotateSpeed={.9} zoomSpeed={.7} target={[0,2.8,0]} minDistance={4} maxDistance={17} minPolarAngle={.6} maxPolarAngle={1.62} autoRotate={mode==='final'} autoRotateSpeed={.6}/>}
export const gfx={}
export function exportImage(text){const{gl,setDpr}=gfx,ratio=gl.getPixelRatio();setDpr(Math.max(2,ratio))
setTimeout(()=>requestAnimationFrame(()=>{let out=gl.domElement;if(typeof text==='string'){const c=document.createElement('canvas'),w=c.width=out.width,h=c.height=out.height,g=c.getContext('2d');g.drawImage(out,0,0);g.strokeStyle='#d8b56a';g.lineWidth=w*.004;g.strokeRect(w*.02,w*.02,w-w*.04,h-w*.04);g.textAlign='center';g.fillStyle='#f6d58a';g.shadowColor='#000';g.shadowBlur=12;g.font=`${w*.07}px 'Great Vibes',cursive`;g.fillText('Merry Christmas',w/2,h*.14);g.font=`${w*.022}px 'Playfair Display',serif`;g.fillText(text,w/2,h*.93,w*.9);out=c}
const a=document.createElement('a');a.href=out.toDataURL('image/png');a.download='christmas-tree.png';a.click();setDpr(ratio)}),300)}
export default function Scene(){const[dpr,setRatio]=useState(()=>Math.min(devicePixelRatio,1.25))
const burst=useStore(s=>s.burst),{size,brightness,style}=useStore(s=>s.design),s=STYLES[style]
return<Canvas shadows dpr={dpr} camera={{position:[0,3.6,12],fov:40}} gl={{preserveDrawingBuffer:true}} onCreated={st=>Object.assign(gfx,st)} fallback={<p>This browser cannot show 3D graphics. Try one with WebGL enabled.</p>}>
<PerformanceMonitor onDecline={()=>setRatio(.85)}/><primitive attach="background" object={sky()}/><fog attach="fog" args={['#132833',13,30]}/>
<ambientLight intensity={.5*brightness} color="#cdd8ff"/><directionalLight position={[4,8,5]} intensity={2.2*brightness} color="#ffe6c4" castShadow shadow-mapSize={[1024,1024]}/><directionalLight position={[-5,3,-4]} intensity={1.2*brightness} color="#6f93c9"/>
<Environment resolution={128}><Lightformer position={[0,4,6]} scale={[6,2,1]} color="#fff0d8" intensity={2}/><Lightformer position={[-6,2,0]} rotation={[0,1.57,0]} scale={[3,5,1]} color="#86a8e0"/><Lightformer position={[6,1,1]} rotation={[0,-1.57,0]} scale={[3,2,1]} color="#ff9c4a" intensity={3}/></Environment>
<group name="tree" scale={size}><Tree><mesh name="trunk" visible={!burst} position={[0,.5,0]} castShadow><cylinderGeometry args={[.13,.2,1,16]}/><meshStandardMaterial color="#3a2618" roughness={1}/></mesh><mesh visible={!burst} position={[0,BASE+s.H*.42,0]} raycast={()=>null}><cylinderGeometry args={[.02,.12,s.H*.85,8]}/><meshStandardMaterial color="#2d1e13"/></mesh>
<mesh position={[0,.22,0]} castShadow><cylinderGeometry args={[.55,.42,.44,48]}/><meshStandardMaterial color="#8d6a2f" metalness={.85} roughness={.4}/></mesh>
{[.02,.43].map((y,i)=><mesh key={y} position={[0,y,0]} rotation={[1.5708,0,0]}><torusGeometry args={[i?.555:.43,.028,12,64]}/><meshStandardMaterial color="#d8b56a" metalness={1} roughness={.25}/></mesh>)}
<mesh position={[0,.012,0]} rotation={[-1.5708,0,0]} receiveShadow><circleGeometry args={[1.15,64]}/><meshStandardMaterial color="#3d0c12" roughness={.95}/></mesh><Foliage/></Tree><Bulbs/><Decorations/></group>
<mesh rotation={[-1.57,0,0]} position={[0,-.01,0]} receiveShadow><circleGeometry args={[24,64]}/><meshStandardMaterial color="#3b4d5e" roughness={.85}/></mesh>
<Perf/><Ground/><Gifts/><Bokeh/><Snow/><Camera/><Spin/><EffectComposer multisampling={0}><Bloom mipmapBlur luminanceThreshold={1} intensity={.7}/><ToneMapping mode={ToneMappingMode.ACES_FILMIC}/></EffectComposer></Canvas>}
