
/* ===== ROUND Z-3 : 소리 · 지도 · 이동 이유 · 보상 정리 · 대박 연출 · 진화 광역기 · 감시자/지휘관 =====
   1) 몬스터 소리 늘림 (새 효과음 + 기존 소리 변형)
   2) 항로 지도 새 디자인 · 왼쪽 버튼(전체화면·지도)을 그림 아이콘으로 (글꼴에 따라 X 상자로 보이던 문제)
   3) 수류탄 칸(모바일 버튼) 새 디자인 · 장비 칸: 무기 아래에 짝 액세서리를 세로로 맞춰 정렬
   4) 리프트 신호: 15분 내내 일정 간격으로 먼 곳에 목적지(보급 낙하 · 현상금 · 결정 무더기)를 띄워 이동 유도
   5) 레이스·테트리스 끝: 받을 보상 목록을 결과 화면에 정리
   6) 대박 상자: 화면 전체 불꽃놀이 + 전용 효과음
   7) 진화 무기 광역기: 천둥 그물 · 초신성 왕관 · 절대영도 · 토성의 고리
   8) 정박 감시자: 멀리서 순간이동 등장 연출 · 지휘관: 싸우는 동안 잡몹 감소 + 스킬 5종 */

/* ---- 1) 소리 ---- */
const SFX_CDN='https://d8j0ntlcm91z4.cloudfront.net/user_3CLYOy400jnjvuWilYtJEJivOfO/hf_20261203_';
Object.assign(AUD.sfx,{Mon_Slime:SFX_CDN+'132008_b934e762-6a78-4753-88fc-6b331d8def2c.mp3',Mon_Hiss:SFX_CDN+'132009_ee6c5736-ec1f-498e-943a-8fba560dffe5.mp3',Mon_Death:SFX_CDN+'132008_eca75f79-3ecf-4a5b-b46e-f823ad96384d.mp3',Jp_Burst:SFX_CDN+'132008_cb1b3c1d-d534-44e7-929e-ac6f0e7263b5.mp3',Jp_Fanfare:SFX_CDN+'132009_d564172d-e1f9-4d63-8759-afd3884688a4.mp3'});
for(const k of ['Mon_Hi0','Mon_Hi1','Mon_Hi2','Mon_Hi4','Mon_Hi5','Mon_Hi6','Mon_Lo0','Mon_Lo1','Mon_Lo2','Mon_Lo4','Mon_Lo5','Mon_Lo6','Mon_Growl','Mon_Chirp','Cmd_Skill'])AUD.sfx[k]='./assets/sfx2/'+k+'.ogg';
const MON_NEAR=['Mon_Hi0','Mon_Hi1','Mon_Hi2','Mon_Hi4','Mon_Hi5','Mon_Hi6','Mon_Lo0','Mon_Lo1','Mon_Lo2','Mon_Lo4','Mon_Lo5','Mon_Lo6','Mon_Slime','Mon_Chirp'],zPick=a=>a[Math.floor(Math.random()*a.length)];
let monSndT=3;
{const base=battleTick;battleTick=function(dt,...a){const res=base(dt,...a);try{const r=R;if(r&&!drill&&mode==='play'){monSndT-=dt;if(monSndT<=0){monSndT=2.2+rand(2.5);const near=r.foes.filter(e=>e.hp>0&&Math.hypot(e.x-r.p.x,e.y-r.p.y)<380).length;if(near>=3)play(zPick(MON_NEAR),.22+Math.min(.18,near*.01),.8)}}}catch{}return res}}
{const base=comboAdd;comboAdd=function(r,e,...a){const res=base(r,e,...a);try{if(r&&!drill&&e){if(e.m&&!e.b&&!e.cmd)play('Mon_Death',.5,.4);else if(!e.b&&Math.random()<.07)play(Math.random()<.5?'Mon_Chirp':'Mon_Slime',.22,.25)}}catch{}return res}}
{const base=ball;ball=function(e,...a){try{if(e&&e.hp>0&&Math.random()<.04)play('Mon_Hiss',.25,.9)}catch{}return base(e,...a)}}

