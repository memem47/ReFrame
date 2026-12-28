import {HQ_LAYOUT} from './hq-layout.js';
const root=new URL('../assets/characters/hq/',import.meta.url);
const images=new Map(),composites=new Map();
function load(name){
 if(!images.has(name))images.set(name,new Promise((resolve,reject)=>{
  const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('Missing HQ sprite: '+name));img.src=new URL(name+'.png',root).href;
 }));
 return images.get(name);
}
export function hqPlan(model,parts,active=null){
 const layout=HQ_LAYOUT[model]||HQ_LAYOUT.light;
 const has=slot=>parts.includes(slot);
 const order=['armor','gun','shield','blade','accessory'];
 return [{name:HQ_LAYOUT[model]?model:'light',rect:[0,0,128,160]},...order.filter(has).map(name=>({name,rect:layout[name==='gun'&&has('blade')&&active!=='gun'?'holster':name]}))];
}
export function hqComposite(model,parts,active=null){
 const key=JSON.stringify([model,parts,active]);
 if(!composites.has(key))composites.set(key,(async()=>{
  const plan=hqPlan(model,parts,active),bitmaps=await Promise.all(plan.map(p=>load(p.name)));
  const canvas=document.createElement('canvas');canvas.width=128;canvas.height=160;
  const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
  plan.forEach((p,i)=>ctx.drawImage(bitmaps[i],...p.rect));
  return canvas.toDataURL('image/png');
 })());
 return composites.get(key);
}
