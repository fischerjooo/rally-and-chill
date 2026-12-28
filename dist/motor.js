'use strict';
// A single perspective camera and a depth buffer for the whole course.
// Mesh layout: world xyz, atlas uv in texels, vertex RGBA, material number.
const VERTEX=`
precision highp float;
attribute vec3 aPos;
attribute vec2 aUV;
attribute vec4 aColor;
attribute float aMode;
uniform vec4 u0,u1,u2,u3,u4,u5;
varying vec4 tint;
varying vec2 uv;
varying vec3 worldPos;
varying float kind;
varying float dist;
void main(){
  vec3 p=aPos;
  vec3 r=u0.xyz, up=u1.xyz, forward=u2.xyz;
  kind=mod(aMode,16.);
  float joint=floor(aMode/16.);
  float m=u3.w;
  float sun=1.-u4.x;
  vec4 col=aColor;
  if (joint>1.5){
    float side=mod(joint,2.)<.5?1.:-1.;
    float axle=joint>3.5?1.27:-1.27;
    float spin=-m/.33;
    float c=cos(spin),s=sin(spin);
    p.yz=mat2(c,s,-s,c)*p.yz;
    float steer=axle<0.?u4.w:0.;
    p.xz=mat2(cos(steer),sin(steer),-sin(steer),cos(steer))*p.xz;
    p+=vec3(.748*side,.33,axle);
    col.rgb*=.79+.21*smoothstep(.15,.43,p.y);
  } else if (joint>.5) {
    float roll=u5.z;
    p.xy=mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*(p.xy-vec2(0.,.5))+vec2(0.,.5+u5.w);
  }
  if(joint>.5){
    float sweep=.5+.5*cos((m-1.6+p.z)*.349066);
    float shadow=smoothstep(.4,.96,sin(.71*m-p.x*.75-p.z*.7));
    vec3 grade=mix(vec3(1.),vec3(.65,.62,.86),u4.x);
    vec3 ambient=mix(vec3(.085,.132,.24),vec3(.23,.095,.35),u4.y);
    if(kind!=4. && kind!=8.){
      col.rgb*=grade*(1.-shadow*(.09+.19*u4.z)*sun);
      col.rgb+=ambient*u4.x*(.12+sweep*sweep*.58)*smoothstep(.15,1.15,p.y);
      if(kind==7.)col.rgb*=1.+u4.x*vec3(.36,.29,.08);
    }
    p.x+=.034*sin(.039*m);
  }
  vec3 rel=p-vec3(0.,u3.z,0.);
  float z=dot(forward,rel)+u2.w;
  float x=dot(r,rel);
  float y=dot(up,rel);
  if(kind==4.){
    x+=aUV.x;
    y+=aUV.y;
    z-=.045;
  }
  vec2 proj=vec2(x*u3.x,y*u3.y)+vec2(u0.w,u1.w)*z;
  // Only a small fraction of a virtual pixel is snapped. All vertices
  // sharing an edge receive the same adjustment. No affine UV distortion.
  if(u5.y>.0 && z>.1 && kind<10.5 && abs(kind-4.)>.5){
    vec2 grid=vec2(216.*u3.y/u3.x,216.);
    vec2 p2=proj*grid/z;
    proj+=(floor(p2+.5)-p2)*z/grid*(.105*u5.y);
  }
  // 0.075 m near plane, 290 m far plane.
  gl_Position=vec4(proj,1.0005174*z-.1500388,z);
  if(kind>13.5)gl_Position.z=z;
  tint=col;uv=aUV;worldPos=p;dist=z;
}`;
const FRAGMENT=`
precision highp float;
uniform sampler2D uAtlas,uSky;
uniform vec4 u3,u4,u5;
varying vec4 tint;
varying vec2 uv;
varying vec3 worldPos;
varying float kind;
varying float dist;
void main(){
  vec4 col=tint;
  vec3 p=worldPos;
  float night=u4.x, tunnel=u4.y;
  float z=dist;
  float m=u3.w;
  // Textured skybox at infinity. Facades, rooflines, antennae and
  // ridges nearer the camera have their own projected depth.
  if(kind>13.5){
    vec4 sky=texture2D(uSky,uv/2048.);
    float a=col.a*sky.a;
    gl_FragColor=vec4(col.rgb*sky.rgb*a,a);return;
  }
  if(kind>10.5){
    if(kind<11.5)col.rgb+=texture2D(uAtlas,uv/2048.).rgb;
    float noise=fract(dot(mod(floor(gl_FragCoord.xy),4.),vec2(.75488,.56984)));
    col.rgb=floor(col.rgb*88.+noise)/88.;
    gl_FragColor=vec4(col.rgb*col.a,col.a);return;
  }
  // Premultiplied horizon mist blends into the sky behind the canvas.
  // A separate coverage threshold crossfades solid species during a tour.
  float mist=1.;
  if(kind<3.5 || (kind>4.5 && kind<5.5) || kind>9.5){
    mist=1.-smoothstep(74.,131.,abs(p.z));
    if(col.a<0.){
      mist*=1.+col.a*smoothstep(8.,23.,abs(p.x));
    }else if(col.a<.999 && col.a<=fract(dot(floor(gl_FragCoord.xy),vec2(.75487767,.56984029))))discard;
    col.a=1.;
    if(kind>2.5&&kind<3.5&&uv.x<=fract(dot(floor(gl_FragCoord.xy),vec2(.75487767,.56984029))))discard;
  }
  if(kind>.5 && kind<1.5){
    col*=texture2D(uAtlas,uv/2048.);
  }else if(kind>1.5 && kind<2.5){
    vec3 asphalt=texture2D(uAtlas,(vec2(1538.,2.)+(1.-abs(fract(uv*.5)*2.-1.))*508.)/2048.).rgb;
    float lit=sin(.349066*(m-p.z-1.6))*.5+.5;
    // Distort only the reflection with the aggregate, never road geometry or signs.
    float strip=1.-abs(fract(uv.x*4.+(asphalt.r-.28)*.47)-.5)*2.;
    float sheen=strip*strip*asphalt.r*1.55*smoothstep(.6,8.,z)/(1.+z*.024);
    col.rgb*=asphalt*(.52+.29*smoothstep(.4,14.,z));
    float boughs=.57+.29*sin((p.z-m)*.745+.57*p.x)+.21*sin((p.z-m)*1.74+.8*p.x);
    col.rgb*=1.-.19*u4.z*smoothstep(.22,.84,boughs);
    col.rgb*=mix(vec3(1.),vec3(.51,.52,.76),night);
    col.rgb+=mix(vec3(.42,.26,.14),vec3(.08,.55,.95),night)*sheen;
    col.rgb+=vec3(.54,.15,.36)*night*lit*lit*(.09+sheen*2.2);
    col.rgb+=vec3(.14,.12,.39)*tunnel*smoothstep(6.,53.,z);
    // Soft contact patch plus a longer shadow cast away from the setting sun.
    vec2 d=max(abs(p.xz-vec2(.02,-.04))-vec2(.77,1.87),vec2(0.));
    col.rgb*=.19+.81*smoothstep(.02,.65,length(d));
    col.rgb*=.7+.3*smoothstep(.0,1.28,length(d));
    if(p.z< -1.6)col.rgb+=smoothstep(1.6,3.6,-p.z)*vec3(.51,.36,.16)*(.44+night*.82)*exp(-abs(abs(p.x)-.56)*1.35+(p.z+2.05)*.24);
  }else if(kind>2.5 && kind<3.5){
    // River and sea, evaluated on the water mesh in track coordinates.
    vec2 wave=vec2(p.x*.27,(p.z-m)*.047);
    float v=sin(wave.x*5.+sin(13.*wave.y+u5.x*.61)+u5.x*.5);
    float fleck=texture2D(uAtlas,(vec2(1538.,2.)+fract(wave+v*.013)*508.)/2048.).r;
    col.rgb+=vec3(.095,.11,.11)*(fleck*4.-1.)+vec3(.13,.11,.12)*smoothstep(.97,1.,v);
    if(tint.a<0. && p.z>2. && abs(uv.y)<1.71+.135*z){
      float crest=sin(p.z*7.3-p.x*3.58+1.7*sin(p.x*3.3+p.z*1.2))*.65+.35*sin(p.z*14.1+p.x*4.8);
      float path=1.-smoothstep(.1,1.2+.135*z,abs(uv.y+crest*.51));
      col.rgb+=vec3(1.,.49,.21)*(-tint.a)*path*path*smoothstep(2.,10.,p.z)*(.18+.81*smoothstep(.2,.95,crest));
    }
    col.rgb*=mix(vec3(1.),vec3(.53,.56,.83),night);
  }else if(kind>3.5 && kind<4.5){
    float q=length(uv)/max(.001,tint.a);
    if(q>1.) discard;
    col.a=pow(1.-q,2.35)*.89;
  }else if(kind>4.5 && kind<5.5){
    vec3 noise=texture2D(uAtlas,(vec2(1538.,2.)+(1.-abs(fract(uv*.5)*2.-1.))*508.)/2048.).rgb;
    col.rgb*=.32+2.61*noise.r;
    col.rgb*=mix(vec3(1.),vec3(.53,.56,.79),night);
  }else if(kind>5.5 && kind<6.5){
    col.rgb+=vec3(.12,.06,.12)*pow(.5+.5*sin(p.z*1.6+p.y*1.6-m*.93),6.);
  }
  if(kind>8.5&&kind<9.5){
    col.a*=1.-smoothstep(.0,.91,dot(uv,uv));
  }else if(kind>9.5||(kind>4.5&&kind<5.5)){
    vec2 pattern=kind>9.5?uv*1.53:uv*.78;
    vec2 leaf=1.-abs(fract(pattern*.5)*2.-1.);
    float grain=texture2D(uAtlas,(vec2(36.,1460.)+leaf*248.)/2048.).r;
    col.rgb*=clamp(.19+grain*1.54,.48,1.56);
  }
  float fog=(1.-exp(-.016*max(0.,z-8.)))*.80;
  vec3 haze=mix(vec3(.77,.39,.34),vec3(.18,.23,.55),night);
  haze=mix(haze,vec3(.43,.26,.68),tunnel);
  if(kind<3.5||kind>4.5)col.rgb=mix(col.rgb,haze,fog);
  // Dither the last few levels of shadow like a fifteen-bit framebuffer.
  float pattern=fract(dot(mod(floor(gl_FragCoord.xy),4.),vec2(.75488,.56984)));
  col.rgb=floor(col.rgb*70.+pattern)/70.;
  gl_FragColor=col*mist;
}`;
const tones=new Map();
function tone(col){
  if(Array.isArray(col))return col;
  if(tones.has(col))return tones.get(col);
  let num=parseInt(col.substring(1,7),16);
  const a=[(num>>16)/255,(num>>8&255)/255,(num&255)/255,col.length===9?parseInt(col.slice(-2),16)/255:1];
  tones.set(col,a);return a
}
const UNIT=[1,1,1,1];
class Mesh{
  constructor(capacity=1200){
    this.vertices=new Float32Array(capacity*10);this.length=0;this.joint=0;this.mode=0;this.cover=1;
  }
  clear(){this.length=0;this.joint=0;this.mode=0;this.cover=1;return this}
  reserve(n){
    if(n+this.length<=this.vertices.length)return;
    const dest=new Float32Array(Math.max(this.vertices.length*2,this.length+n));
    dest.set(this.vertices);this.vertices=dest
  }
  add(B){
    this.reserve(B.length);this.vertices.set(B.vertices.subarray(0,B.length),this.length);this.length+=B.length
  }
  vertex(p,uv,c,s,mode){
    let u=this.vertices,j=this.length;
    u[j++]=p[0];u[j++]=p[1];u[j++]=p[2];
    u[j++]=uv?uv[0]:0;u[j++]=uv?uv[1]:0;
    u[j++]=c[0]*s;u[j++]=c[1]*s;u[j++]=c[2]*s;u[j++]=(c[3]??1)*this.cover;
    u[j++]=mode+16*this.joint;
    this.length=j
  }
  tri(a,b,c,col,uv,s=1,mode=this.mode){
    this.reserve(30);
    let r=col==='rally'?UNIT:tone(col);if(col==='rally')mode=1;
    this.vertex(a,uv&&uv[0],r,s,mode);this.vertex(b,uv&&uv[1],r,s,mode);this.vertex(c,uv&&uv[2],r,s,mode)
  }
  quad(a,b,c,d,col,uv,s=1,mode=this.mode){
    this.reserve(60);
    let r=col==='rally'?UNIT:tone(col);if(col==='rally')mode=1;
    this.vertex(a,uv&&uv[0],r,s,mode);this.vertex(b,uv&&uv[1],r,s,mode);this.vertex(c,uv&&uv[2],r,s,mode);
    this.vertex(a,uv&&uv[0],r,s,mode);this.vertex(c,uv&&uv[2],r,s,mode);this.vertex(d,uv&&uv[3],r,s,mode)
  }
  box(x,y,z,w,h,d,col){
    let X=x+w/2,Y=y+h/2,Z=z+d/2;x-=w/2;y-=h/2;z-=d/2;
    let a=[x,y,z],b=[X,y,z],c=[X,Y,z],e=[x,Y,z],f=[x,y,Z],j=[X,y,Z],k=[X,Y,Z],l=[x,Y,Z];
    this.quad(a,b,c,e,col);this.quad(f,j,k,l,col,null,1.05);this.quad(a,f,l,e,col,null,.78);
    this.quad(b,c,k,j,col,null,.92);this.quad(e,c,k,l,col,null,1.21);this.quad(a,b,j,f,col,null,.51)
  }
  halo(x,y,z,rad,col){
    let p=[x,y,z],a=tone(col);
    this.quad(p,p,p,p,[a[0],a[1],a[2],rad],[[-rad,-rad],[rad,-rad],[rad,rad],[-rad,rad]],1,4)
  }
}
function createRenderer(surface,atlas){
  let gl=surface.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true,depth:true,preserveDrawingBuffer:false});
  if(!gl)return cpuRenderer(surface,atlas);
  function stage(type,src){
    const sh=gl.createShader(type);
    gl.shaderSource(sh,src);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));
    return sh
  }
  const prog=gl.createProgram();
  gl.attachShader(prog,stage(gl.VERTEX_SHADER,VERTEX));
  gl.attachShader(prog,stage(gl.FRAGMENT_SHADER,FRAGMENT));
  gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const positions=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,positions);
  for(const [name,size,off] of [['aPos',3,0],['aUV',2,3],['aColor',4,5],['aMode',1,9]]){
    const id=gl.getAttribLocation(prog,name);gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,size,gl.FLOAT,false,40,off*4);
  }
  const uniforms=Array.from({length:6},(_,i)=>gl.getUniformLocation(prog,'u'+i));
  const carTexture=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,carTexture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,skyAtlas);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.generateMipmap(gl.TEXTURE_2D);gl.uniform1i(gl.getUniformLocation(prog,'uSky'),1);
  gl.activeTexture(gl.TEXTURE0);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);
  function render(uni,opaque,glass,lights){
    gl.viewport(0,0,surface.width,surface.height);
    gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    uniforms.forEach((v,i)=>gl.uniform4fv(v,uni[i]));
    function issue(b){
      gl.bufferData(gl.ARRAY_BUFFER,b.vertices.subarray(0,b.length),gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.TRIANGLES,0,b.length/10)
    }
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);issue(opaque);
    gl.depthMask(false);gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);issue(glass);
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE);issue(lights);
  }
  render.repaint=()=>{
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,carTexture);
    gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
    gl.generateMipmap(gl.TEXTURE_2D)
  };
  return render
}
