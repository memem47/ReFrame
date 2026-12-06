// Layered placeholder art. All layers use the same 200x190 coordinate system.
export const PART_ORDER=['armor','gun','shield','blade','accessory'];
export function visibleParts(gear={}){return PART_ORDER.filter(slot=>Boolean(gear[slot]));}
const shape=(d,fill,stroke='#a5b9ca',w=2)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
export function characterSVG({role='player',gear={},type=0,boss=false,active=null}={}){
 const player=role==='player',accent=player?'#9be6ff':boss?'#ffbd79':(['#ffaaa3','#9de9bd','#a9d3ff'][type]||'#ffaaa3'),body=player?'#263d50':'#413039';
 const layers=[];
 const add=(slot,content)=>layers.push('<g data-part="'+slot+'"'+(active===slot?' class="active-part"':'')+'>'+content+'</g>');
 let base=shape('M74 112 L65 174 85 174 100 130 115 174 135 174 126 112Z',body,accent,3)
 +shape('M72 65 L49 76 38 120 56 128 74 96 M128 65 L151 76 162 120 144 128 126 96Z',body,accent,3)
 +shape(player?'M73 62 L127 62 135 92 120 123 80 123 65 92Z':'M67 62 L133 62 143 91 124 126 76 126 57 91Z',body,accent,3)
 +shape(player?'M76 17 L124 17 136 41 123 63 77 63 64 41Z':'M67 18 L133 18 143 42 126 63 74 63 57 42Z',body,accent,3)
 +shape(player?'M72 38 H128 L124 48 H76Z':'M65 36 L135 36 124 48 100 43 76 48Z',accent,accent)
 +'<circle cx="100" cy="87" r="8" fill="'+accent+'"/>';
 if(boss)base+=shape('M71 22 L49 2 58 43Z M129 22 L151 2 142 43Z','#70483c',accent,3);
 add('body',base);
 if(gear.armor)add('armor',shape('M73 67 L127 67 137 90 119 117 81 117 63 90Z','#778998',accent,3)+shape('M70 63 L47 69 42 88 63 91 79 74Z M130 63 L153 69 158 88 137 91 121 74Z','#a0afba',accent,2)+shape('M87 77 H113 L117 92 100 108 83 92Z','#344c61',accent));
 if(gear.gun)add('gun',shape('M17 79 H58 V94 H34 L29 108 H19 L24 94 H8 V84Z','#667d8c','#9de9bd',3)+shape('M6 83 H19 V90 H6Z','#9de9bd','#9de9bd'));
 if(gear.shield)add('shield',shape('M142 91 L169 78 188 94 183 130 160 148 139 126Z','#375b79','#a9d3ff',3)+shape('M160 94 L174 91 175 119 160 132 150 119Z','#9fc6ea','#d3e9ff'));
 if(gear.blade)add('blade',shape('M131 116 L142 125 180 171 173 181 125 132Z','#d8f4ff','#ffaaa3',2)+shape('M120 122 L139 139 144 133 125 116Z','#9a6a53','#ffaaa3',3));
 if(gear.accessory)add('accessory',gear.accessory.effect==='resist'?shape('M88 20 L100 10 112 20 109 31 91 31Z','#d7b4ff','#f4dcff'):shape('M100 17 V5 M90 12 L100 5 110 12','#d7b4ff','#d7b4ff',3)+'<circle cx="100" cy="5" r="4" fill="#f4dcff"/>');
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 190">'+layers.join('')+'</svg>';
}
export function characterImage(role,type=0,boss=false,gear={},active=null){
 const img=document.createElement('img');
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(characterSVG({role,type,boss,gear,active}));
 img.alt=(role==='player'?'主人公':boss?'ボス':'敵')+'：'+(visibleParts(gear).join(' / ')||'素体');
 img.draggable=false;return img;
}
