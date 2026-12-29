'use strict';
const fs = require('node:fs');
const {createHash} = require('node:crypto');
const {execFileSync} = require('node:child_process');
const assert = require('node:assert/strict');
const path = require('node:path');
const git = (...args) => execFileSync('git', args, {encoding:'utf8'}).trim();

function metadata(env) {
  const {major,minor} = require('../version.json');
  for (const n of [major,minor]) assert(Number.isSafeInteger(n) && n >= 0);
  const number = env.PR_NUMBER || '';
  if (number && !/^[1-9]\d{0,8}$/.test(number)) throw Error('Invalid PR_NUMBER');
  const pr = number ? Number(number) : null;
  let revision = 'local', patch = 0;
  if (fs.existsSync('.git') || env.GITHUB_ACTIONS === 'true') {
    assert.equal(git('rev-parse','--is-shallow-repository'), 'false', 'Fetch the entire git history');
    revision = git('rev-parse','HEAD');
    const base = git('log','--first-parent','-1','--format=%H','--','version.json');
    if (base) patch = Number(git('rev-list','--first-parent','--count',base+'..HEAD'));
  }
  const head = env.PR_HEAD_SHA || revision;
  if (head !== 'local') assert.match(head,/^[0-9a-f]{40}$/);
  if (env.GITHUB_ACTIONS === 'true') {
    assert.equal(revision, env.GITHUB_SHA, 'Build must match the checkout');
    if (pr) assert(env.PR_HEAD_SHA, 'Missing PR head');
  }
  const release = [major,minor,patch].join('.');
  const version = 'v'+release+(pr ? '-beta.'+pr+'.'+revision.slice(0,7) : '');
  return {version, revision, head, channel:pr?'beta':'main', pr};
}

