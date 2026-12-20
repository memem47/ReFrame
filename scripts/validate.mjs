import {initial,generatePlayableStage,findSafeRoute,resolve,fight,advance,nextStage,reachable,openChest,openShop,buyShop,power} from '../src/battle.js';
const runs=Number(process.argv[2]||100),stages=Number(process.argv[3]||10);
if(!Number.isInteger(runs)||!Number.isInteger(stages)||runs<1||stages<1||stages>30)throw Error('Usage: npm run validate -- <runs> <stages (1-30)>');
function rngFor(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
const rows=Array.from({length:stages},(_,i)=>({stage:i+1,generated:0,safe:0,cleared:0,randomAttempts:0,randomClears:0,chests:0,moneyTotal:0,attacks:[0,0,0],equipped:{blade:0,gun:0,shield:0,armor:0,accessory:0},bossTotal:0,enemyTotal:0,playerTotal:0,rewards:{blade:0,gun:0,shield:0,armor:0,accessory:0}}));
for(let run=0;run<runs;run++){
 const rng=rngFor(run+1),s=initial();
 for(const row of rows){
  const foes=generatePlayableStage(s,rng);row.generated++;const boss=foes.find(e=>e.boss);if(boss.power<=0||foes.some(e=>!e.boss&&e.power>=boss.power))throw Error('Boss progression failed');row.bossTotal+=boss.power;row.enemyTotal+=foes.reduce((n,e)=>n+e.power,0)/foes.length;for(const e of foes)row.rewards[e.reward.slot]++;
  const route=findSafeRoute(s,foes);if(!route)throw Error('No safe route at seed '+(run+1)+' stage '+s.stage);row.safe++;
  const randomState=structuredClone(s),random=rngFor(run*1000+s.stage);row.randomAttempts++;
  while(randomState.phase==='choose'){
   const ids=reachable(randomState),e=foes.find(x=>x.id===ids[Math.floor(random()*ids.length)]);
   if(e?.kind==='chest'){openChest(randomState,e);advance(randomState,random()<.5);continue;}
   const options=[0,1,2].filter(a=>power(randomState,a)>0);
   if(!e||!options.length)break;
   fight(randomState,e,options[Math.floor(random()*options.length)],random);
   if(randomState.phase==='reward')advance(randomState,random()<.5);
  }
  if(randomState.phase==='clear')row.randomClears++;
  for(const step of route){const e=foes.find(x=>x.id===step.id);if(e.kind==='chest'){row.chests++;if(!openChest(s,e))throw Error('Chest failed');}else{row.attacks[step.attack]++;if(!e.actions.every(type=>resolve(s,{...e,type},step.attack).win)||!fight(s,e,step.attack,rng)?.win)throw Error('Unsafe route');}if(!advance(s,step.equip))throw Error('Replay failed');if(step.equip)row.equipped[e.reward.slot]++;}
  if(s.phase!=='clear')throw Error('Not cleared');row.cleared++;row.moneyTotal+=s.money;row.playerTotal+=Math.max(...[0,1,2].map(a=>(s.gear[['blade','gun','shield'][a]]?.bonus||0)+(s.gear.armor?.bonus||0)));openShop(s);const item=s.shop[(run+s.stage)%s.shop.length];buyShop(s,item.id);nextStage(s);
 }
}
console.table(rows.map(r=>({stage:r.stage,safe:r.safe,cleared:r.cleared,avgBoss:Math.round(r.bossTotal/r.generated),avgEnemy:Math.round(r.enemyTotal/r.generated),avgPlayer:Math.round(r.playerTotal/r.generated),randomRate:(100*r.randomClears/r.randomAttempts).toFixed(1)+'%'})));
console.log(JSON.stringify({runs,stages,verified:rows.reduce((n,r)=>n+r.safe,0),rows},null,2));
