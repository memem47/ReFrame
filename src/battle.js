export const TYPES=['斬撃','射撃','迎撃'];
export const BEATS=[2,0,1];
export const SLOTS=['blade','gun','shield','armor','accessory'];
export const SLOT_NAMES=['ブレード','銃','シールド','アーマー','アクセサリ'];
export const POS=[[0,2],[1,1],[1,3],[2,0],[2,2],[2,4],[3,1],[3,3],[4,1],[4,3],[5,2]];
export const EDGES=[[0,1],[0,2],[1,3],[1,4],[2,4],[2,5],[3,6],[4,6],[4,7],[5,7],[6,8],[6,9],[7,8],[7,9],[8,10],[9,10]];
export const BOSS=10;
export function stageName(n){return ['廃棄区画','警備網','自律兵器工廠','深層演算領域'][(n-1)%4];}
export function multiplier(a,b){return a===b?1:BEATS[a]===b?1.5:0.67;}
export function power(s,a){return (s.gear[SLOTS[a]]?.bonus||0)+(s.gear.armor?.bonus||0)+(['base','growth'].includes(s.core?.effect)?s.core.bonus:0);}
export function resolve(s,e,a){const raw=power(s,a),factor=multiplier(a,e.type)+(s.gear.accessory?.effect==='counter'&&BEATS[a]===e.type?0.2:0)+(s.gear.accessory?.effect==='resist'&&a!==e.type&&BEATS[a]!==e.type?0.13:0),effective=Math.floor(raw*factor);return {raw,factor,effective,win:effective>e.power};}
export function initial(){return {gear:{blade:{slot:'blade',bonus:10,name:'ブレード Mk-1',assetId:'blade-1',effect:null}},stage:1,core:null,salvage:0,purchased:null,moves:0,startedAt:Date.now(),records:[],money:0,shop:null,previousBossPower:0,wins:0,stageWins:0,position:0,cleared:[0],phase:'choose',selected:null,reward:null,log:[]};}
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
export function stageEdges(s){return s.edges||EDGES;}
export function reachable(s){return stageEdges(s).filter(([a,b])=>a===s.position&&!s.cleared.includes(b)).map(([,b])=>b);}
export function nextStage(s){if(s.phase!=='clear'&&s.phase!=='shop')return false;if(s.phase==='clear')openShop(s);s.shop=null;s.stage++;s.edges=null;s.stageWins=0;s.position=0;s.cleared=[0];s.selected=null;s.reward=null;s.phase='choose';s.log.unshift('STAGE '+s.stage+' — '+stageName(s.stage));return true;}
export function fight(s,e,a,rng=Math.random){if(e.kind==='chest'||e.kind==='record'||s.phase!=='choose'||!reachable(s).includes(e.id)||!Number.isInteger(a)||a<0||a>2||power(s,a)===0)return null;const actions=e.actions||[e.type],actual=actions[Math.min(actions.length-1,Math.floor(rng()*actions.length))];const r=resolve(s,{...e,type:actual},a);s.log.unshift(TYPES[a]+' '+r.raw+' × '+r.factor.toFixed(2)+' = '+r.effective+' vs '+e.name+' '+TYPES[actual]+' '+e.power+' → '+(r.win?'勝利':'敗北'));if(!r.win){s.phase='over';return {...r,actual};}s.position=e.id;s.moves=(s.moves||0)+1;if(e.id===BOSS)s.previousBossPower=e.power;s.cleared.push(e.id);s.wins++;s.stageWins++;if(s.core?.effect==='growth')s.core.bonus=Math.min(5,s.core.bonus+1);s.money=(s.money||0)+(e.money||0)*(s.core?.effect==='money'?1.5:1);s.money=Math.floor(s.money);if(e.money)s.log.unshift('資金獲得: +'+Math.floor(e.money*(s.core?.effect==='money'?1.5:1))+' CR');s.log.unshift('装備獲得: '+e.reward.name);s.reward={part:e.reward,boss:e.id===BOSS};s.phase='reward';return {...r,actual};}
export function advance(s,equip){if(s.phase!=='reward')return false;const p=s.reward.part;if(equip){s.salvage=(s.salvage||0)+salvageValue(s.gear[p.slot]);s.gear[p.slot]=p;s.log.unshift('換装: '+p.name);}else{s.salvage=(s.salvage||0)+salvageValue(p);}const boss=s.reward.boss;s.reward=null;s.selected=null;s.phase=boss?'clear':'choose';return true;}

