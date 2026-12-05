import test from 'node:test';
import assert from 'node:assert/strict';
import {initial,resolve,fight,advance,enemies,BEATS} from '../src/battle.mjs';
test('三すくみと同値敗北',()=>{for(let i=0;i<3;i++){assert.equal(resolve(initial(),{type:BEATS[i],power:14},i).win,true);assert.equal(resolve(initial(),{type:i,power:10},i).win,false);}});
test('勝利加算・換装・二重報酬防止',()=>{const s=initial(),e=enemies(1,()=>0.1)[0];assert.equal(fight(s,e,e.type).win,true);assert.equal(s.base,10+e.power);assert.equal(fight(s,e,e.type),null);assert.equal(advance(s,true),true);assert.deepEqual(s[e.reward.slot],e.reward);assert.equal(advance(s,true),false);});
test('敗北時に成長しない',()=>{const s=initial();fight(s,{name:'boss',power:100,type:0},0);assert.equal(s.phase,'over');assert.equal(s.base,10);});
