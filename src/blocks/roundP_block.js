/* ===== ROUND P : 이름 'GNOME SURVIVAL: 리프트 러너' · 세계관 문구 ===== */
const LORE_LINES=[['균열은 기다리지 않는다. 26분, 출격하라.','The rift will not wait. 26 minutes. Launch.'],['작다고 약한 게 아니다. 노움은 별을 고친다.','Small is not weak. Gnomes fix stars.'],['모든 결정은 다시 빛난다.','Every crystal shines again.']];
const STAGE_LORE=[
 ['노움의 첫 식민 궤도. 유리처럼 갈라진 하늘 너머로 공허 군단이 쏟아진다.','The gnomes\' first colony orbit. The Hollow Legion pours through a sky cracked like glass.'],
 ['번개가 멎지 않는 폭풍 성계. 그노 결정을 노리는 포식자가 폭풍 속에 숨어 있다.','A system of endless lightning. A devourer hunting gno crystals hides in the storm.'],
 ['균열이 가장 깊게 파고든 곳. 심연이 조종사를 지켜보고 있다.','Where the rift cuts deepest. The abyss is watching you.'],
 ['쓰러진 노움 함대가 수정으로 굳은 묘지. 거신이 잔해를 파헤친다.','A graveyard of fallen gnome fleets turned to crystal. A titan digs through the wreckage.'],
 ['두 태양이 맞물려 타오르는 용광로. 군체의 알이 열기 속에서 깨어난다.','A forge where two suns burn together. Hive eggs hatch in the heat.'],
 ['빛조차 삼키는 공허 군단의 왕좌. 마지막 균열은 이곳에서 시작됐다.','The Hollow Legion\'s throne that swallows light. The last rift began here.']];
