import {hqComposite} from './hq-art.js';
import {android,soldier,robot,turret,horns,armor,blade,gun,turretGun,shield,accessory,pixels} from './sprites.js';
export const PART_ORDER=['armor','gun','shield','blade','accessory'];
export function visibleParts(gear={}){return PART_ORDER.filter(slot=>Boolean(gear[slot]));}
export function enemyModel(e={}){
 if(e.boss)return 'boss';
 const actions=e.actions||[e.type];
 if(actions.length===1&&actions[0]===1&&!e.gear?.blade&&!e.gear?.shield&&e.id<=5)return 'turret';
 if(e.id<=3)return 'soldier';
 if(e.id>=8||e.gear?.armor)return 'heavy';
 return 'light';
}
const shapes={android,soldier,light:robot,heavy:[...robot,...armor],boss:[...robot,...armor,...horns],turret,armor,blade,gun,turretGun,shield,accessory};
const layers=Object.fromEntries(Object.entries(shapes).map(([k,v])=>[k,pixels(v)]));
export function characterSVG({role='player',gear={},type=0,boss=false,active=null,model=null}={}){
 const base=role==='player'?'android':boss?'boss':model||'light';
 const body=layers[base]||layers.light;
 const out=['<g data-part="body" data-model="'+base+'">'+body+'</g>'];
 for(const slot of visibleParts(gear)){
  const key=base==='turret'&&slot==='gun'?'turretGun':slot;
  const transform=base==='turret'&&slot==='accessory'?' transform="translate(0 20)"':base==='turret'&&slot==='armor'?' transform="translate(0 8)"':'';
  out.push('<g data-part="'+slot+'"'+transform+(active===slot?' class="active-part"':'')+'>'+layers[key]+'</g>');
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 80" shape-rendering="crispEdges">'+out.join('')+'</svg>';
}
const cache=new Map();
export function characterImage(role,type=0,boss=false,gear={},active=null,model=null){
 const key=JSON.stringify([role,type,boss,visibleParts(gear),active,model]);
 if(!cache.has(key))cache.set(key,'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(characterSVG({role,type,boss,gear,active,model})));
 const img=document.createElement('img');img.src=cache.get(key);img.alt=(role==='player'?'女性型アンドロイド':({turret:'固定銃座',soldier:'警備兵',light:'軽装ロボット',heavy:'重装ロボット',boss:'ボス機'})[model]||'敵')+'：'+(visibleParts(gear).join(' / ')||'素体');img.draggable=false;
 const base=role==='player'?'android':boss?'boss':model||'light';
 hqComposite(base,visibleParts(gear),active).then(src=>{img.src=src;}).catch(()=>{/* Keep the original SVG when the optional PNG pack is absent. */});
 return img;
}
