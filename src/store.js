import {create} from 'zustand'
export const STYLES={classic:{name:'Classic green pine',H:4.2,R:1.7,c:'#1f4a2a',snow:0},snowy:{name:'Snow covered pine',H:4.2,R:1.75,c:'#24483a',snow:.65},slim:{name:'Slim tree',H:4.4,R:1.05,c:'#285034',snow:0},luxury:{name:'Luxury tree',H:4.6,R:1.95,c:'#153d28',snow:.08}}
export const TYPES={glass:'Glass bauble',metal:'Metallic bauble',crystal:'Crystal',sphere:'Beaded sphere',star:'Star',bell:'Golden bell',ribbon:'Red ribbon',candy:'Candy cane',flake:'Snowflake'}
const DEF={glass:'#a3162a',metal:'#c9a352',crystal:'#cfe8ff',sphere:'#f0e8d8',star:'#e8c15a',bell:'#d4a63c',ribbon:'#9e1020',candy:'#c5182c',flake:'#eef6ff'}
const fresh=()=>({style:'classic',size:1,snowCover:0,brightness:1,decos:[],lights:true,tone:'warm',intensity:1,twinkle:true,snow:true})
const KEY='cts-design'
const num=(v,a,b,d)=>Number.isFinite(v)?Math.min(b,Math.max(a,v)):d
export function clean(x){if(!x||!Array.isArray(x.decos))throw Error('Not a tree design');const f=fresh()
return{style:STYLES[x.style]?x.style:f.style,size:num(x.size,.7,1.2,1),snowCover:num(x.snowCover,0,1,0),brightness:num(x.brightness,.5,1.6,1),intensity:num(x.intensity,.2,2,1),
lights:x.lights!==false,twinkle:x.twinkle!==false,snow:x.snow!==false,tone:['warm','cool','multi'].includes(x.tone)?x.tone:'warm',
decos:x.decos.filter(d=>d&&TYPES[d.type]).slice(0,300).map((d,i)=>({id:String(d.id??i),type:d.type,color:/^#[0-9a-f]{6}$/i.test(d.color)?d.color:DEF[d.type],h:num(d.h,0,.97,.5),a:num(d.a,-7,7,0),rot:num(d.rot,-3.15,3.15,0),scale:num(d.scale,.5,1.8,1)}))}}
export const encode=d=>btoa(JSON.stringify(d))
const read=()=>{try{return clean(JSON.parse(localStorage.getItem(KEY)))}catch{return null}}
function load(){const own=read();try{const h=location.hash.match(/^#d=(.+)/);if(h){const design=clean(JSON.parse(atob(h[1])));history.replaceState(null,'',location.pathname);return{design,past:own?[own]:[]}}}catch{}return{design:own||fresh(),past:[]}}
let last={k:'',t:0}
export const useStore=create((set,get)=>({mode:'landing',...load(),saved:0,burst:false,future:[],tool:null,selected:null,moving:false,note:'',
set,
edit(patch,key=''){const{design,past}=get(),t=Date.now(),merge=key&&key===last.k&&t-last.t<600;last={k:key,t};set({design:{...design,...patch},past:merge?past:[...past.slice(-80),design],future:[]})},
undo(){const{past,future,design}=get();last.k='';if(past.length)set({design:past.at(-1),past:past.slice(0,-1),future:[design,...future],selected:null,moving:false})},
redo(){const{past,future,design}=get();last.k='';if(future.length)set({design:future[0],future:future.slice(1),past:[...past,design],selected:null,moving:false})},
place(h,a){const{tool,moving,selected,design,edit,updateDeco}=get();h=Math.min(.96,Math.max(.02,h))
if(moving&&selected){updateDeco({h,a});set({moving:false})}else if(tool){const id=Date.now().toString(36);edit({decos:[...design.decos,{id,type:tool,color:DEF[tool],h,a,rot:0,scale:1}]});set({selected:id})}else set({selected:null})},
updateDeco(p,key){const{design,selected,edit}=get();edit({decos:design.decos.map(d=>d.id===selected?{...d,...p}:d)},key&&key+selected)},
remove(){const{design,selected,edit}=get();edit({decos:design.decos.filter(d=>d.id!==selected)});set({selected:null,moving:false})},
reset(){get().edit(fresh());set({selected:null,tool:null,moving:false})},
save(){try{localStorage.setItem(KEY,JSON.stringify(get().design));set({saved:Date.now()})}catch{set({note:'Saving failed. Export JSON instead.'})}}
}))

let timer
const write=()=>{clearTimeout(timer);timer=0;try{localStorage.setItem(KEY,JSON.stringify(useStore.getState().design));useStore.setState({saved:Date.now()})}catch{useStore.setState({note:'Saving failed. Export JSON instead.'})}}
useStore.subscribe((s,p)=>{if(s.design!==p.design){clearTimeout(timer);timer=setTimeout(write,700)}})
addEventListener('pagehide',()=>timer&&write())
