import test from 'node:test';import assert from 'node:assert/strict';import {initial,enemies,resolve,fight,advance,reachable,nextStage,power,BEATS,BOSS,findSafeRoute,generatePlayableStage,openChest} from '../src/battle.js';
test('初期装備のみ',()=>{const s=initial();assert.deepEqual([0,1,2].map(a=>power(s,a)),[10,0,0]);assert.equal('base' in s,false);});
test('勝利で能力吸収なし・装備交換のみ',()=>{const s=initial(),e=enemies(1,()=>0)[0];assert.equal(fight(s,e,1),null);assert.ok(fight(s,e,0).win);assert.deepEqual([0,1,2].map(a=>power(s,a)),[10,0,0]);assert.ok(advance(s,true));assert.deepEqual([0,1,2].map(a=>power(s,a)),[10,0,12]);});
test('初期装備からボスまで攻略可能・引継ぎ',()=>{const s=initial(),es=enemies(1,()=>0.5);for(const [id,a] of [[1,0],[3,2],[6,1],[8,0],[10,2]]){assert.ok(reachable(s).includes(id));assert.ok(fight(s,es[id-1],a).win);assert.ok(advance(s,true));}assert.equal(s.phase,'clear');const gear=s.gear;assert.ok(nextStage(s));assert.notEqual(s.gear,gear);assert.equal(s.gear.blade.bonus,10);assert.deepEqual(reachable(s),[1,2]);});
test('敵能力は装備由来・報酬は実装備',()=>{for(let stage=1;stage<=5;stage++){const es=enemies(stage,()=>0.1);for(const e of es){for(const a of e.actions)assert.equal(power(e,a),e.power);assert.equal(e.gear[e.reward.slot],e.reward);}assert.ok(es[9].power>Math.max(...es.slice(0,9).map(e=>e.power)));}});
test('アーマーと換装は加算蓄積しない',()=>{const s=initial();s.gear.armor={bonus:3};assert.deepEqual([0,1,2].map(a=>power(s,a)),[13,3,3]);s.gear.blade={bonus:5};assert.equal(power(s,0),8);});

test('ログのボス戦は確実勝利ではない',()=>{const s=initial();s.position=8;s.gear={blade:{bonus:72},gun:{bonus:48},shield:{bonus:102},accessory:{effect:'counter'}};assert.equal(findSafeRoute(s,[{id:10,type:0,actions:[0,1],power:144,reward:{slot:'blade',bonus:144}}]),null);});
test('生成マップの全攻撃候補に勝てる経路を実際に進行',()=>{
 let seed=42;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let run=0;run<10;run++){
  const s=initial();
  for(let stage=1;stage<=8;stage++){
   const foes=generatePlayableStage(s,rng),route=findSafeRoute(s,foes);assert.ok(route);
   for(const step of route){const e=foes.find(x=>x.id===step.id);if(e.kind==='chest'){assert.ok(openChest(s,e));}else{assert.ok(e.actions.every(type=>resolve(s,{...e,type},step.attack).win));assert.ok(fight(s,e,step.attack,rng).win);}assert.ok(advance(s,step.equip));}
   assert.equal(s.phase,'clear');assert.ok(nextStage(s));
  }
 }
});

test('演出用の実際の敵攻撃を返す',()=>{const s=initial();const e={...enemies(1,()=>0)[0],actions:[0,2]};const r=fight(s,e,0,()=>.99);assert.equal(r.actual,2);assert.equal(r.win,true);assert.equal(s.phase,'reward');assert.equal(fight(s,e,0),null);});

test('進行型生成でボスが強くなり装備整合性も維持',()=>{for(let seed=1;seed<=20;seed++){let x=seed;const rng=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};const s=initial();for(let stage=1;stage<=10;stage++){const foes=generatePlayableStage(s,rng),boss=foes.find(e=>e.boss);assert.ok(boss.power>0);assert.ok(foes.every(e=>e.boss||e.power<boss.power));for(const e of foes){if(e.kind!=='chest')assert.equal(e.reward,e.gear[e.reward.slot]);for(const a of e.actions)assert.equal(power(e,a),e.power);}const route=findSafeRoute(s,foes);assert.ok(route);for(const step of route){assert.ok(fight(s,foes.find(e=>e.id===step.id),step.attack,rng).win);advance(s,step.equip);}assert.ok(nextStage(s));}}});