/* ---- 2) 왼쪽 버튼 아이콘 (그림) ---- */
const ICO={fs:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  fsx:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>',
  map:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 6.5l6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/><circle cx="12" cy="11" r="1.6" fill="currentColor"/></svg>',
  close:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'};
fsBtnSync=function(){const b=$('fsbtn');if(!b)return;const on=inFS(),h=on?ICO.fsx:ICO.fs;if(b.dataset.ic!==String(on)){b.innerHTML=h;b.dataset.ic=String(on)}b.title=fsLabel();b.classList.toggle('need',!on);document.querySelectorAll('.fsrow').forEach(x=>x.textContent=fsLabel())};
setInterval(()=>{try{const m=$('mapbtn');if(m&&!m.dataset.ic){m.innerHTML=ICO.map;m.dataset.ic=1}fsBtnSync()}catch{}},700);

/* ---- 2b) 항로 지도 ---- */
function mapView(r){const rt=r.route,p=r.p,sig=r.sig||[],all=[{x:rt.x0,y:rt.y0},...rt.pts,{x:p.x,y:p.y},...sig];const pad=380;return {minx:Math.min(...all.map(a=>a.x))-pad,maxx:Math.max(...all.map(a=>a.x))+pad,miny:Math.min(...all.map(a=>a.y))-pad,maxy:Math.max(...all.map(a=>a.y))+pad}}
routeMap=function(){const r=R;if(!r||!r.route||mode!=='play')return;mode='pause';keys.clear();const rt=r.route;
  const ov=document.createElement('div');ov.id='rmap';ov.innerHTML=`<div class="rm-card"><div class="rm-head"><div><b>${L('항로 지도','ROUTE MAP')}</b><small>${L('리프트 핵을 향한 신호 항로','Signal route toward the rift core')}</small></div><button type="button" class="rm-x" aria-label="${L('닫기','Close')}">${ICO.close}</button></div><div class="rm-body"><canvas></canvas><div class="rm-side"></div></div><div class="rm-leg"></div></div>`;document.body.append(ov);
  const cv=ov.querySelector('canvas'),side=ov.querySelector('.rm-side'),leg=ov.querySelector('.rm-leg'),g=cv.getContext('2d');let alive=true,t0=performance.now();
  const shut=()=>{if(!alive)return;alive=false;ov.remove();removeEventListener('keydown',kd,true);resumePlay()};const kd=e=>{if(['Escape','KeyM','KeyP'].includes(e.code)){e.preventDefault();e.stopPropagation();shut()}};addEventListener('keydown',kd,true);
  ov.querySelector('.rm-x').onclick=shut;ov.addEventListener('pointerdown',e=>{if(e.target===ov)shut()});
  const b=rtNext(r),q=b&&b.q,z=rtZone(r),dm=b?Math.round(Math.hypot(b.x-r.p.x,b.y-r.p.y)/10):0;
  side.innerHTML=`<div class="rm-sec"><i>${L('현재 구역','SECTOR')}</i><b>${L(rtZoneName(z)[0],rtZoneName(z)[1])}</b></div>
    <div class="rm-sec"><i>${L('다음 목표','NEXT')}</i><b>${b?(q?L('◆ 점화 임무: ','◆ Task: ')+L(RTQ_INFO[q.tp][0],RTQ_INFO[q.tp][1]):L(`비콘 ${rt.i+1} · ${dm}m`,`Beacon ${rt.i+1} · ${dm}m`)):'-'}</b></div>
    <div class="rm-sec"><i>${L('밝힌 비콘','LIT')}</i><b>${rt.pts.filter(x=>x.lit).length} · ${L('보스 체력','boss HP')} −${Math.round((r.routeCut||0)*100)}%</b></div>
    ${(r.sig||[]).length?`<div class="rm-sec sig"><i>${L('리프트 신호','RIFT SIGNALS')}</i>${r.sig.map(s=>`<b>${SIG_INFO[s.k][0]} ${L(SIG_INFO[s.k][1],SIG_INFO[s.k][2])} · ${Math.round(Math.hypot(s.x-r.p.x,s.y-r.p.y)/10)}m · ${Math.max(0,Math.ceil(s.t-r.t))}${L('초','s')}</b>`).join('')}</div>`:''}`;
  leg.innerHTML=[['beacon',L('비콘','Beacon')],['next',L('다음 비콘','Next')],['sig',L('리프트 신호','Signal')],['pod',L('수리 포드','Repair pod')],['vault',L('보물상자','Vault')],['you',L('나','You')]].map(([k,t])=>`<span class="lg ${k}"><i></i>${t}</span>`).join('');
  const draw=()=>{if(!alive)return;const rect=cv.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1),cw=Math.max(200,rect.width),ch=Math.max(160,rect.height);if(cv.width!==Math.round(cw*dpr)){cv.width=Math.round(cw*dpr);cv.height=Math.round(ch*dpr)}g.setTransform(dpr,0,0,dpr,0,0);
    const tt=(performance.now()-t0)/1000,v=mapView(r),sc=Math.min(cw/(v.maxx-v.minx),ch/(v.maxy-v.miny)),ox=(cw-(v.maxx-v.minx)*sc)/2,oy=(ch-(v.maxy-v.miny)*sc)/2,X=x=>ox+(x-v.minx)*sc,Y=y=>oy+(y-v.miny)*sc,p=r.p;
    const bg=g.createRadialGradient(cw*.5,ch*.45,10,cw*.5,ch*.5,Math.max(cw,ch)*.75);bg.addColorStop(0,'#0f1b3d');bg.addColorStop(1,'#040814');g.fillStyle=bg;g.fillRect(0,0,cw,ch);
    for(let i=0;i<5;i++){const nx=(Math.sin(i*91.7+rt.x0)*.5+.5)*cw,ny=(Math.cos(i*47.3+rt.y0)*.5+.5)*ch,rr=Math.max(cw,ch)*(.18+.08*(i%3)),ng=g.createRadialGradient(nx,ny,0,nx,ny,rr);ng.addColorStop(0,['rgba(120,70,220,.16)','rgba(40,160,200,.13)','rgba(200,80,160,.10)'][i%3]);ng.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=ng;g.fillRect(0,0,cw,ch)}
    g.fillStyle='rgba(220,235,255,.6)';for(let i=0;i<120;i++){const sx=(i*137.51)%cw,sy=(i*71.31+i*i*.37)%ch;g.globalAlpha=.25+.5*((i*13)%7)/7;g.fillRect(sx,sy,i%9?1:1.6,i%9?1:1.6)}g.globalAlpha=1;
    g.strokeStyle='rgba(120,170,255,.07)';g.lineWidth=1;const gs=500*sc;if(gs>14){for(let x=ox-((v.minx%500)+500)%500*sc;x<cw;x+=gs){g.beginPath();g.moveTo(x,0);g.lineTo(x,ch);g.stroke()}for(let y=oy-((v.miny%500)+500)%500*sc;y<ch;y+=gs){g.beginPath();g.moveTo(0,y);g.lineTo(cw,y);g.stroke()}}
    rt.pts.forEach((b2,i)=>{const a=i?rt.pts[i-1]:{x:rt.x0,y:rt.y0};g.save();g.strokeStyle=rtTint(i)+'40';g.lineWidth=Math.max(16,560*sc);g.lineCap='round';g.shadowColor=rtTint(i);g.shadowBlur=18;g.beginPath();g.moveTo(X(a.x),Y(a.y));g.lineTo(X(b2.x),Y(b2.y));g.stroke();g.restore()});
    rt.pts.forEach((b2,i)=>{const a=i?rt.pts[i-1]:{x:rt.x0,y:rt.y0},done=b2.lit;g.save();g.lineCap='round';if(done){g.shadowColor='#5ff3d6';g.shadowBlur=10;g.strokeStyle='#7dffe6';g.lineWidth=2.6}else{g.strokeStyle='rgba(220,240,255,.5)';g.lineWidth=1.6;g.setLineDash([6,7]);g.lineDashOffset=-tt*14}g.beginPath();g.moveTo(X(a.x),Y(a.y));g.lineTo(X(b2.x),Y(b2.y));g.stroke();g.restore()});
    for(const q2 of rt.props){if(q2.used)continue;if(q2.k==='pod'){g.fillStyle='#6dffb5';g.font='bold 10px system-ui';g.textAlign='center';g.fillText('✚',X(q2.x),Y(q2.y)+3)}else{g.fillStyle='rgba(160,180,210,.35)';g.beginPath();g.arc(X(q2.x),Y(q2.y),1.6,0,T);g.fill()}}
    for(const v2 of r.loot||[])if(v2.k===5){const x=X(v2.x),y=Y(v2.y);g.fillStyle='#ffd24a';g.save();g.translate(x,y);g.rotate(Math.PI/4);g.fillRect(-3.5,-3.5,7,7);g.restore()}
    for(const s of r.sig||[]){const x=X(s.x),y=Y(s.y),k=(tt*1.2)%1;g.strokeStyle=`rgba(255,138,208,${1-k})`;g.lineWidth=2;g.beginPath();g.arc(x,y,6+k*18,0,T);g.stroke();g.fillStyle='#ff8ad0';g.beginPath();g.arc(x,y,4.5,0,T);g.fill();g.fillStyle='#ffd0ec';g.font='bold 10px system-ui';g.textAlign='center';g.fillText(L(SIG_INFO[s.k][1],SIG_INFO[s.k][2]),x,y-12)}
    rt.pts.forEach((b2,i)=>{const x=X(b2.x),y=Y(b2.y),cur=i===rt.i,core=b2.type==='core';g.save();
      if(b2.lit){const gg=g.createRadialGradient(x,y,0,x,y,18);gg.addColorStop(0,'rgba(125,255,230,.7)');gg.addColorStop(1,'rgba(125,255,230,0)');g.fillStyle=gg;g.beginPath();g.arc(x,y,18,0,T);g.fill()}
      if(cur){const k=(tt*.9)%1;g.strokeStyle=`rgba(255,255,255,${1-k})`;g.lineWidth=2;g.beginPath();g.arc(x,y,9+k*16,0,T);g.stroke()}
      g.translate(x,y);g.rotate(Math.PI/4);const s=core?8:6.5;g.fillStyle=b2.lit?'#7dffe6':cur?'#ffffff':'#13233f';g.strokeStyle=b2.lit?'#eafffb':cur?'#7dffe6':'#5d7aa3';g.lineWidth=1.8;g.fillRect(-s,-s,s*2,s*2);g.strokeRect(-s,-s,s*2,s*2);g.restore();
      g.fillStyle=b2.lit?'#04121a':cur?'#04121a':'#bfd6f5';g.font='900 9px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(RT_ICON[b2.type],x,y+.5);g.textBaseline='alphabetic';
      if(cur||i%3===2||i===rt.pts.length-1){g.fillStyle=cur?'#ffffff':'#8fa8cc';g.font=`${cur?'bold ':''}10px system-ui`;g.fillText(cur?L('다음 비콘','NEXT'):L(rtZoneName(i+1)[0],rtZoneName(i+1)[1]),x,y+21)}});
    {const x=X(p.x),y=Y(p.y),a=r.angle||0;g.save();const gg=g.createRadialGradient(x,y,0,x,y,22);gg.addColorStop(0,'rgba(255,255,255,.45)');gg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gg;g.beginPath();g.arc(x,y,22,0,T);g.fill();g.translate(x,y);g.rotate(a);g.fillStyle='#ffffff';g.strokeStyle='#04121a';g.lineWidth=1.5;g.beginPath();g.moveTo(9,0);g.lineTo(-6,-6);g.lineTo(-3,0);g.lineTo(-6,6);g.closePath();g.fill();g.stroke();g.restore();g.fillStyle='#fff';g.font='bold 10px system-ui';g.textAlign='center';g.fillText(L('나','YOU'),x,y-14)}
    {const cx=cw-30,cy=30;g.save();g.translate(cx,cy);g.strokeStyle='rgba(190,215,255,.4)';g.lineWidth=1;g.beginPath();g.arc(0,0,16,0,T);g.stroke();g.fillStyle='#ff8a80';g.beginPath();g.moveTo(0,-14);g.lineTo(4,0);g.lineTo(-4,0);g.fill();g.fillStyle='#cfe0ff';g.beginPath();g.moveTo(0,14);g.lineTo(4,0);g.lineTo(-4,0);g.fill();g.fillStyle='#cfe0ff';g.font='bold 9px system-ui';g.textAlign='center';g.fillText('N',0,-19);g.restore()}
    requestAnimationFrame(draw)};requestAnimationFrame(draw)};
{const st=document.createElement('style');st.textContent=`
#rmap{position:fixed;inset:0;z-index:9000;display:grid;place-items:center;background:rgba(2,5,14,.72);backdrop-filter:blur(3px);padding:10px}
#rmap .rm-card{width:min(980px,96vw);height:min(640px,92vh);display:flex;flex-direction:column;border-radius:18px;border:1px solid #2c4a7a;background:linear-gradient(180deg,#0b1430,#060b1c);box-shadow:0 20px 60px #000a,0 0 0 1px #5ff3d622 inset;overflow:hidden}
#rmap .rm-head{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:1px solid #1c2f55;background:linear-gradient(90deg,#0f2246,#0b1430)}
#rmap .rm-head b{display:block;font:900 16px system-ui;letter-spacing:3px;color:#eafffb}#rmap .rm-head small{color:#8fb0d8;font-size:11px}
#rmap .rm-x{display:grid;place-items:center;width:36px;height:36px;padding:0;margin:0;border-radius:10px;border:1px solid #3a5a8a;background:#101d3c;color:#dfefff;cursor:pointer}#rmap .rm-x:hover{border-color:#7dffe6;color:#7dffe6}
#rmap .rm-body{flex:1;display:flex;min-height:0}#rmap canvas{flex:1;min-width:0;width:100%;height:100%;display:block}
#rmap .rm-side{width:220px;flex:none;padding:12px;border-left:1px solid #1c2f55;display:flex;flex-direction:column;gap:10px;overflow:auto}
#rmap .rm-sec{padding:9px 10px;border-radius:12px;background:#0d1a36;border:1px solid #1f365f}#rmap .rm-sec i{display:block;font:800 10px system-ui;font-style:normal;letter-spacing:1.5px;color:#7dffe6;margin-bottom:3px}#rmap .rm-sec b{display:block;font:700 13px system-ui;color:#e8f2ff;line-height:1.35}
#rmap .rm-sec.sig i{color:#ff8ad0}#rmap .rm-sec.sig b{font-size:12px}
#rmap .rm-leg{display:flex;flex-wrap:wrap;gap:6px 14px;padding:8px 14px;border-top:1px solid #1c2f55;font:600 11px system-ui;color:#a9bfdf}
#rmap .lg{display:inline-flex;align-items:center;gap:6px}#rmap .lg i{width:10px;height:10px;display:inline-block}
#rmap .lg.beacon i{background:#7dffe6;transform:rotate(45deg)}#rmap .lg.next i{background:#fff;transform:rotate(45deg);box-shadow:0 0 0 2px #7dffe6}#rmap .lg.sig i{border-radius:50%;background:#ff8ad0;box-shadow:0 0 6px #ff8ad0}
#rmap .lg.pod i{background:none;color:#6dffb5;width:auto;height:auto;font-style:normal}#rmap .lg.pod i::before{content:'✚'}#rmap .lg.vault i{background:#ffd24a;transform:rotate(45deg);width:8px;height:8px}#rmap .lg.you i{width:0;height:0;border-left:10px solid #fff;border-top:5px solid transparent;border-bottom:5px solid transparent}
@media (max-width:700px),(max-height:480px){#rmap .rm-side{width:170px;padding:8px;gap:6px}#rmap .rm-sec{padding:6px 8px}#rmap .rm-sec b{font-size:12px}#rmap .rm-head{padding:6px 10px}#rmap .rm-leg{display:none}}
#mapbtn,#fsbtn{display:grid;place-items:center;color:#d8fff6}#mapbtn svg,#fsbtn svg{display:block}`;document.head.append(st)}

