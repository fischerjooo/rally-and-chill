'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = name => fs.readFileSync('dist/'+name, 'utf8');
const main = 'https://test.invalid/rally-and-chill/';
const beta = main+'beta/pr-7/';
const song = 'music/velocity-drift.mp3';

// Run the actual worker. Only browser APIs, network availability and the
// transfer into Cache Storage are simulated. No remote resources required.
function worker(scope, version, storage, missing, audio={}) {
  const handlers = {};
  const self = {
    registration:{scope}, clients:{claim(){}}, addEventListener:(type,fn)=>handlers[type]=fn
  };
  const caches = {
    async keys(){ return [...storage.keys()]; },
    async delete(key){ return storage.delete(key); },
    async open(key) {
      if (audio.denied && key.includes('@music-')) throw Error('Storage disabled');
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
        async match(url){
          const item = files.get(url);
          return item?.clone?.() ?? item;
        },
        async put(url,value){
          if (audio.full) throw Error('Quota exceeded');
          files.set(url,value);
        }
      };
    }
  };
  const src = source('sw.js').replace('BUILD_REVISION',version)
    .replace('MUSIC_REVISION',audio.revision || 'mix1')
    .replace('/*MUSIC_FILES*/',JSON.stringify([song,4]));
  vm.runInNewContext(src,{self,caches,URL,Request,Response,fetch:request=>{
    if (!audio.reply) throw Error('offline');
    return audio.reply(request);
  }});
  function dispatch(type, data) {
    let result;
    const tasks = [];
    handlers[type]({waitUntil:p=>tasks.push(p),respondWith:p=>{result=p},...data});
    return tasks.length ? Promise.all([result,...tasks]).then(([response])=>response) : result;
  }
  return {
    install:()=>dispatch('install'),
    activate:()=>dispatch('activate'),
    get:(path='',method='GET',headers)=>dispatch('fetch',{request:new Request(new URL(path,scope),{method,headers})})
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

const clip = (body='loop',status=200,type='audio/mpeg') =>
  new Response(body,{status,headers:{'Content-Type':type,'Content-Length':String(body.length)}});

test('only requested songs are cached, scoped to the install and the current music revision',async()=>{
  const keys=new Map(), downloads=[];
  const audio={reply:req=>{ downloads.push(req.url); return clip() }};
  const stable=worker(main,'main1',keys,null,audio);
  await stable.install();
  await stable.activate();
  assert.deepEqual(downloads,[]);
  assert.equal(keys.size,1);
  assert.equal(stable.get('beta/pr-7/'+song),undefined);
  assert.equal(stable.get('music/unlisted.mp3'),undefined);
  assert.equal(stable.get(song+'?unrelated'),undefined);
  assert.equal(stable.get(song,'GET',{Range:'bytes=0-8'}),undefined);
  assert.equal(stable.get(song,'POST'),undefined);
  assert.equal(await (await stable.get(song)).text(),'loop');
  assert.equal(await (await stable.get(song)).text(),'loop');
  assert.deepEqual(downloads,[main+song]);
  const preview=worker(beta,'preview1',keys);
  await preview.install();
  await preview.activate();
  await assert.rejects(preview.get(song),/offline/);
  const next=worker(main,'main2',keys);
  await next.install();
  await next.activate();
  assert.equal(await (await next.get(song)).text(),'loop');
  const remix=worker(main,'main3',keys,null,{revision:'mix2'});
  await remix.install();
  await remix.activate();
  await assert.rejects(remix.get(song),/offline/);
  assert(!keys.has('rally-and-chill:'+main+'@music-mix1'));
  assert(keys.has('rally-and-chill:'+beta+'@music-mix1'));
});

test('failed or partial transfers never replace an offline track, cache failures still stream',async()=>{
  const keys=new Map(),audio={};
  const stable=worker(main,'main1',keys,null,audio);
  for (const [body,status,type] of [['nope',404],['part',206],['cut',200],['page',200,'text/html']]) {
    audio.reply=()=>clip(body,status,type);
    assert.equal(await (await stable.get(song)).text(),body);
  }
  for (const failure of ['denied','full']) {
    audio[failure]=true;
    audio.reply=()=>clip();
    assert.equal(await (await stable.get(song)).text(),'loop');
    audio[failure]=false;
  }
  audio.reply=null;
  await assert.rejects(stable.get(song),/offline/);
});

test('chunked audio is cached only after all expected bytes arrive',async()=>{
  const audio={}, headers={'Content-Type':'audio/mpeg'};
  const stable=worker(main,'main1',new Map(),null,audio);
  for (const body of ['cut','loop']) {
    audio.reply=()=>new Response(body,{headers});
    assert.equal(await (await stable.get(song)).text(),body);
  }
  audio.reply=null;
  assert.equal(await (await stable.get(song)).text(),'loop');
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
    if(stored)await app.apply();
    assert.deepEqual(calls,stored?['check','save','activate']:['check','save']);
    sw.controller=reg.waiting;
    sw.dispatchEvent(new Event('controllerchange'));
    sw.dispatchEvent(new Event('controllerchange'));
    assert.equal(calls.filter(action=>action==='reload').length,stored?1:0);
  }
});

test('a superseded waiting worker cannot reload on a later controller change',async()=>{
  const {app,reg,sw,calls}=installedApp({stored:true});
  await Promise.resolve();
  const worker=reg.waiting=Object.assign(new EventTarget(),{postMessage:v=>calls.push(v)});
  await app.apply();
  worker.state='redundant';
  worker.dispatchEvent(new Event('statechange'));
  sw.controller={};
  sw.dispatchEvent(new Event('controllerchange'));
  assert(!calls.includes('reload'));
  reg.waiting={postMessage:v=>calls.push(v)};
  await app.apply();
  assert.equal(calls.filter(v=>v==='activate').length,2);
  sw.controller={};
  sw.dispatchEvent(new Event('controllerchange'));
  assert(!calls.includes('reload'));
});
