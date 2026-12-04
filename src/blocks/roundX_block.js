
/* ===== ROUND X : 리프트 항로 — 앞으로 나아가는 전장 =====
   · 출격마다 리프트 쪽으로 이어지는 비콘 6개(항로). 비콘에 닿으면 점화 → 보상 + 구역이 바뀜 + 최종 보스 약화
   · 화면 가장자리 화살표 · 아래쪽 항로 진행 막대 · 🗺 지도(M)
   · 항로 주변 구조물(난파선·수정 암초·보급 포드) — 포드는 닿으면 소량 보상
   · 적 대열: 횡단 편대 / 장벽 전선 / 양측 협공 (항로 방향 기준)
   그림은 WA(월드 아트 시트)에서 가져오고, 아직 못 불러왔으면 간단한 도형으로 대신 그림 */
const WA={img:null,cv:{},ok:false,
  boxes:{beaconOff:[60,17,224,317],beaconOn:[400,17,224,317],cargo:[751,17,210,317],gate:[17,352,304,315],sat:[367,352,289,315],dock:[688,352,336,315],wreck:[28,724,288,270],crystal:[368,724,272,270],pod:[740,724,228,270]},
  urls:['./assets/world/world1.webp','https://d2ol7oe51mr4n9.cloudfront.net/user_3CLYOy400jnjvuWilYtJEJivOfO/67fee558-baaa-4a8b-8b35-3230f06c951e.webp'],
  load(){if(this.img)return;const im=new Image();this.img=im;let k=0;im.crossOrigin='anonymous';im.onload=()=>{try{for(const n in this.boxes){const [x,y,w,h]=this.boxes[n],cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(im,x,y,w,h,0,0,w,h);this.cv[n]=cv}this.ok=true}catch(e){console.error(e)}};
    im.onerror=()=>{k++;if(k<this.urls.length)im.src=this.urls[k]};im.src=this.urls[0]},
  get(n){return this.ok?this.cv[n]||null:null}};
setTimeout(()=>WA.load(),1200);
const waDraw=(n,x,y,size,rot=0,al=1)=>{const im=WA.get(n);if(!im)return false;c.save();c.translate(x,y);if(rot)c.rotate(rot);c.globalAlpha*=al;const sc=size/Math.max(im.width,im.height);c.drawImage(im,-im.width*sc/2,-im.height*sc/2,im.width*sc,im.height*sc);c.restore();return true};

const RT_N=6,RT_GAP=1300,RT_R=95;
const RT_ZONES=[['외곽 잔해대','Outer debris'],['이온 안개 지대','Ion haze'],['수정 암초','Crystal reef'],['침묵의 묘역','Silent graveyard'],['균열 전선','Fracture front'],['리프트 문턱','Rift threshold'],['리프트 핵','Rift core']];
const RT_TINT=['#3aa0ff','#8a6bff','#3fe6c8','#8c93a8','#ff5fa8','#b07aff','#ffd24a'];
const RT_TYPES=['supply','armory','vault','supply','armory','core'];
const RT_ICON={supply:'✚',armory:'⚙',vault:'₿',core:'◆'};
const rtRnd=(a,b)=>a+Math.random()*(b-a);
function routeMake(r){const p=r.p,ang=rand(T);let x=p.x,y=p.y,a=ang;const pts=[],props=[];
  for(let i=0;i<RT_N;i++){a=ang+rtRnd(-.38,.38);const x0=x,y0=y;x+=Math.cos(a)*RT_GAP;y+=Math.sin(a)*RT_GAP;pts.push({x:Math.round(x),y:Math.round(y),type:RT_TYPES[i],lit:false});
    /* 구간 구조물: 구역 성격에 맞는 것 위주 */
    const kinds=[['wreck','wreck','pod'],['sat','wreck','pod'],['crystal','crystal','pod'],['wreck','wreck','sat'],['crystal','wreck','pod'],['dock','crystal','pod']][i];
    for(let k=0;k<5;k++){const u=rtRnd(.12,.9),off=rtRnd(180,560)*(Math.random()<.5?-1:1),nx=-Math.sin(a),ny=Math.cos(a);props.push({x:Math.round(x0+(x-x0)*u+nx*off),y:Math.round(y0+(y-y0)*u+ny*off),k:kinds[k%3],s:kinds[k%3]==='pod'?48:Math.round(rtRnd(70,120)),rot:+rtRnd(0,6.28).toFixed(2),z:i})}}
  r.route={ang,pts,props,i:0,x0:p.x,y0:p.y}}
const rtZoneName=i=>i<RT_ZONES.length?RT_ZONES[i]:[`심층 ${i-RT_ZONES.length+1}구역`,`Deep sector ${i-RT_ZONES.length+1}`];
const rtTint=i=>RT_TINT[i%RT_TINT.length];
const rtActive=r=>!!r&&!!r.route&&!drill&&!r.hid&&!r.met&&!r.ended;
const rtNext=r=>r.route.pts[r.route.i]||null;
function rtZone(r){return r&&r.route?r.route.i:0}
function rtLight(r,b,i){b.lit=true;r.route.i=i+1;const p=r.p,zn=rtZoneName(i+1);let rew='';b.q=null;r.rtQ=null;rtExtend(r);
  if(b.type==='supply'){const h=Math.round(p.max*.35);p.hp=Math.min(p.max,p.hp+h);drop(b.x+46,b.y-10,5);rew=L(`수리 +${h} · 보물상자 1개`,`Repair +${h} · 1 vault`)}
  else if(b.type==='armory'){rew=L('무기고 개방 · 장비 1개 무료 선택','Armory open · pick 1 gear free');setTimeout(()=>{try{if(R===r&&mode==='play'&&!r.ended)upgrade()}catch(e){console.error(e)}},900)}
  else if(b.type==='vault'){const g=Math.round(120+r.t*.25);r.earned=(r.earned||0)+g;for(let k=0;k<10;k++)drop(b.x+rtRnd(-60,60),b.y+rtRnd(-60,60),Math.random()<.5?1:0);rew=L(`골드 +${g} ₿ · 경험치 파편`,`Gold +${g} ₿ · XP shards`)}
  else if(b.deep){drop(b.x+46,b.y-10,5);const h=Math.round(p.max*.5);p.hp=Math.min(p.max,p.hp+h);const g=Math.round(150+r.t*.3);r.earned=(r.earned||0)+g;rew=L(`보물상자 1개 · 수리 +${h} · 골드 +${g} ₿`,`1 vault · repair +${h} · +${g} ₿`)}
  else{drop(b.x-46,b.y-10,5);drop(b.x+46,b.y-10,5);p.hp=p.max;rew=L('보물상자 2개 · 완전 수리','2 vaults · full repair')}
  r.routeCut=Math.min(.24,(r.routeCut||0)+.04);
  try{qBanner(L(`◆ 비콘 ${i+1} 점화`,`◆ Beacon ${i+1} lit`),rew+L(` · 최종 보스 체력 -${Math.round(r.routeCut*100)}%`,` · final boss HP -${Math.round(r.routeCut*100)}%`),'#7dffe6',4);efxAdd({t:'nova',x:b.x,y:b.y,r:240,life:1.1,col:'#7dffe6'});play('Evolution_Success',.45,.2)}catch{}
  r.zoneBan={t:r.t+4.2,name:zn,n:i+2};r.fmNext=Math.max(r.fmNext||0,r.t+14)}
