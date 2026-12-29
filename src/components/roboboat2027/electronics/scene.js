/* eslint-disable */
// Electronics showcase: the 3D boat, wiring, mechanism PCB, failure log and
// gallery from the approved v4 preview, ported as-is so the page looks the same.
// init(root) fills the markup inside `root` and returns a cleanup function that
// stops both WebGL loops and disconnects every observer (React StrictMode runs
// it twice in dev). Content comes from content/roboboat2027/electronicsShowcase.js.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import * as DATA from '../../../content/roboboat2027/electronicsShowcase';

export function init(root) {
let dead = false;
const obs = [], gl = [];
// Observers made here are tracked so cleanup can disconnect them.
const ResizeObserver = class extends window.ResizeObserver { constructor(cb) { super(cb); obs.push(this); } };
const IntersectionObserver = class extends window.IntersectionObserver { constructor(cb, o) { super(cb, o); obs.push(this); } };
const VT = {};
// Copies, because the scene adds meshes and boxes to each part.
const PARTS = DATA.PARTS.map((p) => ({ ...p }));
const { EXTRA, FLOWS, STATS, INS, OUTS, MCUS, TESTS, INCIDENTS, GUARDS, GAL, HOT, SUMMARY, MODELS } = DATA;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// In-page links (#design, #pcbsec…) would change the HashRouter route: scroll instead.
root.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  e.preventDefault();
  root.querySelector(a.getAttribute('href'))?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
});

const $=s=>root.querySelector('#'+s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const badge=p=>p.model?`<span class="mod ${p.model[0]}">${p.model[0]=='real'?'Real 3D model':'Placeholder in CAD'}</span>`:'';
const val=v=>v.startsWith('[PENDING')?`<span class="pending">${esc(v)}</span>`:esc(v);

$('stats').innerHTML=STATS.map(([b,s])=>`<div class="x-stat"><b>${b}</b><span>${s}</span></div>`).join('');
$('ins').innerHTML=INS.map(([n,b,s,t])=>`<div class="node"><span class="chip bus">${b}<em> →</em></span><b>${n}</b><small class="long">${s}</small><small class="short">${t}</small></div>`).join('');
$('outs').innerHTML=OUTS.map(([n,b,s,t])=>`<div class="node"><span class="chip bus"><em>→ </em>${b}</span><b>${n}</b><small class="long">${s}</small><small class="short">${t}</small></div>`).join('');
$('mcus').innerHTML=MCUS.map(r=>`<tr>${r.map((c,i)=>`<td class="${i==1?'win':''}">${c}</td>`).join('')}</tr>`).join('');
$('cards').innerHTML=PARTS.map(p=>`<button class="x-card" data-id="${p.id}"><div class="top"><h3>${p.label}</h3><em>See on boat ↑</em></div><p>${esc(p.name)}</p>${badge(p)}<div class="chips">${p.buses.map(([b,k])=>`<span class="chip ${k}">${b}</span>`).join('')}</div></button>`).join('')+EXTRA.map(e=>`<div class="x-card"><div class="top"><h3>${e.name}</h3><em style="color:var(--muted)">${e.kick}</em></div><p>${e.role}</p></div>`).join('');

// Test log with area filter.
const AREAS=['All','Electronics','Vision'];let area='All';
const drawLog=()=>{$('log').innerHTML=TESTS.filter(t=>area=='All'||t[3]==area).map(([n,r,s,,d])=>`<li><span class="d">${d||'[PENDING: date]'}</span><div class="t"><b>${n}</b><span>${r}</span></div><span class="x-badge s-${s}">${s=='progress'?'IN PROGRESS':s=='logged'?'RESULT PENDING':s.toUpperCase()}</span></li>`).join('');
 $('filters').innerHTML=AREAS.map(a=>`<button aria-pressed="${a==area}" data-a="${a}">${a}</button>`).join('')};
drawLog();
$('filters').addEventListener('click',e=>{const b=e.target.closest('button');if(b){area=b.dataset.a;drawLog()}});

// Gallery: native scroller with buttons and arrow keys.
const gal=$('gal');gal.innerHTML=GAL.map(([s,c])=>`<figure><img src="${s}" alt="${esc(c)}" loading="lazy"><figcaption>${esc(c)}</figcaption></figure>`).join('');
const gIdx=()=>Math.round(gal.scrollLeft/(gal.firstElementChild.offsetWidth+16));
const gGo=d=>{const i=Math.max(0,Math.min(GAL.length-1,gIdx()+d));gal.children[i].scrollIntoView({behavior:'smooth',block:'nearest',inline:'start'})};
const gCount=()=>$('gcount').textContent=`${gIdx()+1} / ${GAL.length}`;
$('prev').onclick=()=>gGo(-1);$('next').onclick=()=>gGo(1);gal.addEventListener('scroll',gCount);gCount();
gal.tabIndex=0;gal.addEventListener('keydown',e=>{if(e.key=='ArrowRight')gGo(1);if(e.key=='ArrowLeft')gGo(-1)});
$('inboat').onclick=()=>{$('stage').scrollIntoView({behavior:'smooth',block:'center'});VT.pick?.('mech')};
$('open').onclick=()=>$('dlg').showModal();$('close').onclick=()=>$('dlg').close();

// Side panel: area summary by default, part details when one is picked.
const summary=()=>`<span class="kicker">${SUMMARY.kicker}</span><h3>${SUMMARY.title}</h3><p>${esc(SUMMARY.body)}</p><p>${SUMMARY.hint}</p><div class="chips"><span class="chip pow">Power</span><span class="chip can">CAN</span><span class="chip pwm">PWM</span><span class="chip data">Sensor data</span></div>`;
const detail=p=>`<span class="kicker">${p.kick}</span>${badge(p)}<h3>${esc(p.name)}</h3><p>${esc(p.role)}</p>${p.model?`<p class="src">${esc(p.model[1])}</p>`:''}<dl class="specs">${p.specs.map(([k,v])=>`<dt>${k}</dt><dd>${val(v)}</dd>`).join('')}</dl><div class="chips">${p.buses.map(([b,k])=>`<span class="chip ${k}">${b}</span>`).join('')}</div><button class="back" id="unpick">← Whole system</button>`;
$('panel').innerHTML=summary();
// Failure log rendering.
const pend=t=>t&&t.startsWith('[PENDING')?`<span class="pending">${esc(t)}</span>`:esc(t||'');
const ST={fixed:'FIXED',open:'OPEN',review:'NEEDS DETAILS'};
const nFix=INCIDENTS.filter(i=>i.status==='fixed').length;
$('fcount').innerHTML=`<span><b>${INCIDENTS.length}</b>logged</span><span style="color:var(--pass)"><b>${nFix}</b>fixed</span><span style="color:var(--fail)"><b>${INCIDENTS.length-nFix}</b>open or missing details</span>`;
const pic=(src,alt,note)=>src?`<img src="${src}" alt="${esc(alt)}" loading="lazy">`:note?`<div class="ph">${esc(note)}</div>`:'';
$('incidents').innerHTML=INCIDENTS.map((f,i)=>`<article class="inc s-${f.status}" id="inc${i}">
 <header><span>${pend(f.date)}</span><span class="st s-${f.status}">${ST[f.status]}</span><span class="area">${esc(f.area)}</span></header>
 <div class="pf">
  <div class="p"><small>Problem</small><h3>${pend(f.problem[0])}</h3><p>${pend(f.problem[1])}</p>${pic(f.before,'Before: '+f.problem[0],f.beforeNote)}</div>
  <div class="arrow" aria-hidden="true">→</div>
  <div class="s"><small>Solution</small><h3>${pend(f.solution[0])}</h3><p>${pend(f.solution[1])}</p>${pic(f.after,'After: '+f.solution[0])}</div>
 </div>
 <details><summary>How · notes</summary><dl><dt>How</dt><dd>${pend(f.how)}</dd><dt>Notes</dt><dd>${pend(f.notes)}</dd></dl></details>
 <div class="acts">${f.part?`<button data-inc="${i}">Show on boat ↑</button>`:''}${f.link?`<a href="${f.link[0]}">${f.link[1]} ↓</a>`:''}</div>
</article>`).join('');
$('guards').innerHTML=GUARDS.map(([risk,fix,why,where])=>`<div class="guard"><small>Risk: ${esc(risk)}</small><b>${esc(fix)}</b><p>${esc(why)}</p><em>${esc(where)}</em></div>`).join('');
// Section nav: underline the section in view.
{const links=[...root.querySelectorAll('#secnav a')],secs=links.map(a=>root.querySelector(a.getAttribute('href')));
 const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){links.forEach(l=>l.classList.toggle('on',l.getAttribute('href')==='#'+e.target.id));const on=links.find(l=>l.classList.contains('on')),bar=on&&on.parentElement;if(bar&&bar.scrollWidth>bar.clientWidth)bar.scrollTo({left:on.offsetLeft-20,behavior:'smooth'})}})},{rootMargin:'-45% 0px -50% 0px'});
 secs.forEach(x=>x&&io.observe(x))}

