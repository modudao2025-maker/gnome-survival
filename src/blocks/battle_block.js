/* ===== BATTLE PATCH : 무기 범위 성장 · 진화 보급 · 보스전 개편 · 특수 적 외형 · 신규 적 6종 · 보스 BGM 슬롯 ===== */
/* --- 무기 실제 판정 폭/반경 (그림과 판정을 같은 값으로 사용) --- */
const beamW=(v,ev)=>ev?24+1.6*v:3+2.4*(v-1);           // 펄서 창: Lv1 3 → Lv10 24.6 → 진화 40+
const wellR=(v,ev)=>ev?100+4*(v-10):48+5.5*v;          // 사건지평선 균열 반경: Lv1 53 → Lv10 103
const novaR=(v,ev)=>(ev?130:60)+v*7;                   // 코로나 폭발 반경
const harpoonW=(v,ev)=>ev?30+v:6+2.6*v;                // 혜성 작살 폭
const sickleR=v=>36+2.5*v,cryoR=(v,ev)=>ev?110+3*v:50+5*v,scatter=(v,ev)=>({rad:ev?240+4*v:130+9*v,cos:ev?.5:.8-.025*v});
/* --- 진화 보급: 짝 액세서리 지도 배치(약 70초마다), 진화 준비 시 상자 반복 보급(쿨다운 25초) --- */
function pairAcc(){const r=R,c0=[];for(const [w,a,e] of formula){if(a<0||a===PHX||r.lv[e]||!r.lv[w]||r.lv[a])continue;c0.push(a)}return c0}
function supplyTick(){const r=R;if(drill||r.ended)return;r.accT??=75;r.chestT??=0;
  if(r.t>=r.accT){r.accT=r.t+70;const accOwned=ACC.filter(i=>r.lv[i]>0).length,onMap=new Set(r.sites.filter(s=>!s.used&&s.id>=0).map(s=>s.id));
    let pool=pairAcc().filter(i=>!onMap.has(i));if(!pool.length)pool=ACC.filter(i=>i!==PHX&&!r.lv[i]&&!onMap.has(i));
    if(accOwned<5&&pool.length&&r.sites.filter(s=>!s.used&&s.id>=0&&isAcc(s.id)&&distance(s,r.p)<700).length<3){const id=pool[Math.floor(rand(pool.length))],a=rand(T),d=300+rand(220);r.sites.push({id,x:r.p.x+Math.cos(a)*d,y:r.p.y+Math.sin(a)*d,used:false,fresh:r.t});
      warn(`액세서리 신호: ${names[id][0]}`,`Accessory signal: ${names[id][1]}`);}}
  if(eligible().length&&r.t>=r.chestT&&!r.sites.some(s=>!s.used&&s.id<0&&distance(s,r.p)<700)&&!r.loot.some(v=>v.k===5&&distance(v,r.p)<700)){r.chestT=r.t+25;const a=(r.angle??-Math.PI/2);r.sites.push({id:-1,x:r.p.x+Math.cos(a)*170,y:r.p.y+Math.sin(a)*170,used:false});warn('진화 보급 상자 출현 · 기수 방향','Evolution supply vault ahead')}}
/* --- 보스전: 등장 예고 → 일반 유입 크게 감소 + 쌓인 잡몹 철수, 정예 부하 최대 3 --- */
const bossFight=()=>!!R&&!!R.foes.find(e=>e.b&&e.hp>0);
function bossTick(dt){const r=R,boss=r.foes.find(e=>e.b&&e.hp>0);
  if(!r.boss&&!drill&&r.t>=bossT()-6&&!r.bossWarned){r.bossWarned=true;warn('최종 보스 접근 — 주변 무리가 물러납니다','Final boss approaching — the swarm pulls back');play('Boss_Alert',.55,1)}
  if(r.bossWarned&&!r.bossDown&&!drill){for(const e of r.foes){if(e.b||e.m||e.legend||e.nk==='knight'||e.escort)continue;if(!e.flee){e.flee=1;e.s=-Math.abs(e.s)*1.35}}
    r.foes=r.foes.filter(e=>!(e.flee&&distance(e,r.p)>560))}
  if(boss){boss.escortT=(boss.escortT??1.5)-dt;const alive=r.foes.filter(e=>e.escort&&e.hp>0).length;if(boss.escortT<=0&&alive<3){boss.escortT=22;for(let i=alive;i<Math.min(3,alive+2);i++){spawn3(1);const e=r.foes.at(-1);e.escort=1;e.hp=e.max=Math.round(e.max*.55);const a=rand(T);e.x=boss.x+Math.cos(a)*90;e.y=boss.y+Math.sin(a)*90}warn('보스가 정예 부하를 호출','The boss calls its elite guard')}}
  if(r.bossDown&&r.foes.some(e=>e.flee)){for(const e of r.foes)if(e.flee){e.flee=0;e.s=Math.abs(e.s)/1.35}}}
