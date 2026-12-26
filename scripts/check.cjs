'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const vm = require('node:vm');
const {build} = require('./build.cjs');

const files = root => fs.readdirSync(root,{recursive:true}).filter(f=>fs.statSync(path.join(root,f)).isFile());
const read = (file,root='dist') => fs.readFileSync(path.join(root,file),'utf8');
for (const dir of ['dist','scripts','e2e','tests']) {
  for (const f of files(dir).filter(f=>/\.c?js$/.test(f))) {
    execFileSync(process.execPath,['--check',path.join(dir,f)]);
  }
}
function checkShell(root) {
  const html = read('index.html',root);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size, ids.length, 'Duplicate DOM ID');
  for (const [,url] of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
    assert(!url.includes(':') && !url.startsWith('/') && !url.includes('..'), 'Non-local asset '+url);
    assert(!/\.mp3(?:[?#]|$)/i.test(url), 'Music must only be requested by the player');
    assert(fs.existsSync(path.join(root,url.split('?')[0])), 'Missing asset '+url);
  }
  const sources = [...html.matchAll(/<script src="([^"]+)"/g)].map(m=>read(m[1],root));
  if(root!=="dist") assert(sources.length<=7,"Keep startup within seven classic script requests");
  for(const image of ["valley","rally","horizons"]) assert(html.includes('<link rel="preload" href="'+image+'.webp" as="image">'),"Missing early request for "+image);
  new vm.Script(sources.join('\n')); // classic-script global binding collisions
  const manifest = JSON.parse(read('manifest.webmanifest',root));
  for (const key of ['scope','start_url']) assert.equal(manifest[key],'./');
  assert(!manifest.id,'Let the start URL identify each install independently');
  assert.equal(manifest.display,'standalone');
  assert.match(manifest.name,/^Rally & Chill(?: • Beta \d+)?$/);
  assert.match(html,/<title>Rally &amp; Chill · /);
  for (const size of [192,512]) assert(manifest.icons.some(i=>i.sizes===size+'x'+size && i.purpose==='any'));
  assert(manifest.icons.some(i=>i.purpose==='maskable' && i.sizes==='512x512'));
  for (const {src,sizes} of manifest.icons) {
    const data = fs.readFileSync(path.join(root,src));
    assert.equal(data.toString('hex',0,8),'89504e470d0a1a0a');
    assert.equal(data.readUInt32BE(16)+'x'+data.readUInt32BE(20),sizes);
  }
  const scope = 'https://example.test/rally-and-chill/beta/pr-5/';
  const {shell,songs,musicName} = vm.runInNewContext(read('sw.js',root)+'\n({shell,songs,musicName})',{
    URL,self:{registration:{scope},addEventListener(){}}
  });
  const inventory = files(root).map(f=>f.replaceAll(path.sep,'/'));
  const music = inventory.filter(f=>f.startsWith('music/')).sort();
  const playlist = [...read('radio.js',root).matchAll(/['"](music\/[^'"]+\.mp3)['"]/g)].map(m=>m[1]);
  assert.equal(playlist.length,26,'Expected 26 recordings');
  assert.deepEqual(music,playlist.sort(),'Missing or unlisted recording');
  const expected = ['./',...inventory.filter(f=>!['sw.js','version.json'].includes(f) && !music.includes(f))];
  assert.deepEqual([...shell].sort(),expected.map(f=>new URL(f,scope).href).sort(),'Offline shell mismatch');
  if (root !== 'dist') {
    assert.match(musicName,/@music-[a-f0-9]{20}$/);
    assert.deepEqual([...songs.keys()].sort(),music.map(f=>new URL(f,scope).href),'On-demand inventory mismatch');
    for (const song of music) {
      const size = fs.statSync(path.join(root,song)).size;
      assert(size>0 && size===songs.get(new URL(song,scope).href), 'Invalid audio asset '+song);
    }
  }
  return musicName;
}
checkShell('dist');
const tmp = fs.mkdtempSync(path.resolve('.check-'));
try {
  const destination = path.join(tmp,'app');
  const main = build(destination,{});
  const mainMusic = checkShell(destination);
  assert.equal(main.channel,'main');
  assert(!read('index.html',destination).includes('data-development'));
  assert.match(main.version,/^v\d+\.\d+\.\d+$/);
  assert(read('index.html',destination).includes(main.version));
  assert(read('touring.js',destination).includes('watchorama.roadbook.v1'));
  assert(read('sw.js',destination).includes(main.revision));
  fs.writeFileSync(path.join(destination,'stale.js'),'old');
  const beta = build(destination,{PR_NUMBER:'42',PR_HEAD_SHA:'a'.repeat(40)});
  assert.equal(checkShell(destination),mainMusic,'Unchanged tracks must keep their cache revision');
  assert.equal(beta.channel,'beta');
  assert.equal(beta.pr,42);
  assert.match(beta.version,/-beta\.42\./);
  assert(read('index.html',destination).includes(beta.version));
  assert(read('touring.js',destination).includes('rally-and-chill.beta.42.roadbook.v1'));
  assert(!read('touring.js',destination).includes('watchorama.roadbook.v1'));
  assert(read('manifest.webmanifest',destination).includes('Beta 42'));
  assert.throws(()=>build(destination,{PR_NUMBER:'../5'}),/PR_NUMBER/);
} finally {fs.rmSync(tmp,{force:true,recursive:true})}
console.log('Syntax, assets, PWA scope, offline shell, on-demand audio and isolated builds passed.');
