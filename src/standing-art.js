import {STANDING_0} from './standing-assets-0.js';
import {STANDING_1} from './standing-assets-1.js';
import {STANDING_2} from './standing-assets-2.js';
export const STAND_WIDTH=384,STAND_HEIGHT=432;
const assets={...STANDING_0,...STANDING_1,...STANDING_2};
export const standingNames=Object.freeze(Object.keys(assets));
export const standingURL=name=>assets[name]||null;
const models=['android','soldier','turret','light','heavy','boss'];
const slots=['armor','gun','shield','blade','accessory'];
const rank=(v,s)=>Math.max(0,Math.min(3,Number(v[s])||0));
export function standingPlan(model,parts,active=null,variants={},palette=0){
 model=models.includes(model)?model:'light';
 const has=s=>parts.includes(s),v=s=>rank(variants,s),baked=new Set();
 let source;
 if(model==='android'){
  // Preserve artist-drawn hands, shoulder silhouettes and fully integrated gear
  // whenever a matching portrait exists. Only remaining equipment is composited.
  if(has('armor')){
   source='stand-armor';baked.add('armor');
  }else if(has('gun')&&(active==='gun'||!has('blade'))){
   source='stand-gun';baked.add('gun');
  }else if(has('shield')&&has('blade')&&v('blade')!==3){
   source='stand-guard';baked.add('shield');baked.add('blade');
  }else if(has('shield')){
   source='stand-shield';baked.add('shield');
  }else if(has('blade')&&v('blade')===0){
   source='stand-blade';baked.add('blade');
  }else if(has('accessory')&&v('accessory')===2&&!has('armor')){
   source='stand-wings';baked.add('accessory');
  }else source='stand-base';
 }else if(model==='soldier'&&has('gun')){
  source='stand-soldier-'+(palette%2);baked.add('gun');
 }else if(model==='turret'&&has('gun')){
  source='stand-turret-'+((palette+v('gun'))%3);baked.add('gun');
 }else if(model==='heavy'&&has('gun')&&palette%2===0){
  source='stand-heavy-gun';baked.add('gun');
 }else if(model==='heavy')source='stand-heavy-1';
 else if(model==='boss')source='stand-boss-'+(palette%2);
 else source='stand-light-'+(palette%2);
 const result=[{name:model,source,rect:[0,0,STAND_WIDTH,STAND_HEIGHT],body:true,baked:[...baked],bladeTint:model==='android'&&baked.has('blade')?v('blade'):0}];
 const humanoid=model==='android';
 const rects=humanoid?{
  armor:[118,103,158,151],
  blade:[30,226,111,184],
  gun:[65,205,130,82],
  holster:[151,226,83,48],
  shield:[230,110,134,219],
  accessory:[177,4,83,55],
  wings:[7,66,370,242],
  ring:[128,0,125,42]
 }:{
  armor:model==='turret'?[122,305,142,80]:model==='boss'?[113,107,166,135]:[116,151,156,115],
  blade:model==='boss'?[15,231,117,190]:[40,252,100,162],
  gun:model==='turret'?[37,289,210,90]:[33,229,141,78],
  holster:[152,252,91,55],
  shield:model==='boss'?[232,127,144,225]:[230,168,121,179],
  accessory:[159,model==='soldier'?122:model==='turret'?258:model==='boss'?0:72,80,50],
  wings:[9,90,366,230],
  ring:[134,model==='soldier'?112:model==='turret'?251:model==='boss'?0:65,116,40]
 };
 for(const slot of slots){
  if(!has(slot)||baked.has(slot))continue;
  const i=v(slot);
  let rect=[...rects[slot]],behind=false;
  if(slot==='gun'&&has('blade')&&active!=='gun'){rect=humanoid?[196,102,98,58]:[164,118,105,60];behind=true;}
  if(slot==='blade'&&humanoid&&source==='stand-armor')rect=[40,224,123,184];
  if(slot==='shield'&&humanoid&&source==='stand-armor')rect=[242,128,124,211];
  if(slot==='gun'&&humanoid&&source==='stand-armor'&&active==='gun')rect=[70,212,150,87];
  if(slot==='blade'&&baked.has('gun')&&active==='gun'){rect=[222,110,94,181];behind=true;}
  if(slot==='accessory'&&i===2&&model!=='turret'){rect=[...rects.wings];behind=true;}
  if(slot==='accessory'&&i===3)rect=[...rects.ring];
  if(slot==='armor'&&!humanoid){ // Distinct robot proportions; avoid female chest armor on machines.
   rect=[...rects.armor];
  }
  result.push({name:slot,source:'stand-'+slot+'-part-'+i,rect,behind,machineArmor:slot==='armor'&&!humanoid});
 }
 return result;
}
const images=new Map(),cache=new Map();
function load(name){
 if(!images.has(name))images.set(name,new Promise((resolve,reject)=>{
  const src=standingURL(name);if(!src){reject(Error('Unknown standing asset: '+name));return;}
  const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('Invalid standing asset: '+name));img.src=src;
 }));
 return images.get(name);
}
function contain(ctx,img,[x,y,w,h]){
 const k=Math.min(w/img.naturalWidth,h/img.naturalHeight),iw=img.naturalWidth*k,ih=img.naturalHeight*k;
 ctx.drawImage(img,Math.round(x+(w-iw)/2),Math.round(y+(h-ih)/2),Math.round(iw),Math.round(ih));
}
export function standingComposite(model,parts,active=null,variants={},palette=0){
 const key=JSON.stringify([model,parts,active,variants,palette]);
 if(!cache.has(key)){
  const promise=(async()=>{
   const plan=standingPlan(model,parts,active,variants,palette);
   const ordered=[...plan.filter(p=>p.behind),...plan.filter(p=>!p.behind)];
   const canvas=document.createElement('canvas');canvas.width=STAND_WIDTH;canvas.height=STAND_HEIGHT;
   const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
   for(const p of ordered){
    if(p.machineArmor){
     // The old machine-specific plate is used only for this small overlay.
     const {spriteURL}=await import('./hq-art.js');const name='__machineArmor';
     if(!images.has(name))images.set(name,new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=spriteURL('robot-armor');}));
     contain(ctx,await images.get(name),p.rect);
    }else if(p.bladeTint===1||p.bladeTint===2){
     const layer=document.createElement('canvas');layer.width=STAND_WIDTH;layer.height=STAND_HEIGHT;const lc=layer.getContext('2d');contain(lc,await load(p.source),p.rect);
     const pixels=lc.getImageData(0,0,STAND_WIDTH,STAND_HEIGHT),d=pixels.data;
     // Only the lower-left blade region: preserve eyes, hair, face and armor lights.
     for(let y=250;y<STAND_HEIGHT;y++)for(let x=0;x<145;x++){const i=(y*STAND_WIDTH+x)*4;const r=d[i],g=d[i+1],b=d[i+2];if(d[i+3]&&b>r+25&&g>r+20){if(p.bladeTint===1){d[i]=b;d[i+1]=r;d[i+2]=g;}else{d[i]=b;d[i+1]=Math.round(g*.68);d[i+2]=r;}}}
     lc.putImageData(pixels,0,0);ctx.drawImage(layer,0,0);
    }else contain(ctx,await load(p.source),p.rect);
   }
   return canvas.toDataURL('image/png');
  })();
  cache.set(key,promise);
  if(cache.size>256)cache.delete(cache.keys().next().value);
 }
 return cache.get(key);
}
