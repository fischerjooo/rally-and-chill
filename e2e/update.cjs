'use strict'
// Two real release builds share a disposable Pages origin, worker scope and save.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const {execFileSync} = require('node:child_process')
const {chromium} = require('playwright')
const fixture = require('./fixture.cjs')
const {build} = require('../scripts/build.cjs')

// First stable build with the on-road bolt claim. Pin the source and its builder.
const baseline = '20fec1e8371c9b3bd981b4f04e7078b9aba082e4'
function prior(tmp, output) {
  const dir = path.join(tmp,'prior')
  execFileSync('git',['worktree','add','--quiet','--detach',dir,baseline])
  try {
    execFileSync(process.execPath,['-e',"require('./scripts/build.cjs').build(process.argv[1],{})",output],{cwd:dir})
  } finally {
    execFileSync('git',['worktree','remove',dir])
  }
  return JSON.parse(fs.readFileSync(path.join(output,'version.json'),'utf8'))
}
async function ready(page,version) {
  await page.waitForFunction(()=>typeof loaded!=='undefined'&&loaded&&lastView&&navigator.serviceWorker.controller)
  assert.equal(await page.title(),'Rally & Chill · '+version)
}
async function saved(page) {
  assert.deepEqual(await page.evaluate(()=>{
    const d=JSON.parse(localStorage.getItem('watchorama.roadbook.v1'))
    return [d.level[0],d.jobs[0],d.bolts,Trip.data.level[0],Trip.data.jobs[0],Trip.data.bolts]
  }),[1,1,1,1,1,1])
}
// Also exercise the current notice with a disposable local build as the older release.
// Both workers and caches are built normally. Only the source checkout has a git revision.
function localBuild(tmp,root){
  const cwd=process.cwd()
  fs.cpSync(path.join(cwd,'dist'),path.join(tmp,'dist'),{recursive:true})
  try{process.chdir(tmp);return build(root,{})}finally{process.chdir(cwd)}
}
async function run(tmp,notice=false) {
  const root=path.join(tmp,'live'),next=path.join(tmp,'next')
  const a=notice?localBuild(tmp,root):prior(tmp,root),b=build(next,{})
  assert.equal(a.revision,notice?'local':baseline)
  assert.notEqual(a.version,b.version)
  const site=await fixture(root)
  const capture=(p,name)=>p.screenshot({path:'artifacts/update/'+(notice?'notice-':'')+name+'.jpg'})
  let browser
  try {
    browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader']})
    const context=await browser.newContext({viewport:{width:notice?320:390,height:notice?568:844},hasTouch:true})
    const errors=[]
    context.on('page',p=>p.on('pageerror',e=>errors.push(e.message)))
    // Pause the second game so its autosave cannot race the purchase.
    const other=await context.newPage()
    await other.setViewportSize({width:1280,height:720})
    await other.goto(site.url)
    await ready(other,a.version)
    await other.keyboard.press('Escape')
    await other.keyboard.press('Space')
    await other.waitForFunction(()=>drive.pause)
    await other.evaluate(()=>{
      const original=navigator.serviceWorker.controller
      window.changedController=()=>navigator.serviceWorker.controller!==original
    })
    const page=await context.newPage()
    const tap=name=>page.getByRole('button',{name,exact:true}).tap()
    await page.goto(site.url)
    await ready(page,a.version)
    await page.keyboard.press('Escape')
    if(await page.evaluate(()=>drive.pause))await tap('Resume drive')
    await page.evaluate(()=>{for(let i=0;i<60&&Trip.data.earned<12;i++)advance(.25);placeButtons()})
    await tap('Buy engine')
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('watchorama.roadbook.v1')).level[0]),1)
    await page.evaluate(()=>{for(let i=0;i<200&&Trip.data.km<1.01;i++)advance(.25);placeButtons()})
    if(notice)await page.waitForTimeout(800) // Let the purchase tap guard expire after simulated driving.
    await tap('Claim bolt')
    await saved(page)
    if(notice)assert(await page.locator('#release').isHidden())
    let reloads=0,otherReloads=0
    page.on('framenavigated',f=>{if(f===page.mainFrame())reloads++})
    other.on('framenavigated',f=>{if(f===other.mainFrame())otherReloads++})
    fs.renameSync(root,path.join(tmp,'old'))
    fs.renameSync(next,root)
    await page.evaluate(async()=>{await (await navigator.serviceWorker.ready).update()})
    await page.waitForFunction(()=>RallyApp.action()==='update')
    assert.equal(reloads,0)
    if(notice){
      await page.locator('#upgrade').waitFor()
      await other.locator('#upgrade').waitFor()
      await capture(other,'desktop')
      await other.locator('#later').click()
      assert(await other.locator('#release').isHidden())
      assert.equal(await other.evaluate(()=>RallyApp.action()),'update')
      await page.emulateMedia({reducedMotion:'reduce'})
      for(const [width,height] of [[568,320],[320,568]]){
        await page.setViewportSize({width,height})
        await page.waitForFunction(()=>getComputedStyle(document.querySelector('#upgrade')).animationName==='none')
        const box=await page.locator('#release').boundingBox()
        assert(box.x>=0&&box.y>=0&&box.x+box.width<=width&&box.y+box.height<=height)
        await capture(page,'ready-'+width)
      }
      await Promise.all([page.waitForEvent('load'),page.locator('#upgrade').tap()])
    }else{
      await tap('Drive settings')
      await page.getByRole('button',{name:'Update and reload Rally & Chill'}).waitFor()
      await capture(page,'before')
      await Promise.all([page.waitForEvent('load'),tap('Update and reload Rally & Chill')])
    }
    await ready(page,b.version)
    await saved(page)
    assert.equal(await page.evaluate(()=>performance.getEntriesByType('navigation')[0].type),'reload')
    await other.waitForFunction(()=>window.changedController?.())
    await capture(page,'after')
    await capture(other,'other-tab')
    assert.equal(reloads,1)
    assert.equal(otherReloads,0)
    assert(await other.evaluate(()=>drive.pause))
    assert.equal(await other.title(),'Rally & Chill · '+a.version)
    await other.close()
    await page.close()
    await context.setOffline(true)
    site.close()
    const restart=await context.newPage()
    await restart.setViewportSize({width:1280,height:720})
    const response=await restart.goto(site.url)
    assert(response.fromServiceWorker())
    await ready(restart,b.version)
    await saved(restart)
    assert(await restart.locator('#release').isHidden())
    assert(await restart.evaluate(revision=>caches.has('rally-and-chill:'+location.href+'@'+revision),b.revision))
    await restart.keyboard.press('Escape')
    await restart.getByRole('button',{name:'Garage',exact:true}).click()
    await capture(restart,'offline-garage')
    await restart.getByRole('button',{name:'Back to drive',exact:true}).click()
    await saved(restart)
    assert.deepEqual(errors,[])
    console.log('Opt-in update',a.version,'to',b.version,'one reload, other tab intact, offline save restored')
  } finally {
    site.close()
    await browser?.close()
  }
}
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'rally-update-'))
run(tmp).then(()=>run(fs.mkdtempSync(path.join(tmp,'notice-')),true)).catch(e=>{console.error(e);process.exitCode=1})
  .finally(()=>fs.rmSync(tmp,{recursive:true,force:true}))