(async () => {
const stage=$('stage'),canvas=$('c'),pinsEl=$('pins');
const COL={pow:0xfed23e,can:0x5ad1ff,pwm:0xffffff,data:0xb48cff};

const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});gl.push(renderer);
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
const scene=new THREE.Scene();
scene.environment=new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),.04).texture;
const camera=new THREE.PerspectiveCamera(32,1,.01,50);
// Plain scrolling over a viewer scrolls the page; only pinch (ctrlKey) or ⌘/Ctrl + scroll zooms.
const scrollThrough=el=>el&&el.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)e.stopPropagation()},{capture:true});
scrollThrough(stage);scrollThrough($('pcbstage'));
const controls=new OrbitControls(camera,canvas);
controls.enableDamping=true;controls.minDistance=.15;controls.maxDistance=6;controls.maxPolarAngle=Math.PI*.55;
controls.autoRotate=!still;controls.autoRotateSpeed=.6;
scene.add(new THREE.HemisphereLight(0xcfe3ff,0x1b3358,1.1));
const sun=new THREE.DirectionalLight(0xffffff,1.6);sun.position.set(2,4,3);scene.add(sun);

// Blueprint floor: a faint grid disc under the hull.
const grid=new THREE.PolarGridHelper(1.6,16,8,64,0x7fa6dd,0x47699c);
grid.material.transparent=true;grid.material.opacity=.35;scene.add(grid);

const BASE=new THREE.Vector3(1.75,1.0,1.9),HOME={pos:BASE.clone(),tgt:new THREE.Vector3(0,-.02,0)};
camera.position.copy(HOME.pos);controls.target.copy(HOME.tgt);

function size(){const r=stage.getBoundingClientRect();renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix();
  // Portrait screens: pull the home view back so the whole hull fits.
  HOME.pos.copy(BASE).multiplyScalar(Math.max(1,1.25/camera.aspect));if(!picked&&!moved)camera.position.copy(HOME.pos)}
let picked=null,moved=false;
new ResizeObserver(size).observe(stage);size();

