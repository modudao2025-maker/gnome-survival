
/* ===== MODES BLOCK : 몬스터 카트 레이스 (격납고에서 언제든 · 본편 12:00 레이스 게이트) — 2바퀴 · 드리프트 · 아이템전 · 거미줄 · 함정 ===== */
const MM={kind:null,cv:null,ctx:null,el:null,keys:new Set(),touch:{},tap:{},tapK:new Set(),last:0,raf:0,st:null,test:null,opts:null};
const mmRot=()=>document.body.classList.contains('rotview');
/* 화면 좌표 → 미니게임 화면 좌표 (대체 90° 회전일 때 손가락 방향과 일치) */const mmPt=e=>mmRot()?{x:e.clientY,y:innerWidth-e.clientX}:{x:e.clientX,y:e.clientY};
function mmFit(ctx,im,x,y,size,rot=0,alpha=1){if(!im)return;const s=size/Math.max(im.width,im.height);ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);if(rot)ctx.rotate(rot);ctx.drawImage(im,-im.width*s/2,-im.height*s/2,im.width*s,im.height*s);ctx.restore()}
function mmSize(){const el=MM.el;if(!el)return;const vv=window.visualViewport,iw=vv?vv.width:innerWidth,ih=vv?vv.height:innerHeight,w=mmRot()?ih:iw,h=mmRot()?iw:ih,k=Math.min(2,devicePixelRatio||1);MM.W=w;MM.H=h;MM.cv.width=Math.round(w*k);MM.cv.height=Math.round(h*k);MM.cv.style.width=w+'px';MM.cv.style.height=h+'px';MM.k=k}
function mmMobile(){return document.body.classList.contains('mobile')||matchMedia('(pointer:coarse)').matches}
/* 미니게임은 전체 화면으로: 안드로이드·PC는 브라우저 전체 화면 요청(버튼을 누른 순간에만 가능), 아이폰은 미지원이라 화면 전체를 덮는 방식 유지 */
function mmFull(){try{if(!mmMobile()||document.fullscreenElement||document.webkitFullscreenElement)return;const de=document.documentElement,f=de.requestFullscreen||de.webkitRequestFullscreen;if(!f)return;const pr=f.call(de);MM.fsOwn=true;if(pr&&pr.catch)pr.catch(()=>{MM.fsOwn=false})}catch{}}
function mmOpen(kind,opts){if(MM.el)mmClose(true);keys.clear();mmFull();MM.kind=MINI[kind]?kind:'race';MM.opts=opts||null;const G=MINI[MM.kind];const el=document.createElement('div');el.id='mm';el.className='k-'+MM.kind+(mmMobile()?' mob':'');el.innerHTML=`<canvas></canvas>
  <div class="mm-top">${MM.opts&&MM.opts.campaign?'':`<button data-a="quit">✕<span> ${L('격납고','Hangar')}</span></button>`}<span class="mm-title"></span></div>
  <div class="mm-pad${G.side?' side':''}">${G.pad()}</div>
  <div class="mm-result" hidden></div>`;
  document.body.append(el);MM.el=el;MM.cv=el.querySelector('canvas');MM.ctx=MM.cv.getContext('2d');mmSize();el.querySelector('.mm-pad').hidden=!mmMobile();
  const q=el.querySelector('[data-a=quit]');if(q)q.onclick=()=>mmClose();
  for(const b of el.querySelectorAll('[data-h]')){const k=b.dataset.h,on=e=>{e.preventDefault();MM.touch[k]=true;b.classList.add('on')},off=e=>{e.preventDefault();MM.touch[k]=false;b.classList.remove('on')};b.addEventListener('pointerdown',()=>{MM.tap[k]=true});
    b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off)}
  const stick=el.querySelector('[data-c=joy]');if(stick){const knob=stick.querySelector('i'),mv=e=>{const r=stick.getBoundingClientRect(),c0=mmPt({clientX:r.left+r.width/2,clientY:r.top+r.height/2}),p=mmPt(e),half=Math.max(r.width,r.height)/2,dx=(p.x-c0.x)/half,dy=(p.y-c0.y)/half,l=Math.max(1,Math.hypot(dx,dy));MM.touch.jx=dx/l;MM.touch.jy=dy/l;knob.style.transform=`translate(${dx/l*30}px,${dy/l*30}px)`};
    stick.addEventListener('pointerdown',e=>{e.preventDefault();try{stick.setPointerCapture(e.pointerId)}catch{}mv(e)});stick.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType!=='mouse')mv(e)});
    const end=()=>{MM.touch.jx=0;MM.touch.jy=0;knob.style.transform=''};stick.addEventListener('pointerup',end);stick.addEventListener('pointercancel',end)}
  MM.st=G.new();MM.last=performance.now();cancelAnimationFrame(MM.raf);MM.raf=requestAnimationFrame(mmLoop)}
function mmClose(silent){cancelAnimationFrame(MM.raf);if(MM.el)MM.el.remove();MM.el=null;MM.kind=null;MM.st=null;MM.keys.clear();MM.touch={};const o=MM.opts;MM.opts=null;MM.fj=null;if(o&&o.campaign)return;if(MM.fsOwn){MM.fsOwn=false;try{(document.exitFullscreen||document.webkitExitFullscreen)?.call(document)?.catch?.(()=>{})}catch{}}if(!silent)home()}
addEventListener('keydown',e=>{if(!MM.el)return;e.stopImmediatePropagation();if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();if(e.code==='Escape'&&!(MM.opts&&MM.opts.campaign)){mmClose();return}MM.keys.add(e.code);if(!e.repeat)MM.tapK.add(e.code)},true);
addEventListener('keyup',e=>{if(MM.el){e.stopImmediatePropagation();MM.keys.delete(e.code)}},true);
addEventListener('resize',()=>{if(MM.el)mmSize()});if(window.visualViewport)visualViewport.addEventListener('resize',()=>{if(MM.el)mmSize()});
/* 짧게 눌렀다 뗀 입력 한 번 = 반드시 한 번 처리 */const mmTap=(codes,name)=>{const hit=codes.some(c=>MM.tapK.has(c))||!!MM.tap[name];for(const c of codes)MM.tapK.delete(c);if(name)MM.tap[name]=false;return hit};
const mmk=(...cs)=>cs.some(k=>MM.keys.has(k));
function mmLoop(now){if(!MM.el)return;let dt=Math.min(.05,(now-MM.last)/1000);MM.last=now;if(MM.test&&MM.test.fast)dt=.05;
  const st=MM.st,G=MINI[MM.kind];if(st&&!st.over)G.step(st,dt);MM.tap={};MM.tapK.clear();if(st)G.draw(st);MM.raf=requestAnimationFrame(mmLoop)}
