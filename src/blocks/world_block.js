/* ===== WORLD PATCH : 성계별 배경·타일 세트 · 적 도감 시트 연결 · 보스 공격 패턴(예고→강공→약점) · 포위 이동 ===== */
/* --- 배경 세트: 배경 아트(a1~a9) + 타일(t1~t9). 출격 때 성계 후보 중 하나를 뽑아 R.bgSet에 저장(이어하기에서도 유지) --- */
const STAGE_SETS=[ // [배경, 타일]
  [['classic',null],['a1','t1'],['a1','t6']],   // 1 유리 궤도: 청록 수정 잔해
  [['a3','t3'],['a4','t8']],                     // 2 이온 폭풍: 소용돌이 성운·전기 고리
  [['a8','t5'],['a6','t2']],                     // 3 심연의 눈: 블랙홀·보라 행성
  [['a7','t6'],['a7','t1']],                     // 4 수정 묘지: 얼음 수정 암초
  [['a2','t4'],['a2','t9']],                     // 5 연성 용광로: 주황 채굴장·용암 암석
  [['a9','t7'],['a5','t9']]];                    // 6 무광 왕좌: 녹색 폐허·붉은 균열
function pickBgSet(r){const c=STAGE_SETS[r.stage]||STAGE_SETS[0];let h=0;for(const ch of String(r.runId||''))h=(h*31+ch.charCodeAt(0))>>>0;return c[(r.runId?h:Math.floor(rand(c.length)))%c.length]}
{const base=launch;launch=function(t){base(t);if(R&&!R.bgSet){R.bgSet=pickBgSet(R);stamp()}}}
const bgCache={};
function hasBgSet(r){if(!r.bgSet)r.bgSet=pickBgSet(r);const k=r.bgSet[0];return k!=='classic'&&!!(ART2_IMG.bg3&&ART2_IMG.bg3[k])}
function mirrorPat(k){if(bgCache[k])return bgCache[k];const im=ART2_IMG.bg3&&ART2_IMG.bg3[k];if(!im)return null;const w=im.width,h=im.height,cv=document.createElement('canvas');cv.width=w*2;cv.height=h*2;const x=cv.getContext('2d');
  for(const [sx,sy] of [[1,1],[-1,1],[1,-1],[-1,-1]]){x.save();x.translate(sx<0?w*2:0,sy<0?h*2:0);x.scale(sx,sy);x.drawImage(im,0,0);x.restore()} // 상하좌우 반사 → 이음매 없는 반복
  return bgCache[k]={pat:c.createPattern(cv,'repeat'),w:w*2,h:h*2}}
{const base=paintBg;paintBg=function(ox,oy){const r=R;if(r&&!r.bgSet)r.bgSet=pickBgSet(r);const set=r&&r.bgSet;if(!set||set[0]==='classic')return base(ox,oy);
  const far=mirrorPat(set[0]),near=set[1]&&mirrorPat(set[1]);if(!far)return base(ox,oy);
  c.save();const s1=1.35;c.scale(s1,s1);c.translate(-mod(ox*.32/s1,far.w),-mod(oy*.32/s1,far.h));c.fillStyle=far.pat;c.fillRect(0,0,W/s1+far.w,H/s1+far.h);c.restore();
  if(near){c.save();c.globalAlpha=.28;c.globalCompositeOperation='screen';c.translate(-mod(ox*.6,near.w),-mod(oy*.6,near.h));c.fillStyle=near.pat;c.fillRect(0,0,W+near.w,H+near.h);c.restore()}
  c.save();c.fillStyle='rgba(4,8,18,.34)';c.fillRect(0,0,W,H);c.restore()}}  // 적·탄이 잘 보이도록 살짝 어둡게
