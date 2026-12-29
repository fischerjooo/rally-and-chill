'use strict';
// Side-on service stand. Body, open rotor, wheel and five fasteners are
// independent, native-resolution cels. No assets need to load mid-repair.
const WheelBay=(()=>{
  const TAU=Math.PI*2,cos=Math.cos,sin=Math.sin,hypot=Math.hypot,round=Math.round;
  const cache=new Map(),lugs=Array.from({length:5},(_,i)=>{
    const a=TAU*(i/5-.25);return [round(24*cos(a)),round(24*sin(a))]
  });
  const liveries=[
    [0xedd9ba,0xb7282b,0x125641],[0x5ca7dc,0xf5c864,0xc0e5f8],
    [0xe899b4,0xf3b5a3,0x513259],[0xe48048,0x2d2330,0xffd48a],
    [0x5e6599,0xa5eef2,0x875cd0]
  ];
  const clamp=x=>Math.min(255,Math.max(0,round(x)));
  const tone=(c,k)=>clamp((c>>16)*k)*65536+clamp((c>>8&255)*k)*256+clamp((c&255)*k);
  // All rasterisation is snapped to the 360 x 236 service view. Keeping
  // antialiasing off here preserves the same edge on every device.
  function cel(ctx,key,w,h,draw){
    if(cache.has(key))return cache.get(key);
    const src=typeof document!=='undefined'?document.createElement('canvas'):new ctx.canvas.constructor(w,h);
    src.width=w;src.height=h;
    const g=src.getContext('2d'),image=g.createImageData(w,h),p=image.data;
    let seed=105;
    function noise(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
    function dot(x,y,c){
      x=round(x);y=round(y);
      if(x<0||x>=w||y<0||y>=h)return;
      const i=(x+y*w)*4;p[i]=c>>16&255;p[i+1]=c>>8&255;p[i+2]=c&255;p[i+3]=255
    }
    function box(x,y,a,b,c){for(let j=0;j<b;j++)for(let i=0;i<a;i++)dot(i+x,j+y,c)}
    function disk(x,y,r,c){
      for(let j=-r;j<=r;j++){
        const a=Math.floor(Math.sqrt(r*r-j*j+.25));
        box(x-a,y+j,2*a+1,1,c)
      }
    }
    function line(x,y,x1,y1,c,rad=0){
      const n=Math.max(Math.abs(x1-x),Math.abs(y1-y),1);
      for(let i=0;i<=n;i++)disk(x+(x1-x)*i/n,y+(y1-y)*i/n,rad,c)
    }
    function poly(c,...v){
      let t=h,b=0;for(let i=1;i<v.length;i+=2){t=Math.min(t,v[i]);b=Math.max(b,v[i])}
      for(let y=t;y<b;y++){
        const hits=[];
        for(let i=0,j=v.length-2;i<v.length;j=i,i+=2){
          const k=(y+.5-v[i+1])/(v[j+1]-v[i+1]);
          if(k>=0&&k<1)hits.push(round(v[i]+(v[j]-v[i])*k))
        }
        hits.sort((a,b)=>a-b);
        for(let i=1;i<hits.length;i+=2)box(hits[i-1],y,hits[i]-hits[i-1],1,c)
      }
    }
    // Begin service lettering
    const letters={
      C:[15,24,16,16,16,24,15],a:[0,0,30,3,31,19,31],s:[0,0,15,24,14,3,30],
      t:[0,8,30,8,8,9,6],r:[0,0,22,25,16,16,16],o:[0,0,14,17,17,17,14],l:[12,4,4,4,4,4,6],
      R:[30,17,17,30,20,18,17],A:[14,17,17,31,17,17,17],L:[16,16,16,16,16,16,31],
      Y:[17,17,10,4,4,4,4],E:[31,16,16,30,16,16,31],'9':[14,17,17,15,1,1,14],'1':[4,12,4,4,4,4,14]
    };
    function text(str,x,y,size,c){
      for(const ch of str){
        if(letters[ch])letters[ch].forEach((bits,j)=>{
          for(let i=0;i<5;i++)if(bits&(16>>i))box(x+i*size+(6-j)*.32*size,y+j*size,size+(size>1?1:0),size,c)
        });
        x+=6*size
      }
    }
    // End service lettering
    draw({dot,box,disk,line,poly,noise,text});
    g.putImageData(image,0,0);
    // Stamp fixed service scenery here in the packed build.
    cache.set(key,src);return src
  }
  function body({box,line,poly},paint){
    const [white,red,green]=liveries[paint];
    // Warm overhead pit light on lacquer and the striped sill.
    box(0,0,360,236,0x141321);
    for(let y=0;y<176;y++){
      const glow=y<3?.91:y<15?1:y<29?.94:y<49?.91:y<68?.86:y<101?.81:y<119?.76:y<132?.71:y<150?.61:.52;
      box(0,y,360,1,tone(white,glow))
    }
    poly(green,0,0,122,0,102,18,74,37,44,55,0,64);
    poly(tone(green,1.22),0,0,108,0,74,14,20,23,0,24);
    poly(red,44,0,75,0,22,39,0,46,0,31);
    poly(white,106,0,114,0,62,32);
    poly(red,257,0,322,0,354,24,308,21,278,15);
    poly(tone(green,.92),243,121,258,54,299,36,314,35,284,64,270,115);
    poly(tone(red,.85),254,173,263,101,301,72,318,65,289,102,279,171);
    poly(tone(red,.62),265,135,289,105,279,171,265,172);
    line(0,67,98,60,white);line(308,0,305,164,white);
  }
  function arch({dot,disk},paint){
    const white=liveries[paint][0];
    // Wheel arch. A chamfered lip projects in front of the inner liner.
    for(let y=0;y<180;y++)for(let x=51;x<308;x++){
      const u=x-180,v=Math.min(y-122,0),r=hypot(u,v);
      if(r>115)continue;
      const d=(y<110?.84:.68)+(-v*.18-u*.062)/110;
      if(r<98)dot(x,y,0x090912);
      else if(r<100)dot(x,y,0x261e28);
      else if(r<103)dot(x,y,tone(white,.40*d));
      else if(r<106)dot(x,y,tone(white,.67*d));
      else if(r<110)dot(x,y,tone(white,1.08*d));
      else if(r<112)dot(x,y,tone(white,1.21*d));
      else if(r<114)dot(x,y,tone(white,.87*d));
      else dot(x,y,tone(white,.71*d))
    }
    for(let i=0;i<=10;i++){
      const a=i*Math.PI/10,x=180+108*cos(a),y=122-108*sin(a);
      disk(x,y,2,0x695a56);dot(x-1,y-1,0xffdec5);dot(x,y,0x25212b)
    }
  }
  // Begin fixed wheel scenery
  function trim({dot,box,line,poly,text}){
    // Lamp housing and a multi-cell amber indicator.
    poly(0x342b30,0,23,30,20,45,24,51,44,0,49);
    poly(0x14141b,0,25,31,22,43,26,48,42,0,46);
    poly(0x834326,0,29,30,25,39,28,43,39,0,42);
    for(let i=0;i<10;i++){
      const y=29-Math.floor(i*.36);
      box(4*i,y+(i===9?2:0),3,9,i<7?0xcf722b:0xae5929);
      box(4*i,y+1+(i===9?2:0),3,3,i<7?0xffbe61:0xff9f40);
      dot(4*i,y+6,0xffd285)
    }
    line(0,24,30,21,0xdfb790);
    line(0,64,98,57,0x55403b,1);
    line(0,102,99,97,0xa38470);line(0,103,99,98,0xe4c6a9);
    line(0,108,99,103,0x664a46);line(0,109,99,104,0x8e685b);
    // Castrol patch on bumper, black rub strip, lower extractor slots.
    box(14,72,52,25,0x755446);box(15,73,50,23,0xe9d2b1);
    box(17,74,46,5,0x17513b);box(17,89,46,5,0x17513b);
    text('Castrol',18,80,1,0x8e1c25);
    for(let i=0;i<3;i++){
      const y=118+i*8;
      poly(0x15131d,0,y,48-i*4,y,44-i*4,y+5,0,y+5);
      box(0,y+5,44-i*4,1,0xae8874)
    }
    poly(0x42353a,0,152,82,158,103,175,0,170);
    poly(0x1e1b23,0,157,92,162,100,182,0,176);
    line(0,158,81,162,0x836254);line(0,165,80,169,0x3e3338);
    // Door seam and period car number.
    line(306,0,303,164,0x3e302f,1);
    box(317,20,53,110,0x302529);box(319,22,49,105,0xd6c3a9);
    box(319,22,49,16,0x152a27);text('RALLYE 91',320,26,1,0xfce6c8);
    poly(0x18131a,328,47,359,47,359,59,343,119,330,119,348,58,328,58);
    box(333,80,14,6,0x18131a);
    box(278,148,82,4,0x47343a);box(278,152,82,3,0xa48774);
    box(277,162,83,12,0x392c35);box(270,164,90,3,0xa69282);
    box(280,176,80,18,0x090917);
  }
  function stand({box,disk,line,poly,noise}){
    // Speckled road grime on lower edges.
    for(let i=0;i<210;i++){
      const x=noise()>.36?22+noise()*53:283+noise()*20,y=126+noise()*43;
      box(x,y,1+Math.floor(noise()*3),1,noise()>.45?0x614745:0xad8460)
    }
    box(0,180,360,56,0x1d1b29);box(0,190,360,46,0x353140);
    poly(0x171421,0,188,360,187,337,205,56,209,0,204);
    poly(0x201e2b,68,207,280,203,257,215,95,215);
    for(let i=0;i<700;i++){
      const x=noise()*360,y=191+noise()*44;
      box(x,y,1+noise()*3,1,noise()>.5?0x40394a:0x282534)
    }
    line(0,216,360,216,0x121322);line(0,217,360,217,0x554956);
    line(65,235,88,196,0x121322);line(66,235,89,196,0x494353);
    poly(0x99703e,0,224,360,224,360,228,0,228);
    for(let x=-15;x<370;x+=25)poly(0x211e2c,x+5,224,x+15,224,x+10,228,x,228);
    // Mud flap and red hydraulic trolley jack.
    poly(0x211c28,268,138,290,143,291,203,270,205);
    poly(0x671f29,273,143,289,146,289,201,275,202);
    box(277,148,10,3,0xb93231);box(278,190,9,3,0xd48a73);
    box(300,215,60,4,0x141320);box(315,172,26,7,0x131221);box(319,178,17,13,0x777079);
    line(324,181,345,205,0x32242e,6);line(324,181,345,205,0xeb4c37,4);
    line(321,180,341,204,0xff9e61);line(329,186,346,204,0x7d222b,2);
    poly(0x6a202d,298,211,301,197,339,194,360,196,360,214,311,214);
    poly(0xc03c33,298,203,301,197,339,194,360,196,360,200);
    line(302,196,345,194,0xffaa73);line(307,204,346,201,0xe56547);
    for(const x of [307,353]){
      disk(x,211,7,0x11101c);disk(x,211,4,0x736671);disk(x,211,2,0x2f2c3f);
      box(x-2,208,3,1,0xc39684)
    }
  }
  // End fixed wheel scenery
  function brake({dot,box,disk,line,poly,noise}){
    // Spring strut and driveshaft in the shadow of the inner wing.
    for(let y=28;y<180;y++)for(let x=87;x<=273;x++){
      const r=hypot(x-180,Math.min(0,y-122));
      if(r<=93)dot(x,y,r>89?0x14131e:r>84?0x1e1d29:0x10101b)
    }
    box(165,25,30,69,0x393844);box(169,25,10,57,0x68626a);
    for(let i=0;i<5;i++){
      const y=30+8*i;
      line(158,y+4,201,y,0x16141c,4);line(158,y+3,201,y,0x873936,2);
      line(160,y+1,200,y-2,0xe8784e);line(163,y+1,173,y,0xf5b977)
    }
    for(let i=0;i<2;i++){
      const x=i?229:87;box(x,112,43,20,0x262433);box(x,116,43,4,0x454557);
      for(let j=0;j<7;j++){
        const h=7+(i?7-j:j);
        box(x+j*6,122-h,5,2*h,0x131320);box(x+j*6+1,125-h,3,7,0x434053)
      }
    }
    line(121,175,234,170,0x0d0e19,7);line(118,169,235,165,0x343344,3);
    disk(180,126,60,0x090914);disk(180,122,60,0x302a34);disk(180,122,58,0x100f19);
    for(let i=0;i<72;i++){
      const a=i*TAU/72;
      line(180+53*cos(a),122+53*sin(a),180+58*cos(a),122+58*sin(a),0x6b5753)
    }
    // Turned metal, swept highlights and curved rows of cooling holes.
    for(let x=-56;x<=56;x++)for(let y=-56;y<=56;y++){
      const r=hypot(x,y);if(r>56)continue;
      const a=Math.atan2(y,x);
      const k=.62+.17*cos(3*a+.8)+.11*sin(8*a)+.14*Math.floor(.9+sin(2.5*r))+.075*noise();
      const c=r>54?0xfef5e0:r>34?0xc1bdba:r>32?0x474351:0x706269;
      dot(180+x,122+y,tone(c,k))
    }
    for(let i=0;i<20;i++)for(let j=0;j<3;j++){
      const a=i*TAU/20+j*.066,r=39+6*j,x=180+r*cos(a),y=122+r*sin(a);
      disk(x,y+1,1,0xcac0b4);disk(x,y,1,0x2a2330)
    }
    disk(180,122,31,0xbda387);disk(180,122,30,0x66544c);disk(180,122,29,0x37303a);
    disk(180,122,18,0x7d7172);disk(180,122,16,0x251e28);disk(180,122,13,0x51474c);
    disk(180,122,10,0x93806d);disk(180,122,9,0x41323a);disk(180,122,5,0x201c24);
    for(const [x,y] of lugs){
      disk(x+180,y+122,5,0x141420);disk(x+180,y+122,3,0x887158);
      disk(x+179,y+121,2,0xe1b78a);dot(x+178,y+120,0xffddb5)
    }
    poly(0x190f1c,213,86,233,85,246,106,246,138,237,157,218,156,211,141,209,108);
    poly(0x86242d,213,94,228,86,242,100,244,138,234,153,216,152,211,141);
    poly(0xf04c38,213,95,228,88,236,99,238,141,232,150,217,149,211,138);
    line(214,95,228,88,0xff9967,1);line(214,97,212,137,0xff985b);
    box(215,106,20,29,0xac2b2d);box(217,107,14,25,0xe24b35);
    for(const y of [100,142]){disk(222,y,4,0x58202a);disk(222,y,2,0xd4b394)}
    for(let j=0;j<3;j++)line(221,114+j*6,227,111+j*6,0xffdbb0,1)
  }
  function wheel({dot,disk,noise,box,line},clean){
    const metal=clean?0xe9a957:0x92867c,lip=clean?0xffdc83:0xc2b1a3;
    for(let y=-85;y<=85;y++)for(let x=-85;x<=85;x++){
      const r=hypot(x,y);if(r>85)continue;
      const a=Math.atan2(y,x),u=x+85,v=y+85;
      const light=(-y-x*.4)/85;
      const spec=.81+.21*sin(2*a+.73)+.16*cos(5*a)+.16*light;
      let c;
      if(r>61){
        const tread=(a/TAU*64+.1*Math.abs(r-79)+66)%1;
        const dust=clean?0:Math.max(0,.35*sin(a*7)+.33*cos(a*3)+noise()-.64);
        const side=(r>77?.93:r>75?.61:r>72?.92:r>66?.73:r>65?.96:r>63?.64:.43);
        const groove=r>77&&(tread<.20||r>=84&&tread<.46)||r<81&&r>80&&tread<.68;
        const shine=(.80+light*.40+noise()*.054)*(groove?.44:side);
        c=tone(clean?0x393b49:0x544d4e,shine);
        if(dust>.29)c=tone(0x9d7151,dust*.58+shine*.31);
        if(r>84)c=groove?0x0b0c14:tone(0x454253,shine+.27);
        if(r>69&&r<73&&Math.abs(cos(a+.23))<.56&&Math.floor(43*a)%3)c=tone(clean?0xcac1a3:0x8e7c68,shine*1.25)
      }else if(r>59)c=tone(lip,spec*1.33);
      else if(r>57)c=tone(metal,spec*.73);
      else if(r>55)c=tone(lip,spec);
      else if(r>52)c=tone(metal,spec*.37);
      else if(r>31){
        // Ten forged spokes with recessed shoulders and an open barrel.
        const phi=a+Math.PI*.5,fold=TAU/10;
        const side=(phi+fold*3+fold/2)%fold-fold/2;
        const d=side*r,b=4.2+Math.abs(r-42)*.26;
        if(Math.abs(d)>b+2)continue;
        c=d>b||d< -b?tone(metal,.34):d>b-2?tone(metal,.59):d<1-b?tone(lip,1.22):
          tone(metal,spec*(r<34?.77:r<49?1.13:.94))
      }else if(r>29)c=tone(lip,spec*1.04);
      else c=tone(metal,spec*.86+.09);
      if(!clean&&r<=61&&noise()<.10)c=tone(c,.56+noise()*.27);
      dot(u,v,c)
    }
    disk(85,85,15,0x392c31);disk(85,85,14,lip);disk(85,85,13,tone(metal,.77));
    disk(85,85,12,0x2d2330);disk(85,85,10,0x141421);
    for(let i=0;i<3;i++)line(78+i*5,88,82+i*5,82,i===0?0xf5ead4:0xd33c38,1);
    for(const [x,y] of lugs){
      disk(x+85,y+85,8,tone(metal,.41));disk(x+85,y+86,7,lip);
      disk(x+85,y+85,7,0x29212b);disk(x+85,y+85,5,0x0c0c14);disk(x+85,y+85,2,0x49393d)
    }
    line(125,43,129,39,0x19121a,2);dot(125,43,0xf4dbc1);
    if(!clean){
      // A scuffed lip and a deep sidewall split above the shoulder.
      for(let i=0;i<60;i++){
        const a=2.27+.54*noise(),r=54+6*noise(),x=85+cos(a)*r,y=85+sin(a)*r;
        line(x,y,x+noise()*3,y+1,noise()>.4?0xbb9a7e:0x3c302e)
      }
      const cuts=[[20,32,31,35],[30,35,28,42],[28,42,38,43],[38,43,36,49],[35,43,31,38],[30,35,36,33]];
      for(const [x,y,x2,y2] of cuts){
        line(x,y+2,x2,y2+2,0xbd9070);line(x,y,x2,y2,0x16131e,1)
      }
    }
  }
  function nut({disk,poly,box}){
    disk(7,8,6,0x2b2232);
    poly(0x93818b,1,5,4,1,10,1,14,5,13,10,10,14,4,14,1,10);
    poly(0xece1c3,1,5,4,1,10,1,13,5,10,11,4,11);
    poly(0x998e86,3,6,5,3,9,3,11,6,9,9,5,9);
    box(4,2,6,1,0xfffaeb);box(4,4,3,3,0xcbbcb0);box(6,5,3,3,0x5d5358)
  }
  function part(ctx,which,clean=false){
    if(which!=='tyre')return;
    ctx.save();ctx.imageSmoothingEnabled=false;
    const sprite=cel(ctx,clean?'new':'old',171,171,g=>wheel(g,clean));
    ctx.drawImage(sprite,-85,-85);ctx.restore()
  }
  function paint(ctx,s={}){
    const id=s.paint??(typeof Trip==='undefined'?0:Trip.data.paint);
    const index=liveries[id]?id:0;
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.drawImage(cel(ctx,'panel'+index,360,236,g=>{body(g,index);trim(g);arch(g,index);stand(g)}),0,0);
    ctx.drawImage(cel(ctx,'brake',360,236,brake),0,0);
    if(s.tyre!==1){
      ctx.translate(180,122);
      ctx.save();ctx.globalAlpha*=.47;
      ctx.drawImage(cel(ctx,'barrel',107,107,({disk})=>{
        disk(53,53,53,0x0b081b)
      }),-53,-53);ctx.restore();part(ctx,'tyre',s.tyre===2);
      const cap=cel(ctx,'nut',15,15,nut);
      lugs.forEach(([x,y],i)=>{if(!s.nuts||s.nuts[i])ctx.drawImage(cap,x-7,y-7)})
    }
    ctx.restore()
  }
  return {paint,part}
})();
