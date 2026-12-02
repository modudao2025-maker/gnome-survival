/* ===== TOUCH PATCH : 모바일 가상 조이스틱 (키보드 조작은 그대로) ===== */
const joy={on:false,id:-1,ox:0,oy:0,x:0,y:0,m:0},cvEl=$('space');cvEl.style.touchAction='none';
let cvRect=null;addEventListener('resize',()=>cvRect=null);function cpos(e,fresh){if(fresh||!cvRect)cvRect=cvEl.getBoundingClientRect();const b=cvRect;return [(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height]}
cvEl.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||mode!=='play'||document.body.classList.contains('mobile'))return;e.preventDefault();try{cvEl.setPointerCapture(e.pointerId)}catch{}const [x,y]=cpos(e,true);Object.assign(joy,{on:true,dom:false,id:e.pointerId,ox:x,oy:y,x:0,y:0,m:0})});
cvEl.addEventListener('pointermove',e=>{if(!joy.on||e.pointerId!==joy.id)return;e.preventDefault();const [x,y]=cpos(e);let dx=x-joy.ox,dy=y-joy.oy,m=Math.hypot(dx,dy);if(m>60){joy.ox=x-dx/m*60;joy.oy=y-dy/m*60}joy.x=dx;joy.y=dy;joy.m=m});
const joyEnd=e=>{if(e.pointerId===joy.id){joy.on=false;joy.m=0;joy.x=joy.y=0}};cvEl.addEventListener('pointerup',joyEnd);cvEl.addEventListener('pointercancel',joyEnd);
function drawJoy(){if(!joy.on||mode!=='play'||joy.dom)return;c.save();c.globalAlpha=.28;dot(joy.ox,joy.oy,60,'#9fe9ff');c.globalAlpha=.75;const k=joy.m?Math.min(60,joy.m)/joy.m:0;dot(joy.ox+joy.x*k,joy.oy+joy.y*k,22,'#e8fbff');c.restore()}
/* ===== END TOUCH PATCH ===== */
