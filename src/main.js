import {initial,generatePlayableStage,fight,advance,reachable,nextStage,TYPES,power} from './battle.js';
import {render} from './renderer.js';
import {playBattle} from './animation.js';
let s,foes,scene=null;
function draw(){render(s,foes,handlers);}
function reset(){scene?.cancel();scene=null;s=initial();foes=generatePlayableStage(s);draw();}
const handlers={
 select(id){if(scene||s.phase!=='choose'||!reachable(s).includes(id))return;s.selected=s.selected===id?null:id;draw();},
 cancel(){if(!scene&&s.phase==='choose'){s.selected=null;draw();}},
 attack(a){if(scene||s.phase!=='choose')return;const e=foes.find(x=>x.id===s.selected);if(!e)return;
  const result=fight(s,e,a);if(!result)return;
  // Resolve exactly once; defer the presentation of the new state until the scene ends.
  const owner=s;scene=playBattle({enemy:e,attack:a,result,onDone(){if(s!==owner)return;scene=null;draw();}});
 },
 next(equip){if(!scene&&advance(s,equip))draw();},
 proceed(){if(!scene&&nextStage(s)){foes=generatePlayableStage(s);draw();}}
};
document.getElementById('restart').onclick=reset;reset();
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(scene)scene.skip();else handlers.cancel();}});
