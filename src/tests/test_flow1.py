import json
from playwright.sync_api import sync_playwright
URL='file:///home/claude/work/gnome-survival-art.html';S='/home/claude/work3/shots/'
out={};errs=[]
LAYOUT="""()=>{const over=[...document.querySelectorAll('#ships .card,#hullInfo,#golaunch button,#launch button,#stages button')].filter(e=>e.offsetParent).filter(e=>e.scrollWidth>e.clientWidth+1||e.getBoundingClientRect().right>innerWidth+1||e.getBoundingClientRect().left<-1).map(e=>e.textContent.slice(0,20));
 const cols=new Set([...document.querySelectorAll('#ships .card')].map(e=>Math.round(e.getBoundingClientRect().left))).size;
 const fs=Math.min(...[...document.querySelectorAll('#ships .card small,#ships .card b')].map(e=>parseFloat(getComputedStyle(e).fontSize)));
 const halfEmpty=[...document.querySelectorAll('#ships .card')].slice(0,4).map(c=>{const r=c.getBoundingClientRect(),t=c.querySelector('span').getBoundingClientRect();return Math.round((t.right-r.left)/r.width*100)});
 return {viewport:[innerWidth,innerHeight],columns:cols,pageOverflowX:document.documentElement.scrollWidth>innerWidth,clipped:over,minFontPx:fs,textReachPct:halfEmpty}}"""
def ctx_for(b,w,h,ua=None):
    kw=dict(viewport={'width':w,'height':h},device_scale_factor=2,is_mobile=True,has_touch=True)
    if ua:kw['user_agent']=ua
    c=b.new_context(**kw);c.add_init_script("localStorage.setItem('gnome.rift.mobile','on')");return c
