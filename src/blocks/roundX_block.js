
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
    for(let k=0;k<5;k++){const u=rtRnd(.12,.9),off=rtRnd(180,560)*(Math.random()<.5?-1:1),nx=-Math.sin(a),ny=Math.cos(a);props.push({x:Math.round(x0+(x-x0)*u+nx*off),y:Math.round(y0+(y-y0)*u+ny*off),k:kinds[k%3],s:Math.round(rtRnd(70,120)),rot:+rtRnd(0,6.28).toFixed(2),z:i})}}
  r.route={ang,pts,props,i:0,x0:p.x,y0:p.y}}
const rtActive=r=>!!r&&!!r.route&&!drill&&!r.hid&&!r.met&&!r.ended;
const rtNext=r=>r.route.pts[r.route.i]||null;
function rtZone(r){return r&&r.route?Math.min(RT_ZONES.length-1,r.route.i):0}
function rtLight(r,b,i){b.lit=true;r.route.i=i+1;const p=r.p,zn=RT_ZONES[Math.min(RT_ZONES.length-1,i+1)];let rew='';
  if(b.type==='supply'){const h=Math.round(p.max*.35);p.hp=Math.min(p.max,p.hp+h);drop(b.x+46,b.y-10,5);rew=L(`수리 +${h} · 보물상자 1개`,`Repair +${h} · 1 vault`)}
  else if(b.type==='armory'){rew=L('무기고 개방 · 장비 1개 무료 선택','Armory open · pick 1 gear free');setTimeout(()=>{try{if(R===r&&mode==='play'&&!r.ended)upgrade()}catch(e){console.error(e)}},900)}
  else if(b.type==='vault'){const g=Math.round(120+r.t*.25);r.earned=(r.earned||0)+g;for(let k=0;k<10;k++)drop(b.x+rtRnd(-60,60),b.y+rtRnd(-60,60),Math.random()<.5?1:0);rew=L(`골드 +${g} ₿ · 경험치 파편`,`Gold +${g} ₿ · XP shards`)}
  else{drop(b.x-46,b.y-10,5);drop(b.x+46,b.y-10,5);p.hp=p.max;rew=L('보물상자 2개 · 완전 수리','2 vaults · full repair')}
  r.routeCut=Math.min(.24,(r.routeCut||0)+.04);
  try{qBanner(L(`◆ 비콘 ${i+1}/${RT_N} 점화`,`◆ Beacon ${i+1}/${RT_N} lit`),rew+L(` · 최종 보스 체력 -${Math.round(r.routeCut*100)}%`,` · final boss HP -${Math.round(r.routeCut*100)}%`),'#7dffe6',4);efxAdd({t:'nova',x:b.x,y:b.y,r:240,life:1.1,col:'#7dffe6'});play('Evolution_Success',.45,.2)}catch{}
  r.zoneBan={t:r.t+4.2,name:zn,n:i+2};r.fmNext=Math.max(r.fmNext||0,r.t+14)}