/* --- 음악표: 웹 빌드 때 assets/music/ 파일이 있으면 채워짐(일반곡 1~5성계, 보스곡 1~6성계, 경고곡). 6성계 일반곡은 기존 곡 유지. 보너스곡은 보관만(표에 없음) --- */
const mOK=k=>!!MUSIC_MAP[k]&&!MUSIC_BAD[k];
const bossFightNow=()=>!!R&&!!R.foes.find(e=>e.b&&e.hp>0);
function alertOn(){const r=R;return !!r&&!drill&&!r.boss&&!r.ended&&r.t>=bossT()-60&&r.t<bossT()}   // 본편(및 예전 30분 진행)의 보스 등장 1분 전 · 훈련 제외
const alertOffset=()=>Math.max(0,R.t-(bossT()-60));
function stageMusic(s){return s<6&&mOK('bgm'+(s+1))?'bgm'+(s+1):(STAGE_MUSIC[s]||'mining')}
function musicWant(){const s=R.stage;if(bossFightNow())return mOK('boss'+(s+1))?'boss'+(s+1):stageMusic(s);if(alertOn()&&mOK('alert'))return 'alert';return stageMusic(s)}
/* 경고 배너: 캔버스에 그림(DOM 아님 → 터치를 가로채지 않음). 처음 3초만 은은히 점멸, 이후 얇은 카운트다운 막대. 위치는 타이머·체력·알림 줄 아래 */
function alertBanner(){const r=R;if(!alertOn())return;const k=r.t-(bossT()-60),rem=bossT()-r.t,y=isMob()?86:64;c.save();c.textAlign='center';
  if(k<3){const a=.22+.3*(.5+.5*Math.cos(k*Math.PI*2*1.3));c.globalAlpha=a;const g=c.createLinearGradient(0,0,W,0);g.addColorStop(0,'#ff2d5500');g.addColorStop(.2,'#ff2d55');g.addColorStop(.8,'#ff2d55');g.addColorStop(1,'#ff2d5500');c.fillStyle=g;c.fillRect(0,y,W,20);
    c.globalAlpha=Math.min(1,a+.35);c.fillStyle='#fff';c.font='bold 13px system-ui';c.fillText(L('WARNING · 보스 접근 중','WARNING · Boss approaching'),W/2,y+14)}
  else{const w=W*.5*rem/57;c.globalAlpha=.75;c.fillStyle='#ff4d6d';c.fillRect(W/2-w/2,y+2,w,3);c.globalAlpha=.8;c.font='bold 10px system-ui';c.fillStyle='#ffb3c1';c.fillText('WARNING '+clock(Math.ceil(rem)),W/2,y+16)}
  c.restore()}
