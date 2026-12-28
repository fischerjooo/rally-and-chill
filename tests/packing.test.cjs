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
