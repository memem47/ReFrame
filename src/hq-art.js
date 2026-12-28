import {HQ_LAYOUT} from './hq-layout.js';
import {COLORS} from './visual-variants.js';
const root=new URL('../assets/characters/hq/',import.meta.url);
const images=new Map(),composites=new Map();
function load(name){
 if(!images.has(name))images.set(name,new Promise((resolve,reject)=>{
  const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('Missing HQ sprite: '+name));img.src=new URL(name+'.png',root).href;
 }));
 return images.get(name);
}
export function hqPlan(model,parts,active=null,variants={},palette=0){
 const layout=HQ_LAYOUT[model]||HQ_LAYOUT.light;
 const has=slot=>parts.includes(slot);
 const order=['armor','gun','shield','blade','accessory'];
 return [{name:HQ_LAYOUT[model]?model:'light',rect:[0,0,128,160],variant:palette,body:true},...order.filter(has).map(name=>{
 const rect=[...layout[name==='gun'&&has('blade')&&active!=='gun'?'holster':name]],v=variants[name]||0;
 const source=model==='turret'&&name==='gun'?'turret-gun':model!=='android'&&model!=='soldier'&&model!=='turret'&&name==='armor'?'robot-armor':name;
 if(v===2&&name==='blade'){rect[2]=Math.min(128-rect[0],rect[2]+6);rect[3]=Math.min(160-rect[1],rect[3]+5);}
 if(v===3&&name==='gun'){rect[2]=Math.min(128-rect[0],rect[2]+7);}
 return {name,source,rect,variant:v};
 })];
}
export function hqComposite(model,parts,active=null,variants={},palette=0){
 const key=JSON.stringify([model,parts,active,variants,palette]);
 if(!composites.has(key))composites.set(key,(async()=>{
  const plan=hqPlan(model,parts,active,variants,palette),bitmaps=await Promise.all(plan.map(async p=>{if(p.variant){try{return {img:await load((p.source||p.name)+'-v'+p.variant),custom:true};}catch{}}try{return {img:await load(p.source||p.name),custom:false};}catch{return {img:await load(p.name),custom:false};}}));
  const canvas=document.createElement('canvas');canvas.width=128;canvas.height=160;
  const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
  plan.forEach((p,i)=>{const b=bitmaps[i];ctx.save();if(p.variant&&!b.custom&&(!p.body||model!=='android'))ctx.filter='hue-rotate('+COLORS[p.variant%4]+'deg)';ctx.drawImage(b.img,...p.rect);ctx.restore();});
  return canvas.toDataURL('image/png');
 })());
 return composites.get(key);
}
