/* ===== ROUND Q : 모바일 성능·발열 · 7분 이후 밸런스 · 비밀통로/경고선 연출 · 수송선 보상 · 대박상자 · 독가스 무기 · 레이스 음악 복구 ===== */
const QMOB=()=>{try{return mmMobile()}catch{return false}};
/* ── 1) 성능: 모바일 해상도 상한 + 프레임이 떨어지면 자동으로 한 단계 더 낮춤, 그림자 흐림 끄기, 효과 크기 상한 ── */
let QK=1.5,qFrames=[],qLowAt=0;
viewRes=function(){let k=1;if(isMob()){const w=cvs.getBoundingClientRect().width||W;k=Math.max(1,Math.min(QK,Math.round((window.devicePixelRatio||1)*w/W*4)/4))}
  if(k!==dprK||cvs.width!==Math.round(W*k)){dprK=k;cvs.width=Math.round(W*k);cvs.height=Math.round(H*k)}};
function qTick(){if(!isMob()||mode!=='play')return;const t=performance.now();qFrames.push(t);while(qFrames.length&&qFrames[0]<t-2000)qFrames.shift();
  if(qFrames.length>20&&t-qLowAt>6000){const fps=(qFrames.length-1)/((t-qFrames[0])/1000);if(fps<44&&QK>1){QK=Math.max(1,QK-.25);qLowAt=t;viewTick=0}}}
{const base=frame;frame=function(...a){try{qTick()}catch{}return base(...a)}}
function qShadowOff(){try{Object.defineProperty(c,'shadowBlur',{configurable:true,get(){return 0},set(v){}})}catch{}}
function qShadowOn(){try{delete c.shadowBlur}catch{}}
{let on=null;setInterval(()=>{const m=isMob();if(m!==on){on=m;m?qShadowOff():qShadowOn()}},1000)}
let SPR_CAP=0;{const b=fitDraw;fitDraw=function(cv,x,y,box,...a){return b(cv,x,y,SPR_CAP?Math.min(box,SPR_CAP):box,...a)}}
{const b=sprFx;sprFx=function(v){if(v&&v.sk==='drone'&&v.kind!=='hit'&&v.kind!=='line'&&v.kind!=='evoline')return true;SPR_CAP=isMob()?300:520;try{return b(v)}finally{SPR_CAP=0}}}
/* 효과 수 상한 (모바일) */
{const base=step;step=function(dt){const res=base(dt);try{const r=R;if(r&&isMob()){if(r.fx&&r.fx.length>110)r.fx.splice(0,r.fx.length-110);if(EFX.length>70)EFX.splice(0,EFX.length-70)}}catch{}return res}}
{const b=evoAura;evoAura=function(){if(isMob()&&QK<1.5)return;return b()}}
/* 군집 지휘함/광자 드론: 발사 때마다 다른 자리에 순간이동처럼 보이던 그림 대신, 기체 주변을 부드럽게 도는 드론 */
function droneOrbitDraw(){const r=R;if(!r||!r.lv)return;const ev=r.lv[26]>0,lv=r.lv[14]||0;if(!ev&&!lv)return;const n=ev?7:Math.min(6,2+lv),p=r.p,im=A4('vfx4')[ev?'drone1':'drone0'];
  c.save();for(let k=0;k<n;k++){const a=r.t+k*2,x=p.x+Math.cos(a)*38,y=p.y+Math.sin(a)*38;if(im){c.globalAlpha=.95;fitDraw(im,x,y,ev?26:20)}else{c.fillStyle=colors[ev?26:14]||'#6ff';c.beginPath();c.arc(x,y,ev?6:4.5,0,T);c.fill()}}c.restore()}
