import {initial,generatePlayableStage,fight,advance,reachable,nextStage} from './battle.js';
import {render} from './renderer.js';
let s,foes;
function draw(){render(s,foes,handlers);}
function reset(){s=initial();foes=generatePlayableStage(s);draw();}
const handlers={select(id){if(s.phase!=='choose'||!reachable(s).includes(id))return;s.selected=s.selected===id?null:id;draw();},cancel(){if(s.phase==='choose'){s.selected=null;draw();}},attack(a){const e=foes.find(x=>x.id===s.selected);if(e){fight(s,e,a);draw();}},next(equip){if(advance(s,equip))draw();},proceed(){if(nextStage(s)){foes=generatePlayableStage(s);draw();}}};
document.getElementById('restart').onclick=reset;reset();

document.addEventListener('keydown',e=>{if(e.key==='Escape'&&s.phase==='choose'&&s.selected!==null)handlers.cancel();});
