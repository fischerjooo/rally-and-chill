'use strict';
// The seat is 455 mm off the centreline and 352 mm aft of the car origin.
// The road and cockpit share a camera and depth buffer, including on the
// software renderer. The exterior model and its occupants are culled here.
const Cockpit=(()=>{
  function lens(dt,instant){
    const W=view.width,H=view.height,ratio=W/H,landscape=smooth((ratio-.68)/.97);
    look.yaw=Math.PI;look.tilt=0;
    look.magnification=mix(look.magnification,look.zoom,instant||drive.pause||reduce?1:1-Math.exp(-dt*12));
    const bump=reduce?0:.0023*sin(t*4.8)+.0012*sin(t*13);
    const eye=1.145+(carModel?.lift||0)+bump,cy=H*mix(.48,.422,landscape),cx=W*.5;
    const night=drive.weights[4]+drive.weights[5]+.89*drive.weights[9];
    const burst=reduce?0:.05*smooth(drive.burst/.9)*smooth((2.4-drive.burst)/.25);
    const focal=min(.85*H,1.22*W)*(1-burst)*look.magnification;
    const uni=[[-1,0,0,0],[0,1,0,1-2*cy/H],[0,0,-1,.352],[2*focal/W,2*focal/H,eye,m],
      [night,drive.weights[5],drive.weights[1],0],[t,reduce?0:drive.style,0,0]];
    return {cockpit:true,uni,unit:H/864,W,H,cx,cy,focal,ratio,landscape,ct:1,st:0,
      yaw:Math.PI,x:0,z:.352,eye,focusX:.5,focusY:.52}
  }

  // Bake three instrument faces once into an unused band of the car atlas.
  const faces=[[164,1298,1],[110,1823,.725],[244,1976,.493]];
  function dials(g){
    for(let i=0;i<3;i++){
      const [x,y,size]=faces[i];
      g.save();g.translate(x,y);g.scale(size,size);
      g.fillStyle='#100f18';g.fillRect(-134,-134,268,268);
      g.textAlign='center';g.textBaseline='middle';
      for(let j=0;j<=40;j++){
        const a=(j/40-.5)*4.52;
        g.fillStyle=j>=34?'#ff6648':j%5?'#759483':'#c5f8c5';
        g.save();g.rotate(a);g.fillRect(-2,-111,j%5?2.5:5,j%5?9:22);g.restore();
        if(!(j%5)){
          g.font='bold 17px monospace';
          g.fillText(String(i===0?j/5:i===1?j*6:j/2),76*sin(a),-76*cos(a))
        }
      }
      g.fillStyle='#a5d6bd';g.font='bold 16px monospace';
      g.fillText(['RPM x1000','km/h','BOOST'][i],0,46);
      g.fillStyle='#ffc170';g.fillRect(-15,68,30,4);g.restore()
    }
  }

  function draw(cam,B){
    const {W,H,cy,focal,eye,z,ratio:r}=cam;
    const half=r/2,k=H/focal,hy=cy/H,s=min(1,r*1.43);
    const model=chassisId(Trip.data);
    const [sun,body,shade,sill]=paintShop[factoryPaint(Trip.data,model)];
    const night=cam.uni[4][0],violet=drive.weights[5],pulse=.5+.5*cos((m-1.6)*.349066);
    const warm=1-.29*night+.19*night*pulse;
    const dark='#100f17',black='#080911',rim='#322b39';
    // Fit the near instruments to narrow windscreens without narrowing
    // the wheel or stretching the dials. Optical zoom affects the road.
    const point=(x,y,d)=>[-x*k*d,eye+(hy-y)*k*d,z-d];
    const plane=(x,y,w,h,d,c,lit=1)=>B.quad(point(x,y,d),point(x+w,y,d),
      point(x+w,y+h,d),point(x,y+h,d),c,null,lit);
    const slope=(l,r,top,bot,d1,d2,c,lit=1)=>B.quad(point(l,top,d1),point(r,top,d1),
      point(r,bot,d2),point(l,bot,d2),c,null,lit);
    // Painted bonnet, raised headlamp covers, scoop and wiper arms.
    const bonnet=min(.6,hy+.158),nose=min(.87,half*1.34);
    B.quad(point(-nose*.28,bonnet,2.4),point(nose*.68,bonnet,2.4),
      point(nose*1.34,.69,1.07),point(-nose*.55,.69,1.07),'rally',
      [[2042,848],[1542,848],[1542,521],[2042,521]],warm*.81);
    if(!model)for(const dir of [-1,1]){
      const x=nose*(.20+dir*.367);
      slope(x-.074*s,x+.074*s,bonnet-.012,bonnet+.004,2.35,2.15,sun,warm*.93);
      slope(x-.074*s,x+.074*s,bonnet+.004,bonnet+.036,2.15,1.86,shade,warm*.75)
    }
    const vent=nose*.23;
    slope(vent-.077,vent+.078,bonnet+.008,bonnet+.03,1.99,1.68,body,warm*1.17);
    slope(vent-.077,vent+.078,bonnet+.03,bonnet+.047,1.68,1.6,sill,warm);
    for(let i=0;i<3;i++)plane(vent-.059,bonnet+.032+i*.005,.118,.0027,1.58,black);
    const rain=Service.event();
    const sweep=rain?.kind==='rain'&&!reduce?
      smooth(min(rain.left,rain.duration-rain.left))*(.5-.5*cos(t*5.25)):0;
    for(let side of [-1,1]){
      const x=side*min(.32,half*.49),a=.052+sweep*1.22;
      const blade=(v,w)=>point(x+.135*s-v*cos(a)-w*sin(a),.657-v*sin(a)+w*cos(a),1.02);
      B.quad(blade(-.05*s,-.022),blade(.44*s,-.022),blade(.44*s,-.014),blade(-.05*s,-.014),black);
      B.quad(blade(.133*s,-.017),blade(.145*s,-.017),blade(-.012,.003),blade(.012,.006),rim)
    }
    // Raked A-pillars, rubber weather strips, painted roll cage and visor.
    plane(-half,-.05,r,.124,.28,dark);
    slope(-half,half,.074,.086,.28,.35,'#594252',warm);
    slope(-half,half,.086,.096,.35,.37,'#1c1524');
    const pillar=min(.158,half*.187);
    for(const side of [-1,1]){
      function strip(a,b,c,lit=1){
        const edge=(f,y,d)=>point(side*(half-f*pillar+(y-.10)*.46*pillar),y,d);
        B.quad(edge(a,.062,.27),edge(b,.062,.27),edge(b,.685,.84),edge(a,.685,.84),c,null,lit)
      }
      strip(-.5,.13,black);
      strip(.13,.46,shade,warm*.7);strip(.46,.60,sun,warm*.82);strip(.6,.81,body,warm*.65);
      strip(.81,1.14,rim);strip(1.14,1.21,'#534451',warm);strip(1.21,1.26,black)
    }
    slope(-half,half,.642,.70,.9,.76,'#42303a',warm);
    slope(-half,half,.70,.754,.76,.69,'#29202c',warm);
    plane(-half,.754,r,.41,.69,dark);
    plane(-half,.742,r,.007,.684,violet>.4?'#a564dd':'#88565a',warm);
    // Louvred vents and a bank of backlit toggle switches.
    for(const side of [-1,1]){
      const x=side*.45-.096;
      plane(x-.008,.762,.208,.111,.665,rim);plane(x,.769,.192,.097,.656,black);
      for(let j=0;j<5;j++)plane(x+.007,.783+j*.015,.178,.005,.65,'#564652',warm);
      for(let j=0;j<5;j++){
        const u=x+j*.04;
        plane(u,.878,.032,.045,.66,rim);plane(u+.004,.883,.024,.030,.645,'#181720');
        plane(u+.007,.887,.018,.006,.64,j===0?'#ff7052':j<3?'#98c89d':'#5f5966')
      }
    }
    const hub=.682+.21*s;
    // Raised binnacle with a recessed dial cluster.
    const Y=hub-.122*s;
    for(const [w,h,d,col] of [[.285,.123,.67,'#58434b'],[.282,.117,.65,rim],[.268,.096,.63,black]]){
      const x=w*s,y=Y-h*s;
      B.quad(point(-x*.77,y,d),point(x*.77,y,d),point(x,Y,d),point(-x,Y,d),col,null,warm);
      plane(-x,Y,x*2,.4,d,col,warm)
    }
    for(let i=0;i<3;i++){
      const radius=(i===2?.044:.068)*s,x=[-.111,.036,.16][i]*s;
      const [tx,ty,scale]=faces[i];
      const p=(a,r,d)=>point(x+r*sin(a),Y-r*cos(a),d);
      for(let j=0;j<24;j++){
        const a=j*TAU/24,b=a+TAU/24;
        B.quad(p(a,radius,.58),p(b,radius,.58),p(b,radius*1.067,.606),p(a,radius*1.067,.606),
          '#978391',null,.51+.32*cos(a));
        const uv=A=>[tx+119*scale*sin(A),ty-119*scale*cos(A)];
        B.tri(p(a,radius,.58),p(b,radius,.58),p(a,0,.58),'rally',[uv(a),uv(b),[tx,ty]])
      }
      const boost=Trip.data.boost>0||drive.burst>0;
      const value=i===0?drive.speed/188+(boost?.11:0):i===1?drive.speed/240:boost?.86:Trip.data.charge/160;
      const a=(clamp(value)-.5)*4.52;
      B.tri(p(a,radius*.92,.566),p(a+1.86,radius*.075,.566),p(a-1.86,radius*.075,.566),'#ff682e');
      plane(x-.004,Y-.004,.008,.008,.56,'#ecdbab')
    }
    // Wheel-local xyz are rotated about a tilted steering column before
    // projection. Positive lock turns the yellow centre tape to the left.
    const angle=cam.steering*.52,c=cos(angle),sn=sin(angle),u=.402*k*s;
    function wheel(x,y,b=0){
      const X=c*x-sn*y,Y=c*y+sn*x;
      return [-X*u,eye+(hy-hub)*k*.402+.983*Y*u+.186*b*u,z-.402-.186*Y*u+.983*b*u]
    }
    const radial=(a,r,b)=>wheel(r*sin(a),r*cos(a),b);
    const ring=(a,b,r1,r2,z1,z2,col,light)=>B.quad(radial(a,r1,z1),radial(b,r1,z1),radial(b,r2,z2),radial(a,r2,z2),col,null,light);
    for(let i=0;i<40;i++){
      const a=TAU*(i-.5)/40,b=TAU*(i+.5)/40,light=.88+.35*cos(a-angle);
      ring(a,b,.203,.212,0,.014,i?dark:'#b8773b',light);
      ring(a,b,.212,.232,.014,.017,i?'#241f2b':'#ffce64',light);
      ring(a,b,.232,.241,.017,.007,i?'#4b4049':'#fff0a1',light);
      ring(a,b,.241,.245,.007,-.009,i?'#201e2b':'#b9813c',light);
      ring(a,b,.065,.037,.025,.033,'#615760',light);
      ring(a,b,.037,0,.033,.036,dark,light);
      if(!(i%5))ring(a-.045,a+.045,.045,.051,.035,.035,'#d7c6a9',1)
    }
    for(let a of [1.50,Math.PI,-1.50]){
      ring(a-.111,a+.111,.206,.055,.003,.022,'#625566',warm);
      ring(a-.075,a+.075,.17,.088,.012,.025,'#241f2b',warm)
    }
    B.quad(wheel(-.023,.008,.04),wheel(.023,.008,.04),wheel(.023,-.008,.04),wheel(-.023,-.008,.04),'#dfa63e');
    // Both wrists follow their grip. Interpolate from the moving cuff to
    // an elbow below the dash so the sleeves never drift off the hands.
    for(const side of [-1,1]){
      const a=side*1.31;
      const grip=(f,r,b)=>radial(a+side*f,r,b);
      const thumb=grip(-.15,.184,.023);
      const cuff=grip(.23,.227,.084);
      const elbow=point(side*.365,1.21,.17);
      const mix3=(p,q,f)=>p.map((v,i)=>mix(v,q[i],f));
      const arm=(fraction,r)=>{
        const centre=mix3(cuff,elbow,fraction);
        const dx=elbow[0]-cuff[0],dy=elbow[1]-cuff[1],dz=elbow[2]-cuff[2];
        const n=Math.hypot(dx,dy),len=Math.hypot(dx,dy,dz);
        const line=[dy/n,-dx/n,0],up=[dx*dz/(len*n),dy*dz/(len*n),-n/len];
        return Array.from({length:8},(_,i)=>centre.map((v,j)=>v+r*u*(line[j]*cos(i*TAU/8)+up[j]*sin(i*TAU/8))))
      };
      let prev=arm(0,.039);
      for(const [f,r,col] of [[.06,.044,'#242334'],[.11,.048,'#393446'],[.14,.049,'#bb8950'],
          [.18,.052,'#191a2d'],[.23,.057,'#39405f'],[.27,.055,'#2d3455'],[1,.066,'#363e62']]){
        const next=arm(f,r);
        for(let j=0;j<8;j++){
          const b=(j+1)%8;
          B.quad(prev[j],next[j],next[b],prev[b],col,null,warm*(.79+.31*cos(j*TAU/8)))
        }
        prev=next
      }
      // The glove pad wraps over the rim. Four padded fingers close around
      // the far edge and the thumb hooks around the inner edge.
      const palm=grip(.065,.22,.067);
      const base=arm(.025,.038);
      for(let j=0;j<8;j++)B.tri(base[j],base[(j+1)%8],palm,'#2a2a3b');
      for(let j=0;j<4;j++){
        const f=(j-2)*.108;
        const finger=(q,z)=>grip(f+q,.252+.011*sin(z*Math.PI),.038-.064*z);
        const p=grip(f,.207,.054),q=grip(f+.108,.207,.054);
        B.quad(p,q,finger(.108,.025),finger(0,.025),'#49465a',null,warm);
        B.tri(palm,p,q,'#383647',null,warm);
        B.tri(palm,finger(.108,.025),finger(0,.025),'#424257',null,warm);
        B.quad(finger(0,.025),finger(.108,.025),finger(.098,.45),finger(.009,.45),'#343245',null,warm);
        B.quad(finger(.009,.45),finger(.098,.45),finger(.098,1),finger(.009,1),'#222132',null,warm)
      }
      B.quad(grip(-.21,.207,.054),palm,cuff,grip(.145,.192,.069),'#343346',null,warm);
      B.quad(grip(-.21,.207,.054),grip(-.28,.197,.028),thumb,grip(.145,.192,.069),'#514d60',null,warm);
      B.quad(thumb,grip(-.11,.178,.004),grip(.15,.177,.024),grip(.145,.192,.069),'#292637',null,warm);
      B.quad(grip(-.04,.24,.059),grip(-.04,.21,.062),grip(.04,.21,.074),grip(.04,.24,.071),'#cdc5ad',null,warm)
    }
  }
  return {lens,draw,dials}
})();