function routeTick(dt){const r=R;if(!r||drill)return;if(!r.route){routeMake(r);return}
  if(r.zoneBan&&r.t>=r.zoneBan.t&&mode==='play'){const z=r.zoneBan;r.zoneBan=null;try{qBanner(L(`제 ${z.n} 구역 · ${z.name[0]}`,`Sector ${z.n} · ${z.name[1]}`),L('다음 비콘으로 전진하세요 · 도착하면 점화 임무가 주어집니다','Push on to the next beacon · a lighting task waits there'),rtTint(z.n-1),3.4)}catch{}}
  if(!rtActive(r))return;const p=r.p,b=rtNext(r);
  /* 최종 보스 약화 적용 (보스 등장 후 1번) */
  if(r.boss&&r.routeCut&&!r.routeCutDone){const e=r.foes.find(f=>f.b&&f.hp>0);if(e){r.routeCutDone=true;e.hp*=1-r.routeCut;e.max*=1-r.routeCut}}
  /* 보급 포드 줍기 */
  for(const q of r.route.props)if(q.k==='pod'&&!q.used&&Math.abs(q.x-p.x)<40&&Math.abs(q.y-p.y)<40){q.used=true;const g=Math.round(25+r.t*.05),h=Math.round(p.max*.08);p.hp=Math.min(p.max,p.hp+h);r.earned=(r.earned||0)+g;for(let k=0;k<3;k++)drop(q.x+rtRnd(-30,30),q.y+rtRnd(-30,30),1);r.notice=L(`✚ 수리 포드 · 체력 +${h} · 골드 +${g} ₿`,`✚ Repair pod · HP +${h} · +${g} ₿`);r.until=r.t+3;try{play('Chest_Open',.3,.2)}catch{}}
  if(!b)return;const d=Math.hypot(b.x-p.x,b.y-p.y);
  /* 비콘 수비대: 가까이 가면 한 번 */
  if(d<620&&!b.guard){b.guard=true;const n=isMob()?5:8;for(let k=0;k<n;k++){const n0=r.foes.length;spawn3(0);if(r.foes.length>n0){const e=r.foes.at(-1),a=k/n*T;e.x=b.x+Math.cos(a)*120;e.y=b.y+Math.sin(a)*120;e.hp*=1.25;e.max=e.hp}}r.notice=L('비콘 수비대 포착 — 돌파하세요','Beacon guard ahead — break through');r.until=r.t+3}
  rtQuestTick(r,b,d,dt)}
/* ---- 항로 연장: 비콘을 다 밝혀도 끝나지 않음 — 리프트 쪽으로 3개씩 계속 이어짐 ---- */
const RT_XT=['supply','vault','armory'];
function rtExtend(r){const rt=r.route;if(rt.i<rt.pts.length-1)return;const last=rt.pts.at(-1),prev=rt.pts.at(-2)||{x:rt.x0,y:rt.y0};let a=Math.atan2(last.y-prev.y,last.x-prev.x),x=last.x,y=last.y;const z=rt.pts.length;
  for(let k=0;k<3;k++){a+=rtRnd(-.55,.55);const x0=x,y0=y;x+=Math.cos(a)*RT_GAP*.9;y+=Math.sin(a)*RT_GAP*.9;rt.pts.push({x:Math.round(x),y:Math.round(y),type:k===2?'core':RT_XT[(z+k)%3],lit:false,deep:true});
    for(let j=0;j<4;j++){const u=rtRnd(.15,.9),off=rtRnd(180,520)*(Math.random()<.5?-1:1),nx=-Math.sin(a),ny=Math.cos(a),kk=['wreck','crystal','pod','sat'][j];rt.props.push({x:Math.round(x0+(x-x0)*u+nx*off),y:Math.round(y0+(y-y0)*u+ny*off),k:kk,s:kk==='pod'?48:Math.round(rtRnd(70,120)),rot:+rtRnd(0,6.28).toFixed(2),z:z+k})}}}
/* ---- 비콘 점화 임무: 비콘에 도착하면 임무가 주어지고, 완수해야 점화 ---- */
const RTQ_INFO={hold:['신호 유지','Hold the signal','비콘 곁(빛나는 원 안)에서 버티세요','Stay inside the glowing ring'],
  cells:['에너지 전지 회수','Recover power cells','흩어진 전지 3개를 주워 오세요','Pick up the 3 scattered cells'],
  guard:['수호체 격파','Destroy the warden','비콘을 붙잡은 수호체를 쓰러뜨리세요','Defeat the warden holding the beacon'],
  pylons:['중계탑 3개 가동','Power 3 relays','주변 중계탑 위에 잠시 머물러 켜세요','Hover over each relay to power it'],
  marked:['표적 사냥','Hunt the marked','◆ 표시 사냥꾼 5마리가 하나씩 나타납니다 · 모두 처치','5 marked hunters appear one by one · defeat them all'],
  defend:['비콘 방어','Defend the beacon','20초 동안 비콘에 달라붙는 적을 막으세요','Keep enemies off the beacon for 20 s'],
  chase:['신호 드론 포획','Catch the signal drone','도망치는 드론에 3번 닿으세요','Touch the fleeing drone 3 times']};
