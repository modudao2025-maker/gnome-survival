
/* ===== VRACE : 세로형 몬스터 레이스 — 화면 위쪽이 항상 앞 · 방향키 그대로(← 왼쪽, → 오른쪽) =====
   · 코스: 아래에서 위로 달리는 한 번 완주 트랙 (구불구불한 폭 · 좁은 구간)
   · 장애물: 장벽, 가시 기뢰, 레이저 게이트(켜졌다 꺼짐), 균열 소용돌이(빨아들임), 가속 패드, 아이템 캡슐, 결승 게이트
   · 그림: 같은 화풍의 레이스 시트(RS) · 못 불러오면 간단한 도형 */
const RS={img:null,cv:{},ok:false,
  boxes:{hauler:[73,8,201,355],pylon:[424,83,175,226],boost:[729,81,233,233],capsule:[76,418,192,207],mine:[366,379,276,268],finish:[674,413,341,197],vortex:[54,731,236,247],barrier:[352,774,319,149],crate:[737,748,216,198]},
  urls:['./assets/world/race1.webp','https://d2ol7oe51mr4n9.cloudfront.net/user_3CLYOy400jnjvuWilYtJEJivOfO/49d60610-4085-4b58-b122-410ac6e86e3b.webp'],
  load(){if(this.img)return;const im=new Image();this.img=im;let k=0;im.crossOrigin='anonymous';im.onload=()=>{try{for(const n in this.boxes){const [x,y,w,h]=this.boxes[n],cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(im,x,y,w,h,0,0,w,h);this.cv[n]=cv}this.ok=true}catch(e){console.error(e)}};
    im.onerror=()=>{k++;if(k<this.urls.length)im.src=this.urls[k]};im.src=this.urls[0]},
  get(n){return this.ok?this.cv[n]||null:null}};
setTimeout(()=>RS.load(),1600);
const VR_LEN=15000,VR_ITEMS={magnet:['🧲','자석','Magnet','앞 레이서 쪽으로 끌려가며 가속','Pulls you toward the racer ahead'],oil:['🛢','기름','Oil','뒤에 기름 → 밟으면 회전','Drops oil behind you'],missile:['🚀','미사일','Missile','앞 레이서를 추적해 격추','Homes in on the racer ahead'],boost:['⚡','부스터','Boost','1.4초 급가속','1.4 s speed burst'],shield:['🛡','방패','Shield','다음 충돌 1번 막기','Blocks the next hit']};
const vrCx=y=>Math.sin(y/1500)*260+Math.sin(y/560+1.3)*90,vrHw=y=>{const u=-y;return 250+60*Math.sin(u/900)-(u>3600&&u<4600?70:0)-(u>7600&&u<8400?60:0)};
function vrSpr(x,n,px,py,size,rot=0,al=1){const im=RS.get(n);if(!im)return false;const s=size/Math.max(im.width,im.height);x.save();x.globalAlpha*=al;x.translate(px,py);if(rot)x.rotate(rot);x.drawImage(im,-im.width*s/2,-im.height*s/2,im.width*s,im.height*s);x.restore();return true}
function vrNew(){const sp=Math.max(430,spd(P.ship)*2.05),mk=(o)=>({x:0,y:0,vx:0,v:0,max:sp,item:null,itemT:0,spin:0,web:0,bump:0,dead:0,inv:0,boost:0,mag:0,shield:0,drift:false,lap:0,fin:0,hits:0,deaths:0,...o});
  const me=mk({me:true,name:L('나','YOU'),x:vrCx(0)}),ais=RACERS.map((n,i)=>mk({name:L(n[0],n[1]),art:n[2],skill:n[3],max:sp*n[4]*.97,x:vrCx(0)+[-120,120,-60,60][i],y:[-70,-70,-150,-150][i],react:0,tx:0}));
  me.y=10;const ob={bars:[],mines:[],lasers:[],vort:[],pads:[],caps:[],oil:[],missiles:[]};
  /* 구간별 배치: 리듬감 있게 · 시작 400m는 비움 */
  for(let y=-700;y>-VR_LEN+500;y-=rand(260)+300){const cx=vrCx(y),hw=vrHw(y),u=Math.random(),side=Math.random()<.5?-1:1;
    if(u<.22)ob.bars.push({x:cx+side*(hw*.45),y,w:150,h:48});
    else if(u<.40){const n=1+Math.floor(rand(2));for(let k=0;k<n;k++)ob.mines.push({x:cx+(rand(2)-1)*hw*.75,y:y-k*90,r:24,ph:rand(T)})}
    else if(u<.52&&-y>1500)ob.lasers.push({y,ph:rand(T),per:2.6});
    else if(u<.62&&-y>2000)ob.vort.push({x:cx+side*hw*.35,y,r:44});
    else if(u<.80)ob.pads.push({x:cx+(rand(2)-1)*hw*.55,y,r:34});
    else{for(const d of [-.55,-.18,.18,.55])ob.caps.push({x:cx+d*hw,y,r:22,t:0})}}
  return {t:-3,me,ais,all:[me,...ais],ob,order:[],cam:{x:me.x,y:me.y},over:false,fx:[],kb:false}}
