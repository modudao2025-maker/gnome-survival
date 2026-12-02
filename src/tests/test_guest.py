from playwright.sync_api import sync_playwright
U='file:///home/claude/work/gnome-survival-art.html'; S='/home/claude/work2/shots/'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True); pg=b.new_page(viewport={'width':1100,'height':1100}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(U); pg.wait_for_timeout(700)
    pg.evaluate("()=>{UIS.open=true;UIS.tab='shop';uiSave();home()}")
    btns=pg.evaluate("()=>[...document.querySelectorAll('#launch button')].map(b=>b.textContent)")
    print('1 first-screen buttons:',btns[:3],'| wallet popup shown:',pg.evaluate("()=>$('dlg').open"))
    pg.locator('#gpanel').screenshot(path=S+'g_panel_guest.png')
    pg.locator('#golaunch button').click(); pg.wait_for_timeout(500)
    pg.evaluate("()=>{mode='freeze';R.foes=[];R.loot=[];let p=R.p;R.loot.push({x:p.x-60,y:p.y+70,k:6},{x:p.x,y:p.y+70,k:7},{x:p.x+60,y:p.y+70,k:1},{x:p.x+120,y:p.y+70,k:0})}")
    pg.wait_for_timeout(150); pg.locator('#space').screenshot(path=S+'g_items.png')
    g0=pg.evaluate("()=>[P.gGuest,P.cash,R.xp]")
    pg.evaluate("()=>{R.loot=[];collect(7);collect(7);collect(6);collect(1)}")
    g1=pg.evaluate("()=>[P.gGuest,P.cash,R.xp,R.gRun,R.stats.length]")
    print('2 pickups (G,G,gold,Gcore): before [guest G, gold, xp]',g0,'after',g1[:3],'| run G',g1[3],'| stats array length unchanged',g1[4])
    pg.reload(); pg.wait_for_timeout(700)
    print('3 after reload: guest box',pg.evaluate("()=>P.gGuest"),'| panel text has it:',f"{g1[0]} G" in pg.locator('#gpanel').inner_text())
    # 훈련은 적립 안 함
    pg.evaluate("()=>{if(P.run){P.run=null;save()};home()}"); pg.get_by_text('훈련 · 90초').click(); pg.wait_for_timeout(300)
    pg.evaluate("()=>{mode='freeze';collect(7)}"); print('4 training pickup: guest box',pg.evaluate("()=>P.gGuest"),'run G',pg.evaluate("()=>R.gRun"))
    # 본편 게임오버(지갑 없음) → 재출격권 안내 → 종료 → 결과 화면
    pg.evaluate("()=>{R=null;home()}"); pg.locator('#golaunch button').click(); pg.wait_for_timeout(300)
    pg.evaluate("()=>{collect(7);R.p.hp=0;R.p.inv=0;mode='play'}"); pg.wait_for_timeout(400)
    print('5 game over without wallet: mode',pg.evaluate("()=>mode"),'|',pg.locator('#dlg').inner_text().replace('\n',' / ')[:170])
    pg.locator('#dlg').screenshot(path=S+'g_revive_guest.png')
    pg.get_by_text('게임 종료').click(); pg.wait_for_timeout(300)
    print('6 result:',pg.locator('#dlg').inner_text().replace('\n',' / ')[:260]); pg.locator('#dlg').screenshot(path=S+'g_result.png')
    print('7 save key/format',pg.evaluate("()=>{const o=JSON.parse(pack());return [o.game,o.version,typeof o.profile.gGuest]}"),'| errors',errs)
    b.close()