const RTQ_POOL=['hold','cells','pylons','marked','defend','chase'];
function rtQuestStart(r,b){const i=r.route.i,mob=isMob();let tp;if(b.type==='core')tp='guard';else{const pool=RTQ_POOL.filter(k=>k!==r.rtLast&&k!==r.rtLast2);tp=pool[Math.floor(rand(pool.length))]}r.rtLast2=r.rtLast;r.rtLast=tp;const q={tp,t0:r.t,have:0,need:0,sp:0};
  if(tp==='hold')q.need=mob?10:12;
  else if(tp==='cells'){q.need=3;const a0=rand(T);q.cells=[0,1,2].map(k=>{const a=a0+k*T/3+rtRnd(-.3,.3),d=rtRnd(360,520);return {x:b.x+Math.cos(a)*d,y:b.y+Math.sin(a)*d,got:false}})}
  else if(tp==='pylons'){q.need=3;const a0=rand(T);q.pyl=[0,1,2].map(k=>{const a=a0+k*T/3;return {x:b.x+Math.cos(a)*280,y:b.y+Math.sin(a)*280,p:0,on:false}})}
  else if(tp==='marked'){q.need=5;q.mk=[];q.mkN=0;q.mkT=1.2}
  else if(tp==='defend'){q.need=20;q.bhp=100}
  else if(tp==='chase'){q.need=3;q.dr={x:b.x+120,y:b.y,vx:0,vy:0,jt:0}}
  else{q.need=1;const e=spawn3(1);if(e){const a=rand(T);e.x=b.x+Math.cos(a)*90;e.y=b.y+Math.sin(a)*90;e.hp=e.max=Math.round(e.max*(2.2+i*.25));e.warden=true;q.g=e}else q.need=0}
  b.q=q;r.rtQ=q;const nf=RTQ_INFO[tp];try{qBanner(L(`◆ 비콘 ${i+1} · ${nf[0]}`,`◆ Beacon ${i+1} · ${nf[1]}`),L(nf[2]+' → 점화',nf[3]+' → it lights up'),'#7dffe6',3.6);play('Boss_Alert',.25,.4)}catch{}}
function rtQuestTick(r,b,d,dt){const q=b.q,p=r.p;if(!q){if(d<RT_R*1.8&&!(r.boss&&!r.bossDown))rtQuestStart(r,b);return}
  const ring=(n,rad,hp,cx=b.x,cy=b.y)=>{const out=[];for(let k=0;k<n;k++){const e=spawn3(0);if(!e)break;const a=rand(T);e.x=cx+Math.cos(a)*rad;e.y=cy+Math.sin(a)*rad;if(hp)e.hp=e.max=Math.round(e.max*hp);out.push(e)}return out};
  q.sp-=dt;const busy=r.foes.length>(isMob()?65:115);
  if(q.tp==='hold'){if(d<180)q.have=Math.min(q.need,q.have+dt);if(q.sp<=0&&!busy){q.sp=1.3;ring(isMob()?2:3,420)}}
  else if(q.tp==='cells'){for(const c2 of q.cells)if(!c2.got&&Math.hypot(c2.x-p.x,c2.y-p.y)<44){c2.got=true;q.have++;effect(c2.x,c2.y,40,'#7dffe6');try{play('Chest_Open',.3,.3)}catch{}r.notice=L(`에너지 전지 ${q.have}/3`,`Power cell ${q.have}/3`);r.until=r.t+2}
    if(q.sp<=0&&!busy){q.sp=2.2;const c2=q.cells.find(o=>!o.got);if(c2)ring(2,200,0,c2.x,c2.y)}}
  else if(q.tp==='pylons'){for(const y of q.pyl){if(y.on)continue;if(Math.hypot(y.x-p.x,y.y-p.y)<70){y.p+=dt;if(y.p>=2.5){y.on=true;q.have++;effect(y.x,y.y,60,'#7dffe6');try{play('Evolution_Success',.25,.3)}catch{}r.notice=L(`중계탑 ${q.have}/3 가동`,`Relay ${q.have}/3 online`);r.until=r.t+2}}else y.p=Math.max(0,y.p-dt*.5)}
    if(q.sp<=0&&!busy){q.sp=1.6;const y=q.pyl.find(o=>!o.on);if(y)ring(2,240,0,y.x,y.y)}}
  else if(q.tp==='marked'){q.mkT-=dt;if(q.mkN<q.need&&q.mkT<=0){q.mkT=4.5;q.mkN++;const n0=r.foes.length;spawn3(1);const e=r.foes.length>n0?r.foes[n0]:null;if(e){const a=rand(T),dd=rtRnd(560,700);e.x=p.x+Math.cos(a)*dd;e.y=p.y+Math.sin(a)*dd;e.hp=e.max=Math.round(e.max*(1.7+r.route.i*.12));e.armor=Math.max(e.armor||0,.3);e.rtMark=true;e.mkIn=1.2;q.mk.push(e);try{qBanner(L(`◆ 표적 ${q.mkN}/${q.need} 출현`,`◆ Hunter ${q.mkN}/${q.need} appeared`),L('화살표 방향 · 붙잡으면 도망칩니다','Follow the arrow · it flees when cornered'),'#ff8ad0',2);play('Roar_Elite',.5,.5)}catch{}}}
    q.have=q.mk.filter(e=>e.hp<=0||!r.foes.includes(e)).length;for(const e of q.mk){if(e.hp<=0)continue;const dx=e.x-p.x,dy=e.y-p.y,dd=Math.hypot(dx,dy)||1;if(dd<260){e.x+=dx/dd*70*dt;e.y+=dy/dd*70*dt}}
    if(q.sp<=0&&!busy){q.sp=2.6;ring(2,380)}}
  else if(q.tp==='defend'){q.have=Math.min(q.need,q.have+dt);if(q.sp<=0&&!busy){q.sp=1.1;for(const e of ring(isMob()?2:3,480)){e.rtAtk=true;e.s=0}}
    let n=0;for(const e of r.foes){if(!e.rtAtk||e.hp<=0)continue;const dx=b.x-e.x,dy=b.y-e.y,dd=Math.hypot(dx,dy)||1;if(dd>46){e.x+=dx/dd*95*dt;e.y+=dy/dd*95*dt}else n++}
    q.bhp-=n*5*dt;if(q.bhp<=0){for(const e of r.foes)if(e.rtAtk)e.rtAtk=false;b.q=null;r.rtQ=null;try{qBanner(L('비콘이 꺼졌습니다','The beacon went dark'),L('다시 다가가면 임무를 새로 받습니다','Approach again for a new task'),'#ff8a80',3)}catch{}return}}
  else if(q.tp==='chase'){const dr=q.dr,dx=dr.x-p.x,dy=dr.y-p.y,dd=Math.hypot(dx,dy)||1;dr.jt-=dt;const sp=spd(r.ship)*(dd<220?.78:.45);
    if(dr.jt<=0){dr.jt=.5+rand(.6);dr.wa=rand(2)-1}let ax=dx/dd+Math.cos(r.t*2.3)*.3*dr.wa,ay=dy/dd+Math.sin(r.t*1.7)*.3*dr.wa;const bx=b.x-dr.x,by=b.y-dr.y,bd=Math.hypot(bx,by)||1;if(bd>560){ax+=bx/bd*1.5;ay+=by/bd*1.5}const al=Math.hypot(ax,ay)||1;
    dr.vx+=(ax/al*sp-dr.vx)*Math.min(1,dt*3);dr.vy+=(ay/al*sp-dr.vy)*Math.min(1,dt*3);dr.x+=dr.vx*dt;dr.y+=dr.vy*dt;
    if(dd<46){q.have++;effect(dr.x,dr.y,50,'#9dffe6');try{play('Chest_Open',.3,.4)}catch{}r.notice=L(`드론 포획 ${q.have}/3`,`Drone caught ${q.have}/3`);r.until=r.t+2;const a=rand(T);dr.x=b.x+Math.cos(a)*420;dr.y=b.y+Math.sin(a)*420;dr.vx=dr.vy=0}
    if(q.sp<=0&&!busy){q.sp=2.4;ring(2,260,0,dr.x,dr.y)}}
  else if(q.tp==='guard'){if(!q.g||q.g.hp<=0||!r.foes.includes(q.g))q.have=1;else if(q.sp<=0&&!busy){q.sp=3;ring(2,300)}}
  if(q.have>=q.need){for(const e of r.foes){if(e.rtAtk)e.rtAtk=false}rtLight(r,b,r.route.i)}}