/* --- 적 도감 시트 → 게임 역할 --- */
const BOSS_ART=[null,'neon','rift','driller','queen','venom'];          // 1성계는 기존 집게발 보스 유지
const BOSS_WIND={neon:'neon_wind',driller:'driller_wind',venom:'venom_wind'};
const NK_ART={laser:'laser',missile:'missile',fog:'fog',flame:'flame',gatling:'gatling',knight:'knight'};
const foe3=k=>ART2_IMG.foe3&&ART2_IMG.foe3[k];
function drawSheet(k,e,p,h,face=true){const im=foe3(k);if(!im)return false;const a=Math.atan2(p.y-e.y,p.x-e.x);c.save();c.translate(e.x,e.y);if(face)c.rotate(a-Math.PI/2);  // 시트 그림은 아래(+y)가 정면
  const s=h/im.height;c.drawImage(im,-im.width*s/2,-im.height*s/2,im.width*s,im.height*s);if(e.flash>0){c.globalCompositeOperation='lighter';c.globalAlpha=.5;c.drawImage(im,-im.width*s/2,-im.height*s/2,im.width*s,im.height*s)}c.restore();return true}
{const base=drawFoeArt;drawFoeArt=function(e,p){const r=R;
  if(e.b&&r&&r.stage>0&&BOSS_ART[r.stage]){const k=BOSS_ART[r.stage],wind=e.ai&&e.ai.ph==='wind'&&BOSS_WIND[k];if(drawSheet(wind&&foe3(wind)?wind:k,e,p,e.r*3.6))return true}
  if(e.m&&(e.escort||(r&&r.stage===4))&&drawSheet('breaker',e,p,e.r*3.1))return true;
  if(e.role==='warden'&&foe3('warden')){e.born??=r.t;const age=r.t-e.born;if(age<1.6){c.save();c.globalAlpha=1-age/1.6;c.strokeStyle='#7ff5d2';c.lineWidth=3;c.beginPath();c.arc(e.x,e.y,e.r*(1+3*(1-cl(age/1.4,0,1))),0,T);c.stroke();c.restore()}
    const g=.35+.65*cl(age/1.4,0,1);return drawSheet('warden',e,p,e.r*3*g,false)}
  if(e.nk&&NK_ART[e.nk]&&foe3(NK_ART[e.nk])){const ok=drawSheet(NK_ART[e.nk],e,p,e.r*2.8);if(ok&&e.st==='aim'){c.save();c.strokeStyle=NK[e.nk].col;c.lineWidth=2;c.globalAlpha=.6+.4*Math.sin(r.t*30);c.beginPath();c.arc(e.x,e.y,e.r*1.5,0,T);c.stroke();c.restore()}
    if(ok&&e.nk==='gatling'&&e.st==='reload'){c.save();c.strokeStyle='#ffd84a';c.lineWidth=3;c.beginPath();c.arc(e.x,e.y,e.r+8,-Math.PI/2,-Math.PI/2+T*(1-e.tt/2.6));c.stroke();c.restore()}if(ok)return true}
  return base(e,p)}}
/* --- 보스 크기: 2~6성계 보스는 시트 그림 크기에 맞춰 충돌 범위도 키움(1성계는 기존 그대로) --- */
{const base=spawn3;spawn3=function(type=0){base(type);const r=R;if(!r)return;const e=r.foes.at(-1);if(type===2&&r.stage>0)e.r=40;if(e.nk)e.role='swarm'}}
/* --- 보스 공격 패턴: 예고(1.3초) → 강공 → 약점 노출(2.6초, 받는 피해 ×1.6). 기존 탄막은 예고·약점 동안 멈춤 --- */
const BOSS_PAT=[['slam','ring'],['dash','ring'],['ring','slam'],['dash','slam'],['slam','dash'],['ring','fog']];
function bossAI(e,dt){const r=R,p=r.p,ai=e.ai??={ph:'idle',t:4,n:0};ai.t-=dt;
  if(ai.ph==='idle'){e.weak=0;if(ai.t<=0){ai.kind=(BOSS_PAT[r.stage]||BOSS_PAT[0])[ai.n++%2];ai.ph='wind';ai.t=1.3;ai.ang=Math.atan2(p.y-e.y,p.x-e.x);ai.s0=e.s||ai.s0;e.s=0;sfx('alert');
    if(ai.kind==='slam'){r.marks??=[];for(let k=0;k<3;k++){const a=rand(T),d=k?70+rand(90):0;r.marks.push({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d,t:1.3,rad:72})}}}}
  else if(ai.ph==='wind'){r.volley=Math.max(r.volley,.6);if(ai.t<=0){ai.ph='strike';ai.t=ai.kind==='dash'?.75:.15;
    if(ai.kind==='ring'){const n=24;for(let k=0;k<n;k++){const a=k*T/n+(ai.n%2)*T/(2*n);r.haz.push({x:e.x,y:e.y,dx:Math.cos(a)*170,dy:Math.sin(a)*170,life:4.5,kind:'mage'})}}
    if(ai.kind==='fog'){r.fogs??=[];for(let k=0;k<4;k++){const a=rand(T),d=90+rand(150);r.fogs.push({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d,rad:78,born:r.t-.6,life:6})}}
    play('Boss_Alert',.4,.5)}}
  else if(ai.ph==='strike'){if(ai.kind==='dash'){e.x+=Math.cos(ai.ang)*560*dt;e.y+=Math.sin(ai.ang)*560*dt;if(distance(e,p)<e.r+12)pHit(26,L('보스 돌진','Boss charge'))}if(ai.t<=0){ai.ph='recover';ai.t=2.6}}
  else if(ai.ph==='recover'){e.weak=ai.t;r.volley=Math.max(r.volley,.6);if(ai.t<=0){ai.ph='idle';ai.t=4.5+rand(2);e.weak=0;e.s=ai.s0||76}}}
{const base=hit;hit=function(e,n,...a){if(e&&e.b&&e.weak>0)n*=1.6;return base(e,n,...a)}}
function bossTele(){const r=R;if(!r)return;const b=r.foes.find(e=>e.b&&e.hp>0&&e.ai);if(!b)return;const ai=b.ai;c.save();
  if(ai.ph==='wind'){const u=1-ai.t/1.3;if(ai.kind==='dash'){c.translate(b.x,b.y);c.rotate(ai.ang);c.globalAlpha=.18+.22*u;c.fillStyle='#ff3b5c';c.fillRect(0,-b.r,440,b.r*2);c.globalAlpha=.9;c.strokeStyle='#ff9aae';c.setLineDash([10,7]);c.strokeRect(0,-b.r,440,b.r*2);c.setLineDash([])}
    else if(ai.kind==='ring'||ai.kind==='fog'){c.globalAlpha=.85;c.strokeStyle=ai.kind==='fog'?'#7dff6a':'#c98bff';c.lineWidth=3;c.setLineDash([8,6]);c.beginPath();c.arc(b.x,b.y,b.r+20+150*u,0,T);c.stroke();c.setLineDash([])}}
  c.restore();
  if(ai.ph==='recover'){c.save();c.globalAlpha=.55+.4*Math.sin(r.t*12);c.strokeStyle='#ffe066';c.lineWidth=4;c.beginPath();c.arc(b.x,b.y,b.r*1.25,0,T);c.stroke();c.globalAlpha=1;c.fillStyle='#ffe066';c.font='bold 13px system-ui';c.textAlign='center';c.fillText(L('약점 노출 · 피해 ×1.6','WEAK POINT · damage ×1.6'),b.x,b.y-b.r*1.6);c.restore()}}