/* ---- 3) 수류탄 모바일 버튼 · 장비 칸 ---- */
grenUi=function(){const r=R,show=!!(r&&mode==='play'&&r.gren>0&&mmMobile());grenBtn.hidden=!show;if(show){const k=String(r.gren);if(grenBtn.dataset.n!==k){grenBtn.dataset.n=k;const src=HFS('item_grenade');grenBtn.innerHTML=`${src?`<img src="${src}" alt="">`:'💣'}<b>${k}</b>`}}};
{const st=document.createElement('style');st.textContent=`#grenB{display:grid;place-items:center;border-radius:18px!important;border:1.5px solid #ffc46e!important;background:linear-gradient(180deg,#1c2446,#0a0e20)!important;box-shadow:0 0 16px #ff9a3a66,inset 0 0 0 1px #ffffff14!important;position:absolute}#grenB img{width:40px;height:40px;object-fit:contain;pointer-events:none}#grenB b{position:absolute;right:-6px;top:-6px;min-width:20px;height:20px;border-radius:10px;background:#ffb04a;color:#1a0f00;font:900 12px/20px system-ui;text-align:center}`;document.head.append(st)}
function gearIcon(i,x,y,s){c.save();c.translate(x,y);if((i===0||i===6)&&artReady(i?'trident':'lance')){c.scale(s/44,s/44);c.rotate(Math.PI/4);c.scale(.9,.9);blit(i?'trident':'lance')}else if(iconArt(i))fitDraw(iconArt(i),0,0,s);else{c.scale(s/44,s/44);c.translate(-22,-22);c.strokeStyle=colors[i];c.lineWidth=3;c.stroke(new Path2D(paths[i]))}c.restore()}
function gearHud(r){const mob=isMob(),S=mob?34:38,G=4,x0=8,y0=33;const ws=[...WPN,...EVO].filter(i=>r.lv[i]>0),pairOf=i=>{for(const [w,a,e] of formula)if((w===i||e===i)&&a>=0)return [a,e,w];return null};
  const used=new Set(),cols=ws.map(i=>{const pr=pairOf(i);if(pr)used.add(pr[0]);return {w:i,a:pr?pr[0]:null,ready:pr&&!r.lv[pr[1]]&&r.lv[pr[2]]>=maxLv(pr[2])&&r.lv[pr[0]]>=maxLv(pr[0])}});
  const extra=[];for(let i=0;i<r.lv.length;i++)if(r.lv[i]>0&&isAcc(i)&&!used.has(i))extra.push(i);
  const box=(x,y,i,kind,ghost,glow)=>{c.save();const g=c.createLinearGradient(0,y,0,y+S);g.addColorStop(0,ghost?'rgba(16,24,46,.45)':'rgba(22,34,66,.92)');g.addColorStop(1,ghost?'rgba(8,12,26,.45)':'rgba(8,13,30,.92)');c.fillStyle=g;c.beginPath();c.roundRect(x,y,S,S,9);c.fill();
    const col=kind==='evo'?'#ffd27a':kind==='acc'?'#b98cff':'#5ff3d6';if(glow){c.shadowColor='#ffd27a';c.shadowBlur=10+6*Math.sin(r.t*6)}c.strokeStyle=ghost?col+'44':col+'cc';c.lineWidth=ghost?1:1.4;c.setLineDash(ghost?[3,3]:[]);c.beginPath();c.roundRect(x+.5,y+.5,S-1,S-1,9);c.stroke();c.setLineDash([]);c.shadowBlur=0;
    c.globalAlpha=ghost?.28:1;gearIcon(i,x+S/2,y+S/2,S*.74);c.globalAlpha=1;if(!ghost){const v=r.lv[i],mx=v>=maxLv(i);c.font=`900 ${mob?9:10}px system-ui`;c.textAlign='right';c.fillStyle=mx?'#ffd27a':'#ffffff';c.strokeStyle='#000c';c.lineWidth=3;const t=mx?'MAX':String(v);c.strokeText(t,x+S-3,y+S-3);c.fillText(t,x+S-3,y+S-3)}c.restore()};
  cols.forEach((o,k)=>{const x=x0+k*(S+G);box(x,y0,o.w,EVO.includes(o.w)||[32,33,34,35,43,44,45,51].includes(o.w)?'evo':'wpn',false,o.ready);if(o.a!=null){c.save();c.strokeStyle=r.lv[o.a]>0?'rgba(185,140,255,.7)':'rgba(185,140,255,.25)';c.lineWidth=2;c.beginPath();c.moveTo(x+S/2,y0+S);c.lineTo(x+S/2,y0+S+G);c.stroke();c.restore();box(x,y0+S+G,o.a,'acc',!(r.lv[o.a]>0),o.ready)}});
  extra.forEach((i,k)=>box(x0+(cols.length+k)*(S+G)+(cols.length?6:0),y0+S+G,i,'acc',false,false))}