function rtQuestDraw(r){const b=rtNext(r);if(!b||!b.q)return;const q=b.q,t=r.t;c.save();
  if(q.tp==='hold'){const k=q.have/q.need,in_=Math.hypot(r.p.x-b.x,r.p.y-b.y)<180;c.globalCompositeOperation='lighter';const g=c.createRadialGradient(b.x,b.y,20,b.x,b.y,180);g.addColorStop(0,'rgba(125,255,230,0)');g.addColorStop(1,`rgba(125,255,230,${in_?.16:.07})`);c.fillStyle=g;c.beginPath();c.arc(b.x,b.y,180,0,T);c.fill();
    c.globalCompositeOperation='source-over';c.strokeStyle='rgba(125,255,230,.35)';c.lineWidth=2;c.beginPath();c.arc(b.x,b.y,180,0,T);c.stroke();c.strokeStyle='#bffff3';c.lineWidth=5;c.lineCap='round';c.beginPath();c.arc(b.x,b.y,180,-Math.PI/2,-Math.PI/2+T*k);c.stroke()}
  else if(q.tp==='cells'){for(const c2 of q.cells){if(c2.got)continue;const bob=Math.sin(t*3+c2.x)*4;c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(c2.x,c2.y+bob,2,c2.x,c2.y+bob,46);g.addColorStop(0,'rgba(125,255,230,.75)');g.addColorStop(1,'rgba(125,255,230,0)');c.fillStyle=g;c.beginPath();c.arc(c2.x,c2.y+bob,46,0,T);c.fill();c.restore();
      if(!waDraw('crystal',c2.x,c2.y+bob,58,t*.4)){c.fillStyle='#7dffe6';c.beginPath();c.moveTo(c2.x,c2.y-16+bob);c.lineTo(c2.x+10,c2.y+bob);c.lineTo(c2.x,c2.y+16+bob);c.lineTo(c2.x-10,c2.y+bob);c.closePath();c.fill()}
      c.strokeStyle='rgba(125,255,230,.25)';c.lineWidth=1.5;c.setLineDash([3,9]);c.beginPath();c.moveTo(b.x,b.y);c.lineTo(c2.x,c2.y);c.stroke();c.setLineDash([])}}
  else if(q.tp==='pylons'){for(const y of q.pyl){c.save();c.strokeStyle=y.on?'rgba(125,255,230,.55)':'rgba(125,200,255,.22)';c.lineWidth=2;c.setLineDash(y.on?[]:[4,8]);c.beginPath();c.moveTo(b.x,b.y);c.lineTo(y.x,y.y);c.stroke();c.setLineDash([]);
      c.globalCompositeOperation='lighter';const g=c.createRadialGradient(y.x,y.y,4,y.x,y.y,70);g.addColorStop(0,y.on?'rgba(125,255,230,.45)':'rgba(125,200,255,.18)');g.addColorStop(1,'rgba(125,200,255,0)');c.fillStyle=g;c.beginPath();c.arc(y.x,y.y,70,0,T);c.fill();c.globalCompositeOperation='source-over';
      if(!waDraw(y.on?'beaconOn':'beaconOff',y.x,y.y,70)){c.fillStyle=y.on?'#7dffe6':'#31455f';c.beginPath();c.arc(y.x,y.y,16,0,T);c.fill()}
      if(!y.on){c.strokeStyle='rgba(125,200,255,.35)';c.lineWidth=2;c.beginPath();c.arc(y.x,y.y,70,0,T);c.stroke();c.strokeStyle='#bffff3';c.lineWidth=4;c.lineCap='round';c.beginPath();c.arc(y.x,y.y,70,-Math.PI/2,-Math.PI/2+T*y.p/2.5);c.stroke()}c.restore()}}
  else if(q.tp==='marked'){for(const e of q.mk){if(e.hp<=0||!r.foes.includes(e))continue;const y=e.y-e.r-22+Math.sin(t*5)*3;c.save();c.fillStyle='#ff8ad0';c.strokeStyle='#2a0618';c.lineWidth=2;c.beginPath();c.moveTo(e.x,y-8);c.lineTo(e.x+7,y);c.lineTo(e.x,y+8);c.lineTo(e.x-7,y);c.closePath();c.fill();c.stroke();c.globalAlpha=.6;c.strokeStyle='#ff8ad0';c.lineWidth=1.5;c.beginPath();c.arc(e.x,e.y,e.r+10,0,T);c.stroke();c.restore()}}
  else if(q.tp==='defend'){const k=q.bhp/100;c.strokeStyle='rgba(255,180,120,.35)';c.lineWidth=2;c.setLineDash([10,10]);c.lineDashOffset=-t*30;c.beginPath();c.arc(b.x,b.y,110,0,T);c.stroke();c.setLineDash([]);
    c.fillStyle='#0b1220';c.fillRect(b.x-50,b.y+74,100,9);c.fillStyle=k>.4?'#7dffe6':'#ff8a6a';c.fillRect(b.x-49,b.y+75,98*Math.max(0,k),7);c.fillStyle='#dffff9';c.font='bold 11px system-ui';c.textAlign='center';c.fillText(L('비콘 내구도','Beacon integrity'),b.x,b.y+97)}
  else if(q.tp==='chase'){const dr=q.dr;c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(dr.x,dr.y,2,dr.x,dr.y,40);g.addColorStop(0,'rgba(157,255,230,.8)');g.addColorStop(1,'rgba(157,255,230,0)');c.fillStyle=g;c.beginPath();c.arc(dr.x,dr.y,40,0,T);c.fill();c.restore();
    const im=typeof HF==='function'&&HF('vfx_drone0');c.save();c.translate(dr.x,dr.y);c.rotate(Math.atan2(dr.vy,dr.vx)+Math.PI/2);if(im)fitDraw(im,0,0,44);else{c.fillStyle='#9dffe6';c.beginPath();c.arc(0,0,10,0,T);c.fill()}c.restore()}
  else if(q.tp==='guard'&&q.g&&q.g.hp>0){const e=q.g;c.strokeStyle='#ff8ad0';c.globalAlpha=.8;c.lineWidth=2;c.beginPath();c.arc(e.x,e.y,e.r+16+3*Math.sin(t*6),0,T);c.stroke();c.globalAlpha=.35;c.setLineDash([6,8]);c.beginPath();c.moveTo(e.x,e.y);c.lineTo(b.x,b.y);c.stroke();c.setLineDash([])}
  c.restore()}
