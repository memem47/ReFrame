import {HQ_LAYOUT} from './hq-layout.js';
import {HQ_PNG} from './hq-embedded.js';
const images=new Map(),composites=new Map();
export const spriteNames=Object.freeze(Object.keys(HQ_PNG));
export const spriteURL=name=>HQ_PNG[name]||null;
function load(name){
 if(!images.has(name))images.set(name,new Promise((resolve,reject)=>{
  const url=spriteURL(name);if(!url){reject(new Error('Unknown sprite: '+name));return;}
  const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('Invalid PNG: '+name));img.src=url;
 }));
 return images.get(name);
}
function bodyChoice(model,has,palette,variants){
 if(model==='android')return {source:'android',bakedGun:false};
 if(model==='soldier'&&has('gun'))return {source:'soldier-v'+(1+palette%2),bakedGun:true};
 if(model==='turret'&&has('gun'))return {source:'turret-v'+(1+((variants.gun||0)+palette)%3),bakedGun:true};
 if(model==='light')return {source:'light-v'+(1+palette%2),bakedGun:false};
 if(model==='heavy'&&has('gun')&&palette%2===0)return {source:'heavy-v1',bakedGun:true};
 if(model==='heavy')return {source:'heavy-v2',bakedGun:false};
 if(model==='boss')return {source:'boss-v'+(1+palette%2),bakedGun:false};
 return {source:model,bakedGun:false};
}
export function hqPlan(model,parts,active=null,variants={},palette=0){
 model=HQ_LAYOUT[model]?model:'light';
 const layout=HQ_LAYOUT[model],has=slot=>parts.includes(slot),body=bodyChoice(model,has,palette,variants);
 const order=['armor','gun','shield','blade','accessory'];
 return [{name:model,source:body.source,rect:[0,0,128,160],body:true},...order.filter(has).map(name=>{
  const v=variants[name]||0,rect=[...layout[name==='gun'&&has('blade')&&active!=='gun'?'holster':name]];
  let source=name,behind=false;
  if(name==='armor'&&model!=='android'){source='robot-armor';}
  else if(name==='gun'&&model==='turret'){source='turret-gun';}
  else if(v&&spriteURL(name+'-v'+v)){source=name+'-v'+v;}
  if(name==='accessory'&&model!=='turret'){
   if(v===2){rect.splice(0,4,0,23,128,79);behind=true;}
   if(v===3){rect.splice(0,4,43,0,42,15);}
  }
  if(name==='blade'&&v===2){rect[2]=Math.min(128-rect[0],rect[2]+6);rect[3]=Math.min(160-rect[1],rect[3]+5);}
  if(name==='gun'&&v===3){rect[2]=Math.min(128-rect[0],rect[2]+7);}
  return {name,source,rect,variant:v,behind,skip:name==='gun'&&body.bakedGun};
 })];
}
export function hqComposite(model,parts,active=null,variants={},palette=0){
 const key=JSON.stringify([model,parts,active,variants,palette]);
 if(!composites.has(key))composites.set(key,(async()=>{
  const plan=hqPlan(model,parts,active,variants,palette).filter(p=>!p.skip);
  const ordered=[...plan.filter(p=>p.behind),...plan.filter(p=>!p.behind)];
  const bitmaps=await Promise.all(ordered.map(p=>load(p.source)));
  const canvas=document.createElement('canvas');canvas.width=128;canvas.height=160;
  const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ordered.forEach((p,i)=>ctx.drawImage(bitmaps[i],...p.rect));
  return canvas.toDataURL('image/png');
 })());
 return composites.get(key);
}
export function androidFrames(direction='front',motion='idle'){
 if(motion==='slash')return [0,1,2,3].map(i=>spriteURL('android-slash-'+i));
 if(!['front','diagonal','side','back'].includes(direction)||!['idle','walk'].includes(motion))return [];
 return [0,1,2,3].map(i=>spriteURL('android-'+direction+'-'+motion+'-'+i));
}
// The hand-drawn slash contains a standard cyan blade; use it only when no
// other gear would disappear. Other loadouts retain modular combat sprites.
export function canUseSlashFrames(parts,variants,active){
 return active==='blade'&&parts.length===1&&parts[0]==='blade'&&!(variants.blade||0);
}