/* ---- 4) 리프트 신호: 계속 움직일 목적지 ---- */
const SIG_INFO={drop:['📦','보급 낙하','Supply drop','도착하면 수리·수류탄·골드','Repair, grenade and gold on arrival'],bounty:['🎯','현상금 표적','Bounty','도착하면 정예가 나타남 · 처치 시 보물상자','An elite appears · defeat it for a vault'],cache:['💠','결정 무더기','Crystal cache','도착하면 경험치 결정 대량','A burst of XP crystals']};
function sigSpawn(r,urgent){const p=r.p,a=rand(T);let best=null;for(let k=0;k<6;k++){const aa=a+k*T/6,d=900+rand(450),x=p.x+Math.cos(aa)*d,y=p.y+Math.sin(aa)*d;const away=r.sigHist?Math.hypot(x-r.sigHist.x,y-r.sigHist.y):0;if(!best||away>best.s)best={x,y,s:away}}
  const ks=['drop','bounty','cache'],k=ks[(r.sigN=(r.sigN|0)+1)%3];const s={x:best.x,y:best.y,k,t:r.t+48,born:r.t};(r.sig??=[]).push(s);r.sigHist={x:p.x,y:p.y};
  try{qBanner(L(`📡 리프트 신호 · ${SIG_INFO[k][1]}`,`📡 Rift signal · ${SIG_INFO[k][2]}`),L(SIG_INFO[k][3]+' · 48초 안에 도착',SIG_INFO[k][4]+' · reach it within 48 s'),'#ff8ad0',3.2);play('Evolution_Ready',.3,1)}catch{}}
