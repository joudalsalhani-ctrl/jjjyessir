import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const canvas=document.getElementById('scene');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.outputColorSpace=THREE.SRGBColorSpace;

const scene=new THREE.Scene();
scene.fog=new THREE.Fog(0x8fbdd4,150,390);
const camera=new THREE.PerspectiveCamera(47,innerWidth/innerHeight,.1,1000);
camera.position.set(100,82,122);

const controls=new OrbitControls(camera,canvas);
controls.enableDamping=true;
controls.target.set(0,52,0);
controls.minDistance=48;
controls.maxDistance=240;
controls.maxPolarAngle=Math.PI/2.02;
controls.enablePan=false;

scene.add(new THREE.HemisphereLight(0xd9efff,0x455357,2.45));
const sun=new THREE.DirectionalLight(0xffffff,3.2);
sun.position.set(90,150,70);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-130;sun.shadow.camera.right=130;sun.shadow.camera.top=180;sun.shadow.camera.bottom=-80;
scene.add(sun);

const data=[
 {label:'B2',name:'Basement 2',h:4.5,use:'Parking · Plant rooms · Water tanks',area:'5,000 m²'},
 {label:'B1',name:'Basement 1',h:4.5,use:'Parking · Staff · Maintenance',area:'5,000 m²'},
 {label:'G',name:'Ground Floor',h:8,use:'Grand lobby · Reception · Retail · Lounge',area:'2,400 m²'},
 ...Array.from({length:17},(_,i)=>({label:String(i+2),name:'Office Floor '+(i+2),h:4,use:'Offices · Meeting rooms · Collaboration',area:'2,200 m²'})),
 {label:'19',name:'Executive Floor 19',h:4,use:'Executive suites · Boardrooms',area:'2,200 m²'},
 {label:'20',name:'Executive Floor 20',h:4,use:'Executive suites · VIP lounge',area:'2,200 m²'},
 {label:'21',name:'Executive Floor 21',h:4,use:'Executive suites · Terrace',area:'2,200 m²'},
 {label:'22',name:'Sky Lounge 22',h:6,use:'Restaurant · Terrace · Infinity pool',area:'2,000 m²'},
 {label:'23',name:'Wellness Floor 23',h:4.5,use:'Gym · Spa · Indoor garden',area:'2,000 m²'},
 {label:'24',name:'Observation Floor 24',h:4.5,use:'Viewing deck · Roof garden',area:'1,850 m²'}
];

const mats={
 glass:new THREE.MeshPhysicalMaterial({color:0x6fb9d6,roughness:.1,metalness:.08,transmission:.22,transparent:true,opacity:.83,clearcoat:1}),
 glassDark:new THREE.MeshPhysicalMaterial({color:0x255d79,roughness:.14,metalness:.12,transmission:.1,transparent:true,opacity:.9,clearcoat:1}),
 slab:new THREE.MeshStandardMaterial({color:0xe6eaec,roughness:.72}),
 steel:new THREE.MeshStandardMaterial({color:0x8b7d68,metalness:.82,roughness:.24}),
 stone:new THREE.MeshStandardMaterial({color:0xc7c0b6,roughness:.68}),
 concrete:new THREE.MeshStandardMaterial({color:0x767b80,roughness:.9}),
 structure:new THREE.MeshStandardMaterial({color:0xf0a03b,roughness:.52}),
 hvac:new THREE.MeshStandardMaterial({color:0x40b8e8,metalness:.22,roughness:.4}),
 electrical:new THREE.MeshStandardMaterial({color:0xf2d243,roughness:.42}),
 plumbing:new THREE.MeshStandardMaterial({color:0x4779e7,metalness:.15,roughness:.4}),
 landscape:new THREE.MeshStandardMaterial({color:0x34764c,roughness:.95}),
 marble:new THREE.MeshStandardMaterial({color:0xe8e3db,roughness:.35,metalness:.03}),
 wood:new THREE.MeshStandardMaterial({color:0x9a6e49,roughness:.62}),
 furniture:new THREE.MeshStandardMaterial({color:0x365160,roughness:.55})
};

function box(w,h,d,mat,x=0,y=0,z=0){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;
}
function cyl(r,h,mat,x,y,z){
 const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,14),mat);m.position.set(x,y,z);m.castShadow=true;return m;
}

const architecture=new THREE.Group(),structure=new THREE.Group(),mep=new THREE.Group(),furniture=new THREE.Group();
scene.add(architecture,structure,mep,furniture);

