/* ===== ART PATCH 2 : 기체 20종·적 3세트·아이템·무기/장신구 아이콘 (그림만 교체, 판정 불변) ===== */
const ART2_IMG={ship:{},enemy:{},icon:{},loot:{},chest:{},foe3:{},bg3:{},foe4:{},elite4:{},icon4:{},vfx4:{},scn4:{},vfx5:{},hf:{}};
for(const g in ART2)for(const k in ART2[g]){const im=new Image();im.onload=()=>{const cv=document.createElement('canvas');cv.width=im.naturalWidth;cv.height=im.naturalHeight;cv.getContext('2d').drawImage(im,0,0);ART2_IMG[g][k]=cv};im.src=ART2[g][k].src}
const FOE_SET=['purple','mech','bone','purple','mech','bone'],FOE_FACE={purple2:1,purple4:1,purple5:-1,purple6:-1,mech0:1,mech2:1,mech3:1,mech4:-1};
function fitDraw(cv,x,y,box){const s=box/Math.max(cv.width,cv.height),w=cv.width*s,h=cv.height*s;c.drawImage(cv,x-w/2,y-h/2,w,h)}
function drawFoeArt(e,p){let k=artFor(e);if(k){c.save();c.translate(e.x,e.y);c.rotate(Math.atan2(p.y-e.y,p.x-e.x)+ART_ROT[k]);blit(k);c.restore();return true}
  if(!R||e.legend||e.b)return false;const set=FOE_SET[R.stage]||'purple',first=set==='purple';let idx=e.m?7:first?e.skin-1:e.skin;if(idx<0||idx>7)return false;
  const key=set+idx,cv=ART2_IMG.enemy[key];if(!cv)return false;const face=FOE_FACE[key];c.save();c.translate(e.x,e.y);if(face)c.rotate(Math.atan2(p.y-e.y,p.x-e.x)+face*Math.PI/2);fitDraw(cv,0,0,e.r*2.9);c.restore();return true}
function shipArt(i){return ART2_IMG.ship[i]}
function iconArt(i){return ART2_IMG.icon[i]}
function icon2(i,ship){const a=(ship?ART2.ship:ART2.icon)[i];return a?`<img class="icon" alt="" src="${a.src}" style="object-fit:contain;background:#081123;border-radius:10px;padding:5px">`:''}
let evoReadyNow=false;
function lootArt(k){if(k===5)return ART2_IMG.chest[evoReadyNow?'evoClosed':'closed'];if(k===9)return ART2_IMG.icon[21];return ART2_IMG.loot[k]}
function drawLoot(k,x,y,sz){const cv=lootArt(k);if(cv)fitDraw(cv,x+sz/2,y+sz/2,sz);else c.drawImage(sprite('item',k),x,y,sz,sz)}
function chestPic(d,evo){const a=ART2.chest[evo?'evoOpen':'open'];if(!a)return;const im=document.createElement('img');im.src=a.src;im.alt='';im.style.cssText='display:block;margin:0 auto 6px;width:80px;height:auto';d.prepend(im)}
/* ===== END ART PATCH 2 ===== */
