import {enemyPalette} from './visual-variants.js';
import {COLS,ROWS,roomCell,mazeTiles,tileShape} from './maze.js';
import {characterImage,enemyModel} from './art.js';
import {TYPES,SLOTS,SLOT_NAMES,POS,EDGES,power,reachable,stageName,stageEdges,salvageValue} from './battle.js';
const $=id=>document.getElementById(id);
function node(tag,text,cls){const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n;}
function button(text,fn,cls){const n=node('button',text,cls);n.onclick=fn;return n;}
function part(p){if(!p)return 'なし';return p.name+' / '+(p.effect==='counter'?'有利倍率 +0.2':p.effect==='resist'?'不利倍率 +0.13':(p.slot==='armor'?'全能力 ':'')+'+'+p.bonus);}
function shortPart(p){return p.name+' '+(p.effect==='counter'?'相性+0.2':p.effect==='resist'?'不利+0.13':'+'+p.bonus);}
function enemyLabel(e){if(e.kind==='chest')return '宝箱';return (e.actions||[e.type]).map(a=>TYPES[a]).join('/')+' '+e.power;}
function placePopup(menu,wrap,anchor,preferBelow){
 // Measure after mounting; clamp inside map, prefer the nearest free side.
 const update=()=>{if(!menu.isConnected)return;const r=wrap.getBoundingClientRect(),a=anchor.getBoundingClientRect();const w=menu.offsetWidth,h=menu.offsetHeight;const x=a.left-r.left+a.width/2;const below=a.bottom-r.top+5,above=a.top-r.top-h-5;let y=preferBelow?below:above;if(y<4||y+h>r.height-4)y=preferBelow?above:below;menu.style.left=Math.max(4,Math.min(r.width-w-4,x-w/2))+'px';menu.style.top=Math.max(4,Math.min(r.height-h-4,y))+'px';};
 requestAnimationFrame(update);
 const observer=new ResizeObserver(update);observer.observe(wrap);requestAnimationFrame(()=>{if(!wrap.isConnected)observer.disconnect();});
 // Disconnect on the next render when the old map is removed.
 wrap.popupObserver=observer;
}
function attackMenu(s,e,h,xy){
 const [x,y]=xy(e.id);
 const menu=node('div','','map-attack-menu');
 menu.setAttribute('role','group');menu.setAttribute('aria-label','攻撃方法を選択');
 menu.style.setProperty('--anchor-x',x/10+'%');
 menu.style.top=y/6+'%';
 menu.classList.add(y>=300?'above':'below');
 const heading=node('div','','map-attack-heading');
 heading.append(node('strong',enemyLabel(e)+' に攻撃'),button('×',()=>h.cancel(),'map-attack-close'));
 heading.lastChild.setAttribute('aria-label','攻撃選択を閉じる');
 menu.append(heading);
 const choices=node('div','','map-attack-options');
 for(let a=0;a<3;a++){
  const b=button('',()=>h.attack(a),'map-attack-choice type-'+a);
  b.append(node('span',TYPES[a]),node('strong',String(power(s,a))));if(power(s,a)===0){b.disabled=true;b.title='能力値が0のため使用不可';}
  choices.append(b);
 }
 menu.append(choices);return menu;
}
function map(s,foes,h){const wrap=node('div','','map maze-map');const xy=id=>{const [x,y]=roomCell(id);return [(x+.5)/COLS*1000,(.07+.86*(y+.5)/ROWS)*600];};const nodes={};
 const floor=node('div','','maze-floor');floor.setAttribute('aria-hidden','true');
 for(const tile of mazeTiles()){
  const t=node('div','','maze-tile '+tileShape(tile.sides));t.style.gridColumn=String(tile.x+1);t.style.gridRow=String(tile.y+1);
  const active=tile.routes.some(r=>r.a===s.position&&reachable(s).includes(r.b));
  const traversed=tile.routes.some(r=>s.cleared.includes(r.a)&&s.cleared.includes(r.b));
  if(active)t.classList.add('maze-active');else if(traversed)t.classList.add('maze-traversed');
  for(const side of tile.sides)t.append(node('span','','maze-arm maze-'+side.toLowerCase()));
  t.append(node('span','','maze-center'));
  floor.append(t);
 }
 wrap.append(floor);const shortcuts=stageEdges(s).filter(([a,b])=>!EDGES.some(([x,y])=>x===a&&y===b));const available=reachable(s);for(let id=0;id<=10;id++){const e=foes.find(x=>x.id===id),done=s.cleared.includes(id),open=available.includes(id)&&s.phase==='choose';const b=button(id===0?'START':(e.boss?'BOSS\n':'')+enemyLabel(e)+'\n'+shortPart(e.reward)+'\n+'+(e.money||0)+' CR',()=>h.select(id),'mapnode'+(open?' open':'')+(done?' cleared':'')+(s.position===id?' current':'')+(s.selected===id?' selected':'')+(e?.boss?' boss':'')+(e?.kind==='chest'?' chest':''));const [x,y]=xy(id);b.style.left=x/10+'%';b.style.top=y/6+'%';if(e&&!done&&e.kind==='chest'){b.prepend(node('span','▣','chest-icon'));}else if(e&&!done){const img=characterImage('enemy',e.type,e.boss,e.gear,null,enemyModel(e),enemyPalette(e));img.className='map-character';b.prepend(img);}for(const [from,to] of shortcuts){if(id===from)b.append(node('span','短絡→'+to,'shortcut-tag'));if(id===to)b.append(node('span','短絡入口 '+to,'shortcut-tag'));}if(e)b.title=e.name+' / '+enemyLabel(e)+' / '+part(e.reward)+' / 接続先: '+stageEdges(s).filter(([a])=>a===id).map(([,b])=>b).join(', ');b.disabled=!open;b.setAttribute('aria-pressed',String(s.selected===id));if(s.position===id){b.textContent='現在地';const avatar=characterImage('player',0,false,s.gear);avatar.className='map-character';b.prepend(avatar);const stats=node('span','','map-current-stats');for(let a=0;a<3;a++)stats.append(node('span',TYPES[a]+' '+power(s,a),'map-stat type-'+a));b.append(stats);b.title='装備のみで決まる現在の能力';}else if(done)b.textContent=id===0?'START':e.kind==='chest'?'回収済':'撃破済';nodes[id]=b;wrap.append(b);}const selected=foes.find(e=>e.id===s.selected);if(s.phase==='choose'&&selected&&available.includes(selected.id)){const menu=selected.kind==='chest'?chestMenu(selected,h):attackMenu(s,selected,h,xy);wrap.append(menu);placePopup(menu,wrap,nodes[selected.id],POS[selected.id][1]<2);}
 if(s.phase==='reward'){const p=s.reward.part,menu=node('div','','map-reward-menu');menu.append(node('h2','装備獲得：'+SLOT_NAMES[SLOTS.indexOf(p.slot)]),comparison(s,p,h));wrap.append(menu);placePopup(menu,wrap,nodes[s.position],POS[s.position][1]<2);}
 if(s.phase==='clear'){const menu=node('div','','map-reward-menu stage-clear-menu');menu.append(node('h2','STAGE '+s.stage+' CLEAR'),node('p','ボス撃破！ 装備を回収し、次区画用の装備またはコアを1つ選びます。'),button('ショップへ →',()=>h.shop()));wrap.append(menu);placePopup(menu,wrap,nodes[s.position],true);}
 if(s.phase==='shop'){const menu=shopMenu(s,h);wrap.append(menu);}
 return wrap;}