function sigTick(r,dt){if(drill||!r.route)return;const p=r.p;r.sig??=[];r.sigNext??=45;
  /* 정체 감지: 25초 동안 반경 260 안에만 있으면 신호를 바로 띄움 */
  if(!r.stay||Math.hypot(p.x-r.stay.x,p.y-r.stay.y)>260)r.stay={x:p.x,y:p.y,t:r.t};const stuck=r.t-r.stay.t>25;
  const bossOn=r.boss&&!r.bossDown;if(!bossOn&&r.t>=40&&r.sig.length<2&&(r.t>=r.sigNext||stuck&&r.t-(r.sigLast||0)>12)){sigSpawn(r,stuck);r.sigLast=r.t;r.sigNext=r.t+34+rand(12);if(stuck){r.stay={x:p.x,y:p.y,t:r.t};r.notice=L('📡 한 자리에 오래 있었습니다 · 신호 쪽으로 이동하세요','📡 You stayed put too long · head for the signal');r.until=r.t+3}}
  for(const s of r.sig){const d=Math.hypot(s.x-p.x,s.y-p.y);
    if(s.k==='bounty'&&!s.e&&d<340){const n0=r.foes.length;spawn3(1);const e=r.foes.length>n0?r.foes[n0]:null;if(e){e.x=s.x;e.y=s.y;e.hp=e.max=Math.round(e.max*2.2);e.armor=Math.max(e.armor||0,.3);e.bounty=true;s.e=e;s.t=Math.max(s.t,r.t+30);play('Roar_Elite',.55,.5);r.notice=L('🎯 현상금 표적 출현!','🎯 Bounty target!');r.until=r.t+2.5}else s.done=true}
    else if(s.k==='bounty'&&s.e){if(s.e.hp<=0||!r.foes.includes(s.e)){drop(s.e.x,s.e.y,5);for(let k=0;k<6;k++)drop(s.e.x+rand(60)-30,s.e.y+rand(60)-30,1);s.done=true;r.notice=L('🎯 현상금 획득 · 보물상자!','🎯 Bounty claimed · vault!');r.until=r.t+3;play('Rare_Reward',.5,.4)}}
    else if(d<70){s.done=true;effect(s.x,s.y,70,'#ff8ad0');play('Chest_Open',.4,.3);
      if(s.k==='drop'){const h=Math.round(p.max*.15),g=Math.round(40+r.t*.08);p.hp=Math.min(p.max,p.hp+h);r.earned=(r.earned||0)+g;try{if((r.gren|0)<GREN_MAX)grenPickUp(r)}catch{}r.notice=L(`📦 보급 낙하 · 체력 +${h} · 수류탄 · 골드 +${g} ₿`,`📦 Supply drop · HP +${h} · grenade · +${g} ₿`)}
      else{for(let k=0;k<16;k++)drop(s.x+rand(120)-60,s.y+rand(120)-60,1);r.notice=L('💠 결정 무더기 · 경험치 결정 회수!','💠 Crystal cache · XP crystals!')}r.until=r.t+3}
    if(r.t>s.t&&!(s.k==='bounty'&&s.e&&s.e.hp>0))s.done=true}
  r.sig=r.sig.filter(s=>!s.done)}