// Load: meshopt-compressed model first, uncompressed copy if the decoder can't run.
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const prog=e=>{if(e.total){$('lb').style.width=(100*e.loaded/e.total)+'%';$('lp').textContent=` · ${(e.loaded/1e6).toFixed(1)} / ${(e.total/1e6).toFixed(1)} MB`}};
const load=u=>new Promise((ok,no)=>loader.load(u,ok,prog,no));
let gltf;
try{gltf=await load(MODELS.boat)}catch(e){if(!dead){$('load').textContent='The 3D boat could not load here.'}return}
if(dead)return;
$('load').remove();

const boat=gltf.scene;
const box=new THREE.Box3().setFromObject(boat),c=box.getCenter(new THREE.Vector3());
boat.position.sub(c);boat.position.y+=(box.max.y-box.min.y)/2;grid.position.y=0;
const g=new THREE.Group();g.add(boat);g.position.y=-.25;scene.add(g);
g.updateMatrixWorld(true);

// Real mechanism PCB (exported from KiCad), mounted on the box floor in the free corner by the front wall.
let pcbGltf=null;
try{pcbGltf=await new Promise((ok,no)=>loader.load(MODELS.pcb,ok,undefined,no))}catch(e){console.warn('PCB model failed',e)}
if(dead)return;
if(pcbGltf){
  const m=pcbGltf.scene.clone(true);m.name='__mechpcb';
  // Exported from KiCad in meters, board centered on the origin; lift it so the lowest part sits on the floor.
  const low=new THREE.Box3().setFromObject(pcbGltf.scene).min.y;
  const spot=boat.worldToLocal(new THREE.Vector3(-.168,.157,.09));
  m.position.set(spot.x,spot.y-low,spot.z);
  boat.add(m);g.updateMatrixWorld(true);
}

// ---------- v3: details from the Dec 2026 field-day photos ----------
// Everything below is built in world space and parented to the boat, so picking, X-ray and pins keep working.
const X=new THREE.Group();X.name='__detail';boat.add(X);X.applyMatrix4(boat.matrixWorld.clone().invert());
const byName=n=>{const r=[];boat.traverse(o=>{if((o.name||'')===n||(o.name||'').startsWith(n+'_'))r.push(o)});return r};
const recolor=(roots,mat,test=()=>true)=>roots.forEach(r=>r.traverse(m=>{if(m.isMesh&&test(m.material))m.material=mat}));
const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.45,metalness:0,...o});
const NAVY=M(0x15295c,{roughness:.5}),WHITE=M(0xf3f4f6,{roughness:.35}),BLACK=M(0x16171a,{roughness:.55}),RED=M(0xd0201c,{roughness:.35}),YEL=M(0xf3c614,{roughness:.4}),STEEL=M(0xcfd4da,{metalness:1,roughness:.25});
// Fix CAD export colours: one "black spray paint" material was exported white and is shared by the hulls and the box.
recolor([...byName('flotador-1'),...byName('tapaflotador-der-1')],WHITE);
recolor(byName('box_bien-1'),NAVY);
// Clear polycarbonate lid, as on the real box.
const GLASS=new THREE.MeshPhysicalMaterial({color:0xdfefff,roughness:.05,metalness:0,transparent:true,opacity:.18,depthWrite:false,clearcoat:1,side:THREE.DoubleSide});
recolor(byName('box_tapa_bien-1'),GLASS);
// T200 thrusters are black plastic in real life.
recolor([...byName('T200-THRUSTER-R1-2'),...byName('T200-THRUSTER-R1-3')],BLACK,m=>!m.metalness);
boat.traverse(o=>{if(o.isMesh&&!Array.isArray(o.material)&&o.material.name==='blue anodized aluminum'){o.material=o.material.clone();o.material.color.set(0x2a5bd7)}});

// Box geometry, from the CAD part.
const BX=new THREE.Box3().setFromObject(byName('box_bien-1')[0]||boat);
const add=(geo,mat,x,y,z,ry=0,rx=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,0);X.add(m);return m};

// Decals: canvas text on thin planes.
function decal(lines,w,h,bg){const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const x=c.getContext('2d');
  if(bg){x.fillStyle=bg;x.fillRect(0,0,c.width,c.height)}
  for(const [t,size,px,py,col,font] of lines){x.fillStyle=col||'#fff';x.font=`${font||700} ${size*c.height}px Quicksand, Nunito, sans-serif`;x.textBaseline='middle';x.fillText(t,px*c.width,py*c.height)}
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tex,transparent:!bg,roughness:.5,polygonOffset:true,polygonOffsetFactor:-2}))}
const L=BX.max.x-BX.min.x,H=BX.max.y-BX.min.y,cx=(BX.min.x+BX.max.x)/2,cy=(BX.min.y+BX.max.y)/2;
for(const s of [1,-1]){
  const d=decal([['USV',.6,.04,.5,'#fff',800],['vant',.42,.36,.55,'#fff',500],['TEC',.6,.6,.52,'#fff',800]],L*.66,H*.36);
  d.position.set(cx-L*.12,cy,s*(BX.max.z+.0015));d.rotation.y=s>0?0:Math.PI;X.add(d);
}
// Navy deck wraps on top of both hulls and a banner on each outer side.
const HB=new THREE.Box3();byName('tapaflotador-der-1').forEach(o=>HB.expandByObject(o));
for(const s of [1,-1]){
  const zc=s*.273,top=HB.max.y+.0015;
  const wrap=decal([['vantTEC',.42,.06,.5],['RoboBoat 2027',.2,.62,.5,'#fed23e',600]],.62,.2,'#15295c');
  wrap.position.set(.08,top,zc);wrap.rotation.set(-Math.PI/2,0,s>0?Math.PI/2*0:0);wrap.rotation.z=s>0?0:Math.PI;X.add(wrap);
  const ban=decal([['Tecnológico de Monterrey · VantTEC',.5,.04,.5]],.9,.07,'#15295c');
  ban.position.set(-.05,.03,s*.4265);ban.rotation.y=s>0?0:Math.PI;X.add(ban);
}
// Red e-stop with yellow collar on the box side, near the bow end.
add(new THREE.CylinderGeometry(.03,.03,.006,32),YEL,BX.max.x-.05,cy+.02,BX.max.z+.003,0,Math.PI/2);
add(new THREE.CylinderGeometry(.012,.014,.02,24),RED,BX.max.x-.05,cy+.02,BX.max.z+.014,0,Math.PI/2);
add(new THREE.SphereGeometry(.022,24,12,0,Math.PI*2,0,Math.PI/2),RED,BX.max.x-.05,cy+.02,BX.max.z+.024,0,Math.PI/2);
// Antenna and telemetry radio on the lid.
const ly=BX.max.y+.003;
add(new THREE.CylinderGeometry(.006,.006,.018,16),STEEL,BX.min.x+.2,ly+.009,BX.min.z+.09);
add(new THREE.CylinderGeometry(.0045,.0035,.15,12),BLACK,BX.min.x+.2,ly+.09,BX.min.z+.09);
add(new THREE.BoxGeometry(.05,.016,.03),BLACK,BX.min.x+.27,ly+.008,BX.min.z+.07);
// Hinges and latches along the lid.
for(const t of [.2,.8]){add(new THREE.CylinderGeometry(.006,.006,.05,12),M(0xe8eef5,{transparent:true,opacity:.6}),BX.min.x+L*t,BX.max.y-.004,BX.min.z-.004,0,0).rotation.z=Math.PI/2;
  add(new THREE.BoxGeometry(.03,.03,.008),STEEL,BX.min.x+L*t,BX.max.y-.02,BX.max.z+.004)}
