import {initial,generatePlayableStage,fight,advance,reachable,nextStage,openChest,openShop,buyShop} from './battle.js';
import {render} from './renderer.js';
import {playBattle} from './animation.js';
import {capture,restore} from './checkpoint.js';
import {showGameOver,showEnded,closeEndScreen} from './end-screen.js';
let s,foes,scene=null,stageStart=null,beforeBattle=null;
function draw(){
 closeEndScreen();
 render(s,foes,handlers);
 if(s.phase==='over')showGameOver(s,handlers,Boolean(stageStart),Boolean(beforeBattle));
}
function enterStage(){foes=generatePlayableStage(s);stageStart=capture(s,foes);beforeBattle=null;draw();}
function reset(){scene?.cancel();scene=null;closeEndScreen();s=initial();enterStage();}
function rewind(checkpoint){if(scene||s.phase!=='over'||!checkpoint)return;const restored=restore(checkpoint);s=restored.state;foes=restored.foes;beforeBattle=null;draw();}
const handlers={
 select(id){if(scene||s.phase!=='choose'||!reachable(s).includes(id))return;s.selected=s.selected===id?null:id;draw();},
 cancel(){if(!scene&&s.phase==='choose'){s.selected=null;draw();}},
 attack(a){if(scene||s.phase!=='choose')return;const e=foes.find(x=>x.id===s.selected);if(!e)return;
  const snapshot=capture(s,foes);const result=fight(s,e,a);if(!result)return;
  beforeBattle=snapshot;
  const owner=s;scene=playBattle({enemy:e,playerGear:snapshot.state.gear,attack:a,result,onDone(){if(s!==owner)return;scene=null;draw();}});
 },
 chest(){if(scene||s.phase!=='choose')return;const e=foes.find(x=>x.id===s.selected);if(e&&openChest(s,e))draw();},
 shop(){if(!scene&&openShop(s))draw();},
 buy(id){if(!scene&&buyShop(s,id))draw();},
 next(equip){if(!scene&&advance(s,equip))draw();},
 proceed(){if(!scene&&s.phase==='shop'&&nextStage(s))enterStage();},
 restartRun:reset,
 restartMap(){rewind(stageStart);},
 retryBattle(){rewind(beforeBattle);},
 end(){if(scene||s.phase!=='over')return;stageStart=null;beforeBattle=null;s.phase='ended';closeEndScreen();showEnded(reset);}
};
document.getElementById('restart').onclick=reset;reset();
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(scene)scene.skip();else handlers.cancel();}});