/* --- 특수 적 외형: 정박 감시자(닻 등대) · 종말 특이점(강착원반 블랙홀) · 붕괴 특이점(갈라진 적색 핵) + 등장 연출 --- */
function legendDraw(e,p){const r=R;e.born??=r.t;const age=r.t-e.born,grow=cl(age/1.4,0,1),R0=e.r;c.save();c.translate(e.x,e.y);
  if(age<1.6){c.globalAlpha=1-age/1.6;c.strokeStyle=e.superHole?'#ff6a3d':e.role==='hole'?'#b48bff':'#7ff5d2';c.lineWidth=3;c.beginPath();c.arc(0,0,R0*(1+3*(1-grow)),0,T);c.stroke();c.globalAlpha=1}
  c.scale(.35+.65*grow,.35+.65*grow);
  if(e.role==='warden'){c.rotate(r.t*.6);c.strokeStyle='#7ff5d2';c.lineWidth=3;for(let k=0;k<3;k++){c.rotate(T/3);c.beginPath();c.moveTo(0,-R0*1.5);c.lineTo(R0*.3,-R0*.6);c.lineTo(-R0*.3,-R0*.6);c.closePath();c.stroke()}
    c.rotate(-r.t*1.2);c.fillStyle='#0f2a33';c.strokeStyle='#bffff0';c.beginPath();for(let k=0;k<6;k++){const a=k*T/6;c.lineTo(Math.cos(a)*R0,Math.sin(a)*R0)}c.closePath();c.fill();c.stroke();
    c.fillStyle='#7ff5d2';c.beginPath();c.arc(0,0,R0*.38+Math.sin(r.t*5)*2,0,T);c.fill();c.strokeStyle='#7ff5d266';c.setLineDash([6,6]);c.beginPath();c.arc(0,0,R0*2.2,0,T);c.stroke();c.setLineDash([])}
  else if(e.superHole){const R1=R0*1.1;c.rotate(r.t*1.8);const g=c.createRadialGradient(0,0,4,0,0,R1*1.5);g.addColorStop(0,'#fff3d6');g.addColorStop(.25,'#ff6a3d');g.addColorStop(.6,'#7a0f10');g.addColorStop(1,'#7a0f1000');c.fillStyle=g;c.beginPath();c.arc(0,0,R1*1.5,0,T);c.fill();
    c.strokeStyle='#ffd0a0';c.lineWidth=2.5;for(let k=0;k<9;k++){const a=k*T/9+Math.sin(r.t*3+k)*.2;c.beginPath();c.moveTo(Math.cos(a)*R1*.3,Math.sin(a)*R1*.3);c.lineTo(Math.cos(a+.15)*R1*.75,Math.sin(a+.15)*R1*.75);c.lineTo(Math.cos(a-.05)*R1*1.25,Math.sin(a-.05)*R1*1.25);c.stroke()}
    c.fillStyle='#1a0000';c.beginPath();c.arc(0,0,R1*.28,0,T);c.fill()}
  else{const R1=R0;c.rotate(r.t*.9);c.fillStyle='#000';c.beginPath();c.arc(0,0,R1*.62,0,T);c.fill();
    for(let k=0;k<3;k++){c.strokeStyle=['#b48bff','#e3c8ff','#6d3fd8'][k];c.lineWidth=[6,2,3][k];c.beginPath();c.ellipse(0,0,R1*(1.25+.18*k),R1*(.42+.06*k),.35,0,T);c.stroke()}
    c.strokeStyle='#ffffff55';c.lineWidth=1.5;c.beginPath();c.arc(0,0,R1*.72,0,T);c.stroke()}
  c.restore();return true}
{const base=drawFoeArt;drawFoeArt=function(e,p){if(e.role==='warden'||e.role==='hole')return legendDraw(e,p);if(e.nk)return nkDraw(e,p);return base(e,p)}}
/* --- 신규 적 6종: 공격 전 반드시 보이는 신호, 그림 크기 = 충돌 범위 --- */
const NK={laser:{t:300,r:13,hp:5,col:'#ff4d6d',range:[260,330]},missile:{t:420,r:13,hp:5,col:'#ffb347',range:[300,380]},fog:{t:540,r:14,hp:6,col:'#7dff6a',range:[120,200]},flame:{t:240,r:15,hp:7,col:'#ff7a1a',range:[110,150]},gatling:{t:780,r:14,hp:6,col:'#ffd84a',range:[220,300]},knight:{t:480,r:26,hp:40,col:'#c8d6ff'}};
function pHit(n,src,ignoreInv=false,inv=1){const r=R,p=r.p;if(p.hp<=0||p.inv>(ignoreInv?1.5:0))return false;/* 지속 피해는 짧은 피격 무적은 무시하지만 보호막·부활 무적은 존중 */p.hp=Math.max(0,p.hp-n);if(!ignoreInv)p.inv=inv;dmgLog(src,n);sfx('hurt');return true}
{const base=spawn3;spawn3=function(type=0){base(type);const r=R;if(type!==0||drill||!r||bossFight()||r.bossWarned&&!r.bossDown)return;const e=r.foes.at(-1),t=r.t;
  if(t>=NK.knight.t&&r.foes.filter(o=>o.nk==='knight').length<2&&(r.knightT??0)<=t){r.knightT=t+55;nkMake(e,'knight');return}
  const kinds=['laser','missile','fog','flame','gatling'].filter(k=>t>=NK[k].t);if(kinds.length&&r.foes.filter(o=>o.nk&&o.nk!=='knight').length<6&&Math.random()<.045+.015*kinds.length){const pool=kinds.includes('flame')?kinds.concat(['flame','flame']):kinds;nkMake(e,pool[Math.floor(rand(pool.length))])}}}