function compact(source,file){
  if (/\\\r?\n|@license|copyright/i.test(source)) return source;
  if (source.includes('`') && (file!=='motor.js' ||
      source.replace(/const (VERTEX|FRAGMENT)=`[^`$]*`/g,'').includes('`'))) return source;
  const clean=source.replace(/^ *\/\/ .*$/gm,'').replace(/^ +/gm,'').replace(/\n+/g,'\n');
  // Preserve the worker inventory and GLSL directives. Keep JavaScript
  // comments and boundaries where automatic semicolon insertion might split statements.
  if(file==='sw.js')return clean;
  if(clean.includes('`')){
    // Use spare uppercase letters only for local GLSL bindings. Reserve all
    // existing symbols and verify exact reversibility before whitespace removal.
    return clean.replace(/`[^`]*`/g,shader=>{
      if(/#|\/[*/]/.test(shader))return shader;
      const tokens=/\b\w+\b/g,used=new Set(shader.match(tokens));
      const spare=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].filter(c=>!used.has(c));
      const aliases=new Map(),originals=new Map();
      for(const [,name] of shader.matchAll(/\b(?:float|vec[234])\s+(\w{3,})\s*=/g)){
        if(!spare.length||aliases.has(name)||shader.includes('.'+name))continue;
        const key=spare.pop();
        aliases.set(name,key);
        originals.set(key,name)
      }
      const packed=shader.replace(tokens,key=>aliases.get(key)||key);
      assert.equal(packed.replace(tokens,key=>originals.get(key)||key),shader);
      return packed.replace(/\s*([;,(){}=])\s*/g,'$1')
    })
  }
  return clean.split('\n').map((line,i,lines)=>{
    // Only trim around separators on literal-free lines. Keep operators,
    // ASI boundaries, regexps, comments and player-facing spacing intact.
    if(!/['"/]/.test(line))line=line.replace(/ (=>|=) /g,'$1').replace(/ *([,;(){}\[\]:?]) */g,'$1');
    const next=lines[i+1];
    const join=next && !line.includes('//')&&!line.includes('/*') &&
      (/[;,{(]$/.test(line)||/^[})\]]/.test(next));
    return join||next===undefined?line:line+'\n';
  }).join('');
}

// Emit a character followed by its 5-bit rows. Keep the editable bitmap
// tables in type.js and check every encoded row before shipping.
function packFont(source){
  const rows=[];
  const result=source.replace(/const (glyphs|dial) = \{([^}]+)\};/g,(_,name,table)=>{
    const glyphs=table.trim().replace(/(\[[\d,]*\]),\s*/g,'$1\n').split('\n');
    const encoded=glyphs.map(line=>{
      const [,key,bits]=line.match(/^(.+?):\s*(\[.*\])$/);
      const marks=JSON.parse(bits);
      const packed=marks.map(n=>n.toString(32)).join('');
      assert.deepEqual([...packed].map(c=>parseInt(c,32)),marks);
      return (key.length===1?key:key[1])+packed
    });
    rows.push(name);
    return 'const '+name+'=font('+JSON.stringify(encoded.join('~'))+');'
  });
  assert.deepEqual(rows,['glyphs','dial']);
  return result.replace('const glyphs=',"const font=s=>Object.fromEntries(s.split('~').map(([key,...bits])=>[key,bits.map(c=>parseInt(c,32))]));const glyphs=")
}

function build(out = '_site', env = process.env) {
  const m = metadata(env);
  const {pr,revision,version} = m;
  fs.rmSync(out, {force:true,recursive:true});
  fs.cpSync('dist',out,{recursive:true});
  function change(file, before, after) {
    const name = path.join(out,file);
    const original = fs.readFileSync(name,'utf8');
    assert(original.includes(before), 'Missing build marker in '+file);
    fs.writeFileSync(name,original.replaceAll(before,after));
  }
  const raw = fs.readFileSync('dist/hud.js','utf8').match(/const RELEASE='([\d.]+)'/)[1];
  const short = version.slice(1).split('-')[0] + (pr?' b'+pr:'');
  change('index.html',' data-development','');
  change('hud.js',"const RELEASE='"+raw+"'","const RELEASE='"+short+"'");
  change('index.html','Rally &amp; Chill · v'+raw,'Rally &amp; Chill · '+version);
  change('sw.js','BUILD_REVISION',revision);
  const album = createHash('sha256');
  const songs = fs.readdirSync(path.join(out,'music')).sort().map(file=>{
    assert.match(file, /^[a-z0-9]+(?:-[a-z0-9]+)*\.mp3$/);
    const name = 'music/'+file, data = fs.readFileSync(path.join(out,name));
    album.update(name).update(data);
    return [name,data.length];
  });
  change('sw.js','MUSIC_REVISION',album.digest('hex').slice(0,20));
  change('sw.js','/*MUSIC_FILES*/',songs.map(pair=>JSON.stringify(pair)).join(','));
  if (pr) {
    change('journey.js','watchorama.roadbook.v1','rally-and-chill.beta.'+pr+'.roadbook.v1');
    change('index.html','<head>', '<head>\n<meta name="robots" content="noindex">');
    const file = path.join(out,'manifest.webmanifest');
    const manifest = JSON.parse(fs.readFileSync(file));
    manifest.name = 'Rally & Chill • Beta '+pr;
    manifest.short_name = 'Rally & Chill β'+pr;
    fs.writeFileSync(file, JSON.stringify(manifest)+'\n');
  }
  const bay=path.join(out,'bay.js');
  const hud=path.join(out,'hud.js');
  const icons=require('./glyphs.cjs')(fs.readFileSync(hud,'utf8'));
  fs.writeFileSync(hud,icons.code);
  const wheel=path.join(out,'wheelbay.js');
  const scenery=require('./wheel-art.cjs')(fs.readFileSync(wheel,'utf8'));
  fs.writeFileSync(wheel,scenery.code);
  const engine=require('./engine-art.cjs')(fs.readFileSync(bay,'utf8'),icons.frames,scenery.bands);
  fs.writeFileSync(bay,engine.code);
  fs.writeFileSync(path.join(out,'engine.png'),engine.png);
  change('drive.js',"pano:'horizons.webp'","pano:'horizons.webp',engine:'engine.png'");
  change('sw.js',"'horizons.webp'","'horizons.webp', 'engine.png'");
  const worker=path.join(out,'sw.js');
  fs.writeFileSync(worker,compact(fs.readFileSync(worker,'utf8'),'sw.js'));
  // Compress adjacent scripts together. Keep the PWA entry separate so
  // offline.cjs can substitute its standalone implementation.
  function bundle(name,...rows){
    // Rows mirror the worker inventory. Keep classic script execution order.
    const files=rows.flat();
    const tags=files.map(f=>'<script src="'+f+'"></script>').join('\n');
    const code="'use strict';\n"+files.map(f=>{
      const source=fs.readFileSync(path.join(out,f),'utf8');
      return f==='type.js'?packFont(source):f==='motor.js'?compact(source,f):source
    }).join('\n;\n');
    change('index.html',tags,'<script src="'+name+'"></script>');
    change('sw.js',rows.map(row=>row.map(f=>"'"+f+"'").join(', ')).join(',\n'),"'"+name+"'");
    minify(name,code);
    for(const f of files)fs.unlinkSync(path.join(out,f))
  }
  function minify(name,code){
    // Fold syntax, simplify local variables and discard unused locals. Keep global names, save keys, asset
    // strings, evaluation order and side effects across classic scripts.
    const uglify=require('uglify-js');
    const off=Object.fromEntries(Object.entries(uglify.default_options().compress)
      .filter(([,enabled])=>enabled===true).map(([key])=>[key,false]));
    const result=uglify.minify(code,{
      module:false,rename:false,mangle:{toplevel:false},
      compress:{...off,passes:3,varify:name==='touring.js'||name==='interface.js',reduce_funcs:true,hoist_props:true,assignments:true,arrows:true,merge_vars:true,evaluate:true,dead_code:true,comparisons:true,strings:true,loops:true,switches:true,side_effects:true,properties:true,reduce_vars:true,collapse_vars:true,unused:true,booleans:true,join_vars:true,sequences:true,if_return:true,conditionals:true},
      output:{quote_style:1,comments:'some'}
    });
    if(result.error)throw result.error;
    fs.writeFileSync(path.join(out,name),result.code);
  }
  minify('pwa.js',fs.readFileSync(path.join(out,'pwa.js'),'utf8'));
  bundle('touring.js',
    ['radio.js','type.js','motor.js','soft.js','inside.js','celica.js'],
    ['botany.js','route.js','terrain.js','skyline.js','cockpit.js','drive.js'],
    ['season.js','career.js','journey.js','service.js','bay.js','wheelbay.js','pit.js']);
  bundle('interface.js',['special.js','rally.js','rally-ui.js','league.js','book.js','gamepad.js','guide.js','hud.js']);
  // Minify only after both bundles have replaced the worker's source list.
  minify('sw.js',fs.readFileSync(path.join(out,'sw.js'),'utf8'));
  fs.writeFileSync(path.join(out,'version.json'), JSON.stringify(m,null,2)+'\n');
  return m;
}
if (require.main === module) console.log(build());
module.exports = {build,metadata,compact,packFont};
