import {characterImage} from './art.js';
let overlay=null,previousFocus=null;
function node(tag,cls,text){const el=document.createElement(tag);el.className=cls;if(text)el.textContent=text;return el;}
export function closeEndScreen(){if(!overlay)return;overlay.remove();overlay=null;document.querySelector('main').inert=false;if(previousFocus?.isConnected)previousFocus.focus();previousFocus=null;}
function open(title,description,choices,gear={}){
 closeEndScreen();previousFocus=document.activeElement;
 overlay=node('div','end-overlay'+(title==='GAME OVER'?' illustrated-defeat':''));const panel=node('section','end-panel');panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label',title);
 if(title!=='GAME OVER'){const avatar=characterImage('player',0,false,gear);avatar.className='end-avatar';panel.append(avatar);}panel.append(node('h1','end-title',title),node('p','end-description',description));
 const list=node('div','end-choices');
 for(const choice of choices){const b=node('button','end-choice'+(choice.exit?' end-exit':''));b.type='button';b.disabled=choice.disabled===true;b.append(node('strong','',choice.title),node('span','',choice.detail));b.addEventListener('click',choice.action);list.append(b);}
 panel.append(list);overlay.append(panel);document.body.append(overlay);document.querySelector('main').inert=true;
 panel.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const buttons=[...panel.querySelectorAll('button:not(:disabled)')];if(!buttons.length)return;const first=buttons[0],last=buttons.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}});
 list.querySelector('button:not(:disabled)')?.focus();
}
export function showGameOver(s,h,hasStage,hasBattle){
 open('GAME OVER','STAGE '+s.stage+' / 総撃破 '+s.wins+' — 再開地点を選択してください。',[
  {title:'最初から',detail:'初期ブレードに戻り、新しいステージ1を生成',action:h.restartRun},
  {title:'マップの最初から',detail:'同じマップ・ステージ開始時の装備と進行状態を復元',action:h.restartMap,disabled:!hasStage},
  {title:'直前の選択肢から',detail:'戦闘前の地点と装備を復元し、攻撃方法や敵を選び直す',action:h.retryBattle,disabled:!hasBattle},
  {title:'ゲームを終了する',detail:'今回のプレイを終了して終了画面へ',action:h.end,exit:true}
 ],s.gear);
}
export function showEnded(restart){open('RE:FRAME','ゲームを終了しました。ブラウザを閉じるか、新しいゲームを開始できます。',[{title:'新しいゲーム',detail:'ステージ1から開始',action:restart}]);}
