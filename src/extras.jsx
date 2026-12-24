import {useEffect,useRef,useState} from 'react'
import {Volume2,VolumeX} from 'lucide-react'
import {useStore} from './store'
// Silent Night (1818), played as a slow music box. [midi note, beats]
const A=[[67,1.5],[69,.5],[67,1],[64,3]],TUNE=[...A,...A,[74,2],[74,1],[71,3],[72,2],[72,1],[67,3]]
for(let i=0;i<2;i++)TUNE.push([69,2],[69,1],[72,1.5],[71,.5],[69,1],...A)
TUNE.push([74,2],[74,1],[77,1.5],[74,.5],[71,1],[72,3],[76,3],[72,1.5],[67,.5],[64,1],[67,1.5],[65,.5],[62,1],[60,6])
let ctx,out,timer,next=0,i=0
function tone(m,t,len,vol){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=440*2**((m-69)/12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.04);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(out);o.start(t);o.stop(t+len)}
function play(){if(!ctx){ctx=new AudioContext();out=ctx.createGain();out.gain.value=.5;out.connect(ctx.destination);const d=ctx.createDelay(1),f=ctx.createGain();d.delayTime.value=.36;f.gain.value=.28;out.connect(d).connect(f).connect(d);f.connect(ctx.destination)}
ctx.resume();clearInterval(timer);timer=setInterval(()=>{while(next<ctx.currentTime+.8){const[m,b]=TUNE[i],t=Math.max(next,ctx.currentTime+.05),len=b*.75;tone(m,t,len+1.2,.13);tone(m+12,t,.8,.025);tone(m-12,t,len+.8,.05);next=t+len;i=(i+1)%TUNE.length;if(!i)next+=2}},200)}
const stop=()=>{clearInterval(timer);ctx?.suspend()}
export const chime=()=>{if(ctx?.state==='running')[72,76,79,84,88,91].forEach((m,k)=>tone(m,ctx.currentTime+k*.07,1.8,.09))}
export function Sound(){const[on,setOn]=useState(false)
useEffect(()=>{let off=false;try{off=localStorage.getItem('cts-mute')==='1'}catch{}const first=e=>{removeEventListener('pointerup',first);if(!off&&!e.target.closest?.('.sound')){play();setOn(true)}};addEventListener('pointerup',first);return()=>{removeEventListener('pointerup',first);stop()}},[])
return<button className="sound" aria-pressed={on} onClick={()=>{on?stop():play();setOn(!on);try{localStorage.setItem('cts-mute',on?'1':'0')}catch{}}}>{on?<Volume2 size={15}/>:<VolumeX size={15}/>}{on?'Music on':'Music off'}</button>}
const C=['#d8404a','#f0c56a','#4fa878','#6f9fe0']
export function Decor(){const mode=useStore(s=>s.mode)
return<div className={'decor '+mode} aria-hidden="true">
<svg className="garland" viewBox="0 0 1200 90" preserveAspectRatio="xMidYMin slice">{[0,1,2,3].map(k=><g key={k} transform={`translate(${k*300})`}>{Array.from({length:150},(_,n)=>{const t=n/150,x=t*300,y=4+150*t*(1-t),a=n*2.4,l=9+(n*7)%13;return<path key={n} d={`M${x} ${y}l${Math.cos(a)*l} ${Math.abs(Math.sin(a))*l}`} stroke={['#16361f','#24532f','#356b3c'][n%3]} strokeWidth="1.3"/>})}{[1,2,3,4,5,6].map(n=>{const t=n/7;return<g key={n} className="bulb" style={{animationDelay:(n+k*2)*.31+'s'}}><circle cx={t*300} cy={10+150*t*(1-t)} r="9" fill="#ffb84d" opacity=".18"/><circle cx={t*300} cy={10+150*t*(1-t)} r="2.6" fill="#ffe9b8"/></g>})}</g>)}</svg>
{[['l1','#8d0f1f'],['l2','#a67c2e'],['r1','#9aa7b0'],['r2','#6e0b19']].map(([c,col])=><svg key={c} className={'hang '+c} viewBox="0 0 60 180"><defs><radialGradient id={c} cx=".36" cy=".32" r=".75"><stop offset="0" stopColor="#fff" stopOpacity=".9"/><stop offset=".16" stopColor={col}/><stop offset=".72" stopColor={col}/><stop offset="1" stopColor="#050203"/></radialGradient></defs><path d="M30 0V116" stroke="#b99a5a" strokeWidth=".6"/><rect x="24" y="115" width="12" height="11" rx="2" fill="#a88a48"/><circle cx="30" cy="151" r="27" fill={`url(#${c})`}/><path d="M10 166q20 13 40-2" fill="none" stroke="#ffd59a" strokeOpacity=".35" strokeWidth="2.5"/></svg>)}</div>}
function Fireworks(){const ref=useRef()
useEffect(()=>{const c=ref.current,g=c.getContext('2d');let p=[],t=0,id;c.width=innerWidth;c.height=innerHeight
const loop=()=>{if(t++%28===0){const x=c.width*(.15+Math.random()*.7),y=c.height*(.12+Math.random()*.4),h=[45,5,140,210][t/28%4|0];for(let i=0;i<70;i++){const a=i/70*6.283,v=1+Math.random()*4;p.push({x,y,u:Math.cos(a)*v,v:Math.sin(a)*v,l:1,h})}}
g.globalCompositeOperation='destination-out';g.fillStyle='#0004';g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='lighter';p=p.filter(q=>q.l>0);for(const q of p){q.x+=q.u;q.y+=q.v;q.u*=.97;q.v=q.v*.97+.035;q.l-=.012;g.fillStyle=`hsla(${q.h},95%,70%,${q.l})`;g.fillRect(q.x,q.y,2.5,2.5)}id=requestAnimationFrame(loop)};loop();return()=>cancelAnimationFrame(id)},[])
return<canvas ref={ref}/>}
const Flake=()=><svg viewBox="-12 -12 24 24">{[0,60,120].map(a=><path key={a} transform={`rotate(${a})`} d="M0-11V11M-3-8L0-5L3-8M-3 8L0 5L3 8" fill="none" stroke="currentColor" strokeWidth="1.4"/>)}</svg>
export function Surprise(){const{burst,set}=useStore(),[ready,setReady]=useState(false),down=useRef(null)
// Ignore input for a moment so the rest of a spin cannot dismiss the message
useEffect(()=>{if(!burst)return;down.current=null;const t=setTimeout(()=>setReady(true),3000);return()=>{clearTimeout(t);setReady(false)}},[burst])
useEffect(()=>{if(!burst)return;chime();const k=e=>e.key==='Escape'&&!e.repeat&&set({burst:false});addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[burst])
return burst&&<button className="surprise" autoFocus onPointerDown={e=>{down.current=ready?[e.clientX,e.clientY]:null}} onClick={e=>{const d=down.current;down.current=null;if(ready&&(e.detail===0||(d&&Math.hypot(e.clientX-d[0],e.clientY-d[1])<8)))set({burst:false})}}>
<div className="rays"/><Fireworks/>{Array.from({length:16},(_,i)=><i key={i} style={{left:(i*37)%100+'%',animationDelay:(i%9)*.3+'s',color:C[i%4],width:10+(i%5)*5}}><Flake/></i>)}
<div className="greet"><small>Wishing you a very</small><strong><span>Merry</span><span>Christmas</span></strong><hr/><p>May your home be bright and your heart be full</p></div><em style={{visibility:ready?'visible':'hidden'}}>Click anywhere to bring your tree back</em></button>}