// Cable glands on the stern wall, where thruster cables leave the box.
for(const z of [-.12,-.04,.04,.12])add(new THREE.CylinderGeometry(.009,.011,.018,16),BLACK,BX.min.x-.009,BX.min.y+.05,z,0,0).rotation.z=Math.PI/2;

// Cables: soft tubes between real part positions.
const ctr=n=>{const o=byName(n)[0];return o?new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()):null};
const cable=(pts,col,r=.0028)=>{if(pts.some(p=>!p))return;const c=new THREE.CatmullRomCurve3(pts);X.add(new THREE.Mesh(new THREE.TubeGeometry(c,48,r,8,false),M(col,{roughness:.6})))};
const sag=(a,b,dy=.03)=>[a,a.clone().lerp(b,.5).add(new THREE.Vector3(0,dy,0)),b];
const bat=[ctr('Assem1-1'),ctr('Assem1-2')],esc=['BESC30-R3-1','BESC30-R3-3','BESC30-R3-5','BESC30-R3-6'].map(ctr),stm=ctr('vanttec-stm-revb-pcbstep-1'),ks=ctr('killswitch_pcbstep-1'),jet=ctr('jetson_tx2step-1');
const up=(p,d)=>p&&p.clone().add(new THREE.Vector3(0,d,0));
bat.forEach((b,i)=>{if(!b||!ks)return;const k=ks.clone().add(new THREE.Vector3(0,.01,(i?1:-1)*.03));
  cable(sag(up(b,.045),k,.05),0xc8241e,.0045);cable(sag(up(b,.045).add(new THREE.Vector3(.012,0,0)),k.clone().add(new THREE.Vector3(.012,0,0)),.06),0x1a1a1a,.0045);
  add(new THREE.BoxGeometry(.022,.012,.016),YEL,b.x,b.y+.045,b.z)});
esc.forEach((e,i)=>{if(!e||!ks||!stm)return;cable(sag(up(ks,.01),e,.07),0xc8241e,.0032);
  cable(sag(up(stm,.005),e,.09),[0xf2f2f2,0xf6b21a,0x8f5cf2,0x2b9af3][i],.0018);
  cable([e,new THREE.Vector3(BX.min.x+.02,e.y-.06,e.z*.7),new THREE.Vector3(BX.min.x-.01,BX.min.y+.05,[-.12,-.04,.12,.04][i])],0x1a1a1a,.0028)});
if(stm&&jet)cable(sag(up(stm,.005),up(jet,.03),.06),0x2b9af3,.002);
// Sensor cables leave the box at the bow end and run along the frame to the LiDAR and camera mast.
const lid=ctr('86-0101_REV_B_ENVELOPE,_VLP-16-2'),zed=ctr('ZED-1');
if(lid)cable([new THREE.Vector3(BX.max.x-.01,BX.max.y-.05,.02),new THREE.Vector3(BX.max.x+.05,.16,.03),new THREE.Vector3(.09,.155,.02),new THREE.Vector3(.12,.2,.012),new THREE.Vector3(.12,lid.y-.03,.01)],0x111111,.003);
if(zed)cable([new THREE.Vector3(BX.max.x-.01,BX.max.y-.06,-.02),new THREE.Vector3(BX.max.x+.06,.16,-.03),new THREE.Vector3(.15,.17,-.02),zed.clone().add(new THREE.Vector3(-.01,-.02,0))],0x111111,.0025);
// Stainless latches on the hulls, red handles like the real clamps.
for(const s of [1,-1])for(const x of [-.62,.52]){add(new THREE.BoxGeometry(.035,.022,.008),STEEL,x,.06,s*.4255);add(new THREE.BoxGeometry(.012,.026,.01),RED,x+.02,.05,s*.429)}

