'use strict';
// Sunlit body, midtone, sills, shadow, main and secondary flashes,
// deck, decal ink and the illuminated door jamb. The shaded swatches
// match the painted light on the original Works bodywork.
const paintShop=[
  ['#ae958a','#97817c','#755f5a','#594e4d','#671819','#133723','#a69284','#701a1b','#aa8c82'],
  ['#4585ba','#336ba5','#23437e','#1c2a51','#e2b654','#b1d6e5','#376294','#ffe3aa','#3978ac'],
  ['#d58a93','#b7517d','#8a4066','#542940','#eab5aa','#3b224a','#b46179','#391e41','#c87592'],
  ['#db7036','#b84d24','#892f1b','#512522','#2e2430','#dfa04c','#bc512b','#341e27','#ce5c29'],
  ['#514970','#353459','#24203d','#111327','#8c5bab','#41c6bb','#37345c','#61d9c2','#3b365b'],
  // Each homologation has its own factory colours. An unlocked paint
  // overrides the palette but keeps the chassis-specific striping.
  ['#f4c368','#d99a45','#b76134','#723931','#c32e27','#3d2932','#db9848','#59212c','#e3a04d'],
  ['#5b87b4','#27578c','#1d3b6a','#17223c','#d2e7da','#72c7ec','#397bae','#d5ecfa','#3766a3'],
  ['#485463','#282438','#1a1825','#0b0c1a','#22c6bc','#ba4674','#302e45','#90efe1','#363648'],
  ['#efe5d8','#acaeba','#635d6a','#272032','#bb2436','#ffb43e','#d1caca','#6b1a29','#c9c4c0']
];
function chassisId(state){
  return [1,2,3,4].includes(state?.model)?state.model:0
}
const factoryPaint=(state,model)=>state?.paint||(model?model+4:0);
// The same hues as the garage chips, exposed for the painted sunset
// lighting. Leave the aerial beacons at full intensity.
function enamelTint(tier){
  return '#'+Trip.tints[tier].slice(1).match(/../g).map(c=>Math.round(parseInt(c,16)*.76).toString(16).padStart(2,'0')).join('')
}
// Badge, badge ink, roof length, rear screen base, roof height and arch flare.
// The last four dimensions are in metres in chassis coordinates.
const shells=[
  ['CELICA',   '#b4a09a', .94, 1.495,1.28,  0],
  ['CLUB',     '#edbb70',1.77, 1.954,1.346,.061],
  ['ALPINE',   '#c5e8ff', .91, 1,    1.303, 0],
  ['EVOLUTION','#90efe1', .846,1.774,1.265,.093],
  ['PROTO',    '#ffe789',1.028,1.376,1.25, .119]
];
function paintLivery(c){
  c.save();c.translate(0,875);
  let fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  function patch(col,pts){c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fillStyle=col;c.fill()}
  const state=typeof Trip!=='undefined'?Trip.data:null;
  const model=chassisId(state),paint=factoryPaint(state,model);
  const team=state?.level[9],engine=state?.level[0];
  const race=team?Trip.tierFor(9):0,power=engine?Trip.tierFor(0):0;
  const enamel=team&&enamelTint(race),inlet=engine&&enamelTint(power);
  const [badgeName,badgeInk]=shells[model];
  const [sun,body,shade,sill,red,grn,deck,ink,bonnet]=paintShop[paint]||paintShop[0];
  const one='#716964',shadow='#241b1e';
  const base=c.createLinearGradient(0,0,0,250);
  base.addColorStop(0,sun);base.addColorStop(.28,body);base.addColorStop(.66,shade);base.addColorStop(1,sill);
  fill(0,0,1240,260,base);
  if(!model){
    patch(grn,[0,0,215,0,150,44,114,101,0,90]);
    patch(red,[145,0,248,0,171,24,90,51]);
    patch(red,[347,256,393,133,461,100,419,163,398,256]);
    patch(grn,[174,179,340,104,436,74,398,106,354,125,325,216]);
    patch(red,[364,0,447,0,563,70,451,56]);
    patch(red,[792,243,850,98,956,72,886,155,865,242]);
    patch(grn,[819,257,912,131,1029,97,1236,74,1236,251]);
    patch(red,[829,0,1062,0,1216,60,1060,82,1015,38,952,26]);
    patch(grn,[740,0,899,0,965,16,853,24]);
  }else{
    if(model===1){
      for(const [x,w] of [[0,515],[728,512]]){
        fill(x,67,w,47,red);fill(x,118,w,16,grn);
        fill(x,60,w,4,'#ffe8b7');
      }
      patch(red,[865,0,992,0,890,69,758,69]);
    }else if(model===2){
      patch(grn,[0,88,212,26,364,81,484,20,556,130,0,169]);
      patch(red,[0,127,221,69,344,112,476,61,534,157,0,183]);
      patch(red,[689,175,858,41,987,107,1166,34,1240,63,1240,145]);
      patch(grn,[685,188,865,83,994,143,1160,87,1240,105,1240,135]);
    }else if(model===4){
      for(const x of [0,781]){
        patch(red,[x,0,x+143,0,x+452,188,x+298,188]);
        patch(grn,[x+171,0,x+213,0,x+467,149,x+467,174])
      }
    }else{
      for(let x of [-120,689]){
        patch(red,[x,205,x+306,52,x+516,52,x+181,182]);
        patch(grn,[x+41,208,x+359,109,x+514,109,x+145,201]);
      }
      fill(0,214,1240,8,red);
    }
  }
  fill(0,132,1240,4,'#ecd2b239');fill(0,136,1240,3,'#21161c54');
  fill(0,223,1240,5,'#352f2f');
  // Rally stripes turn up behind the arches. Keep the door number and
  // cup badges clear. The paint picker still controls the base scheme.
  if(team){
    patch(shadow,[331,217,452,140,782,140,968,68,883,145,793,196,456,196]);
    patch(enamel,[344,211,454,146,781,146,943,79,814,160,452,160]);
    for(let i=0;i<race;i++){
      const x=402+i*26;
      patch(enamel,[x,191,x+27,165,x+45,165,x+18,191]);
      patch(enamel,[1238-x,191,1211-x,165,1193-x,165,1220-x,191])
    }
    if(race>=3)for(let i=0;i<race*2;i++)for(const row of [0,1]){
      for(const x of [421,712])fill(x+12*i,6+row*12,12,12,(i+row)%2?shadow:enamel)
    }
  }
  function text(str,x,y,sz,col,sw,italic=true){
    c.fillStyle=col;c.font=(italic?'italic ':'')+'900 '+sz+'px sans-serif';c.textAlign='center';c.textBaseline='middle';
    c.save();c.translate(x,y);let w=c.measureText(str).width;c.scale(sw/w,1);
    c.fillText(str,0,0);c.restore()
  }
  function badge(x,y,w){
    c.save();c.translate(x,y);c.scale(w/180,w/180);
    c.beginPath();c.ellipse(0,0,120,31,0,0,TAU);c.fillStyle=paint?'#d9cdb5':'#aa9184';c.fill();
    text('Castrol',0,2,47,paint?shade:'#711415',184);c.restore()
  }
  badge(259,39,146);badge(898,36,184);
  const cup=typeof Trip!=='undefined'?Trip.data.cup||0:0;
  const plate=['#897773','#b7794d','#a9b5b8','#d0a151','#c47369','#6194ca','#7cc7aa','#c094da','#f7c655'][cup];
  fill(536,23,177,177,shadow);fill(540,27,169,169,plate);fill(540,25,170,34,'#1c2927');
  text(cup?'CUP 0'+cup:'RALLYE 91',625,42,21,cup?plate:'#c7ada2',143);
  text('7',625,135,138,'#130f14',73,false);
  for(let n=0;n<cup;n++)fill(551+19*n,184,13,7,'#392734');
  fill(731,33,51,24,'#1c1c1f');fill(736,35,39,4,'#76605a');
  fill(443,0,3,226,'#322b29');fill(790,0,4,225,'#332621');
  for(const x of [65,1143]){
    fill(x-38,110,76,45,one);fill(x-34,115,68,35,grn);fill(x-34,127,68,13,'#b6ad98');
    text('Castrol',x,134,14,red,62)
  }
  // Banner, roof, registration tag and rear deck graphics occupy unused atlas bands.
  fill(1250,0,530,76,'#100e10');text('TOYOTA',1515,41,58,cup?plate:'#b9aaa4',365);
  if(cup)for(const x of [1264,1712])fill(x,0,53,76,plate);
  fill(1250,85,530,166,deck);
  patch(grn,[1250,86,1380,86,1270,252,1250,252]);
  patch(red,[1378,86,1449,86,1300,251,1265,251]);
  patch(red,[1646,86,1710,86,1779,231,1779,251,1734,251]);
  patch(grn,[1714,86,1779,86,1779,217]);
  if(team)for(const x of [1273,1679]){
    const w=10+race*6;
    patch(enamel,[x+41,86,x+41+w,86,x+w,251,x,251])
  }
  text('Castrol',1517,170,74,ink,302);
  fill(1790,0,243,80,'#807674');text('27-91',1912,47,51,'#251e25',176,false);
  fill(1790,85,245,80,'#16161a');text(badgeName,1910,128,40,badgeInk,209,false);
  if(state?.won){
    // A champion keeps the gold chequer and number panel across seasons.
    for(let i=0;i<20;i++)for(let row=0;row<2;row++){
      const c=(i+row)%2?'#eebe57':'#221d28';
      fill(1250+i*26,85+row*18,26,18,c);
      fill(1250+i*26,215+row*18,26,18,c);
      for(const x of [0,734])fill(x+i*25,195+row*11,25,11,c)
    }
    fill(536,23,177,177,'#efbf52');
    fill(540,27,169,32,'#221d28');
    text('CHAMPION',625,42,21,'#efbf52',146);
    text('1',625,128,134,'#221d28',63,false)
  }
  fill(1790,168,242,80,'#782519');text('RALLY',1911,209,46,'#dbcfc1',192);
  c.restore();
  // Paint the bonnet in its own orthogonal UV island so there is no baked-in lamp or perspective.
  c.save();c.translate(1540,518);
  fill(0,0,504,345,bonnet);
  patch(paint?grn:'#163724',[0,0,134,0,82,61,24,110,0,180]);
  patch(paint?red:'#642021',[0,143,53,86,47,183,0,311]);
  patch(paint?grn:'#193e2a',[377,0,504,0,504,149,401,61]);
  patch(paint?red:'#731c1c',[426,79,504,144,504,313,452,199]);
  patch('#243127',[457,92,504,122,504,201]);
  if(engine){
    // The intake surrounds carry the bonnet finish, from bare alloy
    // to exposed diagonal carbon weave with a painted leading edge.
    for(const x of [49,382]){
      const h=57+power*20;
      fill(x,197-h,73,h,'#252231');
      if(power>=2)for(let i=0;i<h-8;i+=8)
        patch('#403843',[x,197-h+i,x+73,201-h+i,x+73,204-h+i,x,200-h+i]);
      fill(x-2,197,77,5+power,inlet)
    }
  }
  if(team)for(const x of [34,334]){
    const w=88+8*race;
    patch(enamel,[x,310,x+w,310,x+w-24,320+race*2,x+12,320+race*2])
  }
  text('TOYOTA',252,51,42,paint?ink:'#293127',236,false);
  text(model?badgeName:'GT FOUR',252,93,30,paint?ink:'#751b20',176,false);
  text('Castrol',252,254,64,ink,267);
  fill(223,306,58,8,grn);fill(285,306,23,8,red);
  c.restore()
}
function buildCelica(){
  // All five cars exceed 42k vertices, including wheels and occupants.
  // Reserve the largest equipped rig once to avoid reallocating on each fit.
  const car=new Mesh(64000),glass=new Mesh(),lights=new Mesh();
  car.joint=glass.joint=lights.joint=1;
  const state=Trip.data;
  const [engine,nav,dash,lamps,wheels,radio,wing,rack,lift,team]=state.level||[];
  // Use exactly the same six grades as the garage. Tier zero covers
  // bare and standard, so always gate installed parts on their levels.
  const grades=state.level.map((level,i)=>Trip.tierFor(i,level));
  const [power,notes,camera,beam,tyre,aerial,aero,cargo,spring,race]=grades;
  const [inlet,crew,video,rimColor,alloy,signal,foil,strap,rail,enamel]=grades.map(enamelTint);
  const model=chassisId(state),paint=factoryPaint(state,model);
  const club=model===1,alpine=model===2,evo=model===3,proto=model===4;
  const [sun,body,shade,sill,stripe,flash,deck,ink,bonnet]=paintShop[paint]||paintShop[0];
  const black='#100e14',trim='#231b1c',carbon='#292632',shell=paint?body:'#8c7970';
  const tx=(a,b,c,d,uv,gain=1)=>car.quad(a,b,c,d,'rally',uv,gain);
  const rect=(l,t,r,b)=>[[l,t],[r,t],[r,b],[l,b]];
  const box=(...args)=>car.box(...args);
  const interp=(a,b,s)=>a.map((v,i)=>mix(v,b[i],s));
  function rod(a,b,size,col){
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],n=Math.hypot(dx,dy,dz);
    const u=Math.abs(dx)<n*.8?[0,dz,-dy]:[dy,-dx,0],v=u.map(i=>i*size/Math.hypot(...u));
    const W=[(dy*v[2]-dz*v[1])/n,(dz*v[0]-dx*v[2])/n,(dx*v[1]-dy*v[0])/n];
    const off=(p,i,j)=>p.map((x,k)=>x+v[k]*i+W[k]*j);
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
    for(let i=0;i<4;i++){let c=corners[i],d=corners[(i+1)%4];car.quad(off(a,...c),off(b,...c),off(b,...d),off(a,...d),col,null,[.86,1.15,.84,.68][i])}
  }
  // The monocoque is narrow at the sills and under the roof, with flared polygonal wheel arches.
  box(0,.325,0,1.25,.408,4.0,'#0e0c10');
  box(0,.222,0,1.46,.081,1.70,'#181619');
  box(0,.42,-1.827,1.50,.408,.34,black);
  box(0,.42,1.83,1.50,.43,.36,black);
  const top=z=>z<-.72?.867+(z+.72)*.148:z>1.31?.855-(z-1.31)*.126:.867-.005*(z+.72);
  // Keep the seat, cage and windscreen hard points. Each shell has its own
  // roof, rear screen rake, belt line, deck and aero mounting points aft.
  const [,,roofEnd,tail,roof,flare]=shells[model];
  for(const s of [-1,1]){
    let arch=[];
    for(const zc of [-1.27,1.27]){
      arch.push([zc-.39,.159,.788],[zc-.386,.326,.861]);
      for(let j=1;j<=11;j++){
        let angle=Math.PI*j/12;
        arch.push([zc-.386*cos(angle),.325+.382*sin(angle),.877])
      }
      arch.push([zc+.386,.326,.861],[zc+.39,.159,.788])
    }
    const contour=[[-2.06,.165,.775],[-1.88,.159,.776],...arch.slice(0,15),[-.78,.154,.794],[-.70,.154,.794],[.62,.154,.794],...arch.slice(15),[1.90,.17,.785],[2.10,.208,.72]];
    const map=(p)=>[s===1?10+(p[2]+2.15)*283:1225-(p[2]+2.15)*283,881+(.878-p[1])*308];
    function panel(a,b,c,d,sun=1){tx(a,b,c,d,[a,b,c,d].map(map),sun)}
    let lastRow;
    for(const [z,y,x] of contour){
      const inarch=y>.19;
      const waist=Math.min(.823,.822-Math.max(0,Math.abs(z)-1.81)*.24);
      // Square shoulders on the Club, deeper flares on the widebody.
      // Both end at the stock door cut so repairs stay on the same skin.
      const shoulder=clamp((.59-Math.abs(Math.abs(z)-1.27))/.19)*flare;
      const points=[[s*(x+shoulder*.56),y,z],[s*(x+.004+shoulder),mix(y,top(z),.16),z],[s*(waist+.015+shoulder),mix(y,top(z),.73),z],[s*waist,top(z),z],[s*.696,top(z)+.014,z]];
      if(lastRow){
        for(let l=0;l<4;l++)panel(lastRow[l],points[l],points[l+1],lastRow[l+1],[.80,.91,1,1.17][l]);
        let a=lastRow[0],b=points[0];
        car.quad(a,b,[s*.60,y,z],[s*.60,a[1],a[2]],'#120e13');
        if(inarch)rod(a,b,.006,'#2b1f21')
      }
      lastRow=points;
    }
    box(.802*s,.158,0,.048,.048,1.75,'#423b3d');
    box(s*.792,.19,0,.028,.018,1.73,'#776866');
    // Cabin, tapered window frames and rear quarter glass.
    const A=[s*.72,.88,-.73],B=[s*.567,1.293,-.055],C=[s*.572,roof,roofEnd],D=[s*.727,.879,tail];
    const E=[s*.755,.868,.72],F=interp(B,C,.712/(roofEnd+.055));
    rod(A,B,.019,shell);rod(B,C,.026,paint?body:'#83726b');rod(A,E,.015,black);rod(E,D,.017,black);
    rod(interp(F,E,.044),E,.031,black);
    rod(interp(C,D,model?.03:.076),D,.047,paint?flash:s===1?'#27402b':'#812825');
    // Inside the cabin, dark liners cover the painted flanks and the C pillars.
    rod([s*.53,roof-.031,roofEnd+.07],[s*.667,.88,tail-.031],.046,'#19171e');
    rod([s*.59,1.301,-.03],[s*.59,roof+.007,roofEnd-.014],.006,paint?sun:'#aa8b7b');
    rod([s*.564,1.264,-.027],[s*.569,roof-.026,roofEnd+.02],.011,'#121216');
    car.quad([s*.698,.864,-.696],[s*.694,.872,tail-.003],[s*.667,.706,tail-.005],[s*.667,.704,-.68],'#17161b');
    car.quad([s*.692,.87,-.697],[s*.691,.876,tail-.003],[s*.749,.886,tail-.003],[s*.743,.88,-.697],'#221f25');
    for(let j=0;j<4;j++)rod(interp(A,B,j*.25),interp(A,B,j*.25+.112),.0225,j%2?flash:stripe);
    car.quad([s*.69,.88,-.73],[s*.698,.864,tail+.005],D,A,shell);
    car.quad(A,D,[s*.817,.859,tail],[s*.82,.864,-.73],s<0?'#532221':'#604944');
    if(club||evo){
      car.quad([s*.817,.859,1.495],[s*.817,.859,tail],[s*.823,.772,tail],[s*.823,.828,1.495],body);
      if(club)rod(interp(F,C,.54),interp(E,D,.47),.019,black);
      else{
        // Flying buttresses surround a triangular induction scoop.
        const fin=[s*.842,.893,1.03],tip=[s*.81,.865,1.84];
        car.tri(C,fin,tip,body);
        car.tri(C,tip,D,stripe);
        car.tri(C,[s*.764,.881,.792],fin,black);
        rod(C,tip,.022,flash)
      }
    }
    glass.quad(A,B,F,E,'#0c0b0c6b',null,1,6);glass.quad(E,F,C,D,'#100f1ab0',null,1,6);
    // Bevelled door mirror with a narrow seal, a raked back and inset glass.
    rod([s*.77,.837,-.584],[s*.888,.89,-.588],.019,black);
    const rim=[[-.88,.63],[-.67,.96],[.57,1],[.96,.68],[1,-.38],[.72,-.83],[-.71,-.94],[-1,-.47]];
    const ring=(depth,r)=>rim.map(([x,y])=>[s*(.923+x*r*.076),.902+y*r*.043,-.581+depth+x*r*.014]);
    const mirror=[ring(-.051,.52),ring(-.026,.93),ring(.015,1),ring(.025,.99),ring(.026,.85)];
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      const gain=[1.31,1.55,1.27,.99,.83,.62,.75,.93][i];
      car.tri(mirror[0][i],mirror[0][j],[s*.923,.902,-.636],'#2c2525',null,gain);
      for(let k=1;k<5;k++){
        const a=mirror[k-1],b=mirror[k];
        car.quad(a[i],a[j],b[j],b[i],['','#372d2b','#241f21','#151317','#332b2b'][k],null,gain)
      }
      car.tri(mirror[4][i],mirror[4][j],[s*.923,.902,-.555],'#5d5056',null,gain)
    }
    if(!model||evo){
      box(.665*s,.819,1.891,.081,.162,.148,shell);
      box(.709*s,.88,1.92,.048,.091,.35,paint?sun:'#b4a592')
    }
  }
  // Curved front valance with complete corner returns.
  const fascia=[[-.8,-1.895],[-.787,-2.047],[-.683,-2.123],[-.385,-2.151],[.385,-2.151],[.683,-2.123],[.787,-2.047],[.8,-1.895]];
  const edge=[[.138,.934,.03],[.182,.98,.004],[.316,1,.002],[.445,1.016,-.025],[.493,1.007,-.009],[.515,.99,.026],[.618,.981,.041],[.681,.96,.08]];
  for(let i=1;i<fascia.length;i++){
    const row=([x,z])=>edge.map(([y,w,d])=>[x*w,y,z+d]);
    const a=row(fascia[i-1]),b=row(fascia[i]);
    const color=paint?[trim,sill,body,sun,shade,'#191a23',deck]:[trim,'#695b56','#87726a','#ad9987','#593933','#1f191a','#423333'];
    for(let k=0;k<edge.length-1;k++)car.quad(a[k],b[k],b[k+1],a[k+1],color[k],null,i===1||i===7?.74:1)
  }
  box(0,.279,-2.157,.882,.143,.024,'#09090a');
  for(let i=0;i<3;i++)box(0,.234+i*.033,-2.171,.853,.009,.012,'#221b19');
  box(0,.413,-2.171,.801,.048,.018,'#141115');
  tx([-.136,.445,-2.191],[.136,.445,-2.191],[.136,.355,-2.191],[-.136,.355,-2.191],rect(1792,876,2030,953));
  if(!proto){
    box(0,.586,-2.122,.823,.104,.04,'#0e0d11');
    for(let j=0;j<3;j++)box(0,.55+j*.031,-2.147,.8,.008,.01,'#392c25');
    box(0,.596,-2.153,.048,.046,.017,'#9b7955')
  }
  for(let s of [-1,1]){
    if(proto){
      // The wings wrap the nose. A recessed light blade spans both pods.
      const p=(x,y,z)=>[x*s,y,z];
      const nose=[p(0,.682,-2.191),p(.727,.691,-2.19),p(.908,.794,-1.73),p(.944,.834,-1.24)];
      const base=[p(0,.493,-2.21),p(.759,.493,-2.201),p(.951,.491,-1.786),p(.963,.748,-1.24)];
      for(let j=1;j<4;j++){
        car.quad(nose[j-1],nose[j],base[j],base[j-1],j===3?stripe:black);
        rod(interp(nose[j-1],base[j-1],.45),interp(nose[j],base[j],.45),.017,'#ffffce');
        if(j>1)rod(nose[j-1],nose[j],.018,flash)
      }
      car.quad(nose[0],nose[1],p(.702,.706,-2.061),p(0,.709,-2.061),bonnet);
      car.quad(nose[1],nose[2],nose[3],p(.592,.829,-1.24),sun);
      car.tri(nose[1],p(.592,.829,-1.24),p(.702,.706,-2.061),deck);
      for(let i=0;i<3;i++){
        const z=-1.582+i*.076;
        rod(p(.715,.811+.006*i,z),p(.866,.82+.006*i,z),.014,black)
      }
      car.quad(base[1],base[2],p(.931,.119,-1.818),p(.823,.119,-2.159),stripe);
      rod(p(.82,.273,-2.156),p(.957,.273,-1.813),.026,carbon);
      box(s*.602,.364,-2.181,.382,.24,.062,black);
      box(s*.602,.358,-2.216,.348,.028,.011,stripe);
      car.mode=8;
      box(s*.54,.599,-2.216,.293,.051,.023,'#ffffdf');
      car.mode=0;
      lights.halo(s*.542,.597,-2.228,.31,'#fee292');
      continue
    }
    box(s*.538,.243,-2.136,.168,.069,.029,'#1b1416');
    box(s*.55,.396,-2.176,.289,.067,.027,'#2b1e1b');
    box(s*.55,.4,-2.192,.241,.043,.009,'#60401f');
    box(s*.575,.579,-2.108,.339,.073,.017,'#472d22');
    box(s*.695,.579,-2.12,.074,.056,.016,'#835431');
    // Alternative headlamp pods share the voltage and halo rig. Keep the
    // centre of the valance free for all three auxiliary lamp packages.
    if(club){
      box(s*.549,.607,-2.116,.434,.148,.086,black);
      box(s*.715,.596,-2.163,.086,.105,.017,'#c24d1e');
      car.mode=8;
      for(let x of [.43,.577])box(s*x,.608,-2.163,.132,.093,.017,'#ffecb6');
      car.mode=0;
      lights.halo(s*.51,.608,-2.186,.322,'#ffb747');
      continue
    }
    if(alpine){
      box(s*.525,.65,-2.098,.447,.212,.077,black);
      for(const x of [.432,.638]){
        const p=(j,r,z)=>[s*x+r*cos(j*TAU/10),.654+r*sin(j*TAU/10),z];
        for(let j=0;j<10;j++){
          car.quad(p(j,.1,-2.145),p(j+1,.1,-2.145),p(j+1,.078,-2.157),p(j,.078,-2.157),'#9895a0',null,1+.32*sin(j*.628));
          car.tri(p(j,.078,-2.157),p(j+1,.078,-2.157),[s*x,.654,-2.172],x>.5?'#fff5ce':'#ffb847',null,1,8)
        }
        lights.halo(s*x,.654,-2.193,.235,x>.5?'#ffe9b2':'#ff9b2e')
      }
      continue
    }
    if(evo){
      box(s*.54,.599,-2.122,.44,.121,.07,'#161528');
      const strip=(x,y)=>[x*s,y,-2.171+max(0,x-.613)*.089];
      car.quad(strip(.366,.588),strip(.72,.639),strip(.713,.597),strip(.405,.556),'#c3f6ff',null,1,8);
      car.quad(strip(.713,.597),strip(.72,.639),strip(.759,.553),strip(.733,.518),stripe,null,1.3,8);
      lights.halo(s*.55,.6,-2.184,.237,'#6fceff');
      continue
    }
    // Hinge housings, lamp glass and warm emissive filaments.
    let x=s*.48;
    box(x,.706,-1.998,.251,.193,.18,'#21191a');
    box(x,.801,-1.986,.258,.019,.212,paint?bonnet:'#9f886c');
    box(x,.712,-2.097,.211,.144,.012,'#89643a');
    car.mode=8;
    box(x,.713,-2.108,.179,.119,.012,'#efca83');
    box(x,.713,-2.116,.152,.108,.008,'#fff2cd');
    for(let i=-1;i<=1;i++)box(x+i*.044,.714,-2.122,.004,.094,.003,'#edd3a9');
    car.mode=0;lights.halo(x,.708,-2.143,.313,'#ffb850');lights.halo(x,.708,-2.147,.103,'#ffefbf')
  }
  // Bonnet texture coordinates follow the supplied rally paintwork.
  const hoodL=[[-.702,.681,-2.061],[-.696,.773,-1.474],[-.696,.88,-.72]];
  const leftUV=[[1543,860],[1543,715],[1543,523]],rightUV=[[2039,860],[2039,715],[2039,523]];
  const midUV=[[1792,860],[1792,715],[1792,523]];
  for(let s of [-1,1]){
    let side=hoodL.map(([x,y,z])=>[-x*s,y,z]),center=side.map(([x,y,z])=>[0,y+.021,z]);
    let u=s<0?leftUV:rightUV;
    for(let j=0;j<2;j++)tx(side[j],center[j],center[j+1],side[j+1],[u[j],midUV[j],midUV[j+1],u[j+1]],1.0);
    rod(side[0],side[2],.004,'#522c28')
  }
  box(0,.835,-1.234,.462,.043,.229,'#736258');
  box(0,.835,-1.353,.392,.03,.01,black);
  const l=[-.706,.886,-.723],r=[.706,.886,-.723],a=[-.576,1.301,-.031],b=[.576,1.301,-.031];
  const strip=nav?.117:.19;
  const bannerL=interp(a,l,strip),bannerR=interp(b,r,strip);
  glass.quad(l,r,bannerR,bannerL,nav?'#17151f55':'#0e0e109e',null,1,6);
  tx(a,b,bannerR,bannerL,rect(1252,877,1777,949));
  rod(l,r,.014,black);
  const wiperStart=car.length;
  rod([-.57,.896,-.709],[.021,.909,-.681],.008,black);
  rod([.071,.896,-.709],[.58,.908,-.683],.008,black);
  const c=[-.577,roof+.011,roofEnd+.007],d=[.577,roof+.011,roofEnd+.007];
  tx(a,b,d,c,rect(1253,1124,1776,962),1.08);
  const rl=[-.696,.87,tail+.039],rr=[.696,.87,tail+.039];
  glass.quad(c,d,rr,rl,'#110f18cd',null,1,6);rod(rl,rr,.02,trim);rod(c,d,.021,shell);
  if(!alpine){
    car.quad([-.686,.831,.935],[.686,.831,.935],rr,rl,'#18161b');
    tx(rl,rr,[.697,.763,2.1],[-.697,.763,2.1],rect(1776,962,1253,1124),.84)
  }
  // Tailgate, rear light clusters, spoiler and exhaust are visible in chase view.
  box(0,.456,2.024,1.475,.566,.177,paint?shade:'#79645d');
  box(0,.323,2.071,1.56,.221,.142,paint?body:'#836f67');
  box(0,.212,2.133,1.499,.045,.043,'#2a1e1e');
  box(0,.596,2.117,1.437,.152,.034,'#25141b');
  tx([.25,.659,2.15],[-.25,.659,2.15],[-.25,.554,2.15],[.25,.554,2.15],rect(1793,962,2030,1038));
  tx([.165,.474,2.16],[-.165,.474,2.16],[-.165,.37,2.16],[.165,.37,2.16],rect(1793,876,2030,953));
  if(!model||evo){
    box(0,.911,1.95,1.454,.05,.27,body);
    box(0,.908,2.088,1.395,.024,.014,paint?stripe:'#6e2928')
  }
  for(let s of [-1,1]){
    car.mode=8;
    if(club||alpine){
      const x=s*(club?.641:.604);
      box(x,.564,2.146,.147,.26,.027,'#b52f35');
      box(x,.651,2.163,.126,.055,.013,'#f3712f');
      box(x,.512,2.163,.126,.041,.013,club?'#fff3c8':'#721419')
    }else if(proto){
      box(s*.532,.689,2.156,.602,.037,.021,'#f03732');
      for(let i=0;i<3;i++)box(s*(.654+i*.074),.592,2.156,.033,.143,.021,'#fb6435')
    }else{
      box(s*.464,.604,2.146,.372,evo?.041:.087,.027,'#a6262d');
      box(s*.584,.621,2.161,.105,.041,.013,'#e74b34');
      box(s*.681,.612,2.146,.064,.08,.019,'#955622')
    }
    car.mode=0;
    lights.halo(s*((club||alpine)?.63:.47),proto?.688:.608,2.189,.294,'#bd1919');
    box(s*.47,.292,2.152,.206,.035,.01,'#522027')
  }
  box(-.506,.157,2.132,.141,.09,.195,'#584b48');box(-.506,.157,2.234,.111,.063,.01,black);
  // Optional rally equipment is mounted in body space. The cockpit,
  // luggage, mirrors and lights therefore all share the suspension motion.
  const metal='#767581',rubber='#17171f',aluminium='#bba68f';
  const twin=power>=1;
  const height=(alpine?.082:0)+(lift?.014+.009*spring:0);
  if(club||evo||proto){
    // A folded chin with swept endplates follows the bumper corners.
    const tip=proto?-2.292:evo?-2.253:-2.216;
    for(const s of [-1,1]){
      const edge=[[0,tip],[.664,tip],proto?[.893,-2.186]:[.867,-2.077],[proto?.966:.893,-1.685]];
      for(let i=1;i<edge.length;i++){
        const at=(k,y,f=1)=>[s*edge[k][0]*f,y,edge[k][1]*f];
        car.quad(at(i-1,.159),at(i,.159),at(i,.296,.936),at(i-1,.296,.936),sill);
        car.quad(at(i-1,.109),at(i,.109),at(i,.159),at(i-1,.159),carbon);
        car.quad(at(i-1,.12,1.002),at(i,.12,1.002),at(i,.142,1.002),at(i-1,.142,1.002),stripe)
      }
      box(.843*s,.152,0,.115,.074,1.69,carbon);
      box(.904*s,.147,0,.009,.025,1.682,stripe);
      if(proto){
        // Deep side channels feed the twin tail fins. Each fin has two
        // skins and a leading edge so it stays visible in chase view.
        const p=(x,y,z)=>[x*s,y,z];
        car.quad(p(.854,.169,.034),p(.851,.737,.791),p(.955,.833,.985),p(.958,.182,.859),rubber);
        rod(p(.852,.179,.046),p(.951,.761,.938),.029,stripe);
        for(let i=0;i<3;i++){
          const y=.268+.059*i;
          rod(p(.916,y,.386+.075*i),p(.966,y+.039,.801),.012,metal)
        }
        car.quad(p(.631,.798,1.041),p(.913,.838,.915),p(.836,.843,2.155),p(.618,.773,2.141),body);
        const fin=t=>[p(.715+t,.82,.824),p(.75+t,1.218,1.857),p(.786+t,1.236,2.113),p(.74+t,.724,2.146)];
        const a=fin(0),b=fin(.064);
        car.quad(...a,sill);car.quad(...b,stripe);
        for(let i=1;i<4;i++)car.quad(a[i-1],b[i-1],b[i],a[i],i===3?carbon:flash);
        rod(interp(b[0],b[1],.36),interp(b[2],b[3],.24),.012,sun);
        box(s*.753,.547,2.063,.192,.517,.139,carbon);
        for(const x of [.178,.267,.639,.815])box(x*s,.177,2.107,.023,.174,.276,carbon)
      }else if(club){
        rod([s*.875,.179,-.86],[s*.901,.202,.803],.018,body);
        box(s*.533,.25,-2.166,.152,.064,.029,'#d7a455')
      }else{
        // Buttresses form the upper plane of the rear brake ducts.
        const duct=(x,y,z)=>[s*x,y,z];
        const points=[duct(.842,.204,.137),duct(.85,.536,.585),duct(.916,.595,.799),duct(.933,.201,.844)];
        car.quad(...points,carbon);
        for(const y of [.29,.362,.432]){
          const rise=(y-.29)*1.22;
          rod(duct(.863,y,.309+rise),duct(.938,y+.033,.765),.013,stripe)
        }
        for(const y of [.27,.337])
          rod([s*.646,y,-2.165],[s*.894,y+.026,-1.915],.018,carbon);
        for(const x of [.15,.3,.668])box(x*s,.163,2.088,.023,.117,.263,carbon);
        box(.431*s,.218,2.165,.544,.022,.021,stripe);
        box(.483*s,.534,2.154,.427,.019,.013,'#e34559')
      }
    }
    if(club){
      box(0,1.347,1.83,1.243,.053,.273,body);
      box(0,1.341,1.969,.475,.024,.015,'#be3334');
      rod([-.018,.894,2.016],[.456,1.028,1.971],.013,black);
      box(0,.768,2.106,1.417,.058,.043,flash)
    }else if(evo)for(let i=0;i<6;i++){
      // Separate slats over the fastback glass, open at the sides.
      const v=(s,t)=>[s*(.591+.106*t),1.295-.403*t,.87+.926*t];
      const t=i*.155+.05;
      const l=v(-1,t),r=v(1,t);
      car.quad(l,r,v(1,t+.11),v(-1,t+.11),carbon);
      rod(l,r,.014,i===0?stripe:metal)
    }
  }
  if(alpine){
    // A cut-down single cab with a lined bed and an external roll hoop.
    box(0,.633,1.538,1.329,.148,1.016,carbon);
    box(0,.799,2.038,1.447,.146,.132,body);
    box(0,.812,2.107,1.376,.043,.012,stripe);
    box(0,1.359,1.112,1.275,.076,.084,metal);
    for(const s of [-1,1]){
      const bar=[[.73,.226,-2.11],[.735,.511,-2.232],[.561,.503,-2.236],[.431,.418,-2.228],[.373,.201,-2.197]];
      for(let i=1;i<bar.length;i++){
        const p=j=>[s*bar[j][0],...bar[j].slice(1)];
        rod(p(i-1),p(i),.025,'#66616a')
      }
      box(.691*s,.308,2.124,.133,.182,.113,rubber);
      box(.691*s,.338,2.188,.104,.04,.019,'#cd6134');
      box(s*.675,.789,1.51,.112,.166,.992,shade);
      box(s*.693,.875,1.533,.139,.043,1.07,body);
      const top=[s*.592,1.364,1.111];
      rod([s*.661,.876,1.112],top,.041,metal);
      rod(top,[s*.669,.873,1.833],.031,aluminium);
      for(const x of [.156,.451]){
        box(s*x,1.448,1.116,.229,.127,.095,rubber);
        car.mode=beam>=1?8:0;
        box(s*x,1.449,1.064,.183,.092,.014,beam>=1?'#fff7b2':'#c48c40');
        car.mode=0
      }
    }
    // A spare secured against the forward bulkhead. Positive depth on
    // the tyre's axis faces the chase camera, negative faces the cab.
    const spare=(i,r,z)=>{
      const y=r*cos(i*TAU/16);
      return [r*sin(i*TAU/16),1.014+.8*y+.6*z,1.53-.6*y+.8*z]
    };
    for(let i=0;i<16;i++){
      const face=(r,z,w,h,col)=>car.quad(spare(i,r,z),spare(i+1,r,z),spare(i+1,w,h),spare(i,w,h),col);
      face(.324,-.11,.324,.08,i%2?carbon:rubber);
      face(.324,.08,.27,.112,black);
      face(.27,.112,.214,.112,rubber);
      face(.214,.112,.195,.112,aluminium);
      face(.195,.112,.165,.04,metal);
      car.tri(spare(i,.165,.04),spare(i+1,.165,.04),spare(0,0,.04),black);
      if(!(i%2))rod(spare(0,0,.091),spare(i,.198,.091),.019,wheels?alloy:metal)
    }
    for(const s of [-1,1])rod([s*.583,.866,1.862],spare(0,0,.134),.024,'#e97639');
    box(0,.195,-2.117,.739,.095,.191,'#726f75');
    for(let i=-2;i<=2;i++)box(.123*i,.196,-2.219,.071,.032,.015,rubber)
  }
  if(engine){
    if(alpine){
      // Fording intake runs up the passenger pillar, clear of the mirror.
      const path=[[-.756,.787,-.83],[-.789,.942,-.768],[-.641,1.331,-.105]];
      for(let j=1;j<path.length;j++)rod(path[j-1],path[j],.041,rubber);
      box(-.641,1.351,-.122,.132,.095,.152,carbon);
      box(-.641,1.351,-.201,.105,.069,.009,black);
      if(power>=1)for(const y of [1.328,1.367])box(-.641,y,-.211,.107,.008,.01,aluminium);
      if(power>=2)box(-.641,1.408,-.14,.161,.025,.201,inlet)
    }
    if(proto){
      // A vented motor cover fills the deck between the tail fins.
      for(const s of [-1,1])for(let i=0;i<3+power;i++){
        const z=1.521+i*.077,y=.879-i*.012;
        rod([s*.081,y,z],[s*.511,y,z],.026,i===0?inlet:carbon)
      }
    }
    // Wedge scoop with a dark intake and two metal vanes.
    const w=(club?1.18:evo?.82:1)*(.235+.019*power);
    const h=(club?.022:0)+.882+.016*power;
    const skin=power>=2?carbon:power?deck:'#3b3541';
    const mouth=[[w,.813,-1.412],[-w,.813,-1.412],[-w+.029,h,-1.412],[w-.029,h,-1.412]];
    car.quad(...mouth,rubber);
    car.quad(mouth[2],mouth[3],[w*.73,.876,-.974],[-w*.73,.876,-.974],skin,null,1.31);
    box(0,h,-1.412,w*2-.052,.015+.003*power,.036,inlet);
    if(power>=2){
      // Finned charge cooler below the plate. The high-boost intake
      // splits in two, with a central spine and a polished front lip.
      for(let j=0;j<=power;j++)box(0,.224+.022*j,-2.181,.764,.009,.009,j===0?inlet:metal);
      if(power>=3){
        box(0,.5*(.813+h),-1.422,.038,h-.813,.039,metal);
        rod([0,h,-1.41],[0,.878,-.974],.014,inlet)
      }
    }
    for(let s of [-1,1]){
      const x=w*s;
      car.quad([x,.807,-1.412],[x-.029*s,h,-1.412],[x*.73,.876,-.974],[x*.73,.851,-.974],skin);
      rod([x,.813,-1.413],[x-.029*s,h,-1.413],.009,skin);
      box(.41*x,.5*(.813+h),-1.414,.009,h-.813,.017,metal);
      if(evo){
        const lip=[s*.416,.867,-1.31];
        car.tri([s*.327,.823,-1.249],lip,[s*.533,.822,-1.249],black);
        car.tri([s*.327,.823,-1.249],lip,[s*.402,.872,-.969],body);
        car.tri([s*.533,.822,-1.249],lip,[s*.402,.872,-.969],stripe)
      }else{
        for(let j=0;j<2+power;j++){
          const z=-1.52+.079*j,y=.777+(z+1.52)*.146;
          const vent=(x,d,e)=>[x*s,y+d*.146+e+.021*(1-x/.696),z+d];
          car.quad(vent(.383,0,0),vent(.544,0,0),vent(.533,.052,.007),vent(.378,.052,.007),black);
          car.quad(vent(.383,.053,.009),vent(.539,.053,.009),vent(.532,.061,.009),vent(.382,.061,.009),aluminium);
        }
      }
    }
    const exhaust=(x)=>{
      const p=(j,r,z)=>[x+r*cos(j*TAU/10),.152+r*sin(j*TAU/10),z];
      for(let j=0;j<10;j++){
        car.quad(p(j,.066,2.1),p(j+1,.066,2.1),p(j+1,.069,2.256),p(j,.069,2.256),metal,null,.86+.3*sin((j+.5)*TAU/10));
        car.quad(p(j,.069,2.256),p(j+1,.069,2.256),p(j+1,.054,2.256),p(j,.054,2.256),power>=2?inlet:aluminium);
        car.tri(p(j,.055,2.256),p(j+1,.055,2.256),[x,.152,2.256],black)
      }
    };
    exhaust(-.506);
    if(twin)exhaust(.506)
  }
  if(dash||state.season){
    const x=.092,y=.951,z=-.462;
    rod([x,.853,-.452],[x,y,z],.013,rubber);
    box(x,.866,-.452,.096,.018,.074,rubber);
    box(x,y,z,.134+.01*camera,.074,.042,carbon);
    box(x,y,z+.022,.104,.051,.003,camera?'#5ea1ae':'#162936');
    if(dash)box(x,y+.035,z,.139+.01*camera,.011,.045,video);
    box(x,y,z-.033,.052,.05,.028,'#818690');
    box(x,y,z-.052,.041,.039,.017,'#181929');
    box(x,y,z-.062,.024,.024,.005,'#436895');
    car.mode=8;
    box(x+.048,y+.011,z-.024,.01,.011,.007,'#fa4935');
    car.mode=0;
    if(camera){
      // Roof action camera, then a long lens, sun hood and rear unit.
      // Keep the lens ahead of the cargo pod on short roofs.
      const y0=1.404+.014*camera,lens=.064+.009*camera;
      box(0,1.321,.041,.182,.047,.107,rubber);
      box(0,(1.33+y0)*.5,.041,.077,y0-1.33,.062,metal);
      box(0,y0,.032,.144+.018*camera,.113,.113,carbon);
      box(0,y0,-.049,lens,lens,.053,video);
      box(0,y0,-.084,lens*.83,lens*.83,.021,black);
      box(0,y0,-.096,lens*.55,lens*.55,.009,'#4c7699');
      box(-.063,y0+.018,-.03,.013,.013,.009,'#fd513b');
      if(camera>=2)box(0,y0+.059,-.02,.16+.017*camera,.019,.218,video);
      if(camera>=3)for(const s of [-1,1])box(s*.096,y0,-.008,.012,.074,.161,rubber);
      if(camera>=4){
        box(0,.681,2.139,.166,.057,.066,carbon);
        box(0,.681,2.179,.049,.043,.018,'#799cca');
        if(camera===5)box(0,.711,2.153,.184,.014,.083,video)
      }
    }
  }
  if(lamps){
    const gold=beam<2;
    const bulb=(x,y,r,z,tungsten)=>{
      const p=(j,w,d)=>[x+w*cos(j*TAU/12),y+w*sin(j*TAU/12),z+d];
      for(let j=0;j<12;j++){
        car.quad(p(j,r*.75,.107),p(j+1,r*.75,.107),p(j+1,r,0),p(j,r,0),carbon,null,.81+.41*sin(j*.52));
        car.quad(p(j,r,0),p(j+1,r,0),p(j+1,r*.78,-.006),p(j,r*.78,-.006),rimColor);
        car.mode=8;
        car.tri(p(j,r*.785,-.006),p(j+1,r*.785,-.006),[x,y,z-.015],tungsten?'#ffcd57':'#d7f0ff',null,.94+.061*sin(j*.58));
        car.mode=0
      }
      car.mode=8;
      box(x,y,z-.016,r*.86,r*.83,.004,tungsten?'#fff5b4':'#f5fcff');
      car.mode=0;
      lights.halo(x,y,z-.036,r*2.35,tungsten?'#ff9323':'#70bdff')
    };
    const pods=club||proto||evo;
    const y=proto?.586:evo?.33:.593;
    box(0,pods?y:.517,-2.191,beam?.89:.55,pods?.083:.028,.102,rubber);
    for(let s of [-1,1]){
      if(pods){
        // Square fog pods for Club, a lower valance bar for Evo and
        // a multi-cell lamp flush with the Proto blades.
        const n=beam+2;
        const lens=gold?'#ffcd57':'#d7f0ff';
        const step=.105-.004*beam;
        for(let i=0;i<n;i++){
          const x=s*(.5+i)*step,h=club?.137:proto?.062:.087;
          box(x,y,-2.239,step,h+.026,.043,i===n-1?rimColor:carbon);
          car.mode=8;
          box(x,y,-2.265,step-.018,h,.01,lens);
          car.mode=0;
          if(club)box(x,y,-2.274,step,.011,.007,metal)
        }
        lights.halo(s*n*step*.5,y,-2.292,.232,lens)
      }else{
        bulb(s*.117,.619,.111,-2.258,gold);
        if(beam)bulb(s*.321,.607,.077+.006*beam,-2.232,beam<4)
      }
      if(beam>=2)bulb(s*.548,.253,.052+.006*beam,proto?-2.246:-2.196,false);
      if(beam>=3){
        // A small cornering beam under each bumper guard.
        const x=s*.651;
        box(x,.445,-2.16,.19,.075,.086,rubber);
        car.mode=8;
        for(let i=0;i<beam-2;i++)box(x+(i-(beam-3)*.5)*.056,.445,-2.212,.046,.048,.019,'#ffe9a4');
        car.mode=0
      }
    }
  }
  if(wheels||alpine){
    for(let s of [-1,1])for(let z of [-.895,1.65]){
      const flap=(x,y)=>[s*x,y,z+(.348-y)*.23];
      const tip=.882+tyre*.012;
      car.quad(flap(.63,.336),flap(.882,.336),flap(tip,.048),flap(.63,.048),wheels?rubber:stripe,null,.65);
      const rear=(x,y)=>{const a=flap(x,y);a[2]+=.004;return a};
      car.quad(rear(.646,.094),rear(tip-.012,.094),rear(tip-.012,.069),rear(.646,.069),wheels?alloy:aluminium);
      car.quad(flap(.882,.336),rear(.882,.336),rear(tip,.048),flap(tip,.048),rubber)
    }
  }
  if(radio){
    const mast=(x,z,h)=>{
      const base=proto?1.225:mix(1.301,roof+.011,z/roofEnd);
      const pos=t=>[x,base+h*t,z+h*.32*t];
      box(x,base,z,.083,.045,.136,rubber);
      rod(pos(0),pos(.31),.015,carbon);
      rod(pos(.31),pos(1),.006,'#2b2735');
      rod(pos(.86),pos(1.02),.012,signal);
      if(aerial){
        for(let j=1;j<=aerial;j++)rod(pos(.054*j),pos(.054*j+.026),.019,aluminium);
        const beacon=Trip.tints[aerial];
        car.mode=8;box(...pos(1.015),.028,.031,.028,beacon);car.mode=0;
        lights.halo(...pos(1.015),.066,beacon)
      }
      if(aerial>=4){
        // A swept shark-fin amplifier around each mast foot.
        const fin=s=>[[x+.032*s,base,z-.082],[x+.017*s,base+.126,z+.04],[x+.032*s,base,z+.148]];
        for(const s of [-1,1])car.tri(...fin(s),carbon);
        const a=fin(1),b=fin(-1);
        car.quad(a[0],a[1],b[1],b[0],signal);car.quad(a[1],a[2],b[2],b[1],metal)
      }
    };
    const x=proto?.791:evo?.532:.423,z=proto?1.95:club?1.463:evo?.794:.856;
    mast(x,z,.29+.057*aerial);
    if(aerial>=2)mast(-x,z,.192+.046*aerial)
  }
  if(wing||evo){
    const stage=wing?1+aero:0;
    const h=club?1.414+stage*.023:evo?1.207+stage*.026:proto?.966+stage*.031:.966+stage*.042;
    const w=proto?.775:evo?.905:.722+stage*.023;
    const blade=(x,t,y)=>[x,h+(.041+.008*stage)*t+y,1.877+.256*t];
    const edge=wing?foil:stripe;
    car.quad(blade(-w,0,0),blade(w,0,0),blade(w,1,0),blade(-w,1,0),carbon);
    car.quad(blade(-w,1,-.027),blade(w,1,-.027),blade(w,1,0),blade(-w,1,0),edge);
    car.quad(blade(-w,0,-.027),blade(w,0,-.027),blade(w,1,-.027),blade(-w,1,-.027),black);
    car.quad(blade(-w,0,0),blade(w,0,0),blade(w,0,-.027),blade(-w,0,-.027),trim);
    for(let s of [-1,1]){
      const mount=alpine?[s*.666,.875,1.921]:[s*.584,club?1.364:proto?.79:.922,1.921];
      rod(mount,blade(s*.619,.5,-.025),.029,carbon);
      const x=s*w;
      if(evo){
        car.quad(blade(x,-.29,-.115),blade(x,1.18,-.086),blade(x,1.18,.094),blade(x,-.29,.032),carbon);
        rod(blade(x,-.29,.034),blade(x,1.18,.094),.012,stripe);
        rod([s*.703,.915,2.017],blade(s*.619,.66,-.021),.021,stripe)
      }
      car.quad(blade(x,-.06,-.061),blade(x,1.09,-.066),blade(x,1.09,.056+.017*aero),blade(x,.19,.021),body);
      rod(blade(x,-.047,-.021),blade(x,1.074,.014+.017*aero),.016,edge);
      if(aero>=3)rod(mount,blade(s*.351,.58,-.025),.018,metal)
    }
    if(aero){
      if(aero>=2||evo||proto){
        const p=(s,t)=>blade(s*w,t+.49,aero>=4?.043+.037*t:-.056);
        car.quad(p(-1,0),p(1,0),p(1,.7),p(-1,.7),carbon);
        rod(p(-1,.71),p(1,.71),.012,edge)
      }
      box(0,.144,-2.13,1.41,.03,.22,carbon);
      box(0,.151,-2.24,1.41,.015,.006,edge);
      if(aero===5)for(let i=-2;i<=2;i++)box(.244*i,.158,2.117,.021,.129,.229,carbon)
    }
  }
  if(rack){
    // Feet stay flush to the roof despite the different rake of each shell.
    for(const z of [.206,.729]){
      box(0,1.359,z,1.142,.031,.045,metal);
      const base=mix(1.301,roof+.011,z/roofEnd)-.012;
      for(const s of [-1,1])box(s*.489,(base+1.359)*.5,z,.097,1.359-base,.071,carbon)
    }
    if(club||evo||proto){
      // Sports shells carry a clamshell pod. The hatch has room for a
      // longer case. Two narrow pods flank the prototype's centre channel.
      const h=.092+.027*cargo;
      for(const side of proto?[-1,1]:[0]){
        let last;
        for(const [z,y,w] of [[.099,.28,.7],[.338,.86,.98],[.698,1,1],[club?1.286:.822,.54,.91]]){
          const r=w*(proto?.211:.506),x=side*.277;
          const corner=(s,d,t)=>[x+r*s*t,1.369+h*y*d,z];
          const row=[corner(-1,0,.91),corner(-1,.27,1),corner(-1,1,.77),corner(1,1,.77),corner(1,.27,1),corner(1,0,.91)];
          if(last){
            for(let i=1;i<=6;i++){
              const k=i%6;
              car.quad(last[i-1],row[i-1],row[k],last[k],i===3?body:i===2||i===4?shade:carbon)
            }
            for(const k of [1,4])rod(last[k],row[k],.011,strap);
            if(cargo>=2)for(const x of cargo>=4?[.29,.71]:[.5])
              rod(interp(last[2],last[3],x),interp(row[2],row[3],x),.016,strap)
          }
          if(!last||z>.8){
            car.quad(row[0],row[1],row[4],row[5],carbon);
            car.quad(row[1],row[2],row[3],row[4],shade)
          }
          last=row
        }
      }
    }else{
      // Two metal tie-downs wrap the hard case and its coloured lid.
      const caseY=1.47+.029*cargo;
      const caseCol=cargo>=4?'#603b3a':cargo>=2?'#4c6267':'#6a5a46';
      box(0,1.389,.466,1.107,.046,.638,carbon);
      box(0,(1.41+caseY)*.5,.465,.921,caseY-1.41,.518,caseCol);
      box(0,caseY,.465,.948,.036,.545,caseCol);
      box(0,caseY-.022,.465,.929,.011,.522,rubber);
      for(const s of [-1,1]){
        box(s*.337,caseY+.024,.466,.048,.014,.588,strap);
        for(let e of [-1,1]){
          box(s*.337,(caseY+1.38)*.5,.466+e*.29,.048,caseY-1.33,.017,strap);
          box(s*.337,1.429,.466+e*.301,.052,.036,.017,aluminium)
        }
        box(s*.474,1.43,.46,.027,.037,.139,rubber);
        for(let j=0;j<4;j++)box(s*(.139+.043*j),1.44,.199,.014,.054,.019,carbon);
        box(s*.448,1.423,.192,.023,.032,.03,metal)
      }
      if(cargo){
        box(0,1.451,.199,.121,.032,.029,aluminium);
        if(cargo>=2)box(0,1.482,.739,.317,.053,.01,strap);
        if(cargo>=3){
          box(0,caseY-.061,.465,.929,.029,.528,rubber);
          for(const s of [-1,1])box(s*.465,caseY-.061,.465,.026,.067,.185,metal)
        }
        if(cargo>=4)for(const s of [-1,1])
          rod([s*.305,caseY+.025,.194],[-s*.305,caseY+.025,.737],.017,strap)
      }
    }
  }
  if(lift){
    // Wide rocker guards sit outside the skirts on the sports shells.
    const side=club||evo||proto?.909:.847;
    box(0,.113,-1.998,.956+.107*spring,.042,.38,metal);
    box(0,.112,-2.195,.94+.061*spring,.037,.014,rail);
    for(const s of [-1,1]){
      box(s*(side-.05),.136,0,.101,.063,1.714,carbon);
      box(s*side,.139,0,.021,.027,1.713,rail);
      if(spring)box(s*.628,.182,-2.16,.071,.053,.084,rail);
      if(spring>=2){
        rod([s*side,.136,-.76],[s*(side+.044),.109,-.54],.024,metal);
        rod([s*(side+.044),.109,-.54],[s*(side+.044),.109,.54],.024,rail);
        rod([s*(side+.044),.109,.54],[s*side,.136,.76],.024,metal)
      }
      if(spring>=3)rod([s*.64,.232,2.139],[0,.099,2.147],.022,metal);
      if(spring>=4)rod([s*.36,.12,-2.205],[s*.727,.289,-2.17],.026,rail)
    }
  }
  if(team){
    // Enamelled door mirrors, team stripe and additional fender pins.
    for(const s of [-1,1]){
      rod([.858*s,.924,-.625],[.968*s,.92,-.62],.017,enamel);
      box(.833*s,.191,0,.014,.021,1.72,enamel);
      if(race)rod([s*.588,1.32,-.028],[s*.59,roof+.023,roofEnd-.014],.009+.002*race,enamel);
      if(race>=2)box(.65*s,.754,-1.676,.052,.01,.052,aluminium);
      if(race>=3)for(let j=0;j<race-2;j++)
        rod([s*.727,.365+.046*j,2.138],[s*.511,.363+.046*j,2.146],.013,enamel)
    }
  }
  const crewPose=cockpitModel(car,nav,notes,crew);
  for(let i=2;i<6;i++){car.joint=i;rimModel(car,i%2?-1:1,wheels,tyre,alloy)}
  // The extra lights use the same local chassis transform as their mounts.
  // Reuse the tail end of the additive batch, with no change to the body.
  const staticLights=lights.length;
  const condition=serviceRig(car,glass,lights,engine,twin,wiperStart);
  const pose=(time,turn,gaze,event,brake=0)=>{
    crewPose(time,turn,gaze);
    lights.length=staticLights;
    condition(time,event);
    if(brake>.04){
      for(const s of [-1,1]){
        const x=s*((club||alpine)?.63:proto?.54:.47),y=proto?.688:.603;
        lights.halo(x,y,2.185,.674,[.91*brake,.108*brake,.04*brake]);
        lights.halo(x,y,2.19,.25,[brake,.38*brake,.16*brake])
      }
    }
    if(!(state.boost>0))return;
    const intensity=Math.min(1,state.boost*2.7);
    const wave=typeof reduce!=='undefined'&&reduce?0:sin(time*10.2)*.018+sin(time*6.13)*.02;
    for(let s of [-1,1]){
      lights.halo(s*.48,alpine?.654:model?.603:.724,proto?-2.24:model?-2.196:-2.163,.467*intensity,'#84d1ff');
      lights.halo(s*((club||alpine)?.63:.461),proto?.688:.565,2.184,.384*intensity,'#fe4c3b');
      const sill=s*((club||evo||proto)?.914:.859);
      lights.quad([sill,.141,-.78],[sill,.141,.78],[sill,.16,.78],[sill,.16,-.78],[.23*intensity,.86*intensity,.97*intensity,.83],null,1,8);
      if(alpine)lights.halo(s*.451,1.449,1.043,.219*intensity,'#ffeaca');
      if(proto){
        // A pair of lit trailing edges trace the fins in chase view.
        const fin=(x,y,z)=>[x*s,y,z];
        lights.quad(fin(.784,1.235,2.121),fin(.849,1.235,2.121),fin(.804,.794,2.153),fin(.742,.794,2.153),
          [.99*intensity,.39*intensity,.04,.79],null,1,8)
      }
      if(s>0&&!twin)continue;
      const x=s*.506,y=.152,z=engine?2.267:2.245;
      const len=(.191+wave)*intensity;
      const edge=k=>[x+.042*cos(k*TAU/8),y+.031*sin(k*TAU/8),z];
      for(let j=0;j<8;j++){
        const col=[.23*intensity,.49*intensity,.93*intensity,.42];
        lights.tri(edge(j),edge(j+1),[x,y-.012,z+len],col,null,1,8)
      }
      lights.halo(x,y,z+.035,.194*intensity,'#68bdff');
      lights.halo(x,y,z+.012,.109*intensity,'#ffe9d4')
    }
  };
  return {car,glass,lights,pose,lift:height}
}

