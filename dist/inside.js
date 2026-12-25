/* Rally chassis details. All geometry is in metres, with positive Z aft. */
(() => {
  'use strict';
  const pi = Math.PI, tau = pi * 2, sin = Math.sin, cos = Math.cos;
  const plus = (a,b) => [a[0]+b[0], a[1]+b[1], a[2]+b[2]];
  const sub = (a,b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
  const mul = (v,m) => [v[0]*m,v[1]*m,v[2]*m];
  const unit = a => mul(a,1/(Math.hypot(...a)||1));
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const tint = (color,k) => '#' + [1,3,5].map(i=>Math.min(255,Math.round(parseInt(color.slice(i,i+2),16)*k)).toString(16).padStart(2,'0')).join('');

  window.rimModel = function(mesh, side, level=0,grade=0,alloy='#d7d9de') {
    const N=24;
    const metal=[tint(alloy,.33),grade>=3?'#aca48e':tint(alloy,.79),tint(alloy,.64),alloy];
    const at = (x,r,a) => [side*x,r*cos(a),r*sin(a)];
    // Turn the tire, bead, rim lip, inner barrel and brake disc about the axle.
    // Successive rings vary axially as well as radially.
    const profile = [
      [-.085,.180],[-.095,.221,'#131216'],[-.109,.269,'#151418'],
      [-.100,.312,'#101013'],[-.080,.33,'#141318'],[-.042,.33,'#151418'],
      [-.037,.324,'#09080b'],[-.032,.33,'#201e20'],
      [.032,.33,'#111015'],[.037,.324,'#0a090c'],[.042,.33,'#201e21'],
      [.081,.33,'#151417'],[.100,.312,'#201f21'],[.109,.277,'#19191b'],
      [.108,.252,'#151517'],[.106,.227,'#1c1b1c'],[.103,.222,'#0b0b0e'],
      [.105,.217,'#605754'],[.106,.207,'#81756b'],[.098,.198,'#514847'],
      [.060,.193,'#372e2f'],[.033,.193,'#19171b'],[.033,.168,'#100e12'],
      [.044,.159,'#292429'],[.044,.076,'#241f23']
    ];
    for (let i=0;i<N;i++) {
      const a=i*tau/N,b=(i+1)*tau/N;
      for(let j=1;j<profile.length;j++) {
        const [x0,r0]=profile[j-1], [x,r,col]=profile[j];
        let finish=level&&j>=17&&j<21?metal[[2,3,1,0][j-17]]:col;
        // Painted bead and two opposing sidewall tyre marks. Reuse
        // existing tread segments to avoid decals fighting the rubber.
        if(grade>=2&&j===14&&i%12<3)finish='#988c7c';
        if(grade>=3&&j===16)finish=alloy;
        mesh.quad(at(x0,r0,a),at(x0,r0,b),at(x,r,b),at(x,r,a),tint(finish,.966+.034*sin(3.21*i)));
      }
      mesh.tri(at(-.085,.180,a),at(-.085,.180,b),[-.085*side,0,0],'#151418');
      mesh.tri(at(.044,.076,a),at(.044,.076,b),[.044*side,0,0],'#18151a');
      // Sipes wrapping the tread shoulders.
      for (let sign of [-1,1]) {
        const tread=(x,f)=>at(x*sign,.33*cos(pi/N)/cos(f-pi/N)+.0002,a+f);
        mesh.quad(tread(.045,0),tread(.081,.091),tread(.081,.126),tread(.045,.032),'#0a090c');
      }
    }
    // Forged, gravel and lightweight tarmac sets have their own spoke patterns.
    const spokes=level?[8,5,6,9,10,12][grade]:8;
    for(let i=0;i<spokes;i++) {
      function section(r,x,width) {
        const sweep=grade===3?.18:grade===4?(i%2?.13:-.13):grade===5?.1:0;
        const a=i*tau/spokes+sweep*(r-.06)/.14;
        const p=(s,d)=>[side*d,r*cos(a)-s*sin(a), r*sin(a)+s*cos(a)];
        return [p(-width,x-.022),p(-width*.73,x),p(width*.73,x),p(width,x-.022)];
      }
      const arm=level?[.024,.039,.033,.021,.015,.013][grade]:.018;
      const rings=[section(.059,.092,.032),section(.13,.102,arm),section(.177,.102,arm+.003),section(.202,.099,arm+.024)];
      for(let j=1;j<rings.length;j++){
        const l=rings[j-1],r=rings[j];
        for(let k=0;k<3;k++)mesh.quad(l[k],l[k+1],r[k+1],r[k],(level?metal:['#332e2e','#5e5552','#4d4541'])[k]);
      }
    }
    const hub=(yc,zc,r,x0,x1,n,rim,cap)=>{
      const p=(i,x)=>[x*side,yc+r*cos(i*tau/n),zc+r*sin(i*tau/n)];
      for(let i=0;i<n;i++){
        mesh.quad(p(i,x0),p(i+1,x0),p(i+1,x1),p(i,x1),rim);
        mesh.tri(p(i,x1),p(i+1,x1),[x1*side,yc,zc],cap);
      }
    };
    hub(0,0,.082,.043,.094,16,'#302b2d',level?metal[2]:'#574e4d');
    hub(0,0,.028,.094,.1,10,'#373033',level?alloy:'#282528');
    for(let i=0;i<5;i++){
      const y=.051*cos(i*tau/5),z=.051*sin(i*tau/5);
      hub(y,z,.013,.094,.096,6,'#262327','#1c191d');
      hub(y,z,.007,.096,.104,6,'#3b3737','#8d8377');
    }
  };

  window.cockpitModel = function(mesh, navigator=0,grade=0,crew='#d7d9de') {
    const X=.447;
    function connect(a,b,col) {
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length;
        mesh.quad(a[i],a[j],b[j],b[i],typeof col==='string'?col:col(i));
      }
    }
    function cap(r,c,col) {
      for(let i=0;i<r.length;i++)mesh.tri(r[i],r[(i+1)%r.length],c,col);
    }
    function ring(n,fn) {
      return Array.from({length:n},(_,i)=>fn(i*tau/n,i));
    }
    // Tapered cross sections around an arbitrary axis.
    function tube(a,b,ra,rb,color,n=6,sealed=false) {
      let d=unit(sub(b,a)),u=unit(cross(d,Math.abs(d[0])<.95?[1,0,0]:[0,0,1])),v=cross(d,u);
      const nrm=t=>plus(mul(u,cos(t)),mul(v,sin(t)));
      const loop=(p,r)=>ring(n,t=>plus(p,mul(nrm(t),r)));
      let l=loop(a,ra),r=loop(b,rb);
      connect(l,r,i=>{let [x,y,z]=nrm((i+.5)*tau/n);return tint(color,.81+.19*y-.11*z+.06*x)});
      if(sealed) {cap(l,a,tint(color,.73));cap(r,b,color)}
    }
    // Cabin, door padding, rear parcel shelf and low-back racing seats.
    mesh.box(0,.245,.04,1.46,.06,1.61,'#171419');
    mesh.box(0,.42,-.01,.31,.32,1.56,'#1a181e');
    mesh.box(0,.776,.975,1.40,.11,.44,'#1c181b');
    for(let s of [-1,1]) {
      const x=s*X;
      mesh.box(.733*s,.632,.07,.049,.35,1.47,'#181619');
      mesh.box(x,.358,.173,.43,.112,.48,'#29252b');
      const seat=(y,z,w,d)=>ring(8,a=>[x+w*sin(a),y,z-d*cos(a)]);
      const profile=[seat(.38,.4,.201,.083),seat(.925,.516,.234,.07),seat(1.0,.533,.141,.064),seat(1.17,.552,.117,.068),seat(1.2,.556,.087,.051)];
      for(let i=1;i<profile.length;i++)connect(profile[i-1],profile[i],k=>tint('#26232b',.86+.17*cos((k+.5)*pi/4)));
      cap(profile[4],[x,1.208,.556],'#302932');
      const edge= [x+.18,.918,.42];
      tube([x+.191,.56,.331],edge,.048,.045,'#27232b',5,true);
      tube([x-.191,.56,.331],[x-.18,.918,.42],.048,.045,'#27232b',5,true);
      tube([.618*s,.64,.78],[.575*s,1.212,.749],.024,.024,'#363037',6);
      tube([.575*s,1.208,.749],[-.56*s,.752,.799],.018,.018,'#242229',5);
    }
    tube([-.576,1.211,.745],[.576,1.211,.745],.025,.025,'#302d32',6);
    // Glare shield, instrument cowl, binnacle and switches.
    mesh.box(0,.755,-.557,1.40,.154,.344,'#18161a');
    mesh.quad([-.703,.833,-.719],[.703,.833,-.719],[.703,.862,-.404],[-.703,.862,-.404],'#312b2e');
    mesh.box(X,.846,-.483,.39,.093,.194,'#231f23');
    mesh.box(X,.851,-.38,.336,.073,.026,'#100f11');
    for(let i=-1;i<=1;i++) {
      const p=[X+.095*i,.853,-.364];
      tube(p,plus(p,[0,0,.005]),.031,.031,'#464346',8,true);
      tube(plus(p,[0,0,.007]),plus(p,[.012,.013,.007]),.002,.002,'#e68550',3);
    }
    mesh.box(0,.749,-.375,.19,.124,.022,'#100e11');
    mesh.box(-.017,.781,-.361,.115,.017,.007,'#71969a');
    // The seat carries the back of the pelvis and both shoulder blades.
    // Forward is -Z. Shoulders and hips are about 470 mm apart along the seat.
    const pairs=[-1,1],suitStart=mesh.length;
    mesh.mode=7;
    const blend=(a,b,f)=>plus(a,mul(sub(b,a),f));
    function shape(rows,n=12){
      const loops=rows.map(([y,z,w,d])=>ring(n,a=>[X+w*sin(a),y,z-d*cos(a)]));
      for(let j=1;j<loops.length;j++)connect(loops[j-1],loops[j],i=>{
        const a=tau*(i+.5)/n;
        return tint(rows[j][4],.77+.20*cos(a)+.11*sin(a));
      });
      const [y,z,,,col]=rows[rows.length-1];
      cap(loops[loops.length-1],[X,y,z],col);
    }
    shape([[.419,.202,.159,.124],[.525,.22,.158,.121,'#191a28'],
      [.64,.247,.133,.119,'#1c2032'],[.729,.277,.146,.119,'#1f2636'],
      [.844,.303,.174,.133,'#212538'],[.906,.321,.187,.134,'#212938'],
      [.937,.331,.197,.12,'#242a38'],[.966,.332,.168,.105,'#32364c'],
      [.989,.333,.094,.084,'#202538'],[.992,.333,.072,.076,'#1a2030']]);
    // Feet resting at the pedals, knees below the cowl.
    for(const s of pairs){
      const hip=[X+s*.089,.495,.209],knee=[X+s*.114,.563,-.201],ankle=[X+s*.104,.347,-.533];
      tube(hip,knee,.089,.073,'#212539',8,true);
      tube(knee,ankle,.071,.044,'#22273d',8,true);
      tube(ankle,[ankle[0],.402,-.662],.052,.038,'#191620',7,true);
      mesh.box(ankle[0],.385,-.679,.07,.092,.013,'#383337');
    }
    // The neck begins inside the collar and joins the skull behind the jaw.
    shape([[.966,.333,.063,.071],[1.019,.343,.055,.061,'#51342b'],
      [1.046,.352,.052,.054,'#43281f'],[1.096,.361,.056,.055,'#3b2420']]);
    shape([[.949,.336,.086,.084],[.981,.334,.079,.084,'#191c2c'],
      [.993,.337,.076,.078,'#37405c'],[1.003,.337,.073,.076,'#5a5960'],
      [1.011,.338,.069,.074,'#232637']]);
    // Four-point harness follows the chest and curves back over the shoulders.
    for(const s of pairs){
      const path=[[.12,.898,.49],[.124,.967,.388],[.116,.981,.326],
        [.109,.969,.241],[.098,.94,.211],[.087,.899,.194],
        [.073,.841,.174],[.063,.725,.16],[.029,.609,.117]];
      for(let j=1;j<path.length;j++){
        const point=(k,w,offset)=>{const [r,y,z]=path[k];
          return [X+s*(r+w),y+offset*(k<4?1:0)-w*(k===2?.22:0),z+offset*(k<3?1:-1)+w*(k===3?.39:k===4?.27:k===5?.15:0)]};
        for(const [w,offset,col] of [[.031,0,'#100e17'],[.021,.0015,'#632621'],[.013,.003,'#73402a']]){
          mesh.quad(point(j-1,-w,offset),point(j-1,w,offset),point(j,w,offset),point(j,-w,offset),col,null,j==3?1.17:j>4?.71:1)
        }
      }
      mesh.box(X+s*.089,.904,.188,.064,.033,.014,'#24202a');
      mesh.box(X+s*.089,.904,.18,.05,.024,.004,'#785938');
      mesh.box(X+s*.089,.904,.177,.04,.011,.003,'#49302a');
      tube([X+s*.173,.575,.293],[X,.595,.115],.026,.028,'#461d1a',5);
    }
    tube([X,.598,.096],[X,.598,.122],.047,.048,'#63402d',8,true);
    // Ease down into the bucket. Taper the offset to zero at the pelvis.
    for(let i=suitStart;i<mesh.length;i+=10){
      const f=Math.min(1,Math.max(0,(mesh.vertices[i+1]-.59)/.32));
      mesh.vertices[i+1]-=.017*f;
    }
    // The rim and the glove grips share this tilted coordinate system.
    const sw=[X,.818,-.162], up=.94, slope=Math.sqrt(1-up*up);
    const handPos=(a,r=.165,n=0)=>plus(sw,[r*sin(a),r*cos(a)*up+n*slope,-r*cos(a)*slope+n*up]);
    tube([X,.735,-.425],sw,.042,.034,'#181619',8);
    const wheelStart=mesh.length;
    const rim=a=>ring(8,b=>handPos(a,.165+.015*cos(b),.015*sin(b)));
    for(let j=0;j<32;j++){
      const c=j<1||j>=31?'#856138':'#252329';
      connect(rim(j*pi/16),rim((j+1)*pi/16),k=>tint(c,.78+.24*cos((k+.5)*pi/4)));
    }
    for(const a of [-1.52,1.52,pi])tube(sw,handPos(a),.019,.011,'#3a383d',5);
    tube(sw,handPos(0,0,.026),.053,.052,'#201e22',10,true);
    tube(handPos(0,0,.026),handPos(0,0,.03),.025,.025,'#433333',8,true);
    // Sleeves are shaped around the elbow, with curved deltoids over the armholes.
    const elbows=[];
    for(const s of pairs){
      const a=s*1.17,shoulder=[X+s*.165,.889,.302],elbow=[X+s*.204,.68,.092];
      const wrist=plus(blend(elbow,handPos(a),.77),[s*.003,0,0]);
      elbows.push([mesh.length,elbow,wrist]);
      const upper=unit(sub(elbow,shoulder)),lower=unit(sub(wrist,elbow));
      const cut=(point,dir,r)=>{
        const v=unit(cross([1,0,0],dir)),u=cross(dir,v);
        return ring(10,b=>plus(point,plus(mul(u,r*cos(b)),mul(v,r*sin(b)))));
      };
      // Ring normals swing from the shoulder to the upper arm and around the bent elbow.
      const bend=unit(plus(upper,lower));
      let prev=null;
      function section(p,d,r,c,flatten=1){
        const loop=cut(p,d,r);
        for(let v of loop)v[0]=p[0]+(v[0]-p[0])*flatten;
        if(prev)connect(prev,loop,i=>{
          const normal=unit(sub(blend(loop[i],loop[(i+1)%10],.5),p));
          return tint(c,.82+normal[0]*.1+normal[1]*.19-normal[2]*.08)
        });
        prev=loop;
      }
      const top=f=>blend(shoulder,elbow,f),arm=f=>blend(elbow,wrist,f);
      section(top(-.21),upper,.028,'#26293d');
      cap(prev,top(-.22),'#333847');
      section(top(-.14),upper,.063,'#404564',.91);
      section(top(.02),upper,.086,'#303651',.89);
      section(top(.17),upper,.083,'#2e334e',.88);
      section(top(.205),upper,.081,'#68573e',.89);
      section(top(.235),upper,.079,'#51412e',.9);
      section(top(.44),upper,.071,'#2c3453');
      section(top(.62),upper,.063,'#313853');
      section(top(.71),upper,.066,'#242b44');
      section(top(.76),upper,.062,'#20243b');
      section(top(.81),upper,.062,'#272e48');
      section(elbow,bend,.069,'#2e344b');
      section(arm(.225),lower,.066,'#2d3452');
      section(arm(.42),lower,.062,'#313750');
      section(arm(.61),lower,.053,'#282d46');
      section(arm(.70),lower,.053,'#22263d');
      section(arm(.76),lower,.05,'#66533f');
      section(arm(.79),lower,.048,'#1c1c24');
      section(wrist,lower,.041,'#252531');
      section(plus(blend(wrist,handPos(a),.6),[s*.008,-.002,0]),lower,.044,'#21212a');
      cap(prev,handPos(a,.171,.008),'#23222a');
      // Curved glove backs, four knuckles hooked over the rim and opposing thumbs.
      for(let j=0;j<4;j++){
        const f=a+s*(j-1.5)*.117;
        const knuckle=handPos(f,.189,.019);
        tube(plus(handPos(f,.169,.042),[0,-.026,0]),knuckle,.016,.014,'#282732',5,true);
        tube(knuckle,handPos(f,.184,-.016),.014,.012,'#32303a',5,true);
        tube(handPos(f,.184,-.016),handPos(f,.159,-.024),.012,.011,'#24232d',5,true);
      }
      tube(plus(handPos(a,.148,.045),[0,-.036,0]),handPos(a-s*.206,.135,.009),.021,.016,'#2a2934',6,true);
      tube(handPos(a-s*.206,.135,.009),handPos(a-s*.284,.147,-.005),.016,.013,'#47404a',6,true);
    }
    const headStart=mesh.length;
    // Sculpt in millimetres around the ear line. The four leading columns
    // define the bridge and the cheeks, the last three close around the skull.
    // Elevation, half-width, central depth, cheek depths, ear and occiput.
    const skull=[
      [-107,22,-83,-82,-81,-80,-79,-77,-75,-70,-66,-63],
      [-103,39,-92,-91,-90,-88,-84,-77,-66,-56,-49,-45],
      [ -96,51,-97,-96,-95,-91,-85,-76,-61,-39,-25,-22],
      [ -88,57,-97,-96,-95,-91,-81,-68,-45,-18, -2,  2],
      [ -75,64,-95,-95,-93,-90,-83,-69,-42, -4, 25, 38],
      [ -64,68,-99,-99,-96,-92,-85,-68,-39,  0, 40, 62],
      [ -54,71,-101,-100,-97,-93,-86,-70,-38, 2, 53, 77],
      [ -44,74,-101,-99,-97,-92,-86,-73,-44, 1, 62, 85],
      [ -36,77,-105,-102,-98,-91,-86,-76,-49, 0, 68, 91],
      [ -29,79,-116,-112,-104,-91,-86,-77,-55, 0, 73, 95],
      [ -23,80,-121,-115,-101,-92,-86,-78,-58, 0, 75, 96],
      [ -11,81,-111,-103,-96,-92,-87,-78,-58, 1, 79, 98],
      [   2,81,-103,-97,-92,-91,-85,-75,-56, 1, 81, 99],
      [  12,81,-101,-98,-96,-94,-89,-78,-56, 1, 83,100],
      [  21,81,-101,-100,-99,-98,-92,-80,-55,1, 85,100],
      [  32,81,-100,-99,-98,-96,-91,-77,-53,1, 84, 99],
      [  56,80,-96,-96,-94,-92,-85,-72,-48, 1, 79, 94],
      [  79,73,-80,-80,-79,-78,-72,-61,-39, 1, 64, 81],
      [  96,54,-58,-58,-57,-55,-51,-43,-26, 3, 45, 59],
      [ 108,19,-18,-18,-17,-16,-15,-12, -6, 5, 23, 26]
    ];
    const fractions=[0,.092,.19,.35,.535,.76,.932,1,.696,0];
    const head=(x,y,z)=>[x*.001,y*.001,z*.001];
    const skinBands=['#512f25','#583227','#623b2c','#69412f','#754834',
      '#794835','#84543e','#814e3b','#81503a','#895840','#966144',
      '#97684e','#83503a','#87503c','#8f5b41','#8f5e45','#8e5e47','#754632','#503222'];
    // A close-fitting surface for the eyelids, lips and brows, following the planes underneath.
    function skinDepth(x,y){
      let j=0,k=1;
      while(skull[j+1][0]<y)j++;
      function rowZ(row) {
        const f=Math.abs(x)/row[1];
        k=1;while(k<7&&fractions[k]<f)k++;
        const frac=(f-fractions[k-1])/(fractions[k]-fractions[k-1]);
        return row[1+k]+(row[k+2]-row[1+k])*frac;
      }
      const a=skull[j],b=skull[j+1],f=(y-a[0])/(b[0]-a[0]);
      return rowZ(a)*(1-f)+rowZ(b)*f
    }
    const lids=[];
    for(const s of pairs){
      const net=skull.map(([y,w,...depths])=>depths.map((z,i)=>head(s*w*fractions[i],y,z)));
      for(let j=1;j<net.length;j++){
        for(let i=0;i<9;i++){
          const a=net[j-1],b=net[j],key=skinBands[j-1];
          let factor=[1,1,.98,1.01,.92,.79,.64,.54,.48][i];
          if(s<0)factor*=i>2?.76:.85;
          if(i<=1&&j>=9&&j<=12)factor*=[i===0?.97:.88,1.05,s==1?.91:.77,.97][j-9];
          if(i>=2&&i<=4&&j===12)factor*=.89;
          if(j<5&&i>=4)factor*=.96;
          const hairBase=(i>=7&&j>=7)||(i>=6&&j>=16)||(i>=4&&j>=18);
          mesh.quad(a[i],a[i+1],b[i+1],b[i],hairBase?'#1e1514':tint(key,factor));
        }
      }
      cap(net[0],head(0,-107,-74),'#533327');
      cap(net[net.length-1],head(0,111,3),'#452b24');
      function stripe(points,color,offset=1){
        let first;
        for(const [x,hi,lo] of points){
          const p=y=>head(x*s,y,skinDepth(x,y)-offset*.76);
          const edge=[p(hi),p(lo)];
          if(first)mesh.quad(first[0],edge[0],edge[1],first[1],color);
          first=edge;
        }
      }
      // Broad brows, unforced eye crease, and narrow, tilted almond-shaped openings.
      stripe([[11,21,17],[18,24,17],[32,26,19],[43,26,19],[53,23,17],[61,17,16]],'#38221e',2.2);
      stripe([[14,22,18],[31,25,20],[44,25,20],[55,21,18],[61,17,17]],'#241819',2.85);
      stripe([[15,4,3],[24,9,7],[37,10,8],[45,9,7],[53,6,6]],'#5a3327',1.25);
      stripe([[17,-4,-4],[28,-6,-9],[39,-5,-9],[49,-2,-4]],'#81503a',1.1);
      const start=mesh.length;
      stripe([[15,-1,-1],[22,3,-4],[31,4,-5.7],[41,4,-5],[50,1,0]],s<0?'#795942':'#906e56',1.8);
      const iris=mesh.length;
      stripe([[23,2,-2],[25,3,-5],[32,3,-6],[35.5,3,-4],[36,2,-2]],'#36211e',3.3);
      stripe([[25,3,-1],[27,3,-4],[32,3,-4.7],[34,3,-2]],'#180f11',3.8);
      stripe([[30,1,-1],[32,1,-1]],'#735142',4.1);
      const lash=mesh.length;
      stripe([[14,-1,-2],[22,5,1.5],[30,6.2,1.3],[40,6,1],[49,4,0],[54,2,2]],'#39221d',4.5);
      lids.push({start,iris,lash,end:mesh.length});
      // The wings of the nose turn into the shadow on the upper lip.
      stripe([[3,-34,-34],[7,-31,-35],[11,-31,-34],[16,-32,-32]],'#482319',2.7);
      stripe([[0,-24,-27],[4,-23,-26],[7,-24,-24]],'#9a6548',1.25);
      stripe([[0,-53,-59],[7,-52,-58],[15,-55,-58],[26,-57,-57]],'#63332b',1.6);
      stripe([[0,-59,-65],[8,-59,-64],[16,-59,-63],[25,-57,-57]],'#86503e',2);
      stripe([[0,-56,-59],[9,-55,-59],[16,-56,-59],[24,-56,-58],[27,-55,-56]],'#3e231e',3);
      stripe([[0,-65,-69],[9,-65,-68],[16,-65,-65]],'#5b362a',1.3);
      // The outer helix wraps behind the jaw. Inset the bowl and the tragus.
      const ear=[[ -13,6],[-8,13],[6,14],[15,9],[17,-3],[13,-20],[5,-34],[-4,-38],[-12,-35],[-13,-22],[-11,-14]];
      const loop=(w,f)=>ear.map(([z,y])=>head(s*(w+.16*z+.05*(y+10)),(y+12)*f-16,z*f-2));
      const root=loop(76,1),helix=loop(92,1),rim=loop(95,.75),bowl=loop(87,.6);
      connect(root,helix,'#6a3e30');
      connect(helix,rim,i=>i<4?'#97654d':'#7b4836');
      connect(rim,bowl,'#5e362b');cap(bowl,head(s*86,-17,-5),'#563226');
      mesh.tri(head(s*92,-19,-14),head(s*96,-14,-9),head(s*92,-8,-14),'#86503b');
    }
    // Swept, layered hair, kept clear of the ear and tapered behind it.
    const hairCols=['#181315','#211818','#291d1b','#2d1f1b','#37241f','#271919'];
    const hairline=[
      [0,70,-92],[24,69,-90],[48,64,-81],[64,54,-68],[71,40,-55],
      [78,30,-47],[80,9,-35],[82,-8,-23],[84,10,-15],[85,14,9],
      [84,4,21],[80,-37,31],[72,-56,55],[51,-68,75],[0,-71,86]
    ];
    for(const s of pairs){
      const row=hairline.map(([x,y,z],i)=>head(s*x,y+(i<6&&i>0?s*2:0),z));
      const loops=[row];
      for(const [rx,h,rz,zoffset] of [[93,55,106,3],[84,86,94,5],[64,109,66,8],[34,119,38,12]]){
        loops.push(row.map(([x,y,z],i)=>{
          const a=Math.atan2(Math.abs(x)*1.12,-z);
          return head(rx*s*sin(a),h+(h<65?Math.max(-45,Math.round(cos(a)*32)):Math.round(cos(a)*5)),zoffset-rz*cos(a))
        }));
      }
      for(let j=1;j<loops.length;j++)for(let i=1;i<row.length;i++){
        const a=loops[j-1],b=loops[j],base=hairCols[(i*7+j)%3+(j===1?0:1)];
        mesh.quad(a[i-1],a[i],b[i],b[i-1],base);
      }
      for(let i=1;i<row.length;i++){
        const a=loops[4];
        mesh.tri(a[i-1],a[i],head(1,124,12),'#32221d');
      }
      // Thin strands at the temples break up the hairline.
      for(const [a,b,c] of [
        [[5,68,-94],[43,60,-87],[32,83,-91]],
        [[39,66,-89],[63,48,-73],[60,66,-79]],
        [[64,57,-71],[77,21,-51],[74,47,-65]],
        [[78,34,-52],[83,-10,-25],[87,23,-30]],
        [[79,-16,34],[73,-52,36],[83,10,32]]
      ])mesh.tri(...[a,b,c].map(([x,y,z])=>head(x*s,y,z)),'#201715');
    }
    // Keep bind positions once, then evaluate the same geometry for both renderers.
    const headEnd=mesh.length;
    mesh.mode=0;
    const source=mesh.vertices.slice(wheelStart,headEnd);
    const gripWeight=new Float32Array((headStart-wheelStart)/10).fill(1);
    const clamp=v=>Math.max(0,Math.min(v,1));
    for(let k=0;k<2;k++){
      const [start,e,p]=elbows[k],d=sub(p,e),stop=k?headStart:elbows[1][0];
      const length2=d.reduce((v,n)=>v+n*n,0);
      for(let j=start;j<stop;j+=10){
        const i=j-wheelStart;
        const f=clamp(((source[i]-e[0])*d[0]+(source[i+1]-e[1])*d[1]+(source[i+2]-e[2])*d[2])/length2);
        // Keep the upper sleeve still, taking up rim rotation through the forearm.
        gripWeight[i/10]=f*f*(3-2*f);
      }
    }
    // The co-driver occupies the left bucket. The lower body uses the same
    // seated rig, with its own fabric and fit. Both hands hold a spiral-bound
    // roadbook, and a microphone turns with the headset and head.
    function seatNavigator(){
      const N=-X+.011;
      const suit=grade?tint(crew,.71):'#934437';
      mesh.mode=7;
      mesh.reserve(wheelStart-suitStart);
      const v=mesh.vertices;
      for(let j=suitStart;j<wheelStart;j+=10){
        const x=v[j]-X,y=v[j+1],z=v[j+2];
        const dst=mesh.length;
        v.set(v.subarray(j,j+10),dst);mesh.length+=10;
        v[dst]=N+.9*x;v[dst+1]=y-.021*clamp((y-.6)/.3);
        v[dst+2]=z-.034*clamp((y-.8)/.21);
        if(v[j+7]>1.12*v[j+5]&&y>.55){
          const c=tone(suit);
          for(let i=0;i<3;i++)v[dst+5+i]=c[i]*v[j+7]*3.34
        }
      }
      const glove='#343341',ivory='#d7bd92',digital=grade>=3;
      const page=(x,y,n=0)=>[N+x,.854+y*.72-n*.695,-.146-y*.695-n*.72+Math.abs(x)*.082];
      for(const s of pairs){
        const shoulder=[N+s*.15,.886,.273],elbow=[N+s*.174,.682,.096];
        const wrist=page(s*.173,-.032,-.043);
        tube(shoulder,elbow,.072,.054,suit,8,true);
        tube(plus(shoulder,[0,.033,.031]),shoulder,.049,.073,suit,8,true);
        tube(blend(shoulder,elbow,.12),blend(shoulder,elbow,.2),.074,.071,crew,8);
        if(grade>=2)tube(blend(shoulder,elbow,.22),blend(shoulder,elbow,.26),.072,.069,ivory,8);
        tube(elbow,wrist,.056,.037,suit,8,true);
        tube(blend(elbow,wrist,.86),wrist,.042,.04,glove,7);
        tube(wrist,page(s*.156,.007,.006),.037,.031,glove,6,true);
        tube(page(s*.157,.002,-.023),page(s*.117,.027,-.01),.019,.011,'#63534a',6,true);
        for(let j=0;j<4;j++){
          const h=.023-j*.017;
          tube(page(s*.166,h,.007),page(s*.128,h,.013),.011,.009,'#494252',5,true);
        }
        // The cover and individual pages bend back slightly at the spine.
        for(const [w,h,n,col] of [[.155,.155,.005,digital?'#242935':'#ae9063'],[.147,.149,0,digital?'#163044':ivory]]){
          mesh.quad(page(0,-h,n),page(s*w,-h,n),page(s*w,h,n),page(0,h,n),col)
        }
        for(let j=0;j<7;j++){
          const y=.1-.033*j;
          mesh.quad(page(.018*s,y,-.002),page(.124*s,y,-.002),
            page(.124*s,y-.005,-.002),page(.018*s,y-.005,-.002),j===3?'#bd6742':'#544d51')
        }
        const points=s>0?[.08,.063,.078,.054,.096,.12,.105]:[.053,.066,.049,.097,.097,.044,.038];
        const mark=(x,y,w,h,tone)=>mesh.quad(page(s*x,y,.009),page(s*(x+w),y,.009),
          page(s*(x+w),y-h,.009),page(s*x,y-h,.009),tone);
        mark(.014,.146,.126,.012,crew);
        mark(.017,.068,.015,.017,'#304f59');
        mark(.041,.065,.037,.006,'#786048');
        mark(.011,-.038,.017,.041,'#9b7955');
        mark(.014,-.101,.039,.006,'#6a5741');
        for(let j=1;j<points.length;j++){
          tube(page(s*points[j-1],.17-j*.042,.01),page(s*points[j],.128-j*.042,.01),.003,.003,digital?'#73d3de':'#753836',3);
          if(j===2||j===4)mark(points[j]-.008,.136-j*.042,.016,.016,digital?crew:'#874637')
        }
      }
      tube(page(0,-.153,.005),page(0,.153,.005),.007,.007,'#524853',6);
      if(!digital)for(let j=-5;j<=5;j++)tube(page(-.009,j*.026,.013),page(.009,j*.026,.013),.0025,.0025,'#c7af91',4);
      if(grade){
        mesh.box(N,.893,-.456,.254,.078,.111,'#252537');
        mesh.box(N,.892,-.397,.23,.062,.007,'#346056');
        mesh.box(N,.894,-.391,.166,.019,.004,crew);
        for(let j=-1;j<=1;j++)mesh.box(N+.044*j,.902,-.515,.025,.012,.008,'#aa8c79');
      }
      const start=mesh.length;
      mesh.reserve(headEnd-headStart);
      const buf=mesh.vertices;
      // Retain the sculpt's eyelids and facial planes. Narrow the jaw,
      // shade the hair chestnut and sweep a fringe across the forehead.
      const hair=tone('#a25232');
      for(let j=headStart;j<headEnd;j+=10){
        const i=j-wheelStart,dst=mesh.length;
        buf.set(source.subarray(i,i+10),dst);mesh.length+=10;
        const x=source[i],y=source[i+1],z=source[i+2];
        buf[dst]=x*(.96-.10*clamp(-y/.085));buf[dst+1]=y*.97;buf[dst+2]=z*.96;
        if(grade>=4&&y>.044)buf[dst+1]=.043+(y-.044)*.76;
        if(source[i+5]<.24&&(y>.035||z>.01||Math.abs(x)>.077)){
          for(let k=0;k<3;k++)buf[dst+5+k]=hair[k]*source[i+5]*5.41;
        }else{
          buf[dst+5]*=1.27;buf[dst+6]*=1.34;buf[dst+7]*=1.34
        }
      }
      const accent='#a85132';
      const fringe=[[-.074,.028,-.066],[-.061,.045,-.081],[-.039,.044,-.091],
        [-.022,.052,-.094],[.009,.038,-.099],[.024,.047,-.096],[.061,.032,-.077],[.075,.008,-.055]];
      for(let k=1;k<fringe.length;k++){
        const high=([x,,z])=>[.8*x-.008,.089,.849*z-.012];
        mesh.quad(fringe[k-1],fringe[k],high(fringe[k]),high(fringe[k-1]),accent,null,.76+.14*(k%3))
      }
      for(const s of pairs){
        const side=[s*.082,-.006,.002],outer=[s*.113,-.006,.002];
        tube(side,outer,.051,.041,'#1c1c27',10,true);
        tube(outer,plus(outer,[s*.004,0,0]),.035,.034,crew,10,true);
        tube(plus(outer,[s*.005,0,0]),plus(outer,[s*.009,0,0]),.027,.023,'#4c4650',8,true);
        const band=a=>[s*(grade>=4?.113:.104)*cos(a),.018+(grade>=4?.127:.114)*sin(a),.003];
        for(let j=0;j<5;j++)tube(band(j*pi/10),band((j+1)*pi/10),.011,.011,'#211d26',5);
        // Swept bob behind the headset cups, trimmed above the collar.
        const locks=[[.056,.05,.058],[.047,.008,.096],[.021,.001,.108],[0,.001,.112]];
        for(let i=1;i<locks.length;i++){
          const at=(k,f)=>[s*(locks[k][0]+f*.01*(3-k)),locks[k][1]*(1-f)-f*(.078+.007*k),locks[k][2]-.01*f];
          mesh.quad(at(i-1,0),at(i,0),at(i,1),at(i-1,1),accent,null,.82-i*.074)
        }
        for(let i=0;i<4;i++){
          const root=[s*(.074-.013*i),.029,.041+.016*i];
          const tip=[s*(.087-.013*i),-.086-.004*i,.037+.017*i];
          tube(root,tip,.025,.011,tint(accent,.98-.09*i),6,true);
        }
      }
      if(grade>=4){
        // Team cap in head space. The visor follows the navigator's
        // glance, with the headset band passing above the crown.
        const loop=(r,y)=>ring(12,a=>[r*.1*cos(a),y,r*.122*sin(a)]);
        const base=loop(1,.044),seam=loop(.97,.083),top=loop(.69,.114);
        const panels=i=>i===8||i===9?crew:tint(suit,.7);
        connect(base,seam,panels);connect(seam,top,panels);
        cap(top,[0,.125,0],suit);
        const brim=[[-.081,.044,-.059],[-.063,.036,-.151],[.063,.036,-.151],[.081,.044,-.059]];
        mesh.quad(...brim,grade===5?crew:'#211d26');
        if(grade===5)connect(base,loop(1.01,.058),crew)
      }
      tube([-.107,-.015,.001],[-.082,-.045,-.083],.004,.004,'#121422',5);
      tube([-.082,-.045,-.083],[-.028,-.053,-.119],.004,.004,'#121422',5);
      tube([-.047,-.051,-.108],[-.023,-.053,-.119],.012,.011,'#2c2327',7,true);
      const end=mesh.length,bind=mesh.vertices.slice(start,end);
      mesh.mode=0;
      return function read(time,turn){
        const glance=clamp(.65+1.36*sin(.87*time-1.42)+.23*sin(1.43*time));
        const f=glance*glance*(3-2*glance);
        const yaw=.117+.042*turn+.073*cos(.8*time),pitch=-.013-.302*f+.009*sin(2*time);
        const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch);
        const dst=mesh.vertices;
        const eyeTick=(time+1.07)%3.87,blink=clamp(1-Math.abs(eyeTick-.17)/.112);
        for(let j=start;j<end;j+=10){
          const i=j-start,x=bind[i],z=bind[i+2];let y=bind[i+1];
          const lid=headStart+i<lids[0].end?lids[0]:lids[1];
          if(headStart+i>=lid.start&&headStart+i<lid.end){
            if(headStart+i>=lid.lash)y-=blink*.006;
            else y+=(-.002-y)*blink-.0014*f;
          }
          const b=cp*y-sp*z,c=sp*y+cp*z;
          dst[j]=N+cy*x-sy*c;
          dst[j+1]=1.109+b-.001*f;
          dst[j+2]=.314+sy*x+cy*c-.024*f;
        }
      }
    }
    const reader=navigator?seatNavigator():null;
    function pose(time,turn=0,gaze=turn) {
      if(reader)reader(time,turn);
      const buf=mesh.vertices;
      const angle=-turn*.127;
      const ss=sin(angle),cc=cos(angle)-1;
      for(let j=wheelStart;j<headStart;j+=10){
        const i=j-wheelStart,w=gripWeight[i/10];if(w===0)continue;
        const x=source[i]-X,y=(source[i+1]-sw[1])*up-(source[i+2]-sw[2])*slope;
        const v=w*(ss*x+cc*y);
        buf[j]=source[i]+w*(cc*x-ss*y);
        buf[j+1]=source[i+1]+v*up;
        buf[j+2]=source[i+2]-v*slope;
      }
      // Small shifts of the chin and a quiet glance into the approaching curve.
      const breath=sin(time*1.52);
      const yaw=-.052+.069*turn+.012*sin(time*.89);
      const pitch=.26+.016*breath-.01*turn;
      const roll=-.198+.017*turn+.011*sin(.61*time);
      const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch),cr=cos(roll),sr=sin(roll);
      const tick=time%12.47;
      const offset=tick-(tick<5.4?3.1:tick<9.3?7.86:10.83);
      const phase=clamp(1-Math.abs(offset)/(offset<0?.075:.155));
      const blink=phase*phase*(3-2*phase);
      const glance=.0021*gaze+.00029*sin(1.33*time);
      const cx=X+.008+.003*turn,hh=1.106+.0015*breath,cz=.352;
      for(let j=headStart;j<headEnd;j+=10){
        const i=j-wheelStart;
        let x=source[i],y=source[i+1],z=source[i+2];
        const eye=j<lids[0].end?lids[0]:lids[1];
        if(j>=eye.start&&j<eye.end){
          // Both pupils lead the driver's head. The upper lid closes quickly,
          // leaving a curved lash visible as the eye opens more slowly.
          if(j>=eye.iris&&j<eye.lash){
            x+=glance;
            z+=Math.sign(x)*glance*.32;
          }
          const arc=Math.max(0,1-Math.pow((Math.abs(x)-.033)/.019,2));
          if(j>=eye.lash)y-=blink*(.001+.0072*arc);
          else y+=blink*(-.0017-.0027*arc-y);
        }
        const b=cp*y-sp*z,c=sp*y+cp*z;
        const a=cr*x-sr*b;
        buf[j]=cx+cy*a-sy*c;
        buf[j+1]=hh+sr*x+cr*b;
        buf[j+2]=cz+sy*a+cy*c;
      }
    }
    pose(0,0);
    return pose;
  };
})();
