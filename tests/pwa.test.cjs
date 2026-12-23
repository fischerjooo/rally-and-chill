'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = name => fs.readFileSync('dist/'+name, 'utf8');
const main = 'https://test.invalid/rally-rama/';
const beta = main+'beta/pr-7/';

// Run the actual worker. Only browser APIs, network availability and the
// transfer into Cache Storage are simulated. No remote resources required.
function worker(scope, version, storage, missing) {
  const handlers = {};
  const self = {
    registration:{scope}, clients:{claim(){}}, addEventListener:(type,fn)=>handlers[type]=fn
  };
  const caches = {
    async keys(){ return [...storage.keys()]; },
    async delete(key){ return storage.delete(key); },
    async open(key) {
      if (!storage.has(key)) storage.set(key,new Map());
      const files = storage.get(key);
      return {
        async addAll(requests) {
          const values = requests.map(request => {
            const url = new URL(request.url);
            assert.equal(request.cache,'reload');
            assert(url.href.startsWith(scope));
            const name = url.href.slice(scope.length) || 'index.html';
            if (!fs.existsSync('dist/'+name) || name===missing) throw Error('unavailable '+name);
            return [url.href, version+'/'+name];
          });
          for (const [url,value] of values) files.set(url,value);
        },
        async match(url){ return files.get(url); }
      };
    }
  };
  const src = source('sw.js').replace('BUILD_REVISION',version);
  vm.runInNewContext(src,{self,caches,URL,Request,fetch:()=>{throw Error('offline')}});
  function dispatch(type, data) {
    let result;
    const respond = promise=>{result=promise};
    handlers[type]({waitUntil:respond,respondWith:respond,...data});
    return result;
  }
  return {
    install:()=>dispatch('install'),
    activate:()=>dispatch('activate'),
    get:(path='',method='GET')=>dispatch('fetch',{request:new Request(new URL(path,scope),{method})})
  };
}

test('main and beta stage independently, keep previous sessions and ignore non-app URLs', async()=>{
  const keys = new Map([['another-project',new Map()]]);
  const stable = worker(main,'main1',keys);
  const preview = worker(beta,'pr1',keys);
  for (const version of [stable,preview]) {
    await version.install();
    await version.activate();
  }
  assert.equal(await stable.get('?install=1'),'main1/index.html');
  assert.equal(await preview.get('hud.js?v=1'),'pr1/hud.js');
  assert.equal(stable.get('beta/pr-7/hud.js'),undefined);
  assert.equal(stable.get('version.json'),undefined);
  assert.equal(stable.get('hud.js','POST'),undefined);
  assert.equal(stable.get('/another-app/'),undefined);
  const broken = worker(main,'failed',keys,'rally.webp');
  await assert.rejects(broken.install(),/unavailable rally.webp/);
  const next = worker(main,'main2',keys);
  await next.install();
  assert.equal(await stable.get('rally.webp'),'main1/rally.webp');
  await next.activate();
  assert.equal(await next.get('rally.webp'),'main2/rally.webp');
  assert.equal(await preview.get('rally.webp'),'pr1/rally.webp');
  assert(keys.has('another-project'));
  assert.equal(keys.size,3);
});

function installedApp({standalone=false,stored=true,secure=true}={}) {
  const calls = [];
  const sw = new EventTarget();
  const reg = {waiting:null,async update(){calls.push('check')}};
  sw.register = async (path,options)=>{
    calls.push([path,options.scope,options.updateViaCache]);
    return reg;
  };
  const window = Object.assign(new EventTarget(),{
    navigator:{serviceWorker:sw,userAgent:'Android',standalone},
    location:{protocol:'https:',reload:()=>calls.push('reload')},
    isSecureContext:secure,alert:text=>calls.push(text),
    confirm:()=>{calls.push('confirm');return false}
  });
  const document = new EventTarget();
  const Trip = {save:()=>calls.push('save'),stored};
  const app = vm.runInNewContext(source('pwa.js')+'\nRallyApp',{window,document,Trip,location:window.location});
  return {app,window,document,sw,reg,calls};
}

test('use the install prompt once and otherwise explain installation on Android', async()=>{
  const {app,window,calls} = installedApp();
  assert.equal(app.action(),'install');
  const prompt = Object.assign(new Event('beforeinstallprompt',{cancelable:true}),{
    prompt:()=>calls.push('prompt'),userChoice:Promise.resolve({outcome:'dismissed'})
  });
  window.dispatchEvent(prompt);
  assert(prompt.defaultPrevented);
  await app.apply();
  assert.equal(calls.at(-1),'prompt');
  await app.apply();
  assert.match(calls.at(-1),/Add to Home screen/);
  window.dispatchEvent(new Event('appinstalled'));
  assert.equal(app.action(),'');
  assert.equal(installedApp({secure:false}).app,null);
});

test('updates are opt-in, save before activation, and reload the requesting tab once', async()=>{
  for (const stored of [false,true]) {
    const {app,reg,sw,calls,document} = installedApp({standalone:true,stored});
    await Promise.resolve();
    assert.deepEqual(calls.shift(),['./sw.js','./','none']);
    assert.equal(app.action(),'');
    document.dispatchEvent(new Event('visibilitychange'));
    reg.waiting = {postMessage:msg=>calls.push(msg)};
    assert.equal(app.action(),'update');
    assert.deepEqual(calls,['check']);
    await app.apply();
    assert.deepEqual(calls,['check','save',stored?'activate':'confirm']);
    sw.dispatchEvent(new Event('controllerchange'));
    sw.dispatchEvent(new Event('controllerchange'));
    assert.equal(calls.filter(action=>action==='reload').length,stored?1:0);
  }
});
