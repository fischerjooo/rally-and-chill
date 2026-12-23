'use strict';
// The four distant skies occupy the spare right-hand column of the sky
// texture. Bake once, including the clouds and the northern light ribbons.
// The peaks, islands, trees, gates and buildings below them are real meshes.
const Scenic = (()=>{
  let skies;
  function paint(g,edges){
    if(skies){g.drawImage(skies,1264,772);return}
    const W=768,H=310;
    skies=canvas(W,1272);
    const dst=skies.getContext('2d');
    const noise=new Float32Array(256*256);
    for(let i=0;i<noise.length;i++)noise[i]=rand(9839+i);
    function field(x,y){
      const X=floor(x),Y=floor(y),u=x-X,v=y-Y,h=Y<<8;
      return mix(mix(noise[(h+X)&65535],noise[(h+X+1)&65535],u),
        mix(noise[(h+X+256)&65535],noise[(h+X+257)&65535],u),v)
    }
    const palette=[
      ['#191538','#654065','#d65e64','#ff966c','#ffbe82','#367880','#253b54'],
      ['#1c1c3e','#344470','#728ab5','#b4c6de','#eab5aa','#725879','#363956'],
      ['#301735','#714677','#c88ca5','#f8afa0','#ffbe9d','#cf7b8e','#603952'],
      ['#040820','#0f173a','#163058','#20516a','#497587','#183656','#16223b']
    ];
    for(let k=0;k<4;k++){
      const layer=canvas(W,H),u=layer.getContext('2d');
      const fill=u.createLinearGradient(0,0,0,H);
      palette[k].forEach((col,j)=>fill.addColorStop([0,.17,.35,.52,.62,.65,1][j],col));
      u.fillStyle=fill;u.fillRect(0,0,W,H);
      const ix=[382,451,473,439][k],iy=[135,91,98,81][k],R=[23,15,20,10][k];
      const halo=u.createRadialGradient(ix,iy,R,ix,iy,R*5.2);
      halo.addColorStop(0,k===3?'#a0e9ff55':'#fff6968c');
      halo.addColorStop(.4,k===3?'#85eeff15':'#ffa48155');
      halo.addColorStop(1,'#ffb67f00');
      u.fillStyle=halo;u.fillRect(0,0,W,200);
      u.fillStyle=['#ffe9a8','#fff3d4','#fff0bb','#d8eeff'][k];
      u.beginPath();u.arc(ix,iy,R,0,TAU);u.fill();
      // Eroded cloud banks. Their colour is keyed to the local sky band.
      const cloud=u.getImageData(0,0,W,210),px=cloud.data;
      for(let x=0;x<W;x++){
        const w=x*.018,h=x*.088;
        const bend=3.1*sin(w)+1.4*cos(.052*x+.7)+k*18;
        const stripe=111+24*sin(w)+13*cos(w*.71)+32*sin(w*.58);
        const fold=68+21*sin(.026*x)+10*cos(.048*x);
        const phase=.67+.17*sin(h)+.07*sin(3*h)+.19*field(x*.65,7);
        for(let y=0;y<210;y++){
          const idx=4*(y*W+x);
          const a=y+bend;
          const grain=(noise[(idx/4)&65535]-.5)*7;
          const mist=.47*field(x/87,a/19)+.30*field(x/34,a/8)+.15*field(x/15,a/3)+.08*field(x/4,a);
          if(k<3){
            const thin=.5+field(x/14,a/1.49);
            const c=clamp((mist-.48)*4.5)*thin;
            const gain=(mist<.54?18:-33)*c+grain;
            px[idx]+=gain;px[idx+1]+=gain*.86;px[idx+2]+=gain*.64
          }else{
            const ray=1-smooth((stripe-y)/97);
            const light=phase*ray*smooth((stripe-y+18)/23)*(.71+.53*mist);
            const magenta=(1-smooth((fold-y)/74))*smooth((fold-y+9)/24)*(.44+.37*sin(w*.51))*phase;
            px[idx]+=magenta*117+grain;px[idx+1]+=light*128+grain;px[idx+2]+=magenta*86+light*54+grain
          }
        }
      }
      u.putImageData(cloud,0,0);
      if(k===3||k===1){
        for(let j=0;j<(k===1?150:613);j++){
          const v=rand(j+78);
          u.fillStyle='rgba(215,244,255,'+(.11+.71*v)+')';
          u.fillRect(floor(rand(j+941)*W),floor(rand(j+588)*(k===1?83:172)),v>.974?2:1,1);
        }
      }
      edges(layer,W,H);dst.drawImage(layer,0,318*k)
    }
    g.drawImage(skies,1264,772)
  }
  // Distinct ranges with a fixed set of peaks. Each crest has a fractured
  // snowline, two slopes at different depths and a band of low-lying mist.
  const ranges=[];
  function makeRange(k,layer){
    const pal=[
      ['#b56362','#cb7062','#ffd391','#a26465','#70405a','#b46358'],
      ['#6880a6','#9eaad0','#ffefdf','#a4bdde','#525976','#8897c4'],
      ['#ae657e','#c47989','#ffdbc0','#dfadb0','#704766','#b46676'],
      ['#142848','#234666','#88c1c6','#6092ac','#162540','#3b5477']
    ][k].map(c=>tone(c));
    const col=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t),1];
    const count=layer?291:545;
    const ring=[];
    const noise=(a,n)=>{
      const x=a/TAU*n;
      const j=floor(x);
      return mix(rand(mod(j,n)+n*11+k*87+layer),rand(mod(j+1,n)+n*11+k*87+layer),x-j)-.5
    };
    for(let j=0;j<count;j++){
      const a=j*TAU/count;
      const s=-sin(a),c=cos(a),seed=71*k+j;
      // Nest ranges in a consistent depth order. Two biomes can coexist
      // for several seconds during an automatic tour or route change.
      const r=(layer?157:246)+6.2*sin(13*a)+3*rand(j+6)-k*10;
      const detail=noise(a,31)*.053+noise(a,71)*.039+noise(a,141)*.022+noise(a,347)*.011;
      let height=.065+detail;
      if(k===0){
        const coast=.36+.29*sin(5*a+1.1)+.26*sin(20*a+.53);
        height=max(.005,(.059+detail)*coast)
      }else if(k===1){
        height=.131+detail*1.63+.021*sin(a*8)+.012*sin(a*17)
      }else if(k===2){
        // A broad stratovolcano with a cut summit over a wooded saddle.
        const cone=.142*Math.pow(max(0,1-Math.abs(a-.49)*2.59),1.31);
        height=.038+min(cone,.128)+detail*.22+.005*sin(15*a)
      }else height=.085+detail*1.56+.027*sin(13*a)+.011*sin(21*a);
      if(layer)height=k===0?height*.59:.023+detail*.58+.013*cos(a*8);
      const h=height*r;
      const flow=(sin(a*15)*.19+cos(a*8)*.17)*(layer?.24:1);
      const pos=(arcH,d)=>[(r-d)*s+flow*d*c,arcH,(r-d)*c-flow*d*s];
      const snow=k===2?clamp(.127/height-.11+rand(seed+17)*.09):.59+rand(seed+57)*.24;
      const main=layer?pal[4]:pal[0],lit=layer?pal[0]:pal[1];
      const line=layer?0:smooth((height-[1,.071,.122,.049][k])/.035);
      const crest=col(lit,pal[2],line),mid=col(main,pal[3],line);
      const cap=col(crest,mid,.48+.38*rand(seed+7));
      const ledge=col(main,lit,.1+.57*rand(seed+572));
      const haze=col(pal[4],pal[5],layer?.35:.79);
      ring.push({h,
        points:[pos(h,0),pos(h*snow,9+4*rand(seed+13)),pos(.27*h,24),pos(-8,29)],
        colors:[crest,cap,ledge,haze]})
    }
    return ring
  }
  function peaks(B,frame,cam){
    const {cs,sn}=frame;
    const c=cos(cam.yaw-frame.yaw),s=sin(cam.yaw-frame.yaw);
    const cutoff=-Math.sin(Math.atan(max(cam.cx,cam.W-cam.cx)/cam.focal)+.25);
    for(let layer=0;layer<2;layer++){
      for(let k=0;k<4;k++){
        const weight=drive.weights[6+k]||0;
        if(weight<.003)continue;
        B.cover=weight;
        const key=k*2+layer;
        const ring=ranges[key]||(ranges[key]=makeRange(k,layer));
        B.reserve(180*ring.length);
        for(let j=0;j<ring.length;j++){
          const left=ring[j],right=ring[(j+1)%ring.length];
          const p=left.points[0];
          if((p[2]*c-p[0]*s)<cutoff*(layer?170:246))continue;
          const sharp=clamp(.51+.28*(right.h-left.h));
          const gain=(.927+.075*rand(j*3))*(layer?.79:1);
          const shade=layer?.06:k===1||k===3?.14:.08;
          const first=gain*(1-sharp*shade),second=gain*(1-(1-sharp)*shade);
          function corner(row,v,b){
            const pt=row.points[v],x=pt[0],z=pt[2];
            B.vertex([cs*x-sn*z,pt[1],sn*x+cs*z],null,row.colors[v],b,12)
          }
          for(let t=0;t<3;t++){
            corner(left,t,first);corner(left,t+1,first);corner(right,t,first);
            corner(right,t,second);corner(left,t+1,second);corner(right,t+1,second)
          }
        }
      }
    }
    B.cover=1
  }
  return {paint,peaks}
})();

