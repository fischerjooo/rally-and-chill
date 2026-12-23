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
    assert(fs.existsSync(path.join(root,url.split('?')[0])), 'Missing asset '+url);
  }
  const sources = [...html.matchAll(/<script src="([^"]+)"/g)].map(m=>read(m[1],root));
  new vm.Script(sources.join('\n')); // classic-script global binding collisions
  const manifest = JSON.parse(read('manifest.webmanifest',root));
  for (const key of ['scope','start_url']) assert.equal(manifest[key],'./');
  assert(!manifest.id,'Let the start URL identify each install independently');
  assert.equal(manifest.display,'standalone');
  for (const size of [192,512]) assert(manifest.icons.some(i=>i.sizes===size+'x'+size && i.purpose==='any'));
  assert(manifest.icons.some(i=>i.purpose==='maskable' && i.sizes==='512x512'));
  for (const {src,sizes} of manifest.icons) {
    const data = fs.readFileSync(path.join(root,src));
    assert.equal(data.toString('hex',0,8),'89504e470d0a1a0a');
    assert.equal(data.readUInt32BE(16)+'x'+data.readUInt32BE(20),sizes);
  }
  const scope = 'https://example.test/rally-rama/beta/pr-5/';
  const inventory = vm.runInNewContext(read('sw.js',root)+'\nArray.from(shell)',{
    URL,self:{registration:{scope},addEventListener(){}}
  });
  const expected = ['./',...files(root).filter(f=>!['sw.js','version.json'].includes(f))];
  assert.deepEqual([...inventory].sort(),expected.map(f=>new URL(f,scope).href).sort(),'Offline shell mismatch');
}
checkShell('dist');
const tmp = fs.mkdtempSync(path.resolve('.check-'));
try {
  const destination = path.join(tmp,'app');
  const main = build(destination,{});
  checkShell(destination);
  assert.equal(main.channel,'main');
  assert(!read('index.html',destination).includes('data-development'));
  assert.match(main.version,/^v\d+\.\d+\.\d+$/);
  assert(read('index.html',destination).includes(main.version));
  assert(read('journey.js',destination).includes('watchorama.roadbook.v1'));
  assert(read('sw.js',destination).includes(main.revision));
  fs.writeFileSync(path.join(destination,'stale.js'),'old');
  const beta = build(destination,{PR_NUMBER:'42',PR_HEAD_SHA:'a'.repeat(40)});
  checkShell(destination);
  assert.equal(beta.channel,'beta');
  assert.equal(beta.pr,42);
  assert.match(beta.version,/-beta\.42\./);
  assert(read('index.html',destination).includes(beta.version));
  assert(read('journey.js',destination).includes('rally-rama.beta.42.roadbook.v1'));
  assert(!read('journey.js',destination).includes('watchorama.roadbook.v1'));
  assert(read('manifest.webmanifest',destination).includes('Beta 42'));
  assert.throws(()=>build(destination,{PR_NUMBER:'../5'}),/PR_NUMBER/);
} finally {fs.rmSync(tmp,{force:true,recursive:true})}
console.log('Syntax, asset integrity, PWA scope, offline inventory and isolated builds passed.');