function rtQuestHud(r,b){if(!b||!b.q)return;const q=b.q,mob=isMob(),nf=RTQ_INFO[q.tp],near=(arr)=>arr.sort((a,o)=>Math.hypot(a.x-r.p.x,a.y-r.p.y)-Math.hypot(o.x-r.p.x,o.y-r.p.y))[0];
  try{if(q.tp==='cells'){const c2=near(q.cells.filter(o=>!o.got));if(c2)edgeMark(c2,'#9dffe6','⚡')}
    else if(q.tp==='pylons'){const y=near(q.pyl.filter(o=>!o.on));if(y)edgeMark(y,'#9dffe6','⌖')}
    else if(q.tp==='marked'){const e=near(q.mk.filter(o=>o.hp>0&&r.foes.includes(o)));if(e)edgeMark(e,'#ff8ad0','◆')}
    else if(q.tp==='chase')edgeMark(q.dr,'#9dffe6','✦');
    else if(q.tp==='guard'&&q.g&&q.g.hp>0)edgeMark(q.g,'#ff8ad0','☠');
    else if(q.tp==='defend'||q.tp==='hold'){if(Math.hypot(b.x-r.p.x,b.y-r.p.y)>260)edgeMark(b,'#7dffe6','◆')}}catch{}
  const txt=q.tp==='hold'||q.tp==='defend'?`${q.have.toFixed(1)}/${q.need}${L('초','s')}`+(q.tp==='defend'?L(` · 내구도 ${Math.max(0,Math.round(q.bhp))}%`,` · integrity ${Math.max(0,Math.round(q.bhp))}%`):''):q.tp==='guard'?(q.have?L('격파','down'):L('수호체 체력 ','warden HP ')+Math.ceil(100*Math.max(0,q.g?q.g.hp/q.g.max:0))+'%'):`${q.have}/${q.need}`;
  const s=`◆ ${L(nf[0],nf[1])} · ${txt}`,y=H-(mob?50:62);c.save();c.font=`900 ${mob?12:14}px system-ui`;c.textAlign='center';const w=c.measureText(s).width+26;
  c.fillStyle='#061226d8';c.strokeStyle='#7dffe6aa';c.lineWidth=1.2;c.beginPath();c.roundRect(W/2-w/2,y-17,w,24,12);c.fill();c.stroke();
  const k=q.tp==='guard'?(q.g?1-Math.max(0,q.g.hp/q.g.max):1):q.have/q.need;c.fillStyle='#7dffe633';c.beginPath();c.roundRect(W/2-w/2,y-17,w*cl(k,0,1),24,12);c.fill();c.fillStyle='#dffff9';c.fillText(s,W/2,y);c.restore()}
