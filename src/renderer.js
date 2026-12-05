import {TYPES,SLOTS,SLOT_NAMES,POS,EDGES,power,reachable} from './battle.js';
const $=id=>document.getElementById(id);
function node(tag,text,cls){const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n;}
function button(text,fn,cls){const n=node('button',text,cls);n.onclick=fn;return n;}
function part(p){if(!p)return 'なし';return p.name+' / '+(p.effect==='counter'?'有利倍率 +0.2':p.effect==='resist'?'不利倍率 +0.13':(p.slot==='armor'?'全能力 ':'')+'+'+p.bonus);}
function shortPart(p){return p.name+' '+(p.effect==='counter'?'相性+0.2':p.effect==='resist'?'不利+0.13':'+'+p.bonus);}
function attackMenu(s,e,h,xy){
 const [x,y]=xy(e.id);
 const menu=node('div','','map-attack-menu');
 menu.setAttribute('role','group');menu.setAttribute('aria-label','攻撃方法を選択');
 menu.style.setProperty('--anchor-x',x/10+'%');
 menu.style.top=y/6+'%';
 menu.classList.add(y>=300?'above':'below');
 const heading=node('div','','map-attack-heading');
 heading.append(node('strong',TYPES[e.type]+' '+e.power+' に攻撃'),button('×',()=>h.cancel(),'map-attack-close'));
 heading.lastChild.setAttribute('aria-label','攻撃選択を閉じる');
 menu.append(heading);
 const choices=node('div','','map-attack-options');
 for(let a=0;a<3;a++){
  const b=button('',()=>h.attack(a),'map-attack-choice type-'+a);
  b.append(node('span',TYPES[a]),node('strong',String(power(s,a))));
  choices.append(b);
 }
 menu.append(choices);return menu;
}
function map(s,foes,h){const wrap=node('div','','map');const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 1000 600');svg.setAttribute('preserveAspectRatio','none');const xy=id=>[90+POS[id][0]*205,60+POS[id][1]*120];for(const [a,b] of EDGES){const l=document.createElementNS(svg.namespaceURI,'line');const [x1,y1]=xy(a),[x2,y2]=xy(b);for(const [k,v] of Object.entries({x1,y1,x2,y2,stroke:s.cleared.includes(a)&&s.cleared.includes(b)?'#66c5a5':'#526779','stroke-width':4}))l.setAttribute(k,v);svg.append(l);}wrap.append(svg);const available=reachable(s);for(let id=0;id<=10;id++){const e=foes.find(x=>x.id===id),done=s.cleared.includes(id),open=available.includes(id)&&s.phase==='choose';const b=button(id===0?'START':TYPES[e.type]+' '+e.power+'\n'+shortPart(e.reward),()=>h.select(id),'mapnode'+(open?' open':'')+(done?' cleared':'')+(s.position===id?' current':'')+(s.selected===id?' selected':''));const [x,y]=xy(id);b.style.left=x/10+'%';b.style.top=y/6+'%';if(e)b.title=e.name+' / '+TYPES[e.type]+' '+e.power+' / '+part(e.reward);b.disabled=!open;b.setAttribute('aria-pressed',String(s.selected===id));if(s.position===id){b.textContent='現在地';const stats=node('span','','map-current-stats');for(let a=0;a<3;a++)stats.append(node('span',TYPES[a]+' '+power(s,a),'map-stat type-'+a));b.append(stats);b.title='装備補正込みの現在の能力';}else if(done)b.textContent=id===0?'START':'撃破済';wrap.append(b);}const selected=foes.find(e=>e.id===s.selected);if(s.phase==='choose'&&selected&&available.includes(selected.id))wrap.append(attackMenu(s,selected,h,xy));return wrap;}
function signed(n){return n>0?'+'+n:String(n);}
function comparison(s,p,h){
 const old=s.gear[p.slot],preview={...s,gear:{...s.gear,[p.slot]:p}};
 const wrap=node('div','','equip-compare');
 for(const [candidate,isNew] of [[old,false],[p,true]]){
  const card=button('',()=>h.next(isNew),'equip-choice '+(isNew?'new-part':'old-part'));
  card.append(node('span',isNew?'獲得した装備':'現在の装備','choice-label'),node('strong',candidate?.name||'未装備','choice-name'));
  if(candidate)card.append(node('span',candidate.effect==='counter'?'有利時の倍率 +0.2':candidate.effect==='resist'?'不利時の倍率 +0.13':(candidate.slot==='armor'?'全能力':TYPES[SLOTS.indexOf(candidate.slot)])+' +'+candidate.bonus,'choice-effect'));
  else card.append(node('span','能力補正なし','choice-effect'));
  card.append(node('span',isNew?'この装備に交換':old?'この装備を残す':'装備しない','choice-cta'));
  wrap.append(card);
 }
 const effects=node('div','','equip-effects');
 effects.append(node('p','交換した場合の能力変化','choice-label'));
 for(let a=0;a<3;a++){const before=power(s,a),after=power(preview,a),delta=after-before;const row=node('div','','effect-row');row.append(node('span',TYPES[a]),node('span',before+' → '+after),node('strong',delta===0?'±0':signed(delta),delta>0?'gain':delta<0?'loss':'neutral'));effects.append(row);}
 if(p.slot==='accessory'){const describe=x=>x?.effect==='counter'?'有利倍率 +0.2':x?.effect==='resist'?'不利倍率 +0.13':'なし';effects.append(node('p','特殊効果：'+describe(old)+' → '+describe(p),'special-effect'));}
 const box=node('div','','equip-panel');box.append(wrap,effects,node('p',old?'選ばなかった装備は破棄されます。':'新しい装備を選ぶと空き部位に装着します。','choice-note'));return box;
}
export function render(s,foes,h){const player=$('player');player.replaceChildren(node('div','FRAME // '+(Object.values(s.gear).map(p=>p.name).join(' / ')||'未装備'),'portrait'),node('h2','撃破 '+s.wins+' / 10'));const stats=node('div','','grid');for(let a=0;a<3;a++)stats.append(node('p',TYPES[a]+' '+power(s,a)+'\n基礎 '+s.base[a],'stat'));player.append(stats);const gear=node('div','','gear');SLOTS.forEach((slot,i)=>gear.append(node('p',SLOT_NAMES[i]+'：'+part(s.gear[slot]))));player.append(gear);
$('status').textContent={choose:'敵を選択し、マップ上で攻撃方法を決めてください。',reward:'敵の能力を吸収しました。残す装備を選択。',over:'機体停止 — GAME OVER',clear:'全敵撃破 — STAGE CLEAR'}[s.phase];
$('enemies').replaceChildren(node('h2','作戦マップ / '+s.wins+' / 10'),map(s,foes,h));
const reward=$('reward');reward.replaceChildren();if(s.phase==='reward'){const p=s.reward.part;reward.append(node('h2','装備獲得：'+SLOT_NAMES[SLOTS.indexOf(p.slot)]),node('p',TYPES[s.reward.type]+' +'+s.reward.gain+' 吸収済み','gain-summary'),node('p','残したい装備を選択','choice-note'),comparison(s,p,h));}$('log').replaceChildren(...s.log.slice(0,30).map(x=>node('li',x)));}
