export const TYPES=['斬撃','射撃','迎撃'];
export const BEATS=[2,0,1]; // 斬撃 > 迎撃 > 射撃 > 斬撃
export const BASE=10;
export function multiplier(a,b){return a===b?1:BEATS[a]===b?1.5:0.67;}
export function power(p,a){return p.base+(p.gear?.type===a?p.gear.bonus:0)+(p.skill?.type===a?p.skill.bonus:0);}
export function resolve(p,e,a){const raw=power(p,a), factor=multiplier(a,e.type), effective=Math.floor(raw*factor);return {raw,factor,effective,win:effective>e.power};}
export function initial(){return {base:BASE,gear:null,skill:null,wins:0,stage:1,phase:'choose',selected:null,reward:null,log:[]};}
export function enemies(stage,rng=Math.random){const scale=10*Math.pow(1.65,stage-1);return [0.65,1.05,1.4].map((ratio,i)=>{const type=Math.floor(rng()*3), value=Math.max(1,Math.round(scale*ratio*(0.9+rng()*0.2))),dropType=Math.floor(rng()*3),slot=rng()<0.75?'gear':'skill';return {id:i,name:['偵察ドローン','戦闘フレーム','重装センチネル'][i],power:value,type,reward:{slot,type:dropType,bonus:Math.max(1,Math.round(value*(slot==='gear'?0.35:0.2))),name:(slot==='gear'?['ブレード','レールガン','反射ブラスター']:['剣技プロトコル','照準プロトコル','反撃プロトコル'])[dropType]+' Mk-'+stage,assetId:slot+'-'+dropType+'-'+stage}};});}
export function fight(s,e,a){if(s.phase!=='choose')return null;const r=resolve(s,e,a);s.log.unshift(TYPES[a]+' '+r.raw+' × '+r.factor+' = '+r.effective+' vs '+e.name+' '+e.power+' → '+(r.win?'勝利':'敗北'));if(!r.win){s.phase='over';return r;}s.base+=e.power;s.wins++;s.reward=e.reward;s.phase='reward';return r;}
export function advance(s,equip){if(s.phase!=='reward')return false;if(equip){s[s.reward.slot]=s.reward;s.log.unshift('換装: '+s.reward.name);}s.reward=null;s.selected=null;s.stage++;s.phase='choose';return true;}