function sigDraw(r){for(const s of r.sig||[]){const t=r.t,x=s.x,y=s.y,bob=Math.sin(t*3)*4;c.save();c.globalCompositeOperation='lighter';const k=(t*.8)%1;c.strokeStyle=`rgba(255,138,208,${.6*(1-k)})`;c.lineWidth=3;c.beginPath();c.arc(x,y,40+k*120,0,T);c.stroke();
    const g=c.createRadialGradient(x,y,4,x,y,90);g.addColorStop(0,'rgba(255,138,208,.35)');g.addColorStop(1,'rgba(255,138,208,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,90,0,T);c.fill();
    c.globalAlpha=.35;const bg=c.createLinearGradient(x,y-420,x,y);bg.addColorStop(0,'rgba(255,138,208,0)');bg.addColorStop(1,'rgba(255,138,208,.7)');c.fillStyle=bg;c.fillRect(x-6,y-420,12,420);c.restore();
    const sp=s.k==='drop'?RS.get('crate'):s.k==='cache'?(WA.get('crystal')):null;if(sp){c.save();const sc=74/Math.max(sp.width,sp.height);c.drawImage(sp,x-sp.width*sc/2,y-sp.height*sc/2+bob,sp.width*sc,sp.height*sc);c.restore()}else{c.save();c.font='34px system-ui';c.textAlign='center';c.fillText(SIG_INFO[s.k][0],x,y+12+bob);c.restore()}
    c.save();c.font='900 12px system-ui';c.textAlign='center';const lb=`${L(SIG_INFO[s.k][1],SIG_INFO[s.k][2])} · ${Math.max(0,Math.ceil(s.t-t))}${L('초','s')}`,w=c.measureText(lb).width+18;c.fillStyle='#1a0616d8';c.beginPath();c.roundRect(x-w/2,y-66,w,20,10);c.fill();c.fillStyle='#ffd0ec';c.fillText(lb,x,y-52);c.restore()}}
function sigHud(r){const list=r.sig||[];if(!list.length)return;const mob=isMob();c.save();let y=mob?70:80;for(const s of list){try{edgeMark(s.e&&s.e.hp>0?s.e:s,'#ff8ad0',SIG_INFO[s.k][0])}catch{}const d=Math.round(Math.hypot(s.x-r.p.x,s.y-r.p.y)/10),t=`${SIG_INFO[s.k][0]} ${L(SIG_INFO[s.k][1],SIG_INFO[s.k][2])} · ${d}m · ${Math.max(0,Math.ceil(s.t-r.t))}${L('초','s')}`;c.font=`800 ${mob?11:12}px system-ui`;c.textAlign='right';const w=c.measureText(t).width+18;c.fillStyle='#1a0616c8';c.strokeStyle='#ff8ad088';c.lineWidth=1;c.beginPath();c.roundRect(W-10-w,y-14,w,20,10);c.fill();c.stroke();c.fillStyle='#ffd0ec';c.fillText(t,W-19,y);y+=24}c.restore()}

/* ---- 5) 레이스·테트리스 보상 정리 ---- */
{const base=mmResult;mmResult=function(win,lines,...a){const res=base(win,lines,...a);try{const o=MM.opts;if(o&&o.campaign&&MM.st&&MM.st.result){const rank=MM.st.result.rank,box=MM.el.querySelector('.mm-result');if(box&&!box.querySelector('.rwlist')){
    const it=rank===1?[['🎁',L('보물상자','Vault'),'×2'],['⚡',L('번개 (화면 적 일격)','Lightning (screen strike)'),'×1'],['₿',L('골드','Gold'),'+40']]:rank<=3?[['🎁',L('보물상자','Vault'),'×1'],['₿',L('골드','Gold'),'+20']]:[['₿',L('골드','Gold'),'+10']];
    const el=document.createElement('div');el.className='rwlist';el.innerHTML=`<div class="rwh">${L(`${rank}위 보상 · 획득 아이템`,`Place ${rank} · rewards`)}</div><div class="rwg">${it.map(([ic,n,v])=>`<div class="rwi"><span class="ic">${ic}</span><span class="nm">${n}</span><b>${v}</b></div>`).join('')}</div><small>${L('보물상자는 전투로 돌아가면 기체 옆에 떨어집니다 · 주워서 여세요','Vaults drop next to your ship back in battle · pick them up to open')}</small>`;
    const btn=box.querySelector('button');box.insertBefore(el,btn||null)}}}catch(err){console.error(err)}return res}}
{const st=document.createElement('style');st.textContent=`.rwlist{margin:10px auto 12px;max-width:420px;padding:10px 12px;border-radius:14px;border:1px solid #ffd27a66;background:linear-gradient(180deg,#1d1a3a,#0c0f22);text-align:left}
.rwlist .rwh{font:900 13px system-ui;color:#ffd27a;letter-spacing:1px;margin-bottom:8px}.rwlist .rwg{display:grid;gap:6px}
.rwlist .rwi{display:flex;align-items:center;gap:10px;padding:7px 10px;border-radius:10px;background:#141c3a;border:1px solid #2b3d6a;animation:rwIn .4s ease-out both}.rwlist .rwi:nth-child(2){animation-delay:.12s}.rwlist .rwi:nth-child(3){animation-delay:.24s}
.rwlist .ic{font-size:20px;width:26px;text-align:center}.rwlist .nm{flex:1;color:#e8f2ff;font-weight:700}.rwlist b{color:#ffe9b0;font-size:16px}.rwlist small{display:block;margin-top:8px;color:#9fb4d8;font-size:11px}
@keyframes rwIn{from{opacity:0;transform:translateY(6px) scale(.97)}to{opacity:1;transform:none}}`;document.head.append(st)}

/* ---- 6) 대박 상자 불꽃놀이 ---- */
function fireworks(sec=3.4,ox=null,oy=null){const cv=document.createElement('canvas');cv.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;z-index:99998;pointer-events:none;background:transparent!important;border:0;box-shadow:none';const host=document.createElement('div');host.setAttribute('popover','manual');host.style.cssText='position:fixed;inset:0;margin:0;padding:0;border:0;background:transparent;width:100vw;height:100vh;max-width:none;max-height:none;pointer-events:none;overflow:hidden';cv.style.position='absolute';host.append(cv);document.body.append(host);try{host.showPopover()}catch{};const g=cv.getContext('2d'),dpr=Math.min(2,devicePixelRatio||1);cv.width=innerWidth*dpr;cv.height=innerHeight*dpr;g.scale(dpr,dpr);
  const Wd=innerWidth,Hd=innerHeight,ps=[],rockets=[],cols=['#ffd27a','#7dffe6','#ff8ad0','#b98cff','#fff3c4','#7fc8ff'];let t0=performance.now(),last=t0,nextR=0,flash=1;
  const burst=(x,y,col,n=70)=>{for(let i=0;i<n;i++){const a=rand(T),s=120+rand(320);ps.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1+rand(.8),t:0,col:Math.random()<.2?'#ffffff':col,sz:1.5+rand(2.2)})}for(let i=0;i<18;i++){const a=i/18*T;ps.push({x,y,vx:Math.cos(a)*420,vy:Math.sin(a)*420,life:.55,t:0,col:'#ffffff',sz:2.6,streak:true})}try{play('Jp_Burst',.45,.15)}catch{}vib(40)};
  const tick=now=>{const dt=Math.min(.05,(now-last)/1000);last=now;const el=(now-t0)/1000;g.clearRect(0,0,Wd,Hd);
    if(flash>0){g.fillStyle=`rgba(255,240,200,${flash*.35})`;g.fillRect(0,0,Wd,Hd);flash-=dt*2.5}
    if(el<sec-1&&el>=nextR){nextR=el+.22+rand(.3);rockets.push({x:Wd*(.15+rand(.7)),y:Hd+10,vy:-(Hd*.9+rand(Hd*.4)),ty:Hd*(.15+rand(.35)),col:zPick(cols)})}
    g.globalCompositeOperation='lighter';
    for(const k of rockets){k.y+=k.vy*dt;g.fillStyle=k.col;g.beginPath();g.arc(k.x,k.y,2.5,0,T);g.fill();g.fillStyle='rgba(255,230,180,.4)';g.fillRect(k.x-1,k.y,2,26);if(k.y<=k.ty){k.done=true;burst(k.x,k.y,k.col)}}
    for(let i=rockets.length-1;i>=0;i--)if(rockets[i].done)rockets.splice(i,1);
    for(const p of ps){p.t+=dt;p.vx*=1-1.6*dt;p.vy=p.vy*(1-1.6*dt)+90*dt;const ox=p.x,oy=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;const a=Math.max(0,1-p.t/p.life);g.globalAlpha=a;if(p.streak){g.strokeStyle=p.col;g.lineWidth=p.sz;g.beginPath();g.moveTo(ox,oy);g.lineTo(p.x,p.y);g.stroke()}else{g.fillStyle=p.col;g.beginPath();g.arc(p.x,p.y,p.sz*(.6+a*.6),0,T);g.fill();if(Math.random()<.15){g.fillStyle='#fff';g.fillRect(p.x,p.y,1.4,1.4)}}}
    g.globalAlpha=1;g.globalCompositeOperation='source-over';for(let i=ps.length-1;i>=0;i--)if(ps[i].t>ps[i].life)ps.splice(i,1);
    if(el<sec+1.5||ps.length)requestAnimationFrame(tick);else host.remove()};
  const X0=ox??Wd/2,Y0=oy??Hd*.42;/* 콰콰쾅: 0.18초 간격 3연발 + 마지막 큰 폭발 */[[0,'#ffd27a',90],[.18,'#7dffe6',80],[.36,'#ff8ad0',80],[.62,'#fff3c4',150]].forEach(([dl,col,n],i)=>setTimeout(()=>{burst(X0+(i===3?0:(rand(2)-1)*60),Y0+(i===3?0:(rand(2)-1)*40),col,n);flash=i===3?1:.5;vib(i===3?260:70)},dl*1000));nextR=.7;requestAnimationFrame(tick);setTimeout(()=>{try{play('Jp_Fanfare',.6,.5)}catch{}},500)}
{const base=jpCine;jpCine=function(prize,d,done){const res=base(prize,d,done);try{const big=prize==='jackpot'||(jpCine.rw&&jpCine.rw.length>=3);if(big){const op=1.5;vib([40,60,40,60,40]);setTimeout(()=>{const cv=d.querySelector('.jpcv'),b=cv?cv.getBoundingClientRect():null;fireworks(3.8,b?b.left+b.width/2:null,b?b.top+b.height*.44:null);try{if(R)kick(1.2)}catch{}},op*1000)}}catch(err){console.error(err)}return res};}

