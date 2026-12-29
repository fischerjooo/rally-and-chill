'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {compact}=require('../scripts/build.cjs');

test('join delimited statements while keeping JavaScript line-sensitive boundaries',()=>{
  const sample="function run(){\n  let n=1;\n  n++\n  return\n  [n,\n  2]\n}\n";
  assert.equal(compact(sample),"function run(){let n=1;n++\nreturn\n[n,2]}\n");
  assert.equal(compact('x() // wait;\ny()\n// end\n}\n'),'x() // wait;\ny()}\n');
  assert.equal(compact('function f(){\nreturn /a/; // ok\n}\n'),'function f(){return /a/; // ok\n}\n');
});

test('keep multiline literals, notices and block comments intact',()=>{
  for(const s of ["const gl=`a;\n  b;`", "/* note;\n*/\nx()", "// @license MIT\nx()", "const s='a"+String.fromCharCode(92)+"\n  b'"])
    assert.equal(compact(s),s);
});

test('separator compaction preserves operators, literals and shader directives',()=>{
  assert.equal(compact("x = [ a , b ];"),"x=[a,b];");
  for(const line of ["x = 'a , b';","x = /a , b/;","x + +y","const VERTEX=`#define X ( 1 )`"])
    assert.equal(compact(line,'motor.js'),line)
});

test('production bitmap packing retains every character, row and speed digit',()=>{
  const {packFont}=require('../scripts/build.cjs');
  const source=require('node:fs').readFileSync('dist/type.js','utf8');
  const tables=code=>require('node:vm').runInNewContext(code.slice(code.indexOf('(() =>'),code.indexOf('// Keep the text'))+'return JSON.stringify([glyphs,dial])})()');
  assert.equal(tables(packFont(source)),tables(source))
});

test('packed service scenery preserves every panel pixel for all five paints',()=>{
  const read=file=>require('node:fs').readFileSync('dist/'+file+'.js','utf8');
  const source=read('wheelbay'),{code,bands}=require('../scripts/wheel-art.cjs')(source);
  const icons=require('../scripts/glyphs.cjs')(read('hud')).frames;
  const {png}=require('../scripts/engine-art.cjs')(read('bay'),icons,bands);
  const width=png.readUInt32BE(16),height=png.readUInt32BE(20);
  // engine-art emits an indexed image, transparent zero and unfiltered rows.
  const chunk=name=>{
    const i=png.indexOf(name);
    return png.subarray(i+4,i+4+png.readUInt32BE(i-4))
  };
  const rows=require('node:zlib').inflateSync(chunk('IDAT')),colors=chunk('PLTE');
  class Surface{
    getContext(){
      return {
        createImageData:(w,h)=>({data:Buffer.alloc(w*h*4)}),
        putImageData:image=>{this.pixels=image.data},
        drawImage:(_,x,y,w,h,dx,dy)=>{
          for(let j=0;j<h&&dy+j<236;j++)for(let i=0;i<w;i++){
            const index=rows[(width+1)*(y+j)+1+x+i];
            if(!index)continue;
            const to=((dy+j)*360+dx+i)*4;
            colors.copy(this.pixels,to,index*3,index*3+3);
            this.pixels[to+3]=255
          }
        }
      }
    }
  }
  const panel=js=>{
    const wheel=require('node:vm').runInNewContext(js+';WheelBay',{art:{engine:{height}}});
    return paint=>{
      let result;
      wheel.paint({canvas:new Surface,save(){},restore(){},drawImage:s=>{result??=s.pixels}},{paint,tyre:1});
      assert.equal(result.length,360*236*4);
      return result
    }
  };
  const direct=panel(source),packed=panel(code);
  for(let paint=0;paint<5;paint++)assert(packed(paint).equals(direct(paint)),'paint '+paint)
});

test('shader aliases leave external inputs and existing single-letter symbols untouched',()=>{
  const src='const VERTEX=`uniform float light;varying float depth;void main(){float Z=1.;float brightness=Z*light;depth=brightness;}`';
  assert.equal(compact(src,'motor.js'),src.replaceAll('brightness','Y'))
});
