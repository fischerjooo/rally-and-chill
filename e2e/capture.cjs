'use strict'
// Exercise the built package, with no testing code shipped in the game.
// Run with npm run build && npm run e2e. Optional CHROMIUM_PATH selects
// a local browser instead of the Chromium version installed by Playwright.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const {chromium, devices} = require('playwright')
const fixture = require('./fixture.cjs')
const gallery = require('./gallery.cjs')
const views = [], errors = [], metrics = {views, errors}
const button = (page, name) => page.getByRole('button', {name, exact:true})

async function ready(page) {
  await page.waitForFunction(() => window.document.querySelector('#msg').textContent ||
    typeof loaded !== 'undefined' && loaded && lastView)
  assert.equal(await page.locator('#msg').textContent(), '')
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null)
}

async function hearRadio(page) {
  // The preference can be on while the browser is still suspending audio.
  // Verify a moving Web Audio clock as well as the requested setting.
  const phase = await page.evaluate(() => Radio.phase)
  await page.waitForFunction(before => Radio.playing && Radio.phase > 0 && Radio.phase !== before, phase)
}

async function start(page, site) {
  page.setDefaultTimeout(30000)
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()) })
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text().slice(-800))
  })
  await page.goto(site.url)
  await ready(page)
  // These scenarios each use a blank browser profile. Skip the intro on
  // the keyboard, without turning a mobile first tap into an earned action.
  if(await page.evaluate(()=>menu==='welcome'))await page.keyboard.press('Escape')
  assert((await page.title()).includes(site.build.version), 'Title lacks published version')
  const info = await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready
    const manifest = await (await fetch(document.querySelector('link[rel=manifest]').href)).json()
    const icons = []
    for (const {src, purpose} of manifest.icons) {
      const img = new Image()
      img.src = src
      await img.decode()
      icons.push([img.naturalWidth, img.naturalHeight, purpose])
    }
    const nav = performance.getEntriesByType('navigation')[0]
    const resources = performance.getEntriesByType('resource')
    setDirector(false)
    return {
      scope:reg.scope, caches:await caches.keys(), start:new URL(manifest.start_url, location.href).href,
      display:manifest.display, icons, loadMs:nav.loadEventEnd, resources:resources.length,
      transferBytes:resources.reduce((n, r) => n + r.transferSize, nav.transferSize)
    }
  })
  assert.equal(info.scope, site.url)
  assert.equal(info.start, site.url)
  assert.equal(info.display, 'standalone')
  assert(info.caches.some(key => key.startsWith('rally-and-chill:' + site.url + '@')))
  for (const [size, role] of [[192,'any'], [512,'any'], [512,'maskable']]) {
    assert(info.icons.some(([w,h,p]) => w === size && h === size && p === role))
  }
  assert(info.loadMs > 0 && info.loadMs < 10000, 'Loopback load budget exceeded')
  return info
}

async function welcome(browser,site){
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  const stamp=Date.UTC(2026,0,1)
  await page.clock.install({time:new Date(stamp)})
  await page.clock.pauseAt(new Date(stamp+5000))
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(site.url)
  await page.evaluate(async()=>{await navigator.serviceWorker.ready})
  for(let n=0;n<100&&!await page.evaluate(()=>loaded);n++){
    await new Promise(resolve=>setTimeout(resolve,70))
  }
  assert(await page.evaluate(()=>loaded&&menu==='welcome'))
  await page.clock.fastForward(1100)
  await capture(page,site,'Drive','splash','Welcome · first start')
  const tap=async label=>button(page,label).tap()
  await tap('Show me')
  await page.clock.fastForward(620)
  await capture(page,site,'Drive','intro','First drive · earning CR')
  await tap('Next')
  await page.clock.fastForward(650)
  assert.match(await page.locator('#coach').textContent(),/12 CR/)
  await tap('Skip intro')
  assert(await page.evaluate(()=>menu==='home'&&Trip.data.earned>0))
  await page.reload()
  await page.clock.fastForward(200)
  await page.waitForFunction(()=>loaded)
  assert(await page.evaluate(()=>menu==='home'))
  await page.evaluate(()=>{while(Trip.data.earned<12)advance(.25);placeButtons();renderHUD(performance.now(),true)})
  for(let i=0;i<4;i++)await page.clock.fastForward(190)
  assert.match(await page.locator('#coach').textContent(),/garage/)
  await capture(page,site,'Drive','unlocked','Unlocked · garage')
  await page.close()
}

async function settleViewport(page) {
  const {width, height} = page.viewportSize()
  // Mobile Chromium can round its CSS viewport out by a pixel after
  // rotation. The backing store must exactly match the actual viewport.
  await page.waitForFunction(([w,h]) => Math.abs(innerWidth-w)<=1 && Math.abs(innerHeight-h)<=1 &&
    hud.width === Math.round(innerWidth * pxRatio) && hud.height === Math.round(innerHeight * pxRatio),
    [width,height]).catch(async error => {
    console.error('Viewport mismatch', {width,height}, await page.evaluate(() => ({
      innerWidth,innerHeight,pxRatio,canvas:[hud.width,hud.height],scale:visualViewport?.scale
    })))
    throw error
  })
}