function mmResult(win,lines){const box=MM.el.querySelector('.mm-result');box.hidden=false;box.innerHTML=`<h2>${win?L('우승!','VICTORY!'):L('완주','FINISHED')}</h2>${lines.map(l=>`<p>${l}</p>`).join('')}`;
  const o=MM.opts;if(o&&o.campaign){const rank=MM.st.result.rank;button(box,L('▶ 전투로 복귀 (보상 받기)','▶ Back to battle (claim reward)'),()=>{mmClose(true);o.onEnd&&o.onEnd(rank)},'go');return}
  button(box,L('다시 하기','Again'),()=>{box.hidden=true;MM.st=MINI[MM.kind].new()});button(box,L('격납고로','Hangar'),()=>mmClose())}
function mmHullArt(){return (P.ship===0&&ART_IMG.ship)||shipArt(P.ship)||ART_IMG.ship||ART2_IMG.ship[0]}

/* ================= 코스: 닫힌 고리 1개 + 안쪽 지름길(짧지만 함정·거미·탐식자) · 2바퀴 ================= */
const RC_STEP=16,RC_LAPS=2,RC_HW=165,RC_SHW=118;
function rcBuild(){if(rcBuild.c)return rcBuild.c;let pts=[[0,0],[1900,0],[2450,320],[2550,950],[2200,1500],[1500,1620],[1000,1280],[520,1600],[-60,1460],[-420,900],[-360,300]];
  for(let k=0;k<4;k++){const o=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];o.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}pts=o}
  const res=(arr,closed)=>{const out=[[...arr[0]]];let carry=0;const n=closed?arr.length:arr.length-1;for(let i=0;i<n;i++){const a=arr[i],b=arr[(i+1)%arr.length];const L2=Math.hypot(b[0]-a[0],b[1]-a[1]);let u=RC_STEP-carry;while(u<=L2){out.push([a[0]+(b[0]-a[0])*u/L2,a[1]+(b[1]-a[1])*u/L2]);u+=RC_STEP}carry=L2-(u-RC_STEP)}return out};
  let m=res(pts,true);let k0=0,best=1e9;for(let i=0;i<m.length;i++){const d=Math.hypot(m[i][0]-200,m[i][1]-0);if(d<best){best=d;k0=i}}m=m.slice(k0).concat(m.slice(0,k0));
  const mk2=(arr,closed)=>{const n=arr.length,a=[],k=[];for(let i=0;i<n;i++){const p0=arr[closed?(i-1+n)%n:Math.max(0,i-1)],p1=arr[closed?(i+1)%n:Math.min(n-1,i+1)];a.push(Math.atan2(p1[1]-p0[1],p1[0]-p0[0]))}
    for(let i=0;i<n;i++){const i0=closed?(i-2+n)%n:Math.max(0,i-2),i1=closed?(i+2)%n:Math.min(n-1,i+2);let da=a[i1]-a[i0];da=(da+Math.PI*3)%T-Math.PI;k.push(da/(RC_STEP*4))}return {x:arr.map(p=>p[0]),y:arr.map(p=>p[1]),a,k,n,L:n*RC_STEP,closed}};
  const main=mk2(m,true);
  const near=(x,y)=>{let bi=0,bd=1e9;for(let i=0;i<main.n;i++){const d=Math.hypot(main.x[i]-x,main.y[i]-y);if(d<bd){bd=d;bi=i}}return bi};
  const ia=near(2050,80),ib=near(1500,1600),A=[main.x[ia],main.y[ia]],B=[main.x[ib],main.y[ib]],Mid=[1700,760];
  let sp=[A,[A[0]*.6+Mid[0]*.4,A[1]*.6+Mid[1]*.4],Mid,[Mid[0]*.6+B[0]*.4,Mid[1]*.6+B[1]*.4],B];for(let k=0;k<3;k++){const o=[sp[0]];for(let i=0;i<sp.length-1;i++){const a=sp[i],b=sp[i+1];o.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}o.push(sp[sp.length-1]);sp=o}
  const sc=mk2(res(sp,false),false);sc.sa=ia*RC_STEP;sc.sb=ib*RC_STEP;
  const ta=main.a[ia],dx=Math.cos(sc.a[3]),dy=Math.sin(sc.a[3]);sc.side=Math.sign(Math.cos(ta)*dy-Math.sin(ta)*dx)||1;
  return rcBuild.c={main,sc}}
function rcAt(path,s){const n=path.n;let f=s/RC_STEP;if(path.closed)f=((f%n)+n)%n;else f=cl(f,0,n-1.001);const i=Math.floor(f),u=f-i,j=path.closed?(i+1)%n:Math.min(n-1,i+1);
  let da=path.a[j]-path.a[i];da=(da+Math.PI*3)%T-Math.PI;return {x:path.x[i]+(path.x[j]-path.x[i])*u,y:path.y[i]+(path.y[j]-path.y[i])*u,a:path.a[i]+da*u,k:path.k[i]}}
function rcPos(st,q){const C=rcBuild(),pt=q.sc!=null?rcAt(C.sc,q.sc):rcAt(C.main,q.s);return {x:pt.x-Math.sin(pt.a)*q.d,y:pt.y+Math.cos(pt.a)*q.d,a:pt.a,k:pt.k}}
function rcProg(q){const C=rcBuild();return q.lap*C.main.L+(q.sc!=null?C.sc.sa+q.sc*(C.sc.sb-C.sc.sa)/C.sc.L:q.s)}
const RACERS=[['집게 질주자','Claw sprinter','u9_06',.86,1.06],['해파리 유령','Jelly wraith','u9_08',.8,1.03],['뼈갑 돌격자','Bone rammer','u9_17',.92,1.08],['촉수 방랑자','Tentacle rover','u9_45',.82,1.04]];
const ITEMS={magnet:['🧲','자석','Magnet','앞 레이서에게 끌려가며 가속','Pulls you to the racer ahead'],oil:['🛢','기름','Oil','뒤에 기름 → 밟으면 회전','Drops oil behind you'],missile:['🚀','미사일','Missile','앞 레이서를 추적해 격추','Homes in on the racer ahead'],boost:['⚡','부스터','Boost','1.2초 급가속','1.2 s speed burst'],shield:['🛡','방패','Shield','다음 공격 1번 막기','Blocks the next hit']};
function raceNew(){const C=rcBuild(),M=C.main,S=C.sc,sp=Math.max(400,spd(P.ship)*1.95);
  const me={me:true,name:L('나','YOU'),s:0,sc:null,lap:0,d:0,v:0,max:sp,item:null,spin:0,web:0,bump:0,dead:0,inv:0,boost:0,mag:0,shield:0,drift:false,dch:0,fin:0,hits:0,deaths:0};
  const ais=RACERS.map((n,i)=>({name:L(n[0],n[1]),art:n[2],skill:n[3],s:M.L-40-i*36,sc:null,lap:-1,d:[-60,60,-20,20][i],v:0,max:sp*n[4],item:null,itemT:0,spin:0,web:0,bump:0,dead:0,inv:0,boost:0,mag:0,shield:0,drift:false,dch:0,fin:0,hits:0,deaths:0,tgt:null,react:0,short:Math.random()<.5+n[3]*.4}));
  const ob={rocks:[],pits:[],spiders:[],boxes:[],oil:[],webs:[],missiles:[],chomp:null};
  const onMain=(s,d,r)=>{const p=rcAt(M,s);return {x:p.x-Math.sin(p.a)*d,y:p.y+Math.cos(p.a)*d,r}},onSc=(s,d,r)=>{const p=rcAt(S,s);return {x:p.x-Math.sin(p.a)*d,y:p.y+Math.cos(p.a)*d,r}};
  for(let s=300;s<M.L-200;s+=RC_STEP*6){const k=rcAt(M,s).k;if(Math.abs(k)>.0026&&Math.random()<.35)ob.rocks.push({...onMain(s,-Math.sign(k)*(RC_HW-30-rand(40)),18+rand(8)),k:'ast'+(1+Math.floor(rand(3))),rot:rand(T)})}
  const SL=S.L;for(const [u,d] of [[.24,-42],[.5,48],[.76,-40]])ob.pits.push(onSc(SL*u,d,30));
  for(let u=.12;u<.92;u+=.08)ob.rocks.push({...onSc(SL*u,rand(2*RC_SHW-40)-(RC_SHW-20),16+rand(6)),k:'ast'+(1+Math.floor(rand(3))),rot:rand(T)});
  ob.chomp={s:SL*.62,ph:0};
  for(const [u,side] of [[.3,1],[.7,-1]]){const p=rcAt(S,SL*u);ob.spiders.push({s:SL*u,side,x:p.x-Math.sin(p.a)*side*(RC_SHW+34),y:p.y+Math.cos(p.a)*side*(RC_SHW+34),a:p.a,cd:1+rand(1.5)})}
  for(const u of [.18,.55,.85]){const s=M.L*u,p=rcAt(M,s),side=Math.random()<.5?1:-1;ob.spiders.push({s,side,x:p.x-Math.sin(p.a)*side*(RC_HW+34),y:p.y+Math.cos(p.a)*side*(RC_HW+34),a:p.a,cd:1+rand(2)})}
  for(const u of [.1,.42,.74]){for(const d of [-80,-27,27,80])ob.boxes.push({...onMain(M.L*u,d,20),t:0})}for(const d of [-40,40])ob.boxes.push({...onSc(SL*.45,d,20),t:0});
  return {t:-3,me,ais,all:[me,...ais],ob,order:[],cam:{x:0,y:0,a:0},over:false,fx:[]}}