// The maintenance rig shares the actual body, hub and headlamp transforms.
// It never repaints the atlas or rebuilds the crew when a work order changes.
function serviceRig(body,glass,lights,engine,twin,wiperStart){
  const staticGlass=glass.length;
  const lamp=[];
  for(const mesh of [body,lights]){
    const v=mesh.vertices;
    for(let i=0;i<mesh.length;i+=10){
      if(Math.abs(v[i+2])<2 || (mesh===body&&v[i+9]!==24))continue;
      lamp.push([mesh,i+5,v[i+5],v[i+6],v[i+7],v[i]<0?0:1])
    }
  }
  let wasDim=false,wasWet=false;
  const rest=body.vertices.slice(wiperStart,wiperStart+480);
  function sweep(time,wet){
    if(!wet&&!wasWet)return;
    wasWet=!!wet;
    if(!wet){body.vertices.set(rest,wiperStart);return}
    const angle=wet*(.5-.5*cos(time*4.38))*.971;
    const c=cos(angle),s=sin(angle);
    // Rotate within the inclined windshield's local plane.
    for(let i=0;i<rest.length;i+=10){
      const base=i<240?.021:.58;
      const arm=rest[i]-base,q=wiperStart+i;
      body.vertices[q]=base+c*arm;
      body.vertices[q+1]=rest[i+1]-s*arm*.515;
      body.vertices[q+2]=rest[i+2]-s*arm*.855;
    }
  }
  function voltage(time,fault){
    if(!fault&&!wasDim)return;
    wasDim=!!fault;
    const wave=reduce?.25:.5-.5*cos(3.7*time+.61*sin(2*time));
    const severity=fault?.52+fault*.48:0;
    const weak=1-severity*(.86+.125*wave);
    const good=1-fault*(.22+.16*wave);
    const side=Service.variant(1)&1;
    for(let k=0;k<lamp.length;k++){
      const saved=lamp[k],buf=saved[0].vertices,i=saved[1];
      const f=side===saved[5]?weak:good;
      buf[i]=saved[2]*f;buf[i+1]=saved[3]*f*f;buf[i+2]=saved[4]*f*f;
    }
  }
  const mud=new Mesh(2400);
  mud.joint=1;
  function splatter(){
    // Short, wind-swept chips follow the door sill, bonnet and bumper.
    // The paint stays legible below the transparent grit.
    const color=['#83563ad1','#4a3228db','#b18458b1','#51392ace','#bb8f68c4'];
    for(let side of [-1,1]){
      const flank=(y,z)=>[side*(.81+.033*smooth((y-.17)*5)),y,z];
      for(let j=0;j<93;j++){
        const i=j*13+127*side;
        const z=rand(i)*1.58-.86,y=.203+.365*rand(i+1)**2*(.68-.45*z);
        const w=.018+rand(i+2)**2*.14,h=w*(.11+rand(i+3)*.286);
        mud.quad(flank(y,z),flank(y+h,z+.024),flank(y+h*1.14,z+w),
          flank(y+h*.31,z+w*.59),color[j%5],null,1,7)
      }
      const hood=(x,z)=>[x*side,.694+(z+2.06)*.148+.021*(1-x/.7),z];
      for(let j=0;j<64;j++){
        const i=169+21*j+37*side;
        const x=.099+.54*rand(i),z=-2.008+.99*rand(i+3)**2;
        const s=.008+rand(i+7)**3*.031;
        mud.tri(hood(x,z),hood(x+s,z),hood(x+s*.73,z+s*2.7),color[j%5],null,1.08,7);
      }
      for(let j=0;j<51;j++){
        const i=j*16+side*41,x=side*(.155+.49*rand(i+1)),y=.20+rand(i+3)**2*.297;
        const h=.007+.028*rand(i+9),z=-(2.181-.099*max(0,Math.abs(x)-.39));
        mud.quad([x,y,z],[x+h,y+h*.32,z],[x+h*.24,y+h,z],[x-h*.77,y+h*.65,z],color[j%5],null,.88,7)
      }
    }
  }
  const scuff=new Mesh(1800);
  function rubber(){
    for(let joint=2;joint<6;joint++){
      scuff.joint=joint;
      const s=joint&1?-1:1;
      const p=(a,r)=>[s*(r>.298?.107:.112),cos(a)*r,sin(a)*r];
      for(let j=0;j<36;j++){
        const a=j*TAU/36,b=a+TAU/36,g=.81+rand(j+40)*.275;
        scuff.quad(p(a,.233),p(b,.233),p(b,.293),p(a,.293),'#694734bd',null,g,7);
        scuff.quad(p(a,.259),p(a+.075,.26),p(a+.095,.272),p(a,.268),'#d0a175bd',null,g,7);
        if(j%3===0)scuff.tri(p(a,.279),p(a+.16,.283),p(a+.176,.309),'#cf9157c6',null,g,7);
      }
    }
    scuff.joint=1;
  }
  function coat(mesh,strength){
    const from=glass.length;
    glass.add(mesh);
    const v=glass.vertices;
    for(let j=from+8;j<glass.length;j+=10)v[j]*=strength
  }
  const faults=new Float32Array(5);
  return function update(time,event){
    glass.length=staticGlass;
    const svc=typeof Service!=='undefined'&&Service;
    let active=false;
    for(let i=0;i<5;i++){
      const issue=svc&&svc.available(i);
      faults[i]=issue?.32+.68*clamp(1-svc.health(i)):0;
      if(issue)active=true
    }
    voltage(time,faults[1]);
    sweep(time,event?.kind==='rain'&&!reduce?event.gain:0);
    if(!active)return;
    if(faults[2]){
      if(!mud.length)splatter();
      coat(mud,.35+.65*faults[2])
    }
    if(faults[4]){
      if(!scuff.length)rubber();
      coat(scuff,.35+.65*faults[4])
    }
    if(faults[3]){
      const heat=faults[3],side=Service.variant(3)&1?1:-1;
      // The bonnet vent exhales a bent column into the slipstream.
      for(let i=0;i<14;i++){
        const u=mod(time*(reduce?.31:1.04)+i/14,1);
        const p=sin(u*Math.PI),z=-1.52+(.69+.56*heat)*u*u;
        const x=side*(.405+.13*u+.039*sin(time*4+i*.69));
        const y=.809+(.44+.385*heat)*u+.032*sin(1.7*i);
        const r=.034+(.116+.129*heat)*u;
        vapor(glass,x,y,z,r,.79*r,1.35*r,[.84,.858,.90,p*(.076+.091*heat)],i)
      }
    }
    if(faults[0]){
      const bad=faults[0],pulse=reduce?.33:Math.pow(.5+.5*cos(time*4.72+sin(time*2.16)),4);
      lights.halo(0,engine?.862:.831,engine?-1.446:-1.375,.19+.084*bad,[.84*bad*pulse,.297*bad*pulse,.053]);
      for(let side of [-1,1]){
        if(side>0&&!twin)continue;
        const x=.506*side,z=engine?2.287:2.266;
        const g=(.47+.53*bad)*pulse;
        lights.halo(x,.159,z,.285,[g,.39*g,.079*g]);
        lights.halo(x,.153,z,.099,[g,.85*g,.42*g]);
        for(let i=0;i<18;i++){
          const u=mod(time*(reduce?.25:1.45)+i/18,1);
          const strength=.5+.5*sin(time*4.72-u*3);
          const r=.088+u*.48;
          vapor(glass,x+side*(.153*sin(i*1.5)-.38)*u,.166+u*(.42+bad*.384),z+u*(4.71+bad),
            r,r*.89,r*1.37,[.474,.455,.543,(.126+.121*bad)*sin(u*Math.PI)*(.5+strength)],i)
        }
      }
    }
  }
}
// Three soft sections through a volume. Offset the axes per puff so
// the edge is irregular when viewed from above or alongside the car.
const puffUV=[[-1,-1],[1,-1],[1,1],[-1,1]];
function vapor(mesh,x,y,z,w,h,d,rgb,seed){
  const a=seed*2.39,c=cos(a),s=sin(a);
  const p=(u,v,k)=>[x+(u*c-v*s)*w,y+k*h,z+(u*s+v*c)*d];
  mesh.quad(p(-1,0,-1),p(1,0,-1),p(1,0,1),p(-1,0,1),rgb,puffUV,1,9);
  mesh.quad(p(0,-1,-1),p(0,1,-1),p(0,1,1),p(0,-1,1),rgb,puffUV,1,9);
  mesh.quad(p(-1,-1,0),p(1,-1,0),p(1,1,0),p(-1,1,0),rgb,puffUV,1,9)
}
