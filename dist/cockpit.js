'use strict';
// The cabin is in metres. Origin at the driver's seat, X to the driver's
// right, Y above ground, D towards the bonnet. The course camera already
// applies the 455 mm seat offset. The same perspective and depth test apply
// to the road, mirrors, steering column, hands and dashboard.
const Cockpit=(()=>{
  const home=.352;
  let pan=0,tilt=0,drag=null,dx=0,dy=0;
  const racing=()=>Rally.running();
  let yawRate=0,handRate=0;
  function center(){pan=tilt=dx=dy=yawRate=handRate=0;drag=null}
  // Analytic critically damped response. A discontinuous shoulder impulse
  // or a digital direction change cannot instantly reverse the driver's
  // hands or head. Physical contact and wheel inputs stay unfiltered.
  function follow(heading,lock,h,race=false){
    const freq=race?19:17,e=Math.exp(-freq*h);
    const delta=steer.heading-heading,v=yawRate+freq*delta;
    yawRate=(yawRate-h*freq*v)*e;
    steer.heading=heading+(delta+h*v)*e;
    const k=race?26:21,f=Math.exp(-k*h);
    const angle=steer.wheel-lock,w=handRate+k*angle;
    handRate=(handRate-h*k*w)*f;
    steer.wheel=lock+(angle+h*w)*f
  }
  function glance(x,y){
    drag=pointer;
    dx=.83*Math.tanh(x*3.3);
    dy=.39*Math.tanh(-y*4)
  }
  function lens(dt,instant){
    const W=view.width,H=view.height,ratio=W/H,landscape=smooth((ratio-.68)/.97);
    const race=racing(),moving=!reduce&&!drive.pause&&!Rally.state?.paused,held=drag&&pointer===drag&&!race;
    const stick=GamepadInput.gaze;
    const glancing=!race&&driving()&&(stick.x||stick.y);
    const rate=instant||reduce?1:1-Math.exp(-dt*(held||glancing?18:7));
    // Look into the next bend rather than chasing each small wheel input.
    // Heading contributes to the projected road already.
    const bend=trackFrame(m).yaw-trackFrame(m+(race?15:21)).yaw;
    const gaze=moving?(race?.006*steer.wheel+.048*Math.tanh(2*bend):smooth(t)*bend*.58):0;
    const dive=race&&moving?-.31*Rally.state.pitch:0;
    pan=mix(pan,held?dx:glancing?-.78*stick.x:gaze,rate);
    tilt=mix(tilt,held?dy:glancing?.34*stick.y:dive,rate);
    const yaw=look.yaw=Math.PI+pan,ct=cos(tilt),st=sin(tilt),c=cos(yaw),s=sin(yaw);
    look.tilt=tilt;
    look.magnification=mix(look.magnification,look.zoom,instant||!moving?1:1-Math.exp(-dt*12));
    const bump=moving?.0016*sin(t*2.7):0;
    const lift=carModel?.lift||0;
    const eye=1.145+lift+bump+(race?.043:0),cy=H*mix(.457,.392,landscape),cx=W*.5;
    const night=drive.weights[4]+drive.weights[5]+.89*drive.weights[9];
    const burst=moving?.05*smooth(drive.burst/.9)*smooth((2.4-drive.burst)/.25):0;
    const focal=min(.691*H,1.045*W)*(1-burst)*look.magnification;
    const radius=home;
    const uni=[[c,0,s,0],[-s*st,ct,c*st,1-2*cy/H],[-s*ct,-st,c*ct,radius],[2*focal/W,2*focal/H,eye-st*radius,m],
      [night,drive.weights[5],drive.weights[1],0],[t,0,0,0]];
    return {cockpit:true,uni,unit:H/864,W,H,cx,cy,focal,ratio,landscape,ct,st,lift,
      yaw,x:s*ct*radius,z:-c*ct*radius,eye,focusX:.5,focusY:.52}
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
    const model=chassisId(Trip.data);
    const [sun,body,shade,sill]=paintShop[factoryPaint(Trip.data,model)];
    const night=cam.uni[4][0],violet=drive.weights[5],pulse=.5+.5*cos((m-1.6)*.349066);
    const warm=1-.28*night+.19*night*pulse;
    const dark='#100f17',black='#080911',rim='#322b39';
    const race=racing(),lock=race?steer.wheel:cam.steering||0;
    const speed=race?Rally.state.speed*3.6:drive.speed;
    const boost=Trip.data.boost>0||drive.burst>0;
    const rpm=race?Rally.state.revs:speed/188+(boost?.11:0);
    const roll=reduce?0:steer.lean*.25,cr=cos(roll),sr=sin(roll);
    const start=B.length;
    const point=(x,y,d)=>[-x*cr-(y-.5)*sr,.5+(y-.5)*cr-x*sr+cam.lift,home-d];
    const face=(x,y,d,w,h,col,lit=1)=>B.quad(point(x,y,d),point(x+w,y,d),
      point(x+w,y+h,d),point(x,y+h,d),col,null,lit);
    const rail=(l,r,y,d,Y,D,c,lit=1)=>B.quad(point(l,y,d),point(r,y,d),
      point(r,Y,D),point(l,Y,D),c,null,lit);
    // Closed cylinders for the cage, mirror mounts and the control stalks.
    function pipe(A,Z,r,col,lit=1,n=8){
      const x=Z[0]-A[0],y=Z[1]-A[1],z=Z[2]-A[2],len=Math.hypot(x,y,z),q=Math.hypot(y,z);
      const u=q?[0,z/q,-y/q]:[0,0,1];
      const v=[(y*u[2]-z*u[1])/len,-x*u[2]/len,x*u[1]/len];
      let a,b;
      for(let j=0;j<=n;j++){
        const angle=TAU*j/n;
        const ring=(p,i)=>p+r*(u[i]*cos(angle)+v[i]*sin(angle));
        const c=point(...A.map(ring)),d=point(...Z.map(ring));
        if(j){
          B.quad(a,b,d,c,col,null,lit*(.73+.33*cos(angle-1.15)));
          B.tri(b,d,point(...Z),col,null,.83*lit)
        }
        a=c;b=d
      }
    }

    // Bonnet shares the paint atlas and proportions of the exterior car.
    const center=.455,outer=center+.765,near=center-.765;
    rail(-.512,1.224,.848,1.105,.87,1.005,black);
    rail(-.484,near,.751,2.382,.869,1.065,shade,warm*.84);
    B.quad(point(near,.758,2.38),point(outer,.758,2.38),
      point(outer,.868,1.064),point(near,.868,1.064),'rally',
      [[2042,848],[1542,848],[1542,521],[2042,521]],warm*.9);
    if(!model)for(const dir of [-1,1]){
      const x=center+dir*.54;
      rail(x-.18,x+.18,.804,2.426,.817,2.227,sun,warm*.93);
      rail(x-.18,x+.18,.817,2.227,.781,2.113,shade,warm*.77)
    }
    rail(.255,.655,.855,1.95,.897,1.562,body,warm*1.15);
    rail(.255,.655,.897,1.562,.824,1.517,sill,warm);
    for(let i=0;i<3;i++)face(.30,.842+i*.014,1.516,.31,.007,black);
    const rain=!race&&Service.event();
    const wet=race?Number(!!Rally.tracks[Rally.state.i].rain):
      rain?.kind==='rain'?smooth(min(rain.left,rain.duration-rain.left)):0;
    const sweep=reduce?0:wet*(.5-.5*cos(t*5.25));
    for(const x of [-.213,.527]){
      const a=.063+sweep*1.22;
      const blade=(v,w)=>point(x+v*cos(a)-w*sin(a),.875+v*sin(a)+w*cos(a),1.03-v*sin(a)*.74);
      B.quad(blade(-.087,.012),blade(.663,.012),blade(.663,.024),blade(-.087,.024),black);
      B.quad(blade(.212,.018),blade(.234,.021),blade(-.019,-.018),blade(.015,-.024),rim)
    }

    // Raked pillars join the roof to the cowl, leaving the side windows
    // fully open to the passing scenery. A separate tubular cage intrudes
    // further into the cabin, so it travels faster across the view on yaw.
    rail(-.60,1.32,1.362,-.30,1.362,.347,dark);
    rail(-.60,1.32,1.362,.347,1.343,.355,'#503747');
    rail(-.60,1.32,1.343,.355,1.332,.351,black);
    pipe([-.326,1.349,.274],[1.092,1.349,.274],.026,shade);
    // Folded sun visor with a low-profile map pocket and captive studs.
    rail(-.31,.204,1.342,.339,1.331,.072,'#2c2431');
    rail(-.296,.19,1.341,.326,1.329,.078,'#191621');
    rail(-.245,.121,1.338,.263,1.327,.161,'#352a36');
    rail(-.248,.124,1.334,.263,1.333,.25,'#463542');
    for(const x of [-.26,.152]){
      pipe([x,1.349,.293],[x,1.317,.293],.009,'#91716a')
    }
    for(const side of [-1,1]){
      const edge=side<0?-.536:1.248;
      const post=(u,v)=>point(edge-side*(.185*(1-v)+u),1.349-.505*v,.349+.674*v);
      for(const [a,b,col] of [[-.019,.003,black],[.003,.037,body],[.037,.044,sun],
          [.044,.071,sill],[.071,.086,rim],[.086,.096,black]]){
        B.quad(post(a,0),post(b,0),post(b,1),post(a,1),col,null,warm)
      }
      const top=[edge-side*.15,1.35,.274],base=[edge-side*.033,.79,.845];
      pipe(top,base,.032,shade,1.23);
      pipe(top,[top[0],1.351,-.21],.032,shade);
      const at=v=>top.map((x,i)=>mix(x,base[i],v));
      for(const [a,b,col] of [[.25,.78,'#282337'],[.274,.294,'#695264'],[.692,.712,'#776257']]){
        pipe(at(a),at(b),.036,col,1.2)
      }
      const door=(x,y,d)=>point(edge-side*x,y,d);
      for(const [a,b,y,Y,col] of [[-.06,.04,.856,.85,body],[.04,.074,.85,.82,'#55434e'],
          [.074,.094,.82,.795,rim],[.094,.103,.795,.51,'#191926'],[.103,.103,.51,.22,dark]]){
        B.quad(door(a,y,-.4),door(a,y,1.13),door(b,Y,1.13),door(b,Y,-.4),col,null,warm)
      }
      for(let i=0;i<3;i++)B.quad(door(.11,.76-i*.013,.10),door(.11,.76-i*.013,.39),
        door(.11,.755-i*.013,.39),door(.11,.755-i*.013,.10),'#382e3f');
      pipe([edge-side*.135,.627,.55],[edge-side*.153,.588,.23],.029,sill);
      pipe([edge-side*.153,.588,.23],[edge-side*.118,.543,.13],.029,shade);
    }

    // Recessed mirror glass. The reflected strip uses the road behind us,
    // with the same travel, steering angle and scene lighting as the course.
    function mirror(x,y,d,w,h,slope,side){
      const p=(u,v,z=0)=>point(x+w*u,y+h*v,d+w*u*slope+z);
      const area=(u,v,U,V,col,z=0)=>B.quad(p(u,v,z),p(U,v,z),p(U,V,z),p(u,V,z),col);
      for(const [size,z,Z,col] of [[.59,.04,.008,side?body:rim],[.56,.009,-.008,dark],[.52,-.008,-.002,black]]){
        area(-size,-size,size,size,col,z);
        const ring=[[-size,-size],[size,-size],[size,size],[-size,size],[-size,-size]];
        for(let i=0;i<4;i++){
          const [a,b]=ring[i],[c,e]=ring[i+1];
          B.quad(p(a,b,z),p(c,e,z),p(c,e,Z),p(a,b,Z),col,null,i===2?1.31:.84)
        }
      }
      const weight=drive.weights,ice=weight[7]+weight[9],city=weight[4];
      const sky=[.65-.45*night,.398-.24*night+.11*ice,.414-.11*night+.16*ice];
      const verge=[.27-.13*night+.24*ice,.263-.13*night+.29*ice,.254-.046*night+.42*ice];
      const shade=[.23-.13*night+.08*ice,.21-.11*night+.13*ice,.235-.072*night+.19*ice];
      const asphalt=[.35-.18*night,.274-.12*night,.27-.044*night+.1*ice];
      area(-.499,-.499,.499,.499,sky,-.009);
      area(-.499,.301,.499,.499,sky.map(c=>c*.75),-.010);
      area(-.499,-.499,.499,.073,verge,-.011);
      const edge=(u,v,q)=>p(max(-.5,min(.5,u)),max(-.5,min(.5,v)),q);
      // A low-detail reflected view, sampled from the track's geometry.
      // Keep motion continuous as the driver enters a corner.
      const frame=trackFrame(m),a=frame.yaw-steer.heading;
      const lateral=d=>cos(a)*(pathX(d-m)-frame.x)-sin(a)*d+trackShift()-.215;
      const road=(x,d,z)=>edge((side?.38:0)+.58*(x-lateral(d))/d,.115-3.65/d,z);
      for(let i=0;i<27;i++){
        const x=mod(i/27+(side?-1:1)*m*.00082-steer.heading*.41,1)-.5;
        const height=.12+rand(i)*.27,span=.019+rand(i+77)*.062;
        const h=mix(height,.5,violet),spread=span*(1-.45*city);
        const flat=spread*clamp(city+violet);
        B.quad(edge(x-spread,.065,-.012),edge(x-flat,h,-.012),
          edge(x+flat,h,-.012),edge(x+spread,.065,-.012),shade);
        if(city>0){
          const y=h-.04;
          const c=[.12+city*.56,.18+city*.24,.34+city*.11];
          B.quad(edge(x-.009,y-.028,-.013),edge(x,y-.028,-.013),
            edge(x,y,-.013),edge(x-.009,y,-.013),c)
        }
      }
      if(violet>0){
        for(let d=mod(m-6,9)+6;d<60;d+=9){
          const h=12/d,top=.063+.82/d;
          for(const sign of [-1,1]){
            const u=(side?.38:0)+.58*(sign*4.8-lateral(d))/d;
            const size=violet*h;
            B.quad(edge(u-.006*size,top,-.015),edge(u+.006*size,top,-.015),
              edge(u+.006*size,top+.138*size,-.015),edge(u-.006*size,top+.138*size,-.015),'#eba2f9')
          }
        }
      }
      for(let d=6;d<50;d*=1.38){
        const end=d*1.38;
        for(const [x,X,col] of [[-3.08,-2.945,'#c7aba2'],[-2.945,2.945,asphalt],[2.945,3.08,'#bdb3b5']]){
          B.quad(road(x,d,-.013),road(X,d,-.013),road(X,end,-.013),road(x,end,-.013),col)
        }
      }
      for(let d=mod(m-4,9)+4;d<60;d+=9){
        const z=max(6,d);
        B.quad(road(-.074,z,-.014),road(.074,z,-.014),road(.074,d+2.7,-.014),road(-.074,d+2.7,-.014),'#cead77')
      }
      for(const u of [-.5,.5]){
        area(-.502,u-.014,.502,u+.014,black,-.019);
        area(u-.008,-.504,u+.008,.504,black,-.019)
      }
      if(side){
        B.quad(p(.27,-.5,-.015),p(.5,-.5,-.015),p(.5,.32,-.015),p(.42,.12,-.015),body);
      }else for(const s of [-1,1]){
        B.quad(p(.28*s,-.5,-.015),p(.32*s,-.5,-.015),p(.48*s,.5,-.015),p(.44*s,.5,-.015),dark)
      }
    }
    pipe([-.516,.85,.774],[-.611,.936,.704],.018,rim);
    mirror(-.707,.98,.708,.19,.094,.216,true);
    pipe([.221,1.345,.347],[.296,1.315,.492],.012,rim);
    mirror(.294,1.276,.477,.224,.063,-.164,false);

    // Cast foam dash, recessed seams, windscreen demisters and glovebox.
    const layers=[[.872,1.077],[.888,.888,'#473641'],[.876,.753,'#614853'],[.85,.674,'#3b2b38'],
      [.828,.641,'#261e2d'],[.811,.639,'#40313b'],[.804,.634,'#815455'],[.795,.631,'#352937'],
      [.773,.625,'#1b1721'],[.537,.638,'#24202c'],[.483,.691,black],[.23,.73,dark]];
    for(let i=1;i<layers.length;i++){
      const [y,d]=layers[i-1],[Y,D,col]=layers[i];
      if(i<=2)rail(-.51,1.24,y,d,Y,D,col,warm);
      else{
        rail(-.51,-.196,y,d,Y,D,col,warm);
        rail(.19,1.24,y,d,Y,D,col,warm)
      }
    }
    rail(-.213,.21,.756,.723,.214,.741,dark);
    rail(-.217,.224,.768,.617,.744,.617,'#433744');
    rail(-.217,.224,.744,.617,.716,.645,'#211d28');
    for(const a of [-.22,.63]){
      for(let j=0;j<4;j++)rail(a,a+.382,.884+j*.001,.974-j*.018,.886+j*.001,.965-j*.018,dark)
    }
    for(const y of [.758,.574])face(.565,y,.622,.454,.006,black);
    face(.756,.714,.616,.089,.028,dark);
    face(.766,.731,.611,.07,.008,'#685969');
    const vent=(x,y,d,w,h)=>{
      face(x-.007,y-.009,d,w+.014,h+.018,'#4e424f',warm);
      face(x-.005,y-.006,d-.003,w+.010,h+.012,black);
      for(let j=0;j<5;j++){
        const Y=y+h*j/5;
        rail(x,x+w,Y,d-.012,Y+h*.08,d-.007,'#6c5964',warm)
      }
      face(x+w*.43,y+.021,d-.014,.017,.024,'#a18d89',warm)
    };
    vent(-.39,.689,.617,.126,.074);
    face(-.451,.448,.636,.184,.174,'#15141c');
    for(let i=0;i<4;i++){
      const x=-.444+.045*i;
      face(x,.550,.622,.032,.066,'#443440');
      face(x+.004,.555,.616,.024,.044,'#17131d');
      face(x+.009,.592,.613,.015,.006,i===0?'#ed6545':'#adb7aa')
    }
    // A recessed pack of switches faces the driver. Physical depth and
    // shaft length keep the knobs legible even when viewed from the side.
    const consolePoint=(x,y,d=0)=>point(.39+x,y+.057,.565-.25*x+d);
    function slot(x,y,w,h,d,c,lit=1){
      B.quad(consolePoint(x,y,d),consolePoint(x+w,y,d),consolePoint(x+w,y+h,d),consolePoint(x,y+h,d),c,null,lit)
    }
    const l=-.133,r=.133;
    slot(l,.336,r-l,.482,0,rim,warm);
    B.quad(consolePoint(l,.818),consolePoint(r,.818),point(.545,.874,.735),point(.274,.874,.735),'#54414a',null,warm);
    B.quad(consolePoint(r,.818),consolePoint(r,.336),point(.545,.336,.735),point(.545,.874,.735),dark);
    B.quad(consolePoint(l,.818),consolePoint(l,.336),point(.274,.336,.735),point(.274,.874,.735),dark);
    for(const x of [-.121,.006]){
      slot(x,.737,.115,.071,-.002,black);
      for(let j=0;j<5;j++){
        slot(x+.004,.746+j*.012,.107,.004,-.009,'#6f5f69',warm)
      }
      slot(x+.05,.757,.013,.024,-.011,'#a7958d',warm)
    }
    slot(-.122,.654,.244,.068,-.002,'#52434a',warm);
    slot(-.117,.658,.234,.061,-.005,black);
    slot(-.095,.671,.142,.037,-.007,'#221821');
    const radio=Trip.frequencies[Trip.data.station].replace('.','').padStart(4,' ');
    const digits=[63,6,91,79,102,109,125,7,127,111];
    for(let i=0;i<4;i++){
      const x=-.085+.025*i+(i===3?.005:0),y=.675;
      const bits=radio[i]===' '?0:digits[radio[i]];
      const segments=[[0,9,6,1],[5,5,1,4],[5,1,1,4],[0,0,6,1],[0,1,1,4],[0,5,1,4],[0,4.5,6,1]];
      segments.forEach(([u,v,w,h],j)=>{
        if(bits&(1<<j))slot(x+.003*u,y+.003*v,.003*w,.003*h,-.008,'#ffb672')
      })
    }
    slot(-.012,.675,.004,.004,-.008,'#ffb672');
    pipe([.473,.746,.567],[.468,.746,.512],.021,'#6e5e66',warm,12);
    slot(.078,.692,.003,.014,-.041,'#fae0aa');
    for(let j=0;j<5;j++){
      const x=-.115+j*.047;
      slot(x,.574,.039,.068,-.003,dark);
      slot(x+.005,.582,.029,.048,-.008,'#493949',warm);
      slot(x+.009,.62,.021,.005,-.009,j===0?'#ff785f':j<3?'#a0e9bc':'#716471');
      const d=.546-(x+.02)*.25;
      pipe([.41+x,.658,d+.016],[.41+x,.667,d-.015],.0042,'#ac988f',1,6)
    }
    pipe([.352,.326,.311],[.356,.616,.441],.012,'#8e797c');
    rail(-.62,1.4,.267,.792,.267,-.35,'#0e0e17');
    pipe([.356,.58,.423],[.356,.635,.447],.031,rim,1,12);
    pipe([.356,.635,.447],[.356,.644,.452],.026,'#968585',1,12);

    // Recessed binnacle. Each bezel stands proud of its own dial face.
    const profile=[[-.236,.737],[-.229,.888],[-.194,.953],[-.156,.98],[-.102,.993],
      [.09,.993],[.147,.977],[.19,.942],[.223,.878],[.227,.737]];
    const hood=([x,y],s,d)=>point(x*s,.749+(y-.749)*s,d);
    for(let j=1;j<profile.length;j++){
      const a=profile[j-1],b=profile[j];
      for(const [s,d,S,D,col] of [[.897,.842,1,.696,'#503744'],[1,.696,1,.618,'#6d5360'],
          [1,.618,.983,.611,'#88717a'],[.983,.611,.92,.62,'#312a39'],[.92,.62,.91,.688,dark]]){
        B.quad(hood(a,s,d),hood(b,s,d),hood(b,S,D),hood(a,S,D),col,null,warm*(1-.13*Math.abs(j-5)))
      }
      B.tri(hood(a,.935,.683),hood(b,.935,.683),point(0,.686,.683),black)
    }
    for(let i=0;i<3;i++){
      const radius=[.063,.059,.037][i],x=[-.095,.042,.15][i],y=[.871,.871,.854][i];
      const [tx,ty,scale]=faces[i];
      const p=(a,r,d)=>point(x+r*sin(a),y+r*cos(a),d);
      for(let j=0;j<24;j++){
        const a=j*TAU/24,b=a+TAU/24;
        B.quad(p(a,radius,.668),p(b,radius,.668),p(b,radius*.98,.648),p(a,radius*.98,.648),
          '#493949',null,.51-.32*cos(a));
        B.quad(p(a,radius*.98,.648),p(b,radius*.98,.648),p(b,radius*1.065,.651),p(a,radius*1.065,.651),
          '#a6888e',null,.61+.42*cos(a));
        const uv=A=>[tx+119*scale*sin(A),ty-119*scale*cos(A)];
        B.tri(p(a,radius,.668),p(b,radius,.668),p(a,0,.668),'rally',[uv(a),uv(b),[tx,ty]])
      }
      const value=i===0?rpm:i===1?speed/240:race?Rally.state.throttle*.88:boost?.86:Trip.data.charge/160;
      const a=(clamp(value)-.5)*4.52;
      B.tri(p(a,radius*.92,.658),p(a+1.86,radius*.075,.658),p(a-1.86,radius*.075,.658),'#ff682e');
      face(x-.004,y-.004,.657,.008,.008,'#ecdbab')
    }
    for(let i=0;i<9;i++){
      const x=-.077+i*.018;
      const off=race?rpm<.5+i*.055:speed<65+i*7;
      face(x,.948,.667,.012,.007,off?'#34262d':i<5?'#82eba6':i<7?'#ffbf57':'#ff6953')
    }
    for(let i=-1;i<=1;i+=2){
      pipe([0,.79,.634],[i*.216,.787,.572],.012,rim);
      pipe([i*.18,.789,.581],[i*.225,.784,.57],.016,'#746068')
    }
    pipe([0,.769,.722],[0,.821,.503],.057,dark,1,12);
    // A 360mm wheel on a raked column. The wrists, tape and hub all share
    // the same rotation, while the forearms articulate at the elbows.
    const angle=max(-1.22,min(1.22,lock*(race?1.12:.74))),c=cos(angle),sn=sin(angle),u=.814;
    function wheel(x,y,b=0){
      const X=c*x-sn*y,Y=c*y+sn*x;
      return point(X*u,.827+(.962*Y+.274*b)*u,.508+(.274*Y-.962*b)*u)
    }
    const radial=(a,r,b)=>wheel(r*sin(a),r*cos(a),b);
    const ring=(a,b,r1,r2,z1,z2,col,light)=>B.quad(radial(a,r1,z1),radial(b,r1,z1),radial(b,r2,z2),radial(a,r2,z2),col,null,light);
    for(let i=0;i<40;i++){
      const a=TAU*(i-.5)/40,b=TAU*(i+.5)/40,light=.88+.35*cos(a-angle);
      ring(a+.016,b-.016,.211,.214,.014,.015,'#9b614e',light);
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
    B.quad(wheel(-.018,.017,.041),wheel(-.011,.017,.041),wheel(-.022,-.005,.041),wheel(-.029,-.005,.041),'#e5d7c3');
    B.quad(wheel(-.023,.008,.04),wheel(.023,.008,.04),wheel(.023,-.008,.04),wheel(-.023,-.008,.04),'#dfa63e');
    // Both wrists follow their grip. Interpolate from the moving cuff to
    // an elbow below the dash so the sleeves never drift off the hands.
    for(const side of [-1,1]){
      const a=side*1.31;
      const grip=(f,r,b)=>radial(a+side*f,r,b);
      const thumb=grip(-.15,.184,.023);
      const cuff=grip(.23,.227,.084);
      const elbow=point(side*.245,.535,.02);
      const mix3=(p,q,f)=>p.map((v,i)=>mix(v,q[i],f));
      const arm=(fraction,r)=>{
        const centre=mix3(cuff,elbow,fraction);
        const dx=elbow[0]-cuff[0],dy=elbow[1]-cuff[1],dz=elbow[2]-cuff[2];
        const n=max(.0001,Math.hypot(dx,dy)),len=Math.hypot(n,dz);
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
      B.quad(grip(-.04,.24,.059),grip(-.04,.21,.062),grip(.04,.21,.074),grip(.04,.24,.071),'#cdc5ad',null,warm);
      B.quad(grip(-.10,.247,.057),grip(-.11,.212,.06),grip(-.08,.214,.066),grip(-.07,.247,.063),'#b59579',null,warm);
      B.quad(grip(.047,.24,.072),grip(.047,.21,.075),grip(.076,.21,.074),grip(.072,.24,.07),'#b06041',null,warm)
    }
    // Passing tree shadows and the tunnel lamps wash across the interior
    // in travel space. Keep the instruments legible through the night.
    const v=B.vertices,forest=drive.weights[0]+drive.weights[1]+drive.weights[8];
    const shaft=sin(m*.72)*.72,sky=sin(m*.337)*.42;
    for(let i=start;i<B.length;i+=10){
      const x=v[i],y=v[i+1],z=v[i+2];
      const lamp=smooth((pulse-.42)*2+x*.53-z*.32)*night*.092;
      const shadow=forest*.20*smooth(shaft+sky+x*1.65-z);
      const bright=1-shadow;
      v[i+5]=v[i+5]*bright+lamp*(.57+violet*.78);
      v[i+6]=v[i+6]*bright+lamp*.41;
      v[i+7]=v[i+7]*(bright+.07*night)+lamp*(.82+violet)
    }
  }
  return {lens,draw,dials,glance,center,follow}
})();