function rcSpin(st,q,sec,why){if(q.dead>0||q.inv>0)return;if(q.shield>0){q.shield=0;st.fx.push({...q.pos,t:.4,kind:'shield'});return}q.spin=Math.max(q.spin,sec);q.v*=.4;q.drift=false;q.dch=0;if(q.me)st.msg=[why,1.2]}
function rcKill(st,q,why){if(q.dead>0||q.inv>0)return;const C=rcBuild(),pos=q.pos;st.fx.push({x:pos.x,y:pos.y,t:.6,kind:'boom'});q.dead=1.4;q.deaths++;q.v=0;
  let back=(q.sc!=null?C.sc.sa:q.s)-420;if(back<0){if(q.lap>0){back+=C.main.L;q.lap--}else back=0}q.sc=null;q.s=back;q.d=0;if(q.me)st.msg=[why+L(' · 뒤에서 재시작',' · respawn behind'),1.6]}
function rcRank(st,q){const arr=st.all.slice().sort((a,b)=>(b.fin?1e9-b.fin:rcProg(b))-(a.fin?1e9-a.fin:rcProg(a)));return arr.indexOf(q)+1}
function rcItemRoll(st,q){const rank=rcRank(st,q),n=st.all.length,w=rank===1?{oil:4,shield:3,boost:2,missile:1}:rank>=n-1?{magnet:4,missile:4,boost:3,oil:1,shield:1}:{missile:3,magnet:2,boost:2,oil:2,shield:2};let tot=0;for(const k in w)tot+=w[k];let u=Math.random()*tot;for(const k in w){if((u-=w[k])<0)return k}return 'boost'}
function rcAhead(st,q){let best=null,bd=1e9;const pq=rcProg(q);for(const o of st.all){if(o===q||o.fin||o.dead>0)continue;const d=rcProg(o)-pq;if(d>0&&d<bd){bd=d;best=o}}return best?[best,bd]:null}
function rcUse(st,q){const it=q.item;if(!it)return;q.item=null;const pos=q.pos;
  if(it==='boost')q.boost=1.2;else if(it==='shield')q.shield=6;else if(it==='magnet'){const a=rcAhead(st,q);q.mag=2.6;q.magT=a?a[0]:null}
  else if(it==='oil')st.ob.oil.push({x:pos.x-Math.cos(pos.a)*30,y:pos.y-Math.sin(pos.a)*30,r:26,t:22,owner:q});
  else if(it==='missile'){const a=rcAhead(st,q);st.ob.missiles.push({x:pos.x,y:pos.y,a:pos.a,v:q.v+260,tgt:a?a[0]:null,t:4,owner:q})}
  st.used=(st.used||0)+(q.me?1:0);if(q.me)st.msg=[ITEMS[it][0]+' '+L(ITEMS[it][1],ITEMS[it][2])+'!',.8]}