async function capture(page, site, group, name, title) {
  const {width, height} = page.viewportSize()
  await settleViewport(page)
  const check = await page.evaluate(() => {
    // Read before the compositor clears the non-preserved drawing buffer.
    drawFrame(0, performance.now(), true)
    renderHUD(performance.now(), true)
    const gl = view.getContext('webgl')
    if (!gl || gl.isContextLost()) throw Error('A real WebGL context is required')
    const pixels = new Uint8Array(view.width * view.height * 4)
    gl.readPixels(0, 0, view.width, view.height, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
    let opaque = 0
    const tones = new Set()
    for (let i=0; i<pixels.length; i+=68) {
      if (pixels[i+3] < 128) continue
      opaque++
      tones.add((pixels[i] >> 3) * 1024 + (pixels[i+1] >> 3) * 32 + (pixels[i+2] >> 3))
    }
    const outside = Array.from(document.querySelectorAll('#controls button')).filter(el => {
      const r = el.getBoundingClientRect()
      return r.left < -1 || r.right > innerWidth+1 || r.top < -1 || r.bottom > innerHeight+1
    }).map(el => el.title)
    const doc = document.documentElement
    return {outside, overflow:doc.scrollWidth > innerWidth+1 || doc.scrollHeight > innerHeight+1,
      colors:tones.size, coverage:opaque * 68 / pixels.length, glError:gl.getError()}
  })
  assert.deepEqual(check.outside, [], name + ' controls outside viewport')
  assert.equal(check.overflow, false, name + ' overflow')
  assert.equal(check.glError, 0, name + ' WebGL error')
  assert(check.coverage > .05 && check.colors > 32, name + ' blank WebGL frame')
  const file = path.join(site.root, 'screenshots', name + '.jpg')
  const image = await page.screenshot({path:file, type:'jpeg', quality:87, timeout:30000})
  assert(image.length > 5000, name + ' capture empty')
  views.push({name, title, group, width, height, bytes:image.length, ...check})
  console.log('Captured', name, width, height)
}

async function checkOpening(page) {
  assert.deepEqual(await page.evaluate(()=>[menu,hidden,isFull(),drive.cam,Service.pending(),
    Trip.gallery(),Rally.unlocked(0),Trip.career.tab(6)]),['home',false,false,0,0,0,false,false])
  const names = await page.locator('#controls button').evaluateAll(nodes=>nodes.map(b=>b.title))
  assert.deepEqual(names.filter(n=>n!=='Buy engine'),['Drive settings'])
}

// Subsystem captures start after the introductory tour. The gameplay suites
// separately drive the complete path from stock to Club and beyond.
async function openSeason(page) {
  await page.evaluate(()=>{Trip.data.full=true;setDirector(false);Trip.save();placeButtons()})
}

// Exercise the release atlas after an offline restart. Compare full boards
// with the development painter, including every pulley, fluid and paint state.
async function enginePixels(page) {
  const source=fs.readFileSync('dist/bay.js','utf8')
  await page.addScriptTag({content:'window.testBay=(()=>{'+source+';return Bay})()'})
  const mismatch=await page.evaluate(()=>{
    const board=()=>{
      const c=document.createElement('canvas')
      c.width=360;c.height=236
      return c.getContext('2d',{willReadFrequently:true})
    }
    const a=board(),b=board()
    function same(){
      const pixels=g=>new Uint32Array(g.getImageData(0,0,360,236).data.buffer)
      const x=pixels(a),y=pixels(b)
      return x.every((v,i)=>v===y[i])
    }
    // A resize or an earlier RAF timestamp can precede the rev start.
    testBay.paint(a,{running:true,time:0})
    Bay.paint(b,{running:true,time:-.00042})
    if(!same())return 'rev start'
    for(let i=0;i<=20;i++){
      const state={paint:i%5,fluid:i/20,running:true,time:(i+.1)/22,
        cables:[i%2,!(i%2)],clips:[!(i%2),i%2],plugs:[i%3,1,2,0],
        seated:[true,true,false,true],filter:i%3,battery:(i+1)%3,cap:i%2}
      testBay.paint(a,state);Bay.paint(b,state)
      if(!same())return 'frame '+i
    }
    for(const name of ['plug','cap','filter','battery'])for(const clean of [false,true]){
      for(const [g,renderer] of [[a,testBay],[b,Bay]]){
        g.clearRect(0,0,360,236)
        g.save();g.translate(100,100);renderer.part(g,name,clean);g.restore()
      }
      if(!same())return name+' '+clean
    }
    delete window.testBay
    return null
  })
  assert.equal(mismatch,null,'Engine pixels differ at '+mismatch)
}

async function desktop(browser, site) {
  const page = await browser.newPage({viewport:{width:1280, height:720}})
  const songs = []
  page.on('request',req=>{
    if (req.url().includes('/music/')) songs.push(path.basename(req.url()))
  })
  metrics.desktop = await start(page, site)
  await hearRadio(page)
  assert.equal(await page.locator('#now-playing').textContent(),'Now playing Velocity Drift')
  assert.deepEqual(songs,['velocity-drift.mp3'])
  await capture(page, site, 'Drive', 'sunset', 'Sunset valley')
  for (const key of ['p','g','w','v','s','r','x','h','f']) await page.keyboard.press(key)
  await checkOpening(page)
  // Compare every packed icon, including the fallback, with the editable
  // canvas recipe. Use an isolated cache so neither path can mask a mismatch.
  const src=fs.readFileSync('dist/hud.js','utf8')
  const recipe=src.slice(src.indexOf('function glyph('),src.indexOf('function icon('))
  const mismatches=await page.evaluate(`(()=>{
    const original=(()=>{const iconCache=new Map();${recipe};return glyph})()
    const pixels=c=>c.getContext('2d').getImageData(0,0,14,14).data
    return glyphNames.filter(name=>['#ffc477','#72ecdc'].some(color=>{
      const expected=pixels(original(name,color)),actual=pixels(glyph(name,color))
      return expected.some((byte,i)=>byte!==actual[i])
    }))
  })()`)
  assert.deepEqual(mismatches,[])
  await page.evaluate(()=>{while(Trip.data.earned<12) advance(.25);placeButtons()})
  await page.keyboard.press('b')
  await capture(page, site, 'Workshop','first-part','First engine')
  await page.keyboard.press('Escape')
  await button(page,'Buy engine').click()
  assert.deepEqual(await page.evaluate(()=>[menu,Trip.data.level[0]]),['home',1])
  await page.evaluate(()=>{while(Trip.data.km<1.01) advance(.25);placeButtons()})
  await button(page,/^Quest • .+/).click()
  assert.equal(await button(page,'New Game+').count(),0)
  assert.equal(await button(page,'skills').count(),0)
  await capture(page, site, 'Career','journey','First kilometre · first task')
  await button(page,'Unlock guide').click()
  await capture(page,site,'Career','path','Milestones · the next unlock')
  await button(page,'Next milestone').click()
  await button(page,'Previous milestone').click()
  await button(page,'Back to quests').click()
  // The full-width claim now shares the guide return point. Wait for deliberate input.
  await page.waitForFunction(()=>performance.now()>=reviewUntil,null,{timeout:3000})
  await button(page,'claim task').click()
  await page.keyboard.press('Escape')
  assert.equal(await page.evaluate(()=>menu),'home')
  await button(page,/^Quest • .+/).click()
  await button(page,'Drive settings').click()
  await button(page,'Review reset').waitFor({state:'visible'})
  assert.equal(await button(page,'drive pause').count(),0)
  await button(page,'Career').click()
  await button(page,'Back to drive').click()
  assert.deepEqual(await page.evaluate(()=>[menu,Trip.data.jobs[0],Trip.data.bolts]),['home',1,1])
  await page.evaluate(()=>{while(Trip.data.km<1.81) advance(.25);placeButtons()})
  assert.equal(await button(page,'Take postcard').count(),0)
  assert.equal(await button(page,'Rally').count(),0)
  await button(page, 'Cockpit view').click()
  await page.waitForFunction(() => drive.cam===5 && lastView.cockpit && !view.getAnimations().length)
  await capture(page, site, 'Drive', 'cockpit', 'Cabin · live steering and gauges')
  await page.keyboard.press('v')
  await page.waitForFunction(() => drive.cam===0 && !lastView.cockpit)
  const km = await page.evaluate(() => Trip.data.km)
  await page.keyboard.down('l')
  await page.waitForFunction(() => Math.abs(steer.x) > .25)
  await page.keyboard.up('l')
  await page.waitForFunction(() => !steer.keys && Math.abs(steer.x) < .02)
  assert(await page.evaluate(() => Trip.data.km) > km)
  await button(page, 'Full screen').click()
  await page.waitForFunction(() => !!document.fullscreenElement)
  await button(page, 'Exit full screen').click()
  await page.waitForFunction(() => !document.fullscreenElement)
  await openSeason(page)
  await button(page, 'Radio stations').click()
  await capture(page, site, 'Workshop', 'radio', 'Songs · live player')
  // Cross two real MP3 boundaries. Skip only the middle of the song.
  await page.evaluate(()=>Radio.seek(.995))
  await page.waitForFunction(()=>Radio.current===0 && Radio.lap===2)
  assert.deepEqual(songs,['velocity-drift.mp3'],'Loop or seek reloaded the recording')
  await page.evaluate(()=>Radio.seek(.975))
  await page.waitForFunction(()=>Radio.current===1 && Radio.lap===1)
  assert.deepEqual(songs,['velocity-drift.mp3','speed-trial.mp3'])
  assert.equal(await page.locator('#now-playing').textContent(),'Now playing Speed Trial')
  await button(page,'Next song').click()
  await page.waitForFunction(()=>Radio.current===2 && Radio.phase>0)
  assert.equal(await page.locator('#now-playing').textContent(),'Now playing Midnight Ridge')
  assert.deepEqual(songs,['velocity-drift.mp3','speed-trial.mp3','midnight-ridge.mp3'])
  await button(page,'FM dial').click()
  await capture(page, site, 'Workshop', 'dial', 'FM · station presets')
  await page.keyboard.press('Escape')
  await page.keyboard.press('m')
  await page.waitForFunction(() => !Radio.playing)
  await button(page, 'Drive settings').click()
  await button(page, 'Install Rally & Chill').waitFor({state:'visible'})
  await capture(page, site, 'Workshop', 'settings', 'Drive settings')
  await page.keyboard.press('Escape')

  // Seed the late-game wallet rather than waiting overnight. Purchase real
  // upgrades and let the normal road transition complete for each location.
  await page.evaluate(() => {
    Trip.credit(2000000, true)
    Service.state.event = null
    Service.state.next = 145
    Trip.pin(0)
  })
  await button(page, 'Garage').click()
  assert.equal(await page.evaluate(() => Trip.data.level[0]), 1)
  await capture(page, site, 'Workshop', 'garage', 'First engine upgrade')
  await page.keyboard.press('Escape')
  await page.evaluate(() => {
    if (![1,3,4,5,6].every(i => Trip.buy(i))) throw Error('Upgrade did not unlock')
    nextCamera(4)
  })
  // Hold game time still inside one frame, including on slow software GPUs.
  assert.deepEqual(await page.evaluate(()=>{
    Trip.data.charge=91
    Trip.pace.turn=1
    Trip.pace.window=5
    Trip.notice.bonusUntil=0
    renderHUD(performance.now(),true)
    const b=buttons.find(b=>b.padBox.id==='boost')
    const r=b.getBoundingClientRect(),target=document.elementFromPoint(r.x+r.width/2,r.y+5)
    const name=b.getAttribute('aria-label')
    target.click()
    renderHUD(performance.now(),true)
    return [name,target===b,Trip.data.charge,Trip.pace.turn,b.getAttribute('aria-label'),
      b.getBoundingClientRect().height<r.height,Trip.notice.text.endsWith('+9% charge')]
  }),['Boost: follow right bend for charge and credits',true,100,0,'Boost',true,true])
  await capture(page, site, 'Drive', 'driver', 'Driver camera')
  const roads = await page.evaluate(() => drive.places.slice(1))
  for (const [i, title] of roads.entries()) {
    await page.evaluate(index => {
      nextCamera(index === 5 || index === 8 ? 2 : 0)
      if (!Trip.pin(index)) throw Error('Scene still locked')
      for (let n=0; n<42; n++) advance(.1)
      if (drive.weights[index] < .99) throw Error('Scene transition incomplete')
      Service.state.next = 145
      Trip.notice.until = 0
    }, i + 1)
    await capture(page, site, 'Routes', 'stage-' + (i+1), title)
  }
  // Exercise the two packed scripts together with the real route picker.
  // Previewing a different road must leave the last pinned scene intact.
  await button(page,'Garage').click()
  await button(page,'routes').click()
  await button(page,'pine forest').click()
  assert.equal(await button(page,'pine forest').getAttribute('aria-pressed'),'true')
  assert.equal(await button(page,'aurora fjord').getAttribute('aria-current'),'location')
  await capture(page,site,'Routes','preview','Map · preview before pinning')
  await button(page,'Back to drive').click()
  assert.deepEqual(await page.evaluate(()=>[drive.scene,Trip.data.pin]),[9,9])
  // The simulation earns all eight cups without a seed. Here we exercise
  // each control around a season boundary without driving for hours.
  await page.evaluate(() => {
    const d=Trip.data
    d.km=80; d.trips=2; d.bolts=12
    d.cards.fill(1,0,14)
    Trip.stages.advance(0,4)
    nextCamera(0)
    Trip.save()
  })
  const click = label => button(page,label).click()
  await click(/^Quest • .+/)
  await click('Rally stages')
  await capture(page, site, 'Career', 'stages', 'Choose a rally stage')
  await click('Claim stage')
  await page.waitForFunction(() => Trip.stages.count()===1)
  await click('Milestones')
  for(let n=1;n<=3;n++){
    // Each promotion is a deliberate purchase on the same surface.
    // Wait out the guard measured from the previous accepted pointer event.
    if(n>1)await page.waitForFunction(()=>performance.now()>=reviewUntil,null,{timeout:3000})
    await click('Buy cup')
    assert.equal(await page.evaluate(()=>Trip.data.cup),n)
    if(n===2){
      await click('New Game+')
      assert.equal(await button(page,'Review New Game+').count(),0)
      await capture(page,site,'Career','preview','Club · next car and cup target')
      await click('Milestones')
    }
  }
  await click('New Game+')
  await click('Review New Game+')
  await capture(page, site, 'Career', 'review', 'Check the reset before committing')
  await click('Cancel New Game+')
  assert.equal(await page.evaluate(()=>Trip.data.season),0)
  await click('Review New Game+')
  await click('Start New Game+')
  await page.waitForFunction(() => Trip.data.model===1 && Trip.data.cup===0 && menu==='home')
  assert(await page.evaluate(()=>Trip.data.newRun&&!Trip.career.has("crew")&&!Trip.gallery()&&!Trip.data.tree.some(Boolean)))
  await capture(page, site, 'Career', 'club', 'Season 2 · Club')
  await click(/^Quest • .+/)
  await click('New Game+')
  await click('Legacy tuning')
  await click('Upgrade power')
  await click('Cancel tuning')
  assert.equal(await page.evaluate(()=>Trip.data.perks[0]),0)
  await click('Upgrade power')
  await click('Confirm power')
  await page.reload()
  await ready(page)
  assert.deepEqual(await page.evaluate(()=>[Trip.data.season,Trip.data.model,Trip.data.perks[0],Trip.data.medals,Radio.playing]),[1,1,1,0,false])
  for (const [id,name] of [[2,'alpine'],[3,'evolution']]){
    await page.evaluate(()=>{
      Trip.data.cup=Trip.requiredCups()
      if(!Trip.prestige())throw Error('Failed to advance season')
      setDirector(false);nextCamera(0)
      Trip.notice.until=0
    })
    await page.waitForFunction(i=>Trip.data.model===i,id)
    await capture(page, site, 'Career', name, 'Season '+(id+1)+' · '+name)
  }
  // Reach the last plate through the journey on a seeded late save.
  await page.evaluate(()=>{
    const d=Trip.data
    d.cup=7; d.km=721; d.trips=35; d.bolts=75; d.cards.fill(1,0,45)
    // A fresh ascension no longer inherits exploration. Credit the seeded distance too.
    Trip.career.explore(d.km)
    if(!Trip.career.has("cups"))throw Error("Missing World Tour exploration")
    d.elapsed=44*3600; d.tourTime=8567
    Trip.credit(1600000000,true)
    Trip.save()
  })
  await click(/^Quest • .+/)
  await capture(page,site,'Career','world','World Tour · Legend entry')
  await click('buy legend cup')
  await capture(page,site,'Career','champion','Champion · first finish')
  await click('Back to drive')
  await page.reload()
  await ready(page)
  assert(await page.evaluate(()=>Trip.career.done() && Trip.data.finishTime>44*3600))
  await page.evaluate(()=>{ setDirector(false); nextCamera(0); Trip.notice.until=0 })
  await capture(page,site,'Career','gold','Championship colours')
  await click('Drive settings')
  await click('Ascension')
  await click('Review New Game+')
  await click('Start New Game+')
  await page.waitForFunction(()=>Trip.data.model===4 && menu==='home')
  await page.evaluate(()=>{Trip.notice.until=0})
  await capture(page,site,'Career','proto','New Game+ · endurance prototype')
  await page.close()
}

async function rally(browser, site) {
  const page = await browser.newPage({viewport:{width:1024,height:576}})
  await start(page, site)
  await openSeason(page)
  const click = name => button(page,name).click()
  await page.keyboard.press('g')
  await capture(page, site, 'Rally', 'course', 'Pine Bend · practice and entry')
  await click('Next course')
  assert.equal(await button(page,'Free practice').count(),0)
  await click('Previous course')
  await click('Free practice')
  await page.waitForFunction(() => Rally.state.distance>15)
  await page.keyboard.down('ArrowRight')
  await page.keyboard.down('w')
  await page.waitForFunction(() => Rally.state.x>.2 && Rally.control.push)
  await page.keyboard.up('ArrowRight')
  await page.keyboard.up('w')
  await capture(page, site, 'Rally', 'chase', 'Chase camera · manual steering')
  await click('Switch Rally camera')
  await page.waitForFunction(() => lastView.cockpit && !Rally.control.turn)
  await capture(page, site, 'Rally', 'racing', 'First person · on the clock')
  await page.keyboard.press('Escape')
  const distance = await page.evaluate(() => Rally.state.distance)
  await page.evaluate(() => advance(.1))
  assert.equal(await page.evaluate(() => Rally.state.distance),distance)
  await click('Resume Rally')
  await click('Pause Rally')
  await click('Retire from Rally')
  await click('Rally')

  // Accelerate the clock, steering with real keyboard events every 300ms.
  // Both attempts start with the actual entry button and an empty career.
  const finish = () => page.evaluate(() => {
    let last = ''
    const key = (type,key) => window.dispatchEvent(new KeyboardEvent(type,{key}))
    for(let n=0;n<230 && Rally.running();n++){
      const s=Rally.state,d=s.distance,l=s.speed*.55
      const aim=Special.line(0,d+l)-Special.line(0,d)-Special.slope(0,d)*l-s.x-s.heading*l
      const next=Math.abs(aim)<.55?'':aim<0?'ArrowLeft':'ArrowRight'
      if(last!==next){
        if(last)key('keyup',last)
        if(next)key('keydown',next)
        last=next
      }
      for(let j=0;j<6 && Rally.running();j++)advance(.05)
    }
    if(last)key('keyup',last)
    return Rally.receipt
  })
  await click('Free practice')
  const practice = await finish()
  assert(practice.win && practice.bolts===1 && practice.unlocked && !practice.cr)
  await click('Back to Rally')
  await click('Enter Rally for 1 bolt')
  const win = await finish()
  assert(win.clean && win.kit===1+Number(win.marks===2) && win.bolts===4 && win.cr>0)
  await capture(page, site, 'Rally', 'finish', 'Paid finish · clean bonus')
  await page.reload()
  await ready(page)
  assert.deepEqual(await page.evaluate(() => [Trip.data.rallyWins[0],Trip.data.bolts,
    Rally.unlocked(1),Rally.running(),Service.state.kits]),[1,4,true,false,win.kit])
  assert(await page.evaluate(()=>Rally.stars(0)>0 && Rally.bonus()>=3))
  // Seed the earlier finishes to inspect the last stage. The sprint suite
  // drives through the whole ladder from a stock car with real rewards.
  await page.evaluate(()=>{Trip.data.records.fill(40500,0,Rally.tracks.length-1)})
  await click('Rally')
  await click('Previous course')
  await capture(page,site,'Rally','crown','White Crown · final stage')
  await click('Free practice')
  await page.evaluate(()=>{
    const s=Rally.state
    if(s.i!==11)throw Error('wrong race')
    s.distance=Rally.tracks[11].length/3-23
    drive.meters=s.distance
    s.time=17; s.countdown=0
  })
  await capture(page,site,'Rally','gate','White Crown · timing split')
  await page.close()
}

async function controller(browser, site) {
  const page = await browser.newPage({viewport:{width:1024,height:576}})
  // Supply a standard pad in slot 2. Only the browser hardware boundary
  // is substituted. The real animation loop handles every button change.
  await page.addInitScript(() => {
    const device = {index:1, connected:true, mapping:'standard', axes:[0,0,0,0],
      buttons:Array.from({length:17},()=>({pressed:false,value:0}))}
    window.virtualPad = {device,polls:0}
    Object.defineProperty(navigator,'getGamepads',{value:()=>{
      virtualPad.polls++
      // A tap spans exactly one poll, regardless of software GPU latency.
      const key=virtualPad.pulse
      if(key!==undefined){
        delete virtualPad.pulse
        const b=device.buttons[key]
        b.value=1;b.pressed=true
        queueMicrotask(()=>{b.value=0;b.pressed=false})
      }
      return [null,device.connected ? device : null]
    }})
  })
  await start(page, site)
  await openSeason(page)
  const send = async (buttons={},axes=[0,0,0,0]) => {
    const last = await page.evaluate(({buttons,axes})=>{
      const {device,polls}=virtualPad
      device.axes=axes
      device.buttons.forEach((b,i)=>{
        b.value=buttons[i]||0
        b.pressed=b.value>.5
      })
      return polls
    },{buttons,axes})
    await page.waitForFunction(before=>virtualPad.polls>before,last)
  }
  const tap = async i => {
    const n=await page.evaluate(key=>{virtualPad.pulse=key;return virtualPad.polls},i)
    await page.waitForFunction(n=>virtualPad.polls>=n+2,n)
  }
  const focus = name => page.waitForFunction(name=>document.activeElement?.title===name &&
    document.activeElement.hasAttribute('data-pad'),name)
  await send()
  await tap(11)
  await focus('Back to drive')
  await capture(page, site, 'Gamepad', 'controls', 'Controller guide · right stick click')
  await tap(1)
  await tap(3)
  await send({},[-.72,0,.8,0])
  await page.waitForFunction(()=>lastView.cockpit && lastView.yaw<Math.PI-.4 && steer.x>.2)
  await send()
  await tap(3)
  await tap(8)
  await focus('Free practice')
  await capture(page, site, 'Gamepad', 'focus', 'D-pad selection · free practice')
  await tap(0)
  await page.waitForFunction(()=>Rally.state?.distance>12)
  await send({7:.72},[.48,0,0,0])
  await page.waitForFunction(()=>Rally.control.push>.65 && Rally.control.push<.8 &&
    Rally.control.turn>.3 && Rally.state.x>.04)
  await capture(page, site, 'Gamepad', 'triggers', 'Analog throttle and steering')
  await page.evaluate(()=>{virtualPad.device.connected=false})
  await page.waitForFunction(()=>Rally.state.paused && !Rally.control.turn && !Rally.control.push)
  await page.evaluate(()=>{virtualPad.device.connected=true})
  await send()
  await tap(9)
  await page.waitForFunction(()=>!Rally.state.paused)
  await send({9:1},[-1,0,0,0])
  await send({},[-1,0,0,0])
  await focus('Resume Rally')
  await send()
  await tap(14)
  await focus('Retire from Rally')
  await tap(0)
  await page.waitForFunction(()=>menu==='home')
  await page.evaluate(()=>{
    if(!Service.available(0))Service.tick(Service.state.next+.02)
  })
  for(const name of ['Rally','Garage','Pit stop']){
    await tap(15)
    await focus(name)
  }
  await tap(0)
  await page.waitForFunction(()=>menu==='pit' && document.activeElement?.padGrab!=null)
  await send({0:1,12:1})
  const held = await page.evaluate(()=>performance.now())
  await page.waitForFunction(t=>performance.now()-t>550,held)
  await send()
  await page.waitForFunction(()=>Service.state.records[0].bits===1)
  await page.keyboard.press('Escape')
  await page.waitForFunction(()=>menu==='home' && !GamepadInput.active)
  await page.close()
}

async function mobile(browser, site) {
  const context = await browser.newContext({...devices['Pixel 5'], deviceScaleFactor:1,
    viewport:{width:390,height:844}, hasTouch:true, isMobile:true})
  const page = await context.newPage()
  metrics.androidEmulation = await start(page, site)
  const session = await context.newCDPSession(page)
  const touch = (type, x, y) => session.send('Input.dispatchTouchEvent', {
    type, touchPoints:x === undefined ? [] : [{x,y,id:1}]
  })
  await capture(page, site, 'Mobile', 'portrait', 'Phone · portrait')
  assert.equal(await page.evaluate(() => Radio.playing), true, 'Music should default to on')
  // An ordinary tap should unlock audio without opening the station menu.
  await page.touchscreen.tap(22,210)
  await hearRadio(page)
  await checkOpening(page)
  await openSeason(page)
  await button(page,'Radio stations').tap()
  const seek = await page.getByRole('slider',{name:'Seek song'}).boundingBox()
  await touch('touchStart',seek.x+10,seek.y+seek.height/2)
  await touch('touchMove',seek.x+seek.width*.33,seek.y+seek.height/2)
  await touch('touchEnd')
  const fraction = await page.evaluate(()=>Radio.position/Radio.duration)
  assert(fraction>.30 && fraction<.38,'Touch seek did not commit on release')
  const volume = await page.getByRole('slider',{name:'Music volume'}).boundingBox()
  await page.touchscreen.tap(volume.x+.5*volume.width,volume.y+.5*volume.height)
  assert(await page.evaluate(()=>Math.abs(Radio.volume-.5)<.05))
  await capture(page, site, 'Mobile', 'songs', 'Touch player · seek and volume')
  await button(page,'Back to drive').tap()
  await button(page, 'Cockpit view').tap()
  await page.waitForFunction(() => lastView.cockpit && !view.getAnimations().length)
  await capture(page, site, 'Mobile', 'inside', 'Unlocked controls · cockpit')
  await touch('touchStart',195,157)
  await touch('touchMove',318,157)
  await page.waitForFunction(()=>!steer.held && lastView.yaw>Math.PI+.4)
  await capture(page, site, 'Mobile', 'glance', 'Look across the dashboard')
  await touch('touchEnd')
  await page.waitForFunction(()=>Math.abs(lastView.yaw-Math.PI)<.18)
  await touch('touchStart',195,530)
  await touch('touchMove',122,530)
  await page.waitForFunction(()=>steer.held && Math.abs(steer.x)>.2)
  await touch('touchEnd')
  await button(page, 'Exterior view').tap()
  await page.waitForFunction(() => !lastView.cockpit && Math.abs(steer.x)<.02 && film.change>=1.55)
  await button(page, 'Pit stop').waitFor({state:'visible'})
  const point = await page.evaluate(() => {
    const x = innerWidth * lastView.focusX, y = innerHeight * lastView.focusY
    if (!onCar(x,y)) throw Error('Car hit test missed')
    return {x,y}
  })
  await page.touchscreen.tap(point.x,point.y)
  await page.waitForFunction(() => drive.burstCooldown > 0 && !hidden)
  await touch('touchStart', point.x, point.y)
  await touch('touchMove', point.x + 82, point.y)
  await page.waitForFunction(() => steer.held && Math.abs(steer.x) > .25)
  await touch('touchCancel')
  await page.waitForFunction(() => !steer.held && Math.abs(steer.x) < .02)
  await page.setViewportSize({width:844,height:390})
  await capture(page, site, 'Mobile', 'landscape', 'Phone · landscape')
  await button(page,/^Quest • .+/).tap()
  await capture(page,site,'Mobile','landscape-goal','Quests · landscape')
  await button(page,'Back to drive').tap()
  await page.evaluate(()=>{
    // Test a quote against an unchanged car while the income clock runs.
    Trip.credit(4000,true)
    Trip.data.cup=1
    Trip.data.trips=1
    Trip.data.bolts=5
    Trip.data.cards.fill(1,0,4)
    Trip.data.skillTip=true
    Trip.buy(2)
    Trip.save()
  })
  await button(page,/^Quest • .+/).tap()
  const back = button(page,'Back to drive')
  await page.waitForFunction(()=>buttons.some(b=>b.padBox.id==='close'&&b.getAttribute('aria-description')?.includes('5 bolts')))
  assert.match(await back.getAttribute('aria-description'),/1 cup/)
  await button(page,'review build').tap()
  await capture(page,site,'Mobile','build','Team build · review')
  await button(page,'Cancel team build').tap()
  assert.equal(await page.evaluate(()=>Trip.data.level[0]),0)
  await button(page,'review build').tap()
  await button(page,'Fit team build').tap()
  assert(await page.evaluate(()=>Trip.data.level[0]>0))
  await button(page,/^Test drive/).waitFor()
  assert.equal(await page.evaluate(()=>Trip.data.bolts),5)
  await button(page,'Back to drive').tap()
  await page.evaluate(()=>{ Trip.data.cup=2; Trip.save() })
  await button(page,/^Quest • .+/).tap()
  await button(page,'New Game+').tap()
  await capture(page, site, 'Mobile', 'season', 'Car unlocks · landscape')
  await button(page,'Back to drive').tap()
  await page.setViewportSize({width:320,height:568})
  // The next pass represents a smaller device. Reopen the app so Chrome
  // resets its previous landscape page scale before we measure hit areas.
  await page.reload()
  await ready(page)
  await settleViewport(page)
  // Disposable local save. Check the actual high-value player flows on
  // a narrow screen, then erase this scope offline and verify a new start.
  await page.evaluate(()=>{
    Object.assign(Trip.data,{season:4,model:4,won:true,earned:9e12,wallet:8e12,cup:8,medals:12,bolts:1200})
    Trip.data.level=[12,25,2,1,11,8,2,0,5,4];Trip.data.records[0]=39000;Trip.data.stars[0]=7
    Trip.data.cards.fill(1);Trip.save();fitCar(true)
  })
  const tap=name=>button(page,name).tap()
  await button(page,'Garage').focus()
  await page.keyboard.press('Enter')
  assert.equal(await page.evaluate(()=>document.activeElement.padBox.id),'tab0')
  await page.keyboard.press('Escape')
  assert.equal(await page.evaluate(()=>document.activeElement.padBox.id),'garage')
  await tap('Garage')
  await button(page, 'Pit stop').focus()
  const priorFuel = await page.evaluate(() => {const d=Trip.data, fuel=d.fuel; d.fuel=0; return fuel})
  await page.waitForFunction(() => buttons.some(b => b.padBox.id==='inspect' && b.getAttribute('aria-description')?.includes('Refuel')))
  await page.evaluate(fuel => {Trip.data.fuel=fuel}, priorFuel)
  await page.waitForFunction(() => buttons.some(b => b.padBox.id==='inspect' && !b.getAttribute('aria-description')?.includes('Refuel')))
  assert.equal(await page.evaluate(()=>document.activeElement.padBox?.id),'inspect')
  await capture(page,site,'Mobile','late','Garage · the next part grade')
  await tap('rally tyres')
  await page.evaluate(()=>{window.previousMesh=carModel})
  await tap('Buy rally tyres')
  assert(await page.evaluate(()=>Trip.data.level[4]===12 && Trip.tierFor(4)===5 && carModel!==window.previousMesh))
  await capture(page,site,'Mobile','wheels','Tyres · final wheel and trim')
  await tap('aero wing')
  await capture(page,site,'Mobile','wing','Garage · rear wing inspection')
  await tap('More')
  await tap('Drive settings')
  await capture(page,site,'Mobile','options','Settings · small phone')
  await tap('Ascension')
  await capture(page,site,'Mobile','ascend','Ascension · all cars')
  await tap('Back to drive')
  await tap('Drive settings')
  await tap('Review reset')
  await tap('Review full reset')
  await capture(page,site,'Mobile','erase','Erase progress · final confirmation')
  await tap('Cancel erase')
  assert.equal(await page.evaluate(()=>Trip.data.season),4)
  await page.context().setOffline(true)
  await tap('Review reset')
  await tap('Review full reset')
  await tap('Erase all progression')
  await page.reload()
  await ready(page)
  assert.deepEqual(await page.evaluate(()=>[Trip.data.season,Trip.data.model,Trip.data.cup,Trip.data.medals,
    Trip.gallery(),Trip.data.level[0],Rally.bonus(),Trip.career.done()]),[0,0,0,0,0,0,0,false])
  await checkOpening(page)
  await capture(page,site,'Mobile','restart','Full reset · first drive')
  await page.context().setOffline(false)
  await openSeason(page)
  await page.evaluate(() => {
    if (!Service.available(0)) Service.tick(Service.state.next + .01)
    renderHUD(performance.now(), true)
  })
  await button(page, 'Pit stop').tap()
  await button(page, 'Repair spark plugs').tap()
  await capture(page, site, 'Mobile', 'plugs', 'Spark plugs · small phone')
  const {x,y,ex,ey} = await page.evaluate(() => {
    const p = Pit.path(0)
    return {x:hudBounds.left+p.x*k, y:hudBounds.top+p.y*k,
      ex:hudBounds.left+p.ex*k, ey:hudBounds.top+p.ey*k}
  })
  const bits = () => page.evaluate(() => Service.state.records[0].bits)
  await page.touchscreen.tap(x,y)
  assert.equal(await bits(), 0, 'Tap bypassed drag')
  await touch('touchStart', x,y)
  await touch('touchMove', ex,ey)
  await touch('touchCancel')
  assert.equal(await bits(), 0, 'Cancelled drag completed')
  await touch('touchStart', x,y)
  // A fast diagonal pull may deliver just one sample far beyond the arrow.
  await touch('touchMove', ex+16, y+(ey-y)*2.6)
  await capture(page, site, 'Mobile', 'release', 'Long swipe · safe to release')
  assert.equal(await bits(), 0, 'Holding the part should not commit before release')
  await touch('touchEnd')
  assert.equal(await bits(), 1, 'Overshooting the arrow should remove exactly one plug')
  await page.setViewportSize({width:844,height:390})
  await settleViewport(page)
  await page.evaluate(() => { Service.tick(1000); renderHUD(performance.now(),true) })
  await button(page, 'Repair rally wheel').tap()
  await capture(page, site, 'Mobile', 'wheel', 'Wheel service')
  await page.keyboard.press('Escape')
  await page.evaluate(() => {
    for (let i=0;i<8;i++) {
      Service.tick(Service.state.next + 2)
      if (Service.event()?.kind === 'rain') { Trip.save(); return }
    }
    throw Error('No rain event')
  })
  await capture(page, site, 'Mobile', 'rain', 'Wet stage · full wear')
  await page.keyboard.press('m')
  await page.waitForFunction(() => !Radio.playing)
  // A cached document can report navigator.onLine even while disconnected.
  // Check a real network-only request in the same context. Keep the
  // deliberate network error separate from the game's console.
  const probe = await context.newPage()
  try {
    const url = new URL('version.json', site.url)
    assert.equal((await probe.goto(url.href+'?online')).status(), 200)
    await context.setOffline(true)
    await assert.rejects(probe.goto(url.href+'?offline'), /ERR_INTERNET_DISCONNECTED/)
  } finally {
    await probe.close()
  }
  const reload = await page.reload({waitUntil:'domcontentloaded'})
  assert(reload?.fromServiceWorker(), 'Offline document missed app cache')
  await ready(page)
  assert.equal(await bits(), 1, 'Offline reload lost repair')
  await enginePixels(page)
  assert.equal(await page.evaluate(() => Radio.playing), false, 'Offline reload lost mute')
  await page.touchscreen.tap(22,210)
  assert.equal(await page.evaluate(() => Radio.playing), false, 'Tap overrode mute')
  await page.keyboard.press('m')
  await hearRadio(page)
  assert.equal(await page.evaluate(()=>Radio.current),0,'Saved song did not play offline')
  await capture(page, site, 'Mobile', 'offline', 'Offline restart')
  // Race offline. Two fingers must be able to steer and accelerate while
  // a cancellation or incoming phone interruption drops both inputs.
  await button(page,'Rally').tap()
  await button(page,'Free practice').tap()
  await page.waitForFunction(() => Rally.state.distance>8)
  const gas = await button(page,'Accelerate').boundingBox()
  const pedal = {x:gas.x+gas.width/2,y:gas.y+gas.height/2,id:2}
  const multi = (type,x) => session.send('Input.dispatchTouchEvent',{
    type,touchPoints:[{x,y:145,id:1},pedal]
  })
  await multi('touchStart',400)
  await multi('touchMove',338)
  await page.waitForFunction(() => Rally.control.push && Rally.control.turn<-.4 && Rally.state.x<-.05)
  await touch('touchCancel')
  await page.waitForFunction(() => !Rally.control.push && !Rally.control.turn)
  await capture(page, site, 'Rally', 'touch', 'Offline Rally · landscape')
  await button(page,'Pause Rally').tap()
  await page.setViewportSize({width:390,height:844})
  await settleViewport(page)
  await button(page,'Resume Rally').tap()
  await button(page,'Switch Rally camera').tap()
  await page.waitForFunction(() => lastView.cockpit)
  await capture(page, site, 'Rally', 'vertical', 'Cockpit Rally · portrait')
  await button(page,'Pause Rally').tap()
  await button(page,'Retire from Rally').tap()
  await button(page,'Rally').waitFor({state:'visible'})
  // The successful release replaces the starter with a kit purchase in
  // the same spot. Exercise actual touch compatibility clicks in Chromium.
  const beforeTest = await page.evaluate(()=>{
    Pit.open(0)
    while(Service.task()){
      if(!Service.act(Service.targets()[0]))throw Error('Cannot prepare test run')
    }
    updateMenu()
    return [Service.state.kits,Trip.data.level.slice()]
  })
  const starter = await button(page,'Start engine').boundingBox()
  // Fix only the timing challenge so CI load cannot miss the green zone.
  await page.evaluate(()=>{const start=performance.now();performance.now=()=>start})
  await touch('touchStart',starter.x+starter.width*.7,starter.y+starter.height*.5)
  await page.evaluate(()=>{const end=performance.now()+Pit.rpmTime();performance.now=()=>end})
  await touch('touchEnd')
  await page.evaluate(()=>{delete performance.now})
  const fitPart = await page.evaluate(()=>Trip.upgrades[Service.suggested()])
  const fit = button(page,'Fit '+fitPart+' with kits')
  assert.deepEqual(await page.evaluate(()=>[Service.state.kits,Trip.data.level.slice()]),
    [beforeTest[0]+1,beforeTest[1]],'Starter release spent the new kit')
  await fit.tap()
  assert.equal(await page.evaluate(()=>Service.state.kits),beforeTest[0])
  for (const [i,name] of ['spark gap','coolant pump','tyre patch','jump leads','clean filter','drive belt'].entries()){
    await page.evaluate(i=>{
      switchMenu('home')
      Trip.data.tourTime=4000
      Service.load({format:2,levels:[i===5?3:1,1,1,1,1],records:[]})
      Service.tick(500)
      Pit.open(Service.bench[i].slot)
    },i)
    assert.equal(await page.evaluate(()=>Service.job().name),name)
    await capture(page,site,'Workshop','bench-'+i,'Special order · '+name)
  }
  await context.close()
}

async function run() {
  const site = await fixture()
  metrics.build = site.build
  const shots = path.join(site.root, 'screenshots')
  fs.mkdirSync(shots,{recursive:true})
  const launch = policy => chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--autoplay-policy=' + policy]})
  let browser
  try {
    browser = await launch('no-user-gesture-required')
    metrics.chromium = browser.version()
    await welcome(browser,site)
    await desktop(browser, site)
    await rally(browser, site)
    await controller(browser, site)
    await browser.close()
    browser = await launch('document-user-activation-required')
    await mobile(browser, site)
    assert.deepEqual(errors, [])
    assert(views.reduce((sum,v) => sum + v.bytes, 0) < 20*1024*1024, 'Gallery exceeds 20 MiB')
    fs.writeFileSync(path.join(shots,'index.html'), gallery(site.build, views))
    console.log('WebGL, gameplay, audio, mobile input and offline reload passed')
  } finally {
    site.close()
    await browser?.close()
  }
}
run().catch(e => {
  metrics.failure = e.message
  console.error(e)
  process.exitCode = 1
}).finally(() => {
  fs.mkdirSync('artifacts', {recursive:true})
  fs.writeFileSync('artifacts/browser.json', JSON.stringify(metrics,null,2) + '\n')
})