function vrRank(st,q){const arr=st.all.slice().sort((a,b)=>(b.fin?1e9-b.fin:-b.y)-(a.fin?1e9-a.fin:-a.y));return arr.indexOf(q)+1}
function vrAhead(st,q){let best=null,bd=1e9;for(const o of st.all){if(o===q||o.fin||o.dead>0)continue;const d=q.y-o.y;if(d>0&&d<bd){bd=d;best=o}}return best?[best,bd]:null}
function vrRoll(st,q){const rank=vrRank(st,q),n=st.all.length,w=rank===1?{oil:4,shield:3,boost:2,missile:1}:rank>=n-1?{magnet:4,missile:4,boost:3,oil:1,shield:1}:{missile:3,magnet:2,boost:3,oil:2,shield:2};let tot=0;for(const k in w)tot+=w[k];let u=Math.random()*tot;for(const k in w){if((u-=w[k])<0)return k}return 'boost'}
function vrHit(st,q,sec,why,big){if(q.dead>0||q.inv>0||q.fin)return;if(q.shield>0){q.shield=0;q.inv=.6;st.fx.push({x:q.x,y:q.y,t:.4,kind:'shield'});if(q.me)mmS('Rc_Hit',.35,.5);return}
  if(big){q.dead=1.1;q.deaths++;q.v=0;st.fx.push({x:q.x,y:q.y,t:.6,kind:'boom'});if(q.me){st.msg=[why+L(' · 잠시 후 재출발',' · respawning'),1.4];try{navigator.vibrate&&navigator.vibrate([40,30,60])}catch{}}return}
  q.spin=Math.max(q.spin,sec);q.v*=.45;q.hits++;if(q.me){st.msg=[why,1.1];try{navigator.vibrate&&navigator.vibrate(35)}catch{}}}
function vrUse(st,q){const it=q.item;if(!it)return;q.item=null;
  if(it==='boost')q.boost=1.4;else if(it==='shield')q.shield=7;else if(it==='magnet'){const a=vrAhead(st,q);q.mag=2.6;q.magT=a?a[0]:null}
  else if(it==='oil')st.ob.oil.push({x:q.x,y:q.y+40,r:28,t:22,owner:q});
  else if(it==='missile'){const a=vrAhead(st,q);st.ob.missiles.push({x:q.x,y:q.y-30,vx:0,vy:-(q.v+300),tgt:a?a[0]:null,t:4,owner:q});if(q.me)mmS('Comet_Harpoon',.4,.3)}
  if(q.me){st.used=(st.used||0)+1;st.msg=[VR_ITEMS[it][0]+' '+L(VR_ITEMS[it][1],VR_ITEMS[it][2])+'!',.8];mmS('Rc_Boost',.4,.4)}}