/* ---- 월드에 그리기: 구조물 · 비콘 · 다음 비콘까지 점선 ---- */
function routeDraw(){const r=R;if(!r||!r.route||!rtActive(r))return;const p=r.p,t=r.t,vz=VZ||1,hw=W/2/vz+140,hh=H/2/vz+140,rt=r.route;
  for(const q of rt.props){if(Math.abs(q.x-p.x)>hw||Math.abs(q.y-p.y)>hh||q.used)continue;const bob=q.k==='pod'?Math.sin(t*2+q.x)*3:0;
    if(!waDraw(q.k,q.x,q.y+bob,q.k==='dock'?q.s*1.7:q.s,q.k==='pod'?0:q.rot+(q.k==='sat'?t*.05:0),q.k==='pod'?1:.9)){c.save();c.globalAlpha=.5;c.strokeStyle=q.k==='crystal'?'#4ff0d0':q.k==='pod'?'#ffd24a':'#6c7a94';c.lineWidth=2;c.beginPath();c.arc(q.x,q.y,q.s*.3,0,T);c.stroke();c.restore()}
    if(q.k==='pod'){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.35+.25*Math.sin(t*4);const gg=c.createRadialGradient(q.x,q.y+bob,2,q.x,q.y+bob,34);gg.addColorStop(0,'rgba(120,255,190,.6)');gg.addColorStop(1,'rgba(120,255,190,0)');c.fillStyle=gg;c.beginPath();c.arc(q.x,q.y+bob,34,0,T);c.fill();c.restore();c.save();c.font='900 11px system-ui';c.textAlign='center';c.fillStyle='#061226bb';c.beginPath();c.roundRect(q.x-22,q.y-44+bob,44,16,8);c.fill();c.fillStyle='#9dffcf';c.fillText(L('✚ 수리','✚ HP'),q.x,q.y-32+bob);c.restore()}}
  rt.pts.forEach((b,i)=>{if(Math.abs(b.x-p.x)>hw+100||Math.abs(b.y-p.y)>hh+100)return;const cur=i===rt.i;c.save();
    if(cur){c.globalAlpha=.35+.2*Math.sin(t*3);c.strokeStyle='#7dffe6';c.lineWidth=3;c.setLineDash([10,9]);c.lineDashOffset=-t*26;c.beginPath();c.arc(b.x,b.y,RT_R,0,T);c.stroke();c.setLineDash([])}
    c.globalAlpha=1;if(!waDraw(b.lit?'beaconOn':'beaconOff',b.x,b.y,cur?132:118)){c.fillStyle=b.lit?'#7dffe6':'#31455f';c.strokeStyle='#0b1320';c.lineWidth=3;c.beginPath();for(let k=0;k<6;k++){const a=k/6*T+.52;k?c.lineTo(b.x+Math.cos(a)*34,b.y+Math.sin(a)*34):c.moveTo(b.x+Math.cos(a)*34,b.y+Math.sin(a)*34)}c.closePath();c.fill();c.stroke()}
    if(b.lit){c.globalCompositeOperation='lighter';const g=c.createRadialGradient(b.x,b.y,4,b.x,b.y,150);g.addColorStop(0,'rgba(125,255,230,.35)');g.addColorStop(1,'rgba(125,255,230,0)');c.fillStyle=g;c.beginPath();c.arc(b.x,b.y,150,0,T);c.fill()}
    else if(cur){c.fillStyle='#061226cc';c.beginPath();c.roundRect(b.x-58,b.y-96,116,22,11);c.fill();c.fillStyle='#bffff3';c.font='900 12px system-ui';c.textAlign='center';c.fillText(`${RT_ICON[b.type]} ${b.q?L('점화 중','Lighting'):''} ${L({supply:'보급 비콘',armory:'무기고 비콘',vault:'금고 비콘',core:'핵 관측 비콘'}[b.type],{supply:'Supply beacon',armory:'Armory beacon',vault:'Vault beacon',core:'Core beacon'}[b.type])}`,b.x,b.y-81)}
    c.restore()});
  try{rtQuestDraw(r)}catch(err){console.error(err)}
  const b=rtNext(r);if(b){const dx=b.x-p.x,dy=b.y-p.y,d=Math.hypot(dx,dy);if(d>160){/* 항로 빛길: 어느 배경에서도 보이게 — 어두운 테두리 + 넓은 빛띠 + 밝은 중심선 + 비콘 쪽으로 흐르는 흰 화살표 */
    const a=Math.atan2(dy,dx),L0=62,L1=Math.max(L0+40,Math.min(d-RT_R*.8,1600)),ux=Math.cos(a),uy=Math.sin(a),x0=p.x+ux*L0,y0=p.y+uy*L0,x1=p.x+ux*L1,y1=p.y+uy*L1,col=b.q?'#ffd27a':'#7dffe6';c.save();c.lineCap='round';
    const fade=c.createLinearGradient(x0,y0,x1,y1);fade.addColorStop(0,'rgba(0,0,0,.55)');fade.addColorStop(1,'rgba(0,0,0,.25)');c.strokeStyle=fade;c.lineWidth=11;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();
    c.globalCompositeOperation='lighter';const band=c.createLinearGradient(x0,y0,x1,y1);band.addColorStop(0,b.q?'rgba(255,210,122,.30)':'rgba(125,255,230,.30)');band.addColorStop(1,b.q?'rgba(255,210,122,.12)':'rgba(125,255,230,.12)');c.strokeStyle=band;c.lineWidth=24;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();
    c.globalCompositeOperation='source-over';c.strokeStyle=col;c.globalAlpha=.95;c.lineWidth=3.2;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();
    const step=78,off=(t*150)%step;for(let s2=L0+off;s2<L1-10;s2+=step){const x=p.x+ux*s2,y=p.y+uy*s2,fa=1-Math.max(0,(s2-L0)/(L1-L0))*.55;c.save();c.translate(x,y);c.rotate(a);c.globalAlpha=fa;c.fillStyle='#04141c';c.beginPath();c.moveTo(13,0);c.lineTo(-5,-10);c.lineTo(0,0);c.lineTo(-5,10);c.closePath();c.fill();c.fillStyle='#ffffff';c.beginPath();c.moveTo(10,0);c.lineTo(-4,-7);c.lineTo(-.5,0);c.lineTo(-4,7);c.closePath();c.fill();c.restore()}
    c.restore()}}}
/* ---- 화면(HUD): 구역 색조 · 가장자리 화살표 · 항로 막대 ---- */
function routeHud(){const r=R;if(!r||!r.route||mode!=='play'&&mode!=='pause')return;if(!rtActive(r))return;const rt=r.route,p=r.p,mob=isMob(),z=rtZone(r);
  c.save();if(mob){c.globalAlpha=.05}else{c.globalCompositeOperation='soft-light';c.globalAlpha=OPTS.calm?.1:.16}c.fillStyle=rtTint(z);c.fillRect(0,0,W,H);c.restore();
  const b=rtNext(r);if(b){try{edgeMark(b,'#7dffe6',RT_ICON[b.type])}catch{}}
  /* 아래쪽 항로 막대 (6칸 창 · 항로는 계속 이어짐) */
  const n=rt.pts.length,w0=Math.max(0,Math.min(rt.i-2,n-6)),WN=Math.min(6,n);
  const bw=mob?170:250,x0=W/2-bw/2,y=H-(mob?14:20);c.save();c.globalAlpha=.9;c.fillStyle='#061226aa';c.beginPath();c.roundRect(x0-14,y-13,bw+28,24,12);c.fill();
  c.strokeStyle='#2b4a66';c.lineWidth=3;c.beginPath();c.moveTo(x0,y);c.lineTo(x0+bw,y);c.stroke();
  let prog=rt.i;if(b){const a=rt.i?rt.pts[rt.i-1]:{x:rt.x0,y:rt.y0},seg=Math.hypot(b.x-a.x,b.y-a.y)||1,d=Math.hypot(b.x-p.x,b.y-p.y);prog=rt.i+cl(1-d/seg,0,.97)}
  const pr=cl((prog-w0)/WN,0,1);c.strokeStyle='#7dffe6';c.beginPath();c.moveTo(x0,y);c.lineTo(x0+bw*pr,y);c.stroke();
  for(let k=0;k<WN;k++){const i=w0+k,x=x0+bw*(k+1)/WN;c.fillStyle=rt.pts[i].lit?'#7dffe6':'#0b1a2c';c.strokeStyle=rt.pts[i].lit?'#eafffb':i===rt.i?'#ffffff':'#4c6a88';c.lineWidth=2;c.beginPath();c.arc(x,y,rt.pts[i].type==='core'?6:4.5,0,T);c.fill();c.stroke()}
  const sx=x0+bw*pr;c.fillStyle='#fff';c.beginPath();c.moveTo(sx+7,y);c.lineTo(sx-4,y-5);c.lineTo(sx-4,y+5);c.closePath();c.fill();
  c.font=`bold ${mob?10:11}px system-ui`;c.textAlign='center';c.fillStyle='#bfe9ff';const dm=b?Math.round(Math.hypot(b.x-p.x,b.y-p.y)/10):0;
  c.fillText(b&&b.q?L(`제 ${z+1} 구역 · 비콘 ${rt.i+1} 점화 임무 중`,`Sector ${z+1} · lighting beacon ${rt.i+1}`):b?L(`제 ${z+1} 구역 · 비콘 ${rt.i+1}까지 ${dm}m`,`Sector ${z+1} · beacon ${rt.i+1} in ${dm}m`):'',W/2,y-17);c.restore();
  try{rtQuestHud(r,b)}catch(err){console.error(err)}}
