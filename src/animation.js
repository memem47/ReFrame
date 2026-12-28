import {enemyPalette} from './visual-variants.js';
import {TYPES,SLOTS} from './battle.js';
import {characterImage,enemyModel} from './art.js';
const make=(tag,cls,text)=>{const n=document.createElement(tag);n.className=cls;if(text)n.textContent=text;return n;};
// Static, large facing portraits. The combat engine still determines the result.
export function playBattle({enemy,playerGear,attack,result,onDone}){
 const overlay=make('div','battle-overlay');overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','戦闘結果');
 const panel=make('div','battle-scene');const title=make('h2','scene-title',TYPES[attack]+' VS '+TYPES[result.actual]);
 const arena=make('div','scene-arena static-battle resolved '+(result.win?'won':'lost'));
 const left=make('div','scene-fighter ally');left.append(characterImage('player',0,false,playerGear,SLOTS[attack]),make('span','scene-label','PLAYER'));
 const right=make('div','scene-fighter foe');right.append(characterImage('enemy',enemy.type,enemy.boss,enemy.gear,SLOTS[result.actual],enemyModel(enemy),enemyPalette(enemy)),make('span','scene-label',enemy.boss?'BOSS':'ENEMY'));
 arena.append(left,make('div','battle-versus','VS'),right);
 const resultLine=make('div','scene-result '+(result.win?'gain':'loss'),(result.win?'勝利':'敗北')+'　'+result.effective+' vs '+enemy.power);
 const close=make('button','scene-skip','クリックで続行');close.type='button';
 panel.append(title,arena,resultLine,close);overlay.append(panel);document.body.append(overlay);
 let closed=false;
 function finish(){if(closed)return;closed=true;overlay.remove();onDone();}
 overlay.addEventListener('click',finish);close.focus();
 return {skip:finish,cancel(){closed=true;overlay.remove();}};
}
