'use strict';
// The garage is a live overlay. Its canvas ink and real accessible buttons
// are generated from the same rectangles, including in short landscape mode.
const Book=(()=>{
  let tab=0,part=0,skill=0,road=0,tape=0,page=0,card=0,confirm='',lastKey='';
  const names=['garage','skills','jobs','crew','map','FM','album','settings'];
  const titles=['garage','skills','Journey','crew','routes','radio','album','drive'];
  const colors=['#a2edb7','#d6acff','#ffdb95','#f9a8b7','#89dfea','#ccaaff','#a4eac4','#e3d8fd'];
  const themes=['lo-fi','felt piano','desert flute','synthwave','swing','jazz waltz','bossa','tape beats','city pop','ambient',
    'trip hop','Italo disco','neo soul','music box','surf guitar','roots dub'];
  const houseGenres=['rally house','piano house','tribal house','prog house','speed garage','jazz house','Balearic house','deep house','garage house','dream house',
    'liquid jungle','eurobeat','French touch','chip sprint','rally rock','dub breaks'];
  const sunsets=['#e8998b','#79cd9e','#f79a6a','#f7c581','#9c9aec','#ce89f3','#6bd7e0','#aec6ff','#f2aace','#59e2b9'];
  const light='#e9e1eb',mute='#b5abc9',dark='#140f21',low='#2c253d',edge='#574863';
  const swatches=['#d3c3a9','#6bcff9','#ffaacb','#ff9568','#8986f4'];
  const T=Trip,d=T.data,C=T.career;
  const tabs=()=>[0,1,2,3,4,5,6,7].filter(i=>C.tab(i));
  // Show only the next unearned item. Never strand a selected preview.
  const reveal=levels=>min(levels.length,1+levels.filter(n=>n<=d.earned).length);
  const fmBand=()=>floor(T.dial.indexOf(tape)/8);
  const catalog=()=>tab===0?reveal(T.at):tab===4?reveal(T.routeAt):tab===5?min(8,reveal(T.musicAt)-8*fmBand()):10;
  const lines=n=>n<=3?n:Math.ceil(n/2);
  const pc=n=>Math.round(n*100)+'%';
  function reset(){tab=part=skill=road=tape=page=card=0;confirm=lastKey=''}
  function layout(){
    const flat=hh<386||hh<=410&&hw>=650&&hh*k<354,portrait=hw<hh*1.03||hw<555;
    const W=flat?min(hw-12,tab===7?656:800):min(hw-12,portrait?482:max(334,min(499,hw*.465)));
    const H=flat?hh-10:min(hh-12,tab===7?338:320+60*max(2,Math.ceil(catalog()/2)),portrait?min(588,max(420,hh*.556)):min(620,hh-(hh<475?12:30)));
    const x=flat||portrait?(hw-W)/2:hw-W-min(32,hw*.022);
    const y=flat?5:portrait?hh-H-6:(hh-H)/2;
    const pad=W<355||H<424?9:14,head=H<425?44:57,nav=H<425?37:48;
    const top=y+head+nav+8,w=W-2*pad,h=y+H-pad-top;
    const detail=flat?0:min(158,max(93,h*.31));
    const mainW=flat?floor(w*.574):w;
    const mainH=flat?h:h-detail-9;
    const infoX=flat?x+pad+mainW+13:x+pad,infoY=flat?top:top+mainH+9;
    const infoW=flat?w-mainW-13:w,infoH=flat?h:detail;
    return {flat,portrait,W,H,x,y,X:x+pad,top,pad,w,h,mw:mainW,mh:mainH,head,nav,ix:infoX,iy:infoY,iw:infoW,ih:infoH}
  }
  function open(i=0){
    if(!C.tab(i)){
      if(i===4)T.show('routes at '+T.routeAt[1]+' total CR');
      return
    }
    League.open();
    if(i===4)road=drive.scene;
    if(i===5)tape=d.station;
    if(i===6){page=d.station;card=T.visible()}
    tab=i;confirm='';switchMenu('book')
  }
  function cycle(dir){
    const available=tabs();
    open(available[mod(available.indexOf(tab)+dir,available.length)])
  }
  function go(){switchMenu('home')}
  async function listen(){
    if(!T.tune(tape))return;
    if(!Radio.playing)await toggleRadio();
    updateMenu()
  }
  const appAction=()=>typeof RallyApp==='undefined'?'':RallyApp?.action()||'';
  function signature(){
    return [tab,tabs().join(),catalog(),tab===2&&League.signature(),tab===7&&appAction(),d.run,!!d.crate,d.tree[8],d.paint,d.level.join(),d.station,drive.auto,drive.cam,drive.director,drive.pace,drive.scene,Radio.playing,Radio.house,Radio.bpm,T.next()?.at,T.stages.ready(),T.canPrestige(),T.eligible(),
      d.tree.join(),T.spare()>0,drive.pause,d.target,Service.state.kits,Service.pending(),...[0,1,2].map(T.claimable)].join('/')
  }
  function compose(draw){
    const L=layout(),{flat,portrait,W,H,x,y,X,top,pad,w,h,mw,mh,head,nav,ix,iy,iw,ih}=L;
    const color=colors[tab],gap=mh<254?4:6,little=mw<368;
    const available=tabs(),count=catalog();
    const rows=(r,n,cols=2,from=0,height=mh,width=mw)=>{
      const cw=(width-gap*(cols-1))/cols,rh=(height-gap*(n-1))/n;
      return [X+(r%cols)*(cw+gap),top+from+floor(r/cols)*(rh+gap),cw,rh]
    };
    function cell(i,start=0){
      const rect=rows(i,lines(count),count<=3?1:2,start,mh-start);
      if(i===count-1&&count%2)rect[2]=mw;
      return rect
    }
    const text=(...a)=>{if(draw)type(...a)},pic=(...a)=>{if(draw)icon(...a)},box=(...a)=>{if(draw)rect(...a)};
    function bar(x,y,w,n,c=color){
      box(x,y,w,3,'#493c58');if(n>0)box(x,y,w*clamp(n),3,c)
    }
    function hit(id,label,R,fn){
      if(!draw)button(label,...R,()=>{if(!id.startsWith('confirm'))confirm='';fn();if(menu==='book')updateMenu()},id);
      return hot===id
    }
    function tile(R,id,label,fn,selected=false,accent=color,fill=low){
      const on=hit(id,label,R,fn),[x,y,w,h]=R;
      box(x,y,w,h,on?'#524463':selected?'#413754':fill);
      if(selected||on){
        box(x,y,3,h,accent);
        box(x+3,y,w-3,1,accent+'80');box(x+3,y+h-1,w-3,1,accent+'65')
      }
    }
    function press(id,label,fn,R,c=color,active=false,title=label){
      const [x,y,w,h]=R,on=hit(id,title,R,fn);
      box(x,y,w,h,on?white:active?c:'#3b324e');
      text(label,x+w/2,y+h/2-6.7,min(15,h*.37),on||active?dark:c,w-12,.5)
    }
    // Keep comparisons to a single row. Explain only the selected item below.
    function entry(R,id,name,symbol,fn,selected,locked,tint,value='',art){
      const [x,y,w,h]=R,cy=y+h/2,c=locked?mute:tint;
      tile(R,id,name,fn,selected,c,locked?'#221e32':low);
      const n=min(w<160?18:24,h*.63),left=n+15;
      const right=value==='MAX'?27:value?min(w*.3,value.length*10+15):6;
      if(draw&&art&&!locked)art(x+8,cy,n);
      else pic(locked?'lock':symbol,x+8,cy-n/2,n,c);
      text(name,x+left,cy-7,w<170?12.5:14,locked?mute:white,w-left-right);
      if(value==='MAX')pic('check',x+w-21,cy-7,14,c);
      else if(value)text(value,x+w-7,cy-6,12,c,right-13,1)
    }
    const bh=min(43,max(36,ih*.31)),by=iy+ih-bh;
    function desc(name,sub,extra='',c=color,bottom=by){
      const extent=bottom-iy-4,p=extent<70?1:6;
      // Lowercase g, p and y extend two pixels below the seven-row font.
      text(name,ix,iy+p,extent>76?17:extra&&extent<61?13:15,c,iw-([4,5].includes(tab)?60:0));
      text(sub,ix,iy+p+(extra?extent*.35:extent*.49),extent>76?14:12.5,white,iw);
      if(extra)text(extra,ix,iy+p+extent*.68,extent>76?13:11.8,mute,iw)
    }
    function mastery(name,at,seconds,c){
      const g=T.grade(seconds),time=g===3?'mastered':floor(seconds/60)+'/'+[1,5,20][g]+' min';
      desc(name,at?'at '+T.fmt(at)+' total CR':time+(g?'  +'+T.dec(g*2.5)+'% CR':''),'',at?mute:c);
      if(!at)for(let i=0;i<3;i++)pic('star',ix+iw-54+i*18,iy+4,15,i<g?gold:edge)
    }
    const action=(id,label,fn,on=true,other=null,title=label)=>{
      const cut=other?min(117,iw*.35):0;
      if(other)press(other[0],other[1],other[2],[ix,by,cut-5,bh],other[3]||light,!!other[4],other[5]||other[1]);
      press(id,label,fn,[ix+cut,by,iw-cut,bh],on?color:mute,on,title)
    };
    if(draw){
      shadow(false);
      if(flat)box(0,0,hw,hh,'#09071078');
      else{
        const fade=portrait?ui.createLinearGradient(0,y-74,0,y):ui.createLinearGradient(x-124,0,x,0);
        fade.addColorStop(0,'#09061100');fade.addColorStop(1,'#09061168');box(0,0,hw,hh,fade)
      }
      box(x+5,y,W-10,H,'#151120fa');box(x,y+5,W,H-10,'#151120f7');
      box(x+5,y+1,W-10,2,edge);box(x+5,y+1,W*.19,2,color);box(x+5,y+H-3,W-10,2,edge);
      box(x,y+5,2,H-10,edge);box(x+W-2,y+5,2,H-10,edge);
      const cashW=min(236,W*.63-40);
      text(tab===2?League.title():tab===7?'settings':titles[tab],X,y+head*.5-8,W<354?15:19,color,W-pad-62-cashW);
      money(x+W-53,y+head*.5-16,cashW,true);
      if(!flat)box(X,iy-5,w,1,edge);else box(ix-7,top,1,h,edge)
    }
    const hovering=hit('close','Back to drive',[x+W-47,y+4,44,head-6],go);
    pic('close',x+W-35,y+head/2-10,21,hovering?pink:white);
    for(const [index,i] of available.entries()){
      const tw=w/available.length,tx=X+tw*index,ty=y+head,on=hit('tab'+i,titles[i],[tx,ty,tw,nav],()=>open(i));
      box(tx,ty,tw-2,nav,i===tab?'#443550':on?'#382f4a':'#241e33');
      if(i===tab)box(tx,ty+nav-3,tw-2,3,color);
      const side=min(23,nav*.54);
      pic(names[i],tx+(tw-side)/2-1,ty+(nav-side)/2-1,side,i===tab?color:on?white:'#c7bcd6');
      if((!i&&T.ready())||(i===1&&T.spare()>0&&d.tree.some((n,k)=>n<T.caps[k]))||(i===2&&([0,1,2].some(T.claimable)||T.eligible()||T.canPrestige()||T.stages.ready()))||(i===3&&d.crate))
        box(tx+tw-10,ty+4,5,5,gold)
    }
    if(tab===0){
      const j=part,l=d.level[j],locked=d.earned<T.at[j],maxed=l>=T.limit[j],price=T.cost(j);
      const openJobs=Service.pending(),wear=Service.loss(),pick=Service.recommend(j);
      const strip=max(24/k,min(41,mh*.147)),hue=openJobs?gold:green,carW=min(64,strip*1.95);
      const alert=openJobs?openJobs+' due':timeText(Service.wait());
      tile([X,top,mw,strip],'inspect','Pit stop',()=>Pit.open(pick>=0?pick:Service.state.selected),false,hue,'#232335');
      if(draw)statusCar(X+6,top+(strip-carW*17/38)/2,carW);
      const health=Math.round(Service.condition()*100)+'%';
      text(health,X+carW+13,top+strip*.5-6,13,hue,44);
      if(wear)text('-'+wear+'% CR',X+carW+65,top+strip*.5-6,12,pink,mw-carW-170);
      pic('garage',X+mw-92,top+strip*.5-8,16,hue);
      text(alert,X+mw-9,top+strip*.5-6,13,hue,62,1);
      for(let i=0;i<count;i++){
        const lock=d.earned<T.at[i],lev=d.level[i],R=cell(i,strip+gap);
        const info=count<=3&&lev<T.limit[i]?T.fmt(lock?T.at[i]:T.cost(i))+' CR':lev>=T.limit[i]?'MAX':lev?String(lev):'';
        entry(R,'part'+i,T.upgrades[i],T.actions[i],()=>{part=i},i===j,lock,T.can(i)?green:lev>=T.limit[i]?gold:lavender,info)
      }
      const effect=['+0.65 base CR/s','+20% drive income','auto photo every '+(28-4*max(1,l+(maxed?0:1)))+'s','+13% photo payout','+12% drive income','+'+(9+T.radioTier[d.station])+'% on this station','+0.12x boost power','+3% away rate and +1h','+14% job and trip pay','+8% drive income'][j];
      const changes=['intake + exhaust','co-driver','dash cam','rally lights','rims + mudflaps','aerial','rear spoiler','luggage rack','raised chassis','team colours'][j];
      const model=l<1?1:l<3?3:l<6?6:0;
      const linked=Service.jobs.some(o=>o.part===j);
      const detail=j===2?(d.season&&!l?'free 28s cam +1 print/30m away':'+1 print per 30 min away'):
        j===1?'early Rally calls':
        j===4&&l<6?'faster Rally recovery':
        linked&&l?'wear time +'+Math.round(100*(Service.defence(j)-1))+'%':(model?'Lv '+model+'  ':'')+changes;
      const nextName=()=>T.paints[(d.paint+1)%(min(l,4)+1)];
      const alt=j===1&&l&&(!d.tree[8]||maxed)?['reader','view',()=>{nextCamera(4,true);go()},cyan,true,'View navigator']:j===9&&l&&d.target!==9?['paint',nextName(),()=>T.paint((d.paint+1)%(min(l,4)+1)),swatches[(d.paint+1)%(min(l,4)+1)],true,'Change paint']:
        d.tree[8]&&!locked&&!maxed&&(j!==9||d.target===9)?['target','auto',()=>T.mechanic(j),gold,d.target===j,'Toggle automatic purchases for '+T.upgrades[j]]:null;
      const kit=Service.cost(j),owned=Service.state.kits;
      const active=Service.can(j),show=owned>0&&!maxed&&!locked;
      const auxY=flat?by-bh-5:by,altW=alt?iw*(show?flat?.42:.24:.38):0;
      const kitW=show?(flat?iw-altW:iw*.34):0;
      desc(T.upgrades[j]+'  '+l+'/'+T.limit[j],effect,locked?'':detail,locked?mute:color,alt||show?auxY:by);
      if(alt)press(alt[0],alt[1],alt[2],[ix,auxY,altW-4,bh],alt[3],!!alt[4],alt[5]);
      if(show){
        const x=ix+altW,w=kitW-4,title=active?'Fit '+T.upgrades[j]+' with kits':'Open repair bay';
        const on=hit('repair',title,[x,auxY,w,bh],()=>active?Service.fit(j):Pit.open(pick>=0?pick:Service.state.selected));
        const ink=active||on?dark:gold;
        box(x,auxY,w,bh,on?white:active?gold:'#3b324e');
        text('kits',x+w/2,auxY+bh*.5-13,11,ink,w-8,.5);
        text(T.fmt(owned)+'/'+kit,x+w/2,auxY+bh*.5+2,11,ink,w-8,.5)
      }
      const priceText=maxed?'MAX':locked?'at '+T.fmt(T.at[j])+' total CR':(l?'+1 ':j===1?'hire ':'fit ')+T.fmt(price)+' CR';
      const start=flat?0:altW+kitW;
      press('buy',priceText,()=>T.buy(j),[ix+start,by,iw-start,bh],T.can(j)?color:mute,T.can(j),'Buy '+T.upgrades[j])
    }else if(tab===1){
      const selected=skill,tree=d.tree;
      const tags=[green,lavender,gold],extra=max(0,T.skillTotal()-31);
      const strip=min(47,mh*.185),size=mw/4;
      for(let i=0;i<3;i++)press('build'+i,'set '+(i+1),()=>T.build(i),[X+size*i,top,size-gap,strip],color,d.build===i,'Build '+(i+1));
      press('confirmReset',confirm==='reset'?'sure?':'refund',()=>{
        if(confirm==='reset'){T.build(d.build,true);confirm=''}else confirm='reset'
      },[X+3*size,top,size,strip],pink,false,'Refund skill points');
      for(let i=0;i<12;i++){
        const R=rows(i,4,3,strip+gap,mh-strip-gap);
        const [u,v,a,b]=R,tint=tags[i%3],locked=T.needed(i);
        tile(R,'skill'+i,T.skills[i],()=>{skill=i},i===selected,tint,locked?'#211d31':low);
        text(T.skills[i],u+a/2,v+b/2-10,min(13.5,b*.34),locked?mute:tree[i]?tint:white,a-9,.5);
        if(i>=3)box(u+a*.5-1,v-gap,2,gap,locked?edge:tint);
        const n=T.caps[i],bw=min(14,(a-27)/n);
        for(let l=0;l<n;l++)box(u+a/2+(bw+3)*(l-n/2),v+b/2+8,bw,3,l<tree[i]?tint:edge)
      }
      const i=selected;
      const descs=['+16% income per level','wider perfect photo zone','+7% away rate and +1h','+3 seconds of boost','+7% FM or more by station','10% faster crew trips','5 seconds less to charge','new station every 44s','auto buy a part','use boost when charged','auto star photos','repeat trips while away'];
      const tip=extra?'veteran +'+extra*2+'%':tree[i]===T.caps[i]||T.needed(i)?'':'next pt  '+T.fmt(T.nextPoint())+(d.season?' season CR':' CR');
      desc(T.skills[i]+'  '+tree[i]+'/'+T.caps[i]+'   '+T.fmt(T.spare())+' pt',descs[i],tip,tags[i%3]);
      action('learn',T.needed(i)?'needs '+T.skills[i-3]:tree[i]===T.caps[i]?'MAX':'learn  1 pt',()=>T.train(i),!T.needed(i)&&T.spare()>0&&tree[i]<T.caps[i],null,'Learn '+T.skills[i])
    }else if(tab===2){
      League.draw(L,{rows,gap,box,pic,text,tile,bar,press,desc,action,by,bh,go,muted:mute,low,
        visit(i,j=0){if(i===0)part=j;if(i===1)skill=j;open(i)}})
    }else if(tab===3){
      const section=min(mh*.33,85),line=section+gap,curr=d.run;
      for(let i=0;i<3;i++){
        const R=rows(i,1,3,0,section),[u,v,a,b]=R,on=curr===i,c=on?gold:curr>=0||d.crate?mute:white;
        tile(R,'trip'+i,'Send '+T.runs[i],()=>T.send(i),on,gold);
        text(T.runs[i],u+a/2,v+b*.17,little?12:14,c,a-12,.5);
        if(on){
          text(timeText(Math.ceil(d.left)),u+a/2,v+b*.57,13,c,a-12,.5);
          bar(u+3,v+b-4,a-3,1-d.left/T.journeyTime(i),gold)
        }else{
          text(Math.round(T.journeyTime(i)/6)/10+'m',u+7,v+b*.59,12,c,a*.48);
          pic('nut',u+a*.61,v+b*.585,12,gold);
          text(T.bolts[i],u+a-6,v+b*.59,12,gold,a*.39-21,1)
        }
      }
      for(let i=0;i<4;i++){
        const R=rows(i,2,2,line,mh-line),[u,v,a,b]=R,maxed=d.shop[i]>=30;
        const ok=!maxed&&d.bolts>=T.shopCost(i),c=ok?gold:mute;
        tile(R,'shop'+i,'Invest in '+T.shop[i],()=>T.invest(i),false,c);
        text(T.shop[i],u+9,v+b*.17,min(14,b*.24),white,a-43);
        text(d.shop[i],u+a-8,v+b*.17,min(14,b*.24),gold,26,1);
        const price=maxed?'MAX':T.fmt(T.shopCost(i)),right=price.length*9+22;
        pic(['coin','album','sleep','jobs'][i],u+9,v+b*.55,13,mute);
        text(['+22%','+25%','+2.5%','+20%'][i],u+26,v+b*.56,min(12,b*.21),mute,a-right-30);
        if(!maxed)pic('nut',u+a-right,v+b*.55,12,c);
        text(price,u+a-7,v+b*.56,12,c,right-21,1)
      }
      const trips=T.fmt(d.trips)+' trips',pay='+'+T.fmt(d.haul)+' CR  +'+T.fmt(d.crate)+' bolts';
      desc(T.fmt(d.bolts)+' bolts  •  '+trips,d.crate?pay:(d.season>=2?'auto recon  •  ':'')+'away '+pc(T.awayRate())+'  '+T.cap()+'h');
      const alt=curr>=0?['confirmEnd',confirm==='end'?'sure?':'recall',()=>{
        if(confirm==='end'){T.recall();confirm=''}else confirm='end'
      },pink]:null;
      action('collect',d.crate?'collect':curr>=0?'on tour':'tap to send',()=>T.collect(),!!d.crate,alt,'Collect trip')
    }else if(tab===4){
      for(let n=0;n<count;n++){
        const i=route[n],locked=d.earned<T.routeAt[i],current=drive.scene===i;
        entry(cell(n),'pick'+i,drive.places[i],'peak',()=>{road=i},road===i,locked,current?green:color,'',(x,cy,size)=>{
          // Two hills, a sun and a contrasting foreground in each route's palette.
          const c=sunsets[i],q=size/8,y=cy-size/2;
          box(x,y,size,size,c);
          box(x+q*5,y+q,q*2,q*2,'#ffecb3');
          for(let j=0;j<8;j++){
            const h=q*(1+floor(Math.abs(cos(i+j*.51))*3));
            box(x+q*j,y+size-h,q+.4,h,'#33223e')
          }
          if(current)pic('check',x+2,y+2,size-4,white)
        })
      }
      const lock=d.earned<T.routeAt[road];
      mastery(drive.places[road],lock?T.routeAt[road]:0,d.visits[road],drive.scene===road?green:color);
      action('pin',lock?'locked':'pin route',()=>{if(T.pin(road))go()},!lock,
        ['tour',drive.auto?'on tour':'auto tour',()=>{T.pin(-1);go()},green],'Pin '+drive.places[road])
    }else if(tab===5){
      const on=Radio.playing,driveMix=Radio.house;
      const genres=driveMix?houseGenres:themes;
      const band=fmBand(),rh=min(44,mh*.185),split=mw*.24;
      if(d.earned<T.musicAt[T.dial[8]])text('tempo',X+9,top+rh*.5-7,14,color,split*2-15);
      else for(let i=0;i<2;i++){
        press('band'+i,'FM '+(i+1),()=>{
          tape=Math.floor(T.dial.indexOf(d.station)/8)===i?d.station:T.dial[i*8]
        },[X+split*i,top,split-gap,rh],color,i===band,'FM band '+(i+1))
      }
      const bx=X+2*split,bw=mw-2*split,side=min(48,bw*.247);
      const tempo=Radio.tempo(tape,driveMix),base=Radio.preset(tape,driveMix);
      const adjust=delta=>{
        Radio.setTempo(tape,driveMix,delta?Radio.tempo(tape,driveMix)+delta:0);
        T.save()
      };
      press('slower','-',()=>adjust(-4),[bx,top,side,rh],tempo<=max(48,base-24)?mute:cyan,false,'Slower tempo');
      press('tempo',tempo+' bpm',()=>adjust(0),[bx+side+2,top,bw-2*side-4,rh],
        tempo===base?cyan:gold,false,'Reset tempo to '+base+' bpm');
      press('faster','+',()=>adjust(4),[bx+bw-side,top,side,rh],tempo>=base+24?mute:cyan,false,'Faster tempo');
      for(let n=0;n<count;n++){
        const i=T.dial[band*8+n],lock=d.earned<T.musicAt[i],playing=on&&i===d.station;
        entry(cell(n,rh+gap),'pick'+i,T.stations[i],'FM',
          ()=>{tape=i;if(!lock&&on&&i!==d.station)T.tune(i)},i===tape,lock,playing?green:color,'',
          playing?(x,y,n)=>{
            const step=n/5,beat=reduce?0:performance.now()*Radio.bpm/9550;
            for(let j=0;j<5;j++){
              const h=step*(1+Math.round(1.7+1.6*cos(j*2.7+beat)));
              box(x+j*step,y+n/2-h,step-1,h,green)
            }
          }:null)
      }
      const lock=d.earned<T.musicAt[tape],playing=on&&d.station===tape;
      mastery(genres[tape]+'  '+T.frequencies[tape],lock?T.musicAt[tape]:0,d.air[tape],playing?green:color);
      const third=iw*.301;
      for(let j=0;j<2;j++)press('mix'+j,j?'chill':'rally',()=>{
        Radio.setHouse(!j);T.save()
      },[ix+j*third,by,third-4,bh],j?cyan:gold,driveMix===!j,j?'Chill mix':'Rally mix');
      const muteNow=playing||lock&&on;
      press('listen',muteNow?'mute':lock?'locked':on?'tune in':'play',muteNow?toggleRadio:listen,
        [ix+third*2,by,iw-third*2,bh],muteNow?white:lock?mute:green,!muteNow&&!lock,muteNow?'mute':'Tune '+T.stations[tape])
    }else if(tab===6){
      const pg=min(44,mh*.18),id=page*10+card;
      function turn(step){page=T.dial[mod(T.dial.indexOf(page)+step,T.dial.length)]}
      press('prev','<',()=>turn(-1),[X,top,43,pg],color,false,'Previous station');
      press('next','>',()=>turn(1),[X+mw-43,top,43,pg],color,false,'Next station');
      text(T.stations[page]+'  '+T.setCount(page)+'/10',X+mw/2,top+pg/2-7,14,white,mw-98,.5);
      const compact=flat||mh<222;
      const thumbH=compact?mh-pg-6:(mh-pg-6)*.45;
      const py=pg+6;
      function print(img,x,y,w,h){
        const pw=min(w,h*5/3),ph=pw*3/5;
        ui.drawImage(img,x+(w-pw)/2,y+(h-ph)/2,pw,ph)
      }
      for(let i=0;i<10;i++){
        const j=10*page+i,R=rows(i,2,5,py,thumbH),[u,v,a,b]=R,img=draw&&T.photo(j);
        tile(R,'card'+j,drive.places[i],()=>{card=i},i===card);
        if(img)print(img,u+4,v+4,a-8,b-8);
        else pic(d.cards[j]?'check':T.routeAt[i]>d.earned||T.musicAt[page]>d.earned?'lock':'camera',u+a/2-8,v+b/2-8,16,d.cards[j]?color:mute);
        if(d.cards[j]===2)pic('star',u+a-17,v+4,13,gold)
      }
      if(!compact){
        const y=top+py+thumbH+6,h=mh-py-thumbH-6,a=Math.min(mw*.56,h*5/3);
        const img=draw&&T.photo(id);
        if(img)print(img,X,y,a,h);else{
          box(X,y,a,h,'#20192d');pic('camera',X+a*.5-15,y+h*.5-15,30,lavender)
        }
        const px=X+a+11,space=mw-a-12;
        text(T.gallery()+'/'+T.albumSize,px,y+h*.12,16,white,space);
        pic('star',px,y+h*.42,14,gold);
        text(T.stars(),px+19,y+h*.42,13,gold,space-19);
        text(T.fullSets()+' sets',px,y+h*.7,13,green,space)
      }
      const lock=T.musicAt[page]>d.earned||T.routeAt[card]>d.earned;
      desc(drive.places[card]+'  '+['','print','star'][d.cards[id]],compact?
        T.gallery()+'/'+T.albumSize+'  '+T.stars()+' stars':d.cards[id]===2?'print +3.2%  •  set +25%':'shoot on green for a star');
      action('pair',lock?'locked':'drive this pair',()=>{if(!lock&&T.pin(card)&&T.tune(page))go()},!lock,null,'Drive pair')
    }else{
      // A deliberately short dashboard. The second group contains only
      // save and app actions, visually separated from driving controls.
      const option=(i,id,symbol,label,title,fn,c=color)=>{
        const R=i===4?rows(2,3,1):rows(i,3),[u,v,a,b]=R;
        tile(R,id,title,fn,false,c);
        const size=min(21,b*.52);
        pic(symbol,u+12,v+(b-size)/2,size,c);
        text(label,u+size+20,v+b*.5-7,14,white,a-size-27)
      };
      const pace=drive.paceNames[drive.pace];
      option(0,'setting0','power','pace '+pace,'pace '+pace,()=>{drive.pace=(drive.pace+1)%3;T.save()},gold);
      const sound=Radio.playing?'mute':'play';
      option(1,'setting3',Radio.playing?'sound':'quiet',sound,'sound '+sound,toggleRadio,lavender);
      option(2,'setting5',drive.pause?'play':'pause',drive.pause?'resume':'pause',drive.pause?'drive resume':'drive pause',()=>setPause(!drive.pause),green);
      option(3,'director','camera',drive.director?'auto cam':'manual','Toggle camera tour',()=>{setDirector(!drive.director);T.save()},cyan);
      const camera='camera '+drive.cameras[drive.cam];
      option(4,'setting1','cockpit',camera,camera,changeCamera,cyan);
      const app=appAction(),update=app==='update',dy=min(50,(ih-6)/2),sy=iy+ih/2-dy-3;
      press('ascend','Ascension',()=>{open(2);League.open(3)},[ix,sy,iw,dy],lavender,true);
      const split=app?iw*.45:0;
      if(app)press(app,app,RallyApp.apply,[ix,sy+dy+6,split-5,dy],update?green:cyan,update,
        update?'Update and reload Rally Rama':'Install Rally Rama');
      press('resetSave','reset save',()=>{open(2);League.open(9)},[ix+split,sy+dy+6,iw-split,dy],pink,false,'Reset all progression')
    }
    if(draw){
      const gapTop=portrait?y-36:hh-50;
      if(!flat&&gapTop>10)toast(performance.now(),portrait?hw/2:x*.5,gapTop,min(332,portrait?hw-24:x-24))
    }
  }
  function buttons(){lastKey=signature();compose(false)}
  function draw(){if(lastKey!==signature())placeButtons();compose(true)}
  return {open,cycle,buttons,draw,reset,tab:()=>tab,layout}
})();
