/* ===== ROUND R : 기록 지키기 — 백업 알림 · 구글 드라이브 저장(앱 전용 숨김 공간) · 지갑(그노랜드) 저장 · 카톡으로 세이브 보내기 ===== */
const G_CLIENT='82407547230-4viql2nn0ffeqlofvmm4quvqavvehnak.apps.googleusercontent.com',G_SCOPE='https://www.googleapis.com/auth/drive.appdata',G_FILE='gnome-survival-save.json';
let gTok=null,gTokExp=0,gTC=null,gBusy=false,bkMsg='',cloudDirty=false;
function gScript(){return new Promise((ok,no)=>{if(window.google&&google.accounts&&google.accounts.oauth2)return ok();let s=document.getElementById('gsi');if(!s){s=document.createElement('script');s.id='gsi';s.src='https://accounts.google.com/gsi/client';s.async=true;document.head.append(s)}s.addEventListener('load',()=>ok());s.addEventListener('error',()=>no(Error('GSI_LOAD')));setTimeout(()=>{if(window.google&&google.accounts)ok()},4000)})}
function gAuth(interactive){return new Promise(async(ok,no)=>{try{await gScript()}catch(e){return no(e)}
  gTC=google.accounts.oauth2.initTokenClient({client_id:G_CLIENT,scope:G_SCOPE,callback:t=>{if(t&&t.access_token){gTok=t.access_token;gTokExp=Date.now()+((t.expires_in||3600)-60)*1000;ok(gTok)}else no(Error(t&&t.error||'NO_TOKEN'))},error_callback:e=>no(Error(e&&e.type||'POPUP'))});
  gTC.requestAccessToken({prompt:interactive?'':'none'})})}
const gOk=()=>gTok&&Date.now()<gTokExp;
async function gApi(url,opt={}){const r=await fetch(url,{...opt,headers:{...(opt.headers||{}),Authorization:'Bearer '+gTok}});if(r.status===401){gTok=null;throw Error('AUTH')}if(!r.ok)throw Error('HTTP '+r.status);return r}
async function gFind(){const r=await gApi(`https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=${encodeURIComponent(`name='${G_FILE}'`)}&fields=files(id,modifiedTime,appProperties)&pageSize=5`);const j=await r.json();return (j.files||[])[0]||null}
function cloudText(){try{if(R&&!drill&&mode!=='end')stamp()}catch{}return pack()}
function saveSummary(q){const pr=q||P;return L(`성계 ${Math.min(6,(pr.open|0)+1)}개 개방 · ${(pr.cash|0).toLocaleString()} ₿ · 기체 ${((pr.bought||[]).length)+1}대`,`${Math.min(6,(pr.open|0)+1)} systems · ${(pr.cash|0).toLocaleString()} ₿ · ${((pr.bought||[]).length)+1} ships`)}
async function gUpload(){if(!gOk())throw Error('AUTH');const body=cloudText(),f=await gFind(),meta={name:G_FILE,mimeType:'application/json',appProperties:{sum:saveSummary().slice(0,100),at:String(Date.now())}};if(!f)meta.parents=['appDataFolder'];
  const bd='gsb'+Math.random().toString(36).slice(2),data=`--${bd}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${bd}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${bd}--`;
  await gApi(f?`https://www.googleapis.com/upload/drive/v3/files/${f.id}?uploadType=multipart`:'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',{method:f?'PATCH':'POST',headers:{'Content-Type':'multipart/related; boundary='+bd},body:data});
  P.cloudAt=Date.now();P.backupAt=P.cloudAt;cloudDirty=false;try{localStorage.setItem('gnome.rift.v6',JSON.stringify(P))}catch{}}
function applySave(text){let q=unpack(text);if(!(Array.isArray(q.best20)&&q.best20.length===6&&q.best20.every(x=>Number.isFinite(x)&&x>=0)))q.best20=[0,0,0,0,0,0];q.gGuest=Number.isInteger(q.gGuest)&&q.gGuest>=0&&q.gGuest<1e7?q.gGuest:0;q.gLocalU=Number.isInteger(q.gLocalU)&&q.gLocalU>=0&&q.gLocalU<1e13?q.gLocalU:0;q.drainLv=Number.isInteger(q.drainLv)&&q.drainLv>=0&&q.drainLv<=5?q.drainLv:0;
  P=q;R=null;save();home();if(P.run)try{resume()}catch{}}
