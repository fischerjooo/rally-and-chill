'use strict';
// Preserve the original single-file edition as a separate download.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const read = f=>fs.readFileSync('_site/'+f,'utf8');
let html = read('index.html').replace(/<link [^>]+>/g,'');
html = html.replace(/<script src="([^"]+)"><\/script>/g,(_,name)=>{
  const js = name==='pwa.js'?'const RallyApp=null;':read(name);
  return '<script>\n'+js+'\n</script>';
});
html = html.replace(/'([a-z]+\.webp)'/g,(_,file)=>"'data:image/webp;base64,"+
  fs.readFileSync('_site/'+file).toString('base64')+"'");
html = html.replace("'engine.png'","'data:image/png;base64,"+
  fs.readFileSync('_site/engine.png').toString('base64')+"'");
assert(html.includes('data:image/png;base64,')&&!html.includes('engine.png'));
assert(!/<(?:link |script src=)|\.webp/.test(html),'External dependency in standalone game');
assert.equal((html.match(/data:image\/webp/g)||[]).length,3);
new vm.Script([...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n'));
// Only the self-contained file includes the full album. Web and PWA
// releases still use on-demand transfers and the service worker cache.
const music=fs.readdirSync('_site/music').sort().map(file=>{
  assert.match(file,/^[a-z0-9-]+\.mp3$/);
  const bytes=fs.readFileSync('_site/music/'+file);
  return '<script type="application/octet-stream" id="music/'+file+'">'+bytes.toString('base64')+'</script>';
});
assert.equal(music.length,26);
html=html.replace('<body>','<body>\n'+music.join('\n'));
fs.mkdirSync('artifacts',{recursive:true});
fs.writeFileSync('artifacts/Rally-and-Chill.html',html);
console.log('Standalone game',Buffer.byteLength(html),'bytes');