function routeTick(dt){const r=R;if(!r||drill)return;if(!r.route){routeMake(r);return}
  if(r.zoneBan&&r.t>=r.zoneBan.t&&mode==='play'){const z=r.zoneBan;r.zoneBan=null;try{qBanner(L(`제 ${z.n} 구역 · ${z.name[0]}`,`Sector ${z.n} · ${z.name[1]}`),r.route.i>=RT_N?L('항로 끝 — 리프트 핵이 눈앞입니다','End of the route — the rift core is ahead'):L('다음 비콘으로 전진하세요','Push on to the next beacon'),RT_TINT[Math.min(RT_TINT.length-1,z.n-1)],3.4)}catch{}}
  if(!rtActive(r))return;const p=r.p,b=rtNext(r);
  /* 최종 보스 약화 적용 (보스 등장 후 1번) */
  if(r.boss&&r.routeCut&&!r.routeCutDone){const e=r.foes.find(f=>f.b&&f.hp>0);if(e){r.routeCutDone=true;e.hp*=1-r.routeCut;e.max*=1-r.routeCut}}
  /* 보급 포드 줍기 */
  for(const q of r.route.props)if(q.k==='pod'&&!q.used&&Math.abs(q.x-p.x)<40&&Math.abs(q.y-p.y)<40){q.used=true;const g=Math.round(25+r.t*.05);r.earned=(r.earned||0)+g;for(let k=0;k<5;k++)drop(q.x+rtRnd(-30,30),q.y+rtRnd(-30,30),Math.random()<.6?1:0);r.notice=L(`보급 포드 회수 · 골드 +${g} ₿`,`Supply pod · +${g} ₿`);r.until=r.t+3;try{play('Chest_Open',.3,.2)}catch{}}
  if(!b)return;const d=Math.hypot(b.x-p.x,b.y-p.y);
  /* 비콘 수비대: 가까이 가면 한 번 */
  if(d<620&&!b.guard){b.guard=true;const n=isMob()?5:8;for(let k=0;k<n;k++){const n0=r.foes.length;spawn3(0);if(r.foes.length>n0){const e=r.foes.at(-1),a=k/n*T;e.x=b.x+Math.cos(a)*120;e.y=b.y+Math.sin(a)*120;e.hp*=1.25;e.max=e.hp}}r.notice=L('비콘 수비대 포착 — 돌파하세요','Beacon guard ahead — break through');r.until=r.t+3}
  if(d<RT_R)rtLight(r,b,r.route.i)}
/* ---- 월드에 그리기: 구조물 · 비콘 · 다음 비콘까지 점선 ---- */
function routeDraw(){const r=R;if(!r||!r.route||!rtActive(r))return;const p=r.p,t=r.t,vz=VZ||1,hw=W/2/vz+140,hh=H/2/vz+140,rt=r.route;
  for(const q of rt.props){if(Math.abs(q.x-p.x)>hw||Math.abs(q.y-p.y)>hh||q.used)continue;const bob=q.k==='pod'?Math.sin(t*2+q.x)*3:0;
    if(!waDraw(q.k,q.x,q.y+bob,q.k==='dock'?q.s*1.7:q.s,q.k==='pod'?0:q.rot+(q.k==='sat'?t*.05:0),q.k==='pod'?1:.9)){c.save();c.globalAlpha=.5;c.strokeStyle=q.k==='crystal'?'#4ff0d0':q.k==='pod'?'#ffd24a':'#6c7a94';c.lineWidth=2;c.beginPath();c.arc(q.x,q.y,q.s*.3,0,T);c.stroke();c.restore()}
    if(q.k==='pod'){c.save();c.globalAlpha=.5+.4*Math.sin(t*6);c.fillStyle='#ffd24a';c.beginPath();c.arc(q.x,q.y-q.s*.32+bob,3,0,T);c.fill();c.restore()}}
  rt.pts.forEach((b,i)=>{if(Math.abs(b.x-p.x)>hw+100||Math.abs(b.y-p.y)>hh+100)return;const cur=i===rt.i;c.save();
    if(cur){c.globalAlpha=.35+.2*Math.sin(t*3);c.strokeStyle='#7dffe6';c.lineWidth=3;c.setLineDash([10,9]);c.lineDashOffset=-t*26;c.beginPath();c.arc(b.x,b.y,RT_R,0,T);c.stroke();c.setLineDash([])}
    c.globalAlpha=1;if(!waDraw(b.lit?'beaconOn':'beaconOff',b.x,b.y,cur?132:118)){c.fillStyle=b.lit?'#7dffe6':'#31455f';c.strokeStyle='#0b1320';c.lineWidth=3;c.beginPath();for(let k=0;k<6;k++){const a=k/6*T+.52;k?c.lineTo(b.x+Math.cos(a)*34,b.y+Math.sin(a)*34):c.moveTo(b.x+Math.cos(a)*34,b.y+Math.sin(a)*34)}c.closePath();c.fill();c.stroke()}
    if(b.lit){c.globalCompositeOperation='lighter';const g=c.createRadialGradient(b.x,b.y,4,b.x,b.y,150);g.addColorStop(0,'rgba(125,255,230,.35)');g.addColorStop(1,'rgba(125,255,230,0)');c.fillStyle=g;c.beginPath();c.arc(b.x,b.y,150,0,T);c.fill()}
    else if(cur){c.fillStyle='#061226cc';c.beginPath();c.roundRect(b.x-58,b.y-96,116,22,11);c.fill();c.fillStyle='#bffff3';c.font='900 12px system-ui';c.textAlign='center';c.fillText(`${RT_ICON[b.type]} ${L({supply:'보급 비콘',armory:'무기고 비콘',vault:'금고 비콘',core:'핵 관측 비콘'}[b.type],{supply:'Supply beacon',armory:'Armory beacon',vault:'Vault beacon',core:'Core beacon'}[b.type])}`,b.x,b.y-81)}
    c.restore()});
  const b=rtNext(r);if(b){const dx=b.x-p.x,dy=b.y-p.y,d=Math.hypot(dx,dy);if(d>160){const a=Math.atan2(dy,dx),L0=70,L1=Math.min(d-RT_R,330);c.save();c.strokeStyle='#7dffe6';c.globalAlpha=.3;c.lineWidth=3;c.setLineDash([4,14]);c.lineDashOffset=-t*40;c.beginPath();c.moveTo(p.x+Math.cos(a)*L0,p.y+Math.sin(a)*L0);c.lineTo(p.x+Math.cos(a)*L1,p.y+Math.sin(a)*L1);c.stroke();c.restore()}}}