const floors=[],yBases=[];
let y=-9;

data.forEach((f,i)=>{
 const floor=new THREE.Group(),sGroup=new THREE.Group(),mGroup=new THREE.Group(),fGroup=new THREE.Group();
 const taper=i>18?(i-18)*1.15:0,w=62-taper,d=42-taper*.58,h=f.h;
 floor.userData={index:i,baseY:y,height:h};
 sGroup.userData={index:i,baseY:y,height:h};
 mGroup.userData={index:i,baseY:y,height:h};
 fGroup.userData={index:i,baseY:y,height:h};

 floor.add(box(w,.45,d,mats.slab,0,0,0));
 floor.add(box(w,.22,d,mats.slab,0,h-.18,0));
 floor.add(box(13,h-.4,10,mats.concrete,0,h/2,0));

 if(i<2){
   floor.add(box(w,h-.4,.35,mats.stone,0,h/2,d/2));
   floor.add(box(w,h-.4,.35,mats.stone,0,h/2,-d/2));
   floor.add(box(.35,h-.4,d,mats.stone,w/2,h/2,0));
   floor.add(box(.35,h-.4,d,mats.stone,-w/2,h/2,0));
 }else{
   floor.add(box(w-.8,h-.7,.28,mats.glass,0,h/2,d/2-.14));
   floor.add(box(w-.8,h-.7,.28,mats.glassDark,0,h/2,-d/2+.14));
   floor.add(box(.28,h-.7,d-.8,mats.glass,-w/2+.14,h/2,0));
   floor.add(box(.28,h-.7,d-.8,mats.glassDark,w/2-.14,h/2,0));
   for(let x=-w/2+3;x<w/2-1;x+=4){
     floor.add(box(.12,h-.2,.45,mats.steel,x,h/2,d/2+.12));
     floor.add(box(.12,h-.2,.45,mats.steel,x,h/2,-d/2-.12));
   }
   for(let z=-d/2+3;z<d/2-1;z+=4){
     floor.add(box(.45,h-.2,.12,mats.steel,w/2+.12,h/2,z));
     floor.add(box(.45,h-.2,.12,mats.steel,-w/2-.12,h/2,z));
   }
 }

 // Structural system
 const cols=[[-w/2+4,-d/2+4],[w/2-4,-d/2+4],[-w/2+4,d/2-4],[w/2-4,d/2-4],[-w/4,0],[w/4,0]];
 cols.forEach(([x,z])=>sGroup.add(box(.8,h,.8,mats.structure,x,h/2,z)));
 sGroup.add(box(13,h-.2,10,mats.structure,0,h/2,0));
 sGroup.add(box(w,.45,.5,mats.structure,0,h-.4,-d/2+2));
 sGroup.add(box(w,.45,.5,mats.structure,0,h-.4,d/2-2));

 // MEP system
 mGroup.add(box(w-12,.28,1.1,mats.hvac,0,h-.7,-5));
 mGroup.add(box(w-12,.28,1.1,mats.hvac,0,h-.7,5));
 mGroup.add(box(1.1,.28,d-12,mats.hvac,-10,h-.7,0));
 mGroup.add(box(1.1,.28,d-12,mats.hvac,10,h-.7,0));
 mGroup.add(cyl(.22,h,mats.plumbing,-3,h/2,1));
 mGroup.add(cyl(.22,h,mats.plumbing,-1,h/2,1));
 mGroup.add(cyl(.18,h,mats.electrical,2,h/2,1));
 mGroup.add(cyl(.18,h,mats.electrical,4,h/2,1));
 for(let x=-w/2+6;x<w/2-5;x+=8) mGroup.add(box(2.1,.08,.5,mats.electrical,x,h-.35,d/2-3));

 // Furniture
 if(i>=2){
   if(i===2){
     fGroup.add(box(25,.18,16,mats.marble,0,.3,5));
     fGroup.add(box(10,1.1,2,mats.marble,0,1,9));
     fGroup.add(box(4,.65,1.8,mats.furniture,-10,.7,3));
     fGroup.add(box(4,.65,1.8,mats.furniture,10,.7,3));
     fGroup.add(box(7,.45,2.3,mats.wood,0,.5,-7));
   }else{
     for(let xx=-18;xx<=18;xx+=9){
       fGroup.add(box(4,.75,1.8,mats.wood,xx,.55,-6));
       fGroup.add(box(4,.75,1.8,mats.wood,xx,.55,6));
       fGroup.add(box(1.2,1.1,1.2,mats.furniture,xx-1.5,.55,-3.8));
       fGroup.add(box(1.2,1.1,1.2,mats.furniture,xx-1.5,.55,8.2));
     }
   }
 }

 floor.position.y=sGroup.position.y=mGroup.position.y=fGroup.position.y=y;
 architecture.add(floor);structure.add(sGroup);mep.add(mGroup);furniture.add(fGroup);
 floors.push({arch:floor,str:sGroup,mep:mGroup,furn:fGroup});
 yBases.push(y);y+=h;
});

