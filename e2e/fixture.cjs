'use strict'
const fs = require('node:fs')
const path = require('node:path')
const { createServer } = require('node:http')
const assert = require('node:assert/strict')
const gallery = require('./gallery.cjs')
const mime = {
  '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css',
  '.json':'application/json', '.webmanifest':'application/manifest+json', '.mp3':'audio/mpeg',
  '.webp':'image/webp', '.png':'image/png', '.jpg':'image/jpeg', '.svg':'image/svg+xml'
}

// Serve the built files under exactly the nested paths used on Pages. An
// accidental /sw.js, /icons/... or /asset reference must fail in this test.
async function fixture(dir = '_site') {
  const root = fs.realpathSync(dir)
  const build = JSON.parse(fs.readFileSync(path.join(root, 'version.json'), 'utf8'))
  assert.match(build.version, /^v?[0-9][\w.+-]*$/)
  if (build.channel === 'beta') assert.match(String(build.pr), /^[1-9]\d*$/)
  const prefix = '/rally-and-chill/' + (build.channel === 'beta' ? 'beta/pr-' + build.pr + '/' : '')
  const server = createServer((req, res) => {
    const name = new URL(req.url, 'http://localhost').pathname
    const rel = name.slice(prefix.length) + (name.endsWith('/') ? 'index.html' : '')
    const file = path.resolve(root, rel)
    if (!name.startsWith(prefix) || !file.startsWith(root + path.sep) ||
        !fs.statSync(file, {throwIfNoEntry:false})?.isFile() ||
        !fs.realpathSync(file).startsWith(root + path.sep)) {
      res.writeHead(404).end()
      return
    }
    res.setHeader('Content-Type', mime[path.extname(file)] || 'application/octet-stream')
    res.setHeader('Content-Length', fs.statSync(file).size)
    res.setHeader('Cache-Control', 'no-store')
    fs.createReadStream(file).pipe(res)
  })
  await new Promise((ok, fail) => server.once('error', fail).listen(0, '127.0.0.1', ok))
  const url = 'http://127.0.0.1:' + server.address().port + prefix
  return {root, build, url, close: () => server.close()}
}

async function smoke(dir) {
  const {build, url, close} = await fixture(dir)
  try {
    assert.equal((await fetch(new URL('/sw.js', url))).status, 404)
    const home = await (await fetch(url)).text()
    assert.match(home, /<canvas id="view"/)
    const manifest = await (await fetch(url + 'manifest.webmanifest')).json()
    assert.equal(new URL(manifest.start_url, url).href, url)
    assert.equal(new URL(manifest.scope, url).href, url)
    for (const asset of ['sw.js', ...manifest.icons.map(icon => icon.src),
      ...Array.from(home.matchAll(/<script src="([^"]+)"/g), match => match[1])]) {
      const file = new URL(asset, url)
      assert(file.href.startsWith(url), 'Unscoped ' + asset)
      const res = await fetch(file)
      assert.equal(res.status, 200, asset)
      assert((await res.arrayBuffer()).byteLength > 0, asset)
    }
    const html = gallery(build, [{name:'preview', title:'Smoke test', group:'Garage', width:320, height:568}])
    assert(html.includes('preview.jpg') && html.includes(build.version))
    console.log('Pages fixture, gallery and scoped assets passed for', build.version)
  } finally { close() }
}
if (require.main === module) smoke(process.argv[2]).catch(e => { console.error(e); process.exitCode = 1 })
module.exports = fixture