/* ---- 화면(HUD): 구역 색조 · 가장자리 화살표 · 항로 막대 ---- */
function routeHud(){const r=R;if(!r||!r.route||mode!=='play'&&mode!=='pause')return;if(!rtActive(r))return;const rt=r.route,p=r.p,mob=isMob(),z=rtZone(r);
  c.save();if(mob){c.globalAlpha=.05}else{c.globalCompositeOperation='soft-light';c.globalAlpha=OPTS.calm?.1:.16}c.fillStyle=RT_TINT[z];c.fillRect(0,0,W,H);c.restore();
  const b=rtNext(r);if(b){try{edgeMark(b,'#7dffe6',RT_ICON[b.type])}catch{}}
  /* 아래쪽 항로 막대 */
  const bw=mob?170:250,x0=W/2-bw/2,y=H-(mob?14:20);c.save();c.globalAlpha=.9;c.fillStyle='#061226aa';c.beginPath();c.roundRect(x0-14,y-13,bw+28,24,12);c.fill();
  c.strokeStyle='#2b4a66';c.lineWidth=3;c.beginPath();c.moveTo(x0,y);c.lineTo(x0+bw,y);c.stroke();
  let prog=rt.i;if(b){const a=rt.i?rt.pts[rt.i-1]:{x:rt.x0,y:rt.y0},seg=Math.hypot(b.x-a.x,b.y-a.y)||1,d=Math.hypot(b.x-p.x,b.y-p.y);prog=rt.i+cl(1-d/seg,0,.97)}
  c.strokeStyle='#7dffe6';c.beginPath();c.moveTo(x0,y);c.lineTo(x0+bw*prog/RT_N,y);c.stroke();
  for(let i=0;i<RT_N;i++){const x=x0+bw*(i+1)/RT_N;c.fillStyle=rt.pts[i].lit?'#7dffe6':'#0b1a2c';c.strokeStyle=rt.pts[i].lit?'#eafffb':'#4c6a88';c.lineWidth=2;c.beginPath();c.arc(x,y,i===RT_N-1?6:4.5,0,T);c.fill();c.stroke()}
  const sx=x0+bw*prog/RT_N;c.fillStyle='#fff';c.beginPath();c.moveTo(sx+7,y);c.lineTo(sx-4,y-5);c.lineTo(sx-4,y+5);c.closePath();c.fill();
  c.font=`bold ${mob?10:11}px system-ui`;c.textAlign='center';c.fillStyle='#bfe9ff';c.fillText(b?L(`제 ${z+1} 구역 · 다음 비콘 ${Math.round(Math.hypot(b.x-p.x,b.y-p.y)/10)}m`,`Sector ${z+1} · next beacon ${Math.round(Math.hypot(b.x-p.x,b.y-p.y)/10)}m`):L('항로 완주 · 리프트 핵','Route complete · rift core'),W/2,y-17);c.restore()}
