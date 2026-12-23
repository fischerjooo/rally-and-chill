'use strict';
// Local-space, opaque triangle models. Each variant keeps its proportions as
// the camera passes it. One unit of height, with the ground at y = 0.
function plantMesh(id,seed=0) {
  const b=new Mesh(id<2?480:180);
  let stream=0;
  const r=()=>rand(1447.31*seed+id*759.17+(++stream)*3.571);
  const a0=r()*TAU;
  const tri=(a,p,c,color,k=1)=>b.tri(a,p,c,color,null,k);
  const quad=(a,p,c,d,color,k=1)=>b.quad(a,p,c,d,color,null,k);
  const axis=(a,x=0,z=0)=>{
    const u=cos(a),v=sin(a);
    return (out,y,side=0)=>[x+out*u-side*v,y,z+out*v+side*u]
  };
  const loop=(n,fn)=>Array.from({length:n},(_,i)=>fn(a0+i*TAU/n,i));
  // The western sky catches the ends of the branches, leaving the inside
  // of the crowns and the ground-facing planes almost black.
  const west=a=>Math.max(0,cos(a+2.55));
  function trunk(h,w,tip,dx,dz,bark){
    const p=(a,y,v)=>[dx*y/h+v*cos(a),y,dz*y/h+v*sin(a)];
    for(let i=0;i<4;i++){
      const a=i*TAU/4+a0,c=a+TAU/4;
      quad(p(a,0,w),p(c,0,w),p(c,h,tip),p(a,h,tip),bark,.61+.66*west(a+.78))
    }
  }
  if(id===0){
    // A Douglas fir. Neighbouring drooping boughs share recesses while
    // individual spines reach different lengths and heights around the trunk.
    const dx=.042*(r()-.5),dz=.042*(r()-.5),width=.86+.19*r();
    trunk(.94,.025,.005,dx,dz,'#3b2921');
    const needles=r()>.5?'#353729':'#31342a';
    for(let k=0;k<5;k++){
      const y=[.192,.353,.506,.663,.793][k]+.035*(r()-.5);
      const n=k===4?4:5,span=[.269,.226,.183,.143,.091][k]*width;
      const tilt=r()*TAU,x=dx*y,z=dz*y;
      const summit=[x,k===4?1:y+.238,z],base=[x,y+.018,z];
      const gaps=loop(n,a=>axis(tilt+a,x,z)(span*(.42+.26*r()),y-.016+.049*r()));
      for(let j=0;j<n;j++){
        const a=tilt+a0+(j+.50)*TAU/n;
        const p=axis(a,x,z),d=span*(.77+.34*r());
        const l=gaps[j],f=gaps[(j+1)%n];
        const spine=p(d*(.54+.25*r()),y+.044+.085*r(),d*(r()-.5)*.32);
        const end=p(d,y-(.016+.065*r())*(1-k*.10),d*(r()-.5)*.27);
        const gain=(.77+.21*r()+.45*west(a))*(.88+.04*k);
        tri(summit,l,spine,needles,.91*gain);
        tri(summit,spine,f,needles,.71*gain);
        tri(l,end,spine,west(a)>.58?'#55482f':'#42402a',gain);
        tri(spine,end,f,needles,gain*(.72+.24*r()));
        tri(base,end,l,'#1d1b19',gain);
        tri(base,f,end,'#201e1c',.84*gain)
      }
    }
  }else if(id===1){
    // A more open, mature pine with a visible bole and alternating shelves.
    const bend=(r()-.5)*.058;
    trunk(.958,.029,.009,bend,0,'#422c21');
    for(let j=0;j<19;j++){
      const tier=Math.floor(j/4);
      const a=a0+2.91*tier+(j%4)*TAU/(tier===4?3:4)+(r()-.5)*.44;
      const y=.187+.162*tier+(r()-.5)*.068;
      const d=(.327-.183*(j/18)**1.55)*(.75+.29*r());
      const p=axis(a,bend*y,0),tip=j===18;
      const high=p(tip?.019:d*(.42+.24*r()),tip?1:Math.min(.981,y+.091+.036*r()),.039*(r()-.5));
      const l=p(d*.56,y-.012+.076*r(),d*.46),f=p(d*.61,y-.033+.052*r(),-d*.50);
      const end=p(d,y+.001+.036*r(),.36*d*(r()-.5)),back=p(-d*.02,y+.044);
      const foot=p(d*.50,y+.013);
      const intensity=.74+.21*r()+.48*west(a);
      tri(p(0,y-.058),p(0,y-.039),high,'#2d211b');
      tri(p(.002,y-.058,.002),high,foot,'#37261c');
      tri(l,end,high,'#484632',intensity);
      tri(high,end,f,west(a)>.57?'#594a31':'#353626',intensity);
      tri(high,f,back,'#292d24',intensity);
      tri(high,back,l,'#363a2b',intensity);
      tri(back,end,l,'#211f1a',intensity);
      tri(back,f,end,'#191818',intensity)
    }
  }else if(id===2){
    // Saguaro with an angled elbow between the growing arm and ribbed stem.
    const p=axis(a0),base=.052+.013*r(),spines=['#41402a','#6e6039','#4f4a2d','#302f23','#242323'];
    const section=(x,y,n,w,lean=0)=>loop(n,a=>{
      const lateral=w*cos(a-a0);
      return p(x+lateral*cos(lean),y-lateral*sin(lean),w*sin(a-a0))
    });
    function stitch(u,v,light){
      for(let j=0;j<u.length;j++){
        const i=(j+1)%u.length;
        quad(u[j],v[j],v[i],u[i],spines[j],light)
      }
    }
    function crown(row,x,y){
      for(let i=0;i<row.length;i++)tri(row[i],p(x,y),row[(i+1)%row.length],spines[i],1.28)
    }
    const neck=section(0,.962,5,base*.82);
    stitch(section(0,0,5,base),neck,1);
    crown(neck,0,1);
    for(let s of [-1,1]){
      const x=(.148+.045*r())*s,low=.258+r()*.227,top=low+.22+r()*.155;
      const elbow=section(x,low+.058,4,.038,.45*s);
      const end=section(x,top,4,.035);
      stitch(section(.024*s,low,4,.04,s*1.35),elbow,.82);
      stitch(elbow,end,1.08);crown(end,x,top+.033)
    }
  }else if(id===3){
    const dx=.077*(r()-.5);
    trunk(.797,.043,.021,dx,0,'#63402d');
    for(let j=0;j<9;j++){
      const p=axis(a0+j*2.39,dx),high=.84+.102*r();
      const d=(.28+.055*r())*(j===8?.54:1);
      const l=p(.52*d,high-.014,.045),f=p(.52*d,high-.017,-.052);
      const root=p(0,.775),tip=p(d,.54+.21*r(),.048*(r()-.5));
      const spine=p(.50*d,j===8?1:high+.031);
      tri(root,spine,l,'#454329');tri(root,f,spine,'#27291f');
      tri(spine,tip,l,j%3===0?'#6a5432':'#41452c');
      tri(spine,f,tip,'#323122');tri(l,tip,f,'#1e211b')
    }
  }else if(id===8){
    // Branches with heavy snow caps and uneven tips hanging over darker needles.
    const lean=.07*(r()-.5);
    trunk(.94,.032,.009,lean,0,'#49333b');
    for(let k=0;k<5;k++){
      const y=.172+.146*k,w=.241-.028*k,a=2.1*k;
      const tip=[lean*(y+.27),y+.27,0],center=[lean*y,y-.02,0];
      const tips=loop(6,t=>axis(t+a,lean*y)(w*(.8+.28*r()),y-.04*r()));
      const cape=tips.map(([x,h,z])=>[.93*x,h+.039+.031*r(),.92*z]);
      for(let j=0;j<6;j++){
        const q=(j+1)%6;
        const lit=west(a+a0+TAU*(j+.5)/6);
        const gain=(.86+.15*r())*(.73+.39*lit);
        tri(tip,cape[j],cape[q],lit>.39?'#eedcdb':'#9babc7',gain);
        quad(cape[j],tips[j],tips[q],cape[q],'#45536b',gain);
        tri(center,tips[q],tips[j],'#313751',gain);
      }
    }
  }else if(id===9){
    // A broad cherry tree with a winding trunk, forked branches, lighter
    // blossoms above the canopy and darker pink, hanging clusters below.
    const lean=(r()-.5)*.136;
    trunk(.59,.046,.023,lean,0,'#38202a');
    function flowers(x,y,z,w,h,ang){
      const root=[x,y-.62*h,z],crown=[x+.06*w,y+h,z];
      const middle=loop(6,v=>axis(v+ang,x,z)(w*(.76+.31*r()),y+(.31*r()-.15)*h));
      const top=middle.map(([u,v,f])=>[x+(u-x)*.67,y+h*(.47+.36*r()),z+(f-z)*.64]);
      for(let j=0;j<6;j++){
        const q=(j+1)%6,lit=west(a0+ang+TAU*(j+.5)/6);
        const g=.71+.23*r()+.23*lit;
        tri(root,middle[q],middle[j],'#833958',g);
        quad(middle[j],middle[q],top[q],top[j],j%3?'#d16187':'#e7809d',g);
        tri(crown,top[j],top[q],lit<.35?'#ed879d':'#f9b9b4',g);
      }
    }
    for(let j=0;j<5;j++){
      const a=a0+TAU*j/5,p=axis(a,lean*.71),d=.211+.102*r();
      const y=.57+.18*r(),[x,,z]=p(d,y);
      const joint=[lean*.7,.34+.103*r(),0];
      quad(p(0,joint[1],-.025),p(d,y,-.009),p(d,y,.009),p(0,joint[1],.025),'#43202f');
      quad(p(0,joint[1]-.02),p(d,y-.01),p(d,y+.01),p(0,joint[1]+.02),'#512733');
      flowers(x,y,z,.192+.095*r(),.12+.05*r(),a);
    }
    flowers(lean,.783,0,.341,.22,a0)
  }else if(id===10||id===11){
    const iceberg=id===10;
    // Irregular, slab-like blue ice, or stones buried in a drift.
    const N=7,top=[-.13,1,.08],radius=iceberg?1.32:1;
    const bottom=loop(N,v=>axis(v)(radius*(.86+.24*r()),-.23));
    const ledge=bottom.map(([x,,z])=>[x*(.79+.18*r()),.38+.40*r(),z*.83]);
    const lip=ledge.map(([x,y,z])=>[.81*x,y+.18,.79*z]);
    for(let j=0;j<N;j++){
      const q=(j+1)%N,lit=west(a0+(j+.5)*TAU/N);
      const g=.73+.34*lit+.06*r();
      quad(bottom[j],bottom[q],ledge[q],ledge[j],iceberg?'#5086ae':'#515571',g);
      quad(ledge[j],ledge[q],lip[q],lip[j],iceberg?'#70c6cb':'#acbad3',g);
      tri(top,lip[j],lip[q],iceberg?'#b4edf0':'#efe6ed',g)
    }
  }else{
    // Irregular ledges and ground vegetation. The two grass fans share the
    // same folded blade construction, with separate seed and flower heads.
    function stone(x,z,w,h,red,small){
      const shape=loop(5,a=>[cos(a)*(.79+.23*r()),sin(a)*(.79+.23*r())]);
      const row=(y,size,offset)=>shape.map(([u,v])=>[x+w*(size*u+offset),y*h*(1+(r()-.52)*(red?.15:.31)),z+w*size*v*.82]);
      const layers=small?[row(0,1,0),row(.77,.85,-.03)]:
          [row(0,.94,0),row(red?.57:.44,1,.05),row(.86,red?.88:.61,-.06)];
      for(let n=1;n<layers.length;n++){
        const low=layers[n-1],top=layers[n];
        for(let j=0;j<5;j++){
          const i=(j+1)%5;
          const shade=.67+.66*west(a0+(j+.5)*TAU/5)+.19*r();
          const patina=red?(n===1?'#5e3228':'#874837'):(n===1?'#39302b':'#594b3f');
          tri(low[j],low[i],top[j],patina,shade*.83);
          tri(top[j],low[i],top[i],patina,shade*(1+.18*r()))
        }
      }
      const top=layers[layers.length-1];
      for(let j=0;j<5;j++)tri(top[j],top[(j+1)%5],[x-.03*w,h,z],red?'#ae6245':j%3?'#5c5633':'#6d5647',.76+.41*r())
    }
    if(id===4||id===6){
      const red=id===6;
      stone(-.11,0,red?.91:.79,1,red,false);
      stone(.48,.16,.47,red?.54:.49,red,true);
      for(let j=0;j<7;j++){
        const p=axis(j*2.39+a0,-.52,.40);
        tri(p(0,0),p(.18+.19*r(),.26+r()*.33),p(0,.074,.11),red?'#887045':'#454324',.7+.47*r())
      }
    }else{
      const dry=id===7;
      for(let j=0;j<14;j++){
        const p=axis(a0+j*2.39),h=.21+.39*r(),d=.35+.44*r();
        const tip=p(d,h*.83),high=p(.5*d,h),root=p(0,0);
        tri(root,high,tip,dry?'#826039':'#3e4124',.8+.45*r());
        tri(root,tip,p(.36*d,h*.72,.13),dry?'#563622':'#23291e',.86+.33*r())
      }
      for(let j=0;j<6;j++){
        const p=axis(j*2.4+a0),h=j===0?1:.49+.41*r(),d=j===0?.12:.17+.48*r();
        const tip=p(d,h),l=p(d-.052,h-.115,.058),f=p(d-.04,h-.156,-.051),k=p(d+.05,h-.1);
        tri(p(0,0),p(d-.03,h-.09,.019),p(d-.065,h-.092,-.008),dry?'#67502d':'#404125');
        tri(l,tip,f,dry?'#bc7943':'#a47898');
        tri(f,tip,k,dry?'#815029':'#845172');
        tri(l,k,tip,dry?'#936136':'#622d61')
      }
    }
  }
  return b
}