async function gConnect(){if(gBusy)return;gBusy=true;bkMsg=L('구글 연결 중…','Connecting to Google…');backupCard(true);
  try{await gAuth(true);const f=await gFind();P.gLinked=1;
    if(f){const at=+(f.appProperties&&f.appProperties.at)||Date.parse(f.modifiedTime)||0,sum=(f.appProperties&&f.appProperties.sum)||'';
      if(at>(P.cloudAt||0)+5000&&confirm(L(`구글에 저장된 기록이 있어요.\n${new Date(at).toLocaleString()} · ${sum}\n\n이 기록으로 불러올까요? (취소하면 지금 기기 기록을 구글에 저장합니다)`,`A Google save exists.\n${new Date(at).toLocaleString()} · ${sum}\n\nLoad it? (Cancel uploads this device's progress instead)`))){const r=await gApi(`https://www.googleapis.com/drive/v3/files/${f.id}?alt=media`);applySave(await r.text());P.gLinked=1;P.cloudAt=at;save();bkMsg=L('✅ 구글 기록을 불러왔어요','✅ Loaded your Google save');return}}
    await gUpload();bkMsg=L('✅ 구글 드라이브에 저장했어요','✅ Saved to Google Drive')}
  catch(e){bkMsg=/POPUP|popup/i.test(e.message)?L('팝업이 막혔어요. 팝업 허용 후 다시 눌러 주세요','Popup blocked — allow popups and retry'):/GSI_LOAD/.test(e.message)?L('구글 로그인 도구를 불러오지 못했어요 (인터넷 확인)','Could not load Google sign-in'):L('구글 저장 실패: ','Google save failed: ')+e.message}
  finally{gBusy=false;save();backupCard(true)}}
async function gSaveNow(){if(gBusy)return;gBusy=true;try{if(!gOk())await gAuth(true);await gUpload();bkMsg=L('✅ 구글 드라이브에 저장했어요','✅ Saved to Google Drive')}catch(e){bkMsg=L('구글 저장 실패: ','Google save failed: ')+e.message}finally{gBusy=false;backupCard(true)}}
/* 자동 저장: 구글이 연결돼 있고 토큰이 살아 있으면, 기록이 바뀐 뒤 1분마다 조용히 올림 */
{const base=save;save=function(...a){const res=base(...a);cloudDirty=true;return res}}
setInterval(()=>{if(P.gLinked&&cloudDirty&&gOk()&&!gBusy&&mode!=='play'){gBusy=true;gUpload().catch(()=>{}).finally(()=>{gBusy=false})}},60000);
/* 카톡·메신저로 세이브 보내기 (휴대폰 공유창) */
async function shareSave(){const txt=cloudText();try{const file=new File([txt],'GNOME-SURVIVAL-save.json',{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'GNOME SURVIVAL save'});P.backupAt=Date.now();save();backupCard(true);return}}catch(e){if(e&&e.name==='AbortError')return}exportGame();P.backupAt=Date.now();save();backupCard(true)}
/* 지갑(그노랜드) 저장: 상점 realm의 Save/SaveOf — 진행 중 출격은 빼고 계정 기록만 */
function walletText(){const q={...P,run:null};return JSON.stringify({game:'gnome-abyss',version:6,profile:q})}
async function wSave(){try{const t=walletText();if(t.length>24000)throw Error(L('기록이 너무 커요','Save too large'));const sa=()=>qeval(`SavedAt(${qs(acct.addr)})`).then(asInt);const before=await sa().catch(()=>0);bkMsg=L('지갑 승인 대기…','Waiting for wallet…');backupCard(true);await shopTx('Save',[t]);bkMsg=L('체인 기록 확인 중…','Checking chain…');backupCard(true);if(!await chainWait(async()=>(await sa())>before))throw Error('NOT_CONFIRMED');P.walletAt=Date.now();P.backupAt=P.walletAt;save();bkMsg=L('✅ 그노랜드(Onyx 테스트넷)에 저장했어요','✅ Saved on Gno.land (Onyx testnet)')}catch(e){bkMsg=L('지갑 저장 실패: ','Wallet save failed: ')+(typeof shopErr==='function'?shopErr(e):e.message)}backupCard(true)}
async function wLoad(){try{if(!acct.addr)throw Error('NO_WALLET');const raw=await qeval(`SaveOf(${qs(acct.addr)})`);const m=/^\("([\s\S]*)" string\)/.exec(String(raw).trim());const t=m?JSON.parse('"'+m[1]+'"'):'';if(!t)throw Error(L('저장된 기록이 없어요','No save on chain'));
  if(!confirm(L('그노랜드에 저장된 기록으로 바꿀까요?','Replace progress with your on-chain save?')))return;applySave(t);bkMsg=L('✅ 그노랜드 기록을 불러왔어요','✅ Loaded on-chain save')}catch(e){bkMsg=L('지갑 불러오기 실패: ','Wallet load failed: ')+(typeof shopErr==='function'?shopErr(e):e.message)}backupCard(true)}