const vrLaserOn=(l,t)=>((t/l.per+l.ph/T)%1)<.5;
function vrStep(st,dt){const t0=st.t;st.t+=dt;if(t0<0){if(Math.ceil(-t0)!==Math.ceil(-st.t))mmS(st.t>=0?'Mm_Go':'Mm_Count',.5,.2);return}const ob=st.ob,me=st.me;
  const kb=!mmMobile()&&!MM.touch.jx&&!MM.touch.jy;st.kb=kb;
  const steerK=(mmk('KeyD','ArrowRight')?1:0)-(mmk('KeyA','ArrowLeft')?1:0),gas=mmk('KeyW','ArrowUp')||!!MM.test?.gas,brake=mmk('KeyS','ArrowDown','Space');
  const itemTap=mmTap(['ControlLeft','ControlRight','KeyJ','KeyE'],'item'),useItem=mmk('ControlLeft','ControlRight','KeyJ','KeyE')||MM.touch.item||MM.test?.item;
  if(st.msg){st.msg[1]-=dt;if(st.msg[1]<=0)st.msg=null}
  for(const q of st.all){if(q.fin)continue;if(q.dead>0){q.dead-=dt;if(q.dead<=0){q.inv=1.4;q.v=160;q.x=vrCx(q.y);q.vx=0}continue}
    for(const k of ['spin','bump','inv','boost','mag','shield'])if(q[k]>0)q[k]-=dt;
    const cx=vrCx(q.y),hw=vrHw(q.y);let steer=0,use=false,acc=1;
    if(q.me){const raw=MM.test&&MM.test.steer!=null?cl(MM.test.steer,-1,1):kb?steerK:cl((MM.touch.jx||0)*1.25,-1,1);q.sIn=(q.sIn||0)+(raw-(q.sIn||0))*Math.min(1,dt*(kb?7:12));steer=q.sIn;use=itemTap||!!useItem&&!q.useHeld;q.useHeld=!!useItem;if(kb){acc=brake?.25:gas?1.1:.95}else{const jy=MM.touch.jy||0;acc=jy>.45?.45:jy<-.45?1.12:1.02}}
    else{q.react-=dt;if(q.react<=0){q.react=.15+(1-q.skill)*.25;let tx=cx+(q.lane??=rand(2)-1)*hw*.35;
        const hz=[...ob.bars.map(b=>({x:b.x,y:b.y,r:b.w/2+10})),...ob.mines,...ob.vort.map(v=>({x:v.x,y:v.y,r:v.r+40})),...ob.oil];
        for(const h of hz){const ahead=q.y-h.y;if(ahead>0&&ahead<420&&Math.abs(h.x-tx)<h.r+34&&Math.random()<q.skill+.1)tx=h.x+(tx<h.x?-1:1)*(h.r+46)}
        const pad=ob.pads.find(p=>q.y-p.y>60&&q.y-p.y<380);if(pad&&Math.random()<q.skill*.7)tx=pad.x;
        if(q.mag>0&&q.magT)tx=q.magT.x;q.tx=cl(tx,cx-hw+30,cx+hw-30)}
      steer=cl((q.tx-q.x)/70,-1,1);const lead=me.y-q.y;acc=lead<-500?1.1:lead<-150?1.04:lead>900?.95:1;
      q.itemT-=dt;if(q.item&&q.itemT<=0){const a=vrAhead(st,q),behind=st.all.some(o=>o!==q&&!o.fin&&o.y>q.y&&o.y-q.y<260);if((q.item==='missile'||q.item==='magnet')&&a&&a[1]<1100||q.item==='oil'&&behind||q.item==='boost'||q.item==='shield'||q.itemT<-6)use=true}}
    if(use&&q.item)vrUse(st,q);
    let vmax=q.max*acc*(q.boost>0?1.5:1)*(q.mag>0?1.3:1);if(q.spin>0)vmax*=.3;if(q.bump>0)vmax*=.6;
    q.v+=cl(vmax-q.v,-900*dt,(q.boost>0?620:330)*dt);
    if(q.me){const ht=steer*.5*(q.spin>0?.3:1);q.h=(q.h||0)+(ht-(q.h||0))*Math.min(1,dt*6);const lat=Math.sin(q.h)*q.v*1.05+steer*60;q.vx+=(lat-q.vx)*Math.min(1,dt*10);q.x+=q.vx*dt;q.y-=q.v*Math.cos(q.h*.6)*dt}
    else{const want=steer*(q.spin>0?120:380);q.vx+=(want-q.vx)*Math.min(1,dt*9);q.x+=q.vx*dt;q.y-=q.v*dt}
    const nc=vrCx(q.y),nh=vrHw(q.y);if(Math.abs(q.x-nc)>nh-22){q.x=nc+Math.sign(q.x-nc)*(nh-22);q.vx*=-.25;if(q.v>260){q.v*=1-2.2*dt;if(q.me&&!(st.railT>0)){st.railT=.4;st.fx.push({x:q.x,y:q.y,t:.25,kind:'spark'})}}}
    if(q.y<=-VR_LEN&&!q.fin){q.fin=st.t;st.order.push(q)}}
  if(st.railT>0)st.railT-=dt;
  /* 충돌 */
  for(const q of st.all){if(q.fin||q.dead>0)continue;const x=q.x,y=q.y;
    for(const b of ob.bars)if(Math.abs(b.x-x)<b.w/2+14&&Math.abs(b.y-y)<b.h/2+14&&!(q.bump>0)){q.bump=.5;q.v*=.45;q.y=b.y+b.h/2+16;q.hits++;st.fx.push({x,y,t:.3,kind:'hit'});if(q.me){st.msg=[L('💥 장벽 충돌!','💥 Barrier hit!'),.9];try{navigator.vibrate&&navigator.vibrate(30)}catch{}}}
    for(const m of ob.mines)if(!m.gone&&Math.hypot(m.x-x,m.y-y)<m.r+14){m.gone=true;st.fx.push({x:m.x,y:m.y,t:.5,kind:'boom'});vrHit(st,q,1.1,L('💣 기뢰 폭발!','💣 Mine!'))}
    for(const l of ob.lasers)if(Math.abs(l.y-y)<14&&vrLaserOn(l,st.t)&&!(l.hit??=new Set()).has(q)){l.hit.add(q);vrHit(st,q,1,L('⚡ 레이저 게이트!','⚡ Laser gate!'))}
    for(const v of ob.vort){const d=Math.hypot(v.x-x,v.y-y);if(d<v.r*3.2&&d>1){q.vx+=(v.x-x)/d*900*dt*(1-d/(v.r*3.2));if(d<v.r*.55)vrHit(st,q,0,L('🌀 균열 소용돌이에 빨려 들어감!','🌀 Sucked into a rift!'),true)}}
    for(const p of ob.pads)if(Math.hypot(p.x-x,p.y-y)<p.r+14&&!(p.hit??=new Set()).has(q)){p.hit.add(q);q.boost=Math.max(q.boost,1);if(q.me){st.msg=[L('⚡ 가속 패드!','⚡ Boost pad!'),.6];st.turbo=(st.turbo||0)+1;mmS('Rc_Boost',.45,.4)}}
    for(const c2 of ob.caps)if(c2.t<=0&&Math.hypot(c2.x-x,c2.y-y)<c2.r+16){c2.t=3;if(!q.item){q.item=vrRoll(st,q);q.itemT=.5+rand(2.5);if(q.me){st.got=(st.got||0)+1;st.msg=[`${VR_ITEMS[q.item][0]} ${L(VR_ITEMS[q.item][1],VR_ITEMS[q.item][2])} ${st.kb?L('획득! Ctrl/J로 사용','get! Press Ctrl/J'):L('획득! 아이템 버튼','get! Tap ITEM')}`,1.6];mmS('Rc_Item',.5,.3)}}}
    for(const h of ob.oil)if(h.owner!==q&&Math.hypot(h.x-x,h.y-y)<h.r+10&&!(h.hit??=new Set()).has(q)){h.hit.add(q);vrHit(st,q,1.1,L('🛢 기름에 미끄러짐!','🛢 Slipped on oil!'))}
    for(const o of st.all){if(o===q||o.fin||o.dead>0)continue;const dx=o.x-x,dy=o.y-y,d=Math.hypot(dx,dy);if(d<30&&d>0){q.x-=dx/d*(30-d)*.5}}}
  for(const c2 of ob.caps)if(c2.t>0)c2.t-=dt;for(const h of ob.oil)h.t-=dt;ob.oil=ob.oil.filter(h=>h.t>0);
  for(const m of ob.missiles){m.t-=dt;const tg=m.tgt;if(tg&&!tg.fin&&tg.dead<=0){const a=Math.atan2(tg.y-m.y,tg.x-m.x),sp=Math.hypot(m.vx,m.vy);let ca=Math.atan2(m.vy,m.vx),da=(a-ca+Math.PI*3)%T-Math.PI;ca+=cl(da,-5*dt,5*dt);m.vx=Math.cos(ca)*sp;m.vy=Math.sin(ca)*sp}m.x+=m.vx*dt;m.y+=m.vy*dt;
    for(const q of st.all){if(q===m.owner||q.fin||q.dead>0)continue;if(Math.hypot(q.x-m.x,q.y-m.y)<26){m.t=0;st.fx.push({x:m.x,y:m.y,t:.4,kind:'boom'});vrHit(st,q,1.3,L('🚀 미사일에 격추!','🚀 Hit by a missile!'));break}}}
  ob.missiles=ob.missiles.filter(m=>m.t>0);for(const f of st.fx)f.t-=dt;st.fx=st.fx.filter(f=>f.t>0);
  if(me.fin&&!st.over){st.over=true;const rank=st.order.indexOf(me)+1;st.result={rank,win:rank===1};mmS(rank===1?'Mm_Win':'Mm_Lose',.6,1);
    mmResult(rank===1,[L(`순위 ${rank} / 5 · 기록 ${me.fin.toFixed(2)}초`,`Place ${rank} / 5 · ${me.fin.toFixed(2)} s`),L(`가속 패드 ${st.turbo||0}회 · 아이템 ${st.used||0}회 · 충돌 ${me.hits}회`,`Boost pads ${st.turbo||0}× · items ${st.used||0}× · hits ${me.hits}`)])}
  if(!st.over&&st.order.length>=4&&!me.fin){st.over=true;st.result={rank:5,win:false};mmS('Mm_Lose',.6,1);mmResult(false,[L('몬스터 4마리가 모두 먼저 들어왔습니다 · 5위','All four monsters finished first · 5th place'),L(`충돌 ${me.hits}회`,`${me.hits} hits`)])}}
