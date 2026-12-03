import re
from playwright.sync_api import sync_playwright
U='file:///home/claude/work/gnome-survival-art.html'; S='/home/claude/work2/shots/'
cards=lambda pg: pg.evaluate("()=>[...document.querySelectorAll('#dlg .card')].map(c=>c.innerText.replace(/\\n/g,' | '))")
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True)
    ctx=b.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(U); pg.wait_for_timeout(500); pg.locator('#golaunch button').tap(); pg.wait_for_timeout(300)
    def setup(): pg.evaluate("()=>{R.lv.fill(0);R.lv[0]=7;R.lv[1]=3;R.lv[2]=2;R.lv[9]=2;R.lv[10]=1;R.lv[14]=1;R.lv[3]=4;R.lv[4]=2;R.lv[5]=1;R.lv[15]=1;R.lv[16]=1;R.lv[36]=1;R.lv[46]=1;R.chest=false;R.chestOffers=null;R.foes=[]}")
    for kind in ['weapon','acc']:
        setup()
        # 상자에서 장비 후보 강제: 무기면 새 무기 후보, 액세서리면 새 액세서리 후보가 섞이도록 고정
        want = 11 if kind=='weapon' else 17
        pg.evaluate(f"()=>{{R.chestOffers=[{want},0,3];mode='play';R.chest=true;chestEquip()}}"); pg.wait_for_timeout(200)
        offers0=cards(pg); print(f'[{kind}] 1 chest candidates:',offers0)
        if kind=='weapon': pg.locator('#dlg').screenshot(path=S+'eq_cands.png')
        t0=pg.evaluate("()=>R.t"); pg.wait_for_timeout(800); print('   timer frozen during choice:',pg.evaluate("()=>R.t")==t0,'| mode',pg.evaluate("()=>mode"))
        pg.locator('#dlg .card').first.tap(); pg.wait_for_timeout(200)
        print('   2 drop screen:',pg.locator('#dlg h2').inner_text(),'|',cards(pg))
        if kind=='weapon': pg.locator('#dlg').screenshot(path=S+'eq_drop.png')
        drop = '펄서 창' if kind=='weapon' else '프리즘 렌즈'
        pg.locator('#dlg .card').filter(has_text=re.compile('^'+drop)).tap(); pg.wait_for_timeout(200)
        print('   3 confirm:',pg.locator('#dlg p').first.inner_text(),'| buttons',pg.evaluate("()=>[...document.querySelectorAll('#dlg button')].map(b=>b.innerText)"))
        if kind=='weapon': pg.locator('#dlg').screenshot(path=S+'eq_confirm.png')
        pg.get_by_role('button',name='그대로 두기').tap(); pg.wait_for_timeout(200)
        print('   4 back to same candidates:',cards(pg)==offers0,'| gear untouched',pg.evaluate(f"()=>[R.lv[0],R.lv[3],R.lv[{want}],R.chest]"))
        pg.locator('#dlg .card').first.tap(); pg.locator('#dlg .card').filter(has_text=re.compile('^'+drop)).tap(); pg.wait_for_timeout(150)
        bt=pg.get_by_role('button',name='교체하기'); bt.tap()
        try: bt.tap(timeout=200)
        except Exception: pass
        pg.wait_for_timeout(300)
        print('   5 replaced:',pg.evaluate(f"()=>({{dropped:R.lv[{0 if kind=='weapon' else 3}],newLv:R.lv[{want}],chest:R.chest,mode,notice:R.notice,weapons:slot(WPN)+slot(EVO),acc:slot(ACC)}})"))
        # 버린 장비 재획득 → Lv1
        did = 0 if kind=='weapon' else 3
        pg.evaluate(f"()=>{{R.chestOffers=[{did}];R.chest=true;chestEquip()}}"); pg.wait_for_timeout(150)
        print('   6 re-acquire candidate shows:',cards(pg))
        pg.locator('#dlg .card').first.tap(); pg.wait_for_timeout(150)
        if pg.evaluate("()=>$('dlg').open&&/교체할/.test($('dlg').innerText)"):
            pg.locator('#dlg .card:not([disabled])').last.tap(); pg.get_by_role('button',name='교체하기').tap(); pg.wait_for_timeout(200)
        print('   7 re-acquired level:',pg.evaluate(f"()=>R.lv[{did}]"))
    # 레벨업에도 같은 규칙
    setup(); pg.evaluate("()=>{R.offers=[13,0];R.choice=true;mode='play';upgrade()}"); pg.wait_for_timeout(150)
    print('L1 level-up cards:',cards(pg)); pg.locator('#dlg .card').first.tap(); pg.wait_for_timeout(150)
    print('L2 level-up full → drop screen:',pg.locator('#dlg h2').inner_text())
    pg.locator('#dlg .card').filter(has_text=re.compile('^사건지평선')).tap(); pg.get_by_role('button',name='교체하기').tap(); pg.wait_for_timeout(200)
    print('L3 after replace:',pg.evaluate("()=>({evh:R.lv[1],star:R.lv[13],mode,choice:R.choice})"))
    # 최대 레벨 제외 · 기체 전용 버리기 불가 · 진화는 교체 질문 없음
    setup(); print('M1 maxed excluded:',pg.evaluate("()=>{R.lv[0]=10;return !equipCands('loot').some(c=>c.i===0)&&!equipCands('draft').some(c=>c.i===0)}"))
    pg.evaluate("()=>{R.lv[9]=0;R.lv[28]=3;R.chestOffers=[11];R.chest=true;chestEquip()}"); pg.locator('#dlg .card').first.tap(); pg.wait_for_timeout(150)
    print('M2 hull-exclusive in drop list:',pg.evaluate("()=>[...document.querySelectorAll('#dlg .card')].filter(c=>c.disabled).map(c=>c.innerText.replace(/\\n/g,' | '))"))
    pg.get_by_role('button',name='그대로 두기').tap(); pg.evaluate("()=>{close();R.chest=false;R.chestOffers=null;mode='play'}")
    pg.evaluate("()=>{R.lv[0]=10;R.lv[3]=8;openBox()}"); pg.wait_for_timeout(200)
    print('M3 evolution with 5 weapons:',cards(pg)[:1]); pg.locator('#dlg .card',has_text='퀘이사').tap(); pg.wait_for_timeout(200)
    print('   evolved without drop prompt:',pg.evaluate("()=>({pulsar:R.lv[0],trident:R.lv[6],mode,weapons:slot(WPN)+slot(EVO)})"))
    print('errors',errs); b.close()