function nkMake(e,k){const d=NK[k],f=prog(R.t);e.nk=k;e.r=d.r;e.hp=e.max=Math.round(d.hp*(3+22*f)*(1+R.stage*.4));e.cd=1.5+rand(1.5);e.st='move';e.armor=k==='knight'?.35:0;if(k==='knight')e.s=58;else e.s=Math.max(60,e.s*.8)}
function nkTick(dt){const r=R,p=r.p;r.mis??=[];r.fogs??=[];
  for(const e of r.foes){if(!e.nk||e.hp<=0)continue;const d=distance(e,p),a=Math.atan2(p.y-e.y,p.x-e.x),cfg=NK[e.nk];e.cd-=dt;
    if(cfg.range){const [lo,hi]=cfg.range;if(d<lo){const k=Math.min(1,(lo-d)/40)*e.s*2*dt;e.x-=Math.cos(a)*k;e.y-=Math.sin(a)*k}e.hold=d<=hi}
    if(e.nk==='laser'){if(e.st==='move'&&e.cd<=0&&d<420){e.st='aim';e.tt=1.1;e.ang=a}else if(e.st==='aim'){e.tt-=dt;if(e.tt<=0){e.st='fire';e.tt=.35}}else if(e.st==='fire'){e.tt-=dt;const dx=Math.cos(e.ang),dy=Math.sin(e.ang),x=p.x-e.x,y=p.y-e.y;if(x*dx+y*dy>0&&Math.abs(x*dy-y*dx)<12+9)pHit(20,L('레이저포','Laser'));if(e.tt<=0){e.st='move';e.cd=4.5}}}
    else if(e.nk==='missile'){if(e.st==='move'&&e.cd<=0&&d<460){e.st='aim';e.tt=.6}else if(e.st==='aim'){e.tt-=dt;if(e.tt<=0){const side=(e.misSide=-(e.misSide||1));const a0=a+side*1.25;r.mis.push({x:e.x+Math.cos(a0)*e.r,y:e.y+Math.sin(a0)*e.r,a:a0,life:6,age:0,v:70,tr:[],trT:0});misPuff(e.x+Math.cos(a0)*e.r,e.y+Math.sin(a0)*e.r,a0,1);e.st='move';e.cd=5}}}
    else if(e.nk==='fog'){if(e.cd<=0){e.cd=6;r.fogs.push({x:e.x,y:e.y,rad:70,born:r.t,life:7.5})}}
    else if(e.nk==='flame'){if(e.st==='move'&&e.cd<=0&&d<190){e.st='aim';e.tt=.7;e.ang=a}else if(e.st==='aim'){e.tt-=dt;if(e.tt<=0){e.st='fire';e.tt=1.2;e.tick=0}}else if(e.st==='fire'){e.tt-=dt;e.tick-=dt;if(e.tick<=0){e.tick=.4;if(d<175&&Math.cos(a-e.ang)>Math.cos(.55))pHit(10,L('화염방사','Flamethrower'),true)}if(e.tt<=0){e.st='move';e.cd=3.2}}}
    else if(e.nk==='gatling'){if(e.st==='move'&&e.cd<=0&&d<380){e.st='aim';e.tt=.5;e.ang=a;e.n=8}else if(e.st==='aim'){e.tt-=dt;if(e.tt<=0){e.st='fire';e.tt=0}}else if(e.st==='fire'){e.tt-=dt;if(e.tt<=0&&e.n>0){e.tt=.09;e.n--;const sp=e.ang+(Math.random()-.5)*.16;r.haz.push({x:e.x,y:e.y,dx:Math.cos(sp)*330,dy:Math.sin(sp)*330,life:2.2,kind:'gat'})}if(e.n<=0){e.st='reload';e.tt=2.6}}else if(e.st==='reload'){e.tt-=dt;if(e.tt<=0){e.st='move';e.cd=.4}}}
    else if(e.nk==='knight'){if(e.st==='move'&&e.cd<=0&&d<330){e.st='aim';e.tt=.8;e.ang=a;e.s0=e.s;e.s=0}else if(e.st==='aim'){e.tt-=dt;if(e.tt<=0){e.st='dash';e.tt=.6}}else if(e.st==='dash'){e.tt-=dt;e.x+=Math.cos(e.ang)*420*dt;e.y+=Math.sin(e.ang)*420*dt;if(distance(e,p)<e.r+10)pHit(18,L('기사 돌진','Knight charge'));if(e.tt<=0){e.st='move';e.cd=4;e.s=e.s0||58}}}}
  for(const m of r.mis){misMove(m,dt,p);if(Math.hypot(m.x-p.x,m.y-p.y)<14){m.life=0;misBoom(m.x,m.y,m.a);pHit(m.dmg||16,L('유도미사일','Homing missile'))}else if(m.life<=0)misBoom(m.x,m.y,m.a,.6)}
  r.mis=r.mis.filter(m=>m.life>0&&distance(m,p)<900);misFxTick(dt);
  r.fogT=(r.fogT||0)-dt;for(const f of r.fogs)f.life-=dt;r.fogs=r.fogs.filter(f=>f.life>0);
  if(r.fogT<=0){r.fogT=.5;if(r.fogs.some(f=>r.t-f.born>.6&&Math.hypot(f.x-p.x,f.y-p.y)<f.rad))pHit(3,L('독안개','Poison fog'),true)}}