// Water: a calm, slightly see-through surface so the thrusters still show below the line.
const ac=document.createElement('canvas');ac.width=ac.height=256;{const x=ac.getContext('2d'),gr=x.createRadialGradient(128,128,40,128,128,128);gr.addColorStop(0,'#fff');gr.addColorStop(.75,'#bbb');gr.addColorStop(1,'#000');x.fillStyle=gr;x.fillRect(0,0,256,256)}
const wgeo=new THREE.PlaneGeometry(3.4,3.4,72,72);wgeo.rotateX(-Math.PI/2);
const water=new THREE.Mesh(wgeo,new THREE.MeshPhysicalMaterial({color:0x2b6a72,roughness:.1,metalness:.15,transparent:true,opacity:.42,alphaMap:new THREE.CanvasTexture(ac),depthWrite:false,clearcoat:1,side:THREE.DoubleSide}));
water.position.y=-.075;water.renderOrder=2;water.name='__water';scene.add(water);
const wpos=wgeo.attributes.position,w0=Float32Array.from(wpos.array);
const waves=t=>{for(let i=0;i<wpos.count;i++){const x=w0[i*3],z=w0[i*3+2];wpos.array[i*3+1]=.006*Math.sin(x*7+t*1.3)+.004*Math.sin(z*9-t*1.7)+.003*Math.sin((x+z)*13+t*2.1)}wpos.needsUpdate=true;wgeo.computeVertexNormals()};
waves(0);grid.visible=false;
let showWater=true;

// Part boxes are in world space (model is static).
// Find each part's meshes by node name; keep original materials for restore.
const meshes=[];boat.traverse(o=>{if(o.isMesh){o.userData.orig=o.material;meshes.push(o)}});
const partOf=new Map();
for(const p of PARTS){
  p.meshes=[];
  boat.traverse(o=>{if(p.nodes.some(n=>(o.name||'').includes(n)))o.traverse(m=>{if(m.isMesh&&!p.meshes.includes(m)){p.meshes.push(m);if(!partOf.has(m))partOf.set(m,p)}})});
  const b=new THREE.Box3();p.meshes.forEach(m=>b.expandByObject(m));
  p.box=b;p.center=b.isEmpty()?new THREE.Vector3():b.getCenter(new THREE.Vector3());
  p.anchor=p.center.clone();p.anchor.y=b.isEmpty()?0:b.max.y;
}
const live=PARTS.filter(p=>p.meshes.length);
const isElec=m=>{const p=partOf.get(m);return p&&p.id!=='box'};

const ghost=new THREE.MeshStandardMaterial({color:0x9cc0f0,transparent:true,opacity:.09,depthWrite:false,roughness:.6,metalness:0});
const hiCache=new Map();let hiRed=false;
const hi=m=>{const k=hiRed?'r':'y';if(!hiCache.has(m))hiCache.set(m,{});const c=hiCache.get(m);if(!c[k]){const h=m.clone();if(h.emissive){h.emissive.set(hiRed?0xff3b3b:0xfed23e);h.emissiveIntensity=hiRed?.35:.05}c[k]=h}return c[k]};

let xray=false,wires=false,bus='all';
function paint(){
  for(const m of meshes){
    const p=partOf.get(m);
    if(picked&&p===picked&&p.id!=='box')m.material=Array.isArray(m.userData.orig)?m.userData.orig.map(hi):hi(m.userData.orig);
    else if(picked?p!==picked:(xray&&!isElec(m)))m.material=ghost;
    else m.material=m.userData.orig;
  }
  if(picked&&picked.id==='box')picked.meshes.forEach(m=>m.material=m.userData.orig);
  stage.querySelectorAll('.pin').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.id===picked?.id);b.classList.toggle('dim',!!picked&&b.dataset.id!==picked.id)});
  $('xray').setAttribute('aria-pressed',xray);
}

// Pins: HTML buttons projected from each part's top.
pinsEl.innerHTML=live.map(p=>`<button class="pin" data-id="${p.id}" aria-pressed="false"><i></i><span>${p.label}</span><b class="lead" aria-hidden="true"></b></button>`).join('');
const pinBtns=[...pinsEl.children];
const v=new THREE.Vector3();
function placePins(){
  const w=canvas.clientWidth,h=canvas.clientHeight,pts=[];
  pinBtns.forEach((b,i)=>{v.copy(live[i].anchor).project(camera);const x=(v.x+1)/2*w,y=(1-v.y)/2*h;pts.push([x,y,v.z<1]);
    b.style.transform=`translate(${x-9}px,${y}px) translateY(-50%)`;b.style.visibility=v.z<1?'visible':'hidden'});
  declutter(pinBtns,pts);
}

// Labels never cover each other: each dot stays on its part, and a label that
// would overlap one above it slides down, joined to its dot by a thin leader line.
function declutter(btns,pts){
  const items=[],dots=[];
  btns.forEach((b,i)=>{const sp=b.children[1],ld=b.children[2];if(!sp||!ld)return;
    if(!pts[i][2]||getComputedStyle(b).visibility==='hidden'){sp.style.translate='';ld.style.height='0px';return}
    const wiring=b.parentElement.classList.contains('wiring'),r=wiring?5:10,[x,y]=pts[i];
    // Other labels also steer clear of every visible dot.
    const dot={own:b,y,dy:0,h:2*r,x0:x-r,x1:x+r};dots.push(dot);
    if(!sp.offsetWidth){sp.style.translate='';ld.style.height='0px';return}
    const left=wiring&&b.classList.contains('left'),sw=sp.offsetWidth,sh=sp.offsetHeight;
    items.push({own:b,sp,ld,y,h:sh,x0:left?x-8-sw:x+12,x1:left?x-8:x+16+sw,dy:0})});
  items.sort((a,b)=>a.y-b.y);
  const placed=dots;
  for(const it of items){
    for(let n=0;n<items.length+dots.length;n++){let moved=false;
      for(const p of placed){if(p.own===it.own||it.x1<p.x0-4||it.x0>p.x1+4)continue;const c=it.y+it.dy,pc=p.y+p.dy,need=(it.h+p.h)/2+3;
        if(Math.abs(c-pc)<need){it.dy=pc+need-it.y;moved=true}}
      if(!moved)break}
    placed.push(it);
    it.sp.style.translate=it.dy?`0 ${Math.round(it.dy)}px`:'';
    it.ld.style.height=it.dy>4?`${Math.round(it.dy)}px`:'0px'}
}