function signed(n){return n>0?'+'+n:String(n);}
function comparison(s,p,h){
 const old=s.gear[p.slot],preview={...s,gear:{...s.gear,[p.slot]:p}};
 const wrap=node('div','','equip-compare');
 for(const [candidate,isNew] of [[old,false],[p,true]]){
  const card=button('',()=>h.next(isNew),'equip-choice '+(isNew?'new-part':'old-part'));
  card.append(node('span',isNew?'獲得した装備':'現在の装備','choice-label'),node('strong',candidate?.name||'未装備','choice-name'));const figure=characterImage('player',0,false,isNew?preview.gear:s.gear);figure.className='equip-preview';card.append(figure);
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
export function render(s,foes,h){const player=$('player');player.replaceChildren(node('div','FRAME // '+(Object.values(s.gear).map(p=>p.name).join(' / ')||'未装備'),'portrait'),node('h2','STAGE '+s.stage+' / 総撃破 '+s.wins));const avatar=characterImage('player',0,false,s.gear);avatar.className='player-character';player.prepend(avatar);const stats=node('div','','grid');for(let a=0;a<3;a++)stats.append(node('p',TYPES[a]+' '+power(s,a),'stat'));player.append(stats,node('p','所持資金：'+(s.money||0)+' CR','money-stat'),node('p','移動 '+(s.moves||0)+' / '+Math.floor((Date.now()-s.startedAt)/1000)+'秒'));if(s.core)player.append(node('p','コア：'+s.core.name+(s.core.bonus?' +'+s.core.bonus:''),'money-stat'));const gear=node('div','','gear');SLOTS.forEach((slot,i)=>gear.append(node('p',SLOT_NAMES[i]+'：'+part(s.gear[slot]))));player.append(gear);
$('status').textContent={choose:s.stage===1?'迷路を右へ進行。敵の攻撃は固定です。':'迷路を右へ進行。光る通路の先を選択できます。',reward:'装備を獲得しました。残す装備を選択。',shop:'ステージ間ショップ — 購入する装備を選択',over:'機体停止 — GAME OVER',clear:'ボス撃破 — STAGE CLEAR'}[s.phase];
$('enemies').querySelector('.map')?.popupObserver?.disconnect();
$('enemies').replaceChildren(node('h2','STAGE '+s.stage+' — '+stageName(s.stage)+' / 撃破 '+s.stageWins),map(s,foes,h));
$('log').replaceChildren(...s.log.slice(0,30).map(x=>node('li',x)));}

function chestMenu(e,h){
 const menu=node('div','','map-reward-menu');menu.append(node('h2','宝箱'),node('p',part(e.reward)),node('p','資金 +'+e.money+' CR'),button('開ける（戦闘なし）',()=>h.chest()),button('キャンセル',()=>h.cancel()));return menu;
}
function shopMenu(s,h){
 const menu=node('div','','shop-menu');menu.append(node('h2','RE:FRAME 再構築ステーション'),node('p','装備回収・換金 +'+s.recovered+' CR / 所持資金 '+s.money+' CR'),node('p','次区画へ持ち込める追加装備・コアは1つ。購入しない場合は初期ブレードのみ。'));
 for(const item of s.shop){
  const p=item.part||item.core;
  const b=button('',()=>h.buy(item.id),'shop-item');b.disabled=s.purchased!==null||s.money<item.price;
  const info=node('span','','shop-info');info.append(node('strong',item.part?part(p):p.name),node('span',item.description));
  b.append(info,node('strong',item.sold?'選択済':item.price+' CR'));menu.append(b);
 }
 menu.append(button('次のステージへ →',()=>h.proceed(),'shop-proceed'));return menu;
}