function nkWarn(){const r=R;if(!r)return;c.save();
  for(const f of r.fogs||[]){const ready=r.t-f.born>.6;c.globalAlpha=(ready?.32:.14)*Math.min(1,f.life/1.5);c.fillStyle='#5dff4a';c.beginPath();c.arc(f.x,f.y,f.rad,0,T);c.fill();c.globalAlpha=Math.min(.7,f.life/2);c.strokeStyle='#9dff8a';c.setLineDash([5,7]);c.beginPath();c.arc(f.x,f.y,f.rad,0,T);c.stroke();c.setLineDash([])}
  for(const e of r.foes){if(!e.nk)continue;
    if(e.nk==='laser'&&(e.st==='aim'||e.st==='fire')){c.globalAlpha=e.st==='aim'?.55+.35*Math.sin(r.t*30):.95;c.strokeStyle='#ff4d6d';c.lineWidth=e.st==='aim'?1.5:24;if(e.st==='aim')c.setLineDash([10,8]);c.beginPath();c.moveTo(e.x,e.y);c.lineTo(e.x+Math.cos(e.ang)*900,e.y+Math.sin(e.ang)*900);c.stroke();c.setLineDash([]);if(e.st==='fire'){c.strokeStyle='#fff';c.lineWidth=6;c.stroke()}}
    if(e.nk==='flame'&&e.st==='fire'){flameFx(e)}else if(e.nk==='flame'&&e.st==='aim'){c.globalAlpha=.3;c.fillStyle='#ffb36b';c.beginPath();c.moveTo(e.x,e.y);c.arc(e.x,e.y,175,e.ang-.55,e.ang+.55);c.closePath();c.fill();if(e.st==='aim'){c.globalAlpha=.9;c.strokeStyle='#ffd0a0';c.setLineDash([6,6]);c.stroke();c.setLineDash([])}}
    if(e.nk==='gatling'&&e.st==='aim'){c.globalAlpha=.7;c.strokeStyle='#ffd84a';c.lineWidth=2;c.setLineDash([4,6]);c.beginPath();c.moveTo(e.x,e.y);c.lineTo(e.x+Math.cos(e.ang)*380,e.y+Math.sin(e.ang)*380);c.stroke();c.setLineDash([])}
    if(e.nk==='knight'&&e.st==='aim'){c.save();c.globalAlpha=.35+.25*Math.sin(r.t*24);c.fillStyle='#c8d6ff';c.translate(e.x,e.y);c.rotate(e.ang);c.fillRect(0,-e.r,260,e.r*2);c.restore()}}
  misFxDraw();for(const m of r.mis||[])misDraw(m);
  c.restore()}