function raceStep(st,dt){st.t+=dt;if(st.t<0){for(const q of st.all)q.pos=rcPos(st,q);return}const C=rcBuild(),M=C.main,S=C.sc,ob=st.ob,A=1500;
  /* 조작은 화면 방향 그대로: 가고 싶은 쪽으로 스틱/방향키 → 그 방향의 트랙 옆쪽 성분만큼 조향 (화면은 회전하지 않음) */
  const jx=(mmk('KeyD','ArrowRight')?1:0)-(mmk('KeyA','ArrowLeft')?1:0)+(MM.touch.jx||0),jy=(mmk('KeyS','ArrowDown')?1:0)-(mmk('KeyW','ArrowUp')?1:0)+(MM.touch.jy||0),drift=mmk('ShiftLeft','ShiftRight','KeyK','KeyX')||MM.touch.drift||MM.test?.drift,itemTap=mmTap(['ControlLeft','ControlRight','KeyJ','KeyE'],'item'),useItem=mmk('ControlLeft','ControlRight','KeyJ','KeyE')||MM.touch.item||MM.test?.item;
  /* PC(키보드): 차 기준 조작 — ←→ 핸들, ↑ 가속, Space/↓ 브레이크, Shift 드리프트, Ctrl 아이템. 휴대폰은 화면 방향 스틱 + 자동 가속 */
  const kb=!mmMobile()&&!MM.touch.jx&&!MM.touch.jy,kSteer=(mmk('KeyD','ArrowRight')?1:0)-(mmk('KeyA','ArrowLeft')?1:0),kGas=mmk('KeyW','ArrowUp')||!!MM.test?.gas,kBrake=mmk('Space','KeyS','ArrowDown');st.kb=kb;
  if(st.msg){st.msg[1]-=dt;if(st.msg[1]<=0)st.msg=null}
  for(const q of st.all){if(q.fin)continue;if(q.dead>0){q.dead-=dt;if(q.dead<=0){q.inv=1.4;q.v=120;q.pos=rcPos(st,q)}continue}
    for(const k of ['spin','web','bump','inv','boost','mag','shield'])if(q[k]>0)q[k]-=dt;
    const pt=q.sc!=null?rcAt(S,q.sc):rcAt(M,q.s),hw=q.sc!=null?RC_SHW:RC_HW,kap=pt.k,R2=1/Math.max(1e-5,Math.abs(kap));
    let st2=0,dr=false,use=false;
    if(q.me){const nx=-Math.sin(pt.a),ny=Math.cos(pt.a);st2=MM.test&&MM.test.steer!=null?cl(MM.test.steer,-1,1):kb?kSteer:cl((jx*nx+jy*ny)*1.4,-1,1);dr=!!drift;use=itemTap||!!useItem&&!q.useHeld;q.useHeld=!!useItem}
    else{q.react-=dt;if(q.react<=0){q.react=.18+(1-q.skill)*.3;let tgt=0;
        if(q.sc==null&&q.s<S.sa&&q.s>S.sa-700&&q.short&&q.lap>=0)tgt=S.side*(RC_HW-40);
        const pos=q.pos||rcPos(st,q),ca=Math.cos(pos.a),sa=Math.sin(pos.a);const lethal=new Set([...ob.pits,...(ob.chompPos?[ob.chompPos]:[])]);for(const h of [...ob.pits,...(ob.chompPos?[{...ob.chompPos,r:62}]:[]),...ob.rocks,...ob.oil]){const rx=h.x-pos.x,ry=h.y-pos.y,al=rx*ca+ry*sa,lat=-rx*sa+ry*ca+q.d,deadly=h.r>=30;if(al>-20&&al<(deadly?320:260)&&Math.abs(lat-tgt)<h.r+(deadly?40:26)&&Math.random()<q.skill+(deadly?.14:0))tgt=lat+(tgt<lat?-1:1)*(h.r+(deadly?52:38))}
        if(q.mag>0&&q.magT)tgt=q.magT.d;q.tgt=cl(tgt,-hw+18,hw-18)}
      st2=cl(((q.tgt??0)-q.d)/40,-1,1);const lim0=Math.sqrt(A*R2);dr=q.v>lim0*.92&&Math.abs(kap)>.0018&&Math.random()<q.skill+.1||q.drift&&Math.abs(kap)>.0012;
      q.itemT-=dt;if(q.item&&q.itemT<=0){const a=rcAhead(st,q),pq=rcProg(q),behind=st.all.some(o=>o!==q&&!o.fin&&pq-rcProg(o)>0&&pq-rcProg(o)<260);
        if((q.item==='missile'||q.item==='magnet')&&a&&a[1]<1100||q.item==='oil'&&behind||q.item==='boost'&&Math.abs(kap)<.001||q.item==='shield'||q.itemT<-6)use=true}}
    if(use&&q.item&&q.pos)rcUse(st,q);
    q.d+=st2*(q.drift?330:280)*dt;
    let vmax=q.max*(q.boost>0?1.42:1)*(q.mag>0?1.3:1);if(!q.me){const lead=rcProg(st.me)-rcProg(q);vmax*=lead>500?1.1:lead>150?1.04:lead<-900?.95:1}
    if(q.me&&kb&&!(MM.test&&MM.test.steer!=null)){if(kBrake)vmax*=.18;else if(!kGas)vmax*=.38}
    if(q.spin>0)vmax*=.25;if(q.web>0)vmax*=.42;if(q.bump>0)vmax*=.6;
    const lim=Math.sqrt(A*(dr?1.9:1)*R2);
    if(dr&&q.v>200){if(!q.drift){q.drift=true;q.dch=0}q.dch+=dt*(Math.abs(kap)>.0015?1.4:.5)}else if(q.drift){q.drift=false;if(q.dch>1.5){q.boost=Math.max(q.boost,1.2);if(q.me){st.msg=[L('🔥 슈퍼 터보!','🔥 SUPER TURBO!'),.8];st.turbo=(st.turbo||0)+1}}else if(q.dch>.6){q.boost=Math.max(q.boost,.7);if(q.me){st.msg=[L('⚡ 미니 터보!','⚡ MINI TURBO!'),.6];st.turbo=(st.turbo||0)+1}}q.dch=0}
    if(q.v>lim){q.v-=(q.v-lim)*(dr?1.5:4.2)*dt;if(!dr)q.d-=Math.sign(kap)*(q.v/lim-1)*600*dt;if(q.me&&!dr&&q.v>lim*1.08&&!st.msg)st.msg=[L('코너에서 미끄러짐! 드리프트를 써 보세요','Sliding! Try drifting in corners'),.9]}
    q.v+=cl(vmax-q.v,(q.me&&kb&&kBrake?-1100:-700)*dt,(q.boost>0?520:300)*dt);
    if(Math.abs(q.d)>hw-12){q.d=Math.sign(q.d)*(hw-12);if(q.v>220)q.v*=1-1.8*dt}
    const step=q.v*dt;
    if(q.sc!=null){q.sc+=step;if(q.sc>=S.L){q.sc=null;q.s=S.sb;q.d=cl(q.d,-RC_HW+20,RC_HW-20)}}
    else{const prev=q.s;q.s+=step;if(prev<S.sa&&q.s>=S.sa&&q.lap>=0&&q.d*S.side>45){q.sc=q.s-S.sa;q.d=cl(q.d-S.side*45,-RC_SHW+16,RC_SHW-16);if(q.me)st.short=(st.short||0)+1}
      if(q.s>=M.L){q.s-=M.L;q.lap++;if(q.lap>=RC_LAPS){q.fin=st.t;st.order.push(q)}else if(q.me&&q.lap>0)st.msg=[L('🏁 마지막 바퀴!','🏁 FINAL LAP!'),1.5]}}
    q.pos=rcPos(st,q)}
  const ch=ob.chomp;if(ch){ch.ph+=dt;const sw=Math.sin(ch.ph*.95)*(RC_SHW-22),p=rcAt(S,ch.s);ob.chompPos={x:p.x-Math.sin(p.a)*sw,y:p.y+Math.cos(p.a)*sw,r:34}}
  for(const q of st.all){if(q.fin||q.dead>0||!q.pos)continue;const x=q.pos.x,y=q.pos.y;
    for(const h of ob.rocks){if(Math.hypot(h.x-x,h.y-y)<h.r+12&&!(q.bump>0)){q.bump=.5;q.v*=.55;q.hits++;st.fx.push({x,y,t:.25,kind:'hit'})}}
    for(const h of ob.pits)if(Math.hypot(h.x-x,h.y-y)<h.r*.7)rcKill(st,q,L('🕳 균열 구덩이에 빠짐!','🕳 Fell into a rift!'));
    if(q.dead>0)continue;if(ob.chompPos&&Math.hypot(ob.chompPos.x-x,ob.chompPos.y-y)<40){rcKill(st,q,L('👄 탐식자에게 먹힘!','👄 Eaten by the chomper!'));continue}
    for(const h of ob.oil)if(h.owner!==q&&Math.hypot(h.x-x,h.y-y)<h.r+10&&!(h.hit??=new Set()).has(q)){h.hit.add(q);rcSpin(st,q,1.1,L('🛢 기름에 미끄러짐!','🛢 Slipped on oil!'))}
    for(const b of ob.boxes)if(b.t<=0&&Math.hypot(b.x-x,b.y-y)<b.r+16){b.t=3;if(!q.item){q.item=rcItemRoll(st,q);q.itemT=.5+rand(2.5);if(q.me){st.msg=[`${ITEMS[q.item][0]} ${L(ITEMS[q.item][1],ITEMS[q.item][2])} ${st.kb?L('획득! Ctrl로 사용','get! Press Ctrl'):L('획득! 아이템 버튼으로 사용','get! Press ITEM to use')}`,1.8];st.got=(st.got||0)+1}}}
    for(const w of ob.webs)if(Math.hypot(w.x-x,w.y-y)<w.r+12&&!(w.hit??=new Set()).has(q)){w.hit.add(q);if(q.shield>0)q.shield=0;else{q.web=1.3;q.v*=.6;if(q.me){st.msg=[L('🕸 거미줄에 걸림!','🕸 Webbed!'),1];st.webbed=(st.webbed||0)+1}}}
    for(const o of st.all){if(o===q||o.fin||o.dead>0||!o.pos)continue;const dx=o.pos.x-x,dy=o.pos.y-y,d=Math.hypot(dx,dy);if(d<26&&d>0){q.d+=(26-d)/4*(q.d<o.d?-1:1)}}}
  for(const b of ob.boxes)if(b.t>0)b.t-=dt;
  for(const h of ob.oil)h.t-=dt;ob.oil=ob.oil.filter(h=>h.t>0);
  for(const sp of ob.spiders){if(sp.shoot>0)sp.shoot-=dt;sp.cd-=dt;if(sp.cd>0)continue;const near=st.all.filter(q=>q.pos&&!q.fin&&q.dead<=0&&Math.hypot(q.pos.x-sp.x,q.pos.y-sp.y)<520).sort((a,b)=>Math.hypot(a.pos.x-sp.x,a.pos.y-sp.y)-Math.hypot(b.pos.x-sp.x,b.pos.y-sp.y));if(!near.length)continue;sp.cd=1.6+rand(1.2);
    const lead=near[0],ax=lead.pos.x+Math.cos(lead.pos.a)*lead.v*.45-sp.x,ay=lead.pos.y+Math.sin(lead.pos.a)*lead.v*.45-sp.y,l=Math.hypot(ax,ay)||1;
    ob.webs.push({x:sp.x,y:sp.y,vx:ax/l*300,vy:ay/l*300,r:22,t:1.8});sp.shoot=.3}
  for(const w of ob.webs){w.x+=w.vx*dt;w.y+=w.vy*dt;w.t-=dt}ob.webs=ob.webs.filter(w=>w.t>0);
  for(const m of ob.missiles){m.t-=dt;const tg=m.tgt;if(tg&&tg.pos&&!tg.fin&&tg.dead<=0){const want=Math.atan2(tg.pos.y-m.y,tg.pos.x-m.x);let da=(want-m.a+Math.PI*3)%T-Math.PI;m.a+=cl(da,-4*dt,4*dt)}m.x+=Math.cos(m.a)*m.v*dt;m.y+=Math.sin(m.a)*m.v*dt;
    for(const q of st.all){if(q===m.owner||q.fin||q.dead>0||!q.pos)continue;if(Math.hypot(q.pos.x-m.x,q.pos.y-m.y)<24){m.t=0;st.fx.push({x:m.x,y:m.y,t:.4,kind:'boom'});rcSpin(st,q,1.3,L('🚀 미사일에 격추!','🚀 Hit by a missile!'));break}}}
  ob.missiles=ob.missiles.filter(m=>m.t>0);for(const f of st.fx)f.t-=dt;st.fx=st.fx.filter(f=>f.t>0);
  if(st.me.fin&&!st.over){st.over=true;const rank=st.order.indexOf(st.me)+1;st.result={rank,win:rank===1};
    mmResult(rank===1,[L(`순위 ${rank} / 5 · 기록 ${st.me.fin.toFixed(2)}초`,`Place ${rank} / 5 · ${st.me.fin.toFixed(2)} s`),L(`지름길 ${st.short||0}회 · 터보 ${st.turbo||0}회 · 재시작 ${st.me.deaths}회`,`Shortcut ${st.short||0}× · turbo ${st.turbo||0}× · respawns ${st.me.deaths}`)])}
  if(!st.over&&st.order.length>=4&&!st.me.fin){st.over=true;st.result={rank:5,win:false};mmResult(false,[L('몬스터 4마리가 모두 먼저 들어왔습니다 · 5위','All four monsters finished first · 5th place'),L(`재시작 ${st.me.deaths}회`,`${st.me.deaths} respawns`)])}}