// A route is safe only when one chosen attack beats EVERY possible enemy action.
// Rewards are deterministic, so each successful battle has only two equipment branches.
export function findSafeRoute(state,foes){
 const byId=new Map(foes.map(e=>[e.id,e]));
 const memo=new Set();
 function search(position,gear,core){
  if(position===BOSS)return [];
  const key=JSON.stringify([position,core?.bonus||0,SLOTS.map(slot=>[gear[slot]?.bonus||0,gear[slot]?.effect||null])]);
  if(memo.has(key))return null;
  memo.add(key);
  for(const [,id] of stageEdges(state).filter(([from])=>from===position)){
   const e=byId.get(id);if(!e)continue;
   const p={gear,core};
   for(let a=e.kind==='chest'?-1:0;a<(e.kind==='chest'?0:3);a++){
    if(a>=0&&(power(p,a)<=0||!(e.actions||[e.type]).every(type=>resolve(p,{...e,type},a).win)))continue;
    for(const equip of [true,false]){
     const nextGear=equip?{...gear,[e.reward.slot]:e.reward}:gear;
     const nextCore=core?.effect==='growth'&&a>=0?{...core,bonus:Math.min(5,core.bonus+1)}:core;
     const tail=search(id,nextGear,nextCore);
     if(tail!==null)return [{id,attack:a,equip},...tail];
    }
   }
  }
  return null;
 }
 return search(state.position,state.gear,state.core);
}
// Bounded beam search for diverse, safe routes with controlled boss growth.
function progressiveStage(state,rng){
 const foes=enemies(state.stage,rng),previous=48+Math.min(24,(state.stage-2)*3);
 const pick=xs=>xs[Math.floor(rng()*xs.length)];
 const part=(slot,bonus,tier,effect=null)=>({slot,bonus,name:SLOT_NAMES[SLOTS.indexOf(slot)]+' Mk-'+((state.stage-1)*5+tier+1),assetId:slot+'-'+((state.stage-1)*5+tier+1),effect});
 function build(id,actions,value,slot,armor=0,effect=null){
  const tier=POS[id][0],gear={};
  for(const a of actions)gear[SLOTS[a]]=part(SLOTS[a],value-armor,tier);
  if(armor)gear.armor=part('armor',armor,tier);
  if(slot==='accessory')gear.accessory=part(slot,0,tier,effect);
  return {...foes[id-1],type:actions[0],actions,power:value,gear,reward:gear[slot]};
 }
 const cap=(gear,a,actions)=>Math.min(...actions.map(type=>resolve({gear,core:state.core},{type,power:0},a).effective))-1;
 const path=[];let pos=0;while(pos!==BOSS){pos=pick(EDGES.filter(([a])=>a===pos).map(([,b])=>b));path.push(pos);}
 function plan(target){
  let beam=[{gear:state.gear,route:[],used:[0,0,0],loot:[0,0,0,0,0],score:0}];
  for(let i=0;i<4;i++){
   const seen=new Map(),desired=Math.max(2,Math.floor(target*[.48,.64,.80,.94][i]));
   for(const b of beam)for(let a=0;a<3;a++){
    if(!power({...b,core:state.core},a))continue;
    for(const actions of [[BEATS[a]],[a,BEATS[a]],[a]]){
     const value=Math.min(desired,cap(b.gear,a,actions));if(value<2)continue;
     for(const slot of [...actions.map(t=>SLOTS[t]),'armor','accessory']){
      const armor=slot==='armor'?Math.max(1,Math.floor(value*.35)):0;
      const effect=slot==='accessory'?(b.gear.accessory?.effect==='resist'?'counter':'resist'):null;
      const e=build(path[i],actions,value,slot,armor,effect);
      const upgrade=slot==='accessory'||e.reward.bonus>(b.gear[slot]?.bonus||0);
      const gear=upgrade?{...b.gear,[slot]:e.reward}:b.gear,used=[...b.used],loot=[...b.loot];used[a]++;if(upgrade)loot[SLOTS.indexOf(slot)]++;
      const powers=[0,1,2].map(t=>power({gear,core:state.core},t));
      const score=used.filter(Boolean).length*3-Math.max(...used)*.8+loot.filter(Boolean).length*.7+Math.min(...powers)/target*4+Math.max(...powers)/target*5+Number(Boolean(gear.accessory))*.2+rng()*.15;
      const key=JSON.stringify([SLOTS.map(s=>[gear[s]?.bonus||0,gear[s]?.effect||null]),used,loot]);
      const c={gear,used,loot,route:[...b.route,e],score};
      if(!seen.has(key)||seen.get(key).score<score)seen.set(key,c);
     }
    }
   }
   beam=[...seen.values()].sort((a,b)=>b.score-a.score).slice(0,24);
   if(!beam.length)return null;
  }
  const solutions=[];
  for(const b of beam)for(let a=0;a<3;a++){
   // Three-action bosses appear only if their worst matchup is beatable.
   const options=state.stage>=3?[[0,1,2],[a,BEATS[a]]]:[[a,BEATS[a]]];
   for(const actions of options){
    if(cap(b.gear,a,actions)<target)continue;
    const slot=actions.map(t=>SLOTS[t]).sort((x,y)=>(b.gear[x]?.bonus||0)-(b.gear[y]?.bonus||0))[0];
    const used=[...b.used];used[a]++;
    solutions.push({route:[...b.route,build(BOSS,actions,target,slot)],score:b.score+used.filter(Boolean).length*3-Math.max(...used)*.8+(actions.length===3?.5:0)});
   }
  }
  return solutions.sort((a,b)=>b.score-a.score)[0]?.route||null;
 }
 let chosen=null;
 for(const growth of [1.15,1,.85,.7,.55,.4]){
  chosen=plan(Math.max(12,Math.round(previous*growth)));if(chosen)break;
 }
 // Recovery for unusual inherited equipment: keep a safe stage available.
 if(!chosen){
  const a=[0,1,2].sort((a,b)=>power(state,b)-power(state,a))[0];
  const target=Math.max(2,Math.min(Math.round(previous*1.15),power(state,a)-1));
  chosen=path.map((id,i)=>{const actions=[a,BEATS[a]],value=i===4?target:Math.max(1,Math.floor(target*[.4,.55,.7,.8][i]));return build(id,actions,value,SLOTS[actions[0]]);});
 }
 const byId=new Map(chosen.map(e=>[e.id,e])),bossPower=chosen[4].power;
 return foes.map(e=>{
  if(byId.has(e.id))return byId.get(e.id);
  const tier=POS[e.id][0],value=Math.max(1,Math.min(bossPower-1,Math.round(chosen[tier-1].power*(.85+rng()*.3))));
  const slot=e.reward.slot,armor=slot==='armor'?Math.max(1,Math.floor(value*.35)):0;
  return build(e.id,e.actions,value,slot,armor,e.reward.effect);
 });
}
function generateCombatStage(state,rng=Math.random){
 if(state.stage===1){const foes=enemies(1,rng);if(findSafeRoute(state,foes)!==null)return foes;}
 const foes=progressiveStage(state,rng);
 if(findSafeRoute(state,foes)===null)throw Error('攻略可能なマップを生成できませんでした');
 return foes;
}

