import {POS,EDGES} from './battle.js';
export const COLS=33,ROWS=9;
export const roomCell=id=>[3+POS[id][0]*5,POS[id][1]*2];
const key=(x,y)=>x+','+y;
export function mazePaths(){
 return EDGES.map(([a,b])=>{
  const [x,y]=roomCell(a),[u,v]=roomCell(b);
  // Each source row has a dedicated turning column in the gap.
  const lane=x+1+(POS[a][1]%4);
  const cells=[[x,y]];
  let cx=x,cy=y;
  while(cx<lane)cells.push([++cx,cy]);
  while(cy!==v){cy+=Math.sign(v-cy);cells.push([cx,cy]);}
  while(cx<u)cells.push([++cx,cy]);
  return {a,b,cells};
 });
}
export function mazeTiles(paths=mazePaths()){
 const tiles=new Map();
 for(const p of paths)for(let i=0;i<p.cells.length;i++){
  const [x,y]=p.cells[i],k=key(x,y);
  if(!tiles.has(k))tiles.set(k,{x,y,sides:new Set(),routes:[]});
  const t=tiles.get(k),sides=[];
  for(const q of [p.cells[i-1],p.cells[i+1]])if(q){
   const [u,v]=q;const side=u>x?'E':u<x?'W':v>y?'S':'N';t.sides.add(side);sides.push(side);
  }
  t.routes.push({a:p.a,b:p.b,sides});
 }
 return [...tiles.values()];
}
export function tileShape(sides){
 const s=[...sides].sort().join('');
 return ({ENSW:'cross',ENS:'tee-east',NSW:'tee-west',ESW:'tee-south',ENW:'tee-north',NS:'vertical',EW:'horizontal',EN:'elbow-ne',NW:'elbow-nw',ES:'elbow-se',SW:'elbow-sw'})[s]||'end';
}
