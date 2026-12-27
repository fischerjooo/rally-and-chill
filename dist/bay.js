'use strict';
// Pixel plates for the pit. Each part is a separate, reusable piece. All
// seats and cutouts use the same 360 x 236 coordinate system as the controls.
const Bay=(()=>{
  const pulleys=[[296,184,20],[60,189,15],[100,183,18],[144,193,12]];
  // Begin engine painters
  const cache=new Map();
  const little=new Uint8Array(new Uint32Array([1]).buffer)[0]===1;
  let raster,stride,originX,originY;
  const shade=0x100f19,dark=0x201e2b,
        steel=[0x302b3d,0x514b5d,0x898397,0xb6b8bf,0xeaddc9],
        tin=[0x433846,0x776677,0xa39390,0xccb8a1,0xffe6c1],
        rubber=[0x090b14,0x171627,0x282837,0x404052,0x67637b],
        enamel=[0x681b33,0x91213a,0xc43842,0xef5b4b,0xff9764],
        stripe=[0x133039,0x184445,0x22695b,0x4b9974,0x8dd397],
        bronze=[0x543533,0x845044,0xb87855,0xeeae75,0xffdd97],
        blue=[0x1d2541,0x273b62,0x325986,0x549dd0,0x90dff8],
        brass=[0x743937,0xb76834,0xea9d32,0xffd854,0xfff9b9],
        porcelain=[0x53434e,0x86736e,0xd1b995,0xf4dfb2,0xffffda];
  function R(x,y,w,h,c){
    // Stamp opaque pixels directly. One upload per sprite, even for the
    // many tiny bevels around the intake pipes and belt.
    const rgba=little?(c&255)<<16|(c&65280)|c>>>16|0xff000000:c<<8|255;
    const u=Math.round(x)+originX,v=Math.round(y)+originY;
    const left=u<0?0:u,right=u+w>stride?stride:u+w;
    const stop=(v+h)*stride;
    for(let i=v*stride;i<stop;i+=stride)if(i>=0&&i<raster.length)raster.fill(rgba,i+left,i+right)
  }
  function disk(x,y,r,c,v=r){
    for(let i=-v;i<=v;i++){
      const n=Math.floor(Math.sqrt(1-i*i/(v*v))*(r+.48));
      R(x-n,y+i,n*2+1,1,c)
    }
  }
  function line(a,b,x,y,c,r=0){
    const steps=Math.max(1,Math.abs(x-a),Math.abs(y-b));
    for(let i=0;i<=steps;i++){
      const u=Math.round(a+(x-a)*i/steps),v=Math.round(b+(y-b)*i/steps);
      if(r)disk(u,v,r,c);else R(u,v,1,1,c)
    }
  }
  function path(a,c,r=0,dx=0,dy=0){
    for(let i=2;i<a.length;i+=2)line(a[i-2]+dx,a[i-1]+dy,a[i]+dx,a[i+1]+dy,c,r)
  }
  // Square-ended castings with a top bevel, side faces and a gasket.
  function cut(x,y,w,h,n,c){
    R(x,y+n,w,h-2*n,c);
    for(let i=0;i<n;i++){
      R(x+n-i,y+i,w-2*(n-i),1,c);
      R(x+n-i,y+h-1-i,w-2*(n-i),1,c)
    }
  }
  function plate(x,y,w,h,p,n=3,drop=3){
    cut(x-1,y-1,w+2,h+drop+2,n+1,shade);
    cut(x,y+drop,w,h,n,p[0]);cut(x,y,w,h,n,p[1]);
    cut(x,y,w-1,h-2,n,p[3]);
    cut(x+1,y+2,w-3,h-5,Math.max(1,n-1),p[2]);
    R(x+n,y,w-n*2,1,p[4])
  }
  function hose(pts,r,p=rubber){
    path(pts,shade,r+1,1,2);
    path(pts,p[0],r);
    path(pts,p[1],r-1,-1,-1);
    if(r>2)path(pts,p[2],r-2,-1,-1);
    if(r>3)path(pts,p[3],Math.floor(r*.34),-2,-2);
    path(pts,p[r>2?4:3],0,-Math.floor(r/2),-Math.floor(r/2))
  }
  function button(x,y,r,p){
    disk(x+1,y+2,r+1,shade);disk(x,y,r,p[0]);disk(x-1,y-1,r-1,p[3]);
    disk(x,y,r-2,p[2]);R(x-r+2,y-2,2,2,p[4]);R(x-2,y-r+1,4,1,p[4])
  }
  function bolt(x,y,p=steel){
    cut(x-2,y-2,6,7,2,shade);cut(x-2,y-2,5,5,1,p[1]);
    cut(x-2,y-2,4,4,1,p[3]);R(x-1,y-2,2,1,p[4]);R(x-1,y,2,1,p[0])
  }
  const glyphs={D:'65556',O:'25552',H:'55755',C:'34443','1':'26227','6':'34757',V:'55552',
    T:'72222',U:'55557',R:'65755',B:'65656',S:'34716',A:'25755',L:'44447',Y:'55222',I:'72227',M:'57755'};
  function mark(str,x,y,c){
    for(const l of str){
      if(glyphs[l])for(let i=0;i<5;i++)for(let j=0;j<3;j++)
        if(glyphs[l][i]&(4>>j))R(x+j,y+i,1,1,c);
      x+=4
    }
  }
  function collar(x,y,p=steel){
    R(x-3,y-9,7,18,shade);R(x-2,y-9,5,17,p[1]);
    R(x-2,y-7,4,11,p[2]);R(x-2,y-7,4,5,p[3]);R(x-2,y-6,4,2,p[4])
  }
  const liveries=[
    [0xe7d2b2,0xc43842,0x22695b],[0x5ca7dc,0xf5c864,0xc0e5f8],
    [0xe899b4,0xf3b5a3,0x513259],[0xe48048,0x2d2330,0xffd48a],
    [0x5e6599,0xa5eef2,0x875cd0]
  ];
  function tint(c,k){
    const channel=v=>Math.min(255,Math.round((v&255)*k));
    return channel(c>>16)<<16|channel(c>>8)<<8|channel(c)
  }
  function shell(id){
    const [white,red,green]=liveries[id];
    const edge=id?tint(white,.88):tin[3],seam=id?tint(white,.54):tin[1],glint=id?tint(white,1.22):tin[4];
    R(0,0,360,236,0x12101b);
    // Bulkhead, windshield and wiper linkage.
    R(0,0,360,20,0x302739);R(0,0,360,5,0x403245);
    for(let i=0;i<14;i++)line(2+i*4,11,45+i*4,0,0x4c3a49);
    for(let i=0;i<2;i++){
      const x=19+i*155;
      path([x,12,x+16,8,x+131,6],0x100f1c,2);
      path([x,11,x+16,7,x+131,5],0x4e4657);
      path([x+68,8,x+86,12,x+124,14,x+133,20],shade,2);
      path([x+68,7,x+86,11,x+124,13,x+133,19],0x686076);
      bolt(x+69,8)
    }
    R(0,17,360,14,rubber[2]);R(0,17,360,1,rubber[4]);R(0,27,360,2,rubber[0]);
    for(let i=12;i<350;i+=4)R(i,20,2,5,shade);
    for(const x of [151,307])button(x,19,5,rubber);
    R(0,30,360,8,tin[1]);R(0,30,360,1,tin[3]);
    for(let x=45;x<332;x+=57)bolt(x,33);
    // Painted body reveals. A diagonal sash follows the outer fenders.
    for(const left of [true,false]){
      const map=x=>left?x:359-x;
      const span=(x,y,w,h,c)=>R(map(left?x:x+w-1),y,w,h,c);
      for(let y=0;y<236;y++){
        const w=Math.round(y<23?37-y*.72:y<62?21+(y-23)*.12:y<182?26-(y-62)*.095:15+(y-182)*.48);
        span(0,y,w+7,1,tin[0]);span(0,y,w+4,1,seam);span(0,y,w,1,edge);span(0,y,w-3,1,white);
        span(1,y,3,1,glint);
        const off=y+(left?0:30);
        for(let x=0;x<w-3;x++){
          const a=off+x*2;
          const p=a>57&&a<108||a>240?stripe:a>119&&a<150||a>222&&a<236?enamel:null;
          if(p)span(x,y,1,1,id?tint(p===stripe?green:red,x<4?1.18:1):p[x<4?3:2])
        }
        span(w-5,y,1,1,glint);span(w-2,y,1,1,seam)
      }
      for(let i=0;i<5;i++)bolt(map([17,20,17,13,16][i]),[18,63,101,161,197][i]);
      plate(map(left?26:83),38,58,43,tin,10,6);
      const x=map(55);
      button(x,55,18,steel);button(x,55,12,rubber);button(x,55,7,steel);bolt(x,55);
      for(const [a,b] of [[0,-14],[-13,7],[13,7]])bolt(x+a,55+b);
      hose([map(36),81,map(35),147,map(46),170,map(43),193,map(62),208],5);
      for(let y=89;y<146;y+=16)span(29,y,13,2,steel[2])
    }
    // Chassis eyelets and fluid tank at the rear.
    hose([73,75,92,77,102,51,127,45],4);
    plate(79,35,27,29,porcelain,6,4);button(93,47,10,blue);
    R(89,45,9,2,blue[4]);R(91,48,5,1,blue[3]);
    plate(286,75,39,13,rubber,3,1);
    for(let i=0;i<6;i++)R(290+i*5,78,3,5,[0xef9345,0xb62b46,0x5996ae][i%3]);
    // Transaxle, intake runners and plenum.
    plate(81,87,192,87,steel,11,5);
    plate(118,36,128,40,rubber,6,3);
    for(let i=0;i<4;i++){
      const x=126+i*36;
      hose([x+3,44,x-1,58,x,76],9,steel);
      R(x-9,58,18,2,steel[1]);R(x-10,60,21,2,steel[4])
    }
    plate(108,32,145,21,steel,7,4);
    R(126,37,106,2,steel[3]);R(120,43,117,3,steel[1]);
    for(const x of [116,244])bolt(x,41);
    // Corrugated air intake.
    hose([251,43,263,43,274,53,277,71,299,78,300,99],10);
    for(let i=0;i<6;i++)path([263+i,49+i*4,272+i,45+i*4,281+i,44+i*4],i%2?rubber[0]:rubber[3],1);
    collar(256,43);R(289,82,21,5,steel[2]);R(290,82,15,2,steel[4]);
    // Accessory belt and a ribbed alternator, followed by the exhaust manifold.
    plate(83,144,65,41,rubber,7);
    for(let i=0;i<10;i++){R(97+i*5,157,3,20,steel[1]);R(97+i*5,159,1,13,steel[3])}
    hose([113,171,135,166,151,179,174,181],6,bronze);
    for(let i=3;i>=0;i--){
      const x=126+36*i,end=177+i*13;
      hose([x,142,x,153,x+(end-x)*.3,161,end-3,168,end,180],7,bronze)
    }
    // The gasket makes the cover sit proud of the head.
    plate(101,65,159,84,rubber,10);
    plate(103,64,154,79,enamel,8,5);
    for(let i=0;i<3;i++){
      R(114,70+i*5,132,3,enamel[1]);R(114,70+i*5,130,1,enamel[4])
    }
    cut(108,90,144,31,9,enamel[0]);cut(108,93,144,27,8,0x481e33);
    cut(109,120,142,18,5,enamel[1]);cut(111,120,138,16,5,enamel[2]);
    for(let i=0;i<2;i++){
      R(114,125+i*5,35,3,enamel[1]);R(114,125+i*5,35,1,enamel[4]);
      R(207,125+i*5,37,3,enamel[1]);R(207,125+i*5,37,1,enamel[4])
    }
    cut(155,122,49,12,2,enamel[0]);cut(155,121,48,11,2,rubber[1]);
    mark('DOHC 16V',163,124,porcelain[4]);
    for(const x of [109,251])for(const y of [74,129])bolt(x,y);
    for(const x of [143,180,216])bolt(x,139);
    for(const x of [126,162,198,234]){
      button(x,106,13,steel);disk(x,106,11,rubber[1]);disk(x,108,8,rubber[0]);
      R(x-4,115,8,1,steel[1])
    }
    button(128,78,11,rubber);cut(121,74,14,7,2,rubber[1]);R(123,75,10,1,steel[2]);
    // Alternator belt and radiator fan shroud.
    plate(36,161,55,44,rubber,9,4);
    path([51,187,78,168,122,165,146,181,155,201,101,208,61,207,51,187],rubber[3],3);
    path([51,187,78,168,122,165,146,181,155,201,101,208,61,207,51,187],shade,2);
    plate(265,160,63,48,rubber,9,4);button(296,184,22,rubber);
    hose([257,132,256,166,246,179,238,190],7);
    R(249,152,15,4,steel[2]);R(251,153,9,1,steel[4]);
    hose([151,158,158,174,183,187],4);
    // The service openings remain in the plate behind the removable parts.
    plate(30,90,70,72,rubber,5);
    for(let x=39;x<=90;x+=8){R(x,98,3,54,shade);R(x,98,1,54,rubber[3])}
    for(const x of [38,91])bolt(x,151);
    plate(268,90,65,72,rubber,7);
    cut(274,96,53,59,3,rubber[0]);disk(299,126,21,rubber[1]);
    for(let y=110;y<=142;y+=4)R(285,y,29,2,shade);
    // Translucent expansion tank and filler neck.
    plate(175,175,77,31,tin,5,4);
    cut(179,178,46,25,3,steel[1]);cut(181,180,42,21,2,0x282d3c);
    button(236,193,10,steel);disk(236,193,7,shade);disk(236,194,5,0x14394a);
    // Radiator fins, frame rails and hood latch.
    R(46,209,268,16,steel[0]);R(44,209,270,2,steel[3]);
    for(let x=47;x<314;x+=3){R(x,212,1,11,shade);R(x+1,212,1,10,steel[1])}
    R(45,215,269,1,steel[2]);R(45,219,269,1,steel[2]);
    R(0,223,360,13,seam);R(0,223,360,2,glint);R(0,226,360,6,edge);R(0,228,360,2,id?tint(white,.7):tin[2]);
    for(const x of [45,88,124,237,272,315])bolt(x,229);
    plate(155,215,49,17,rubber,5);
    for(const x of [162,196])bolt(x,222);
    plate(172,216,15,9,steel,2);R(176,218,7,4,shade);
    for(const x of [0,326]){
      plate(x,215,34,17,steel,5);
      for(let i=0;i<6;i++){R(x+4+i*5,218,3,10,porcelain[3]);R(x+4+i*5,218,1,8,porcelain[4])}
    }
    cut(211,224,19,7,1,brass[3]);R(214,226,12,1,shade);R(214,228,8,1,shade)
  }
  function plug(clean){
    const p=clean?porcelain:tin,j=clean?steel:bronze;
    disk(0,1,10,shade);disk(0,0,9,j[0]);disk(0,-1,8,j[3]);disk(0,0,7,j[1]);
    cut(-6,-8,13,16,3,p[0]);cut(-5,-8,11,15,2,p[2]);
    for(let i=0;i<4;i++){
      const y=-6+3*i;
      R(-6,y,13,2,p[1]);R(-6,y,12,1,p[3]);R(-4,y,4,1,p[4])
    }
    cut(-4,-12,9,5,1,j[0]);R(-3,-12,7,4,j[3]);R(-2,-12,2,4,j[4]);R(3,-11,1,3,j[2]);
    cut(-7,6,15,6,2,shade);cut(-6,6,13,5,2,j[1]);
    R(-5,6,10,1,j[4]);R(-4,7,5,4,j[3]);R(2,7,2,3,j[2]);
    R(-4,4,9,2,clean?0x71ffd0:0xc45435);
    if(!clean){R(3,-4,2,7,0x775045);R(-3,0,2,2,0x754836);R(-4,-2,3,1,0x764132)}
  }
  function battery(clean){
    const p=clean?blue:rubber;
    plate(-29,-30,58,56,p,4,4);
    for(let i=0;i<6;i++)R(-23+i*8,14,4,9,p[1]);
    plate(-26,-13,52,27,rubber,3,1);
    cut(-23,-9,46,19,2,clean?0xc1ebce:0xaf9e85);
    for(let i=0;i<3;i++)path([-22+i*4,7,-17+i*4,-7],clean?0x1d7f68:0x9f4b39,1);
    mark('RALLY',-5,-6,shade);R(-5,1,23,1,dark);R(-5,4,15,1,dark);
    for(let i=0;i<3;i++)R(-8+i*6,-23,4,5,p[1]);
    for(const x of [-18,18]){
      button(x,-19,7,clean?steel:bronze);
      bolt(x,-19,clean?steel:tin)
    }
    R(-10,-16,5,1,0xff8771);R(-8,-18,1,5,0xff8771);R(6,-16,5,1,0xb7d8f1);
    for(let i=0;i<4;i++)R(-16+9*i,20,7,2,clean?0x7affbb:0x76565b);
    if(!clean)for(const [x,y] of [[-20,-24],[20,-13],[17,5],[21,7],[-24,11],[17,20],[-9,-10]]){
      R(x,y,3,2,0x805548);R(x+1,y+2,1,2,0xa2734f)
    }
  }
  function filter(clean){
    const p=clean?brass:tin;
    plate(-25,-30,51,58,clean?enamel:bronze,4,2);
    cut(-22,-27,45,52,3,p[0]);
    for(let i=0;i<14;i++){
      const y=-25+i*3;
      R(-20,y,41,2,p[2]);R(-20,y,34,1,p[3]);R(-20,y,10,1,p[4])
    }
    R(-20,17,41,2,p[3]);R(-20,20,41,2,p[3]);
    for(const x of [-8,7]){
      R(x-1,-26,4,50,p[0]);R(x,-26,2,50,p[2]);R(x,-26,1,50,p[4])
    }
    if(!clean)for(let i=0;i<70;i++){
      const x=-19+(i*101%36),y=-24+((i*i*3+i*8)%46);
      R(x,y,2+i%4,1+i%3,i%3?0x725046:0x553735);
      R(x+2,y,1,1,0x452e36)
    }
  }
  function cap(){
    cut(-12,-5,25,11,2,shade);cut(-12,-6,25,10,2,steel[2]);
    R(-11,-5,23,2,steel[4]);button(0,-1,10,steel);disk(0,-1,7,shade);
    for(let i=0;i<5;i++)R(-i,i*2-6,1+2*i,2,brass[3]);
    R(0,-3,1,4,shade);R(0,2,1,1,shade)
  }
  const pieces={plug,battery,filter,cap};
  function clamps(i,on){
    const p=i?rubber:enamel;
    const x=i?83:47,u=i?90:38;
    const y=on?106:82;
    hose([i?100:27,71,u,76,x,y-6],3,p);
    plate(x-7,y-7,14,13,p,3,2);
    R(x-3,y,7,1,i?steel[4]:porcelain[4]);if(!i)R(x,y-3,1,7,porcelain[4])
  }
  function clip(i,on){
    const x=i?330:270;
    plate(x-4,115,9,22,rubber,2,1);
    if(on){
      plate(x-4,116,9,15,steel,2,1);R(x-3,125,7,3,steel[4])
    }else{
      const k=i?1:-1;R(x-2,117,5,17,shade);
      path([x,118,x+6*k,116,x+7*k,128,x,131],steel[2],1);
      path([x,118,x+6*k,116,x+7*k,128],steel[4])
    }
    bolt(x,135)
  }
  function pulley(angle,r,blades){
    const p=blades?rubber:steel;
    button(0,0,r,p);
    disk(0,0,r-3,shade);
    const n=blades?7:6;
    for(let i=0;i<n;i++){
      const a=i*Math.PI*2/n+angle;
      const x=Math.round(Math.cos(a)*(r-5)),y=Math.round(Math.sin(a)*(r-5));
      line(0,0,x,y,p[2],blades?3:2);
      line(0,-1,x,y-1,p[3]);
      if(blades)line(x,y,x+Math.round(y*.29),y-Math.round(x*.29),p[3],2)
    }
    button(0,0,6,p);bolt(0,0)
  }
  // Define each sprite once. Development draws on demand. The release
  // build runs these same painters once and replaces this marked section.
  const sprites=new Map();
  function add(name,w,h,draw,a=0,b=0){sprites.set(name,{w,h,draw,a,b})}
  for(const name of Object.keys(pieces))for(const clean of [0,1])
    add(name+clean,66,66,()=>pieces[name](!!clean),33,33);
  liveries.forEach((_,i)=>add('plate'+i,360,236,()=>shell(i)));
  for(const [,,r] of pulleys)for(let spin=0;spin<8;spin++){
    const size=r+5;
    add('wheel'+r+':'+spin,size*2,size*2,()=>pulley(spin*Math.PI*2/(r===20?56:48)*(r%3===0?1:-1),r,r===20),size,size)
  }
  for(let fill=0;fill<=20;fill++){
    add('cool'+fill,48,25,()=>{
      if(fill){
        R(1,21-fill,42,fill,0x166679);R(2,21-fill,39,fill,0x19aec0);
        R(4,21-fill,35,Math.ceil(fill*.7),0x38ddde);
        R(2,21-fill,39,1,0xa7fff2)
      }
      R(4,1,2,18,0x70adb1);R(7,1,1,11,0x537884);
      for(let i=0;i<5;i++)R(34,2+i*4,i%2?4:7,1,porcelain[4])
    });
  }
  for(let i=0;i<2;i++)for(const on of [0,1]){
    add('lead'+i+on,82,55,()=>clamps(i,on),-22,-64);
    add('clip'+i+on,82,32,()=>clip(i,on),-258,-110)
  }
  function pixels({w,h,draw,a,b},img){
    raster=new Uint32Array(img.data.buffer,img.data.byteOffset,w*h);
    stride=w;originX=a;originY=b;draw();raster=null
  }
  function layer(g,name,x,y){
    const sprite=sprites.get(name);
    if(!sprite)return;
    const {w,h,a,b}=sprite;
    let c=cache.get(name);
    if(!c){
      c=typeof document==='undefined'?new g.canvas.constructor(w,h):document.createElement('canvas');
      c.width=w;c.height=h;
      const ctx=c.getContext('2d'),img=ctx.createImageData(w,h);
      pixels(sprite,img);
      ctx.putImageData(img,0,0);cache.set(name,c)
    }
    g.drawImage(c,x-a,y-b)
  }
  // End engine painters
  function part(g,which,clean=true){
    if(['plug','cap','battery','filter'].includes(which))layer(g,which+(clean?1:0),0,0)
  }
  function paint(g,s={}){
    g.save();g.imageSmoothingEnabled=false;
    const id=Number.isInteger(s.paint)&&s.paint>=0&&s.paint<5?s.paint:0;
    layer(g,'plate'+id,0,0);
    const spin=s.running?Math.floor(Math.max(0,s.time||0)*22)%8:0;
    for(const [x,y,r] of pulleys)layer(g,'wheel'+r+':'+spin,x,y);
    const fill=Math.round(Math.max(0,Math.min(1,s.fluid??.2))*20);
    layer(g,'cool'+fill,180,180);
    const put=(name,x,y,state)=>{
      if(state===1)return;
      g.save();g.translate(x,y);part(g,name,state===2);g.restore()
    };
    for(let i=0;i<4;i++){
      const fitted=s.plugs?.[i];
      const lift=fitted===2&&s.seated&&!s.seated[i]?6:0;
      put('plug',126+i*36,106-lift,fitted)
    }
    put('battery',65,125,s.battery);
    put('filter',300,126,s.filter);
    for(let i=0;i<2;i++){
      const cable=+(s.cables?.[i]??true),clipOn=+(s.clips?.[i]??true);
      layer(g,'lead'+i+cable,0,0);
      layer(g,'clip'+i+clipOn,0,0)
    }
    if(s.cap??true)put('cap',236,193,2);
    g.restore()
  }
  return {paint,part}
})();
