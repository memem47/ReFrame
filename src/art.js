import {visualGear,COLORS} from './visual-variants.js';
import {standingPlan,standingURL,standingComposite} from './standing-art.js';
import {android,soldier,robot,turret,horns,armor,blade,gun,turretGun,shield,accessory,pixels} from './sprites.js';
export const PART_ORDER=['armor','gun','shield','blade','accessory'];
export function visibleParts(gear={}){return PART_ORDER.filter(slot=>Boolean(gear[slot]));}
export function enemyModel(e={}){
 if(e.boss)return 'boss';
 const actions=e.actions||[e.type];
 if(actions.length===1&&actions[0]===1&&!e.gear?.blade&&!e.gear?.shield&&e.id<=5)return 'turret';
 if(e.id<=3&&e.gear?.gun)return 'soldier';
 if(e.id>=8||e.gear?.armor)return 'heavy';
 return 'light';
}
const shapes={android,soldier,light:robot,heavy:[...robot,...armor],boss:[...robot,...armor,...horns],turret,armor,blade,gun,turretGun,shield,accessory};
const layers=Object.fromEntries(Object.entries(shapes).map(([k,v])=>[k,pixels(v)]));
export function characterSVG({role='player',gear={},type=0,boss=false,active=null,model=null,variants={},palette=0}={}){
 const base=role==='player'?'android':boss?'boss':model||'light';
 const body=layers[base]||layers.light;
 const out=['<g data-part="body" data-model="'+base+'">'+(palette&&base!=='android'?'<g style="filter:hue-rotate('+COLORS[palette%4]+'deg)">'+body+'</g>':body)+'</g>'];
 for(const slot of visibleParts(gear)){
  const key=base==='turret'&&slot==='gun'?'turretGun':slot;
  const transform=base==='turret'&&slot==='accessory'?' transform="translate(0 20)"':base==='turret'&&slot==='armor'?' transform="translate(0 8)"':'';
  out.push('<g data-part="'+slot+'"'+transform+(active===slot?' class="active-part"':'')+'>'+(variants[slot]?'<g style="filter:hue-rotate('+COLORS[variants[slot]%4]+'deg)">'+layers[key]+'</g>':layers[key])+'</g>');
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 80" shape-rendering="crispEdges">'+out.join('')+'</svg>';
}
const cache=new Map();
export function characterImage(role,type=0,boss=false,gear={},active=null,model=null,palette=0){
 const variants=visualGear(gear);const key=JSON.stringify([role,type,boss,visibleParts(gear),active,model,variants,palette]);
 if(!cache.has(key))cache.set(key,'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(characterSVG({role,type,boss,gear,active,model,variants,palette})));
 const img=document.createElement('img');img.src=cache.get(key);img.alt=(role==='player'?'女性型アンドロイド':({turret:'固定銃座',soldier:'警備兵',light:'軽装ロボット',heavy:'重装ロボット',boss:'ボス機'})[model]||'敵')+'：'+(visibleParts(gear).join(' / ')||'素体');img.draggable=false;
 const base=role==='player'?'android':boss?'boss':model||'light';
 const plan=standingPlan(base,visibleParts(gear),active,variants,palette);
 img.src=standingURL(plan[0].source)||img.src;
 standingComposite(base,visibleParts(gear),active,variants,palette).then(src=>{img.src=src;img.dataset.art='standing';}).catch(()=>{/* Keep the full-resolution standing body if a layer fails. */});
 return img;
}
