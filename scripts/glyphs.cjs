'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');

// Compile the 14px icon recipes to indexed bitmaps. Preserve
// ink, transparency, accents and erasers, including the fallback.
module.exports=function packGlyphs(source){
  const body=source.slice(source.indexOf('function glyph('),source.indexOf('function icon('));
  const names=['_',...Array.from(body.matchAll(/case '([^']+)'/g),m=>m[1])];
  function render(code){
    const commands={};
    let ops;
    function paint(color,x,y,w,h){
      assert([x,y,w,h].every(Number.isInteger));
      for(let v=y;v<y+h;v++)for(let u=x;u<x+w;u++)if(u>=0&&u<14&&v>=0&&v<14)ops[v*14+u]=color
    }
    const canvas=(w,h)=>{
      assert.equal(w,14);assert.equal(h,14);
      const ctx={
        fillRect(...rect){paint(this.fillStyle,...rect)},
        clearRect(...rect){paint(null,...rect)}
      };
      return {getContext:()=>ctx};
    };
    const glyph=vm.runInNewContext(code+'\nglyph',{canvas,iconCache:new Map(),floor:Math.floor,max:Math.max,mix:(a,b,f)=>a+(b-a)*f});
    for(const name of names){
      ops=commands[name]=Array(196).fill(null);
      glyph(name,'ink');
      assert(ops.some(Boolean))
    }
    return commands
  }
  const frames=render(body);
  const code=source.replace(body,()=>`const glyphNames=${JSON.stringify(names)};
function glyph(id,c){
  const key=id+c;
  if(iconCache.has(key))return iconCache.get(key);
  const a=canvas(14,14),g=a.getContext('2d');
  const x=Math.max(0,glyphNames.indexOf(id))*28,y=art.engine.height-14;
  g.drawImage(art.engine,x,y,14,14,0,0,14,14);
  g.globalCompositeOperation='source-in';
  g.fillStyle=c;g.fillRect(0,0,14,14);
  g.globalCompositeOperation='source-over';
  g.drawImage(art.engine,x+14,y,14,14,0,0,14,14);
  iconCache.set(key,a);return a
}
`);
  return {code,frames:names.map(name=>frames[name])}
};
