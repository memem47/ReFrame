export const TYPES=['斬撃','射撃','迎撃'];
export const BEATS=[2,0,1];
export const SLOTS=['blade','gun','shield','armor','accessory'];
export const SLOT_NAMES=['ブレード','銃','シールド','アーマー','アクセサリ'];
export const POS=[[0,2],[1,1],[1,3],[2,0],[2,2],[2,4],[3,1],[3,3],[4,0],[4,2],[4,4]];
export const EDGES=[[0,1],[0,2],[1,3],[1,4],[2,4],[2,5],[3,4],[4,5],[3,6],[4,6],[4,7],[5,7],[6,7],[6,8],[6,9],[7,9],[7,10],[8,9],[9,10]];
export function multiplier(a,b){return a===b?1:BEATS[a]===b?1.5:0.67;}
export function power(s,a){return s.base[a]+(s.gear[SLOTS[a]]?.bonus||0)+(s.gear.armor?.bonus||0);}
export function resolve(s,e,a){const raw=power(s,a),factor=multiplier(a,e.type)+(s.gear.accessory?.effect==='counter'&&BEATS[a]===e.type?0.2:0),effective=Math.floor(raw*factor);return {raw,factor,effective,win:effective>e.power};}
export function initial(){return {base:[10,10,10],gear:{},wins:0,position:0,cleared:[0],phase:'choose',selected:null,reward:null,log:[]};}
export function enemies(rng=Math.random){return Array.from({length:10},(_,i)=>{const id=i+1,type=Math.floor(rng()*3),tier=POS[id][0],value=Math.round([0,9,15,23,32][tier]+rng()*3),slot=SLOTS[Math.floor(rng()*5)],bonus=Math.max(1,Math.round(value*(slot==='armor'?0.13:0.25)));return {id,type,power:value,name:'敵 '+id,growth:4+tier, reward:{slot,bonus,name:SLOT_NAMES[SLOTS.indexOf(slot)]+' Mk-'+tier,assetId:slot+'-'+tier,effect:slot==='accessory'?(rng()<0.5?'counter':'growth'):null}};});}
export function neighbors(id){return EDGES.filter(e=>e.includes(id)).map(e=>e[0]===id?e[1]:e[0]);}
export function reachable(s){const visited=new Set([s.position]),queue=[s.position],out=new Set();while(queue.length){for(const n of neighbors(queue.shift())){if(s.cleared.includes(n)){if(!visited.has(n)){visited.add(n);queue.push(n);}}else out.add(n);}}return [...out];}
export function fight(s,e,a){if(s.phase!=='choose'||!reachable(s).includes(e.id)||!Number.isInteger(a)||a<0||a>2)return null;const r=resolve(s,e,a);s.log.unshift(TYPES[a]+' '+r.raw+' × '+r.factor.toFixed(2)+' = '+r.effective+' vs '+e.name+' '+e.power+' → '+(r.win?'勝利':'敗北'));if(!r.win){s.phase='over';return r;}s.position=e.id;s.cleared.push(e.id);s.wins++;s.reward={part:e.reward,points:e.growth+(s.gear.accessory?.effect==='growth'?2:0)};s.phase='growth';return r;}
export function grow(s,a){if(s.phase!=='growth'||!Number.isInteger(a)||a<0||a>2)return false;s.base[a]+=s.reward.points;s.log.unshift(TYPES[a]+' +'+s.reward.points);s.phase='reward';return true;}
export function advance(s,equip){if(s.phase!=='reward')return false;const p=s.reward.part;if(equip){s.gear[p.slot]=p;s.log.unshift('換装: '+p.name);}s.reward=null;s.selected=null;s.phase=s.wins===10?'clear':'choose';return true;}
