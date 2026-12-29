'use strict';
const vm=require('node:vm');
const assert=require('node:assert/strict');

// Keep the paint and continuously shaded fender procedural. The fixed
// decals behind the arch and the service stand in front share one mask.
module.exports=function wheelArt(source){
  const w=360,h=236;
  class Surface{
    getContext(){return {
      createImageData:()=>({data:Buffer.alloc(w*h*4)}),
      putImageData:image=>{this.pixels=image.data}
    }}
  }
  const end=source.indexOf('  function brake(');
  assert(end>0);
  const {cel,trim,arch,stand}=vm.runInNewContext(source.slice(0,end)+
    'return {cel,trim,arch,stand}})(); WheelBay');
  const draw=fn=>cel({canvas:new Surface},fn,w,h,fn).pixels;
  const pixels=draw(trim),cover=draw(g=>arch(g,0)),front=draw(stand);
  for(let i=0;i<pixels.length;i+=4){
    if(cover[i+3])pixels.writeUInt32BE(0,i);
    if(front[i+3])pixels.writeUInt32BE(front.readUInt32BE(i),i)
  }
  // Five 48px bands use the existing 1800px sheet without a new request.
  const bands=Buffer.alloc(1800*48*4);
  for(let y=0;y<h;y++)pixels.copy(bands,(y%48*1800+Math.floor(y/48)*w)*4,y*w*4,(y+1)*w*4);
  // The 48px band sits directly above the last 14px glyph row.
  const code=source.replace(/    \/\/ Begin service lettering[\s\S]+?\/\/ End service lettering/,'')
    .replace('noise,text});','noise});')
    .replace('trim(g);arch(g,index);stand(g)','arch(g,index)')
    .replace(/  \/\/ Begin fixed wheel scenery[\s\S]+?\/\/ End fixed wheel scenery/,
      '')
    .replace('// Stamp fixed service scenery here in the packed build.',
      "if(key.startsWith('panel'))for(let i=0;i<5;i++)g.drawImage(art.engine,i*360,art.engine.height-62,360,48,0,i*48,360,48)");
  assert(code.includes('g.drawImage(art.engine')&&code.includes('body(g,index);arch(g,index)'));
  assert(!code.includes('trim(g)')&&!code.includes('function stand')&&!code.includes('const letters'));
  return {bands,code}
};
