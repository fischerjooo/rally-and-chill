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
assert(!/<(?:link |script src=)|\.webp/.test(html),'External dependency in standalone game');
assert.equal((html.match(/data:image\/webp/g)||[]).length,3);
new vm.Script([...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n'));
fs.mkdirSync('artifacts',{recursive:true});
fs.writeFileSync('artifacts/Rally-Rama.html',html);
console.log('Standalone game',Buffer.byteLength(html),'bytes');
