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
export function initial(){return {gear:{blade:{slot:'blade',bonus:10,name:'ブレード Mk-1',assetId:'blade-1',effect:null}},stage:1,previousBossPower:0,wins:0,stageWins:0,position:0,cleared:[0],phase:'choose',selected:null,reward:null,log:[]};}
// Each enemy uses equipment, and the advertised reward is one of its equipped parts.
export function enemies(stage=1,rng=Math.random,difficulty=1){
 const scale=Math.pow(3,stage-1)*difficulty;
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
export function fight(s,e,a,rng=Math.random){if(s.phase!=='choose'||!reachable(s).includes(e.id)||!Number.isInteger(a)||a<0||a>2||power(s,a)===0)return null;const actions=e.actions||[e.type],actual=actions[Math.min(actions.length-1,Math.floor(rng()*actions.length))];const r=resolve(s,{...e,type:actual},a);s.log.unshift(TYPES[a]+' '+r.raw+' × '+r.factor.toFixed(2)+' = '+r.effective+' vs '+e.name+' '+TYPES[actual]+' '+e.power+' → '+(r.win?'勝利':'敗北'));if(!r.win){s.phase='over';return {...r,actual};}s.position=e.id;if(e.id===BOSS)s.previousBossPower=e.power;s.cleared.push(e.id);s.wins++;s.stageWins++;s.log.unshift('装備獲得: '+e.reward.name);s.reward={part:e.reward,boss:e.id===BOSS};s.phase='reward';return {...r,actual};}
export function advance(s,equip){if(s.phase!=='reward')return false;const p=s.reward.part;if(equip){s.gear[p.slot]=p;s.log.unshift('換装: '+p.name);}const boss=s.reward.boss;s.reward=null;s.selected=null;s.phase=boss?'clear':'choose';return true;}

// A route is safe only when one chosen attack beats EVERY possible enemy action.
// Rewards are deterministic, so each successful battle has only two equipment branches.
export function findSafeRoute(state,foes){
 const byId=new Map(foes.map(e=>[e.id,e]));
 const memo=new Set();
 function search(position,gear){
  if(position===BOSS)return [];
  const key=JSON.stringify([position,SLOTS.map(slot=>[gear[slot]?.bonus||0,gear[slot]?.effect||null])]);
  if(memo.has(key))return null;
  memo.add(key);
  for(const [,id] of EDGES.filter(([from])=>from===position)){
   const e=byId.get(id);if(!e)continue;
   const p={gear};
   for(let a=0;a<3;a++){
    if(power(p,a)<=0||!(e.actions||[e.type]).every(type=>resolve(p,{...e,type},a).win))continue;
    for(const equip of [true,false]){
     const nextGear=equip?{...gear,[e.reward.slot]:e.reward}:gear;
     const tail=search(id,nextGear);
     if(tail!==null)return [{id,attack:a,equip},...tail];
    }
   }
  }
  return null;
 }
 return search(state.position,state.gear);
}
// Construct a viable path using the actual starting equipment, rather than
// repeatedly scaling all enemies down. Every planned reward is real equipment.
function progressiveStage(state,rng){
 const foes=enemies(state.stage,rng);
 const pick=xs=>xs[Math.min(xs.length-1,Math.floor(rng()*xs.length))];
 const path=[];let position=0;
 while(position!==BOSS){position=pick(EDGES.filter(([a])=>a===position).map(([,b])=>b));path.push(position);}
 const planned={...state.gear},byId=new Map(),tierValues=[];
 const bestAttack=()=>[0,1,2].reduce((a,b)=>power({gear:planned},b)>power({gear:planned},a)?b:a,0);
 const part=(slot,bonus,tier,effect=null)=>({slot,bonus,name:SLOT_NAMES[SLOTS.indexOf(slot)]+' Mk-'+((state.stage-1)*5+tier+1),assetId:slot+'-'+((state.stage-1)*5+tier+1),effect});
 function build(id,actions,value,rewardSlot,armor=0){
  const tier=POS[id][0],gear={};
  for(const a of actions)gear[SLOTS[a]]=part(SLOTS[a],value-armor,tier);
  if(armor)gear.armor=part('armor',armor,tier);
  return {...foes[id-1],type:actions[0],actions,power:value,gear,reward:gear[rewardSlot]};
 }
 for(const id of path){
  const a=bestAttack(),raw=power({gear:planned},a),tier=POS[id][0],boss=id===BOSS;
  // Two distinct actions (same and favorable) permit a deterministic win.
  // Three-action bosses still require enough power against the bad matchup.
  const actions=boss&&state.stage>=3?[a,BEATS[a],(a+1)%3]:[a,BEATS[a]];
  if(!boss&&state.stage===2&&rng()<.45)actions.splice(1);
  const cap=Math.min(...actions.map(type=>resolve({gear:planned},{type,power:0},a).effective))-1;
  const previous=tierValues.at(-1)||0;
  let value=boss?cap:Math.min(cap,Math.max(previous+1,Math.floor(raw*(.84+rng()*.08))));
  if(boss&&value<=Math.max(previous,state.previousBossPower||0))throw Error('ボスの成長条件を満たせません');
  if(value<=0)throw Error('攻略可能な敵を構成できません');
  // Upgrade the weaker contributor to the strongest attack. Alternating
  // weapon and armor growth avoids the old armor-only stagnation.
  const weapon=planned[SLOTS[a]]?.bonus||0,armor=planned.armor?.bonus||0;
  const rewardSlot=boss||weapon<=armor?SLOTS[a]:'armor';
  const e=build(id,actions,value,rewardSlot,rewardSlot==='armor'?value-1:0);
  if(!e.reward)throw Error('報酬装備がありません');
  planned[rewardSlot]=e.reward;byId.set(id,e);tierValues.push(value);
 }
 const bossPower=tierValues.at(-1);
 return foes.map(e=>{
  if(byId.has(e.id))return byId.get(e.id);
  const tier=POS[e.id][0],value=Math.max(1,Math.min(bossPower-1,Math.round(tierValues[tier-1]*(.85+rng()*.3))));
  const slot=e.reward.slot,armor=slot==='armor'?Math.max(1,Math.floor(value*.25)):0,gear={};
  for(const a of e.actions)gear[SLOTS[a]]=part(SLOTS[a],value-armor,tier);
  if(armor)gear.armor=part('armor',armor,tier);
  if(slot==='accessory')gear.accessory=part('accessory',0,tier,e.reward.effect);
  return {...e,power:value,gear,reward:gear[slot]||gear[SLOTS[e.type]]};
 });
}
export function generatePlayableStage(state,rng=Math.random){
 if(state.stage===1){const foes=enemies(1,rng);if(findSafeRoute(state,foes)!==null)return foes;}
 const foes=progressiveStage(state,rng);
 if(findSafeRoute(state,foes)===null)throw Error('攻略可能なマップを生成できませんでした');
 return foes;
}