architecture.position.y=structure.position.y=mep.position.y=furniture.position.y=9;

// Futuristic crown
const crown=new THREE.Group();
crown.add(box(43,2.2,26,mats.steel));
crown.add(box(36,1.2,21,mats.glass,0,1.7,0));
for(let x=-16;x<=16;x+=8)crown.add(box(.4,12,.4,mats.steel,x,6,0));
crown.position.y=y+10;architecture.add(crown);

// Podium and landscaping
architecture.add(box(84,7.5,58,mats.stone,0,3.75,0));
architecture.add(box(48,.7,14,mats.steel,0,7.7,34));
architecture.add(box(100,.3,80,mats.marble,0,.15,0));
const water=new THREE.MeshPhysicalMaterial({color:0x3ba0c4,roughness:.08,transmission:.35,transparent:true,opacity:.8});
architecture.add(box(38,.22,10,water,-32,.32,45));
architecture.add(box(38,.22,10,water,32,.32,45));
architecture.add(box(270,.45,230,new THREE.MeshStandardMaterial({color:0x65736f,roughness:1}),0,-.2,0));

for(const x of [-52,-42,-32,32,42,52]){
 architecture.add(cyl(.35,5.3,new THREE.MeshStandardMaterial({color:0x71533d}),x,2.65,54));
 const t=new THREE.Mesh(new THREE.SphereGeometry(3.2,14,10),mats.landscape);t.position.set(x,6.6,54);t.castShadow=true;architecture.add(t);
}

// Exoskeleton fins for more modern facade
for(const side of [-1,1]){
 for(let i=0;i<5;i++){
   const fin=box(.65,86,.9,mats.steel,side*(31+i*.9),52,-17+i*8.5);
   fin.rotation.z=side*.08;
   architecture.add(fin);
 }
}

let selected=2,mode='all',exploded=false,night=false;
const layerState={architecture:true,structure:false,mep:false,furniture:true};

const rail=document.getElementById('floorRail');
data.slice().reverse().forEach((f,rev)=>{
 const i=data.length-1-rev,b=document.createElement('button');
 b.className='floor-btn'+(i===selected?' active':'');b.textContent=f.label;
 b.onclick=()=>selectFloor(i,true);rail.appendChild(b);
});

function selectFloor(i,focus=false){
 selected=i;
 [...rail.children].forEach((b,idx)=>b.classList.toggle('active',data.length-1-idx===selected));
 const f=data[i];
 floorName.textContent=f.name;floorUse.textContent=f.use;floorHeight.textContent=f.h.toFixed(1)+' m high';floorArea.textContent=f.area;
 if(focus){
  const g=floors[i].arch;controls.target.set(0,architecture.position.y+g.position.y+g.userData.height/2,0);
 }
 applyMode();
}

function applyLayers(){
 architecture.visible=layerState.architecture;
 structure.visible=layerState.structure;
 mep.visible=layerState.mep;
 furniture.visible=layerState.furniture;
}
function applyMode(){
 floors.forEach((set,i)=>{
   const visible=mode==='all'||(mode==='hide'&&i<=selected)||(mode==='isolate'&&i===selected);
   Object.values(set).forEach(g=>g.visible=visible);
 });
 crown.visible=mode==='all';
 applyLayers();
}
function bindLayer(id,key){
 const b=document.getElementById(id);
 b.onclick=()=>{layerState[key]=!layerState[key];b.classList.toggle('active',layerState[key]);applyLayers()};
}
bindLayer('layerArchitecture','architecture');
bindLayer('layerStructure','structure');
bindLayer('layerMEP','mep');
bindLayer('layerFurniture','furniture');