// Wiring: thick cables with a flowing stripe, one colour per signal type. No pulse dots.
const wireG=new THREE.Group();wireG.visible=false;g.add(wireG);
const pulses=[],WIRES=[];
const stripe=(()=>{const c=document.createElement('canvas');c.width=64;c.height=4;const x=c.getContext('2d');x.fillStyle='rgba(255,255,255,.35)';x.fillRect(0,0,64,4);x.fillStyle='#fff';x.fillRect(0,0,26,4);const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;return t})();
for(const [a,b,k] of FLOWS){
  const A=PARTS.find(p=>p.id===a),B=PARTS.find(p=>p.id===b);if(!A?.meshes.length||!B?.meshes.length)continue;
  const s=g.worldToLocal(A.center.clone()),e=g.worldToLocal(B.center.clone());
  const mid=s.clone().lerp(e,.5);mid.y+=.12+s.distanceTo(e)*.25;
  const curve=new THREE.QuadraticBezierCurve3(s,mid,e);
  const tex=stripe.clone();tex.needsUpdate=true;tex.repeat.set(Math.max(2,Math.round(curve.getLength()/.06)),1);
  const mat=new THREE.MeshBasicMaterial({color:COL[k],transparent:true,opacity:.55,depthTest:false});
  const tube=new THREE.Mesh(new THREE.TubeGeometry(curve,64,.007,8,false),mat);tube.renderOrder=10;wireG.add(tube);
  const ends=[s,e].map(p=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.008,12,8),new THREE.MeshBasicMaterial({color:COL[k],depthTest:false}));m.position.copy(p);m.renderOrder=11;wireG.add(m);return m});
  const dots=[0,1,2].map(i=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.011,16,10),new THREE.MeshBasicMaterial({color:COL[k],depthTest:false}));m.renderOrder=12;wireG.add(m);const pp={curve,dot:m,t:i/3};pulses.push(pp);m.position.copy(curve.getPoint(pp.t));return m});
  WIRES.push({k,a,b,objs:[tube,...ends,...dots],tex});
}
for(const [a,b,k] of []){
  const A=PARTS.find(p=>p.id===a),B=PARTS.find(p=>p.id===b);if(!A?.meshes.length||!B?.meshes.length)continue;
  const s=g.worldToLocal(A.center.clone()),e=g.worldToLocal(B.center.clone());
  const mid=s.clone().lerp(e,.5);mid.y+=.12+s.distanceTo(e)*.25;
  const curve=new THREE.QuadraticBezierCurve3(s,mid,e);
  const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(40)),new THREE.LineBasicMaterial({color:COL[k],transparent:true,opacity:.9,depthTest:false}));
  line.renderOrder=10;wireG.add(line);
  for(let i=0;i<3;i++){const dot=new THREE.Mesh(new THREE.SphereGeometry(.02,12,8),new THREE.MeshBasicMaterial({color:COL[k],depthTest:false}));dot.renderOrder=11;wireG.add(dot);pulses.push({curve,dot,t:i/3})}
}

// Camera tween to a part or home.
let tween=null;
function fly(pos,tgt){tween={p0:camera.position.clone(),t0:controls.target.clone(),p1:pos,t1:tgt,s:performance.now()};if(still)tween.s-=1e4}
function pick(p,inc){
  hiRed=inc!=null;picked=p;paint();
  const f=inc!=null&&INCIDENTS[inc];
  $('panel').innerHTML=p?(f?`<div class="incbox"><small>FAILURE · ${pend(f.date)}</small><b style="display:block;margin-top:4px">${pend(f.problem[0])}</b><p style="color:var(--muted);font-size:14px;margin-top:4px">Fix: ${pend(f.solution[0])}</p></div>`:'')+detail(p):summary();
  if(p){controls.autoRotate=false;const t=p.center.clone();const r=Math.max(.22,p.box.getSize(v).length()*1.8);
    const dir=camera.position.clone().sub(controls.target).normalize();fly(t.clone().add(dir.multiplyScalar(r)).add(new THREE.Vector3(0,.15,0)),t)}
  else fly(HOME.pos.clone(),HOME.tgt.clone());
  $('unpick')?.addEventListener('click',()=>pick(null));
}
pinsEl.addEventListener('click',e=>{const b=e.target.closest('.pin');if(b){const p=PARTS.find(x=>x.id===b.dataset.id);pick(picked===p?null:p)}});
$('cards').addEventListener('click',e=>{const b=e.target.closest('button.x-card');if(!b)return;const p=PARTS.find(x=>x.id===b.dataset.id);stage.scrollIntoView({behavior:still?'auto':'smooth',block:'center'});pick(p)});

// Click on the model itself also picks.
const ray=new THREE.Raycaster(),ptr=new THREE.Vector2();let down=null;
canvas.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);
canvas.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;
  const r=canvas.getBoundingClientRect();ptr.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ptr,camera);
  const hit=ray.intersectObjects(meshes,false).find(h=>h.object.material!==ghost);const p=hit&&partOf.get(hit.object);if(p)pick(p)});
