// The renderer for devices without WebGL. It uses the same meshes, camera,
// wheel transforms and atlas. Clip in homogeneous space before scan conversion.
(() => {
  'use strict';
  const {min,max,ceil,abs,sin,cos,floor,sqrt,exp} = Math;
  const near=.075;
  function smooth(a,b,x){
    const t=min(1,max(0,(x-a)/(b-a)));
    return t*t*(3-2*t);
  }
  window.cpuRenderer=function(surface,atlas){
    const target=surface.getContext('2d');
    const layer=document.createElement('canvas'), screen=layer.getContext('2d');
    let width=0,height=0,frame,pixel,depth;
    // Small mip levels keep the road, trees and railings stable as they recede.
    const levels=[],backdrop=[],temp=document.createElement('canvas');
    for(let i=0;i<6;i++){
      const n=2048>>i;
      temp.width=n;temp.height=n;
      const ctx=temp.getContext('2d',{willReadFrequently:true});
      ctx.drawImage(atlas,0,0,n,n);
      levels.push(ctx.getImageData(0,0,n,n).data);
      ctx.clearRect(0,0,n,n);ctx.drawImage(skyAtlas,0,0,n,n);
      backdrop.push(ctx.getImageData(0,0,n,n).data);
    }
    const original=[new Float64Array(12),new Float64Array(12),new Float64Array(12)];
    const clipped=Array.from({length:4},()=>new Float64Array(12));
    let m,night,tunnel,hazeR,hazeG,hazeB;
    const haze=new Float32Array(4096);
    for(let i=0;i<haze.length;i++)haze[i]=(1-exp(-.016*max(0,i/12-8)))*.8;
    function project(v){
      let q=1/v[2];v[0]*=q;v[1]*=q;v[2]=q;
      for(let i=3;i<12;i++)v[i]*=q;
    }
    function triangle(a,b,c,kind,pass){
      // Three edges split the primitive into two horizontal trapezoids.
      let tmp;
      if(a[1]>b[1]){tmp=a;a=b;b=tmp}
      if(b[1]>c[1]){tmp=b;b=c;c=tmp}
      if(a[1]>b[1]){tmp=a;a=b;b=tmp}
      const top=max(0,ceil(a[1]-.5)),end=min(height,ceil(c[1]-.5));
      if(top>=end||max(a[0],b[0],c[0])<.5||min(a[0],b[0],c[0])>width-.5)return;
      const bx=b[0]-a[0],by=b[1]-a[1],cx=c[0]-a[0],cy=c[1]-a[1];
      const det=bx*cy-cx*by;
      if(abs(det)<1e-6)return;
      const db=cy/det,dc=-by/det,dbY=-cx/det,dcY=bx/det;
      const longSlope=cx/cy,upperSlope=by?bx/by:0,lowerSlope=cy!==by?(cx-bx)/(cy-by):0;
      const aq=a[2],bq=b[2]-aq,cq=c[2]-aq;
      const dq=db*bq+dc*cq,road=kind===2;
      const mm=kind===5||kind===10||road;
      const uv=kind===1||kind===11||kind===14||mm||kind===4||kind===9;
      let mip=0;
      if(uv&&kind!==4){
        const du=b[3]/b[2]-a[3]/aq,dv=b[4]/b[2]-a[4]/aq;
        const eu=c[3]/c[2]-a[3]/aq,ev=c[4]/c[2]-a[4]/aq;
        let footprint=abs((du*ev-dv*eu)/det)*(mm?258064:1);
        while(footprint>3.9&&mip<5){footprint*=.25;mip++}
      }
      const tex=(kind===14?backdrop:levels)[mip],size=2048>>mip;
      const hasColor=kind!==4;
      const r0=a[5],r1=b[5]-r0,r2=c[5]-r0,g0=a[6],g1=b[6]-g0,g2=c[6]-g0,b0=a[7],b1=b[7]-b0,b2=c[7]-b0;
      const lightR=r0/aq,lightG=g0/aq,lightB=b0/aq;
      const alpha=a[8]/aq;
      for(let y=top;y<end;y++){
        const dy=y+.5-a[1],edge=a[0]+dy*longSlope,other=dy<by?a[0]+dy*upperSlope:b[0]+(dy-by)*lowerSlope;
        const start=max(0,ceil(min(edge,other)-.5)),stop=min(width,ceil(max(edge,other)-.5));
        const dx=start+.5-a[0];
        let s=dx*db+dy*dbY,t=dx*dc+dy*dcY,q=aq+s*bq+t*cq;
        for(let x=start,idx=y*width+start;x<stop;x++,idx++,s+=db,t+=dc,q+=dq){
          if((kind!==14&&q<depth[idx])||q<1/290)continue;
          const z=1/q;
          let mist=1;
          if(kind===3&&a[3]/aq<=(x*.75487767+(height-y)*.56984029)%1)continue;
          if(pass===0&&kind<11&&(alpha<.999||z>47)){
            const wz=(a[11]+(b[11]-a[11])*s+(c[11]-a[11])*t)*z;
            mist=1-smooth(74,131,abs(wz));
            if(alpha<0){
              const wx=(a[9]+(b[9]-a[9])*s+(c[9]-a[9])*t)*z;
              mist*=1+alpha*smooth(8,23,abs(wx))
            }else if(alpha<.999&&alpha<=(x*.75487767+(height-y)*.56984029)%1)continue
          }
          let u=0,v=0,src=0,al=kind>=11?(a[8]+(b[8]-a[8])*s+(c[8]-a[8])*t)*z:alpha;
          if(uv){
            u=(a[3]+(b[3]-a[3])*s+(c[3]-a[3])*t)*z;
            v=(a[4]+(b[4]-a[4])*s+(c[4]-a[4])*t)*z;
            if(kind===9){al*=1-smooth(0,.91,u*u+v*v)}else if(kind===4){
              let f=1-sqrt(u*u+v*v)/max(.001,alpha);if(f<=0)continue;
              al=f*f*(.89-.32*(1-f));
            }else{
              let tx,ty;
              if(mm){tx=(1538+(u-floor(u))*508)>>mip;ty=(2+(v-floor(v))*508)>>mip}
              else{tx=min(size-1,max(0,u>>mip));ty=min(size-1,max(0,v>>mip))}
              src=(ty*size+tx)*4;
              if(kind===1||kind===14)al*=tex[src+3]/255;
            }
          }
          let r=lightR,g=lightG,bv=lightB;
          if(hasColor){
            r=(r0+r1*s+r2*t)*z;
            g=(g0+g1*s+g2*t)*z;
            bv=(b0+b1*s+b2*t)*z;
          }
          if(kind===1||kind===14){
            r*=tex[src];g*=tex[src+1];bv*=tex[src+2];
          }else if(road){
            const px=(a[9]+(b[9]-a[9])*s+(c[9]-a[9])*t)*z;
            const pz=(a[11]+(b[11]-a[11])*s+(c[11]-a[11])*t)*z;
            const fade=.52+.29*smooth(.4,14,z);
            r*=tex[src]*fade;g*=tex[src+1]*fade;bv*=tex[src+2]*fade;
            const a0=u*4+(tex[src]/255-.28)*.47,band=1-abs(a0-floor(a0)-.5)*2,sheen=band*band*tex[src]*1.55*smooth(.6,8,z)/(1+z*.024);
            r+=(.42-.34*night)*sheen;g+=(.26+.29*night)*sheen;bv+=(.14+.81*night)*sheen;
            if(night>0){
              const lit=sin(.349066*(m-pz-1.6))*.5+.5;
              const f=night*lit*lit*(.09+sheen/116),h=tunnel*smooth(6,53,z);
              r+=138*f+36*h;g+=38*f+31*h;bv+=92*f+99*h;
            }
            if(abs(px)<2.1&&abs(pz)<3.2){
              const x0=max(0,abs(px-.02)-.77),z0=max(0,abs(pz+.04)-1.87),d=sqrt(x0*x0+z0*z0);
              const shade=(.19+.81*smooth(.02,.65,d))*(.7+.3*smooth(0,1.28,d));
              r*=shade;g*=shade;bv*=shade;
            }
            if(pz< -1.6&&pz> -25){
              const f=smooth(1.6,3.6,-pz)*(.44+night*.82)*exp(-abs(abs(px)-.56)*1.35+(pz+2.05)*.24);
              r+=130*f;g+=92*f;bv+=41*f;
            }
          }else if(kind===5||kind===10){
            const f=81.6+2.61*tex[src];r*=f;g*=f;bv*=f;
          }else{
            r*=255;g*=255;bv*=255;
            if(kind===11){r+=tex[src];g+=tex[src+1];bv+=tex[src+2]}
            if(kind===3){
              const wx=(a[9]+(b[9]-a[9])*s+(c[9]-a[9])*t)*z;
              const wz=(a[11]+(b[11]-a[11])*s+(c[11]-a[11])*t)*z;
              const wave=sin(wx*1.35+sin(.611*(wz-m)+m*.06)+m*.05);
              if(alpha<0&&wz>2){
                const offset=(a[4]+(b[4]-a[4])*s+(c[4]-a[4])*t)*z;
                if(abs(offset)<1.71+.135*z){
                  const crest=sin(wz*7.3-wx*3.58+1.7*sin(wx*3.3+wz*1.2))*.65+.35*sin(wz*14.1+wx*4.8);
                  const path=1-smooth(.1,1.2+.135*z,abs(offset+crest*.51));
                  const warm=-alpha*path*path*smooth(2,10,wz)*(46+206*smooth(.2,.95,crest));
                  r+=warm;g+=warm*.49;bv+=warm*.21
                }
              }
              const f=5+25*smooth(.97,1,wave);r+=f;g+=f;bv+=f;
            }
            if(kind===6){
              const py=(a[10]+(b[10]-a[10])*s+(c[10]-a[10])*t)*z;
              const pz=(a[11]+(b[11]-a[11])*s+(c[11]-a[11])*t)*z;
              const wave=.5+.5*sin((py+pz)*1.6-m*.93),crest=wave*wave*wave;
              const f=30.6*crest*crest;r+=f;g+=f*.5;bv+=f;
            }
          }
          if(z>8&&kind!==4&&kind<11){
            const f=haze[(12*z)|0];r+=(hazeR-r)*f;g+=(hazeG-g)*f;bv+=(hazeB-bv)*f;
          }
          const i=idx*4;
          if(pass===0){
            if(kind!==14)depth[idx]=q;
            if(kind<11)al=mist;
          }
          if(pass===0&&al>=.999){
            pixel[i]=r;pixel[i+1]=g;pixel[i+2]=bv;pixel[i+3]=255;
          }else{
            // ImageData stores straight alpha; blend in premultiplied space.
            const dst=pixel[i+3]/255,wa=pass!==2?dst*(1-al):dst;
            const out=min(1,al+wa);
            if(out<=0)continue;
            pixel[i]=(pixel[i]*wa+r*al)/out;pixel[i+1]=(pixel[i+1]*wa+g*al)/out;
            pixel[i+2]=(pixel[i+2]*wa+bv*al)/out;pixel[i+3]=255*out;
          }
        }
      }
    }
    function clip(kind,pass){
      let count=0,prev=original[2];
      for(let i=0;i<3;i++){
        const v=original[i];
        if((prev[2]>=near)!==(v[2]>=near)){
          const f=(near-prev[2])/(v[2]-prev[2]),out=clipped[count++];
          for(let k=0;k<12;k++)out[k]=prev[k]+(v[k]-prev[k])*f;
        }
        if(v[2]>=near)clipped[count++].set(v);
        prev=v;
      }
      for(let j=0;j<count;j++)project(clipped[j]);
      for(let j=2;j<count;j++)triangle(clipped[0],clipped[j-1],clipped[j],kind,pass);
    }
    function issue(uni,batch,pass){
      const [right,up,forward,lens,light,tilt]=uni;
      const spin=cos(m/.33),roll=sin(-m/.33),turn=cos(light[3]),steer=sin(light[3]);
      const ox=(1+right[3])*width*.5,oy=(1-up[3])*height*.5,fx=lens[0]*width*.5,fy=-lens[1]*height*.5;
      const bob=.034*sin(.039*m),buf=batch.vertices;
      for(let i=0;i<batch.length;i+=30){
        const kind=buf[i+9]&15,joint=buf[i+9]>>4;
        let outside=63,nearCount=0;
        for(let j=0,n=i;j<3;j++,n+=10){
          let x=buf[n],y=buf[n+1],z=buf[n+2],r=buf[n+5],g=buf[n+6],b=buf[n+7];
          const v=original[j];
          if(joint){
            if(joint>1){
              const old=y;y=y*spin-z*roll;z=old*roll+z*spin;
              if(joint<4){const tx=x;x=tx*turn-z*steer;z=tx*steer+z*turn}
              x+=(joint&1)?-.748:.748;y+=.33;z+=joint>=4?1.27:-1.27;
              const tire=.79+.21*smooth(.15,.43,y);r*=tire;g*=tire;b*=tire;
            }else{
              const ry=y-.5,rx=x,c=cos(tilt[2]),s=sin(tilt[2]);
              x=c*rx-s*ry;y=s*rx+c*ry+.5+tilt[3]
            }
            if(kind!==4&&kind!==8){
              const shade=1-smooth(.4,.96,sin(.71*m-x*.75-z*.7))*(.09+.19*light[2])*(1-night);
              const sweep=.5+.5*cos((m-1.6+z)*.349066);
              const f=night*(.12+sweep*sweep*.58)*smooth(.15,1.15,y);
              r=r*(1-.35*night)*shade+(.085+.145*tunnel)*f;
              g=g*(1-.38*night)*shade+(.132-.037*tunnel)*f;
              b=b*(1-.14*night)*shade+(.24+.11*tunnel)*f;
              if(kind===7){r*=1+.36*night;g*=1+.29*night;b*=1+.08*night}
            }
            x+=bob;
          }else if(kind===2){r*=1-.49*night;g*=1-.48*night;b*=1-.24*night}
          else if(kind===3||kind===5){r*=1-(kind===3?.5:.47)*night;g*=1-.44*night;b*=1-(kind===3?.19:.21)*night}
          const yrel=y-lens[2];
          const q=forward[0]*x+forward[1]*yrel+forward[2]*z+forward[3]-(kind===4?.045:0);
          let sx=(right[0]*x+right[1]*yrel+right[2]*z+(kind===4?buf[n+3]:0))*fx+ox*q;
          let sy=(up[0]*x+up[1]*yrel+up[2]*z+(kind===4?buf[n+4]:0))*fy+oy*q;
          if(tilt[1]&&q>.1&&kind<11&&kind!==4){
            const unit=height/432,amount=.105*tilt[1];
            const snap=(v,centre)=>v+amount*(Math.round((v/q-centre)/unit)*unit*q-v+centre*q);
            sx=snap(sx,width/2);sy=snap(sy,height/2)
          }
          outside&=(sx<0?1:0)|(sx>width*q?2:0)|(sy<0?4:0)|(sy>height*q?8:0)|(q<near?16:0)|(q>290?32:0);
          if(q<near)nearCount++;
          v[0]=sx;v[1]=sy;v[2]=q;v[3]=buf[n+3];v[4]=buf[n+4];v[5]=r;v[6]=g;v[7]=b;
          v[8]=buf[n+8];v[9]=x;v[10]=y;v[11]=z;
        }
        if(outside)continue;
        if(nearCount){clip(kind,pass);continue}
        project(original[0]);project(original[1]);project(original[2]);
        triangle(original[0],original[1],original[2],kind,pass);
      }
    }
    return function render(uni,opaque,glass,lights){
      // The output canvas already scales. Scale only the independent raster cap
      // so small canvases never pay the quality reduction twice.
      const scale=min(1,resolution*sqrt(230400/(surface.width*surface.height)));
      const w=max(1,Math.round(surface.width*scale)),h=max(1,Math.round(surface.height*scale));
      if(width!==w||height!==h){
        width=layer.width=w;height=layer.height=h;
        frame=screen.createImageData(w,h);pixel=frame.data;depth=new Float32Array(w*h);
      }
      m=uni[3][3];night=uni[4][0];tunnel=uni[4][1];
      hazeR=255*((.77-.59*night)*(1-tunnel)+.43*tunnel);
      hazeG=255*((.39-.16*night)*(1-tunnel)+.26*tunnel);
      hazeB=255*((.34+.21*night)*(1-tunnel)+.68*tunnel);
      pixel.fill(0);depth.fill(0);
      issue(uni,opaque,0);issue(uni,glass,1);issue(uni,lights,2);
      screen.putImageData(frame,0,0);
      target.imageSmoothingEnabled=false;
      target.clearRect(0,0,surface.width,surface.height);
      target.drawImage(layer,0,0,surface.width,surface.height);
    };
  };
})();
