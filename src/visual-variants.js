// Stable visual identity: no random choices at render time.
export function variant(part){
 if(!part)return 0;
 const rank=Number(String(part.assetId||'').match(/-(\d+)$/)?.[1]||1);
 return Math.max(0,rank-1)%4;
}
export function visualGear(gear={}){
 return Object.fromEntries(Object.entries(gear).filter(([,p])=>p).map(([slot,p])=>[slot,variant(p)]));
}
export const COLORS=[0,55,125,205];
export function enemyPalette(e){
 return e.boss?((e.id||0)+(e.reward?.bonus||0))%2:((e.id||0)+(e.type||0))%3;
}