controls.addEventListener('start',()=>{moved=true;controls.autoRotate=false;$('hint').style.display='none'});

$('xray').onclick=()=>{xray=!xray;paint()};
function showBus(k){bus=k;const on=new Set();
  for(const w of WIRES){const vis=k==='all'||w.k===k;w.objs.forEach(o=>o.visible=vis);if(vis){on.add(w.a);on.add(w.b)}}
  pinBtns.forEach(b=>{b.classList.toggle('wired',on.has(b.dataset.id));b.classList.toggle('left',b.dataset.id==='main'&&camera.aspect>=1)});
  $('key').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.bus===k))}
$('key').addEventListener('click',e=>{const b=e.target.closest('button[data-bus]');if(b)showBus(b.dataset.bus)});
$('wire').onclick=e=>{wires=!wires;wireG.visible=wires;e.currentTarget.setAttribute('aria-pressed',wires);$('key').classList.toggle('on',wires);pinsEl.classList.toggle('wiring',wires);if(wires){showBus('all');if(!xray){xray=true;paint()}if(!picked){const t=new THREE.Vector3(camera.aspect<1?-.1:-.2,camera.aspect<1?.08:.22,0),d=new THREE.Vector3(.55,.63,.85).multiplyScalar(Math.max(1,(camera.aspect<1?1.5:1.25)/camera.aspect));controls.autoRotate=false;fly(t.clone().add(d),t)}}};
$('labels').onclick=e=>{e.currentTarget.setAttribute('aria-pressed',pinsEl.classList.toggle('all'))};
$('water').onclick=e=>{showWater=!showWater;water.visible=showWater;grid.visible=!showWater;e.currentTarget.setAttribute('aria-pressed',showWater)};
$('incidents').addEventListener('click',e=>{const b=e.target.closest('button[data-inc]');if(!b)return;const f=INCIDENTS[+b.dataset.inc];
  stage.scrollIntoView({behavior:still?'auto':'smooth',block:'center'});pick(PARTS.find(p=>p.id===f.part),+b.dataset.inc)});
$('reset').onclick=()=>{xray=false;wires=false;wireG.visible=false;pinsEl.classList.remove('wiring');$('wire').setAttribute('aria-pressed',false);$('key').classList.remove('on');pick(null);controls.autoRotate=!still};

// Draw loop only while the viewer is on screen.
let visible=true;new IntersectionObserver(([en])=>visible=en.isIntersecting).observe(stage);
const clock=new THREE.Clock();
renderer.setAnimationLoop(()=>{
  const dt=clock.getDelta();if(!visible)return;
  if(tween){const k=Math.min(1,(performance.now()-tween.s)/700),e=1-(1-k)**3;camera.position.lerpVectors(tween.p0,tween.p1,e);controls.target.lerpVectors(tween.t0,tween.t1,e);if(k>=1)tween=null}
  if(showWater&&!still)waves(clock.elapsedTime);
  if(wires&&!still)for(const p of pulses){p.t=(p.t+dt*.35)%1;p.dot.position.copy(p.curve.getPoint(p.t))}
  controls.update();renderer.render(scene,camera);placePins();
});
paint();
VT.pick=id=>pick(PARTS.find(p=>p.id===id));
VT.view=(p,t)=>{controls.autoRotate=false;fly(new THREE.Vector3(...p),new THREE.Vector3(...t))};

// ---------- Mechanism PCB viewer: 3D, top copper, bottom copper ----------
const HOT=[
 ['U1',92.2,83.07,'STM32L431','Microcontroller. Runs the mechanism logic and listens on CAN.'],
 ['IC1',102.36,70.12,'CAN transceiver','MAX33040E. Connects the board to the boat\'s CAN bus.'],
 ['U8',118.8,69.6,'Level shifter','TXB0104. Turns 3.3 V logic into 5 V for outside modules.'],
 ['U2',124.9,80,'3.3 V supply','RECOM R-78E3.3 switching regulator.'],
 ['U3',124.7,108.1,'5 V supply','RECOM R-78E5.0 switching regulator.'],
 ['BT1',147.7,94.9,'Battery input','XT60 connector, protected by the F1 polyfuse.'],
 ['Q3 Q5 U4 U6',150.7,69,'H-bridge 1','IRF540 and IRF9540N MOSFETs. One of the two H-bridges for the pump and the waterproof motor.'],
 ['Q4 Q6 U5 U7',150.7,121,'H-bridge 2','The second H-bridge, same MOSFET pair.'],
 ['J12 J13',129.8,135.5,'TMC2208 socket','Plug-in stepper driver for the NEMA 23.'],
 ['J2',87.9,71.4,'Debug header','SWD pins for flashing with an ST-LINK.'],
 ['J4–J11',149.06,54.7,'Molex Micro-Fit','Locking connectors that replaced the loose jumpers of 2024.']
];
const pst=$('pcbstage'),pc=$('pcbc'),ppins=$('pcbpins'),pinfo=$('pcbinfo');
// Power path: footprint positions from KiCad, joined with right-angle runs like traces. Simplified, not the real routing.
{const P=(x,y)=>[x-72.24,y-41.89],H=Object.fromEntries(HOT.map(h=>[h[3],P(h[1],h[2])]));
 const B=H['Battery input'],R3=H['3.3 V supply'],R5=H['5 V supply'],MCU=H['STM32L431'],HB1=H['H-bridge 1'],HB2=H['H-bridge 2'],ST=H['TMC2208 socket'],CAN=H['CAN transceiver'];
 const run=(pts,col,lab)=>{const d='M'+pts.map(p=>p.join(' ')).join(' L');return `<path class="glow" d="${d}" stroke="${col}"/><path class="tr" d="${d}" stroke="${col}" style="color:${col}"/>`};
 const via=(a,b)=>[a,[b[0],a[1]],b];
 const dot=(p,col,t,dx=2.5,dy=-2.5)=>`<circle cx="${p[0]}" cy="${p[1]}" r="1.6" fill="${col}"/><text x="${p[0]+dx}" y="${p[1]+dy}">${t}</text>`;
 const Y='#fed23e',C='#5ad1ff',V='#b48cff',Rr='#ff8b8b';
 $('ppath').innerHTML=run([B,[B[0]-8,B[1]],[B[0]-8,R3[1]],R3],Y)+run([[B[0]-8,B[1]],[B[0]-8,R5[1]],R5],Y)
  +run([B,[B[0]+3,B[1]],[B[0]+3,HB1[1]],HB1],Y)+run([[B[0]+3,B[1]],[B[0]+3,HB2[1]],HB2],Y)
  +run([R3,[R3[0],MCU[1]],MCU],C)+run([[R3[0]-10,MCU[1]],[R3[0]-10,CAN[1]],CAN],C)
  +run(via(R5,ST),V)
  +run([HB1,[HB1[0],HB1[1]-9]],Rr)+run([HB2,[HB2[0],HB2[1]+9]],Rr)
  +dot(B,Y,'XT60 in · 14.8 V',-24,6)+dot(R3,C,'3.3 V',-9,-3)+dot(R5,V,'5 V',-6,-3)+dot(MCU,C,'MCU',-3,-3)+dot(CAN,C,'CAN',-3,-3)+dot(HB1,Rr,'H-bridge 1',-14,-3)+dot(HB2,Rr,'H-bridge 2',-14,6)+dot(ST,V,'Stepper',3,1)}