/* ── 2) 밸런스: 7분 전후부터 너무 단단해지던 적 완화 ── */
{const base=spawn3;spawn3=function(type=0,...a){const e=base(type,...a);const r=R;try{if(e&&r&&!drill&&(type===0||type===1)&&!e.frt&&!e.carrier&&r.t>=330){let k=r.t>=420?.78:.88;const h=r.heat||0;if(h>0)k*=(1+h*.35)/(1+h*.75);e.hp*=k;e.max*=k}}catch{}return e}}
{const base=dirTick;dirTick=function(dt){const res=base(dt);const r=R;if(r&&r.t>=360&&(r.heat||0)>1.1)r.heat=1.1;return res}}
{const base=ambushTick;ambushTick=function(dt){const res=base(dt);const r=R;if(r&&r.t>=300)for(const e of r.foes)if(e.ambush&&!e.ambQ){e.ambQ=1;e.hp*=.6;e.max*=.6}return res}}
/* ── 3) 큰 안내 배너 (보상 등) ── */
let qBan=null;function qBanner(t1,t2,col='#ffd27a',sec=3.2){const r=R;if(!r)return;qBan={t1,t2,col,t0:r.t,until:r.t+sec}}
{const base=viewEnd;viewEnd=function(...a){const res=base(...a);try{const r=R,b=qBan;if(r&&b&&mode==='play'){if(r.t>b.until||r.t<b.t0)qBan=null;else{const k=Math.min(1,(r.t-b.t0)/.25,(b.until-r.t)/.5),y=Math.round(H*.3),pop=1+.15*Math.max(0,1-(r.t-b.t0)/.3);c.save();c.globalAlpha=Math.max(0,k);c.translate(W/2,y);c.scale(pop,pop);
  c.font='900 26px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=6;c.strokeStyle='#120a00';c.strokeText(b.t1,0,0);c.fillStyle=b.col;c.fillText(b.t1,0,0);if(b.t2){c.font='bold 15px system-ui,sans-serif';c.lineWidth=4;c.strokeText(b.t2,0,28);c.fillStyle='#fff';c.fillText(b.t2,0,28)}c.restore()}}}catch(err){console.error(err)}return res}}
/* ── 4) 수송선 보상을 눈에 보이게 ── */
{const base=escortTick;escortTick=function(dt){const r=R,n0=r&&r.escLog?r.escLog.length:0,l0=r?r.loot.length:0;const res=base(dt);try{if(r&&r.escLog&&r.escLog.length>n0){const last=r.escLog[r.escLog.length-1],p=r.p;
  if(last==='safe'||last==='damaged'){let i=0;for(let q=l0;q<r.loot.length;q++){const v=r.loot[q];if(v.k===5){v.x=p.x+(i?60:-60);v.y=p.y-50;i++}}qBanner(last==='safe'?L('🎁 호위 성공! 보물상자 ×2','🎁 Escort success! Vault ×2'):L('🎁 호위 성공 · 보물상자 ×1','🎁 Escort done · Vault ×1'),L('기체 옆에 상자가 떨어졌어요','Vaults dropped next to you'))}
  else if(last==='lost')qBanner(L('💥 화물선 격침','💥 Freighter lost'),L('보상 없음 · 다음엔 HP를 60% 이상 지켜 보세요 (상자 2개)','No vault · keep it above 60% HP next time (2 vaults)'),'#ff8a7a')}}catch(err){console.error(err)}return res}}
{const base=carrierDie;carrierDie=function(e){const res=base(e);try{const r=R;if(r&&(r.t-(r.carChestAt??-99))>45){r.carChestAt=r.t;drop(e.x+24,e.y,5);qBanner(L('📦 수송선 격추! 보물상자 획득','📦 Transport down! Vault dropped'),L('수송선을 떨어뜨리면 보급품 + 보물상자','Shoot transports for supplies + a vault'),'#7dffb0')}else qBanner(L('📦 수송선 격추! 보급품 획득','📦 Transport down! Supplies'),'','#7dffb0',2)}catch(err){console.error(err)}return res}}
{const base=escortHud;escortHud=function(){base();try{const r=R,s=r&&r.esc;if(!s)return;const mob=isMob();c.save();c.textAlign='center';c.font=`bold ${mob?12:14}px system-ui`;c.fillStyle='#ffe2a8';c.fillText(L(`성공 보상: 🎁 보물상자 ${s.hp>=60?2:1}개 (HP 60% 이상이면 2개)`,`Reward: 🎁 ${s.hp>=60?2:1} vault(s) (2 if HP ≥ 60%)`),W/2,mob?170:152);c.restore()}catch{}}}
/* ── 5) 비밀통로 포탈·출구 + 안내 궤적 새 연출 ── */
portalDraw=function(x,y,col,label){const r=R,t=r?r.t:0,exit=col==='#5ff3d6';c.save();
  /* 빛기둥 */{const g=c.createLinearGradient(x,y-260,x,y);g.addColorStop(0,col+'00');g.addColorStop(1,col+'66');c.globalCompositeOperation='lighter';c.fillStyle=g;c.globalAlpha=.55+.2*Math.sin(t*3);c.beginPath();c.moveTo(x-16,y);c.lineTo(x-6,y-260);c.lineTo(x+6,y-260);c.lineTo(x+16,y);c.closePath();c.fill()}
  gl(x,y,90,col,.35);gl(x,y,46,'#ffffff',.35);
  for(let k=0;k<4;k++){c.save();c.translate(x,y);c.rotate(t*(1.4+k*.45)*(k%2?-1:1));c.globalAlpha=.85-k*.15;c.strokeStyle=k%2?'#ffffff':col;c.lineWidth=4-k*.6;c.setLineDash(k===3?[6,8]:[]);c.beginPath();c.ellipse(0,0,34+k*11,19+k*7,0,0,T*.82);c.stroke();c.restore()}
  c.setLineDash([]);for(let j=0;j<18;j++){const u=(t*.6+j/18)%1,a=j*2.4+t*2,d=110*(1-u);c.globalAlpha=u*.9;c.fillStyle=j%3?col:'#fff';c.beginPath();c.arc(x+Math.cos(a)*d,y+Math.sin(a)*d*.6,1.5+u*2.5,0,T);c.fill()}
  c.globalCompositeOperation='source-over';c.globalAlpha=1;const g2=c.createRadialGradient(x,y,2,x,y,28);g2.addColorStop(0,'#ffffff');g2.addColorStop(.5,col+'cc');g2.addColorStop(1,col+'00');c.fillStyle=g2;c.beginPath();c.ellipse(x,y,28,17,0,0,T);c.fill();
  c.font='bold 14px system-ui';c.textAlign='center';const w=c.measureText(label).width+20;c.fillStyle='rgba(6,14,30,.8)';c.strokeStyle=col;c.lineWidth=1.5;c.beginPath();c.roundRect?c.roundRect(x-w/2,y-78,w,24,12):c.rect(x-w/2,y-78,w,24);c.fill();c.stroke();c.fillStyle='#fff';c.textBaseline='middle';c.fillText((exit?'✦ ':'')+label,x,y-66);c.restore()};
portalLure=function(){const r=R,pt=r&&r.portal;if(!pt||!pt.trail)return;const t=r.t,pts=[r.p,...pt.trail,pt];c.save();
  /* 부드러운 곡선 리본 */const path=()=>{c.beginPath();c.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length-1;i++){const mx=(pts[i].x+pts[i+1].x)/2,my=(pts[i].y+pts[i+1].y)/2;c.quadraticCurveTo(pts[i].x,pts[i].y,mx,my)}c.lineTo(pt.x,pt.y)};
  c.lineCap='round';c.lineJoin='round';c.globalCompositeOperation='lighter';c.strokeStyle='#8a5cff';c.globalAlpha=.16;c.lineWidth=18;path();c.stroke();c.globalAlpha=.35;c.lineWidth=6;c.strokeStyle='#c49bff';path();c.stroke();
  c.globalAlpha=.9;c.lineWidth=2;c.strokeStyle='#f3e6ff';c.setLineDash([2,16]);c.lineDashOffset=-t*60;path();c.stroke();c.setLineDash([]);
  /* 흐르는 화살표 */for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],ang=Math.atan2(b.y-a.y,b.x-a.x),u=(t*.7+i*.13)%1,x=a.x+(b.x-a.x)*u,y=a.y+(b.y-a.y)*u;c.save();c.translate(x,y);c.rotate(ang);c.globalAlpha=.85*(1-Math.abs(u-.5)*1.4);c.fillStyle='#ffffff';c.beginPath();c.moveTo(7,0);c.lineTo(-5,-5);c.lineTo(-2,0);c.lineTo(-5,5);c.closePath();c.fill();c.restore()}
  c.globalCompositeOperation='source-over';c.globalAlpha=1;
  pt.trail.forEach((q,i)=>{if(i%2)return;c.save();c.translate(q.x+12,q.y-8);c.rotate(i);c.fillStyle='#8a5a2a';c.fillRect(-7,-6,14,12);c.strokeStyle='#ffcf8a';c.lineWidth=1.5;c.strokeRect(-7,-6,14,12);c.restore()});
  const w=A4('scn4').wreck3;if(w){c.save();c.globalAlpha=.9;c.translate(pt.wreck.x,pt.wreck.y);c.rotate(.4);fitDraw(w,0,0,120);c.restore()}
  const im=pt.set&&ART2_IMG.bg3&&ART2_IMG.bg3[pt.set[0]];if(im){c.save();c.beginPath();c.ellipse(pt.x,pt.y,34,22,0,0,T);c.clip();c.drawImage(im,pt.x-60+Math.sin(t*.5)*8,pt.y-60,120,120);c.restore()}
  c.restore()};
/* 출구가 열리면 기체에서 출구까지 안내 궤적 */
function exitGuide(){const r=R,h=r&&r.hid;if(!h||!h.exit||h.exitReal||h.open==null||r.t<h.open)return;const p=r.p,ex=h.exit,d=Math.hypot(ex.x-p.x,ex.y-p.y);if(d<120)return;const t=r.t,ang=Math.atan2(ex.y-p.y,ex.x-p.x),len=Math.min(d-40,520);c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
  const x2=p.x+Math.cos(ang)*len,y2=p.y+Math.sin(ang)*len,g=c.createLinearGradient(p.x,p.y,x2,y2);g.addColorStop(0,'#5ff3d6aa');g.addColorStop(1,'#5ff3d600');c.strokeStyle=g;c.lineWidth=10;c.globalAlpha=.4;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(x2,y2);c.stroke();
  for(let k=0;k<6;k++){const u=((t*.8+k/6)%1),x=p.x+Math.cos(ang)*(40+u*len*.9),y=p.y+Math.sin(ang)*(40+u*len*.9);c.save();c.translate(x,y);c.rotate(ang);c.globalAlpha=(1-u)*.95;c.fillStyle='#dffff6';c.beginPath();c.moveTo(9,0);c.lineTo(-6,-7);c.lineTo(-2,0);c.lineTo(-6,7);c.closePath();c.fill();c.restore()}c.restore()}
/* ── 6) 적 돌진(저격) 예고선 · 궤도 포격 표시 새 디자인 ── */
chargeDraw=function(){const r=R;for(const e of r.foes){const c2=e.chg;if(c2&&(c2.st==='wind'||c2.st==='dash')){if(c2.st==='wind'){const L0=260,w=Math.max(14,e.r*1.15),a=c2.a,ca=Math.cos(a),sa=Math.sin(a),nx=-sa,ny=ca,k=.5+.5*Math.sin(r.t*14);c.save();
      const g=c.createLinearGradient(e.x,e.y,e.x+ca*L0,e.y+sa*L0);g.addColorStop(0,'rgba(255,60,80,.38)');g.addColorStop(1,'rgba(255,60,80,0)');c.fillStyle=g;c.beginPath();c.moveTo(e.x+nx*w*.35,e.y+ny*w*.35);c.lineTo(e.x+ca*L0+nx*w,e.y+sa*L0+ny*w);c.lineTo(e.x+ca*L0-nx*w,e.y+sa*L0-ny*w);c.lineTo(e.x-nx*w*.35,e.y-ny*w*.35);c.closePath();c.fill();
      c.strokeStyle='rgba(255,120,130,.75)';c.lineWidth=1.2;c.setLineDash([10,8]);c.lineDashOffset=-r.t*120;for(const s of [1,-1]){c.beginPath();c.moveTo(e.x+nx*w*.35*s,e.y+ny*w*.35*s);c.lineTo(e.x+ca*L0+nx*w*s,e.y+sa*L0+ny*w*s);c.stroke()}c.setLineDash([]);
      c.strokeStyle='#ffe3e6';c.globalAlpha=.6+.4*k;c.lineWidth=2;c.beginPath();c.moveTo(e.x,e.y);c.lineTo(e.x+ca*L0,e.y+sa*L0);c.stroke();
      for(let j=0;j<4;j++){const u=((r.t*1.6+j/4)%1),d=30+u*(L0-40),x=e.x+ca*d,y=e.y+sa*d;c.save();c.translate(x,y);c.rotate(a);c.globalAlpha=(1-u)*.95;c.strokeStyle='#ff5a6a';c.lineWidth=3;c.beginPath();c.moveTo(-7,-8);c.lineTo(2,0);c.lineTo(-7,8);c.stroke();c.restore()}c.restore()}
    bubble(e.x,e.y-e.r*1.5,nm(c2.txt),'#d0102a')}
  if(e.taunt)bubble(e.x,e.y-e.r*1.8-8,nm(e.taunt.txt),'#7a2ad0')}};
{const base=hazTop;hazTop=function(){const r=R,mk=r.marks;r.marks=[];try{base()}finally{r.marks=mk}const t=r.t;c.save();
  for(const m of mk||[]){const k=Math.max(0,Math.min(1,1-m.t/1.45));c.globalCompositeOperation='source-over';c.globalAlpha=.22+.25*k;const g=c.createRadialGradient(m.x,m.y,0,m.x,m.y,m.rad);g.addColorStop(0,'rgba(255,70,60,.0)');g.addColorStop(.7,'rgba(255,70,60,.25)');g.addColorStop(1,'rgba(255,70,60,.55)');c.fillStyle=g;c.beginPath();c.arc(m.x,m.y,m.rad,0,T);c.fill();
    c.globalAlpha=.9;c.fillStyle='rgba(255,90,70,.35)';c.beginPath();c.arc(m.x,m.y,m.rad*k,0,T);c.fill();
    c.strokeStyle='#ffd0c8';c.lineWidth=2;c.beginPath();c.arc(m.x,m.y,m.rad,0,T);c.stroke();
    c.save();c.translate(m.x,m.y);c.rotate(t*2);c.strokeStyle='#ff5a3c';c.lineWidth=3;for(let q=0;q<4;q++){c.rotate(T/4);c.beginPath();c.arc(0,0,m.rad+5,-.25,.25);c.stroke()}c.restore();
    c.strokeStyle='#ffffff';c.globalAlpha=.8;c.lineWidth=1.5;c.beginPath();c.moveTo(m.x-8,m.y);c.lineTo(m.x+8,m.y);c.moveTo(m.x,m.y-8);c.lineTo(m.x,m.y+8);c.stroke()}
  c.restore()}}
/* ── 7) 대박 상자 (아주 드묾): 슬롯머신 → 잭팟 ── */
const JP_SYM=['💎','7️⃣','💣','❤️','🎁','🪙'];
function jpDropMaybe(e){const r=R;if(!r||drill||r.practice)return;if((r.jpN||0)>=2||(r.jpPick&&r.jpPick.length))return;const ch=(e.b||e.m||e.cmd)?.04:.0012;if(Math.random()<ch){(r.jpPick??=[]).push({x:e.x,y:e.y,ttl:30});r.jpN=(r.jpN||0)+1;try{play('Rare_Reward',.5,.3)}catch{}qBanner(L('✨ 대박 상자 출현!','✨ JACKPOT CHEST!'),L('빛나는 황금 상자를 주우세요','Grab the golden chest'),'#ffd24a')}}
{const base=hit;hit=function(e,n,...a){const alive=e.hp>0;const res=base(e,n,...a);if(alive&&e.hp<=0&&!e.jpk){e.jpk=1;try{jpDropMaybe(e)}catch{}}return res}}
function jpDraw(){const r=R;if(!r||!r.jpPick||!r.jpPick.length)return;const t=r.t;for(const g of r.jpPick){if(g.ttl<5&&Math.sin(t*14)<0)continue;c.save();c.globalCompositeOperation='lighter';for(let j=0;j<12;j++){const a=j/12*T+t*.8;c.globalAlpha=.25+.15*Math.sin(t*4+j);c.fillStyle=j%2?'#ffd24a':'#fff3b0';c.beginPath();c.moveTo(g.x,g.y);c.lineTo(g.x+Math.cos(a-.08)*80,g.y+Math.sin(a-.08)*80);c.lineTo(g.x+Math.cos(a+.08)*80,g.y+Math.sin(a+.08)*80);c.closePath();c.fill()}gl(g.x,g.y,50,'#ffcf4a',.6);c.restore();
  const jim=HF('jp_chest'),im=jim||lootArt(5);c.save();c.translate(g.x,g.y+Math.sin(t*4)*3);c.scale(1+.06*Math.sin(t*8),1+.06*Math.sin(t*8));if(im)fitDraw(im,0,0,jim?54:46);if(!jim){c.globalCompositeOperation='overlay';c.fillStyle='#ffcc00';c.globalAlpha=.45;c.fillRect(-23,-23,46,46)}c.restore();
  c.save();c.font='900 12px system-ui';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#3a1800';c.strokeText('JACKPOT',g.x,g.y-34);c.fillStyle='#ffe066';c.fillText('JACKPOT',g.x,g.y-34);c.restore()}}
function jpTick(dt){const r=R;if(!r||!r.jpPick||!r.jpPick.length||mode!=='play')return;const p=r.p;for(const g of r.jpPick){g.ttl-=dt;if(Math.hypot(g.x-p.x,g.y-p.y)<38){g.ttl=-1;jpOpen(g)}}r.jpPick=r.jpPick.filter(g=>g.ttl>0)}
function jpOpen(g){const r=R;mode='chest';keys.clear();const roll=Math.random(),prize=roll<.12?'jackpot':roll<.37?'items':roll<.6?'gold':roll<.82?'heal':'bomb';
  const face={jackpot:['7️⃣','7️⃣','7️⃣'],items:['🎁','🎁','🎁'],gold:['🪙','🪙','🪙'],heal:['❤️','❤️','❤️'],bomb:['💣','💣','💣']}[prize];
  const d=modal(L('✨ 대박 상자!','✨ Jackpot chest!'),L('릴이 멈추면 보상이 나옵니다','The reels decide your prize'));const box=document.createElement('div');box.className='jpbox';box.innerHTML=(HFok('jp_chest')?`<img class="jpimg" src="${HFok('jp_chest')}" alt="">`:'')+`<div class="jpreels">${[0,1,2].map(i=>`<div class="jpreel" id="jpr${i}">${JP_SYM[i]}</div>`).join('')}</div><div class="jpres" id="jpres"></div>`;d.append(box);
  try{play('Mm_Count',.4,.05)}catch{}const iv=[0,1,2].map(i=>setInterval(()=>{const el=$('jpr'+i);if(el)el.textContent=JP_SYM[Math.floor(Math.random()*JP_SYM.length)]},70));
  [0,1,2].forEach(i=>setTimeout(()=>{clearInterval(iv[i]);const el=$('jpr'+i);if(el){el.textContent=face[i];el.classList.add('stop')}try{play('Tt_Drop',.5,.02)}catch{}if(i===2)jpGrant(prize,d)},900+i*550))}
function jpGrant(prize,d){const r=R,p=r.p;let lines=[];const gold=Math.round(300+r.t*.6);
  if(prize==='items'||prize==='jackpot'){for(let k=0;k<3;k++)drop(p.x+(k-1)*55,p.y-60,5);lines.push(L('🎁 보물상자 3개','🎁 3 vaults'))}
  if(prize==='gold'||prize==='jackpot'){r.earned=(r.earned||0)+gold;lines.push(L(`🪙 골드 +${gold} ₿`,`🪙 Gold +${gold} ₿`))}
  if(prize==='heal'||prize==='jackpot'){p.hp=p.max;lines.push(L('❤️ HP 완전 회복','❤️ Full repair'))}
  if(prize==='bomb'||prize==='jackpot'){if((r.gren|0)<GREN_MAX){r.gren=(r.gren|0)+1;lines.push(L(`💣 수류탄 +1 (${r.gren}/${GREN_MAX})`,`💣 Grenade +1 (${r.gren}/${GREN_MAX})`))}else{r.earned=(r.earned||0)+150;lines.push(L('💣 수류탄이 가득 → 골드 +150 ₿','💣 Grenades full → +150 ₿'))}}
  const res=$('jpres');if(res)res.innerHTML=`<b class="${prize==='jackpot'?'jpbig':''}">${prize==='jackpot'?'◆ JACKPOT ◆':L('해독 성공!','Decrypted!')}</b><br>${lines.join('<br>')}`;
  efxAdd({t:'nova',x:p.x,y:p.y,r:prize==='jackpot'?260:160,life:1.2,col:'#ffd24a'});try{play(prize==='jackpot'?'Mm_Win':'Rare_Reward',.6,.1)}catch{}if(prize==='jackpot')try{play('Evolution_Success',.5,.2)}catch{}
  const b=button(d,L('▶ 받기','▶ Collect'),()=>{close();resumePlay()},'go');b.focus()}
/* ── 8) 새 무기: 독가스 분사기(49) + 부식 촉매(50) → 역병 구름(51) ── */
names.push(['독가스 분사기','Toxic sprayer'],['부식 촉매','Corrosive catalyst'],['역병 구름','Plague cloud']);
desc.push(['가까운 적에게 독가스를 터뜨림 · 구름 안의 적은 계속 피해','Bursts poison gas near you · foes inside take damage over time'],['독·지속 피해 +8%/Lv · 독구름 크기 +5%/Lv','Poison/DoT damage +8%/Lv · cloud size +5%/Lv'],['독구름 2개 · 더 크고 오래 · 적을 따라 번짐 · 중독','2 clouds · bigger, longer · drifts onto foes · lingering poison']);
colors.push('#7dff5a','#b4ff3a','#4dff9a');paths.push('M14 38h16V18H14zM18 18v-6h8v6M10 10a6 6 0 1 1 12 0M24 6a5 5 0 1 1 10 2','M22 4l14 8v16l-14 8-14-8V12zM16 20h12','M6 26a10 10 0 0 1 10-12a12 12 0 0 1 22 6a8 8 0 0 1-4 14H10a7 7 0 0 1-4-8z');
NW.push(49);NE.push(51);NA.push(50);WPN.push(49);EVO.push(51);ACC.push(50);formula.push([49,50,51]);NW_BASE[49]=[2.2,.85];
lvFix=function(r){if(r&&Array.isArray(r.lv))while(r.lv.length<52)r.lv.push(0)};
try{if(R)lvFix(R);if(P&&P.run)lvFix(P.run)}catch{}
function gasFire(dt){const r=R;if(!r||r.ended)return;const p=r.p,ev=r.lv[51]>0,lv=ev?r.lv[51]:r.lv[49];const S=r.gasS??=[];const cat=r.lv[50]||0;
  if(lv){r.gasCd=(r.gasCd??.6)-dt;if(r.gasCd<=0&&r.foes.length){const range=170+lv*8+(ev?60:0);const tg=nwPick(range);if(tg){const dmg=wDmg(ev?51:49,lv)*(1+.08*cat),rad=(ev?118:72+lv*4)*(1+.05*cat);for(let q=0;q<(ev?2:1);q++){const a=Math.random()*T,o=q?60:0;S.push({x:tg.x+Math.cos(a)*o,y:tg.y+Math.sin(a)*o,rad,t:0,dur:ev?5.2:3.6,tick:0,dmg,ev,seed:Math.random()*99})}
    efxAdd({t:'spark',x:tg.x,y:tg.y,r:30,life:.4,col:'#7dff5a'});try{play('Flamethrower',.06,.4)}catch{}r.gasCd=(ev?2.4:2.2)*nwCdMul()}else r.gasCd=.3}}
  for(const g of S){g.t+=dt;g.tick-=dt;if(g.ev){const tg=nwPick(260);if(tg){const a=Math.atan2(tg.y-g.y,tg.x-g.x);g.x+=Math.cos(a)*40*dt;g.y+=Math.sin(a)*40*dt}}
    if(g.tick<=0){g.tick=.4;const R2=g.rad;for(const e of r.foes){if(e.hp<=0)continue;if(Math.abs(e.x-g.x)<R2+e.r&&Math.hypot(e.x-g.x,e.y-g.y)<R2+e.r){nwHit(e,g.dmg*.32);if(g.ev)e.psn=Math.max(e.psn||0,r.t+2)}}}}
  r.gasS=S.filter(g=>g.t<g.dur);
  r.psnT=(r.psnT||0)-dt;if(r.psnT<=0){r.psnT=.5;const d0=wDmg(51,Math.max(1,r.lv[51]||1))*.12;for(const e of r.foes)if(e.psn>r.t&&e.hp>0)nwHit(e,d0)}}
let gasEvoCv=null;function gasEvoImg(im){if(gasEvoCv)return gasEvoCv;const cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;const x=cv.getContext('2d');x.drawImage(im,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(190,40,230,.72)';x.fillRect(0,0,cv.width,cv.height);x.globalCompositeOperation='lighter';x.globalAlpha=.25;x.drawImage(im,0,0);gasEvoCv=cv;return cv}
function gasDraw(){const r=R;if(!r||!r.gasS||!r.gasS.length)return;const t=r.t,mob=isMob();c.save();
  for(const g of r.gasS){const life=Math.min(1,g.t/.35,(g.dur-g.t)/.6),R2=g.rad;c.globalCompositeOperation='source-over';const gim0=HF('vfx_gas0'),gim=g.ev&&gim0?gasEvoImg(gim0):gim0;if(gim){for(let j=0;j<(mob?2:3);j++){c.save();c.translate(g.x+Math.cos(g.seed+j*2.1)*R2*.25,g.y+Math.sin(g.seed+j*2.1)*R2*.2);c.rotate(g.seed+j+t*(j%2?.25:-.2));const sc=1+.06*Math.sin(t*1.7+j);c.scale(sc,sc);c.globalAlpha=life*(j?.42:.6);fitDraw(gim,0,0,R2*(j?1.5:1.9));c.restore()}}
    for(let j=0;j<(mob?5:8);j++){const a=g.seed+j*1.7+t*.5*(j%2?1:-1),d=R2*.45*(.4+.6*Math.abs(Math.sin(g.seed+j))),x=g.x+Math.cos(a)*d,y=g.y+Math.sin(a)*d*.8,rr=R2*(.45+.15*Math.sin(t*2+j));const gr=c.createRadialGradient(x,y,0,x,y,rr);gr.addColorStop(0,g.ev?'rgba(214,80,255,.34)':'rgba(140,255,90,.28)');gr.addColorStop(1,g.ev?'rgba(120,20,90,0)':'rgba(60,160,40,0)');c.globalAlpha=life;c.fillStyle=gr;c.beginPath();c.arc(x,y,rr,0,T);c.fill()}
    c.globalCompositeOperation='lighter';for(let j=0;j<(mob?6:12);j++){const u=((t*.5+j/12+g.seed)%1),a=g.seed*3+j*2.1,d=R2*.7*Math.abs(Math.sin(a+j)),x=g.x+Math.cos(a)*d,y=g.y+Math.sin(a)*d*.8-u*30;c.globalAlpha=life*(1-u)*.8;c.strokeStyle=g.ev?'#ffb0f0':'#d8ffb0';c.lineWidth=1.2;c.beginPath();c.arc(x,y,2+u*3,0,T);c.stroke()}
    c.globalAlpha=life*.5;c.strokeStyle=g.ev?'#ff5fd8':'#7dff5a';c.lineWidth=g.ev?2.5:1.5;c.setLineDash([4,7]);c.lineDashOffset=-t*20;c.beginPath();c.arc(g.x,g.y,R2,0,T);c.stroke();c.setLineDash([]);if(g.ev){c.globalAlpha=life*.8;c.strokeStyle='#ff9bf0';c.lineWidth=1.6;for(let j=0;j<3;j++){if(Math.sin(t*9+j*2.3+g.seed)<.55)continue;let a=g.seed+j*2.1+Math.floor(t*6)*1.3,x=g.x+Math.cos(a)*R2*.15,y=g.y+Math.sin(a)*R2*.15;c.beginPath();c.moveTo(x,y);for(let q=1;q<=4;q++){x+=Math.cos(a+(Math.sin(q*7.1+t*31+j)*.9))*R2*.2;y+=Math.sin(a+(Math.sin(q*5.3+t*27+j)*.9))*R2*.2;c.lineTo(x,y)}c.stroke()}}}
  for(const e of r.foes)if(e.psn>t&&e.hp>0){c.globalCompositeOperation='lighter';c.globalAlpha=.5+.2*Math.sin(t*10);c.fillStyle='#7dff5a';c.beginPath();c.arc(e.x,e.y-e.r-6,3,0,T);c.fill()}
  c.restore()}
{const base=battleTick;battleTick=function(dt){base(dt);try{gasFire(dt);jpTick(dt)}catch(err){console.error(err)}}}
{const base=evWorldDraw;evWorldDraw=function(...a){const res=base(...a);try{if(R){gasDraw();droneOrbitDraw();exitGuide();jpDraw()}}catch(err){console.error(err)}return res}}
/* ── 9) 미니게임 뒤 배경음악이 안 나오던 문제: 다음 터치/키 입력 때 바로 다시 재생 ── */
function musicKick(){try{if(!R||mode!=='play'||musicOff||P.mute||document.hidden)return;if(music&&music.paused){musicWait=false;musicRetry=0;music.play().catch(()=>{})}}catch{}}
for(const ev of ['pointerdown','touchend','keydown'])document.addEventListener(ev,musicKick,true);
{const base=mmClose;mmClose=function(...a){const res=base(...a);setTimeout(()=>{try{musicWait=false;musicRetry=0;musicSync();musicKick()}catch{}},250);return res}}
{const st=document.createElement('style');st.textContent=`
.jpbox{text-align:center}.jpimg{width:96px;height:auto;display:block;margin:0 auto 4px;filter:drop-shadow(0 0 12px #ffd24a);animation:jpbob 1s ease-in-out infinite alternate}@keyframes jpbob{to{transform:translateY(-4px) scale(1.04)}}.jpreels{display:flex;gap:10px;justify-content:center;margin:10px 0}
.jpreel{width:74px;height:84px;border-radius:14px;background:linear-gradient(180deg,#2a1a00,#5a3a00 50%,#2a1a00);border:3px solid #ffd24a;font-size:42px;display:flex;align-items:center;justify-content:center;box-shadow:0 0 18px #ffb40066 inset,0 0 12px #ffd24a88;filter:blur(.6px)}
.jpreel.stop{filter:none;animation:jpstop .35s}@keyframes jpstop{0%{transform:scale(1.25)}100%{transform:scale(1)}}
.jpres{min-height:60px;color:#fff3c4;font-size:15px;line-height:1.6}.jpres b{color:#ffd24a;font-size:20px}.jpres b.jpbig{font-size:26px;animation:jpflash .4s infinite alternate;text-shadow:0 0 12px #ffcf4a}
@keyframes jpflash{to{color:#fff;transform:scale(1.08)}}`;document.head.append(st)}
/* ===== END ROUND Q BLOCK ===== */
