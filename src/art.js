export function characterImage(role,type=0,boss=false){
 const img=document.createElement('img');
 img.src=role==='player'?'assets/characters/player.svg':boss?'assets/characters/boss.svg':'assets/characters/enemy-'+type+'.svg';
 img.alt=role==='player'?'主人公（仮画像）':boss?'ボス（仮画像）':'敵（仮画像）';
 img.draggable=false;return img;
}