/* --- 포위 이동: 약 35%는 뒤에서 압박(현재 위치 추적), 나머지는 좌·우 무리로 나뉘어 기체의 예상 도착 지점 옆으로 비스듬히 끼어듦.
       가까워질수록 옆 간격을 좁히되(회피 틈 유지) 순간이동 없음. 기체가 움직이는 동안 새 적은 화면 밖 앞·옆쪽에 더 많이 생성 --- */
function steer(e,p,d){const r=R;if(e.b||e.m||e.legend||e.nk||e.flee||e.role==='mage'||e.role==='ember'||e.role==='bomb')return p;
  if(e.grp==null){const u=Math.random();e.grp=u<.35?0:u<.675?1:-1;e.lat=130+Math.random()*110}
  const v=r.pv||{x:0,y:0},sp=Math.hypot(v.x,v.y);if(!e.grp||sp<50||d<90)return p;
  const ux=v.x/sp,uy=v.y/sp,nx=-uy,ny=ux,rx=e.x-p.x,ry=e.y-p.y,along=rx*ux+ry*uy,side=e.grp*e.lat*Math.min(1,(d-90)/160);
  if(along<-60)return {x:p.x+ux*40+nx*side,y:p.y+uy*40+ny*side};                       // 뒤쪽 옆 무리: 각자 좌·우 차선을 따라 V자로 올라옴
  const lead=Math.min(1.6,d/Math.max(40,Math.abs(e.s)))*sp*.85,k=Math.min(1,(d-90)/360);  // 앞·옆 무리: 예상 도착 지점 옆으로 끼어듦
  return {x:p.x+ux*lead+nx*side*k,y:p.y+uy*lead+ny*side*k}}
{const base=spawn3;spawn3=function(type=0){base(type);const r=R;if(!r||type!==0||drill)return;const e=r.foes.at(-1),v=r.pv||{x:0,y:0},sp=Math.hypot(v.x,v.y);if(sp<60||e.nk==='knight')return;
  const h=Math.atan2(v.y,v.x),u=Math.random(),off=u<.4?(Math.random()-.5)*1.6:u<.8?(Math.random()<.5?-1:1)*(1+Math.random()*.9):Math.PI+(Math.random()-.5)*1.4,a=h+off;
  const ra=Math.min((W/2+25)/Math.max(.001,Math.abs(Math.cos(a))),(H/2+25)/Math.max(.001,Math.abs(Math.sin(a))));e.x=r.p.x+Math.cos(a)*ra;e.y=r.p.y+Math.sin(a)*ra}}
function worldTick(dt){const r=R,p=r.p;if(r.lpx!=null&&dt>0){const vx=(p.x-r.lpx)/dt,vy=(p.y-r.lpy)/dt,a=Math.min(1,dt*6);r.pv={x:(r.pv?r.pv.x:0)*(1-a)+vx*a,y:(r.pv?r.pv.y:0)*(1-a)+vy*a}}r.lpx=p.x;r.lpy=p.y;
  const b=r.foes.find(e=>e.b&&e.hp>0);if(b&&!drill)bossAI(b,dt)}
/* ===== END WORLD PATCH ===== */
