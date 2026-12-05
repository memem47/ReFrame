import {initial,enemies,fight,grow,advance,reachable} from './battle.js';
import {render} from './renderer.js';
let s,foes;
function draw(){render(s,foes,handlers);}
function reset(){s=initial();foes=enemies();draw();}
const handlers={select(id){if(s.phase!=='choose'||!reachable(s).includes(id))return;s.selected=id;draw();},attack(a){const e=foes.find(x=>x.id===s.selected);if(e){fight(s,e,a);draw();}},grow(a){if(grow(s,a))draw();},next(equip){if(advance(s,equip))draw();}};
document.getElementById('restart').onclick=reset;reset();