/* ---- 7) 진화 무기 광역기 ---- */
const EVX=[];
function evxDmg(r,e,k){const base=(22+r.t*.05)*k;return e.b?base*1.6:e.m||e.cmd?base*2.2:Math.max(base,e.max*.45)}
function evxHitArea(r,x,y,rad,k,col){let n=0;for(const e of r.foes){if(e.hp<=0)continue;if(Math.hypot(e.x-x,e.y-y)<rad+e.r){hit(e,evxDmg(r,e,k),true);n++}}return n}
function evxTick(r,dt){if(drill||!r.lv)return;const p=r.p;r.evx??={};const tk=(id,gap)=>{if(!(r.lv[id]>0))return false;r.evx[id]=(r.evx[id]??gap*.5)-dt;if(r.evx[id]<=0){r.evx[id]=gap;return true}return false};
  if(tk(21,2.4)){const tg=r.foes.filter(e=>e.hp>0&&Math.hypot(e.x-p.x,e.y-p.y)<460).sort(()=>Math.random()-.5).slice(0,7);for(const e of tg){EVX.push({k:'bolt',x:e.x,y:e.y,t:0,life:.5});evxHitArea(r,e.x,e.y,70,1.1)}if(tg.length){EVX.push({k:'storm',x:p.x,y:p.y,t:0,life:.6,rad:460});play('Thunder_Net',.35,.6)}}
  if(tk(8,3.2)){EVX.push({k:'nova',x:p.x,y:p.y,t:0,life:.9,rad:330});evxHitArea(r,p.x,p.y,330,1.3);play('Supernova_Crown',.35,1)}
  if(tk(24,3)){EVX.push({k:'frost',x:p.x,y:p.y,t:0,life:1.1,rad:300});for(const e of r.foes)if(e.hp>0&&Math.hypot(e.x-p.x,e.y-p.y)<300){e.slow=Math.max(e.slow||0,2.2);hit(e,evxDmg(r,e,.6),true)}play('Absolute_Zero_Field',.3,1)}
  if(tk(23,2.6)){EVX.push({k:'ring',x:p.x,y:p.y,t:0,life:1,rad:270});evxHitArea(r,p.x,p.y,270,.9);play('Saturns_Rings',.3,1)}
  for(const f of EVX)f.t+=dt;for(let i=EVX.length-1;i>=0;i--)if(EVX[i].t>EVX[i].life)EVX.splice(i,1)}
function evxDraw(r){if(!EVX.length)return;const p=r.p;c.save();c.globalCompositeOperation='lighter';for(const f of EVX){const k=f.t/f.life,a=1-k;
  if(f.k==='bolt'){c.globalAlpha=a;c.strokeStyle='#d9f2ff';c.lineWidth=3;c.shadowColor='#6fc8ff';c.shadowBlur=18;c.beginPath();let x=f.x+rand(30)-15,y=f.y-520;c.moveTo(x,y);for(let j=0;j<9;j++){x=f.x+(rand(2)-1)*36*(1-j/9);y+=(f.y-(f.y-520))/9;c.lineTo(x,y)}c.lineTo(f.x,f.y);c.stroke();c.shadowBlur=0;const g=c.createRadialGradient(f.x,f.y,0,f.x,f.y,70);g.addColorStop(0,`rgba(180,230,255,${.8*a})`);g.addColorStop(1,'rgba(120,200,255,0)');c.fillStyle=g;c.beginPath();c.arc(f.x,f.y,70,0,T);c.fill()}
  else if(f.k==='storm'){c.globalAlpha=a*.5;c.strokeStyle='#8fd8ff';c.lineWidth=2;c.beginPath();c.arc(p.x,p.y,f.rad*(.85+.15*k),0,T);c.stroke()}
  else if(f.k==='nova'){const rr=f.rad*Math.pow(k,.55),g=c.createRadialGradient(p.x,p.y,rr*.55,p.x,p.y,rr);g.addColorStop(0,'rgba(255,200,90,0)');g.addColorStop(.75,`rgba(255,170,60,${.45*a})`);g.addColorStop(1,`rgba(255,240,190,${.9*a})`);c.fillStyle=g;c.beginPath();c.arc(p.x,p.y,rr,0,T);c.fill();
    c.globalAlpha=a;c.strokeStyle='#fff3c4';c.lineWidth=2;for(let j=0;j<16;j++){const an=j/16*T+f.t;c.beginPath();c.moveTo(p.x+Math.cos(an)*rr*.9,p.y+Math.sin(an)*rr*.9);c.lineTo(p.x+Math.cos(an)*(rr+24*a),p.y+Math.sin(an)*(rr+24*a));c.stroke()}}
  else if(f.k==='frost'){const rr=f.rad*Math.pow(k,.5);c.globalAlpha=a*.8;const g=c.createRadialGradient(p.x,p.y,rr*.3,p.x,p.y,rr);g.addColorStop(0,'rgba(160,230,255,0)');g.addColorStop(1,`rgba(200,245,255,${.5*a})`);c.fillStyle=g;c.beginPath();c.arc(p.x,p.y,rr,0,T);c.fill();c.strokeStyle='#e6fbff';c.lineWidth=2;for(let j=0;j<12;j++){const an=j/12*T;c.save();c.translate(p.x+Math.cos(an)*rr,p.y+Math.sin(an)*rr);c.rotate(an);c.beginPath();c.moveTo(-10,0);c.lineTo(10,0);c.moveTo(0,-7);c.lineTo(0,7);c.stroke();c.restore()}}
  else if(f.k==='ring'){c.globalAlpha=a;c.save();c.translate(p.x,p.y);c.rotate(f.t*6);c.scale(1,.42);c.strokeStyle='#ffe2a8';c.lineWidth=10*a+2;c.shadowColor='#ffcf7a';c.shadowBlur=20;c.beginPath();c.arc(0,0,f.rad*(.6+.4*k),0,T);c.stroke();c.lineWidth=3;c.strokeStyle='#fff';c.beginPath();c.arc(0,0,f.rad*(.6+.4*k)-12,0,T);c.stroke();c.restore()}}c.restore()}

/* ---- 8) 정박 감시자 등장 · 지휘관 ---- */
{const base=spawn3;spawn3=function(type=0,...a){const r=R,n0=r?r.foes.length:0;const res=base(type,...a);try{if(r&&type===3){const e=r.foes.slice(n0).find(o=>o.role==='warden')||r.foes.slice(n0)[0];if(e&&!e.zIn){const an=rand(T),d=isMob()?520:640;e.x=r.p.x+Math.cos(an)*d;e.y=r.p.y+Math.sin(an)*d;e.zIn=r.t+1.8;e.zS=e.s;e.s=0;EVX.push({k:'warp',x:e.x,y:e.y,t:0,life:1.8,e});kick(.7,[200,80,300]);play('Mon_Growl',.7,.5);qBanner(L('⚓ 정박 감시자 출현','⚓ Anchor warden'),L('멀리서 순간이동해 옵니다 · 화살표 방향을 확인하세요','Warping in from afar · follow the arrow'),'#7ff5d2',2.6);r.zWarden=e}}}catch(err){console.error(err)}return res}}
const CMD_SK={barrage:['탄막 폭풍','Bullet storm'],artillery:['포격 지정','Artillery'],summon:['호위대 소환','Summon guard'],dash:['돌격','Charge'],shield:['수호 방벽','Bulwark']};
function cmdSkill(r,e){const ks=Object.keys(CMD_SK).filter(k=>k!==e.zLast);const k=ks[Math.floor(rand(ks.length))];e.zLast=k;const p=r.p;play('Cmd_Skill',.55,.5);kick(.35);e.zSay={t:r.t+1.6,k};
  if(k==='barrage')e.zQ=[0,.35,.7];
  else if(k==='artillery'){for(let j=0;j<4;j++){const a=rand(T),d=j?60+rand(140):0;r.marks.push({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d,t:1.45+j*.18,rad:64})}}
  else if(k==='summon'){for(let j=0;j<5;j++){const n0=r.foes.length;spawn3(0);const o=r.foes[n0];if(o){const a=j/5*T;o.x=e.x+Math.cos(a)*80;o.y=e.y+Math.sin(a)*80;o.hp=o.max=Math.round(o.max*2)}}EVX.push({k:'warp',x:e.x,y:e.y,t:0,life:.8})}
  else if(k==='dash'){e.zDash={t:.8,a:Math.atan2(p.y-e.y,p.x-e.x),go:0}}
  else if(k==='shield')e.zSh=r.t+3.5}