if(pcbGltf&&pst){
  const r2=new THREE.WebGLRenderer({canvas:pc,antialias:true,alpha:true});gl.push(r2);
  r2.setPixelRatio(Math.min(devicePixelRatio,2));r2.toneMapping=THREE.ACESFilmicToneMapping;
  const s2=new THREE.Scene();s2.environment=scene.environment;
  s2.add(new THREE.HemisphereLight(0xdfeaff,0x1b3358,1.2));const l2=new THREE.DirectionalLight(0xffffff,1.8);l2.position.set(1,3,2);s2.add(l2);
  const S=10,board=pcbGltf.scene;board.scale.setScalar(S);s2.add(board);
  const c2=new THREE.PerspectiveCamera(30,1,.01,50);c2.position.set(.62,1.35,1.55);
  const o2=new OrbitControls(c2,pc);o2.enableDamping=true;o2.minDistance=.35;o2.maxDistance=3.5;o2.autoRotate=!still;o2.autoRotateSpeed=.8;
  o2.addEventListener('start',()=>o2.autoRotate=false);
  const sz2=()=>{const r=pst.getBoundingClientRect();r2.setSize(r.width,r.height,false);c2.aspect=r.width/r.height;c2.updateProjectionMatrix()};
  new ResizeObserver(sz2).observe(pst);sz2();
  // KiCad mm → scene units: x and y on the board become X and Z.
  const hp=HOT.map(h=>new THREE.Vector3((h[1]-127.7)/1000*S,.04,(h[2]-95.1)/1000*S));
  ppins.innerHTML=HOT.map((h,i)=>`<button class="pin" data-i="${i}" aria-pressed="false"><i></i><span>${h[3]}</span><b class="lead" aria-hidden="true"></b></button>`).join('');
  const pb=[...ppins.children];let sel=-1;
  const show=i=>{sel=i;pb.forEach((b,j)=>{b.setAttribute('aria-pressed',j===i);b.classList.toggle('dim',i>=0&&j!==i)});
    pinfo.innerHTML=i<0?'<b>Tap a dot</b><span>Each one is a real part on the RevA board.</span>':`<b>${HOT[i][3]} <small>${HOT[i][0]}</small></b><span>${HOT[i][4]}</span>`};
  ppins.addEventListener('click',e=>{const b=e.target.closest('.pin');if(b){const i=+b.dataset.i;show(sel===i?-1:i)}});show(-1);
  let pv=true;new IntersectionObserver(([en])=>pv=en.isIntersecting).observe(pst);
  const w=new THREE.Vector3();
  r2.setAnimationLoop(()=>{if(!pv||pst.dataset.view!=='3d')return;o2.update();r2.render(s2,c2);
    const W=pc.clientWidth,H=pc.clientHeight,pp=[];pb.forEach((b,i)=>{w.copy(hp[i]).project(c2);const x=(w.x+1)/2*W,y=(1-w.y)/2*H;pp.push([x,y,w.z<1]);b.style.transform=`translate(${x-9}px,${y}px) translateY(-50%)`;b.style.visibility=w.z<1?'visible':'hidden'});declutter(pb,pp)});
  $('pcbviews').addEventListener('click',e=>{const b=e.target.closest('button[data-v]');if(!b)return;pst.dataset.view=b.dataset.v;$('pathkey').classList.toggle('on',b.dataset.v==='path');
    [...$('pcbviews').querySelectorAll('button[data-v]')].forEach(x=>x.setAttribute('aria-pressed',x===b))});
  $('pcbload').remove();
}else if(pst){$('pcbload').textContent='The 3D board could not load here.'}
})().catch((e) => { if (!dead) console.error('Electronics showcase', e); });

return () => {
  dead = true;
  obs.forEach((o) => o.disconnect());
  gl.forEach((r) => { r.setAnimationLoop(null); r.dispose(); r.forceContextLoss(); });
};
}
