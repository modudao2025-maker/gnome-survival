
/* ===== ROUND T : 대박 상자 = '리프트 금고 해독' — 우리 세계관(리프트·궤도·홀로그램) 연출 =====
   1) 육각 잠금 링 3겹 + 스캔선 + 해독 % + 16진 코드 흐름
   2) 잠금 조각이 흩어지며 충격파 · 금고 뒤로 리프트(차원 균열)가 세로로 찢어짐
   3) 리프트에서 나온 부품들이 기울어진 궤도를 돌고 · 크리스탈 파편이 감속하며 퍼짐 · 디지털 골드 판독기
   4) 보상은 아래 홀로 슬롯에 도킹 · 글리치 타이틀 */
const JP_URL={c:'./assets/cine/rift_vault_closed.jpg',o:'./assets/cine/rift_vault_open.jpg'},JP_CDN={c:'https://d2ol7oe51mr4n9.cloudfront.net/user_3CLYOy400jnjvuWilYtJEJivOfO/1be0b43d-ad54-4ec0-9b12-d686cfdbe539.jpg',o:'https://d2ol7oe51mr4n9.cloudfront.net/user_3CLYOy400jnjvuWilYtJEJivOfO/ffbf4aa1-0bf6-46fe-99a0-43a990698cc5.jpg'},JP_IMG={};
function jpPreload(){for(const k in JP_URL){if(JP_IMG[k])continue;const im=new Image();im.decoding='async';im.onerror=()=>{if(im.src.indexOf('cloudfront')<0)im.src=JP_CDN[k]};im.src=JP_URL[k];JP_IMG[k]=im}}
setTimeout(jpPreload,1500);
function jpCine(prize,d,done){jpPreload();const imgOK=()=>['c','o'].every(k=>JP_IMG[k]&&JP_IMG[k].complete&&JP_IMG[k].naturalWidth>0);let useImg=imgOK();const big=prize==='jackpot',T=big?6.6:3.4,r=R,gold=Math.round(300+(r?r.t:0)*.6),calm=typeof optGet==='function'&&optGet('calm');
  const cv=document.createElement('canvas'),lowH=innerHeight<560,H=lowH?Math.max(170,Math.min(300,innerHeight-96)):Math.round(Math.min(440,innerWidth*.86)*.8),W=lowH?Math.round(Math.min(innerWidth*.55,H*1.4)):Math.min(440,Math.round(innerWidth*.86));cv.width=W*2;cv.height=H*2;cv.className='jpcv';cv.style.width=W+'px';cv.style.aspectRatio=W+' / '+H;
  const res=document.createElement('div');res.className='jpres';res.id='jpres';const hint=document.createElement('small');hint.className='jphint';hint.textContent=L('화면을 누르면 건너뛰기','Tap to skip');d.append(cv,hint,res);
  const g=cv.getContext('2d');g.scale(2,2);const cx=W/2,cy=H*.44,vault=HF('jp_chest')||lootArt(5),TT=Math.PI*2;
  const icon=k=>typeof k==='string'&&k.startsWith('evo:')?(HF('item'+k.slice(4))||lootArt(5)):k==='vault'?lootArt(5):k==='bomb'?(HF('item_grenade')||null):null,emo={coin:'₿',heal:'✚',bomb:'💣',vault:'🎁'},emoCol={coin:'#ffd24a',heal:'#5dff9a'};
  const rewards=(jpCine.rw&&jpCine.rw.length?jpCine.rw.slice(0,7):{jackpot:['vault','coin','heal','bomb','vault'],items:['vault','vault','vault'],gold:['coin'],heal:['heal'],bomb:['bomb']}[prize]);
  const pool=[];for(let i=0;i<52;i++)if(HF('item'+i))pool.push(HF('item'+i));
  const orbs=[...Array(big?9:5)].map((_,i)=>({o:i%3,ph:i/(big?9:5)*TT,im:pool.length?pool[Math.floor(Math.random()*pool.length)]:null}));
  const shards=[],segs=[],codes=[...Array(10)].map((_,i)=>({x:i<5?14+i*9:W-14-(i-5)*9,y:Math.random()*H,v:40+Math.random()*60}));
  let t0=performance.now(),last=t0,skip=false,ended=false,opened=false;const op=big?1.5:.9;
  cv.onclick=()=>{if(!ended)skip=true};try{play('Mm_Count',.35,.05)}catch{}
  const hex=(x,y,rad,rot)=>{g.beginPath();for(let k=0;k<6;k++){const a=rot+k*TT/6;k?g.lineTo(x+Math.cos(a)*rad,y+Math.sin(a)*rad):g.moveTo(x+Math.cos(a)*rad,y+Math.sin(a)*rad)}g.closePath()};
  function glitch(s,x,y,size,col){g.font=`900 ${size}px ui-monospace,Consolas,monospace`;g.textAlign='center';const j=calm?0:(Math.random()<.3?2:0);g.globalCompositeOperation='lighter';g.fillStyle='#ff3ea566';g.fillText(s,x-2-j,y);g.fillStyle='#3ef0ff66';g.fillText(s,x+2+j,y);g.globalCompositeOperation='source-over';g.fillStyle=col;g.fillText(s,x,y)}
  function drawIcon(k,x,y,s){const im=icon(k);if(im){const sc=s/Math.max(im.width,im.height);g.drawImage(im,x-im.width*sc/2,y-im.height*sc/2,im.width*sc,im.height*sc)}else{g.font=`900 ${s*.8}px system-ui`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=emoCol[k]||'#fff';g.fillText(emo[k]||'✦',x,y+1);g.textBaseline='alphabetic'}}
  function frame(now){if(!cv.isConnected)return;if(!useImg&&!opened)useImg=imgOK();const dt=Math.min(.05,(now-last)/1000);last=now;let t=(now-t0)/1000;if(skip){t0-=(T-t)*1000;t=T;skip=false}
    const bg=g.createRadialGradient(cx,cy,10,cx,cy,H*.8);bg.addColorStop(0,'#14204a');bg.addColorStop(1,'#050814');g.fillStyle=bg;g.fillRect(0,0,W,H);
    if(useImg){const cover=(im,z,ox,oy,a)=>{const sc=Math.max(W/im.naturalWidth,H/im.naturalHeight)*z,w=im.naturalWidth*sc,h=im.naturalHeight*sc;g.globalAlpha=a;g.drawImage(im,cx-w/2+ox,H/2-h/2+oy,w,h);g.globalAlpha=1};
      const sh=(!calm&&t>op&&t<op+.45)?(1-(t-op)/.45)*7:0,ox=(Math.random()-.5)*sh,oy=(Math.random()-.5)*sh;
      if(t<op+.35)cover(JP_IMG.c,1+.05*Math.min(1,t/op),ox,oy,1);
      if(t>op){const a=Math.min(1,(t-op)/.35),z=1.14-.12*Math.min(1,(t-op)/.8)+.012*Math.sin(t*3);cover(JP_IMG.o,z,ox,oy,a)}
      if(t<op){const sy=H*.2+((t*1.4)%1)*H*.6;const sg=g.createLinearGradient(0,sy-14,0,sy+2);sg.addColorStop(0,'rgba(79,240,208,0)');sg.addColorStop(1,'rgba(79,240,208,.55)');g.fillStyle=sg;g.fillRect(0,sy-14,W,16)}
      if(t>op&&t<op+.3&&!calm){g.fillStyle=`rgba(220,255,250,${(1-(t-op)/.3)*.85})`;g.fillRect(0,0,W,H)}
      const vg=g.createRadialGradient(cx,H/2,H*.3,cx,H/2,H*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(2,4,12,.7)');g.fillStyle=vg;g.fillRect(0,0,W,H);
      if(t<op){const pr=Math.min(1,t/(op*.92));glitch(L('리프트 금고 해독','RIFT VAULT DECRYPT'),cx,34,17,'#d8fff6');g.fillStyle='#04121acc';g.beginPath();g.roundRect(cx-120,H-54,240,14,7);g.fill();g.fillStyle='#4ff0d0';g.beginPath();g.roundRect(cx-118,H-52,236*pr,10,5);g.fill();glitch(`${Math.floor(pr*100)}%`,cx,H-62,16,'#4ff0d0')}
      else if(!opened){opened=true;try{play('Rare_Reward',.55,.08)}catch{}for(let i=0;i<(big?60:34);i++){const a=Math.random()*TT,s=180+Math.random()*280;shards.push({x:cx,y:cy,vx:Math.cos(a)*s,vy:Math.sin(a)*s,rot:Math.random()*6,col:['#4ff0d0','#b07aff','#ff5fa8','#ffd24a'][i%4],l:1})}}}
    else{g.strokeStyle='#4ff0d014';g.lineWidth=1;for(let y=0;y<H+30;y+=26)for(let x=(Math.round(y/26)%2)*15;x<W+30;x+=30){hex(x,y,13,Math.PI/6);g.stroke()}
    g.font='10px ui-monospace,monospace';g.textAlign='center';for(const c of codes){c.y+=c.v*dt*(t<op?1:2.2);if(c.y>H)c.y=-20;for(let k=0;k<6;k++){g.fillStyle=`rgba(79,240,208,${.5-k*.08})`;g.fillText('0123456789ABCDEF'[(Math.floor(t*12)+k*5+Math.round(c.x))&15],c.x,c.y-k*12)}}
    if(t>op){const k=Math.min(1,(t-op)/.45),hw=W*.16*k,top=cy-H*.38,bot=cy+H*.3;g.save();g.beginPath();g.moveTo(cx,top);for(let s=1;s<=12;s++){const y=top+(bot-top)*s/12,w=hw*Math.sin(s/12*Math.PI)*(1+.25*Math.sin(t*9+s*2));g.lineTo(cx+w,y)}for(let s=11;s>=0;s--){const y=top+(bot-top)*s/12,w=hw*Math.sin(s/12*Math.PI)*(1+.25*Math.sin(t*8+s*3));g.lineTo(cx-w,y)}g.closePath();
      const rg=g.createLinearGradient(cx-hw,0,cx+hw,0);rg.addColorStop(0,'#b07aff');rg.addColorStop(.5,'#0a0322');rg.addColorStop(1,'#4ff0d0');g.fillStyle=rg;g.shadowColor='#b07aff';g.shadowBlur=calm?0:18;g.fill();g.clip();
      g.fillStyle='#ffffffcc';for(let s=0;s<26;s++){const u=((t*.9+s*.137)%1),x=cx+Math.sin(s*7.3)*hw*.7,y=bot-(bot-top)*u;g.globalAlpha=1-u;g.fillRect(x,y,1.5,6+u*10)}g.restore();g.globalAlpha=1}
    if(t<op){const pr=Math.min(1,t/(op*.92));for(let i=0;i<3;i++){const rad=54+i*22,rot=t*(i%2?-1.3:1)*(1+i*.4);g.strokeStyle=i===1?'#b07aff':'#4ff0d0';g.lineWidth=3;for(let k=0;k<6;k++){const a0=rot+k*TT/6+.08,a1=rot+(k+1)*TT/6-.08;g.globalAlpha=k/6<pr?1:.25;g.beginPath();g.arc(cx,cy,rad,a0,a1);g.stroke()}}g.globalAlpha=1;
      const sy=cy-80+((t*1.6)%1)*160;g.fillStyle='#4ff0d055';g.fillRect(cx-90,sy,180,2);
      glitch(L('리프트 금고 해독','RIFT VAULT DECRYPT'),cx,34,17,'#d8fff6');glitch(`${Math.floor(pr*100)}%`,cx,cy+122,20,'#4ff0d0')}
    else if(!opened){opened=true;try{play('Rare_Reward',.55,.08)}catch{}for(let i=0;i<3;i++)for(let k=0;k<6;k++){const a=k*TT/6+i;segs.push({a,rad:54+i*22,v:120+i*40,col:i===1?'#b07aff':'#4ff0d0',l:1})}
      for(let i=0;i<(big?70:40);i++){const a=Math.random()*TT,s=160+Math.random()*260;shards.push({x:cx,y:cy,vx:Math.cos(a)*s,vy:Math.sin(a)*s,rot:Math.random()*6,col:['#4ff0d0','#b07aff','#ff5fa8','#ffd24a'][i%4],l:1})}}
    for(const s of segs){s.rad+=s.v*dt;s.l-=dt*1.4;if(s.l>0){g.globalAlpha=s.l;g.strokeStyle=s.col;g.lineWidth=3;g.beginPath();g.arc(cx,cy,s.rad,s.a,s.a+TT/6-.16);g.stroke()}}g.globalAlpha=1;
    if(t>op){const k=(t-op);for(let w=0;w<2;w++){const rr=(k*260+w*90)%(W*.9),a=Math.max(0,1-rr/(W*.9));g.strokeStyle=w?`rgba(255,95,168,${a*.6})`:`rgba(79,240,208,${a*.7})`;g.lineWidth=2;g.beginPath();g.ellipse(cx,cy,rr,rr*.55,0,0,TT);g.stroke()}}
    const tilts=[-.35,.25,0],radx=[W*.36,W*.3,W*.42],rady=[38,52,24];
    const drawOrb=front=>{if(t<=op)return;const k=Math.min(1,(t-op)/.6);for(const o of orbs){const a=o.ph+t*(1.4-o.o*.3),x0=Math.cos(a)*radx[o.o]*k,y0=Math.sin(a)*rady[o.o]*k,z=Math.sin(a);if((z>0)!==front)continue;const x=cx+x0*Math.cos(tilts[o.o])-y0*Math.sin(tilts[o.o]),y=cy+x0*Math.sin(tilts[o.o])+y0*Math.cos(tilts[o.o]);const s=(front?30:22)*(.85+.15*z);if(o.im){g.globalAlpha=front?1:.55;const sc=s/Math.max(o.im.width,o.im.height);g.drawImage(o.im,x-o.im.width*sc/2,y-o.im.height*sc/2,o.im.width*sc,o.im.height*sc)}}g.globalAlpha=1};
    if(t>op){g.strokeStyle='#4ff0d022';g.lineWidth=1;for(let i=0;i<3;i++){g.save();g.translate(cx,cy);g.rotate(tilts[i]);g.beginPath();g.ellipse(0,0,radx[i],rady[i],0,0,TT);g.stroke();g.restore()}}
    drawOrb(false);
    if(vault){const pul=t<op?1+.04*Math.sin(t*16):1.12+.04*Math.sin(t*5),s=58*pul,sc=s/Math.max(vault.width,vault.height);g.save();if(!calm){g.shadowColor=t<op?'#4ff0d0':'#ffd24a';g.shadowBlur=20}g.drawImage(vault,cx-vault.width*sc/2,cy-vault.height*sc/2,vault.width*sc,vault.height*sc);g.restore()}
    drawOrb(true);
    }
    for(const s of shards){const dr=Math.pow(.12,dt);s.vx*=dr;s.vy*=dr;s.x+=s.vx*dt;s.y+=s.vy*dt;s.rot+=dt*4;s.l-=dt*.32;if(s.l>0){g.save();g.translate(s.x,s.y);g.rotate(s.rot);g.globalAlpha=Math.min(1,s.l*1.5);g.fillStyle=s.col;g.beginPath();g.moveTo(0,-6);g.lineTo(3,0);g.lineTo(0,6);g.lineTo(-3,0);g.closePath();g.fill();g.restore()}}g.globalAlpha=1;
    if(t>op&&(prize==='gold'||big)){const p2=Math.min(1,(t-op)/(T-op-1)),v=Math.round(gold*p2),sc=p2<1?String(v).split('').map(ch=>Math.random()<.25?'0123456789'[Math.floor(Math.random()*10)]:ch).join(''):String(v);g.fillStyle='#04121acc';g.strokeStyle='#ffd24a';g.lineWidth=1.5;g.beginPath();g.roundRect(cx-70,H-112,140,30,8);g.fill();g.stroke();glitch(`+${sc} ₿`,cx,H-91,18,'#ffe58a')}
    if(t>T-1.1){const k=Math.min(1,(t-(T-1.1))/.5),n=rewards.length,sw=Math.min(62,(W-30)/n-8),y0=H-46;rewards.forEach((rw,i)=>{const x=cx+(i-(n-1)/2)*(sw+8);const isEvo=typeof rw==='string'&&rw.startsWith('evo:');g.fillStyle=isEvo?'#2a1d05dd':'#0a1a2ecc';g.strokeStyle=isEvo?'#ffd24a':'#4ff0d0';g.lineWidth=isEvo?2.5:1.5;g.beginPath();g.roundRect(x-sw/2,y0-sw/2+4,sw,sw-8,8);g.fill();g.stroke();const yy=cy+(y0-cy)*k;g.globalAlpha=k;drawIcon(rw,x,yy,sw*.62);g.globalAlpha=1});
      glitch(big?'JACKPOT':L('해독 성공','DECRYPTED'),cx,34,big?28:20,big?'#ffe58a':'#d8fff6')}
    else if(t>op)glitch(L('리프트 개방','RIFT OPEN'),cx,34,18,'#d8fff6');
    if(t>=T&&!ended){ended=true;hint.remove();done()}
    if(!ended||t<T+.8)requestAnimationFrame(frame)}
  requestAnimationFrame(frame)}
/* 대박 상자 열기를 새 연출로 교체 (확률·보상은 기존 jpGrant 그대로) */
jpOpen=function(g){const r=R;mode='chest';keys.clear();const roll=Math.random(),prize=roll<.12?'jackpot':roll<.37?'items':roll<.6?'gold':roll<.82?'heal':'bomb';
  const d=modal(L('✨ 리프트 금고','✨ Rift vault'),'');const p=d.querySelector('p');if(p)p.remove();d.classList.add('jpdlg');
  jpCine(prize,d,()=>{try{jpGrant(prize,d)}catch(err){console.error(err);close();resumePlay()}})};
{const st=document.createElement('style');st.textContent=`
.jpcv{display:block;margin:6px auto 4px;border-radius:12px;border:1px solid #4ff0d055;box-shadow:0 0 22px #4ff0d033;cursor:pointer;max-width:100%;max-height:calc(100vh - 110px);height:auto!important;width:auto;object-fit:contain}
.jphint{display:block;text-align:center;color:#8fb0c8}
@media (max-height:560px){#pop.jpdlg{display:grid;grid-template-columns:auto minmax(150px,1fr);column-gap:12px;align-items:center}#pop.jpdlg h2{display:none}#pop.jpdlg .jpcv{grid-row:1/5;margin:0}#pop.jpdlg .jphint{font-size:11px}#pop.jpdlg .jpres{font-size:13px;line-height:1.35;text-align:left}}.jpdlg .jpres{text-align:center;margin:6px 0}`;document.head.append(st)}
/* ===== END ROUND T BLOCK ===== */
