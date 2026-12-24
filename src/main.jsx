import {createRoot} from 'react-dom/client'
import {lazy,Suspense,useEffect,useRef,useState} from 'react'
import gsap from 'gsap'
import {Undo2,Redo2,RotateCcw,Save,Check,Trash2,Download,Share2,Upload,FileDown,Snowflake} from 'lucide-react'
import {useStore,STYLES,TYPES,clean,encode} from './store'
import {Sound,Decor,Surprise} from './extras'
import './styles.css'
const load=()=>import('./scene'),Scene=lazy(load)
const Btn=({icon:I,children,...p})=><button {...p}>{I&&<I size={15}/>}{children}</button>
const Range=({label,value,min,max,onChange})=><label>{label}<input type="range" min={min} max={max} step=".01" value={value} onChange={e=>onChange(+e.target.value)}/></label>
const Toggle=({k,label})=>{const{design,edit}=useStore();return<label className="row">{label}<input type="checkbox" checked={design[k]} onChange={e=>edit({[k]:e.target.checked})}/></label>}
function exportJSON(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(useStore.getState().design,null,2)],{type:'application/json'}));a.download='tree-design.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)}
function Import(){const{edit,set}=useStore();return<label className="file"><Upload size={15}/>Import JSON<input type="file" accept=".json" onChange={async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{edit(clean(JSON.parse(await f.text())));set({selected:null,note:'Design imported.'})}catch{set({note:'That file is not a tree design. Choose an exported JSON file.'})}}}/></label>}
async function share(){const{design,set}=useStore.getState(),url=location.href.split('#')[0]+'#d='+encode(design)
if(url.length>8000)return set({note:'This design is too large for a link. Export JSON instead.'})
try{await navigator.clipboard.writeText(url);set({note:'Link copied. It opens wherever this app’s address is reachable.'})}catch{history.replaceState(null,'',url);set({note:'Copy the link from the address bar.'})}}
function Saved(){const t=useStore(s=>s.saved);return t?<div key={t} className="saved" role="status">Design saved</div>:null}
function Studio(){const{design,edit,tool,set,selected,moving,updateDeco,remove,past,future,undo,redo,reset,save}=useStore(),d=design.decos.find(x=>x.id===selected)
return<><header><b>Christmas Tree Studio</b><nav><Btn icon={Undo2} disabled={!past.length} onClick={undo}>Undo</Btn><Btn icon={Redo2} disabled={!future.length} onClick={redo}>Redo</Btn><Btn icon={RotateCcw} onClick={reset}>Reset</Btn><Btn icon={Save} onClick={save}>Save</Btn><Btn icon={Check} className="gold" onClick={()=>set({mode:'final',selected:null,tool:null,moving:false})}>Finish decorating</Btn></nav></header>
<aside className="left"><h2>Tree style</h2>{Object.entries(STYLES).map(([k,s])=><button key={k} aria-pressed={design.style===k} onClick={()=>edit({style:k})}>{s.name}</button>)}
<h2>Decorate for me</h2>{Object.keys(THEMES).map(n=><button key={n} onClick={()=>auto(n)}>{n}</button>)}<h2>Decorations</h2><p>{tool?'Click the tree to hang it. Click here again to stop.':'Pick one, then click the tree.'}</p><div className="grid">{Object.entries(TYPES).map(([k,n])=><button key={k} aria-pressed={tool===k} onClick={()=>set({tool:tool===k?null:k,moving:false})}>{n}</button>)}</div></aside>
<aside className="right">{d&&<><h2>{TYPES[d.type]}</h2><label className="row">Colour<input type="color" value={d.color} onChange={e=>updateDeco({color:e.target.value},'color')}/></label>
<Range label="Rotation" min={-3.14} max={3.14} value={d.rot} onChange={v=>updateDeco({rot:v},'rot')}/><Range label="Size" min={.5} max={1.8} value={d.scale} onChange={v=>updateDeco({scale:v},'scale')}/>
<p>Drag it on the tree to move it.</p><Btn icon={Trash2} onClick={remove}>Remove</Btn></>}
<h2>Lights</h2><Toggle k="lights" label="Lights on"/><Toggle k="twinkle" label="Twinkle"/><select aria-label="Light colour" value={design.tone} onChange={e=>edit({tone:e.target.value})}><option value="warm">Warm white</option><option value="cool">Cool white</option><option value="multi">Multicolour</option></select>
<Range label="Intensity" min={.2} max={2} value={design.intensity} onChange={v=>edit({intensity:v},'i')}/>
<h2>Tree and weather</h2><Range label="Tree size" min={.7} max={1.2} value={design.size} onChange={v=>edit({size:v},'s')}/><Range label="Snow on branches" min={0} max={1} value={design.snowCover} onChange={v=>edit({snowCover:v},'c')}/><Range label="Brightness" min={.5} max={1.6} value={design.brightness} onChange={v=>edit({brightness:v},'b')}/><Toggle k="snow" label="Falling snow"/>
<Btn icon={FileDown} onClick={exportJSON}>Export JSON</Btn><Import/></aside></>}
const THEMES={'Red and gold':[['glass','#a3162a'],['metal','#c9a352'],['bell','#d4a63c'],['ribbon','#9e1020']],'Frosted silver':[['glass','#dfe8f2'],['crystal','#bfe0ff'],['flake','#ffffff'],['metal','#aab4c0']],'Royal blue':[['glass','#1c3f9e'],['metal','#d8b56a'],['sphere','#e9e2d2'],['star','#e8c15a']]}
function auto(name){const t=THEMES[name],{edit,set}=useStore.getState();edit({decos:Array.from({length:36},(_,i)=>({id:'a'+i,type:t[i%4][0],color:t[i%4][1],h:.05+.84*i/36,a:((i*2.39996)%6.283)-3.14,rot:0,scale:1-i/36*.3}))});set({selected:null,note:name+' applied. Undo brings back your design.'})}
const days=()=>{const n=new Date(),t=new Date(n.getFullYear(),n.getMonth(),n.getDate()),x=new Date(n.getFullYear(),11,25);if(t>x)x.setFullYear(n.getFullYear()+1);const d=Math.round((x-t)/864e5);return d===0?'It’s Christmas Day':d===1?'Christmas is tomorrow':d+' days until Christmas'}
function App(){const[greet,setGreet]=useState('Wishing you a joyful season');const{mode,set,note,undo,redo,save,reset,design,edit}=useStore(),ui=useRef()
useEffect(()=>{const c=gsap.context(()=>gsap.from('.ui>*',{opacity:0,y:12,duration:1,delay:mode==='landing'?.2:.9,stagger:.08,clearProps:'all'}),ui);return()=>c.revert()},[mode])
useEffect(()=>{if(!note)return;const t=setTimeout(()=>set({note:''}),4000);return()=>clearTimeout(t)},[note])
useEffect(()=>{const k=e=>{const s=useStore.getState();if(s.mode!=='edit')return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo()}else if(e.key==='Delete'&&s.selected)s.remove()};addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[])
const start=()=>gsap.to('.hero',{opacity:0,duration:.6,onComplete:()=>set({mode:'edit'})})
return<main className={mode}><Suspense fallback={<div className="loading">Lighting the tree…</div>}><Scene/></Suspense>
<Decor/><div className="ui" ref={ui}>{mode==='landing'&&<section className="hero"><div className="count">{days()}</div><h1>Christmas Tree Studio</h1><p>Create your own Christmas magic.</p><button className="gold" onClick={start}>Get Started</button><small>Tip: spin the tree really fast.</small></section>}
{mode==='edit'&&<Studio/>}
{mode==='final'&&<footer><h2>Your tree is ready</h2><input aria-label="Card greeting" maxLength={70} value={greet} onChange={e=>setGreet(e.target.value)}/><nav><Btn icon={Download} className="gold" onClick={()=>load().then(m=>m.exportImage())}>Download image</Btn><Btn icon={Download} onClick={()=>load().then(m=>m.exportImage(greet))}>Download greeting card</Btn><Btn icon={Save} onClick={save}>Save design</Btn><Btn icon={Share2} onClick={share}>Share design</Btn><Btn onClick={()=>set({mode:'edit'})}>Continue editing</Btn><Btn onClick={()=>{reset();set({mode:'edit'})}}>Create new tree</Btn><Btn icon={Snowflake} aria-pressed={design.snow} onClick={()=>edit({snow:!design.snow})}>Snow</Btn></nav></footer>}</div>
<Sound/><Surprise/><Saved/>{note&&<div className="note" role="status">{note}</div>}</main>}
createRoot(document.getElementById('root')).render(<App/>)