function raceDraw(st){const x=MM.ctx,Wd=MM.W,Hd=MM.H,C=rcBuild(),M=C.main,S=C.sc,ob=st.ob,mob=mmMobile(),z=mob?.72:.8,me=st.me.pos||rcPos(st,st.me);x.setTransform(MM.k,0,0,MM.k,0,0);
  const cam=st.cam;cam.x+=(me.x-cam.x)*.2;cam.y+=(me.y-cam.y)*.2;cam.a=0;const lookX=Math.cos(me.a)*90,lookY=Math.sin(me.a)*60;
  x.fillStyle='#050b18';x.fillRect(0,0,Wd,Hd);x.save();x.translate(Wd/2-lookX*z,Hd/2-lookY*z);x.scale(z,z);x.translate(-cam.x,-cam.y);
  x.fillStyle='#8fb3d9';x.globalAlpha=.35;for(let i=0;i<220;i++)x.fillRect(((i*397)%3800)-700,((i*233)%2600)-500,2,2);x.globalAlpha=1;
  const strokePath=(P2,w,col,dash)=>{x.lineJoin='round';x.lineCap='round';x.strokeStyle=col;x.lineWidth=w;if(dash)x.setLineDash(dash);x.beginPath();for(let i=0;i<P2.n;i++)i?x.lineTo(P2.x[i],P2.y[i]):x.moveTo(P2.x[i],P2.y[i]);if(P2.closed)x.closePath();x.stroke();x.setLineDash([])};
  strokePath(M,RC_HW*2+10,'#3a5a7a');strokePath(M,RC_HW*2,'#14243a');strokePath(S,RC_SHW*2+8,'#7a3a2a');strokePath(S,RC_SHW*2,'#2a1612');strokePath(M,2,'#3fd0ff88',[24,18]);strokePath(S,2,'#ff9a4a88',[16,14]);
  {const p=rcAt(M,0);x.save();x.translate(p.x,p.y);x.rotate(p.a);for(let i=0;i<13;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'#fff':'#111';x.fillRect(j*12-12,-RC_HW+i*19.2,12,19.2)}x.restore()}
  {const p=rcAt(M,S.sa-260);x.save();x.translate(p.x-Math.sin(p.a)*S.side*(RC_HW+46),p.y+Math.cos(p.a)*S.side*(RC_HW+46));x.fillStyle='#ffb07a';x.font='bold 22px system-ui';x.textAlign='center';x.fillText(L('지름길 ↘ 함정·거미 주의','Shortcut ↘ traps & spiders'),0,0);x.restore()}
  const im=ART2_IMG.scn4||{},f4=A4('foe4');
  for(const h of ob.pits){const g=x.createRadialGradient(h.x,h.y,2,h.x,h.y,h.r);g.addColorStop(0,'#000');g.addColorStop(.7,'#2a0a3a');g.addColorStop(1,'#a04aff');x.fillStyle=g;x.beginPath();x.arc(h.x,h.y,h.r,0,T);x.fill()}
  for(const h of ob.rocks){x.fillStyle='#0006';x.beginPath();x.ellipse(h.x+4,h.y+6,h.r,h.r*.8,0,0,T);x.fill();mmFit(x,im[h.k],h.x,h.y,h.r*2.3,h.rot)}
  for(const h of ob.oil){x.fillStyle='#111c';x.beginPath();x.ellipse(h.x,h.y,h.r*1.3,h.r,0,0,T);x.fill();x.strokeStyle='#6a5acd';x.lineWidth=2;x.stroke()}
  for(const b of ob.boxes){if(b.t>0)continue;const bob=Math.sin(st.t*4+b.x)*3,hue=(st.t*120+b.x)%360;x.save();x.translate(b.x,b.y+bob);const g=x.createRadialGradient(0,0,4,0,0,34);g.addColorStop(0,'#fff8');g.addColorStop(1,'#fff0');x.fillStyle=g;x.beginPath();x.arc(0,0,34,0,T);x.fill();x.rotate(Math.sin(st.t*2)*.25);x.fillStyle=`hsl(${hue},90%,60%)`;x.strokeStyle='#fff';x.lineWidth=3;x.fillRect(-17,-17,34,34);x.strokeRect(-17,-17,34,34);x.rotate(-Math.sin(st.t*2)*.25);x.fillStyle='#fff';x.font='900 24px system-ui';x.textAlign='center';x.fillText('?',0,9);x.restore()}
  for(const w of ob.webs){x.save();x.translate(w.x,w.y);x.strokeStyle='#eef';x.lineWidth=1.5;for(let k=0;k<6;k++){x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(k)*w.r,Math.sin(k)*w.r);x.stroke()}x.beginPath();x.arc(0,0,w.r*.6,0,T);x.stroke();x.restore()}
  for(const sp of ob.spiders){x.save();if(sp.shoot>0){x.fillStyle='#fff';x.globalAlpha=.6;x.beginPath();x.arc(sp.x,sp.y,32,0,T);x.fill();x.globalAlpha=1}x.restore();mmFit(x,f4['u9_46']||f4['u9_41'],sp.x,sp.y,58,sp.a+(sp.side>0?0:Math.PI));x.save();x.translate(sp.x,sp.y);x.fillStyle='#e6e6ff';x.font='bold 11px system-ui';x.textAlign='center';x.fillText(L('거미','Spider'),0,-34);x.restore()}
  if(ob.chompPos){const c2=ob.chompPos,open=.5+.5*Math.sin(st.t*8);x.save();x.translate(c2.x,c2.y);x.fillStyle='#5a0a1a';x.beginPath();x.arc(0,0,40,0,T);x.fill();x.fillStyle='#ff3b5a';x.beginPath();x.moveTo(0,0);x.arc(0,0,40,-.2-.5*open,.2+.5*open);x.closePath();x.fill();x.fillStyle='#fff';for(let k=0;k<8;k++){x.save();x.rotate(k*T/8);x.beginPath();x.moveTo(30,-4);x.lineTo(40,0);x.lineTo(30,4);x.fill();x.restore()}x.fillStyle='#ffd0d8';x.font='bold 12px system-ui';x.textAlign='center';x.fillText(L('탐식자','Chomper'),0,-48);x.restore()}
  for(const m of ob.missiles){x.save();x.translate(m.x,m.y);x.rotate(m.a);x.fillStyle='#ff6b3a';x.fillRect(-10,-3,20,6);x.fillStyle='#ffd27a';x.beginPath();x.moveTo(-10,-3);x.lineTo(-22,0);x.lineTo(-10,3);x.fill();x.restore()}
  for(const f of st.fx){x.save();x.globalAlpha=Math.min(1,f.t*3);if(f.kind==='boom'){x.fillStyle='#ffb347';x.beginPath();x.arc(f.x,f.y,40*(1-f.t)+6,0,T);x.fill()}else if(f.kind==='shield'){x.strokeStyle='#9fe8ff';x.lineWidth=3;x.beginPath();x.arc(f.x,f.y,30,0,T);x.stroke()}else{x.fillStyle='#fff';x.fillRect(f.x-3,f.y-3,6,6)}x.restore()}
  const drawRacer=q=>{if(q.dead>0||!q.pos)return;const p=q.pos,rot=p.a+Math.PI/2+(q.spin>0?st.t*18:0)+(q.drift?-Math.sign(p.k||1)*.35:0);x.save();if(q.inv>0)x.globalAlpha=.5+.5*Math.sin(st.t*30);
    if(q.drift&&q.dch>.3){x.fillStyle=q.dch>1.5?'#ff7a1a':'#5fd0ff';for(let k=0;k<3;k++){x.beginPath();x.arc(p.x-Math.cos(p.a)*22+rand(8)-4,p.y-Math.sin(p.a)*22+rand(8)-4,3,0,T);x.fill()}}
    if(q.boost>0){x.fillStyle='#ffcf5a';x.beginPath();x.moveTo(p.x-Math.cos(p.a)*18-Math.sin(p.a)*6,p.y-Math.sin(p.a)*18+Math.cos(p.a)*6);x.lineTo(p.x-Math.cos(p.a)*44,p.y-Math.sin(p.a)*44);x.lineTo(p.x-Math.cos(p.a)*18+Math.sin(p.a)*6,p.y-Math.sin(p.a)*18-Math.cos(p.a)*6);x.fill()}
    if(q.me)mmFit(x,mmHullArt(),p.x,p.y,46,rot);else mmFit(x,f4[q.art],p.x,p.y,48,rot-Math.PI);
    if(q.shield>0){x.strokeStyle='#9fe8ff';x.lineWidth=2;x.beginPath();x.arc(p.x,p.y,28,0,T);x.stroke()}if(q.web>0){x.strokeStyle='#eef';x.lineWidth=1;for(let k=0;k<5;k++){x.beginPath();x.moveTo(p.x,p.y);x.lineTo(p.x+Math.cos(k*1.3)*24,p.y+Math.sin(k*1.3)*24);x.stroke()}}
    x.restore();x.save();x.translate(p.x,p.y);x.fillStyle=q.me?'#7ff5ff':'#ffd0e8';x.font='bold 12px system-ui';x.textAlign='center';x.fillText(q.me?L('나','YOU'):q.name,0,-32);x.restore()};
  for(const q of st.ais)drawRacer(q);drawRacer(st.me);x.restore();
  const rank=rcRank(st,st.me),lap=Math.min(RC_LAPS,Math.max(1,st.me.lap+1));x.fillStyle='#0009';x.fillRect(10,48,mob?200:240,mob?66:76);x.fillStyle='#fff';x.textAlign='left';x.font=`900 ${mob?22:26}px system-ui`;x.fillText(L(`${rank}위`,`#${rank}`),20,mob?76:80);
  x.font=`bold ${mob?13:15}px system-ui`;x.fillText(L(`바퀴 ${lap}/${RC_LAPS}`,`Lap ${lap}/${RC_LAPS}`),mob?80:96,mob?74:78);x.fillText(st.me.item?`${ITEMS[st.me.item][0]} ${L(ITEMS[st.me.item][1],ITEMS[st.me.item][2])} — ${L(ITEMS[st.me.item][3],ITEMS[st.me.item][4])}`:L('? 상자를 지나가면 아이템','Drive through ? boxes for items'),20,mob?102:110);
  {const it=MM.el.querySelector('.mm-item'),ib=MM.el.querySelector('[data-h=item]');if(it)it.textContent=st.me.item?ITEMS[st.me.item][0]:'-';if(ib)ib.classList.toggle('ready',!!st.me.item)}
  if(st.me.item&&!mob){x.fillStyle='#0009';x.fillRect(Wd/2-110,Hd-74,220,44);x.textAlign='center';x.fillStyle='#ffe9b0';x.font='900 18px system-ui';x.fillText(`${ITEMS[st.me.item][0]} ${L('Space/J 키로 사용','press Space/J')}`,Wd/2,Hd-46)}
  if(st.me.drift){const g=Math.min(1,st.me.dch/1.5);x.fillStyle='#0008';x.fillRect(Wd/2-80,Hd-(mob?120:40),160,10);x.fillStyle=g>=1?'#ff7a1a':g>.4?'#5fd0ff':'#bcd';x.fillRect(Wd/2-80,Hd-(mob?120:40),160*g,10)}
  {const mw=mob?110:150,mh=mw*.7,mx=Wd-mw-12,my=48,sx=mw/3200,sy=mh/2300;x.fillStyle='#0009';x.fillRect(mx-4,my-4,mw+8,mh+8);x.save();x.translate(mx+mw*.15,my+mh*.08);x.lineWidth=2;x.strokeStyle='#3fd0ff';x.beginPath();for(let i=0;i<M.n;i+=4)i?x.lineTo(M.x[i]*sx,M.y[i]*sy):x.moveTo(M.x[i]*sx,M.y[i]*sy);x.closePath();x.stroke();x.strokeStyle='#ff9a4a';x.beginPath();for(let i=0;i<S.n;i+=4)i?x.lineTo(S.x[i]*sx,S.y[i]*sy):x.moveTo(S.x[i]*sx,S.y[i]*sy);x.stroke();
    for(const b of ob.boxes){if(b.t>0)continue;x.fillStyle='#ffd27a';x.fillRect(b.x*sx-1.5,b.y*sy-1.5,3,3)}for(const q of st.all){if(!q.pos)continue;x.fillStyle=q.me?'#7ff5ff':'#ff7ad0';x.beginPath();x.arc(q.pos.x*sx,q.pos.y*sy,q.me?4:3,0,T);x.fill()}x.restore()}
  MM.el.querySelector('.mm-title').textContent=L('몬스터 레이스','Monster race')+(MM.opts&&MM.opts.campaign?L(' · 본편 레이스 게이트',' · race gate'):'');
  if(st.msg){x.textAlign='center';x.font=`900 ${mob?18:24}px system-ui`;x.fillStyle='#fff3c4';x.strokeStyle='#000a';x.lineWidth=4;x.strokeText(st.msg[0],Wd/2,Hd*.24);x.fillText(st.msg[0],Wd/2,Hd*.24)}
  if(st.t<0){x.textAlign='center';x.font=`900 ${mob?54:80}px system-ui`;x.fillStyle='#fff';x.fillText(Math.ceil(-st.t),Wd/2,Hd/2);x.font=`bold ${mob?13:17}px system-ui`;x.fillText(mob?L('화면 왼쪽 아무 곳이나 누르고 가고 싶은 쪽으로 끌기 · 코너에서 드리프트 꾹 → 놓으면 터보','Touch anywhere on the left and drag where to go · hold DRIFT in corners, release = turbo'):L('←→ 핸들 · ↑ 가속 · Space 브레이크 · Shift 드리프트(놓으면 터보) · Ctrl 아이템 · 2바퀴','←→ steer · ↑ gas · Space brake · Shift drift (release = turbo) · Ctrl item · 2 laps'),Wd/2,Hd/2+40);x.fillText(L(mob?'🎁 반짝이는 ? 상자를 지나가면 아이템 → 아이템 버튼으로 사용':'🎁 반짝이는 ? 상자를 지나가면 아이템 → Ctrl로 사용','🎁 Drive through glowing ? boxes, then press ITEM (Space)'),Wd/2,Hd/2+64)}}
{const st=document.createElement('style');st.textContent=`body.rotview #mm{inset:auto;top:0;left:0;width:100vh;width:100dvh;height:100vw;transform-origin:top left;transform:rotate(90deg) translateY(-100%)}#mm{position:fixed;inset:0;z-index:9000;background:#050b18;touch-action:none;user-select:none;-webkit-user-select:none}#mm canvas{position:absolute;inset:0}
#mm .mm-top{position:absolute;left:8px;top:8px;right:8px;display:flex;gap:10px;align-items:center;color:#e8f3ff;font:700 14px system-ui;pointer-events:none}#mm .mm-top button{pointer-events:auto;padding:6px 12px;border-radius:10px;border:1px solid #2c4a6a;background:#0b1830cc;color:#e8f3ff}
#mm .mm-pad{position:absolute;left:0;right:0;bottom:10px;display:flex;justify-content:space-between;align-items:flex-end;padding:0 14px;pointer-events:none}#mm .mm-pad>*{pointer-events:auto}
#mm .mm-stick{width:96px;height:150px;border-radius:48px;border:2px solid #3fd0ff88;background:#0b183099;color:#bfe8ff;display:flex;align-items:center;justify-content:center;text-align:center;font:700 12px system-ui}
#mm .mm-btns button{min-width:84px;height:76px;border-radius:18px;border:2px solid #3fd0ff88;background:#0b1830cc;color:#e8f3ff;font:800 16px system-ui;display:flex;flex-direction:column;align-items:center;justify-content:center}
#mm .mm-btns{display:flex;gap:10px}#mm .mm-pad.side{top:52px;bottom:8px;align-items:center;padding:0 8px}#mm .mm-pad.side .mm-btns{flex-direction:column;gap:8px}#mm .mm-pad.side .mm-btns .row{display:flex;gap:8px}#mm .mm-pad.side .mm-btns button{min-width:58px;width:58px;height:54px;border-radius:14px;font-size:18px}#mm .mm-pad.side .mm-btns button small{font-size:9px}#mm button.on{background:#1f4a7a}#mm button.ready{border-color:#ffd27a;background:#5a3a00;animation:mmPulse .6s infinite alternate}@keyframes mmPulse{to{box-shadow:0 0 18px #ffd27a}}#mm .mm-joy{width:132px;height:132px;border-radius:50%;border:2px solid #3fd0ff88;background:#0b183099;position:relative}#mm .mm-joy i{position:absolute;left:41px;top:41px;width:50px;height:50px;border-radius:50%;background:#3fd0ffaa}#mm .mm-btns small{font-size:11px;opacity:.85}#mm .mm-btns.tt button[data-h=rot]{border-color:#7ff5ff;background:#0d3346cc}#mm .mm-btns.tt button[data-h=hard]{border-color:#ff9a3f;background:#3a1d08cc}#mm .mm-btns.tt button[data-h=summon]{border-color:#ff6ad5}
#mm.mob .mm-top{justify-content:center;top:4px}#mm.mob.k-tetris .mm-top{justify-content:flex-start}#mm.mob .mm-title{display:none}#mm.mob .mm-top button{padding:4px 10px;opacity:.75;font-size:13px}#mm.mob .mm-top button span{display:none}
#mm .mm-btns.tt{display:grid;grid-template-columns:repeat(2,68px);gap:8px}#mm .mm-btns.tt button{min-width:0;width:68px;height:60px;font-size:22px;border-radius:16px}#mm .mm-btns.tt button.wide{grid-column:span 2;width:auto}#mm .mm-btns.ga button{min-width:92px;height:84px;border-radius:50%;font-size:26px}#mm .mm-btns.ga button[data-h=bomb]{min-width:70px;height:70px;align-self:flex-end}
#mm .mm-result{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:#0b1830ee;border:1px solid #3fd0ff;border-radius:16px;padding:18px 22px;color:#e8f3ff;text-align:center;min-width:260px}#mm .mm-result h2{margin:0 0 8px}#mm .mm-result button{margin:6px;padding:8px 14px;border-radius:10px;border:1px solid #3fd0ff;background:#123058;color:#fff}`;document.head.append(st)}
const MINI={race:{new:raceNew,step:raceStep,draw:raceDraw,pad:()=>`<div></div><div class="mm-btns"><button data-h="drift">${L('드리프트','DRIFT')}<small>${L('코너에서 꾹','hold in corners')}</small></button><button data-h="item">${L('아이템','ITEM')}<small class="mm-item">-</small></button></div>`}};
/* ===== END MODES BLOCK ===== */

