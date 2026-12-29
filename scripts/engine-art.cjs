'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const {crc32,deflateSync}=require('node:zlib');

function word(n){
  const b=Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b
}
function chunk(type,data){
  const body=Buffer.concat([Buffer.from(type),data]);
  return Buffer.concat([word(data.length),body,word(crc32(body))])
}

// One indexed PNG, with palette index zero reserved for transparency.
// Keep the original drawing functions in dist for direct local play.
module.exports=function engineArt(source,icons=[],bands){
  const start=source.indexOf('// Begin engine painters');
  const end=source.indexOf('// End engine painters');
  assert(start>0&&end>start);
  const {sprites,pixels}=vm.runInNewContext(source.slice(0,end)+'return {sprites,pixels}})(); Bay');
  // Five 360px liveries side by side share scanlines within the deflate window.
  const width=1800,rects={};
  let x=0,y=0,height=0;
  const rows=[...sprites].sort((a,b)=>b[1].h-a[1].h);
  for(const [name,{w,h,a,b}] of rows){
    assert(w<=width);
    if(x+w>width){x=0;y=height}
    rects[name]=[x,y,w,h,a,b];
    height=Math.max(height,y+h);
    x+=w
  }
  // Each scanline starts with PNG filter 0.
  const wheelY=height;
  if(bands)height+=48;
  const iconY=height;
  if(icons.length)height+=14;
  const data=Buffer.alloc((width+1)*height),palette=new Map([[0,0]]);
  function stamp(rgba,u,v,w,h){
    assert.equal(rgba.length,w*h*4);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const color=rgba.readUInt32BE((j*w+i)*4);
      if(!palette.has(color))palette.set(color,palette.size);
      data[(v+j)*(width+1)+1+u+i]=palette.get(color)
    }
  }
  for(const [name,sprite] of rows){
    const [u,v,w,h]=rects[name],rgba=Buffer.alloc(w*h*4);
    pixels(sprite,{data:rgba});
    stamp(rgba,u,v,w,h)
  }
  if(bands)stamp(bands,0,wheelY,width,48);
  // Pair a tintable mask with fixed accent pixels on the last strip.
  assert(icons.length*28<=width);
  icons.forEach((pixels,index)=>pixels.forEach((ink,i)=>{
    if(!ink)return;
    const mask=ink==='ink';
    const rgb=mask?'ffffff':ink.slice(1).replace(/^(.)(.)(.)$/,'$1$1$2$2$3$3');
    assert(/^[0-9a-f]{6}$/i.test(rgb));
    const color=parseInt(rgb+'ff',16);
    if(!palette.has(color))palette.set(color,palette.size);
    const offset=(iconY+Math.floor(i/14))*(width+1)+1+index*28+i%14;
    data[offset+(mask?0:14)]=palette.get(color)
  }));
  assert(palette.size<=256);
  const colors=[...palette.keys()].map(word);
  const png=Buffer.concat([
    Buffer.from('89504e470d0a1a0a','hex'),
    chunk('IHDR',Buffer.concat([word(width),word(height),Buffer.from([8,3,0,0,0])])),
    chunk('PLTE',Buffer.concat(colors.map(c=>c.subarray(0,3)))),
    chunk('tRNS',Buffer.from(colors.map(c=>c[3]))),
    chunk('IDAT',deflateSync(data,{level:9})),chunk('IEND',Buffer.alloc(0))
  ]);
  const code=source.slice(0,start)+'const rects='+JSON.stringify(rects)+';\n'+
    'function layer(g,name,x,y){const [u,v,w,h,a,b]=rects[name];g.drawImage(art.engine,u,v,w,h,x-a,y-b,w,h)}\n'+source.slice(end);
  return {png,code,rects}
};