const GAME_TITLE=()=>L('GNOME SURVIVAL: 리프트 러너','GNOME SURVIVAL: Rift Runner');
function brandApply(){try{document.title=GAME_TITLE();const h=document.querySelector('main>header>h1');if(h&&!h.querySelector('.sub'))h.insertAdjacentHTML('beforeend','<span class="sub"></span>');const sb=h&&h.querySelector('.sub');if(sb)sb.textContent=L(' 리프트 러너',' Rift Runner');
  const sm=document.querySelector('main>small');if(sm&&/RIFT PATROL \/\/ SOLAR FRONT/.test(sm.textContent))sm.textContent=sm.textContent.replace('RIFT PATROL // SOLAR FRONT','RIFT RUNNER // GNOLAND FRONT');
  const ft=$('fsgoT');if(ft)ft.textContent=GAME_TITLE()}catch(err){console.error(err)}}
{const base=lang;lang=function(...a){const res=base(...a);brandApply();return res}}
/* 홈 상단 이야기 카드 (화면을 막지 않는 카드 · 접기 가능) */
function loreCard(){const h=$('home');if(!h||h.querySelector('#lore'))return;const sec=h.querySelector('section');if(!sec)return;const open=!P.loreSeen,line=LORE_LINES[(new Date().getDate())%LORE_LINES.length];
  const box=document.createElement('div');box.id='lore';box.className='lore'+(open?' open':'');
  box.innerHTML=`<div class="lhead"><b>📜 ${L('그노랜드의 마지막 조종사','The last pilot of Gnoland')}</b><button type="button" class="ltog">${open?L('접기','Hide'):L('이야기 보기','Read story')}</button></div>
  <div class="lbody"><p>${L('작은 기술자 종족 <b>노움</b>은 빛나는 <b>그노 결정(G)</b>으로 기체를 만들고 별을 고치며 살아왔습니다.','The <b>gnomes</b>, a tiny race of engineers, built ships and mended stars with glowing <b>gno crystals (G)</b>.')}</p>
  <p>${L('어느 날 우주 곳곳에 <b>대균열</b>이 찢어지고, 결정을 먹어 치우는 <b>공허 군단</b>이 쏟아져 나왔습니다. 균열이 열린 행성은 <b>26분</b> 뒤 무너집니다.','Then the <b>Great Rift</b> tore open across space, and the crystal-eating <b>Hollow Legion</b> poured out. A rifted planet collapses in <b>26 minutes</b>.')}</p>
  <p>${L('당신은 노움 비행단의 마지막 <b>리프트 러너</b>. 성계의 주인을 쓰러뜨려 균열을 닫고, 잃어버린 성계를 하나씩 되찾으세요.','You are the last <b>Rift Runner</b> of the gnome fleet. Defeat each system\'s master to seal the rift and win the stars back, one by one.')}</p></div>
  <small class="lline">“${L(line[0],line[1])}”</small>`;
  box.querySelector('.ltog').onclick=()=>{const o=!box.classList.contains('open');box.classList.toggle('open',o);box.querySelector('.ltog').textContent=o?L('접기','Hide'):L('이야기 보기','Read story');if(!o&&!P.loreSeen){P.loreSeen=1;save()}};
  sec.prepend(box)}
{const base=home;home=function(...a){const res=base(...a);try{if(mode==='home'){loreCard();brandApply()}}catch(err){console.error(err)}return res}}
/* 성계 카드에 한 줄 소개 · 출격 직후 성계 소개 */
{const base=stageCards;stageCards=function(){base();try{[...($('stages')||{children:[]}).children].forEach((b,i)=>{const sl=STAGE_LORE[i];if(sl&&!b.title)b.title=L(sl[0],sl[1])})}catch{}}}
{const base=launch;launch=function(...a){const old=R;const res=base(...a);try{if(R&&R!==old&&!drill){const i=Math.min(STAGE_LORE.length-1,P.stage|0),sl=STAGE_LORE[i];R.loreAt=R.t+1.5;R.loreI=i}}catch(err){console.error(err)}return res}}
{const base=step;step=function(dt){const res=base(dt);try{const r=R;if(r&&r.loreAt!=null&&r.t>=r.loreAt&&!($('dlg')&&$('dlg').open)){const i=r.loreI|0,sl=STAGE_LORE[i];loreBan={t1:nm(stages[i]),t2:L(sl[0],sl[1]),until:r.t+6,t0:r.t};r.loreAt=null}}catch(err){console.error(err)}return res}}
let loreBan=null;
{const base=viewEnd;viewEnd=function(...a){const res=base(...a);try{const r=R,b=loreBan;if(r&&b&&mode==='play'){if(r.t>b.until||r.t<b.t0){loreBan=null}else{const k=Math.min(1,(r.t-b.t0)/.4,(b.until-r.t)/.6);c.save();c.globalAlpha=Math.max(0,k);const w=Math.min(W-24,620),x=(W-w)/2,y=Math.round(H*.6);
  c.font='15px system-ui,sans-serif';const words=b.t2.split(' '),lines=[];let cur='';for(const wd of words){const t=cur?cur+' '+wd:wd;if(c.measureText(t).width>w-28&&cur){lines.push(cur);cur=wd}else cur=t}if(cur)lines.push(cur);
  const hh=40+lines.length*20;c.fillStyle='rgba(6,14,34,.82)';c.strokeStyle='#ffd27a';c.lineWidth=1.5;c.beginPath();c.roundRect?c.roundRect(x,y,w,hh,12):c.rect(x,y,w,hh);c.fill();c.stroke();
  c.textAlign='center';c.textBaseline='top';c.fillStyle='#ffd27a';c.font='bold 17px system-ui,sans-serif';c.fillText('📜 '+b.t1,W/2,y+9);c.fillStyle='#e3efff';c.font='15px system-ui,sans-serif';lines.forEach((ln,j)=>c.fillText(ln,W/2,y+34+j*20));c.restore()}}}catch(err){console.error(err)}return res}}
{const st=document.createElement('style');st.textContent=`
main>header>h1 .sub{font-size:.55em;color:#ffd27a;letter-spacing:1px;margin-left:6px;white-space:nowrap}
.lore{margin:0 0 10px;padding:9px 12px;border-radius:12px;border:1px solid #3a5a8a;background:linear-gradient(135deg,#142a52,#0b1630 60%,#1d1238);overflow:hidden}
.lore .lhead{display:flex;align-items:center;justify-content:space-between;gap:8px}.lore .lhead b{color:#ffe9b0}
.lore .ltog{padding:4px 10px;border-radius:8px;font-size:12px}
.lore .lbody{display:none;margin-top:6px}.lore.open .lbody{display:block}.lore .lbody p{margin:5px 0;line-height:1.5;color:#d6e6ff;font-size:14px}
.lore .lline{display:block;margin-top:4px;color:#9fc4ff;font-style:italic}
#shoprealm{display:block;width:100%;max-width:100%;box-sizing:border-box;margin-top:4px;font-size:13px}
label:has(#shoprealm){display:block;max-width:100%}`;document.head.append(st)}
brandApply();
/* 저장 데이터를 브라우저가 자동으로 지우지 않도록 요청 (사용자가 직접 지우는 것은 막을 수 없음) */
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persisted().then(p=>{if(!p)navigator.storage.persist().catch(()=>{})}).catch(()=>{})}catch{}
/* 모바일: 다른 앱을 보고 돌아오면 가로 화면 안내를 다시 띄움 */
function fsReturnCheck(){try{if(document.hidden||!COARSE)return;if(!mobileOn)return;const need=(fsWanted&&!inFS())||(!isLand()&&!rotview);if(!need)return;
  fsgoDismissed=false;fsMsg=L('다시 돌아오셨네요. 가로 화면으로 이어서 할까요?','Welcome back. Continue in landscape?');layoutSync();try{$('fsgoM').textContent=fsMsg}catch{}
  const d=$('dlg'),pop=$('pop');if(d&&d.open&&pop&&mode==='pause'&&!pop.querySelector('.fsre')){const b=button(pop,L('⛶ 가로 전체화면으로 계속','⛶ Continue in landscape'),()=>landscapeGo().then(()=>{if(mode==='pause'){close();resumePlay()}layoutSync()}),'go fsre');pop.prepend(b)}}catch(err){console.error(err)}}
document.addEventListener('visibilitychange',()=>setTimeout(fsReturnCheck,250));addEventListener('pageshow',()=>setTimeout(fsReturnCheck,250));addEventListener('focus',()=>setTimeout(fsReturnCheck,250));
/* 지갑: 휴대폰에서는 Adena(PC 크롬 확장 프로그램) 안내 */
{const base=shopErr;shopErr=function(e){const m=String(e&&e.message||e);if(m==='NO_WALLET'&&COARSE)return L('Adena 지갑은 PC 크롬 확장 프로그램이라 휴대폰에서는 연결할 수 없어요. PC 크롬에서 이 게임을 열고 Adena를 설치해 주세요. (게임 플레이와 기기 G는 휴대폰에서도 그대로 됩니다)','Adena is a desktop Chrome extension, so it cannot connect on phones. Open the game in desktop Chrome with Adena installed. (Play and device G still work on your phone)');return base(e)}}
/* ===== END ROUND P BLOCK ===== */
