import {initial,enemies,fight,advance} from './battle.mjs';
import {render} from './renderer.js';
let s,foes;
function draw(){render(s,foes,handlers);}
function reset(){s=initial();foes=enemies(s.stage);draw();}
const handlers={select(id){if(s.phase!=='choose')return;s.selected=id;draw();},attack(a){const e=foes.find(x=>x.id===s.selected);if(!e)return;fight(s,e,a);draw();},next(equip){if(advance(s,equip)){foes=enemies(s.stage);draw();}}};
document.getElementById('restart').onclick=reset;reset();