// Landmarks are built once. Their meshes and attached light sources are then
// instanced in track space, using the same rigid transform as the rail posts.
const parkMeshes=new Map();
function landmark(name){
  if(parkMeshes.has(name))return parkMeshes.get(name);
  const mesh=new Mesh(680),lamps=[];
  const box=(...args)=>mesh.box(...args);
  const light=(...args)=>lamps.push(args);
  const sides=(r,y,n=8,f=1,v=.13)=>Array.from({length:n},(_,i)=>{
    const a=TAU*i/n+v;
    return [r*cos(a),y,r*f*sin(a)]
  });
  const facets=(low,top,color,gain=1)=>{
    for(let i=0;i<low.length;i++){
      const n=(i+1)%low.length;
      const brightness=gain*(.72+.35*cos((i+.5)*TAU/low.length+.38));
      mesh.quad(low[i],low[n],top[n],top[i],color,null,brightness)
    }
  };
  const taper=(base,h,r,R,c,n=8)=>{
    const a=sides(r,base,n),b=sides(R,base+h,n);
    facets(a,b,c);
    for(let i=1;i<n-1;i++)mesh.tri(b[0],b[i],b[i+1],c,null,1.14)
  };
  const mound=(r,y,h,col)=>{
    const ring=(q,t)=>sides(r*q,y+t*h,13,1.28).map(([x,Y,z],i)=>{
      const scale=.85+.21*rand(i*307);
      return [x*scale,Y+h*(rand(i+313)-.5)*.136,z*scale]
    });
    facets(ring(1,-.28),ring(.77,.74),col);
    facets(ring(.77,.74),ring(.43,1),col,1.46);
    facets(ring(.43,1),ring(0,1.1),col,1.68)
  };
  if(name==='islet'){
    mound(3.9,-1.23,1.14,'#88523f');
    mound(2.84,-1.31,1.39,'#9b7953')
  }else if(name==='light'){
    mound(10,-2.36,4.2,'#633e3b');
    taper(1.7,.69,2.4,2.3,'#9b6152');
    for(let j=0;j<5;j++)taper(2.39+1.52*j,1.52,1.49-.107*j,1.49-.107*(j+1),j%2?'#ce3735':'#ffd7af');
    for(let j=0;j<3;j++)box(1.32-.21*j,3.54+j*2.7,.1,.28,.69,.34,'#392734');
    taper(9.99,.38,1.1,1.69,'#462637');
    taper(10.37,.17,1.69,1.69,'#281b2b');
    taper(10.54,1.87,.93,.93,'#fff3ad');
    for(let i=0;i<8;i++){
      const a=i*TAU/8+.13;
      box(cos(a)*.93,11.44,sin(a)*.93,.115,1.91,.115,'#64303b');
      box(cos(a)*1.5,10.93,sin(a)*1.5,.077,.79,.077,'#573139')
    }
    taper(11.25,.075,1.55,1.55,'#512632');
    taper(12.41,.2,1.31,1.32,'#422538');
    taper(12.61,.91,1.32,.08,'#bb3733');
    box(0,14.05,0,.134,1.29,.134,'#4a2d32');
    light(.74,11.69,-.8,4.4,'#ffb25f');
    light(.74,11.69,-.8,1.64,'#fff7b2');
  }else if(name==='yacht'){
    const hull=[[-.86,0,-2.8],[.66,0,-2.8],[.72,0,1.88],[0,0,3.17],[-.77,0,1.88]];
    facets(hull.map(([x,,z])=>[x*.73,-1.34,z*.81]),hull,'#35253e');
    facets(hull,hull.map(([x,,z])=>[x,.16,z]),'#f1b58a');
    box(0,3.44,0,.083,6.83,.083,'#593435');
    mesh.tri([0,.66,-2.68],[0,6.66,0],[.57,.58,-.16],'#ffd28d');
    mesh.tri([0,.42,2.98],[0,5.75,.15],[.3,.44,.2],'#e86f53');
    mesh.tri([0,5.75,.15],[0,.42,2.98],[0,4,.4],'#ffeeaa')
  }else if(name==='lodge'){
    box(0,.1,0,5.41,3,7.37,'#704437');
    box(0,2.22,0,5.53,2.66,7.45,'#774135');
    for(const s of [-1,1]){
      const e=[0,5.47,s*4.32],l=[-3.47,3.29,s*4.32],r=[3.47,3.29,s*4.32];
      mesh.tri(l,r,e,'#663842');
      const ridge=[0,5.6,s*4.52],overhang=[3.47*s,3.36,s*4.52];
      mesh.quad(ridge,overhang,[3.47*s,3.36,-s*4.52],[0,5.6,-s*4.52],s>0?'#d8d7e6':'#b4bccf');
      box(s*3.47,3.25,0,.17,.22,9,'#74453d');
      box(s*2.72,1.14,0,.16,.17,7.54,'#54383e');
      for(const z of [-2.32,0,2.32]){
        box(s*2.74,2.08,z,.15,1.24,1.37,'#492d35');
        box(s*2.84,2.08,z,.12,.87,1.09,'#f9b164');
        box(s*2.94,2.08,z,.13,.98,.088,'#5d352c');
        light(s*3.04,2.07,z,2.66,'#ff9132')
      }
      box(0,3.97,s*4.39,.96,.72,.16,'#fcb561');
      box(0,1.55,s*3.75,1.31,2.31,.16,'#412a35');
      box(0,.41,s*4.18,1.74,.4,.69,'#573636');
      box(0,.23,s*4.81,1.91,.37,.69,'#8e899f');
    }
    box(.9,5.31,1.71,.66,2,.73,'#5f3941');
    box(.9,6.34,1.71,.81,.21,.9,'#f2e4e6')
  }else if(name==='pagoda'){
    mound(9.43,-1.82,4.71,'#5d3b49');
    box(0,2.97,0,6.4,1.35,6.4,'#563145');
    const roof=(y,r)=>{
      const edge=[[1,1],[1,0],[1,-1],[0,-1],[-1,-1],[-1,0],[-1,1],[0,1]];
      const ring=(s,h,lift)=>edge.map(([x,z])=>[r*s*x,y+h+Math.abs(x*z)*lift,r*s*z]);
      const e=ring(1,0,.45),a=ring(.69,.48,.06);
      facets(ring(.95,-.31,.41),e,'#682039');
      facets(e,a,'#433249');
      facets(a,ring(.31,1.43,0),'#342740')
    };
    for(let i=0;i<5;i++){
      const r=2.69-i*.28,y=3.54+i*2.41;
      box(0,y+.87,0,2*r,1.86,2*r,'#812437');
      for(const s of [-1,1]){
        box(r*s,y+1.31,0,.12,.69,r*1.72,'#e89064');
        box(0,y+1.31,r*s,r*1.71,.69,.12,'#dc6439');
        box(r*s,y+1.31,0,.21,.75,.22,'#681b2e');
        box(0,y+1.31,r*s,.22,.75,.21,'#681b2e')
      }
      roof(y+1.7,r*1.26+1.16)
    }
    taper(15.94,2.68,.161,.046,'#532442');
    for(let i=0;i<5;i++)taper(16.26+.26*i,.12,.33-i*.029,.21,'#ae5548');
  }else if(name==='gate'){
    for(const s of [-1,1]){
      box(0,2.41,s*1.75,.42,5.14,.42,'#ba2c28');
      box(0,.36,s*1.75,.49,1.15,.49,'#421e2a');
      box(0,4.84,s*1.75,.57,.17,.57,'#491d32');
      const beam=(h,c,d)=>{
        const a=[[-d,h,0],[d,h,0],[d,h+.22,0],[-d,h+.22,0]];
        const b=a.map(([x,y])=>[x,y+.22,s*2.93]);
        facets(a,b,c);mesh.quad(...b,c)
      };
      beam(4.96,'#cc3626',.32);beam(5.18,'#362235',.42)
    }
    box(0,4.14,0,.34,.29,5.25,'#d33e2d');
    box(0,4.6,0,.17,1,.48,'#882235');
    box(.11,4.57,0,.055,.72,.41,'#e8873d')
  }else if(name==='lantern'){
    box(0,.68,0,.097,1.54,.097,'#61272b');
    box(0,1.56,0,.44,.57,.44,'#ffa77c');
    box(0,1.25,0,.54,.092,.54,'#85312b');
    taper(1.85,.3,.51,.04,'#472638',4);
    light(.24,1.58,-.22,1.65,'#ef5f39')
  }else if(name==='icepost'){
    box(0,.58,0,.098,1.42,.098,'#243749');
    box(0,1.27,0,.142,.25,.142,'#7feaf2');
    light(0,1.32,0,1.04,'#4bc4ff')
  }
  const item={mesh,lamps};parkMeshes.set(name,item);return item
}