/* 홈 화면 '기록 지키기' 카드 */
function backupCard(force){const h=$('home');if(!h||mode!=='home')return;let box=h.querySelector('#bkup');if(box&&!force)return;const sec=h.querySelector('section');if(!sec)return;if(!box){box=document.createElement('div');box.id='bkup';const after=h.querySelector('#lore');after?after.after(box):sec.prepend(box)}
  const ago=t=>{if(!t)return L('없음','never');const m=Math.round((Date.now()-t)/60000);return m<1?L('방금','just now'):m<60?L(`${m}분 전`,`${m} min ago`):m<1440?L(`${Math.round(m/60)}시간 전`,`${Math.round(m/60)} h ago`):L(`${Math.round(m/1440)}일 전`,`${Math.round(m/1440)} d ago`)};
  const risky=!P.backupAt&&((P.cash|0)>300||(P.open|0)>0||(P.wins|0)>0),wal=typeof acct!=='undefined'&&acct.addr&&typeof shopRealm==='function'&&shopRealm();
  box.className='bkup'+(risky?' warn':'');
  box.innerHTML=`<div class="bh"><b>🛡 ${L('기록 지키기','Protect your progress')}</b><small>${risky?L('⚠ 기록이 이 기기에만 있어요. 쿠키·사이트 데이터를 지우면 사라져요','⚠ Progress lives only on this device — clearing site data erases it'):L(`마지막 백업 ${ago(P.backupAt)}`,`Last backup ${ago(P.backupAt)}`)}</small></div><div class="bb"></div><small class="bm">${bkMsg||(P.gLinked?L(`구글 드라이브 연결됨 · 1분마다 자동 저장 (${ago(P.cloudAt)})`,`Google Drive linked · auto-saves every minute (${ago(P.cloudAt)})`):L('구글 연결 시 휴대폰을 바꿔도, 쿠키를 지워도 이어서 할 수 있어요','Link Google to keep progress across devices and data wipes'))}</small>`;
  const bb=box.querySelector('.bb');
  button(bb,P.gLinked?L('☁ 지금 구글에 저장','☁ Save to Google now'):L('🔗 구글 연결하기','🔗 Connect Google'),()=>P.gLinked&&gOk()?gSaveNow():gConnect(),'go');
  button(bb,L('💬 텔레그램·카톡으로 세이브 보내기','💬 Send save (Telegram etc.)'),shareSave);
  if(wal){button(bb,L('⛓ 지갑에 저장','⛓ Save on-chain'),wSave);button(bb,L('⛓ 지갑에서 불러오기','⛓ Load on-chain'),wLoad)}
  else if(!COARSE)bb.insertAdjacentHTML('beforeend',`<small class="bw">${L('⛓ 지갑 저장: 아래 G · 계정 상점에서 Adena 연결 후 사용','⛓ Wallet save: connect Adena in the account shop below')}</small>`)}
{const base=home;home=function(...a){const res=base(...a);try{if(mode==='home')backupCard(true)}catch(err){console.error(err)}return res}}
/* 큰 성과 뒤 아직 백업 안 했으면 한 번 알림 (보스 클리어 결과창) */
{const base=finish;finish=function(...a){const res=base(...a);try{const r=R;if(r&&r.ended&&!drill&&!P.gLinked&&(!P.backupAt||Date.now()-P.backupAt>3*864e5)&&(r.bossDown||r.t>300)){const d=$('pop');if(d&&$('dlg').open&&!d.querySelector('.bknudge')){const w=document.createElement('p');w.className='bknudge';w.innerHTML=L('🛡 <b>기록 지키기:</b> 이 기록은 이 기기에만 있어요. 격납고의 <b>🔗 구글 연결하기</b>로 안전하게 보관하세요.','🛡 <b>Protect progress:</b> it only lives on this device. Use <b>🔗 Connect Google</b> in the hangar.');d.append(w)}}}catch{}return res}}
{const st=document.createElement('style');st.textContent=`
.bkup{margin:0 0 10px;padding:9px 12px;border-radius:12px;border:1px solid #2f6a5a;background:linear-gradient(135deg,#0d2a2a,#0b1630)}
.bkup.warn{border-color:#ff9a5a;background:linear-gradient(135deg,#3a1a0a,#1a0f20);box-shadow:0 0 12px #ff8a4a33}
.bkup .bh{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}.bkup .bh b{color:#bff7e6}.bkup.warn .bh small{color:#ffc29a;font-weight:700}
.bkup .bb{display:flex;flex-wrap:wrap;gap:6px;margin:7px 0 4px}.bkup .bb button{font-size:13px;padding:6px 10px}.bkup .bm{display:block;color:#9fd8c8}.bkup .bw{color:#8aa0c0;align-self:center}
.bknudge{margin-top:8px;padding:8px 10px;border-radius:10px;background:#2a1a08;border:1px solid #ff9a5a;color:#ffe2c4}`;document.head.append(st)}
/* ===== END ROUND R BLOCK ===== */