export function openChest(s,e){
 if(e.kind!=='chest'||s.phase!=='choose'||!reachable(s).includes(e.id))return false;
 s.position=e.id;s.moves=(s.moves||0)+1;s.cleared.push(e.id);s.money=(s.money||0)+Math.floor(e.money*(s.core?.effect==='money'?1.5:1));
 s.log.unshift('宝箱: '+e.reward.name+' / +'+e.money+' CR');
 s.reward={part:e.reward,boss:false};s.phase='reward';return true;
}
export function generatePlayableStage(state,rng=Math.random){
 state.edges=EDGES.map(e=>[...e]);
 const foes=generateCombatStage(state,rng);
 for(const e of foes)e.money=e.boss?25:8+POS[e.id][0]*2;
 if(state.stage<2)return foes;
 // Keep the already verified combat route intact. Optional chest replaces
 // one other node, preserving its connections and a meaningful tradeoff.
 const safe=findSafeRoute(state,foes),protectedIds=new Set(safe.map(x=>x.id));
 const options=foes.filter(e=>!e.boss&&!protectedIds.has(e.id)&&POS[e.id][0]>=2);
 if(options.length){
  const e=options[Math.floor(rng()*options.length)],tier=POS[e.id][0];
  const slot=SLOTS[Math.floor(rng()*SLOTS.length)],rank=(state.stage-1)*5+tier+1;
  const bonus=slot==='accessory'?0:Math.max(1,Math.floor(e.power*(slot==='armor'?.3:.72)));
  e.kind='chest';e.name='宝箱';e.money=18+tier*3;e.power=0;e.actions=[];e.gear={};
  e.reward={slot,bonus,name:SLOT_NAMES[SLOTS.indexOf(slot)]+' Mk-'+rank,assetId:slot+'-'+rank,effect:slot==='accessory'?(rng()<.5?'counter':'resist'):null};
 }
 // Forward shortcuts skip a tier, creating a genuine shorter route.
 const shortcuts=[[0,4],[1,6],[2,7],[3,8],[5,9],[6,10],[7,10]];
 const shortcut=shortcuts[Math.floor(rng()*shortcuts.length)];state.edges.push(shortcut);
 if(state.core?.effect==='scan'){const extra=shortcuts.find(([a,b])=>!state.edges.some(([x,y])=>x===a&&y===b));if(extra)state.edges.push(extra);}
 if(!findSafeRoute(state,foes))throw Error('宝箱配置後の攻略検証に失敗');
 return foes;
}