function cmdTick2(r,dt){const e=r.cmdId?cmdFoe(r):null;if(!e||e.hp<=0||(r.cmdIntro>0))return;
  /* 지휘관과의 싸움에 집중: 잡몹 생성 속도 40%로 · 멀리 있는 잡몹은 조금씩 정리 */
  r.spawn+=dt*.6;const plain=r.foes.filter(o=>!o.b&&!o.m&&!o.cmd&&!o.frt&&!o.raid&&!o.hidW&&!o.rtMark&&!o.rtAtk&&!o.warden&&!o.bounty&&o.role!=='warden');if(plain.length>36){let n=0;for(const o of plain){if(n>=2)break;if(Math.hypot(o.x-r.p.x,o.y-r.p.y)>W*.75){o.hp=0;o.gone=true;n++}}r.foes=r.foes.filter(o=>!o.gone)}
  e.zCd=(e.zCd??3.5)-dt;if(e.zCd<=0&&!e.zDash){e.zCd=4.2+rand(1.6);cmdSkill(r,e)}
  if(e.zQ&&e.zQ.length){e.zQt=(e.zQt||0)+dt;while(e.zQ.length&&e.zQt>=e.zQ[0]){e.zQ.shift();const a0=rand(T);for(let j=0;j<14;j++)ball(e,a0+j*T/14,170,'ember')}if(!e.zQ.length){e.zQ=null;e.zQt=0}}
  if(e.zDash){const z=e.zDash;if(z.t>0){z.t-=dt;e.zHold=e.zHold??e.s;e.s=0}else{z.go+=dt;e.x+=Math.cos(z.a)*880*dt;e.y+=Math.sin(z.a)*880*dt;if(z.go>.42){e.s=e.zHold??e.s;e.zHold=null;e.zDash=null}}}}
{const base=hit;hit=function(e,n,...a){try{if(e&&e.cmd&&e.zSh&&R&&R.t<e.zSh)n*=.25}catch{}return base(e,n,...a)}}
function cmdDraw2(r){const e=r.cmdId?cmdFoe(r):null;if(!e||e.hp<=0)return;c.save();
  if(e.zDash&&e.zDash.t>0){const z=e.zDash,k=1-z.t/.8,L2=380;c.save();c.translate(e.x,e.y);c.rotate(z.a);const g=c.createLinearGradient(0,0,L2,0);g.addColorStop(0,'rgba(255,90,80,.55)');g.addColorStop(1,'rgba(255,90,80,0)');c.fillStyle=g;c.fillRect(0,-e.r,L2,e.r*2);c.strokeStyle='rgba(255,210,200,.9)';c.lineWidth=1.5;c.strokeRect(0,-e.r,L2*k,e.r*2);c.restore()}
  if(e.zSh&&r.t<e.zSh){c.globalCompositeOperation='lighter';const rr=e.r*2.1;c.strokeStyle='rgba(255,215,120,.85)';c.lineWidth=2;c.beginPath();for(let j=0;j<=6;j++){const a=j/6*T+r.t;c.lineTo(e.x+Math.cos(a)*rr,e.y+Math.sin(a)*rr)}c.stroke();const g=c.createRadialGradient(e.x,e.y,rr*.4,e.x,e.y,rr);g.addColorStop(0,'rgba(255,215,120,0)');g.addColorStop(1,'rgba(255,215,120,.28)');c.fillStyle=g;c.beginPath();c.arc(e.x,e.y,rr,0,T);c.fill();c.globalCompositeOperation='source-over'}
  if(e.zSay&&r.t<e.zSay.t){const s=`⚔ ${L(CMD_SK[e.zSay.k][0],CMD_SK[e.zSay.k][1])}`;c.font='900 13px system-ui';c.textAlign='center';const w=c.measureText(s).width+18;c.fillStyle='#2a1606e0';c.strokeStyle='#ffcf4a';c.lineWidth=1.2;c.beginPath();c.roundRect(e.x-w/2,e.y-e.r*2.4-26,w,22,11);c.fill();c.stroke();c.fillStyle='#ffe2a8';c.fillText(s,e.x,e.y-e.r*2.4-10)}
  c.restore()}
function warpDraw(r){c.save();c.globalCompositeOperation='lighter';for(const f of EVX){if(f.k!=='warp')continue;const k=f.t/f.life,a=1-k;const rr=40+200*(1-k);c.globalAlpha=a;c.strokeStyle='#7ff5d2';c.lineWidth=3;c.beginPath();c.arc(f.x,f.y,rr,0,T);c.stroke();c.strokeStyle='#ffffff';c.lineWidth=1.5;c.beginPath();c.arc(f.x,f.y,rr*.6,0,T);c.stroke();const g=c.createRadialGradient(f.x,f.y,0,f.x,f.y,90);g.addColorStop(0,`rgba(127,245,210,${.6*a})`);g.addColorStop(1,'rgba(127,245,210,0)');c.fillStyle=g;c.beginPath();c.arc(f.x,f.y,90,0,T);c.fill();
  c.globalAlpha=a*.6;const bg=c.createLinearGradient(f.x,f.y-600,f.x,f.y);bg.addColorStop(0,'rgba(127,245,210,0)');bg.addColorStop(1,'rgba(127,245,210,.8)');c.fillStyle=bg;c.fillRect(f.x-8,f.y-600,16,600)}c.restore()}
/* 연결 */
{const base=battleTick;battleTick=function(dt,...a){const res=base(dt,...a);try{const r=R;if(r&&!drill&&mode==='play'){sigTick(r,dt);evxTick(r,dt);cmdTick2(r,dt);for(const e of r.foes)if(e.zIn&&r.t>=e.zIn){e.s=e.zS??e.s;e.zIn=0}}}catch(err){console.error(err)}return res}}
{const base=warningArt;warningArt=function(...a){const res=base(...a);try{const r=R;if(r){sigDraw(r);evxDraw(r);cmdDraw2(r);warpDraw(r)}}catch(err){console.error(err)}return res}}
{const base=alertBanner;alertBanner=function(...a){const res=base(...a);try{const r=R;if(r&&mode==='play'){sigHud(r);const w=r.zWarden;if(w&&w.hp>0&&r.t<(w.zIn||0)+3)edgeMark(w,'#7ff5d2','⚓')}}catch(err){console.error(err)}return res}}
/* ===== END ROUND Z-3 ===== */