function vrDraw(st){const x=MM.ctx,Wd=MM.W,Hd=MM.H,ob=st.ob,mob=mmMobile(),me=st.me,z=mob?Math.min(1,Wd/760):Math.min(1.05,Wd/900);x.setTransform(MM.k,0,0,MM.k,0,0);
  const cam=st.cam;cam.y+=(me.y-cam.y)*.3;cam.x+=((me.x*.6+vrCx(me.y-200)*.4)-cam.x)*.08;const T0=st.t;
  /* 배경: 깊은 우주 + 시차 별 */
  const bg=x.createLinearGradient(0,0,0,Hd);bg.addColorStop(0,'#090a24');bg.addColorStop(1,'#03060f');x.fillStyle=bg;x.fillRect(0,0,Wd,Hd);
  const hb=ART2_IMG.bg3&&(ART2_IMG.bg3.hfbg2||ART2_IMG.bg3.hfbg0);if(hb){const sc=Wd/hb.width*1.2,hh=hb.height*sc,oy=((-cam.y*.08)%hh+hh)%hh;x.globalAlpha=.45;for(let k=-1;k<2;k++)x.drawImage(hb,-Wd*.1,oy+k*hh-hh*.0,hb.width*sc,hh);x.globalAlpha=1}
  for(const [n,par,sz,al] of [[90,.25,1.5,.5],[50,.55,2.2,.8]]){x.fillStyle=`rgba(200,225,255,${al})`;for(let i=0;i<n;i++){const sx=(i*373.7)%Wd,sy=(((i*211.3)-cam.y*par)%Hd+Hd)%Hd;x.fillRect(sx,sy,sz,sz)}}
  x.save();x.translate(Wd/2,Hd*.70);x.scale(z,z);x.translate(-cam.x,-cam.y);
  const top=cam.y-Hd*.72/z-60,bot=cam.y+Hd*.32/z+60,step=24;
  /* 트랙 바닥 */
  x.beginPath();for(let y=bot;y>=top;y-=step)x.lineTo(vrCx(y)-vrHw(y),y);for(let y=top;y<=bot;y+=step)x.lineTo(vrCx(y)+vrHw(y),y);x.closePath();
  const tg=x.createLinearGradient(cam.x-300,0,cam.x+300,0);tg.addColorStop(0,'rgba(18,24,52,.92)');tg.addColorStop(.5,'rgba(26,34,70,.92)');tg.addColorStop(1,'rgba(18,24,52,.92)');x.fillStyle=tg;x.fill();
  /* 바닥 패널 줄 */
  x.strokeStyle='rgba(120,150,220,.10)';x.lineWidth=2;for(let y=Math.floor(top/120)*120;y<bot;y+=120){x.beginPath();x.moveTo(vrCx(y)-vrHw(y),y);x.lineTo(vrCx(y)+vrHw(y),y);x.stroke()}
  x.setLineDash([26,30]);x.lineDashOffset=0;x.strokeStyle='rgba(125,255,230,.22)';x.lineWidth=3;for(const f of [-.33,.33]){x.beginPath();for(let y=bot;y>=top;y-=step)x.lineTo(vrCx(y)+f*vrHw(y),y);x.stroke()}x.setLineDash([]);
  /* 가장자리 레일: 네온 빛 + 금속 테 */
  for(const s of [-1,1]){const col=s<0?'#5ff3d6':'#c08bff';x.save();x.shadowColor=col;x.shadowBlur=14;x.strokeStyle=col;x.lineWidth=4;x.beginPath();for(let y=bot;y>=top;y-=step)x.lineTo(vrCx(y)+s*vrHw(y),y);x.stroke();x.restore();
    x.strokeStyle='#3a3f5a';x.lineWidth=7;x.beginPath();for(let y=bot;y>=top;y-=step)x.lineTo(vrCx(y)+s*(vrHw(y)+7),y);x.stroke();
    x.fillStyle='#ffd27a';for(let y=Math.floor(top/90)*90;y<bot;y+=90){const on=((Math.floor(-y/90)+Math.floor(T0*6))%4)===0;x.globalAlpha=on?1:.35;x.beginPath();x.arc(vrCx(y)+s*(vrHw(y)+7),y,3,0,T);x.fill()}x.globalAlpha=1}
  /* 출발선 · 결승 게이트 */
  {const y=0,cx=vrCx(y),hw=vrHw(y);for(let i=0;i<Math.ceil(hw*2/20);i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'#e8f0ff':'#1a1d2e';x.fillRect(cx-hw+i*20,y+j*12,20,12)}}
  {const y=-VR_LEN,cx=vrCx(y),hw=vrHw(y);if(y>top-200&&y<bot+200){x.save();x.globalCompositeOperation='lighter';const g=x.createLinearGradient(0,y-80,0,y+20);g.addColorStop(0,'rgba(255,210,122,0)');g.addColorStop(1,'rgba(255,210,122,.35)');x.fillStyle=g;x.fillRect(cx-hw,y-80,hw*2,100);x.restore();
    for(let i=0;i<Math.ceil(hw*2/22);i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'#ffd27a':'#1a1d2e';x.fillRect(cx-hw+i*22,y-11+j*11,22,11)}
    if(!vrSpr(x,'finish',cx,y-10,hw*2+90))0;}}
  const vis=o=>o.y>top-80&&o.y<bot+80;
  for(const p of ob.pads)if(vis(p)){x.save();x.globalCompositeOperation='lighter';x.globalAlpha=.45+.25*Math.sin(T0*6+p.y);const g=x.createRadialGradient(p.x,p.y,4,p.x,p.y,p.r*1.8);g.addColorStop(0,'rgba(125,255,230,.6)');g.addColorStop(1,'rgba(125,255,230,0)');x.fillStyle=g;x.beginPath();x.arc(p.x,p.y,p.r*1.8,0,T);x.fill();x.restore();
    if(!vrSpr(x,'boost',p.x,p.y,p.r*2.3)){x.fillStyle='#5ff3d6';for(let k=0;k<3;k++){x.beginPath();x.moveTo(p.x-16,p.y+12-k*12);x.lineTo(p.x,p.y-k*12);x.lineTo(p.x+16,p.y+12-k*12);x.lineTo(p.x+16,p.y+18-k*12);x.lineTo(p.x,p.y+6-k*12);x.lineTo(p.x-16,p.y+18-k*12);x.fill()}}}
  for(const v of ob.vort)if(vis(v)){x.save();x.globalCompositeOperation='lighter';const g=x.createRadialGradient(v.x,v.y,4,v.x,v.y,v.r*3.2);g.addColorStop(0,'rgba(170,80,255,.35)');g.addColorStop(1,'rgba(170,80,255,0)');x.fillStyle=g;x.beginPath();x.arc(v.x,v.y,v.r*3.2,0,T);x.fill();x.restore();
    if(!vrSpr(x,'vortex',v.x,v.y,v.r*2.6,T0*1.8)){const g=x.createRadialGradient(v.x,v.y,2,v.x,v.y,v.r);g.addColorStop(0,'#000');g.addColorStop(.7,'#2a0a3a');g.addColorStop(1,'#a04aff');x.fillStyle=g;x.beginPath();x.arc(v.x,v.y,v.r,0,T);x.fill()}}
  for(const h of ob.oil)if(vis(h)){x.fillStyle='rgba(10,8,20,.85)';x.beginPath();x.ellipse(h.x,h.y,h.r*1.3,h.r,0,0,T);x.fill();x.strokeStyle='rgba(160,120,255,.6)';x.lineWidth=2;x.stroke()}
  for(const l of ob.lasers)if(vis(l)){const cx=vrCx(l.y),hw=vrHw(l.y),on=vrLaserOn(l,st.t),k=((st.t/l.per+l.ph/T)%1);
    if(on){x.save();x.globalCompositeOperation='lighter';x.shadowColor='#ff4a6a';x.shadowBlur=18;x.strokeStyle='rgba(255,90,120,.9)';x.lineWidth=6+2*Math.sin(T0*40);x.beginPath();x.moveTo(cx-hw,l.y);x.lineTo(cx+hw,l.y);x.stroke();x.strokeStyle='#fff';x.lineWidth=2;x.stroke();x.restore()}
    else if(k>.85){x.save();x.globalAlpha=.6;x.strokeStyle='#ff8aa0';x.setLineDash([8,10]);x.lineWidth=2;x.beginPath();x.moveTo(cx-hw,l.y);x.lineTo(cx+hw,l.y);x.stroke();x.restore()}
    for(const s of [-1,1])if(!vrSpr(x,'pylon',cx+s*(hw+6),l.y-6,62)){x.fillStyle='#4a4f6a';x.fillRect(cx+s*(hw+6)-10,l.y-14,20,28)}}
  for(const b of ob.bars)if(vis(b)){x.fillStyle='rgba(0,0,0,.35)';x.fillRect(b.x-b.w/2+6,b.y-b.h/2+8,b.w,b.h);if(!vrSpr(x,'barrier',b.x,b.y,b.w+20)){x.fillStyle='#5a5f78';x.fillRect(b.x-b.w/2,b.y-b.h/2,b.w,b.h);x.fillStyle='#ffc24a';for(let i=0;i<5;i++)x.fillRect(b.x-b.w/2+i*30+6,b.y-b.h/2+6,14,b.h-12)}}
  for(const m of ob.mines)if(!m.gone&&vis(m)){x.save();x.globalCompositeOperation='lighter';x.globalAlpha=.35+.35*Math.max(0,Math.sin(T0*7+m.ph));x.fillStyle='#ff3a4a';x.beginPath();x.arc(m.x,m.y,m.r*1.6,0,T);x.fill();x.restore();if(!vrSpr(x,'mine',m.x,m.y,m.r*2.6,T0*.6+m.ph)){x.fillStyle='#6a6f88';x.beginPath();x.arc(m.x,m.y,m.r,0,T);x.fill();x.fillStyle='#ff3a4a';x.beginPath();x.arc(m.x,m.y,6,0,T);x.fill()}}
  for(const c2 of ob.caps)if(c2.t<=0&&vis(c2)){const bob=Math.sin(T0*4+c2.x)*3;x.save();x.globalCompositeOperation='lighter';const g=x.createRadialGradient(c2.x,c2.y+bob,2,c2.x,c2.y+bob,36);g.addColorStop(0,'rgba(200,150,255,.5)');g.addColorStop(1,'rgba(200,150,255,0)');x.fillStyle=g;x.beginPath();x.arc(c2.x,c2.y+bob,36,0,T);x.fill();x.restore();
    if(!vrSpr(x,'capsule',c2.x,c2.y+bob,46,Math.sin(T0*2+c2.x)*.2)){x.fillStyle='#8a5aff';x.fillRect(c2.x-16,c2.y-16+bob,32,32);x.fillStyle='#fff';x.font='900 20px system-ui';x.textAlign='center';x.fillText('?',c2.x,c2.y+7+bob)}}
  for(const m of ob.missiles){x.save();x.translate(m.x,m.y);x.rotate(Math.atan2(m.vy,m.vx));x.fillStyle='#ff6b3a';x.fillRect(-10,-3,20,6);x.fillStyle='#ffd27a';x.beginPath();x.moveTo(-10,-3);x.lineTo(-24-rand(6),0);x.lineTo(-10,3);x.fill();x.restore()}
  const f4=A4('foe4');
  const drawQ=q=>{if(q.dead>0)return;const rot=(q.spin>0?T0*16:0)+(q.me?(q.h||0):cl(q.vx/900,-.35,.35));x.save();if(q.inv>0)x.globalAlpha=.5+.5*Math.sin(T0*30);
    /* 엔진 꼬리 */
    x.save();x.globalCompositeOperation='lighter';const L2=12+q.v/45+(q.boost>0?24:0),g=x.createLinearGradient(q.x,q.y+14,q.x,q.y+14+L2);g.addColorStop(0,q.boost>0?'rgba(255,210,122,.9)':'rgba(125,240,255,.8)');g.addColorStop(1,'rgba(125,240,255,0)');x.fillStyle=g;x.beginPath();x.moveTo(q.x-7,q.y+12);x.lineTo(q.x,q.y+14+L2);x.lineTo(q.x+7,q.y+12);x.closePath();x.fill();x.restore();
    if(q.me)mmFit(x,mmHullArt(),q.x,q.y,50,rot);else mmFit(x,f4[q.art],q.x,q.y,52,rot+Math.PI);
    if(q.shield>0){x.strokeStyle='#9fe8ff';x.lineWidth=2;x.beginPath();x.arc(q.x,q.y,30,0,T);x.stroke()}
    x.restore();x.fillStyle=q.me?'#7ff5ff':'#ffd0e8';x.font='bold 12px system-ui';x.textAlign='center';x.fillText(q.me?L('나','YOU'):q.name,q.x,q.y-34)};
  for(const q of st.ais)drawQ(q);drawQ(me);
  for(const f of st.fx){x.save();x.globalAlpha=Math.min(1,f.t*3);if(f.kind==='boom'){x.globalCompositeOperation='lighter';x.fillStyle='#ffb347';x.beginPath();x.arc(f.x,f.y,44*(1-f.t)+8,0,T);x.fill()}else if(f.kind==='shield'){x.strokeStyle='#9fe8ff';x.lineWidth=3;x.beginPath();x.arc(f.x,f.y,32,0,T);x.stroke()}else{x.fillStyle='#fff7c0';for(let k=0;k<5;k++)x.fillRect(f.x+rand(20)-10,f.y+rand(20)-10,3,3)}x.restore()}
  x.restore();
  /* HUD: 순위 · 남은 거리 · 아이템 · 오른쪽 진행 막대 */
  const rank=vrRank(st,me),rem=Math.max(0,Math.round((VR_LEN+me.y)/10));x.fillStyle='#061226cc';x.beginPath();x.roundRect(10,48,mob?190:230,mob?62:72,12);x.fill();x.fillStyle='#fff';x.textAlign='left';x.font=`900 ${mob?24:28}px system-ui`;x.fillText(L(`${rank}위`,`#${rank}`),20,mob?78:84);
  x.font=`bold ${mob?12:14}px system-ui`;x.fillStyle='#bfe9ff';x.fillText(L(`결승까지 ${rem}m`,`${rem}m to finish`),mob?72:86,mob?76:80);x.fillStyle='#ffe9b0';x.fillText(me.item?`${VR_ITEMS[me.item][0]} ${L(VR_ITEMS[me.item][1],VR_ITEMS[me.item][2])} — ${L(VR_ITEMS[me.item][3],VR_ITEMS[me.item][4])}`:L('보라 캡슐 = 아이템','Purple capsule = item'),20,mob?100:108);
  {const it=MM.el.querySelector('.mm-item'),ib=MM.el.querySelector('[data-h=item]');if(it)it.textContent=me.item?VR_ITEMS[me.item][0]:'-';if(ib)ib.classList.toggle('ready',!!me.item)}
  {const bx=Wd-26,by0=56,bh=Math.min(Hd-130,mob?220:320);x.fillStyle='#061226cc';x.beginPath();x.roundRect(bx-8,by0-8,16,bh+16,8);x.fill();x.strokeStyle='#2b4a66';x.lineWidth=3;x.beginPath();x.moveTo(bx,by0);x.lineTo(bx,by0+bh);x.stroke();x.fillStyle='#ffd27a';x.fillRect(bx-7,by0-2,14,4);
    for(const q of [...st.ais,me]){const u=cl(-q.y/VR_LEN,0,1),yy=by0+bh*(1-u);x.fillStyle=q.me?'#7ff5ff':'#ff7ad0';x.beginPath();x.arc(bx,yy,q.me?6:4,0,T);x.fill();if(q.me){x.strokeStyle='#fff';x.lineWidth=1.5;x.stroke()}}}
  MM.el.querySelector('.mm-title').textContent=L('몬스터 레이스','Monster race')+(MM.opts&&MM.opts.campaign?L(' · 본편 레이스 게이트',' · race gate'):'');
  if(st.msg){x.textAlign='center';x.font=`900 ${mob?18:24}px system-ui`;x.fillStyle='#fff3c4';x.strokeStyle='#000a';x.lineWidth=4;x.strokeText(st.msg[0],Wd/2,Hd*.22);x.fillText(st.msg[0],Wd/2,Hd*.22)}
  if(!mob&&!st.over&&st.t>=0){x.fillStyle='#0009';x.fillRect(Wd/2-260,Hd-30,520,24);x.fillStyle='#e8f6ff';x.font='bold 12px system-ui';x.textAlign='center';x.fillText(L('← → 좌우 이동 · ↑ 가속 · ↓/Space 감속 · Ctrl/J 아이템','← → move · ↑ speed up · ↓/Space slow · Ctrl/J item'),Wd/2,Hd-13)}
  if(st.t<0){x.textAlign='center';x.font=`900 ${mob?54:80}px system-ui`;x.fillStyle='#fff';x.fillText(Math.ceil(-st.t),Wd/2,Hd/2);x.font=`bold ${mob?13:17}px system-ui`;
    x.fillText(mob?L('오른쪽 아래 원형 조이스틱 · 좌우로 조향, 위로 밀면 가속 · 아래로 감속','Round stick bottom-right · steer left/right, push up to speed up, down to slow'):L('위쪽이 앞입니다 · ← → 로 피하고 ↑ 로 가속','Up is forward · dodge with ← → · speed up with ↑'),Wd/2,Hd/2+40);
    x.fillText(L('⚡ 초록 화살표 패드 = 가속 · 💣 기뢰 · 🌀 소용돌이 · 붉은 레이저 피하기','⚡ green arrows = boost · avoid 💣 mines, 🌀 rifts, red lasers'),Wd/2,Hd/2+64)}
  if(mob&&!st.over){const SR=Math.min(62,Hd*.13),cx=Wd-SR-34,cy=Hd-SR-30;MM.stickC={x:cx,y:cy};MM.stickR=SR;const f=MM.fj,kx=f?f.dx:0,ky=f?f.dy:0;x.save();
    const bg2=x.createRadialGradient(cx,cy,SR*.2,cx,cy,SR+14);bg2.addColorStop(0,'rgba(20,40,80,.55)');bg2.addColorStop(1,'rgba(10,20,45,.25)');x.fillStyle=bg2;x.beginPath();x.arc(cx,cy,SR+14,0,T);x.fill();
    x.strokeStyle=f?'rgba(125,255,230,.85)':'rgba(125,200,255,.45)';x.lineWidth=2.5;x.beginPath();x.arc(cx,cy,SR+14,0,T);x.stroke();x.strokeStyle='rgba(125,200,255,.25)';x.lineWidth=1;x.beginPath();x.arc(cx,cy,SR*.55,0,T);x.stroke();
    x.fillStyle='rgba(190,230,255,.55)';for(let k=0;k<4;k++){const a=k*Math.PI/2;x.save();x.translate(cx+Math.cos(a)*(SR+4),cy+Math.sin(a)*(SR+4));x.rotate(a);x.beginPath();x.moveTo(5,0);x.lineTo(-3,-5);x.lineTo(-3,5);x.closePath();x.fill();x.restore()}
    x.globalCompositeOperation='lighter';const kg=x.createRadialGradient(cx+kx,cy+ky,2,cx+kx,cy+ky,SR*.62);kg.addColorStop(0,f?'rgba(125,255,230,.55)':'rgba(125,200,255,.25)');kg.addColorStop(1,'rgba(125,200,255,0)');x.fillStyle=kg;x.beginPath();x.arc(cx+kx,cy+ky,SR*.62,0,T);x.fill();x.globalCompositeOperation='source-over';
    const kk=x.createLinearGradient(cx+kx,cy+ky-SR*.42,cx+kx,cy+ky+SR*.42);kk.addColorStop(0,'#3a5a90');kk.addColorStop(1,'#16264a');x.fillStyle=kk;x.beginPath();x.arc(cx+kx,cy+ky,SR*.42,0,T);x.fill();x.strokeStyle=f?'#bffff3':'#7fa8e0';x.lineWidth=2;x.stroke();
    if(!f&&st.t<3){x.fillStyle='#d8ecff';x.font='bold 11px system-ui';x.textAlign='center';x.fillText(L('조이스틱','STICK'),cx,cy-SR-22)}x.restore()}}
MINI.race={new:vrNew,step:vrStep,draw:vrDraw,pad:()=>`<div class="mm-btns"><button data-h="item">${L('아이템','ITEM')}<small class="mm-item">-</small></button></div><div></div>`};
/* ===== END VRACE ===== */
