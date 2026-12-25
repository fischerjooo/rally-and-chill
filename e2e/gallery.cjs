'use strict'
const escape = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;')

module.exports = function gallery(build, views) {
  const groups = [...new Set(views.map(v => v.group))]
  const nav = groups.map((group, i) => `<a href="#set-${i}">${escape(group)}</a>`).join('')
  const sets = groups.map((group, i) => {
    const tiles = views.filter(v => v.group === group).map(v => {
      const title = escape(v.title), image = escape(v.name) + '.jpg'
      return `<a class="shot" href="${image}">
        <img src="${image}" loading="lazy" alt="${title}" width="${v.width}" height="${v.height}">
        <b>${title}</b><small>${v.width} × ${v.height}</small></a>`
    }).join('')
    return `<h2 id="set-${i}">${escape(group)}</h2><section>${tiles}</section>`
  }).join('')
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Rally &amp; Chill · Screenshots</title>
  <style>
  *{box-sizing:border-box}body{margin:0 auto;padding:24px 4% 64px;background:#100e18;color:#fff4ea;
    max-width:1512px;font:16px/1.5 ui-monospace,monospace}
  nav{display:flex;flex-wrap:wrap;gap:12px 24px}a{color:#8feec6;text-underline-offset:5px}
  a:hover,a:focus-visible{color:#ffd18b}nav a:first-child{margin-right:auto}
  header{margin-top:42px;border-block-start:5px solid #efaa8a;padding:20px;
    background:linear-gradient(125deg,#38223d,#191826)}
  h1{font-size:clamp(28px,5vw,64px);letter-spacing:-.06em;line-height:1.2;margin:5px 0}
  h2{color:#f8d3ad;margin:38px 0 12px;font-size:21px}p,small{color:#c3b9d1}p{margin:0}
  em{color:#7eeae6;font-style:normal}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(345px,100%),1fr));gap:16px}
  .shot{display:grid;grid-template-columns:1fr auto;align-items:center;text-decoration:none;
    color:inherit;background:#211e30;gap:10px;padding:8px 8px 12px;border:1px solid #39334b}
  .shot:hover,.shot:focus-visible{border-color:currentColor}b{padding-left:4px}small{padding-right:4px}
  img{width:100%;height:clamp(220px,24vw,334px);object-fit:contain;grid-column:1/-1;background:#0d0a11}
  </style></head><body>
  <nav><a href="../">← Play Rally &amp; Chill</a>${nav}</nav>
  <header><em>${escape(build.version)} · ${escape(build.revision.slice(0, 8))}</em>
  <h1>Rally &amp; Chill</h1><p>${views.length} Chromium screenshots from simulated drives. Select a frame for full size.</p></header>
  ${sets}</body></html>\n`
}