/* ── 화면 직접 조작: 레이스 = 왼쪽 어디든 누른 자리가 조이스틱 중심 · 갤러그 = 화면을 끄는 만큼 기체 이동 + 누르는 동안 자동 발사 ── */
{let g=null;
  document.addEventListener('pointerdown',e=>{if(!MM.el||e.target!==MM.cv||g)return;const p=mmPt(e);
    if(MM.kind==='galaga'){g={id:e.pointerId,lx:p.x};MM.touch.fire=true}
    else if(MM.kind==='race'&&p.x>MM.W*.38){const c0=MM.stickC||{x:p.x,y:p.y};g={id:e.pointerId,x0:c0.x,y0:c0.y};MM.fj={x:c0.x,y:c0.y,dx:0,dy:0};if(MM.stickC){const dx=p.x-c0.x,dy=p.y-c0.y,l=Math.hypot(dx,dy)||1,n=Math.min(1,l/(MM.stickR||46));MM.touch.jx=dx/l*n;MM.touch.jy=dy/l*n;MM.fj.dx=dx/l*n*(MM.stickR||46);MM.fj.dy=dy/l*n*(MM.stickR||46)}}},{passive:true});
  document.addEventListener('pointermove',e=>{if(!g||!MM.el||e.pointerId!==g.id)return;const p=mmPt(e);
    if(MM.kind==='galaga'){const st=MM.st;if(st)st.dragX=(st.dragX||0)+(p.x-g.lx)/(MM.gaSc||1)*1.2;g.lx=p.x}
    else if(MM.kind==='race'&&MM.fj){const SR=MM.stickR||46,dx=p.x-g.x0,dy=p.y-g.y0,l=Math.hypot(dx,dy)||1,n=Math.min(1,l/SR);MM.touch.jx=dx/l*n;MM.touch.jy=dy/l*n;MM.fj.dx=dx/l*n*SR;MM.fj.dy=dy/l*n*SR}},{passive:true});
  const up=e=>{if(!g||e.pointerId!==g.id)return;if(MM.kind==='galaga')MM.touch.fire=false;MM.touch.jx=0;MM.touch.jy=0;MM.fj=null;g=null};
  document.addEventListener('pointerup',up,{passive:true});document.addEventListener('pointercancel',up,{passive:true});
  const baseClose=mmClose;mmClose=function(...a){g=null;return baseClose(...a)}}
{const base=raceDraw;raceDraw=function(st){base(st);if(!mmMobile()&&!st.over&&st.t>=0){const x=MM.ctx;x.save();x.setTransform(MM.k,0,0,MM.k,0,0);x.fillStyle='#0009';x.fillRect(MM.W/2-300,MM.H-30,600,24);x.fillStyle='#e8f6ff';x.font='bold 12px system-ui';x.textAlign='center';x.fillText(L('←→ 핸들 · ↑ 가속 · Space 브레이크 · Shift 드리프트 · Ctrl 아이템','←→ steer · ↑ gas · Space brake · Shift drift · Ctrl item'),MM.W/2,MM.H-13);x.restore()}if(!mmMobile()||st.over)return;const x=MM.ctx,f=MM.fj;x.save();x.setTransform(MM.k,0,0,MM.k,0,0);
  if(f){x.globalAlpha=.55;x.strokeStyle='#3fd0ff';x.lineWidth=3;x.beginPath();x.arc(f.x,f.y,58,0,7);x.stroke();x.fillStyle='#3fd0ff';x.beginPath();x.arc(f.x+f.dx,f.y+f.dy,24,0,7);x.fill()}
  else{const cx=96,cy=MM.H-96;x.globalAlpha=.35+.1*Math.sin(performance.now()/300);x.strokeStyle='#3fd0ff';x.lineWidth=2;x.setLineDash([8,8]);x.beginPath();x.arc(cx,cy,56,0,7);x.stroke();x.setLineDash([]);x.fillStyle='#bfe8ff';x.font='bold 12px system-ui';x.textAlign='center';x.fillText(L('여기 어디든','Touch anywhere'),cx,cy-4);x.fillText(L('누르고 끌기','and drag'),cx,cy+12)}
  x.restore()};MINI.race.draw=raceDraw}
