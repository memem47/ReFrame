export const TYPES=['斬撃','射撃','迎撃'];
export const BEATS=[2,0,1];
export const SLOTS=['blade','gun','shield','armor','accessory'];
export const SLOT_NAMES=['ブレード','銃','シールド','アーマー','アクセサリ'];
export const POS=[[0,2],[1,1],[1,3],[2,0],[2,2],[2,4],[3,1],[3,3],[4,1],[4,3],[5,2]];
export const EDGES=[[0,1],[0,2],[1,3],[1,4],[2,4],[2,5],[3,6],[4,6],[4,7],[5,7],[6,8],[6,9],[7,8],[7,9],[8,10],[9,10]];
export const BOSS=10;
export function stageName(n){return ['廃棄区画','警備網','自律兵器工廠','深層演算領域'][(n-1)%4];}
export function multiplier(a,b){return a===b?1:BEATS[a]===b?1.5:0.67;}
export function power(s,a){return (s.gear[SLOTS[a]]?.bonus||0)+(s.gear.armor?.bonus||0);}
export function resolve(s,e,a){const raw=power(s,a),factor=multiplier(a,e.type)+(s.gear.accessory?.effect==='counter'&&BEATS[a]===e.type?0.2:0)+(s.gear.accessory?.effect==='resist'&&a!==e.type&&BEATS[a]!==e.type?0.13:0),effective=Math.floor(raw*factor);return {raw,factor,effective,win:effective>e.power};}
export function initial(){return {gear:{blade:{slot:'blade',bonus:10,name:'ブレード Mk-1',assetId:'blade-1',effect:null}},stage:1,wins:0,stageWins:0,position:0,cleared:[0],phase:'choose',selected:null,reward:null,log:[]};}
// Each enemy uses equipment, and the advertised reward is one of its equipped parts.
export function enemies(stage=1,rng=Math.random){
 const scale=Math.pow(3,stage-1);
 const route=[1,3,6,8,10];
 const firstRouteTypes=[2,1,0,2,1];
 const makePart=(slot,bonus,rank,effect=null)=>({slot,bonus,name:SLOT_NAMES[SLOTS.indexOf(slot)]+' Mk-'+rank,assetId:slot+'-'+rank,effect});
 return Array.from({length:10},(_,i)=>{
  const id=i+1,tier=POS[id][0],boss=id===BOSS,routeIndex=route.indexOf(id);
  const tutorial=stage===1&&routeIndex>=0;
  const type=tutorial?firstRouteTypes[routeIndex]:Math.floor(rng()*3);
  const count=stage===1?1:stage===2?(boss||rng()<0.45?2:1):stage===3?(boss?3:2):(boss||rng()<0.5?3:2);
  const actions=[type];while(actions.length<count)actions.push((type+actions.length)%3);
  const value=Math.max(1,Math.round(([0,12,17,24,34,48][tier]-(tutorial?0:Math.floor(rng()*3)))*scale));
  const rank=(stage-1)*5+tier+1;
  const gear={};
  // Tutorial route always drops its own weapon; other enemies may carry armor or accessories.
  const extra=!tutorial&&rng()<0.35?(rng()<0.65?'armor':'accessory'):null;
  const armor=extra==='armor'?Math.max(1,Math.floor(value*0.2)):0;
  for(const a of actions)gear[SLOTS[a]]=makePart(SLOTS[a],value-armor,rank);
  if(armor)gear.armor=makePart('armor',armor,rank);
  if(extra==='accessory')gear.accessory=makePart('accessory',0,rank,rng()<0.5?'counter':'resist');
  const reward=gear[extra||SLOTS[type]];
  return {id,type,actions,power:value,boss,name:boss?'BOSS':'敵 '+id,gear,reward};
 });
}
export function reachable(s){return EDGES.filter(([a,b])=>a===s.position&&!s.cleared.includes(b)).map(([,b])=>b);}
export function nextStage(s){if(s.phase!=='clear')return false;s.stage++;s.stageWins=0;s.position=0;s.cleared=[0];s.selected=null;s.reward=null;s.phase='choose';s.log.unshift('STAGE '+s.stage+' — '+stageName(s.stage));return true;}
export function fight(s,e,a,rng=Math.random){if(s.phase!=='choose'||!reachable(s).includes(e.id)||!Number.isInteger(a)||a<0||a>2||power(s,a)===0)return null;const actions=e.actions||[e.type],actual=actions[Math.min(actions.length-1,Math.floor(rng()*actions.length))];const r=resolve(s,{...e,type:actual},a);s.log.unshift(TYPES[a]+' '+r.raw+' × '+r.factor.toFixed(2)+' = '+r.effective+' vs '+e.name+' '+TYPES[actual]+' '+e.power+' → '+(r.win?'勝利':'敗北'));if(!r.win){s.phase='over';return r;}s.position=e.id;s.cleared.push(e.id);s.wins++;s.stageWins++;s.log.unshift('装備獲得: '+e.reward.name);s.reward={part:e.reward,boss:e.id===BOSS};s.phase='reward';return r;}
export function advance(s,equip){if(s.phase!=='reward')return false;const p=s.reward.part;if(equip){s.gear[p.slot]=p;s.log.unshift('換装: '+p.name);}const boss=s.reward.boss;s.reward=null;s.selected=null;s.phase=boss?'clear':'choose';return true;}