function nkDraw(e,p){const r=R,col=NK[e.nk].col,R0=e.r;c.save();c.translate(e.x,e.y);const a=(e.st==='aim'||e.st==='fire'||e.st==='dash')&&e.ang!=null?e.ang:Math.atan2(p.y-e.y,p.x-e.x);c.rotate(a);
  const glow=e.st==='aim';c.lineWidth=2;c.strokeStyle=glow?'#fff':col;c.fillStyle='#141a2b';
  if(e.nk==='laser'){c.beginPath();c.arc(0,0,R0,0,T);c.fill();c.stroke();c.fillStyle=col;c.fillRect(R0*.2,-3,R0*1.3,6);c.beginPath();c.arc(0,0,R0*.4,0,T);c.fill()}
  else if(e.nk==='missile'){c.fillRect(-R0,-R0*.8,R0*2,R0*1.6);c.strokeRect(-R0,-R0*.8,R0*2,R0*1.6);c.fillStyle=glow?'#fff':col;for(const y of [-R0*.45,0,R0*.45]){c.beginPath();c.arc(R0*.55,y,3,0,T);c.fill()}}
  else if(e.nk==='fog'){c.rotate(r.t);for(let k=0;k<5;k++){c.globalAlpha=.6;c.fillStyle=col;c.beginPath();c.arc(Math.cos(k*T/5)*R0*.55,Math.sin(k*T/5)*R0*.55,R0*.5,0,T);c.fill()}c.globalAlpha=1;c.fillStyle='#1d3b18';c.beginPath();c.arc(0,0,R0*.45,0,T);c.fill()}
  else if(e.nk==='flame'){c.beginPath();c.moveTo(R0,0);c.lineTo(-R0*.8,R0*.9);c.lineTo(-R0*.5,0);c.lineTo(-R0*.8,-R0*.9);c.closePath();c.fill();c.stroke();c.fillStyle=e.st==='fire'?'#fff2a0':col;c.fillRect(R0*.6,-4,R0*.9,8)}
  else if(e.nk==='gatling'){c.beginPath();c.arc(0,0,R0,0,T);c.fill();c.stroke();c.fillStyle=col;const spin=e.st==='fire'?r.t*40:0;for(let k=0;k<3;k++){c.save();c.rotate(Math.sin(spin+k*2)*.08);c.fillRect(R0*.3,-5+k*4,R0*1.2,2.5);c.restore()}
    if(e.st==='reload'){c.rotate(-a);c.strokeStyle='#ffd84a';c.lineWidth=3;c.beginPath();c.arc(0,0,R0+6,-Math.PI/2,-Math.PI/2+T*(1-e.tt/2.6));c.stroke()}}
  else if(e.nk==='knight'){c.fillStyle='#202a44';c.beginPath();c.moveTo(R0*1.1,0);c.lineTo(R0*.2,R0*.95);c.lineTo(-R0*.9,R0*.6);c.lineTo(-R0*.9,-R0*.6);c.lineTo(R0*.2,-R0*.95);c.closePath();c.fill();c.strokeStyle=glow?'#fff':col;c.lineWidth=3;c.stroke();
    c.fillStyle=col;c.fillRect(R0*.5,-3,R0*1.4,6);c.fillStyle='#5b6fa8';c.beginPath();c.ellipse(R0*.1,R0*.75,R0*.35,R0*.5,0,0,T);c.fill();c.beginPath();c.ellipse(R0*.1,-R0*.75,R0*.35,R0*.5,0,0,T);c.fill()}
  c.restore();return true}
/* --- 진화형 명중 효과: 기본형과 다른 실루엣(3중 나선 광선 · 가시 고리), 위험 예고보다 아래 층에 그림 --- */
function evoFx(v){if(v.kind!=='evoline'&&v.kind!=='evoring')return false;const f=cl(v.life/.3,0,1);c.save();c.globalCompositeOperation='lighter';
  if(v.kind==='evoline'){const dx=v.x2-v.x,dy=v.y2-v.y,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len,w=v.r;c.globalAlpha=.3*f;c.strokeStyle=v.col;c.lineWidth=w*2;c.beginPath();c.moveTo(v.x,v.y);c.lineTo(v.x2,v.y2);c.stroke();
    for(const s of [-1,1]){c.globalAlpha=.9*f;c.strokeStyle=s<0?'#ffffff':v.col;c.lineWidth=2.5;c.beginPath();for(let k=0;k<=40;k++){const u=k/40,o=Math.sin(u*22+R.t*30)*w*.85*s;c.lineTo(v.x+dx*u+nx*o,v.y+dy*u+ny*o)}c.stroke()}
    c.globalAlpha=f;c.fillStyle='#fff';for(let k=0;k<6;k++){const a=k*T/6+R.t*4;c.beginPath();c.arc(v.x2+Math.cos(a)*w,v.y2+Math.sin(a)*w,2.5,0,T);c.fill()}}
  else{const rad=v.r*(1-f*.5);c.globalAlpha=.85*f;c.strokeStyle=v.col;c.lineWidth=4;c.beginPath();c.arc(v.x,v.y,rad,0,T);c.stroke();c.strokeStyle='#fff';c.lineWidth=2;for(let k=0;k<10;k++){const a=k*T/10+R.t*2;c.beginPath();c.moveTo(v.x+Math.cos(a)*rad,v.y+Math.sin(a)*rad);c.lineTo(v.x+Math.cos(a)*(rad+16),v.y+Math.sin(a)*(rad+16));c.stroke()}}
  c.restore();return true}
