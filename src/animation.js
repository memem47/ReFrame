import {enemyPalette} from './visual-variants.js';
import {TYPES,SLOTS} from './battle.js';
import {characterImage,enemyModel} from './art.js';
const make=(tag,cls,text)=>{const n=document.createElement(tag);n.className=cls;if(text)n.textContent=text;return n;};
// Presentation only: no RNG or combat mutations.
export function playBattle({enemy,playerGear,attack,result,onDone}){
 const overlay=make('div','battle-overlay');overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','戦闘演出');
 const panel=make('div','battle-scene');const title=make('h2','scene-title',TYPES[attack]+' VS '+TYPES[result.actual]);
 const arena=make('div','scene-arena attack-'+attack);
 const left=make('div','scene-fighter ally');left.append(characterImage('player',0,false,playerGear,SLOTS[attack]),make('span','scene-label','PLAYER'));
 const right=make('div','scene-fighter foe');right.append(characterImage('enemy',enemy.type,enemy.boss,enemy.gear,SLOTS[result.actual],enemyModel(enemy),enemyPalette(enemy)),make('span','scene-label',enemy.boss?'BOSS':'ENEMY'));
 left.dataset.action=SLOTS[attack];right.dataset.action=SLOTS[result.actual];arena.append(left,make('div','scene-effect'),right);
 const resultLine=make('div','scene-result','戦闘中…');const skipButton=make('button','scene-skip','クリックでスキップ');skipButton.type='button';
 panel.append(title,arena,resultLine,skipButton);overlay.append(panel);document.body.append(overlay);
 let phase='animating',timer=null;
 function finish(){if(phase==='closed')return;phase='closed';clearTimeout(timer);overlay.remove();onDone();}
 function reveal(){if(phase!=='animating')return;clearTimeout(timer);phase='result';arena.classList.add('resolved',result.win?'won':'lost');resultLine.textContent=(result.win?'勝利':'敗北')+'　'+result.effective+' vs '+enemy.power;resultLine.classList.add(result.win?'gain':'loss');skipButton.textContent='クリックで続行';timer=setTimeout(finish,850);}
 function skip(){if(phase==='animating')reveal();else if(phase==='result')finish();}
 overlay.addEventListener('click',skip);skipButton.focus();
 timer=setTimeout(reveal,matchMedia('(prefers-reduced-motion: reduce)').matches?50:1000);
 return {skip,cancel(){phase='closed';clearTimeout(timer);overlay.remove();}};
}
