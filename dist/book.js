'use strict';
// The garage is a live overlay. Its canvas ink and real accessible buttons
// are generated from the same rectangles, including in short landscape mode.
const Book=(()=>{
  let tab=0,part=0,skill=0,road=0,tape=0,page=0,card=0,confirm='',lastKey='',cups=false;
  const names=['garage','skills','jobs','crew','map','FM','album','settings'];
  const titles=['garage','skills','jobs','crew','routes','radio','album','drive'];
  const colors=['#a2edb7','#d6acff','#ffdb95','#f9a8b7','#89dfea','#ccaaff','#a4eac4','#e3d8fd'];
  const themes=['lo-fi','felt piano','desert flute','synthwave','swing','jazz waltz','bossa','tape beats','city pop','ambient',
    'trip hop','Italo disco','neo soul','music box','surf guitar','roots dub'];
  const houseGenres=['rally house','piano house','tribal house','prog house','speed garage','jazz house','Balearic house','deep house','garage house','dream house',
    'liquid jungle','eurobeat','French touch','chip sprint','rally rock','dub breaks'];
  const areas=['twilight','evergreen','cliffs','dunes','harbour','underpass','sailboats','snowfall','petals','polar lights'];
  const light='#e9e1eb',mute='#b5abc9',dark='#140f21',low='#2c253d',edge='#574863';
  const swatches=['#d3c3a9','#6bcff9','#ffaacb','#ff9568','#8986f4'];
  const T=Trip,d=T.data;
  const pc=n=>Math.round(n*100)+'%';
  function layout(){
    const flat=hh<386||hh<=410&&hw>=650&&hh*k<354,portrait=hw<hh*1.03||hw<555;
    const W=flat?min(hw-12,800):min(hw-12,portrait?482:max(334,min(499,hw*.465)));
    const H=flat?hh-10:min(hh-12,portrait?min(588,max(420,hh*.556)):min(620,hh-(hh<475?12:30)));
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
    cups=false;
    if(i===4)road=drive.scene;
    if(i===5)tape=d.station;
    if(i===6){page=d.station;card=T.visible()}
    tab=i;confirm='';switchMenu('book')
  }
  function go(){switchMenu('home')}
  async function listen(){
    if(!T.tune(tape))return;
    if(!Radio.playing)await toggleRadio();
    updateMenu()
  }
  const appAction=()=>typeof RallyApp==='undefined'?'':RallyApp?.action()||'';
  function signature(){
    return [tab,tab===7&&appAction(),d.run,!!d.crate,d.tree[8],d.paint,d.level.join(),d.station,drive.auto,drive.scene,Radio.playing,Radio.house,Radio.bpm,T.next()?.at,
      d.tree.join(),T.spare()>0,drive.pause,d.target,Service.state.kits,Service.pending(),...[0,1,2].map(T.claimable)].join('/')
  }
  function compose(draw){
    const L=layout(),{flat,portrait,W,H,x,y,X,top,pad,w,h,mw,mh,head,nav,ix,iy,iw,ih}=L;
    const color=colors[tab],gap=mh<254?4:6,little=mw<368,small=mh<255;
    const rows=(r,n,cols=2,from=0,height=mh,width=mw)=>{
      const cw=(width-gap*(cols-1))/cols,rh=(height-gap*(n-1))/n;
      return [X+(r%cols)*(cw+gap),top+from+floor(r/cols)*(rh+gap),cw,rh]
    };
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
    function entry(R,id,label,name,symbol,foot,fn,selected,locked=false,tint=color,suffix=''){
      const [ax,ay,aw,ah]=R;
      tile(R,id,label,fn,selected,tint,locked?'#221e32':low);
      const n=min(24,floor(ah*.52),floor(aw*.135)),cx=ax+n+15,space=aw-n-23,co=locked?mute:tint;
      pic(locked?'lock':symbol,ax+8,ay+(ah-n)/2,n,co);
      if(ah<31){
        const q=foot?min(75,space*.47):0;
        text(name,cx,ay+ah/2-6.5,13,locked?mute:light,space-q-6);
        if(q)text(foot,ax+aw-7,ay+ah/2-5.5,11,co,q-2,1)
      }else{
        const cy=ay+ah/2;
        text(name,cx,cy-(ah<37?12:14),ah<37?11.8:ah<48?12.5:14,locked?mute:white,space);
        text(foot,cx,cy+(ah<37?2:4),ah<37?10:ah<48?10.7:11.8,co,space-(suffix?35:0));
        if(suffix)text(suffix,ax+aw-7,cy+(ah<37?2:4),ah<37?10:11.8,gold,33,1)
      }
    }
    const bh=min(43,max(33,ih*.31)),by=iy+ih-bh;
    function desc(name,sub,extra='',c=color){
      const extent=ih-bh-4,p=extent<70?1:6;
      text(name,ix,iy+p,extent>76?17:15,c,iw);
      text(sub,ix,iy+p+(extra?extent*.34:extent*.49),extent>76?14:12.5,white,iw);
      if(extra)text(extra,ix,iy+p+extent*.66,extent>76?13:11.8,mute,iw)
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
        text(cups?'cups':titles[tab],X,y+head*.5-8,W<354?15:19,color,W*.30);
      money(x+W-53,y+head*.5-16,min(236,W*.63-40),true);
      if(!flat)box(X,iy-5,w,1,edge);else box(ix-7,top,1,h,edge)
    }
    const hovering=hit('close','Back to drive',[x+W-47,y+4,44,head-6],go);
    pic('close',x+W-35,y+head/2-10,21,hovering?pink:white);
    for(let i=0;i<8;i++){
      const tx=X+w*i/8,tw=w/8,ty=y+head,on=hit('tab'+i,titles[i],[tx,ty,tw,nav],()=>open(i));
      box(tx,ty,tw-2,nav,i===tab?'#443550':on?'#382f4a':'#241e33');
      if(i===tab)box(tx,ty+nav-3,tw-2,3,color);
      const side=min(23,nav*.54);
      pic(names[i],tx+(tw-side)/2-1,ty+(nav-side)/2-1,side,i===tab?color:on?white:'#c7bcd6');
      if((!i&&T.ready())||(i===1&&T.spare()>0&&d.tree.some((n,k)=>n<T.caps[k]))||(i===2&&([0,1,2].some(T.claimable)||T.eligible()))||(i===3&&d.crate))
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
      for(let i=0;i<10;i++){
        const lock=d.earned<T.at[i],lev=d.level[i],cost=T.cost(i);
        const info=lock?T.fmt(T.at[i])+' total':lev>=T.limit[i]?'MAX':T.fmt(cost)+' CR';
        entry(rows(i,5,2,strip+gap,mh-strip-gap),'part'+i,T.upgrades[i],T.upgrades[i],T.actions[i],info,()=>{part=i},i===j,lock,T.can(i)?green:lavender,lev?'L'+lev:'')
      }
      const effect=['+0.65 base CR/s','+20% drive income','auto photo every '+(28-4*max(1,l+(maxed?0:1)))+'s','+13% photo payout','+12% drive income','+'+(9+T.radioTier[d.station])+'% on this station','+0.12x boost power','+3% away rate and +1h','+14% job and trip pay','+8% drive income'][j];
      const changes=['intake and exhaust','co-driver with pace notes','windscreen camera','auxiliary rally lights','new rims and mudflaps','roof aerial','rear spoiler','luggage carrier','raised chassis','team colours'][j];
      const model=l<1?1:l<3?3:l<6?6:0;
      const linked=Service.jobs.some(o=>o.part===j);
      const detail=linked&&l?'wear time +'+Math.round(100*(Service.defence(j)-1))+'%':j===1&&l?'tap bend arrows for CR':(model?'Lv '+model+'  ':'')+changes;
      desc(T.upgrades[j]+'  '+l+'/'+T.limit[j],effect,detail,locked?mute:color);
      const nextName=()=>T.paints[(d.paint+1)%(min(l,4)+1)];
      const alt=j===1&&l&&(!d.tree[8]||maxed)?['reader','view',()=>{nextCamera(4,true);go()},cyan,true,'View navigator']:j===9&&l&&d.target!==9?['paint',nextName(),()=>T.paint((d.paint+1)%(min(l,4)+1)),swatches[(d.paint+1)%(min(l,4)+1)],true,'Change paint']:
        d.tree[8]&&!locked&&!maxed&&(j!==9||d.target===9)?['target',d.target===j?'auto on':'auto buy',()=>T.mechanic(j),gold,d.target===j,'Toggle automatic purchases for '+T.upgrades[j]]:null;
      const kit=Service.cost(j),owned=Service.state.kits;
      const active=Service.can(j),show=owned>0&&!maxed&&!locked;
      const count=alt?3:2,span=iw*(count===2?.35:.28);
      if(alt)press(alt[0],alt[1],alt[2],[ix,by,span-4,bh],alt[3],!!alt[4],alt[5]);
      press('repair',show?'kit '+owned+'/'+kit:openJobs?'repair':'pit',()=>{if(!active)Pit.open(pick>=0?pick:Service.state.selected);else Service.fit(j)},
        [ix+span*(count-2),by,span-4,bh],gold,active,active?'Fit '+T.upgrades[j]+' with kits':'Open repair bay');
      const priceText=maxed?'MAX':locked?'at '+T.fmt(T.at[j])+' total CR':(l?'upgrade ':j===1?'hire ':'install ')+T.fmt(price)+' CR';
      press('buy',priceText,()=>T.buy(j),[ix+span*(count-1),by,iw-span*(count-1),bh],T.can(j)?color:mute,T.can(j),'Buy '+T.upgrades[j])
    }else if(tab===1){
      const selected=skill,tree=d.tree;
      const tags=[green,lavender,gold],extra=max(0,T.skillTotal()-31);
      const strip=min(47,mh*.185),size=mw/4;
      for(let i=0;i<3;i++)press('build'+i,'set '+(i+1),()=>T.build(i),[X+size*i,top,size-gap,strip],color,d.build===i,'Build '+(i+1));
      press('confirmReset',confirm==='reset'?'sure?':'reset',()=>{
        if(confirm==='reset'){T.build(d.build,true);confirm=''}else confirm='reset'
      },[X+3*size,top,size,strip],pink,false,'Refund skill points');
      for(let i=0;i<12;i++){
        const R=rows(i,4,3,strip+gap,mh-strip-gap);
        const [u,v,a,b]=R,tint=tags[i%3],locked=T.needed(i);
        tile(R,'skill'+i,T.skills[i],()=>{skill=i},i===selected,tint,locked?'#211d31':low);
        text(T.skills[i],u+a/2,v+b/2-10,min(13.5,b*.34),locked?mute:tree[i]?tint:white,a-9,.5);
        const n=T.caps[i],bw=min(14,(a-27)/n);
        for(let l=0;l<n;l++)box(u+a/2+(bw+3)*(l-n/2),v+b/2+8,bw,3,l<tree[i]?tint:edge)
      }
      const i=selected;
      const descs=['+16% income per level','wider perfect photo zone','+7% away rate and +1h','+3 seconds of boost','+7% FM pay, more on late stations','10% faster crew trips','5 seconds less to charge','change station every 44s','choose one auto buy in garage','use boost when charged','dash cam takes star photos','repeat crew trips while away'];
      const tip=extra?'veteran bonus  +'+extra*2+'%':T.needed(i)?'needs '+T.skills[i-3]:'next point  '+T.fmt(T.nextPoint())+' total CR';
      desc(T.skills[i]+'  '+tree[i]+'/'+T.caps[i]+'   '+T.spare()+' pt',descs[i],tip,tags[i%3]);
      action('learn',T.needed(i)?'needs '+T.skills[i-3]:tree[i]===T.caps[i]?'MAX':'learn  1 pt',()=>T.train(i),!T.needed(i)&&T.spare()>0&&tree[i]<T.caps[i],null,'Learn '+T.skills[i])
    }else if(tab===2&&cups){
      const done=d.cup>=T.series.length,targets=T.targets();
      targets.forEach(([label,have,need],i)=>{
        const [u,v,a,b]=rows(i,5,1),ok=have>=need||done;
        box(u,v,a,b,low);
        pic(ok?'check':['flag','camera','crew','nut','coin'][i],u+10,v+b/2-9,18,ok?green:gold);
        text(label,u+38,v+b*.5-7,14,white,a*.33);
        text(T.fmt(have)+' / '+T.fmt(need),u+a-10,v+b*.5-7,14,ok?green:mute,a*.51,1);
        bar(u,v+b-3,a,ok?1:have/need,ok?green:gold)
      });
      desc(done?'legend  8/8':T.series[d.cup]+' cup  '+(d.cup+1)+'/8',
        done?'series complete':'+25% drive income and race plate',
        done?'all plates earned':'pay '+T.fmt(targets[4][2])+' CR + '+targets[3][2]+' bolts');
      action('cup',done?'champion':T.eligible()?'buy cup':'locked',T.promote,T.eligible(),['jobs','jobs',()=>open(2),white],'Buy cup')
    }else if(tab===2){
      for(let i=0;i<3;i++){
        const R=rows(i,3,1),[u,v,a,b]=R,done=T.claimable(i),num=T.goal(i);
        const amount=i?floor(min(num,d.progress[i])):min(num,d.progress[i]).toFixed(2);
        const name=['distance','postcards','boost'][i];
        tile(R,'job'+i,'Claim '+name,()=>T.claim(i),done,gold);
        const split=a*.65;
        text(name,u+12,v+b*.22,min(15,b*.24),white,split-14);
        text(amount+' / '+num+(i?'':' km'),u+12,v+b*.59,min(13,b*.205),mute,split-14);
        text(done?'claim':'+'+T.fmt(T.reward(i))+' CR',u+a-11,v+b*.22,min(14,b*.23),done?green:gold,a*.35,1);
        text('+1 bolt',u+a-11,v+b*.59,min(12,b*.205),mute,a*.35,1);
        bar(u+3,v+b-3,a-3,d.progress[i]/num)
      }
      const n=T.next(),a=T.surge(),ready=d.charge>=100&&d.boost<=0&&!drive.pause;
      desc(n?'next  '+n.name+'  '+T.fmt(n.at)+' CR':'all routes and FM open',
        '3 jobs = 1 pt  •  '+d.jobs.reduce((s,n)=>s+n,0)%3+'/3',
        'tap speed for '+T.dec(a)+'x CR  •  '+T.duration()+'s');
      action('boost',d.boost?'boost '+Math.ceil(d.boost)+'s':ready?'boost':'charging '+floor(d.charge)+'%',()=>T.boost(),ready,['cups','cups '+d.cup,()=>{cups=true},gold,T.eligible(),'Rally cups'])
    }else if(tab===3){
      const lock=d.earned<220;
      const section=min(mh*.33,85),line=section+gap,curr=d.run;
      for(let i=0;i<3;i++){
        const R=rows(i,1,3,0,section),[u,v,a,b]=R;
        tile(R,'trip'+i,'Send '+T.runs[i],()=>T.send(i),curr===i,gold);
        text(T.runs[i],u+a/2,v+b*.17,little?12:14,curr===i?gold:white,a-12,.5);
        text(curr===i?timeText(Math.ceil(d.left)):Math.round(T.journeyTime(i)/6)/10+'m +'+T.bolts[i],u+a/2,v+b*.59,12,lock?mute:gold,a-8,.5);
        if(curr===i)bar(u+3,v+b-4,a-3,1-d.left/T.journeyTime(i))
      }
      for(let i=0;i<4;i++){
        const R=rows(i,2,2,line,mh-line),[u,v,a,b]=R,maxed=d.shop[i]>=30;
        const ok=!maxed&&d.bolts>=T.shopCost(i);
        tile(R,'shop'+i,'Invest in '+T.shop[i],()=>T.invest(i),ok,gold);
        text(T.shop[i]+' '+d.shop[i],u+9,v+b*.18,min(14,b*.24),white,a-18);
        text(['+22% CR','+25% photos','+2.5% away','+20% pay'][i],u+9,v+b*.58,min(12,b*.21),mute,a*.60);
        pic('nut',u+a-24-min(a*.32-23,maxed?30:T.fmt(T.shopCost(i)).length*10),v+b*.56,13,ok?gold:mute);
        text(maxed?'MAX':T.fmt(T.shopCost(i)),u+a-7,v+b*.575,12,ok?gold:mute,a*.32-23,1)
      }
      desc(T.fmt(d.bolts)+' bolts  •  '+d.trips+' trips',
        d.crate?'ready  +'+T.fmt(d.haul)+' CR  +'+T.fmt(d.crate)+' bolts':curr>=0?'away  '+timeText(Math.ceil(d.left)):'send crew for bolts and CR',
        'offline  '+pc(T.awayRate())+' CR/s  •  '+T.cap()+'h');
      const alt=curr>=0?['confirmEnd',confirm==='end'?'sure?':'recall',()=>{
        if(confirm==='end'){T.recall();confirm=''}else confirm='end'
      },pink]:null;
      action('collect',d.crate?'collect':curr>=0?'on tour':lock?'trips at 220 total CR':'tap a trip to send',()=>T.collect(),!!d.crate,alt,'Collect trip')
    }else if(tab===4){
      for(let n=0;n<10;n++){
        const i=route[n],locked=d.earned<T.routeAt[i],current=drive.scene===i;
        entry(rows(n,5),'pick'+i,drive.places[i],drive.places[i],current?'check':'peak',
          locked?T.fmt(T.routeAt[i])+' CR':(current?'on  ':'')+areas[i],
          ()=>{road=i},road===i,locked,current?green:color)
      }
      const lock=d.earned<T.routeAt[road],g=T.grade(d.visits[road]);
      const status=g===3?'mastered':Math.floor(d.visits[road]/60)+'/'+[1,5,20][g]+' min';
      desc(drive.places[road],lock?'opens at '+T.fmt(T.routeAt[road])+' total CR':areas[road]+'  •  '+(drive.auto?'tour':'pinned'),
        lock?'earn CR anywhere':status+'  •  mastery +'+T.dec(g*2.5)+'%');
      action('pin',lock?'locked':'pin route',()=>{if(T.pin(road))go()},!lock,
        ['tour',drive.auto?'on tour':'auto tour',()=>{T.pin(-1);go()},green],'Pin '+drive.places[road])
    }else if(tab===5){
      const on=Radio.playing,driveMix=Radio.house;
      const genres=driveMix?houseGenres:themes;
      const band=Math.floor(T.dial.indexOf(tape)/8),rh=min(44,mh*.185),split=mw*.24;
      for(let i=0;i<2;i++){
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
      for(let n=0;n<8;n++){
        const i=T.dial[band*8+n],lock=d.earned<T.musicAt[i],playing=on&&i===d.station;
        const R=rows(n,4,2,rh+gap,mh-rh-gap);
        entry(R,'pick'+i,T.stations[i],T.stations[i],playing?'check':'FM',
          lock?T.fmt(T.musicAt[i])+' CR':genres[i],
          ()=>{tape=i;if(!lock&&on&&i!==d.station)T.tune(i)},i===tape,lock,playing?green:color)
      }
      const lock=d.earned<T.musicAt[tape],g=T.grade(d.air[tape]),playing=on&&d.station===tape;
      const status=g===3?'mastered':Math.floor(d.air[tape]/60)+'/'+[1,5,20][g]+' min';
      desc(T.stations[tape]+'  '+T.frequencies[tape],
        genres[tape]+(tempo===base?'':'  •  '+(tempo>base?'+':'')+(tempo-base)+' bpm'),
        lock?'opens at '+T.fmt(T.musicAt[tape])+' total CR':status+'  •  mastery +'+T.dec(g*2.5)+'%',playing?green:color);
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
      const thumbH=compact?mh-pg-5:(mh-pg-6)*.45;
      const py=pg+6;
      for(let i=0;i<10;i++){
        const j=10*page+i,R=rows(i,2,5,py,thumbH),[u,v,a,b]=R,img=draw&&T.photo(j);
        tile(R,'card'+j,drive.places[i],()=>{card=i},i===card);
        if(img)ui.drawImage(img,u+4,v+4,a-8,b-8);
        else pic(d.cards[j]?'check':T.routeAt[i]>d.earned||T.musicAt[page]>d.earned?'lock':'camera',u+a/2-8,v+b/2-8,16,d.cards[j]?color:mute);
        if(d.cards[j]===2)pic('star',u+a-17,v+4,13,gold)
      }
      if(!compact){
        const y=top+py+thumbH+6,h=mh-py-thumbH-6,a=Math.min(mw*.56,h*5/3);
        const img=draw&&T.photo(id);
        if(img)ui.drawImage(img,X,y,a,h);else{
          box(X,y,a,h,'#20192d');pic('camera',X+a*.5-15,y+h*.5-15,30,lavender)
        }
        const px=X+a+11,space=mw-a-12;
        text(T.gallery()+'/'+T.albumSize,px,y+h*.12,16,white,space);
        text(T.stars()+' stars',px,y+h*.42,13,gold,space);
        text(T.fullSets()+' sets',px,y+h*.7,13,green,space)
      }
      const lock=T.musicAt[page]>d.earned||T.routeAt[card]>d.earned;
      desc(drive.places[card]+'  '+['empty','print','star'][d.cards[id]],compact?T.gallery()+'/'+T.albumSize+'  '+T.stars()+' stars':'shoot on green for a star',
        'print +3.2%  •  set +25%');
      action('pair',lock?'locked':'drive this pair',()=>{if(!lock&&T.pin(card)&&T.tune(page))go()},!lock,null,'Drive pair')
    }else{
      const names=['pace','camera','shimmer','sound','timer','drive','display','controls','tour','focus'];
      const values=[drive.paceNames[drive.pace],drive.cameras[drive.cam],['off','soft','high'][drive.style],Radio.playing?'mute':'play',drive.timer?timeText(drive.remaining):'off',
        drive.pause?'resume':'pause',isFull()?'exit':'fullscreen','hide',drive.auto?'pin':'auto',drive.cam===4?(d.level[1]&&!look.reader?'navigator':'return'):'driver'];
      const fns=[()=>{drive.pace=(drive.pace+1)%3;T.save()},changeCamera,toggleStyle,toggleRadio,
        ()=>{drive.timer=drive.remaining=[900,1800,3600,0][[0,900,1800,3600].indexOf(drive.timer)];T.save()},
        ()=>setPause(!drive.pause),fullScreen,toggleHUD,()=>T.pin(drive.auto?drive.scene:-1),
        ()=>{if(drive.cam===4&&d.level[1]&&!look.reader)nextCamera(4,true);else nextCamera(drive.cam===4?look.previous:4);go()}];
      for(let i=0;i<10;i++)entry(rows(i,5),'setting'+i,names[i]+' '+values[i],names[i],
        ['power','camera','star','FM','timer',drive.pause?'play':'pause','full','settings','map','crew'][i],values[i],fns[i],false);
      const zh=min(44,by-iy-9),zy=by-zh-5,w0=iw*.44,zw=(iw-w0)*.30;
      if(zy-iy>19)text('drag car to steer  •  pinch to zoom',ix,iy+2,12,mute,iw);
      press('director',drive.director?'auto cam':'manual',()=>{setDirector(!drive.director);T.save()},[ix,zy,w0-4,zh],gold,drive.director,'Toggle camera tour');
      press('out','-',()=>zoomCamera(-1),[ix+w0,zy,zw-3,zh],white,false,'Zoom out');
      press('resetZoom',Math.round(look.zoom*100)+'%',()=>zoomCamera(0),[ix+w0+zw,zy,iw-w0-zw*2-3,zh],white,false,'Reset zoom');
      press('in','+',()=>zoomCamera(1),[ix+iw-zw,zy,zw,zh],white,false,'Zoom in');
      const app=appAction(),update=app==='update';
      const install=app?[app,update?'update':'install',RallyApp.apply,update?green:cyan,update,
        update?'Update and reload Rally Rama':'Install Rally Rama']:null;
      action('back','back to drive',go,true,install)
    }
    if(draw){
      const gapTop=portrait?y-36:hh-50;
      if(!flat&&gapTop>10)toast(performance.now(),portrait?hw/2:x*.5,gapTop,min(332,portrait?hw-24:x-24))
    }
  }
  function buttons(){lastKey=signature();compose(false)}
  function draw(){if(lastKey!==signature())placeButtons();compose(true)}
  return {open,buttons,draw,tab:()=>tab,layout}
})();
