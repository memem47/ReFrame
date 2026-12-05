import {TYPES, power, resolve} from './battle.mjs';
const $=id=>document.getElementById(id);
function node(tag,text,cls){const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n;}
function button(text,fn,cls){const n=node('button',text,cls);n.onclick=fn;return n;}
function part(p){return p?p.name+' / '+TYPES[p.type]+' +'+p.bonus:'なし';}
export function render(s,foes,handlers){
 const player=$('player');player.replaceChildren(node('div','FRAME // '+(s.gear?.name||'未装備'),'portrait'),node('h2','基礎戦闘力 '+s.base),node('p','装備: '+part(s.gear)),node('p','スキル: '+part(s.skill)),node('p','STAGE '+s.stage+' / 勝利 '+s.wins));
 $('status').textContent=s.phase==='over'?'機体停止 — GAME OVER':s.phase==='reward'?'勝利！ パーツを採用するか選択してください。':'敵を選び、攻撃方法を決定してください。';
 const list=$('enemies');list.replaceChildren(node('h2','敵候補'));const grid=node('div','','grid');list.append(grid);
 for(const e of foes){const b=button(e.name+'\n戦闘力 '+e.power+' / '+TYPES[e.type]+'\n報酬: '+part(e.reward),()=>handlers.select(e.id),'enemy'+(s.selected===e.id?' selected':''));b.disabled=s.phase!=='choose';b.setAttribute('aria-pressed',String(s.selected===e.id));grid.append(b);}
 const actions=$('actions');actions.replaceChildren();const e=foes.find(x=>x.id===s.selected);
 if(s.phase==='choose'&&e){actions.append(node('h2','攻撃方法'));for(let a=0;a<3;a++){const r=resolve(s,e,a);actions.append(button(TYPES[a]+' : '+power(s,a)+' × '+r.factor+' = '+r.effective+' / '+(r.win?'勝利':'敗北'),()=>handlers.attack(a),'attack'));}}
 const reward=$('reward');reward.replaceChildren();if(s.phase==='reward'){const old=s[s.reward.slot];reward.append(node('h2','獲得 '+(s.reward.slot==='gear'?'装備':'スキル')),node('p','現在: '+part(old)),node('p','候補: '+part(s.reward)),button('換装（旧パーツ廃棄）',()=>handlers.next(true)),button('現在のまま（報酬廃棄）',()=>handlers.next(false)));}
 $('log').replaceChildren(...s.log.slice(0,30).map(x=>node('li',x)));
}