/* --- 레벨업 4장: 진행 중인 결합 조합(무기·짝 액세서리)이 있으면 최대 2장을 그 조합에서, 나머지는 무작위 (자동 지급 아님) --- */
function draftOffers(cands){const r=R,ids=cands.map(c=>c.i),prog=[];for(const [w,a,e] of formula){if(a<0||r.lv[e]||!(r.lv[w]>0||r.lv[a]>0))continue;for(const i of [w,a])if(ids.includes(i)&&!prog.some(x=>x.i===i))prog.push({i,k:(r.lv[w]||0)+(r.lv[a]||0)})}
  prog.sort((x,y)=>y.k-x.k);const out=[];const top=prog.map(x=>x.i).filter((v,j,arr)=>arr.indexOf(v)===j);while(top.length&&out.length<2){const j=Math.floor(rand(Math.min(3,top.length)));out.push(top.splice(j,1)[0])}
  const rest=ids.filter(i=>!out.includes(i));while(rest.length&&out.length<4)out.push(rest.splice(Math.floor(rand(rest.length)),1)[0]);return out}
{const base=roleArt;roleArt=function(e){if(e.role==='warden'||e.role==='hole')return;return base(e)}} /* 감시자·특이점은 legendDraw 외형만 (원본 글자 원이 덮지 않게) */
/* --- 위험 예고 외곽선을 무기 효과 위에 한 번 더: 진화형 빔이 밝아도 예고가 가려지지 않게 --- */
function warnTop(){const r=R;if(!r)return;c.save();c.globalCompositeOperation='source-over';c.lineWidth=2;
  for(const m of r.marks||[]){c.globalAlpha=.9;c.strokeStyle='#ff5a3c';c.setLineDash([7,5]);c.beginPath();c.arc(m.x,m.y,m.rad,0,T);c.stroke()}
  for(const e of r.foes){if(!e.nk)continue;if(e.nk==='laser'&&e.st==='aim'){c.globalAlpha=.95;c.strokeStyle='#ff4d6d';c.setLineDash([10,8]);c.beginPath();c.moveTo(e.x,e.y);c.lineTo(e.x+Math.cos(e.ang)*900,e.y+Math.sin(e.ang)*900);c.stroke()}
    if(e.nk==='flame'&&e.st==='aim'){c.globalAlpha=.95;c.strokeStyle='#ffd0a0';c.setLineDash([6,6]);c.beginPath();c.moveTo(e.x,e.y);c.arc(e.x,e.y,175,e.ang-.55,e.ang+.55);c.closePath();c.stroke()}
    if(e.nk==='knight'&&e.st==='aim'){c.globalAlpha=.95;c.strokeStyle='#e6ecff';c.setLineDash([8,6]);c.save();c.translate(e.x,e.y);c.rotate(e.ang);c.strokeRect(0,-e.r,260,e.r*2);c.restore()}
    if(e.nk==='gatling'&&e.st==='aim'){c.globalAlpha=.95;c.strokeStyle='#ffd84a';c.setLineDash([4,6]);c.beginPath();c.moveTo(e.x,e.y);c.lineTo(e.x+Math.cos(e.ang)*380,e.y+Math.sin(e.ang)*380);c.stroke()}}
  c.setLineDash([]);c.restore()}
function battleTick(dt){hpGuard(R);worldTick(dt);supplyTick();bossTick(dt);nkTick(dt);collapseTick(dt)}
/* ===== END BATTLE PATCH ===== */

/* ===== 유도미사일 동작 (시트 4번 07 혜성탄 · 06 착탄 폭발 기준) =====
   1) 발사: 발사관 옆으로 사출(느림, 0.28초 직진) → 점화 연기 → 가속 (70→240px/s)
   2) 비행: 꼬리는 지나온 실제 경로에 남음(진행 반대쪽) · 연기 입자가 뒤로 흩어짐
   3) 선회: 초당 2.1rad 한계로 곡선을 그리며 꺾임 → 꼬리에 휘어진 궤적이 그대로 보임
   4) 명중: 시트 폭발 그림 + 충격파 고리 + 파편 */
function misPuff(x,y,a,big){const r=R;r.mfx??=[];if(r.mfx.length>260)return;for(let k=0;k<(big?6:1);k++){const s=big?40+rand(50):12+rand(16),aa=a+Math.PI+(rand(1.2)-.6);r.mfx.push({x,y,vx:Math.cos(aa)*s,vy:Math.sin(aa)*s,life:big?.55:.7,max:big?.55:.7,rad:big?5+rand(4):3+rand(2),kind:'smoke'})}}
function misMove(m,dt,p){m.life-=dt;m.age=(m.age||0)+dt;if(m.tr==null)m.tr=[];
  if(m.age<.28){m.v=Math.max(35,m.v-90*dt)}
  else{if(!m.lit){m.lit=1;misPuff(m.x,m.y,m.a,1)}const want=Math.atan2(p.y-m.y,p.x-m.x);let da=((want-m.a+Math.PI*3)%(T))-Math.PI;m.turn=cl(da,-2.1*dt,2.1*dt);m.a+=m.turn;m.v=Math.min(m.vmax||240,m.v+420*dt)}
  m.x+=Math.cos(m.a)*m.v*dt;m.y+=Math.sin(m.a)*m.v*dt;
  m.trT=(m.trT||0)-dt;if(m.trT<=0){m.trT=.03;m.tr.push([m.x,m.y]);if(m.tr.length>26)m.tr.shift();if(m.lit)misPuff(m.x-Math.cos(m.a)*10,m.y-Math.sin(m.a)*10,m.a,0)}}