/* ---- 🗺 지도 ---- */
function routeMap(){const r=R;if(!r||!r.route||mode!=='play')return;mode='pause';keys.clear();const rt=r.route,p=r.p;const d=modal(L('🗺 항로 지도','🗺 Route map'),'');const pp=d.querySelector('p');if(pp)pp.remove();
  const cw=Math.min(560,Math.round(innerWidth*.8)),ch=Math.min(360,Math.round(innerHeight*.58));const cv=document.createElement('canvas');cv.width=cw*2;cv.height=ch*2;cv.style.cssText=`width:${cw}px;height:${ch}px;display:block;margin:4px auto;border-radius:12px;border:1px solid #2f5a7a;background:#050b18`;d.append(cv);const g=cv.getContext('2d');g.scale(2,2);
  const all=[{x:rt.x0,y:rt.y0},...rt.pts,{x:p.x,y:p.y}],minx=Math.min(...all.map(a=>a.x))-300,maxx=Math.max(...all.map(a=>a.x))+300,miny=Math.min(...all.map(a=>a.y))-300,maxy=Math.max(...all.map(a=>a.y))+300,sc=Math.min(cw/(maxx-minx),ch/(maxy-miny)),ox=(cw-(maxx-minx)*sc)/2,oy=(ch-(maxy-miny)*sc)/2,X=x=>ox+(x-minx)*sc,Y=y=>oy+(y-miny)*sc;
  /* 구역 띠 */
  rt.pts.forEach((b,i)=>{const a=i?rt.pts[i-1]:{x:rt.x0,y:rt.y0};g.strokeStyle=rtTint(i)+'55';g.lineWidth=Math.max(18,620*sc);g.lineCap='round';g.beginPath();g.moveTo(X(a.x),Y(a.y));g.lineTo(X(b.x),Y(b.y));g.stroke()});
  g.setLineDash([5,5]);g.strokeStyle='#7dffe6';g.lineWidth=1.5;g.beginPath();g.moveTo(X(rt.x0),Y(rt.y0));rt.pts.forEach(b=>g.lineTo(X(b.x),Y(b.y)));g.stroke();g.setLineDash([]);
  for(const q of rt.props){if(q.used)continue;g.fillStyle=q.k==='pod'?'#ffd24a':q.k==='crystal'?'#4ff0d0aa':'#7f8ba3aa';g.fillRect(X(q.x)-1.5,Y(q.y)-1.5,3,3)}
  for(const v of r.sites||[])if(!v.used){g.fillStyle='#ff9ae0';g.beginPath();g.arc(X(v.x),Y(v.y),2.5,0,T);g.fill()}
  for(const v of r.loot||[])if(v.k===5){g.fillStyle='#ffd24a';g.fillRect(X(v.x)-3,Y(v.y)-3,6,6)}
  rt.pts.forEach((b,i)=>{g.fillStyle=b.lit?'#7dffe6':'#0b1a2c';g.strokeStyle=i===rt.i?'#fff':'#7dffe6';g.lineWidth=i===rt.i?2.5:1.5;g.beginPath();g.arc(X(b.x),Y(b.y),9,0,T);g.fill();g.stroke();g.fillStyle=b.lit?'#04121a':'#bffff3';g.font='900 10px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(RT_ICON[b.type],X(b.x),Y(b.y)+.5);g.textBaseline='alphabetic';g.fillStyle='#9fb6d4';g.font='10px system-ui';g.fillText(L(rtZoneName(i+1)[0],rtZoneName(i+1)[1]),X(b.x),Y(b.y)+22)});
  g.fillStyle='#fff';g.strokeStyle='#04121a';g.lineWidth=2;g.beginPath();g.arc(X(p.x),Y(p.y),5,0,T);g.fill();g.stroke();g.fillStyle='#fff';g.font='bold 10px system-ui';g.fillText(L('나','YOU'),X(p.x),Y(p.y)-9);
  d.insertAdjacentHTML('beforeend',`<small style="display:block;text-align:center;color:#9fb0cc">● ${L('비콘','beacon')} (✚ ${L('보급','supply')} · ⚙ ${L('무기고','armory')} · ₿ ${L('금고','vault')} · ◆ ${L('핵','core')}) &nbsp; <span style="color:#ffd24a">■</span> ${L('상자·보급 포드','vaults · pods')} &nbsp; <span style="color:#ff9ae0">●</span> ${L('장비 신호','gear signal')} · ${L(`비콘 1개마다 최종 보스 체력 -4% (지금 -${Math.round((r.routeCut||0)*100)}%)`,`each beacon: final boss HP -4% (now -${Math.round((r.routeCut||0)*100)}%)`)}</small>`);
  const b=button(d,L('▶ 닫기','▶ Close'),()=>{close();resumePlay()},'go');try{b.focus()}catch{}}
document.addEventListener('keydown',e=>{if(e.code==='KeyM'&&!e.repeat&&mode==='play'&&!['INPUT','TEXTAREA'].includes(e.target.tagName)){e.preventDefault();routeMap()}});
{const mk=()=>{if($('mapbtn'))return;const b=document.createElement('button');b.id='mapbtn';b.type='button';b.textContent='🗺';b.title=L('항로 지도 [M]','Route map [M]');b.onclick=ev=>{ev.stopPropagation();routeMap()};document.body.append(b)};addEventListener('load',mk);setTimeout(mk,1500);
  setInterval(()=>{const b=$('mapbtn');if(b)b.style.display=(mode==='play'&&R&&R.route&&!drill)?'':'none';const f=$('fsbtn');if(f)f.style.display=(mode==='play'||mode==='home'||mode==='pause')?'':'none'},400)}
/* ---- 적 대열 (항로 방향 기준): 횡단 편대 · 장벽 전선 · 양측 협공 ---- */
function fmSpawn(n,place){const r=R,out=[];for(let k=0;k<n;k++){const n0=r.foes.length;spawn3(0);if(r.foes.length<=n0)break;const e=r.foes.at(-1);place(e,k);out.push(e)}return out}
function fmStart(r){const p=r.p,b=rtNext(r),ha=b?Math.atan2(b.y-p.y,b.x-p.x):(r.route?r.route.ang:0),mob=isMob(),kind=['fly','wall','pincer'][(r.fmN=(r.fmN|0)+1)%3],far=Math.max(W,H)*.62/(VZ||1);
  if(kind==='fly'){const side=Math.random()<.5?1:-1,pa=ha+side*Math.PI/2,sx=p.x+Math.cos(pa)*far+Math.cos(ha)*120,sy=p.y+Math.sin(pa)*far+Math.sin(ha)*120,va=pa+Math.PI,sp=230;
    fmSpawn(mob?7:11,(e,k)=>{const row=Math.ceil(k/2),sgn=k%2?1:-1;e.x=sx-Math.cos(va)*row*34+Math.cos(va+Math.PI/2)*sgn*row*30;e.y=sy-Math.sin(va)*row*34+Math.sin(va+Math.PI/2)*sgn*row*30;e.fm={x:e.x,y:e.y,vx:Math.cos(va)*sp,vy:Math.sin(va)*sp,until:r.t+(far*2.1)/sp}});
    r.fmTele={t:r.t+1.6,x:sx,y:sy,a:va};r.notice=L('횡단 편대 접근 — 진로를 가로지릅니다','Fly-by squadron crossing your path');r.until=r.t+2.5}
  else if(kind==='wall'){const cx=p.x+Math.cos(ha)*far*.92,cy=p.y+Math.sin(ha)*far*.92,n=mob?8:12,sp=58;
    fmSpawn(n,(e,k)=>{const o=(k-(n-1)/2)*46;e.x=cx+Math.cos(ha+Math.PI/2)*o;e.y=cy+Math.sin(ha+Math.PI/2)*o;e.hp*=1.35;e.max=e.hp;e.fm={x:e.x,y:e.y,vx:-Math.cos(ha)*sp,vy:-Math.sin(ha)*sp,until:r.t+9}});
    r.notice=L('장벽 전선 — 앞을 막아섭니다. 뚫고 지나가세요','Wall front ahead — punch through');r.until=r.t+3}
  else{for(const s of [1,-1]){const pa=ha+s*Math.PI/2,cx=p.x+Math.cos(pa)*far*.9,cy=p.y+Math.sin(pa)*far*.9;fmSpawn(mob?5:7,(e,k)=>{e.x=cx+rtRnd(-70,70);e.y=cy+rtRnd(-70,70)})}
    r.notice=L('양측 협공 — 앞으로 빠져나가세요','Pincer attack — slip forward');r.until=r.t+3}}
function fmTick(dt){const r=R;if(!r||drill||!r.route)return;
  for(const e of r.foes){const f=e.fm;if(!f)continue;if(r.t>f.until||e.hp<=0){delete e.fm;continue}f.x+=f.vx*dt;f.y+=f.vy*dt;e.x=f.x;e.y=f.y}
  if(!rtActive(r)||r.boss||r.gsnare||r.esc)return;r.fmNext??=75;if(r.t<r.fmNext)return;r.fmNext=r.t+rtRnd(36,50);if(r.foes.length>(isMob()?70:120))return;try{fmStart(r)}catch(e){console.error(e)}}
function fmDraw(){const r=R,f=r&&r.fmTele;if(!f)return;if(r.t>f.t){r.fmTele=null;return}c.save();c.globalAlpha=.55*(.5+.5*Math.sin(r.t*14));c.strokeStyle='#ff8a6a';c.lineWidth=3;c.setLineDash([14,12]);c.beginPath();c.moveTo(f.x,f.y);c.lineTo(f.x+Math.cos(f.a)*1600,f.y+Math.sin(f.a)*1600);c.stroke();c.restore()}
{const base=ambushTick;ambushTick=function(dt){const res=base(dt);try{routeTick(dt);fmTick(dt)}catch(err){console.error(err)}return res}}
{const base=evWorldDraw;evWorldDraw=function(...a){try{routeDraw()}catch(err){console.error(err)}const res=base(...a);try{fmDraw()}catch(err){}return res}}
{const base=evHud;evHud=function(...a){try{routeHud()}catch(err){console.error(err)}return base(...a)}}
{const st=document.createElement('style');st.textContent=`#mapbtn{position:fixed;left:max(6px,env(safe-area-inset-left));top:calc(44% + 46px);z-index:60;width:38px;height:38px;padding:0;border-radius:10px;font-size:18px;line-height:1;background:#0b1630cc;border:1px solid #4ff0d066;opacity:.8}
@media (pointer:fine){#mapbtn{top:auto;bottom:12px;left:12px}}`;document.head.append(st)}

/* ---- 기존 구조물 그림을 같은 화풍(WA 시트)으로 교체: 배경 위성·난파선·지나가는 수송선 · 비밀 통로 관문 ---- */
const WA_SQ={};function waSquare(n,S){const k=n+S;if(WA_SQ[k])return WA_SQ[k];const im=WA.get(n);if(!im)return null;const cv=document.createElement('canvas');cv.width=cv.height=S;const sc=S*.9/Math.max(im.width,im.height);cv.getContext('2d').drawImage(im,(S-im.width*sc)/2,(S-im.height*sc)/2,im.width*sc,im.height*sc);return WA_SQ[k]=cv}
{const base=scnSprite;scnSprite=function(type,v){try{const n=type==='sat'?(v%3===0?'dock':'sat'):type==='wreck'?(v%2?'wreck':'crystal'):type==='ship'?'cargo':null;if(n){const cv=waSquare(n,type==='ship'?200:n==='dock'?240:160);if(cv)return cv}}catch{}return base(type,v)}}
{const base=portalDraw;portalDraw=function(x,y,col,label){if(!WA.get('gate'))return base(x,y,col,label);const t=R.t;c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x,y,6,x,y,120);g.addColorStop(0,'rgba(176,122,255,.45)');g.addColorStop(1,'rgba(176,122,255,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,120,0,T);c.fill();c.restore();
  waDraw('gate',x,y,128*(1+.03*Math.sin(t*3)),t*.25);
  if(label){c.save();c.font='900 12px system-ui';c.textAlign='center';const w=c.measureText(label).width+18;c.fillStyle='#061226cc';c.beginPath();c.roundRect(x-w/2,y-92,w,22,11);c.fill();c.fillStyle=col||'#e2d4ff';c.fillText(label,x,y-77);c.restore()}}}
/* ===== END ROUND X BLOCK ===== */
