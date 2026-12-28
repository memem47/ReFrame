import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../src/animation.js',import.meta.url),'utf8').replace(/^import .*;\n/gm,'').replace(/^export /gm,'');
const factory=new Function('env','args',"const document=env.doc,setTimeout=env.set,clearTimeout=env.clear,matchMedia=env.match,TYPES=['斬撃','射撃','迎撃'],SLOTS=['blade','gun','shield'],characterImage=()=>env.make('img'),enemyModel=()=> 'turret',enemyPalette=()=>0;\n"+source+"\nreturn playBattle(args);");
function fixture(playBattle,reduced=false){
 const elements=[],timers=new Map();let clock=0,seq=0,done=0;
 const make=tag=>{const e={tag,className:'',textContent:'',dataset:{},children:[],attrs:{},listeners:{},removed:false,append(...nodes){this.children.push(...nodes);},setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,f){this.listeners[k]=f;},focus(){},remove(){this.removed=true;}};e.classList={add(...names){e.className+=' '+names.join(' ');}};elements.push(e);return e;};
 const doc={createElement:make,body:make('body')};
 const set=(f,ms)=>{const id=++seq;timers.set(id,{f,at:clock+ms});return id;};const clear=id=>timers.delete(id);
 function tick(ms){const end=clock+ms;while(true){const next=[...timers].filter(([,t])=>t.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;timers.delete(next[0]);clock=next[1].at;next[1].f();}clock=end;}
 const env={doc,set,clear,match:()=>({matches:reduced}),make,done:()=>done,tick,timers,elements};
 env.start=(win=true)=>playBattle(env,{enemy:{type:1,power:17,gear:{gun:{}}},playerGear:{blade:{},shield:{}},attack:2,result:{actual:1,win,effective:18},onDone(){done++;}});
 env.find=cls=>elements.find(e=>e.className.split(' ').includes(cls));
 return env;
}
test('automatic progression and result timing',()=>{const f=fixture(factory),s=f.start();assert.equal(f.find('scene-result').textContent,'戦闘中…');assert.ok(f.find('scene-effect'));assert.equal(f.find('ally').dataset.action,'shield');assert.equal(f.find('foe').dataset.action,'gun');f.tick(999);assert.ok(!f.find('static-battle').className.includes('resolved'));f.tick(1);assert.ok(f.find('scene-result').textContent.startsWith('勝利'));f.tick(849);assert.equal(f.done(),0);f.tick(1);assert.equal(f.done(),1);s.skip();assert.equal(f.done(),1);});
test('click and skip show defeat and leave no timer',()=>{const f=fixture(factory),s=f.start(false);f.find('battle-overlay').listeners.click();assert.ok(f.find('scene-result').textContent.startsWith('敗北'));s.skip();f.tick(3000);assert.equal(f.done(),1);assert.equal(f.timers.size,0);});
test('cancel never advances in either phase',()=>{for(const delay of [0,1000]){const f=fixture(factory),s=f.start();f.tick(delay);s.cancel();f.tick(3000);assert.equal(f.done(),0);assert.equal(f.timers.size,0);}});
test('reduced motion still advances',()=>{const f=fixture(factory,true);f.start();f.tick(50);assert.ok(f.find('static-battle').className.includes('resolved'));f.tick(850);assert.equal(f.done(),1);});