// Salvage credits are deliberately capped per part; numerical inflation cannot
// turn a single large weapon into unlimited purchasing power.
export function salvageValue(p){return !p?0:p.slot==='accessory'?8:Math.min(25,Math.floor(p.bonus/3));}
const starter=()=>initial().gear;
export function openShop(s){
 if(s.phase!=='clear')return false;
 const recovered=Object.values(s.gear).reduce((n,p)=>n+salvageValue(p),s.salvage||0);
 s.money=(s.money||0)+recovered;s.recovered=recovered;s.salvage=0;
 s.gear=starter();s.core=null;s.purchased=null;
 s.shop=[
  ...SLOTS.slice(0,3).map((slot,i)=>({id:i,price:45,part:{slot,bonus:16,name:SLOT_NAMES[i]+' 初期型+',assetId:slot+'-starter',effect:null},description:'次区画の初期武器'})),
  {id:3,price:65,part:{slot:'armor',bonus:5,name:'初期装甲',assetId:'armor-starter',effect:null},description:'次区画の全能力 +5'},
  {id:4,price:85,core:{name:'基礎強化コア',effect:'base',bonus:7},description:'次区画中、全能力 +7'},
  {id:5,price:70,core:{name:'探査コア',effect:'scan'},description:'次区画に追加の隠し短絡路を開示'},
  {id:6,price:60,core:{name:'資源回収コア',effect:'money'},description:'次区画の戦闘・宝箱の資金報酬 +50%'},
  {id:7,price:75,core:{name:'成長コア',effect:'growth'},description:'勝利ごとに全能力 +1（次区画のみ、最大5）'}
 ];
 s.phase='shop';s.log.unshift('装備回収・換金: +'+recovered+' CR');return true;
}
export function buyShop(s,id){
 if(s.phase!=='shop'||s.purchased!==null)return false;
 const item=s.shop?.find(x=>x.id===id);
 if(!item||s.money<item.price)return false;
 s.money-=item.price;s.purchased=id;item.sold=true;
 if(item.part){s.gear=starter();if(item.part.slot!=='armor')s.gear={};s.gear[item.part.slot]=item.part;}
 if(item.core)s.core={...item.core,bonus:item.core.bonus||0};
 s.log.unshift('次区画への選択: '+(item.part||item.core).name+' / -'+item.price+' CR');return true;
}