function parkRoad(B,cam,frame,scene){
  const {coast,frost,cherry,aurora,runEvery,at,grove,glow,bank,dunes,ridge,inVault}=scene;
  const {cs,sn}=frame;
  const right=cam.uni[0],forward=cam.uni[2],fov=max(cam.cx,cam.W-cam.cx)/cam.focal;
  const place=(name,x,y,z,scale,coverage,rad)=>{
    if(coverage<=.001||inVault(z))return;
    const [px,py]=at(x,y,z),u=cs*px-sn*z-cam.x,v=sn*px+cs*z-cam.z;
    const depth=u*forward[0]+v*forward[2]+(py-cam.eye)*forward[1];
    if(depth+rad<=0||Math.abs(u*right[0]+v*right[2])>rad+(depth+rad)*fov)return;
    const {mesh,lamps}=landmark(name);
    B.reserve(mesh.length);
    const dst=B.vertices,src=mesh.vertices;
    let j=B.length;
    for(let i=0;i<mesh.length;i+=10){
      dst[j++]=px+scale*src[i];dst[j++]=py+scale*src[i+1];dst[j++]=z+scale*src[i+2];
      dst[j++]=0;dst[j++]=0;
      dst[j++]=src[i+5];dst[j++]=src[i+6];dst[j++]=src[i+7];dst[j++]=coverage;dst[j++]=0
    }
    B.length=j;
    B.cover=coverage*(name==='light'?.74+.26*cos(t*1.6):1);
    for(const [a,b,c,r,col] of lamps)glow(x+a*scale,y+b*scale,z+c*scale,scale*r,col);
    B.cover=1
  };
  const snow=frost+aurora;
  if(coast>.001){
    runEvery(117,55,(z,i)=>place('light',-38-9*rand(i+847),0,z,1,coast,20));
    runEvery(30.42,19.92,(z,i)=>place('yacht',-55-24*rand(i),-.13+.066*sin(t*1.4+i),z,.44+rand(i+13)*.47,coast,9));
    runEvery(7.21,2.32,(z,i)=>{
      const q=rand(i+447),u=rand(i+82);
      grove(3,10.26+u*1.6,.24,z,6+q*5.7,i,coast);
      if(q>.38)grove(3,16+q,-.07,z-1.42,5+u*6.43,i+63,coast);
      if(q<.26){
        const x=-14-q*13;
        place('islet',x,0,z,1.31,coast,7);
        grove(3,x,-.16,z,4.3+4.1*u,i+22,coast);
        if(i%2===0)grove(3,x-1.11,-.28,z+.98,3.54+u,i+53,coast)
      }
    });
  }
  if(cherry>.001){
    runEvery(129.3,46.6,(z,i)=>place('pagoda',-41-6*rand(i+64),0,z,.97,cherry,20));
    runEvery(32.4,18.3,z=>place('gate',-12.15,-.6,z,1.09,cherry,7));
    runEvery(8.31,3.42,(z,i)=>{
      const u=rand(i+26),q=rand(i+4);
      grove(9,12.41+2*q,ridge(z)-.62,z,4.51+3.44*u,i,cherry);
      if(q<.55)grove(9,-15-8*u,-.83,z,4.12+3.11*q,i+45,cherry);
      if(u>.39)grove(9,-33.5,dunes(z)-.28,z+2,5.32+u*3.11,i+54,cherry);
      place('lantern',10.26,.46,z+1,.89,cherry,3);
      if(i%2===0)place('lantern',-9.78,-.64,z,1.27,cherry,3)
    });
  }
  if(snow>.001){
    runEvery(8.88,4.57,(z,i)=>{
      const v=rand(i+66),u=rand(i+27);
      grove(8,12.44+u*2.56,ridge(z)-.37,z,5.64+4.71*v,i+34,snow);
      if(v>.12)grove(8,19,-.25,z+2,6.13+5.73*u,i+32,snow);
      if(u>.54)grove(8,-13.7-5*v,-.95,z,5+5*v,i+244,frost);
      if(v<.7)grove(8,-34-4*v,dunes(z)-1,z+2.42,9.25+3.98*u,i+92,frost);
      if(v<.64)grove(10,-22-37*u,-.78,z,1.71+3.48*v,i+31,aurora);
      if(u>.6)grove(10,-68-6*u,-.78,z+3.41,6.12+5.06*v,i+73,aurora);
      if(aurora>.001)for(const d of [-1,1])place('icepost',d*4.49,0,z,1,aurora,3)
    });
    if(frost>.001)runEvery(49.8,29.3,(z,i)=>{
      place('lodge',-24-2*rand(i+83),-.91,z,1.22,frost,11);
      if(rand(i)>.34)place('lodge',-33,dunes(z+9)-.47,z+9,.91,frost,9);
    })
  }
  runEvery(3.47,2.12,(z,i)=>{
    const q=rand(i+68),u=rand(i+33);
    if(q>.27)grove(11,4.75+u,.042,z,.32+q*.66,i+731,snow);
    if(u<.7)grove(11,-4.78,.071,z,.29+.57*u,i,snow);
    if(q>.33)grove(4,4.68+q,.01,z,.37+.51*u,i,coast+cherry);
    grove(5,4.76+.4*u,.03,z+.78,.38+.51*q,i+773,cherry+coast);
    if(u<.6)grove(5,-4.51,.049,z,.23+.41*q,i,cherry+coast)
  });
  // Slow, tumbling petals and snow crystals at physical positions in
  // space. Keep the near-camera field clear, even during a camera orbit.
  if(cherry+frost>.001&&!reduce){
    const time=t*.77;
    runEvery(1.47,.9,(z,i)=>{
      if(Math.abs(z)>74||inVault(z))return;
      for(let j=0;j<7;j++){
        const seed=i*7+j,phase=rand(seed+71)*TAU;
        const x=rand(seed+21)*31-17+1.88*sin(time*.89+phase);
        const h=mod(8.7*rand(seed+66)-time*(.34+.42*rand(seed+441)),8.7);
        const [u,v]=at(x,h,z);
        const dx=cs*u-sn*z-cam.x,dz=sn*u+cs*z-cam.z;
        const depth=dx*forward[0]+dz*forward[2]+(v-cam.eye)*forward[1];
        if(depth<7||Math.abs(dx*right[0]+dz*right[2])>depth*fov+1.1)continue;
        const gain=(frost+cherry)*smooth((depth-7)/7)*smooth((70-depth)/22)*smooth(h/.88)*smooth((8.7-h)/.86);
        if(gain<.01)continue;
        const r=.024+.017*rand(seed+33),tilt=time*2.7+phase;
        const a=r*(1.17+.28*cherry)*cos(tilt),b=r*(1.14+.27*cherry)*sin(tilt);
        const shade=[1,.98-.39*cherry,.96-.18*cherry,gain*.78];
        B.quad([u-a,v+b,z-r*.17],[u-b*.5,v-a*.5,z+r*.74],[u+a,v-b,z+r*.17],[u+b*.5,v+a*.5,z-r*.74],shade,null,1,12)
      }
    })
  }
}