def skipfs(pg): pg.evaluate("()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('그대로 보기'));if(b)b.click()}")
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--autoplay-policy=no-user-gesture-required'])
    # 0) 레이아웃: 세로 / 가로 / 카카오톡 인앱(작은 세로 + 인앱 UA)
    for tag,w,h,ua in [('portrait',390,844,None),('landscape',844,390,None),('kakaotalk',360,640,'Mozilla/5.0 (Linux; Android 13; SM-S911N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36 KAKAOTALK 10.4.5')]:
        c=ctx_for(b,w,h,ua);pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto(URL);pg.wait_for_timeout(700);skipfs(pg);pg.wait_for_timeout(200)
        out['layout_'+tag]=pg.evaluate(LAYOUT);pg.screenshot(path=S+f'flow_hangar_{tag}.png')
        pg.evaluate("()=>shop()");pg.wait_for_timeout(200)
        out['shop_'+tag]=pg.evaluate("()=>({cols:new Set([...document.querySelectorAll('#dlg .cards .card')].map(e=>Math.round(e.getBoundingClientRect().left))).size,clipped:[...document.querySelectorAll('#dlg .card')].filter(e=>e.scrollWidth>e.clientWidth+1||e.getBoundingClientRect().right>innerWidth+1).length})")
        pg.locator('#dlg').screenshot(path=S+f'flow_shop_{tag}.png');c.close()
    # 1) 세로 흐름
    c=ctx_for(b,390,844);pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto(URL);pg.wait_for_timeout(700);skipfs(pg)
    cash0=pg.evaluate("()=>P.cash")
    pg.locator('#ships .card',has_text='철갑 방주').click();pg.wait_for_timeout(150)
    out['1_select']=pg.evaluate("()=>({mode,ship:P.ship,selBadge:[...document.querySelectorAll('#ships .card')].filter(c=>c.textContent.includes('✓ 선택됨')).map(c=>c.querySelector('b').textContent),launch:$('golaunch').innerText.replace(/\\n/g,' | '),flash:$('golaunch').querySelector('button').classList.contains('flash')})")
    pg.wait_for_timeout(1200);out['1_flash_after_1.2s']=pg.evaluate("()=>$('golaunch').querySelector('button').classList.contains('flash')")
    pg.screenshot(path=S+'flow_selected.png')
    pg.locator('#ships .card',has_text='구리 혜성').click();pg.wait_for_timeout(150)
    out['1_locked_hull_tap']=pg.evaluate(f"()=>({{mode,ship:P.ship,cashUnchanged:P.cash==={cash0},bought:P.bought.includes(5),info:$('hullInfo').innerText.replace(/\\n/g,' | ')}})")
    out['1_lock_modal']=pg.evaluate("()=>[$('dlg').open,(document.querySelector('#pop h2')||{}).innerText]");pg.locator('#dlg button',has_text='닫기').click();pg.wait_for_timeout(150);pg.locator('#stages button',has_text='이온 폭풍').click();pg.wait_for_timeout(100)
    out['1_locked_stage_tap']=pg.evaluate("()=>({stage:P.stage,why:$('stageWhy').textContent,oldParagraphGone:!document.body.innerText.includes('다음 성계 개방')})")
    pg.locator('#golaunch button').click();pg.wait_for_timeout(600);pg.evaluate("()=>{if(mode==='boon')document.querySelector('#pop .card').click()}");pg.wait_for_timeout(200)
    out['2_sortie']=pg.evaluate("()=>({mode,ship:R&&R.ship,mbar:[...document.querySelectorAll('#mbar button')].filter(x=>x.offsetParent).map(x=>x.textContent)})")
    # 전투 중 📖
    pg.evaluate("()=>{R.p.inv=1e9}");pg.wait_for_timeout(500)
    t0=pg.evaluate("()=>R.t");pg.locator('#mAtlas').tap();pg.wait_for_timeout(1000)
    out['3_atlas_open']=pg.evaluate(f"()=>({{mode,timerFrozen:Math.abs(R.t-{t0})<0.25,tabs:[...document.querySelectorAll('#dlg .ftab button')].map(b=>b.textContent)}})")
    pg.locator('#dlg .ftab button',has_text='필드 아이템').click();pg.wait_for_timeout(200)
    out['3_field_tab']=pg.evaluate("()=>[...document.querySelectorAll('#dlg .fitem')].map(r=>r.querySelector('b').textContent+' — '+r.querySelector('small').textContent+(r.querySelector('img').naturalWidth?'':' [그림 없음]'))")
    pg.locator('#dlg').screenshot(path=S+'flow_field_tab.png')
    pg.locator('#dlg button',has_text='돌아가기').click();pg.wait_for_timeout(500)
    out['3_atlas_closed']=pg.evaluate("()=>({mode,running:(()=>{const a=R.t;return a})()})")
    # 결합 가능 카드: 펄서 창 보유 + 상자 장비 후보에 프리즘 렌즈
    pg.evaluate("()=>{R.lv.fill(0);R.lv[0]=4;R.lv[1]=2;R.chestOffers=[3,4,15];chestEquip()}");pg.wait_for_timeout(250)
    out['4_combo_cards']=pg.evaluate("()=>[...document.querySelectorAll('#dlg .card')].map(c=>c.innerText.replace(/\\n/g,' | '))")
    pg.locator('#dlg').screenshot(path=S+'flow_combo.png')
    pg.locator('#dlg .card',has_text='프리즘 렌즈').click();pg.wait_for_timeout(300)
    # 진화 준비 → 무료 진화
    g0=pg.evaluate("()=>[P.gLocalU||0,P.cash]")
    pg.evaluate("()=>{if(mode!=='play'){close();mode='play'}R.lv[0]=10;R.lv[3]=8;R.lv[6]=0;ui()}");pg.wait_for_timeout(300)
    out['5_ready_slot']=pg.evaluate("()=>({gear:$('gear').textContent.includes('진화 준비'),eligible:eligible().length})")
    pg.screenshot(path=S+'flow_ready_hud.png')
    pg.evaluate("()=>{R.foes=[];R.chestOffers=null;openBox()}");pg.wait_for_timeout(300)
    out['5_chest']=pg.evaluate("()=>[...document.querySelectorAll('#dlg .card,#dlg button')].map(c=>c.innerText.replace(/\\n/g,' | ')).filter(Boolean)")
    pg.locator('#dlg').screenshot(path=S+'flow_evo_chest.png')
    pg.locator('#dlg .card',has_text='진화 · 퀘이사 삼지창').click();pg.wait_for_timeout(300)
    out['5_evolved']=pg.evaluate(f"()=>({{mode,pulsar:R.lv[0],trident:R.lv[6],noGcharge:(P.gLocalU||0)==={g0[0]},cashSame:P.cash==={g0[1]},walletPrompt:!!document.querySelector('#dlg')&&$('dlg').open}})")
    # 6) 게스트 G 이어하기
    pg.evaluate("()=>{P.gLocalU=0;save();R.gRun=0;R.gRunU=0;R.localRevives=0;R.lv[27]=0;R.charges=0}")
    for _ in range(3): pg.evaluate("()=>collect(7)")
    out['6_after_3_coins']=pg.evaluate("()=>({deviceG:fmtG(P.gLocalU),run:fmtG(R.gRunU),hud:'G +'+fmtG(R.gRunU)})")
    pg.evaluate("()=>{R.sosUsed=true;R.guard=0;R.p.inv=0;R.p.hp=1;R.foes=[{x:R.p.x,y:R.p.y,hp:9,max:9,r:9,s:0,skin:0,slow:0,flash:0}]}");pg.wait_for_timeout(600)
    out['6_dead_menu']=pg.evaluate("()=>({mode,text:$('dlg').innerText.replace(/\\n/g,' | ')})")
    pg.locator('#dlg').screenshot(path=S+'flow_revive.png')
    pg.locator('#dlg button',has_text='0.2 G로 이어하기').dblclick();pg.wait_for_timeout(400)   # 두 번 눌러도 1회만
    out['6_after_continue']=pg.evaluate("()=>({mode,deviceG:fmtG(P.gLocalU),ugnot:P.gLocalU,localRevives:R.localRevives,hp:R.p.hp})")
    pg.evaluate("()=>{R.sosUsed=true;R.guard=0;R.p.inv=0;R.p.hp=1;R.foes=[{x:R.p.x,y:R.p.y,hp:9,max:9,r:9,s:0,skin:0,slow:0,flash:0}]}");pg.wait_for_timeout(600)
    out['6_second_death']=pg.evaluate("()=>({mode,text:$('dlg').innerText.replace(/\\n/g,' | '),btnDisabled:[...document.querySelectorAll('#dlg button')].find(b=>b.textContent.includes('이어하기')).disabled})")
    pg.locator('#dlg button',has_text='게임 종료').click();pg.wait_for_timeout(300)
    out['6_result']=pg.evaluate("()=>({mode,deviceG_ugnot:P.gLocalU,text:$('dlg').innerText.replace(/\\n/g,' | ').slice(0,260)})")
    # 7) 정박 감시자: 구역 안에서 빙글빙글 + 일시정지 시간 제외 + 구역 이탈 시 리셋 + 중복 없음
    pg.evaluate("()=>{close();R=null;mode='home';home();launch(false);close();mode='play';R.p.inv=1e9;R.nextMini=1e9}")
    w=pg.evaluate("""()=>{const r=R,cx=r.p.x,cy=r.p.y;let log=[],t0=r.t;const circle=s=>{for(let i=0;i<s*60;i++){const a=r.t*2.2;r.p.x=cx+Math.cos(a)*170;r.p.y=cy+Math.sin(a)*170;step(1/60);if(mode!=='play'){close();mode='play'}}};
      circle(60);log.push(['60s circling (radius 170)',+r.idle.toFixed(1),r.foes.filter(e=>e.role==='warden').length]);
      const before=r.idle;pause();const pt=r.t;for(let i=0;i<600;i++){if(mode==='play')step(1/60)}log.push(['10s paused',+r.idle.toFixed(1),'timer moved '+(r.t-pt).toFixed(2)]);close();mode='play';
      circle(61);log.push(['+61s',+r.idle.toFixed(1),r.foes.filter(e=>e.role==='warden').length]);circle(130);log.push(['+130s more',+r.idle.toFixed(1),r.foes.filter(e=>e.role==='warden').length]);
      r.p.x+=400;step(1/60);log.push(['moved 400px away → idle',+r.idle.toFixed(2)]);return log}""")
    out['7_warden']=w
    # 8) 회수 블랙홀: 이동만, 복제 없음, 상자 선택창 겹침 없음
    bh=pg.evaluate("""()=>{const r=R;r.foes=r.foes.filter(e=>e.role!=='warden');r.loot=[];const p=r.p;const ks=[0,0,1,6,6,7,7,2,5,5];ks.forEach((k,i)=>r.loot.push({x:p.x+Math.cos(i)*(300+i*60),y:p.y+Math.sin(i)*(300+i*60),k}));
      const g0=P.gLocalU||0,c0=P.cash,n0=r.loot.length;collect(10);let maxDialogs=0,chestOpens=0;for(let i=0;i<60*4;i++){if(mode==='chest'||mode==='pick'){chestOpens++;maxDialogs=Math.max(maxDialogs,document.querySelectorAll('dialog[open]').length);R.chestOffers=null;endChest('x')}if(mode==='play')step(1/60)}
      return {lootBefore:n0,lootAfter:r.loot.length,gGained:fmtG((P.gLocalU||0)-g0),goldCoinsPlaced:2,cashGained:P.cash-c0,chestDialogsOpened:chestOpens,maxOpenDialogsAtOnce:maxDialogs,notice:r.notice}}""")
    out['8_blackhole']=bh
    out['8_first_pickup_notice']=pg.evaluate("()=>{localStorage.removeItem('gnome.rift.seen');seenLoot.length=0;collect(3);return R.notice}")
    c.close()
    print(json.dumps(out,ensure_ascii=False,indent=0));print('errors',errs);b.close()