function setTool(id){['showAll','hideAbove','isolate'].forEach(x=>document.getElementById(x).classList.toggle('active',x===id))}
showAll.onclick=()=>{mode='all';setTool('showAll');applyMode()};
hideAbove.onclick=()=>{mode='hide';setTool('hideAbove');applyMode()};
isolate.onclick=()=>{mode='isolate';setTool('isolate');applyMode()};
explode.onclick=e=>{
 exploded=!exploded;e.currentTarget.classList.toggle('active',exploded);
 floors.forEach((set,i)=>Object.values(set).forEach(g=>g.position.y=yBases[i]+(exploded?i*2.15:0)));
 crown.position.y=y+10+(exploded?data.length*2.15:0);
};
night.onclick=e=>{
 night=!night;e.currentTarget.classList.toggle('active',night);
 document.getElementById('app').style.background=night?'linear-gradient(180deg,#020712,#071321 62%,#121c22 62%,#050b11 100%)':'linear-gradient(180deg,#183c5d 0%,#9bc8e0 62%,#61716e 62%,#07111c 100%)';
 scene.fog.color.set(night?0x06101b:0x8fbdd4);
 sun.intensity=night?.22:3.2;
 mats.glass.emissive.set(night?0x174b65:0x000000);mats.glass.emissiveIntensity=night?.9:0;
 mats.glassDark.emissive.set(night?0x11394e:0x000000);mats.glassDark.emissiveIntensity=night?.8:0;
};
resetCamera.onclick=()=>{camera.position.set(100,82,122);controls.target.set(0,52,0);controls.update()};

const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();let down={x:0,y:0};
canvas.addEventListener('pointerdown',e=>down={x:e.clientX,y:e.clientY});
canvas.addEventListener('pointerup',e=>{
 if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>8)return;
 pointer.x=e.clientX/innerWidth*2-1;pointer.y=-(e.clientY/innerHeight)*2+1;
 raycaster.setFromCamera(pointer,camera);
 const targets=[];floors.forEach(s=>targets.push(s.arch,s.str,s.mep,s.furn));
 const hits=raycaster.intersectObjects(targets,true);
 if(!hits.length)return;
 let p=hits[0].object;
 while(p.parent&&!targets.includes(p))p=p.parent;
 const idx=targets.indexOf(p);
 if(idx>=0)selectFloor(Math.floor(idx/4),true);
});

function renderInterior(view='design'){
 const host=document.getElementById('interiorVisual');
 host.innerHTML='';
 const f=data[selected];interiorTitle.textContent=f.name;
 let rooms;
 if(selected===2) rooms=[['Grand Lobby','large marble'],['Reception','marble'],['Retail','glass'],['VIP Lounge','wood'],['Café','wood'],['Security',''],['Lift Lobby','tall glass']];
 else if(selected>=23) rooms=[['Sky Lounge','large glass'],['Private Dining','wood'],['Terrace','green'],['Kitchen',''],['VIP Lounge','marble'],['Lift Lobby','tall glass']];
 else rooms=[['Open Office','large glass'],['Meeting Room','wood'],['Executive Offices','marble'],['Pantry','wood'],['Server Room',''],['Toilets',''],['Lift Lobby','tall glass']];
 rooms.forEach(([name,cls])=>{const d=document.createElement('div');d.className='room '+cls;d.innerHTML='<span>'+name+'</span>';host.appendChild(d)});
 if(view==='structure'){
  host.style.background='#ece7df';
  [...host.children].forEach((r,i)=>{r.style.borderColor='#f0a03b';r.style.boxShadow='inset 0 0 0 3px rgba(240,160,59,.18)'});
 }else if(view==='mep'){
  host.style.background='#e5edf1';
  [...host.children].forEach((r,i)=>{
    const l=document.createElement('div');l.className='overlay-line';
    l.style.height='6px';l.style.left='8%';l.style.right='8%';l.style.top=(24+(i%3)*22)+'%';
    l.style.background=i%3===0?'#40b8e8':i%3===1?'#f2d243':'#4779e7';
    r.appendChild(l);
  });
 }else host.style.background='#e9eef1';
}
exploreFloor.onclick=()=>{renderInterior('design');interiorPanel.classList.remove('hidden')};
closeInterior.onclick=()=>interiorPanel.classList.add('hidden');
document.querySelectorAll('.interior-tab').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('.interior-tab').forEach(x=>x.classList.remove('active'));b.classList.add('active');renderInterior(b.dataset.view);
});

function animate(){requestAnimationFrame(animate);controls.update();renderer.render(scene,camera)}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
selectFloor(2);applyLayers();loading.style.display='none';