/* ---- 🗺 지도 ---- */
function routeMap(){const r=R;if(!r||!r.route||mode!=='play')return;mode='pause';keys.clear();const rt=r.route,p=r.p;const d=modal(L('🗺 항로 지도','🗺 Route map'),'');const pp=d.querySelector('p');if(pp)pp.remove();
  const cw=Math.min(560,Math.round(innerWidth*.8)),ch=Math.min(360,Math.round(innerHeight*.58));const cv=document.createElement('canvas');cv.width=cw*2;cv.height=ch*2;cv.style.cssText=`width:${cw}px;height:${ch}px;display:block;margin:4px auto;border-radius:12px;border:1px solid #2f5a7a;background:#050b18`;d.append(cv);const g=cv.getContext('2d');g.scale(2,2);
  const all=[{x:rt.x0,y:rt.y0},...rt.pts,{x:p.x,y:p.y}],minx=Math.min(...all.map(a=>a.x))-300,maxx=Math.max(...all.map(a=>a.x))+300,miny=Math.min(...all.map(a=>a.y))-300,maxy=Math.max(...all.map(a=>a.y))+300,sc=Math.min(cw/(maxx-minx),ch/(maxy-miny)),ox=(cw-(maxx-minx)*sc)/2,oy=(ch-(maxy-miny)*sc)/2,X=x=>ox+(x-minx)*sc,Y=y=>oy+(y-miny)*sc;
  /* 구역 띠 */
  rt.pts.forEach((b,i)=>{const a=i?rt.pts[i-1]:{x:rt.x0,y:rt.y0};g.strokeStyle=RT_TINT[i]+'55';g.lineWidth=Math.max(18,620*sc);g.lineCap='round';g.beginPath();g.moveTo(X(a.x),Y(a.y));g.lineTo(X(b.x),Y(b.y));g.stroke()});
  g.setLineDash([5,5]);g.strokeStyle='#7dffe6';g.lineWidth=1.5;g.beginPath();g.moveTo(X(rt.x0),Y(rt.y0));rt.pts.forEach(b=>g.lineTo(X(b.x),Y(b.y)));g.stroke();g.setLineDash([]);
  for(const q of rt.props){if(q.used)continue;g.fillStyle=q.k==='pod'?'#ffd24a':q.k==='crystal'?'#4ff0d0aa':'#7f8ba3aa';g.fillRect(X(q.x)-1.5,Y(q.y)-1.5,3,3)}
  for(const v of r.sites||[])if(!v.used){g.fillStyle='#ff9ae0';g.beginPath();g.arc(X(v.x),Y(v.y),2.5,0,T);g.fill()}
  for(const v of r.loot||[])if(v.k===5){g.fillStyle='#ffd24a';g.fillRect(X(v.x)-3,Y(v.y)-3,6,6)}
  rt.pts.forEach((b,i)=>{g.fillStyle=b.lit?'#7dffe6':'#0b1a2c';g.strokeStyle=i===rt.i?'#fff':'#7dffe6';g.lineWidth=i===rt.i?2.5:1.5;g.beginPath();g.arc(X(b.x),Y(b.y),9,0,T);g.fill();g.stroke();g.fillStyle=b.lit?'#04121a':'#bffff3';g.font='900 10px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(RT_ICON[b.type],X(b.x),Y(b.y)+.5);g.textBaseline='alphabetic';g.fillStyle='#9fb6d4';g.font='10px system-ui';g.fillText(L(RT_ZONES[i+1][0],RT_ZONES[i+1][1]),X(b.x),Y(b.y)+22)});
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