function misBoom(x,y,a,k=1){const r=R;r.mfx??=[];r.mfx.push({x,y,life:.42,max:.42,rad:46*k,kind:'boom',a});r.mfx.push({x,y,life:.35,max:.35,rad:60*k,kind:'wave'});
  for(let j=0;j<10;j++){const aa=rand(T),s=90+rand(120);r.mfx.push({x,y,vx:Math.cos(aa)*s,vy:Math.sin(aa)*s,life:.4,max:.4,rad:2,kind:'spark'})}}
function misFxTick(dt){const r=R;if(!r.mfx)return;for(const f of r.mfx){f.life-=dt;if(f.vx!=null){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=1-2.2*dt;f.vy*=1-2.2*dt}}r.mfx=r.mfx.filter(f=>f.life>0)}
function misFxDraw(){const r=R;if(!r.mfx)return;c.save();for(const f of r.mfx){const u=f.life/f.max;
  if(f.kind==='smoke'){c.globalAlpha=.45*u;c.fillStyle='#c9b9a8';c.beginPath();c.arc(f.x,f.y,f.rad*(2-u),0,T);c.fill()}
  else if(f.kind==='spark'){c.globalAlpha=u;c.fillStyle='#ffd27a';c.fillRect(f.x-1.5,f.y-1.5,3,3)}
  else if(f.kind==='wave'){c.globalAlpha=.8*u;c.strokeStyle='#ffb347';c.lineWidth=3;c.beginPath();c.arc(f.x,f.y,f.rad*(1.15-u),0,T);c.stroke()}
  else if(f.kind==='boom'){const im=ART2_IMG.vfx5&&ART2_IMG.vfx5.mis_boom;c.save();c.globalAlpha=Math.min(1,u*1.6);c.globalCompositeOperation='lighter';c.translate(f.x,f.y);c.rotate(f.a||0);
    if(im){/* 시트 폭발 그림: 오른쪽 끝이 폭심 → 폭심을 명중 지점에 맞춤 */const s=f.rad*2.4*(1.25-.35*u)/im.width;c.drawImage(im,-im.width*s*.78,-im.height*s/2,im.width*s,im.height*s)}
    else{c.fillStyle='#ffb347';c.beginPath();c.arc(0,0,f.rad*(1.2-u),0,T);c.fill()}c.restore()}}
  c.restore()}
function misDraw(m){const tr=m.tr||[];c.save();
  /* 꼬리: 지나온 경로(곡선 그대로) — 머리 쪽은 굵고 밝게, 뒤로 갈수록 가늘고 투명 */
  if(tr.length>1){c.lineCap='round';for(let i=1;i<tr.length;i++){const u=i/tr.length;c.globalAlpha=.08+.6*u*u;c.strokeStyle=u>.7?'#ffe2a0':'#ff8a3a';c.lineWidth=1+5*u;c.beginPath();c.moveTo(tr[i-1][0],tr[i-1][1]);c.lineTo(tr[i][0],tr[i][1]);c.stroke()}
    c.globalAlpha=.7;c.strokeStyle='#ffd27a';c.lineWidth=2;c.beginPath();c.moveTo(tr[tr.length-1][0],tr[tr.length-1][1]);c.lineTo(m.x,m.y);c.stroke()}
  const im=ART2_IMG.vfx5&&ART2_IMG.vfx5.mis_fly;c.globalAlpha=1;c.translate(m.x,m.y);c.rotate(m.a);
  /* 시트 그림은 머리가 왼쪽 → 180° 돌려 머리를 진행 방향으로. 점화 전에는 꼬리 불꽃 없이 탄두만 */
  c.fillStyle='#1a0a06';c.beginPath();c.moveTo(10,0);c.lineTo(-7,-5.5);c.lineTo(-4,0);c.lineTo(-7,5.5);c.closePath();c.fill();c.fillStyle='#ffb347';c.beginPath();c.moveTo(8,0);c.lineTo(-5,-4);c.lineTo(-3,0);c.lineTo(-5,4);c.closePath();c.fill();
  if(m.lit&&im){c.globalCompositeOperation='lighter';c.rotate(Math.PI);const k=Math.min(1,(m.age-.28)/.35),w=26+22*k,h=w*im.height/im.width;c.globalAlpha=.85;c.drawImage(im,-8,-h/2,w,h)}
  c.restore()}
