'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const {gzipSync} = require('node:zlib');
const {game} = require('../tests/fixtures/game.cjs');

const budget = {appBytes:2*1024*1024, musicBytes:64*1024*1024, codeGzipBytes:200*1024, tenMinuteMs:6000, dayAwayMs:1500};
const totals = {appBytes:0, musicBytes:0, codeGzipBytes:0};
for (const name of fs.readdirSync('_site',{recursive:true})) {
  const file = name.replaceAll('\\','/');
  const full = '_site/'+file;
  const stat = fs.statSync(full);
  if (!stat.isFile() || file.startsWith('screenshots/')) continue;
  if (/^music\/[a-z0-9]+(?:-[a-z0-9]+)*\.mp3$/.test(file)) {
    totals.musicBytes += stat.size;
    continue;
  }
  const data = fs.readFileSync(full);
  totals.appBytes += data.length;
  if (/\.(js|css|html|webmanifest)$/.test(file)) totals.codeGzipBytes += gzipSync(data).length;
}
const driver = game({unlocked:true,data:{level:[3,0,0,0,0,0,0,12],earned:12000}});
const start = performance.now();
driver.play(600,60);
totals.tenMinuteMs = Math.ceil(performance.now()-start);
assert(driver.Trip.data.km > 12 && driver.Service.pending() === 5);
driver.Trip.save();
const offline = performance.now();
const next = driver.reload(24*3600);
totals.dayAwayMs = Math.ceil(performance.now()-offline);
assert(next.Trip.data.wallet > driver.Trip.data.wallet && next.Service.loss()===40);
const report = {version:require('../_site/version.json').version, budget, totals};
fs.mkdirSync('artifacts',{recursive:true});
fs.writeFileSync('artifacts/budget.json',JSON.stringify(report,null,2)+'\n');
console.log(report);
for (const [k,v] of Object.entries(budget)) assert(totals[k]<=v,k+' over budget');