// A second set of ridges, closer than the skyline. Terrain, cascade ribbons,
// basalt, the lake, trees and tunnel all share the road camera's depth buffer.
const Valley=(()=>{
  let landscape,waterfalls;
  const swatch=(u,v)=>[u,638+v];
  function bake(ctx,atlas){
    if(atlas){
      // Material swatches from the original palette. Sample the falls separately
      // so their vertical UVs can move without moving the cliff behind them.
      const copy=(x,y,w,h,X,W)=>{
        atlas.drawImage(art.valley,x*1672/1536,y*941/864,w*1672/1536,h*941/864,X,636,W,231)
      };
      copy(1,159,236,255,1,263);
      // Seamless doubled texture for the falling water. Both ends of
      // the tile meet in a mirror, so there is no visible wrap frame.
      for(let j=0;j<4;j++){
        atlas.save();
        atlas.translate(268,636+56*(j+(j&1)));
        atlas.scale(1,j&1?-1:1);
        atlas.drawImage(art.valley,301,346,28,95,0,0,69,56);
        atlas.restore()
      }
      copy(529,359,182,85,340,270);
      copy(334,516,286,148,616,390);
      copy(1256,166,135,123,1010,202);
      copy(1150,265,231,173,1216,307);
      atlas.fillStyle='#100c1e19';atlas.fillRect(0,636,1526,231)
    }
    // Remove nearby features from the fixed skydome. Retain the high clouds,
    // sun, distant peaks and haze as a continuous, high-altitude background.
    const haze=canvas(1536,768),g=haze.getContext('2d');
    g.save();g.translate(528,0);g.scale(-1,1);
    g.drawImage(ctx.canvas,498,0,211,352,0,0,528,354);g.restore();
    g.drawImage(ctx.canvas,488,0,219,352,834,0,703,371);
    // Keep the high cirrus of the original sky except directly above the
    // old conifers. The lower clouds extend behind the new mountain peaks.
    g.globalCompositeOperation='destination-in';
    const veil=g.createLinearGradient(0,0,0,156);
    veil.addColorStop(0,'#0000');veil.addColorStop(.8,'#ffff');veil.addColorStop(1,'#ffff');
    g.fillStyle=veil;g.fillRect(0,0,1536,768);
    g.globalCompositeOperation='source-over';
    const g1=g.createLinearGradient(0,0,0,432);
    for(const [t,col] of [[0,'#1c112515'],[.56,'#3116264a'],[.74,'#553648d9'],[.83,'#493241'],[1,'#27202a']])g1.addColorStop(t,col);
    g.fillStyle=g1;g.fillRect(0,0,1536,768);
    g.globalCompositeOperation='destination-in';
    let grad=g.createLinearGradient(0,0,1536,0);
    for(const [x,c] of [[0,1],[468,1],[514,0],[852,0],[922,1],[1536,1]])grad.addColorStop(x/1536,'rgba(255,255,255,'+c+')');
    g.fillStyle=grad;g.fillRect(0,0,1536,768);
    ctx.drawImage(haze,0,0);
    grad=ctx.createLinearGradient(0,292,0,468);
    for(const [t,col] of [[0,'#7b415600'],[.1,'#7b415600'],[.18,'#8b5158'],[.63,'#7d4942'],[1,'#203735']])grad.addColorStop(t,col);
    ctx.fillStyle=grad;ctx.fillRect(0,292,1536,476)
  }

  // Terrain survey in the valley's local coordinate frame (metres). Contour
  // anchors keep the framing of the original 1536 by 864 postcard at rest.
  const survey=(h,v,z)=>[(h-598)*(z+7.2)/1430,1.61+(405-v)*(z+7.2)/1430,z];
  const tint=(r,g=r,b=r)=>[r/255,g/255,b/255,1];
  function build(){
    const B=new Mesh(24000);
    B.mode=12;
    const rect=(x,y,w,h)=>[swatch(x,y),swatch(x+w,y),swatch(x+w,y+h),swatch(x,y+h)];
    const face=(a,b,c,d,uv,g=0)=>B.quad(a,b,c,d,tint(g),uv,1,11);
    // Filigree on the far ridge, simplified only at the modelling stage.
    function fir([x,y,z],h,seed,color){
      const size=h*(.16+.13*rand(seed+15));
      for(let j=0;j<2;j++){
        const Y=y+h*(.12+j*.35),tip=[x,Y+h*.54,z],r=size*(1-j*.28);
        let ring=[];
        for(let l=0;l<4;l++){
          const a=seed+l*TAU/4;
          ring.push([x+r*cos(a),Y-h*rand(seed+l*84)*.09,z+r*sin(a)])
        }
        for(let l=0;l<4;l++)B.tri(tip,ring[l],ring[(l+1)%4],color,null,.78+.33*rand(seed+l))
      }
    }
    function plant(id,h,v,d,size,seed,gain=1,w=.93){
      const unit=plantMesh(id,seed),i=B.length;
      const p=survey(h,v,d),s=size*(d+7.2)/1430;
      B.add(unit);
      const u=B.vertices;
      for(let k=i;k<B.length;k+=10){
        u[k]=p[0]+u[k]*s*w;u[k+1]=p[1]+u[k+1]*s;u[k+2]=d+u[k+2]*s*w;
        for(let n=5;n<=7;n++)u[k+n]=u[k+n]*gain+(d-44)*.00075;
        u[k+9]=12;
      }
    }
    // Curved ridgelines with receding crests and broken, faceted foreground
    // shelves. Each contour carries groups of firs rooted on its upper face.
    function bluff(points,seed,shade,step,treeH){
      let j=0,prior;
      for(let h=points[0][0];h<points.at(-1)[0];h+=step){
        while(h>points[j+1][0])j++;
        const a=points[j],b=points[j+1],t=(h-a[0])/(b[0]-a[0]);
        const k=seed+h*.337,top=mix(a[1],b[1],t)-rand(k+5)*13-5*sin(h*.032);
        const alpha=smooth(min(h-points[0][0],points.at(-1)[0]-h)/234);
        const d=mix(a[2],b[2],t)+1.4*rand(k);
        const row=[0,.47,1].map((r,i)=>{
          const v=mix(top,496,r);
          const z=d-[0,4+rand(k+7)*4,8+rand(k+34)*5][i];
          const p=survey(h,v,z);
          const u=1016+184*(1-Math.abs(1-mod(h/130,2)));
          let lit=shade+4*rand(k);
          return [p,swatch(u,10+192*r),[lit/255,shade/255,(shade+shade*.41+4)/255,alpha],1,11]
        });
        if(prior){
          B.reserve(120);
          for(let l=0;l<2;l++)for(const p of [prior[l],row[l],row[l+1],prior[l],row[l+1],prior[l+1]])B.vertex(...p)
        }
        if(treeH>0){
          const tall=treeH*(.54+rand(k+8)*.7),x=shade+rand(k+600)*15;
          B.cover=alpha;
          fir(survey(h,top+tall*.37,d),tall*d/1430,k,tint(31+x,29+x,29+x*1.44));B.cover=1
        }
        prior=row
      }
    }
    bluff([[-812,72,160],[-55,155,164],[355,244,154],[489,343,148],[578,382,162]],110,21,10,42);
    bluff([[720,368,165],[930,310,149],[1008,290,152],[1202,189,159],[1375,93,144],[1630,104,161],[2310,112,159]],530,21,10,46);
    bluff([[776,394,128],[912,339,121],[1026,298,114],[1160,251,109],[1380,168,122],[1556,104,114],[2260,183,120]],260,9,13,72);
    // Alluvial fan inclines towards the city and ends at the near shore.
    const ledges=[[343,142],[362,119],[371,104],[394,91],[399,76],[432,61],[441,57],[449,56]];
    let last;
    const floorRows=[];
    for(let h=250;h<=1180;h+=24){
      const line=ledges.map(([y,z],i)=>{
        const lift=sin(h*.014+i*1.21)*5+sin(h*.045-i*.28)*3+rand(h+i)*3;
        const q=survey(h,y+lift+smooth((h-879)/196)*i*11,z+3*sin(h*.021-i));
        const u=342+259*(1-Math.abs(1-mod(h/231,2)));
        return [q,swatch(u,2+31*i),tint(8-i*2,4-i*2,3-i*2),1,11]
      });
      if(last){
        B.reserve(420);
        for(let i=0;i<7;i++)for(const p of [last[i],line[i],line[i+1],last[i],line[i+1],last[i+1]])B.vertex(...p)
      }
      floorRows.push(line);
      last=line
    }
    // The stems meet the same triangles that define the ground under them.
    function ground(h,z){
      const frac=(h-250)/24,j=floor(frac),f=frac-j;
      const at=(i,k)=>mix(floorRows[j][i][0][k],floorRows[j+1][i][0][k],f);
      let i=1;
      while(i<7&&at(i,2)>z)i++;
      return mix(at(i-1,1),at(i,1),clamp((at(i-1,2)-z)/(at(i-1,2)-at(i,2))))
    }
    function oasis(x,z,r){
      const y=ground(x,z);
      const u=(x-598)*(z+7.2)/1430;
      const point=(a,d)=>{
        const offset=d*r*cos(a);
        return [u+offset,y+.047+.04*d*sin(a),z+d*r*sin(a)]
      };
      for(let j=0;j<7;j++){
        const a=j*TAU/7,b=(j+1)*TAU/7;
        B.tri(point(a,1),point(b,1),point(a,0),[.11,.072,.054,.4]);
        if(r<.45){
          B.tri(point(a,.8),point(b,.8),[u+r*cos(a)*.35,y+r*(.61+rand(7*j+x)),z],'#493a25',null,.82+.39*rand(j+x))
        }
      }
      return 405+(1.61-y+.058)*1430/(z+7.2)
    }
    for(let j=0;j<34;j++){
      const x=510+407*rand(j+34),z=69+44*rand(j*3+71);
      oasis(x,z,.13+.27*rand(j))
    }
    // Deep water below the moving near shore. Low outcrops break up the
    // specular streaks on the river, reflecting the cool cliff shadows.
    for(let i=-3;i<3;i++)for(let j=0;j<4;j++){
      const x=27*i,z=15+16*j;
      const p=(u,v)=>[x+27*u,-.47,z+16*v];
      const y=j%2?220:1,h=j%2?-219:219;
      const uv=rect(i%2?999:620,y,i%2?-379:379,h);
      B.reserve(60);
      for(const k of [0,1,2,0,2,3]){
        const v=p(+(k===1||k===2),+(k<2));
        const alpha=smooth((81-Math.abs(v[0]))/32)*smooth((80-v[2])/18)*smooth((v[2]-14)/16);
        B.vertex(v,uv[k],[0,.016,.026,alpha],1,11)
      }
    }
    // Forested, dark eastern bank, splayed in front of the sand.
    bluff([[737,480,72],[891,379,62],[955,345,64],[1060,376,73],[1199,339,92],[1280,292,98],[1480,226,75],[2010,174,75]],878,-4,18,51);
    // The stone headwall uses its own masonry UVs. Compress the surrounding
    // bank behind the bore to make room for the interior rings.
    function portal(){
      const X=1274,Y=387,R=64,z=70;
      const uv=(x,y)=>swatch(1216+(x-1150)*307/231,(y-265)*231/173-2);
      const center=survey(X,Y,z),scale=(z+7.2)/1430;
      const ring=(a,r,depth)=>{
        const x=X+r*cos(a),y=Y-r*sin(a);
        return [[center[0]+(x-X)*scale+.56*depth,center[1]-(y-Y)*scale,z+depth],uv(x,y)]
      };
      const put=(a,b,c,d,g)=>face(a[0],b[0],c[0],d[0],[a[1],b[1],c[1],d[1]],g);
      for(let j=0;j<16;j++){
        const a=j*TAU/32,b=(j+1)*TAU/32;
        put(ring(a,68,-.08),ring(b,68,-.08),ring(b,97,0),ring(a,97,0),rand(j+40)*7-3);
        put(ring(a,97,0),ring(b,97,0),ring(b,112,3.8),ring(a,112,3.8),-12);
        put(ring(a,63,.17),ring(b,63,.17),ring(b,68,-.08),ring(a,68,-.08),-5);
        for(let k=0;k<6;k++){
          const r0=R-5*k,r1=R-5*(k+1),d=k*1.76;
          put(ring(a,r0,d),ring(b,r0,d),ring(b,r1,d+1.76),ring(a,r1,d+1.76),k%2?4:-3)
        }
      }
      const flat=(x,y,d)=>[[center[0]+(x-X)*scale+.56*d,center[1]-(y-Y)*scale,z+d],uv(x,y)];
      for(let sign of [-1,1]){
        const left=X+sign*64,right=X+sign*97;
        put(flat(left,Y,0),flat(right,Y,0),flat(right,436,0),flat(left,436,0),0);
        const rail=(j,y)=>flat(X+sign*(64-j*5),y,1.76*j);
        for(let j=0;j<6;j++)put(rail(j,Y),rail(j+1,Y),rail(j+1,428),rail(j,428),j%2?3:-3)
      }
      put(flat(X-34,Y-34,10.56),flat(X+34,Y-34,10.56),flat(X+34,Y+41,10.56),flat(X-34,Y+41,10.56),6);
      put(flat(X-63,423,-.1),flat(X+63,423,-.1),flat(X+34,417,10.56),flat(X-34,417,10.56),3)
    }
    portal();
    // Basalt shelves. The stream falls in front of the cleft in the rock.
    const cliffs=[[-560,134,48],[-55,117,43],[45,141,42],[147,187,45],[216,188,47],[238,242,56],[268,243,58],[315,255,59],[345,266,51],[389,294,53],[416,335,54],[490,393,60],[586,470,69]];
    let prior;
    for(let j=1;j<cliffs.length;j++){
      const [x0,y0,z0]=cliffs[j-1],[x1,y1,z1]=cliffs[j];
      const n=Math.ceil((x1-x0)/30);
      for(let k=0;k<=n;k++){
        if(j>1&&k===0)continue;
        const x=mix(x0,x1,k/n),y=mix(y0,y1,k/n)-rand(x)*10,z=mix(z0,z1,k/n);
        const row=[0,.25,.27,.54,.56,.81,.82,1].map((r,i)=>{
          const level=mix(y,470+14*sin(.014*x),r)+4*rand(x+i);
          const d=z+rand(x+i)*1.1-[0,1,2.4,2.5,4,4.2,5.1,5.8][i];
          const u=4+250*(1-Math.abs(1-mod(x/190,2)));
          const k=(i%2===0?2:-4)+rand(x)*6+z*.41-22;
          return [survey(x,level,d),swatch(u,5+215*r),[k/255,k/255,(k+1)/255,smooth((x+555)/398)],1,11]
        });
        if(prior){
          B.reserve(420);
          for(let i=0;i<7;i++)for(const p of [prior[i],row[i],row[i+1],prior[i],row[i+1],prior[i+1]])B.vertex(...p)
        }
        if((x<216||x>319)&&x>-220&&x<495)fir(survey(x,y+26,z),z*(32+rand(x+72)*51)/1430,x,tint(35,34,32));
        prior=row
      }
    }
    // Ground the rocks and tree roots in individual sloping outcrops.
    const shoal=(x,y,d,width,h,seed,color)=>{
      const center=survey(x,y-h,d);
      const n=11;
      const p=j=>{
        const a=TAU*j/n;
        const k=.74+.34*rand(j+seed);
        return survey(x+cos(a)*width*k,y+4*rand(j*3+seed),d+sin(a)*width*k*.025)
      };
      const crown=j=>{
        const q=p(j),k=.53+.29*rand(j*7+seed);
        return [mix(center[0],q[0],k),mix(center[1],q[1],rand(seed+j)*.31),mix(center[2],q[2],k)]
      };
      for(let j=0;j<n;j++){
        const a=j,b=(j+1)%n;
        B.quad(p(a),p(b),crown(b),crown(a),color,null,.52+.48*rand(j+seed));
        B.tri(crown(a),crown(b),center,color,null,.85+.44*rand(j*4+seed))
      }
    };
    for(let i=0;i<46;i++){
      const left=i<17,h=left?373+176*rand(i):904+251*rand(i);
      const d=(left?43:48)+6*rand(i+88);
      shoal(h,456+rand(i+31)*16,d,19+rand(i+1)*38,19+24*rand(i+53),i,left?'#23271f':'#323223')
    }
    for(let i=0;i<25;i++){
      const x=205+rand(i+113)*211,d=40+rand(i+17)*7;
      shoal(x,479,d,8+rand(i+67)*13,7+14*rand(i+4),i,'#332f31')
    }
    for(let i=0;i<18;i++){
      const h=538+rand(190+i)*394;
      shoal(h,449+rand(i+52)*7,55,5+rand(i+179)*14,12+rand(i+99)*7,i,'#544833')
    }
    function pine(x,y,d,H,seed){
      const [u,v,w]=survey(x,y,d),h=H*(d+7.2)/1430;
      const r=h*.014;
      B.box(u,v+h*.41,w,r*2,h*.85,r*2,'#35231d');
      for(let i=0;i<11;i++){
        const a=seed+i*.61,level=.22+i*.069;
        const mid=[u,v+h*(level+.096),w];
        const radius=h*(.216-.016*i)*(.79+.28*rand(seed+i*3));
        const ring=[];
        for(let l=0;l<14;l++){
          const theta=a+TAU*l/14;
          const dist=radius*(l%2?.57:.83+.26*rand(seed+i*9+l));
          ring.push([u+dist*cos(theta),v+h*(level+rand(l+i*3)*.033-.028*(l%2===0)),w+dist*sin(theta)])
        }
        for(let l=0;l<14;l++){
          const gain=.7+.24*rand(seed+i+l)+.44*max(0,cos(a+TAU*l/14));
          B.tri(mid,ring[l],ring[(l+1)%14],l%2?'#2a2a1e':'#22231b',null,gain)
        }
      }
    }
    pine(439,456,44,313,3);
    plant(0,375,345,53,117,5,.88,.69);
    plant(0,499,435,49,121,7,.9,.72);
    pine(974,454,56,226,1);
    pine(1023,450,57,177,3);
    pine(936,451,53,193,5);
    pine(1416,441,52,256,2);
    plant(1,1521,392,59,308,4,.72,.74);
    plant(3,728,oasis(728,65,.66),65,79,34,.85);
    plant(3,837,oasis(837,65,.81),65,124,7,.75,.77);
    plant(2,788,oasis(788,58,.68),58,74,15,.58,1.1);
    plant(2,763,oasis(763,59,.5),59,54,33,.58);
    plant(2,865,oasis(865,58,.45),58,38,9,.78);
    landscape=B;
    waterfalls=new Mesh(1800);
  }
  // Curving foothills wrap all the way around the bearing of the car.
  // Cache small sectors so the reverse and side views cost only as much as
  // the normal view and every pass through a sector sees the same relief.
  const ranges=[];
  function hills(scene,sector){
    const C=new Mesh(680);C.mode=12;
    const forest=scene<=1,desert=scene===3;
    const sections=24,count=24*sections;
    const profile=i=>{
      const j=mod(i,count),a=TAU*j/count;
      const broad=.5+.24*sin(9*a)+.11*sin(26*a)+.15*cos(6*a);
      const r=129+14*sin(7*a+.5)+3*cos(18*a);
      const h=forest?2.3+8*broad+rand(j+3)*1.6:
        desert?1+9*broad:2+10*broad+(broad>.62?3.7:0)+rand(j+5)*.8;
      const p=(u,v)=>[u*sin(a),v,u*cos(a)];
      const lip=rand(j+8)*(desert?.031:.1);
      return [p(r,h),p(r-5+2*cos(a*14),h*(.62+lip)),p(r-10,h*(.46-lip)),p(r-20,-8)]
    };
    const colors=forest?[[4,1,16],[2,-1,14],[-7,-5,2]]:
      desert?[[24,4,-3],[3,0,-1],[-18,-9,-6]]:[[35,15,14],[30,11,15],[15,9,10]];
    const uv=(j,y)=>{
      const u=1-Math.abs(1-mod(j/19.2,2)),v=clamp((16-y)/24);
      return forest?swatch(1014+u*194,9+198*v):
        desert?swatch(377+u*184,110+55*v):[28+u*570,223+254*v]
    };
    for(let j=sector*sections;j<(sector+1)*sections;j++){
      const p=profile(j),q=profile(j+1),a=j*TAU/count;
      C.cover=scene===0?smooth((.826-cos(a))/.21)*.75:(forest?.83:.79);
      if(C.cover<.002)continue;
      for(let k=0;k<3;k++){
        const slope=clamp(.5+(p[0][1]-q[0][1])*.21);
        const gain=(slope-.5)*12+rand(j+k*15)*3;
        const col=colors[k].map(x=>(x+gain)/255);
        const pt=(i,r,index)=>{
          const a=index===3?0:1;
          C.vertex(r[index],uv(i,r[index][1]),[...col,a],1,11)
        };
        C.reserve(60);
        pt(j,p,k);pt(j+1,q,k);pt(j+1,q,k+1);
        pt(j+1,q,k+1);pt(j,p,k+1);pt(j,p,k)
      }
      if(!forest)continue;
      const [x,y,z]=p[0],h=2+5*rand(j+72),w=h*.32;
      for(let k=0;k<4;k++){
        const end=l=>[x+cos(l*TAU/4)*w,y-1.6,z+sin(l*TAU/4)*w];
        C.tri(end(k),end(k+1),[x,y+h,z],'#302932',null,.84+rand(j+3+k)*.28)
      }
    }
    return C
  }
  function draw(B,cam,frame){
    const a=frame.yaw+.576,s=sin(a),c=cos(a);
    const rel=cam.yaw-a;
    const attach=(mesh,x,z,alpha)=>{
      const start=B.length;B.add(mesh);
      const v=B.vertices;
      for(let i=start;i<B.length;i+=10){
        const u=v[i]+x,w=v[i+2]+z;
        v[i]=u*c-w*s;v[i+2]=u*s+w*c;
        v[i+1]-=frame.y*.12;
        v[i+8]*=alpha
      }
    };
    const cutoff=Math.cos(Math.atan(max(cam.cx,cam.W-cam.cx)/cam.focal)+.56);
    for(let k=0;k<4;k++){
      const w=drive.weights[k];
      if(w<.001)continue;
      for(let n=0;n<24;n++){
        if(cos(rel+(n+.5)*TAU/24)<cutoff)continue;
        const key=k*24+n,sector=ranges[key]||(ranges[key]=hills(k,n));
        attach(sector,6.6*sin(m*.01)-frame.x*.15,5*sin(m*.007),w)
      }
    }
    const alpha=drive.weights[0];
    if(alpha<.001)return;
    // With ultrawide viewports the arm of the river remains visible
    // well after an ordinary portrait camera has turned away.
    if(cos(rel)<-.84&&cam.W/cam.focal<1.6)return;
    if(!landscape)build();
    const x=3.4*sin(m*.0085)-frame.x*.042,z=4.8*sin(.0085*m);
    // A single rigid transform for the entire valley. The changing view
    // gives true parallax between ridges without distorting silhouettes.
    attach(landscape,x,z,alpha);
    const water=waterfalls.clear();
    const point=(k,j)=>{
      const y=239+k*219,f=j/7;
      const width=17+15*smooth(k*4)+13*k*k;
      const u=254+f*width+23*(1-Math.exp(-6*k))+.7*sin(j+k*18);
      return survey(u,y,55-8.2*Math.sqrt(k)+.6*sin(8*f)+.4*cos(11*f))
    };
    for(let i=0;i<7;i++){
      const u=271+8*i,g=.67+.36*rand(i*118);
      const gain=12*sin(2*i+1)+7;
      const glow=tint(gain*g,gain*g,(gain+2)*g);
      for(let j=0;j<8;j++){
        const k0=j/8,k1=(j+1)/8;
        const y=mod(42*j-t*142,112),v=y+42;
        water.quad(point(k0,i),point(k0,i+1),point(k1,i+1),point(k1,i),glow,
          [swatch(u,y),swatch(u+8,y),swatch(u+8,v),swatch(u,v)],1,11);
      }
    }
    for(let j=0;j<150;j++){
      const r=rand(j+10),s=mod(r+t*(.92+rand(j+112)),1);
      const x=295+rand(j+71)*25+sin(j*3.2)*s*64,y=457-92*s*(1-s)*rand(j+60)+s*15;
      const d=46.3-s*rand(j+4)*7,w=2+rand(j+47)*8;
      water.tri(survey(x-w,y,d),survey(x,y-w,d),survey(x+w,y+2,d),[.69,.75,.8,(1-s)*.4],null,1,12)
    }
    // Disturb the waterfall reflection and the light trail along the
    // river. These lie in the water plane, so they foreshorten in orbit.
    for(let i=0;i<123;i++){
      const bright=i<62,base=bright?-11.6:36.4;
      const p=rand(i+499),r=rand(i+78)-.5;
      const z=bright?45-16*p:68-17*p;
      const w=.08+.9*rand(i+718),x=base*(z+7.2)/(bright?54:77)+r*4.6+.2*sin(t*2+i);
      const a=(1-p)*(.39+.17*sin(4*t+i))*(.8-Math.abs(r));
      const color=bright?[.59,.66,.72,a]:[.86,.24,1,a];
      water.quad([x-w,-.418,z],[x+w,-.418,z],[x+w*.7,-.418,z+.29],[x-w,-.418,z+.29],color,null,1,12)
    }
    attach(water,x,z,alpha)
  }
  return {draw,bake}
})();
