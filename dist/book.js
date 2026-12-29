'use strict';
// The garage is a live overlay. Its canvas ink and real accessible buttons
// are generated from the same rectangles, including in short landscape mode.
function panorama(i,x,y,w,h,drift=0){
  if(i===5)i=4;
  const park=i>=6,a=park?768:i?1252:1536,b=i?310:768;
  const sw=min(a,b*w/h),sh=sw*h/w;
  ui.drawImage(skyAtlas,(park?1264:0)+(a-sw)*(.5+.32*drift),(i?772+318*(i-(park?6:1)):0)+(b-sh)*.5,sw,sh,x,y,w,h)
}
// Keep ten small landscapes, never a copy per frame or viewport. The same
// postcard travels from the route picker to the on-road pin acknowledgement.
const routeCard=(()=>{
  const prints=[];
  function paint(i){
    const c=canvas(224,88),g=c.getContext('2d');
    const [sky,haze,ground,light]=[
      ['#58365e','#ffab65','#693b51','#ffe28c'],['#352953','#f88a68','#1c3940','#ffd788'],
      ['#873c4d','#ffc470','#a34a3d','#ffdf90'],['#62518e','#f99968','#b55d54','#ffdb85'],
      ['#161947','#ed699d','#271b42','#80eaff'],['#1d1234','#7c50d4','#251345','#ee9aff'],
      ['#1772a1','#ffbc84','#126790','#ffef96'],['#455995','#ebc3cf','#909cca','#f6f5ff'],
      ['#9f5397','#ffccac','#903e70','#ffadc8'],['#102445','#36debb','#174054','#87ffd2']
    ][i];
    const fade=g.createLinearGradient(0,0,0,62);
    fade.addColorStop(0,sky);fade.addColorStop(1,haze);
    const box=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(floor(x),floor(y),w,h)};
    const disc=(x,y,r,color)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
    box(0,0,224,88,fade);
    disc(146,33,i===4?7:15,light);
    for(let x=0;x<224;x++){
      const peak=16*Math.abs(sin(x*.043+i))+9*Math.abs(sin(x*.123));
      box(x,29+peak,1,34,i===7?'#ebebff':sky+'80');
      if(i===9)box(x,10+6*sin(x*.066),1,18,light+'5a')
    }
    box(0,56,224,32,ground);
    for(let n=0;n<28;n++){
      const x=8*n,h=9+floor(rand(n+11)*27);
      if(i===4){
        box(x,58-h,9,h,ground);
        for(let y=61-h;y<55;y+=5)box(x+2,y,4,2,rand(y+x)>.5?light:haze)
      }else if(i===2||i===0){
        const top=i===2?27+floor(rand(floor(n/4))*24):49+sin(n*.5)*6;
        box(x,top,9,60-top,ground);box(x,top,9,2,haze)
      }else if(i===6||i===9){
        box(x,57+rand(n)*21,6,1,light+'99')
      }else if(i===1||i===7||i===8){
        box(x,59-h,2,h,'#28223e');
        if(i===8)disc(x,54-h,9,n%2?light:'#ea77aa');
        else for(let y=0;y<h;y++)box(x-y*.23,55-h+y,1+floor(y*.46),1,i===7?'#34325d':'#122c35')
      }else if(i===3){
        box(x,48+8*sin(n*.28),9,18,ground);if(n%8===1){box(x,31,3,26,sky);box(x-4,40,11,3,sky);box(x-4,34,2,7,sky)}
      }
    }
    if(i===5)for(let j=0;j<6;j++){
      disc(122,61,95-15*j,j%2?light:ground)
    }
    for(let y=0;y<34;y++){
      const mid=119-1.4*y+9*sin(y*.13),w=5+y*2;
      box(mid-w,54+y,w*2,1,'#1b172d');
      box(mid+w,54+y,3,1,light);box(mid-w,54+y,2,1,haze);
      if(y%9<5)box(mid,54+y,2,1,'#fff5d9')
    }
    return c
  }
  return (i,x,y,w,h)=>{
    const c=prints[i]||=paint(i),sw=min(224,88*w/h),sh=sw*h/w;
    ui.drawImage(c,(224-sw)*.55,(88-sh)*.56,sw,sh,x,y,w,h)
  }
})();
const Book=(()=>{
  let deliveryReview;
  let reveal=0,more=false,rallyReturn=false,collected=false,tab=0,part=0,skill=0,road=0,band=null,songs=true,owned=false,page=0,card=0,confirm='',lastKey='';
  const names=['garage','skills','jobs','crew','map','FM','album','settings'];
  const titles=['garage','skills','Career','crew','routes','FM radio','Photos','Drive settings'];
  const shortTabs=['Car','Skill','Career','Crew','Map','FM','Photos','Settings'];
  const colors=['#a2edb7','#d6acff','#ffdb95','#f9a8b7','#89dfea','#ccaaff','#a4eac4','#e3d8fd'];
  const light='#e9e1eb',mute='#b5abc9',dark='#140f21',low='#242740',edge='#574863';
  const swatches=['#d3c3a9','#6bcff9','#ffaacb','#ff9568','#8986f4'];
  const T=Trip,d=T.data,C=T.career;
  const tabs=()=>[0,1,2,3,4,5,6,7].filter(i=>C.tab(i));
  // The garage is an inventory. It grows as the player learns each part.
  const parts=()=>T.at.map((_,i)=>i).filter(i=>C.part(i));
  const routes=()=>route.filter(i=>C.scene(i));
  const stations=()=>T.dial.filter(i=>C.station(i));
  const perPage=6;
  const trackIds=Radio.tracks.map((_,i)=>i);
  const records=trackIds.filter(i=>T.songPrice(i)),recordPage=4;
  const freeSongs=trackIds.filter(i=>!T.songPrice(i)).sort((a,b)=>T.songKm[a]-T.songKm[b]);
  let collection;
  function library(){
    // Exploration gates are whole kilometres. Purchases mutate the array
    // in place, while restore can swap one collection for another.
    const km=floor(max(d.explored,d.passExplore)),files=d.recordsBought;
    if(collection&&collection.km===km&&collection.full===d.full&&
       collection.fm===d.savedFM&&collection.files.length===files.length&&
       files.every((file,i)=>file===collection.files[i]))return collection;
    const ids=trackIds.filter(i=>T.ownsSong(i));
    collection={km,full:d.full,fm:d.savedFM,files:files.slice(),ids,key:ids.join(',')};
    return collection
  }
  const skillRows=()=>min(4,1+Math.ceil((d.tree.findLastIndex(Boolean)+1)/3));
  const catalog=()=>tab===0?parts().length:
    tab===1?2*skillRows()+1:
    tab===3&&!C.has('shop')?2:tab===6||tab===4?routes().length:tab===5?perPage:
    tab===7?1+2*C.has('camera'):10;
  const lines=n=>n<=3?n:Math.ceil(n/2);
  const percent=n=>Math.round(n*1000)/10+'%';
  let seenFocus,attention=0,skillPulse=null,investment=0,recordReceipt=null;
  function changeSkill(i){
    const capped=i===2&&T.reserveFull();
    if(!T.train(i))return;
    const benefit=capped?(d.tree[2]===1?'Scout unlocked':'Completion only'):i===0?'Cruise '+T.dec(T.rate()/(d.boost>0?T.surge():1))+' CR/s':i===1?'Photo '+T.focusMs()+' ms':i===2?'Away '+percent(T.awayRate())+' '+T.cap()+'h':T.skills[i]+' L'+d.tree[i];
    skillPulse={i,at:performance.now(),benefit};
    $('receipt').textContent+='. Skill star spent. '+benefit
  }
  function reset(){more=false;rallyReturn=false;deliveryReview=null;collected=false;skillPulse=null;tab=part=skill=road=page=card=0;band=null;songs=true;owned=false;confirm=lastKey=''}
  const choosing=()=>confirm==='pick';
  const compact=()=>tab===0?parts().length>2:tab===1&&skillRows()>1;
  function layout(){
    const count=catalog(),first=tab===0&&count===1;
    const navOpen=!deliveryReview&&tabs().length>2;
    const settings=114+52*(Math.ceil(count/2)+Number(C.has('ascend')))+(navOpen?40:0);
    const quest=tab===2&&League.title()==='quests'&&d.cup<8;
    const simple=quest&&C.quest().id==='plus'&&!League.received();
    const side=hw>=555&&hh>=310&&hw>hh*1.3&&(simple||compact()&&!choosing());
    const flat=!side&&!first&&(tab!==7||settings>=hh-10)&&(hh<386||hh<=410&&hw>=650&&hh*k<354),portrait=hw<hh*1.03||hw<555;
    const W=side?min(412,max(332,hw*.44)):first||tab===7&&!flat?min(hw-12,382):flat?min(hw-12,tab===7?656:800):min(hw-12,portrait?482:max(334,min(499,hw*.465)));
    const naturalH=first?min(hh-12,190+(navOpen?42:0)):flat?hh-10:min(hh-12,tab===7?settings:298+45*Math.ceil(count/2),portrait?min(588,max(420,hh*.556)):min(620,hh-(hh<475?12:30)));
    // Grow Skills with the tree. Keep the bottom career dock anchored as
    // the shorter objective replaces a full Tasks or Milestones page.
    const slim=!flat&&!first&&!deliveryReview&&(quest||tab===1||tab===0&&count>1);
    const H=slim?min(hh-12,compact()&&!choosing()?tab?270:318:simple?328:quest?402:tab===1?226+skillRows()*52:376):deliveryReview?min(hh-10,344):tab===2&&!flat?min(hh-12,max(naturalH,500)):tab===4&&!flat?min(hh-12,max(naturalH,400+min(5,Math.ceil(count/2))*37)):portrait&&!flat&&(tab===1||tab===6&&count>5)?min(hh-12,max(naturalH,496)):naturalH;
    const x=flat||portrait?(hw-W)/2:hw-W-min(32,hw*.022);
    const y=flat?5:portrait?hh-H-6:quest?(hh+min(hh-12,max(naturalH,500)))/2-H:(hh-H)/2;
    const pad=W<355||tab!==2&&H<424?9:14,touch=side?Math.ceil(44/min(1,k)):44,head=H<425?touch:57,nav=!navOpen?0:side?touch:H<425?(portrait&&hh>=480?46:hh>=320?44:37):48;
    const top=y+head+nav+8,w=W-2*pad,h=y+H-pad-top;
    const detail=flat?0:simple?44:tab===7?C.has('ascend')?93:48:min(158,max(tab>=4&&tab<=6?66+Math.ceil(44/min(1,k)):tab===1&&portrait&&H>=480?106:93,h*.31));
    const mainW=flat?floor(w*.574):w;
    const mainH=flat?h:h-detail-9;
    // On stacked Career pages keep the action beside the objective and dock
    // local navigation below both. Wide layouts use the left column.
    const dock=tab===2&&!flat&&!League.reviewing()?44+(mainH<254?4:6):0;
    const infoX=flat?x+pad+mainW+13:x+pad,infoY=flat?top:top+mainH+9-dock;
    const infoW=flat?w-mainW-13:w,infoH=flat?h:detail;
    return {dock,first,flat,portrait,W,H,x,y,X:x+pad,top,pad,w,h,mw:mainW,mh:mainH,head,nav,ix:infoX,iy:infoY,iw:infoW,ih:infoH}
  }
  function open(i=0,review=false,print=-1,report=null,careerPage=6,course=false){
    rallyReturn=course;
    // Full erase has its own confirmation even before Journey is available.
    if(!review&&!C.tab(i))return;
    deliveryReview=report?{gains:report.gains,at:performance.now()}:null;
    League.open(review?9:careerPage);
    if(i===0&&!C.part(part))part=0;
    if(i===4)road=C.scene(drive.scene)?drive.scene:0;
    if(i===5){songs=owned=true;band=null}
    if(i===6){
      page=print<0?d.station:floor(print/10);
      card=print>=0?print%10:C.scene(T.visible())?T.visible():0
    }
    reveal=0;more=false;collected=false;skillPulse=null;tab=i;confirm='';switchMenu('book')
  }
  function cycle(dir){
    const available=tabs();
    open(available[mod(available.indexOf(tab)+dir,available.length)])
  }
  function go(){switchMenu('home')}
  // Scrub a local preview while dragging. Only the release changes audio.
  // All pointer coordinates use the safe-area and scale of the HUD.
  let drag=null;
  function slider(id,title,x,y,w,h,read,commit,step){
    button(title,x,y,w,h,()=>{},id);
    const b=buttons.at(-1),enabled=id!=='seek'||Radio.duration>0&&!Radio.loading&&!Radio.unavailable;
    b.setAttribute('role','slider');
    b.setAttribute('aria-valuemin',id==='volume'?5:0);
    b.setAttribute('aria-valuemax',100);
    b.setAttribute('aria-valuenow',Math.round(read()*100));
    b.setAttribute('aria-disabled',!enabled);
    b.style.touchAction='none';
    function change(next){
      if(!enabled||!buttons.includes(b))return;
      commit(clamp(next));T.save();dirty=true
    }
    function preview(e){
      if(drag?.b!==b||drag.pointer!==e.pointerId)return;
      drag.fraction=max(id==='volume'?.05:0,clamp(((e.clientX-hudBounds.left)/k-x)/w));
      dirty=true
    }
    b.addEventListener('pointerdown',e=>{
      if(!enabled||e.button!==0||e.isPrimary===false||drag||!buttons.includes(b))return;
      drag={b,pointer:e.pointerId};
      b.setPointerCapture?.(e.pointerId);preview(e)
    });
    b.addEventListener('pointermove',preview);
    b.addEventListener('pointerup',e=>{
      if(drag?.b!==b||drag.pointer!==e.pointerId)return;
      preview(e);const value=drag.fraction;drag=null;change(value)
    });
    for(const event of ['pointercancel','lostpointercapture'])
      b.addEventListener(event,()=>{if(drag?.b===b)drag=null});
    b.addEventListener('keydown',e=>{
      const key=e.key;
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(key))return;
      e.stopPropagation();e.preventDefault();
      change(key==='Home'?0:key==='End'?1:read()+(key==='ArrowLeft'?-step:step))
    });
    // Keyboard activation and a controller's A click have no screen position.
    b.addEventListener('click',e=>{if(!e.detail)change(read()>=.999?0:read()+step)})
  }
  const appAction=()=>typeof RallyApp==='undefined'?'':RallyApp?.action()||'';
  function signature(){
    return [tab,tabs().join(),catalog(),C.has('pit'),C.has('builds'),C.has('shop'),C.has('ascend'),C.has('rally'),
      (tab===5||tab===6)&&stations().length,tab===2&&League.signature(),tab===2&&!!League.received(),tab===6&&d.cards.slice(page*10,page*10+10).join(''),tab===6&&!!d.prints[page*10+card],tab===7&&appAction(),d.run,tab===3||tab===2?d.crate:!!d.crate,d.tree[8],d.paint,d.level.join(),d.station,drive.auto,drive.cam,drive.director,drive.scene,Radio.playing,tab===5&&library().key,tab===5&&confirm&&d.wallet>=T.songPrice(confirm),tab===5&&Radio.index,tab===5&&Radio.loading,tab===5&&Radio.unavailable,T.next()?.at,T.stages.ready(),T.canPrestige(),T.eligible(),
      d.tree.join(),T.availablePoints(),drive.pause,d.autos.join(),Service.state.kits,Service.pending(),...[0,1,2].map(T.claimable)].join('/')
  }
  let pitButton,pitStatus,autoButton,autoStatus,lit=-1,until=0;
  function compose(draw){
    const L=layout(),{flat,portrait,W,H,x,y,X,top,pad,w,h,mw,mh,head,nav,ix,iy,iw,ih}=L;
    const color=colors[tab],gap=mh<254?4:6,little=mw<368;
    const available=tabs(),count=catalog();
    const tools=nav?available.filter(i=>i>=5):[],primary=available.length-tools.length;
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
      if(!draw)button(label,...R,()=>{if(!id.startsWith('confirm'))confirm='';skillPulse=null;fn();if(menu==='book')updateMenu()},id);
      return hot===id
    }
    function tile(R,id,label,fn,selected=false,accent=color,fill=low){
      const on=hit(id,label,R,fn),[x,y,w,h]=R;
      const ink=selected?accent:on?white:fill;
      box(x+4,y,w-8,h,ink);box(x,y+4,w,h-8,ink);
      if(selected||on)box(x+2,y+2,w-4,h-4,selected?'#313856':low);
      if(selected)box(x+w*.3,y,w*.4,4,accent)
    }
    function press(id,label,fn,R,c=color,active=false,title=label){
      const [x,y,w,h]=R,on=hit(id,title,R,fn)&&(active||id!=='buy'&&id!=='collect');
      if(active){
        const face=on?white:c;
        box(x+3,y,w-6,h,face);box(x,y+3,w,h-6,face);
        box(x+3,y,w-6,2,'#ffffff60');box(x+3,y+h-3,w-6,3,'#21152f42')
      }else box(x,y,w,h,on?white:'#3b324e');
      text(label,x+w/2,y+h/2-6.7,min(15,h*.37),on||active?dark:c,w-12,.5)
    }
    // Keep comparisons to a single row. Explain only the selected item below.
    function entry(R,id,name,symbol,fn,selected,c,art){
      const [x,y,w,h]=R,cy=y+h/2;
      tile(R,id,name,fn,selected,c);
      const n=min(w<160?18:24,h*.63),left=n+15;
      if(draw&&art)art(x+8,cy,n);
      else pic(symbol,x+8,cy-n/2,n,c);
      text(name,x+left,cy-7,w<170?12.5:14,white,w-left-6)
    }
    const carAction=Math.ceil(44/min(1,k));
    const bh=tab===2&&ih>=44?44:tab<2||tab>=3&&tab<=6?carAction:min(43,max(36,ih*.31)),by=iy+ih-bh;
    const skillArt=i=>['bolt','camera','sleep','timer','FM','crew','power','tune','garage','play','star','map'][i];
    function picker(name,level,offset=0,width=mw){
      const label=tab?'Skills':'Parts',size=min(54,mh-offset-40),cy=top+offset+(mh-offset)/2+(size>30?size/2:0);
      tile([X,top+offset,width,mh-offset],'picker','Choose '+label.toLowerCase(),()=>{confirm='pick'},false,color);
      if(size>30)pic(tab?skillArt(skill):part===0?'engine':part===2?'camera':T.actions[part],X+(width-size)/2,cy-size-12,size,color);
      text(name+' L'+level,X+9,cy-7,14,white,width*.64-13);
      text(label+' >',X+width-10,cy-6,12,color,width*.32-6,1);
      if(!draw)describeLast(name+' level '+level)
    }
    function desc(name,sub,extra='',c=color,bottom=by,ink=white){
      const extent=bottom-iy-4,p=extent<70?1:6;
      // Lowercase g, p and y extend two pixels below the seven-row font.
      text(name,ix,iy+p,extent>76?17:extra&&extent<61?13:15,c,iw-([4,5].includes(tab)?60:0));
      text(sub,ix,iy+p+(extra?extent*.35:extent*.49),extent>76?14:12.5,ink,iw);
      if(extra)text(extra,ix,iy+p+extent*.68,extent>76?13:11.8,mute,iw)
    }
    function landscape(i,x,cy,size){
      if(draw)panorama(i,x,cy-size/2,size,size)
    }
    const progress=(seconds=d.visits[road])=>T.grade(seconds)===3?'mastered':'Star in '+timeText(Math.ceil(C.remaining(seconds)));
    function mastery(name,seconds,c,tip=''){
      const g=T.grade(seconds);
      desc(name,progress(seconds)+(g?'  +'+T.dec(g*2.5)+'% journal':''),tip,c);
      for(let i=0;i<3;i++)pic('star',ix+iw-54+i*18,iy+4,15,i<g?gold:'#9686a9')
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
      box(x+5,y,W-10,H,'#101429fa');box(x,y+5,W,H-10,'#101429f7');
      box(x+14,y,W-28,2,color);
      const title=deliveryReview?'Crew':tab===2?League.title():tab===4?road!==drive.scene?'Preview':drive.auto?'Auto tour':'Driving':tab===5?songs?owned?'Player':'Records':'Stations':tab===7?'settings':titles[tab];
      const cashW=min(236,tools.length?W-52-pad-(tools.length>1?74:44):W*.63-40);
      if(!tools.length)text(title,X,y+head*.5-8,W<354?15:19,color,W-pad-62-cashW);
      money(tools.length?X+cashW:x+W-53,y+head*.5-((tab===1||tab===0&&!Service.state.kits||title==='quests')&&tools.length?8:16),cashW,true,tools.length?title:'');
      if(!deliveryReview){if(flat)box(ix-7,top,1,h,edge);else if(!L.first)box(X,iy-5,w,1,edge)}
    }
    const hovering=hit('close','Back to drive',[x+W-47,y,44,head],go);
    pic('close',x+W-35,y+head/2-10,21,hovering?pink:white);
    // Preview a purchase only from surplus bolts. Manual spending stays unrestricted.
    const workshop=()=>d.cup>=2&&T.fuelFactor()===1&&C.has('shop')&&!T.shopFull(0)&&d.bolts>=T.shopCost(0)+(d.cup<8?T.targets()[3][2]:0);
    const gainText=()=> '+'+percent(.22/(1+.22*d.shop[0]))+' drive CR';
    const quote=()=>T.shopCost(0)+' bolts  •  '+gainText();
    function review(){open(3);confirm='shop'}
    const eta=()=>Math.max(0,Math.ceil(T.journeyTime(0)-d.scout));
    const arrivals=()=>[d.run>=0&&T.runs[d.run]+' '+timeText(Math.ceil(d.left)),d.season>=2&&'Auto '+timeText(eta())].filter(Boolean).join('  •  ');
    function cargo(left,top,width,height){
      const lines=[],b=d.autoBolts,c=d.autoPay;
      if(d.crate>b)lines.push([T.runs[d.sent-1]||'Crew',d.haul-c,d.crate-b]);
      if(b)lines.push(['Auto',c,b]);
      return lines.map(([name,cr,bolts],i)=>{
        const y=top+height*(i+.5)/lines.length-7;
        const pay=T.fmt(cr)+' CR',parts=T.fmt(bolts)+' bolts';
        text(name,left+6,y,13,white,width*.26);
        text(pay,left+width*.61,y,15,gold,width*.33,1);
        text(parts,left+width-6,y,15,cyan,width*.34,1);
        return name+' '+pay+' '+parts
      }).join('. ')
    }
    if(deliveryReview){
      const r=deliveryReview,paid=r.paid,now=performance.now();
      const cr=T.fmt(paid?paid.cr:d.haul)+' CR',bolts=T.fmt(paid?paid.bolts:d.crate)+' bolts';
      const barH=max(50,carAction),bottom=y+H-pad-barH;
      const mid=X+w/2,area=bottom-top-6;
      const failed=!!r.error;
      const prompt=r.error||'Crew cargo ready';
      const lift=reduce?0:sin(Math.PI*clamp((now-r.at)/650))*5;
      box(X,top,w,area,'#1c203a');
      if(draw){
        routeCard(T.visible(),X,top,w,area*.34);
        box(X,top,w,area*.34,'#0d1122c7')
      }
      const auto=paid?paid.bank:T.notice.bank,spent=auto?.line;
      const held=r.gains||T.credits()+' CR  '+T.fmt(d.bolts)+' bolts';
      text(paid?'Collected':r.gains?'Already banked':'Your balance',mid,top+area*.055,13,cyan,w-18,.5);
      text(paid?'+'+cr+'  +'+bolts:held,mid,top+area*.19,14,paid?green:white,w-16,.5);
      const row=top+area*.34;
      if(paid){
        const next=T.career.hud(),stage=next.id==='stage'&&next.ready?T.stages.pending():-1;
        const offer=!next.ready&&workshop();
        const action=offer?'Workshop':stage>=0?T.stages.names[stage]:next.quest?.[0]||next.label;
        const prize=offer?quote():stage>=0?'Collect '+T.fmt(T.stages.reward(stage))+' CR + '+T.stages.bolts[stage]+' bolts + 1 kit':next.quest?.[1]||'View quests';
        const pop=spent&&!reduce?4*sin(Math.PI*clamp((now-auto.pulse)/480)):0;
        const scope=spent?(auto.returned?'Auto since return':'Auto since collection')+auto.debit:arrivals();
        text(scope,mid,row+area*.065-pop,14,gold,w-14,.5);
        const target=[X+5,row+area*.24,w-10,area*.42-4];
        tile(target,'goal',offer?'Review workshop':'Continue to quest',()=>{
          if(T.notice.reward===paid)T.notice.until=0;
          if(offer)review();else open(2)
        },offer,cyan,'#252f47');
        text((offer?'Review ':'Quest  •  ')+action+' >',mid,target[1]+target[3]*.21,14,cyan,w-26,.5);
        text(prize,mid,target[1]+target[3]*.61,13,white,w-24,.5);
        if(!draw)describeLast(action+'. '+prize);
        hit('banked','Crew cargo added to balance',[X,bottom,w,barH],()=>{});
        text(auto.fit||'Added to balance',mid,bottom+barH/2-7,13,white,w-16,.5);
        if(!draw){
          buttons.at(-1).setAttribute('aria-disabled','true');
          describeLast(cr+' + '+bolts+'. '+scope+' '+(auto.fit||''))
        }
        if(lift)box(X,y+head-3,w*lift/5,3,green)
      }else{
        text(r.error||spent||prompt,mid,row+area*.07,14,failed?pink:spent?gold:green,w-16,.5);
        const detail=cargo(X,row+area*.20-lift,w,area*.32);
        text(arrivals(),mid,row+area*.53,13,white,w-16,.5);
        press('collect','Collect '+cr+' + '+bolts,()=>{
          if(T.collect()){r.paid=T.notice.reward;r.at=performance.now()}
          else r.error=T.notice.text||'Cargo kept'
        },[X,bottom,w,barH],green,true,'Collect trip');
        if(!draw)describeLast((r.gains?'Already banked ':'Your balance ')+held+'. '+prompt+'. '+cr+' and '+bolts+'. '+(spent||'')+' '+detail+'. '+arrivals())
      }
      return
    }
    const free=T.availablePoints(),due=T.career.rewards().total;
    const focus=due?(due===1&&d.crate?3:2):free?1:-1;
    const cue=focus+':'+(due||free);
    if(cue!==seenFocus){seenFocus=cue;attention=performance.now()+3800}
    if(tab===focus)attention=0;
    const grouped=tools.length>1;
    if(grouped){
      const tx=x+W-121;
      const lit=hit('more',more?'Back to main tabs':'More',[tx,y,74,head],()=>{more=!more;reveal=performance.now()});
      if(!draw){
        const b=buttons.at(-1);
        b.setAttribute('aria-expanded',String(more));
        b.setAttribute('aria-description',(more?available.slice(0,primary):tools).map(i=>shortTabs[i]).join(', '))
      }
      if(more||lit)box(tx,y+4,74,head-8,low);
      text(more?'< Back':'More >',tx+37,y+head/2-7,13,lit?white:more||tab>=5?color:light,67,.5)
    }
    const row=grouped?(more?tools:available.slice(0,primary)):available;
    if(nav)for(const [index,i] of row.entries()){
      const utility=!grouped&&i>=5,tw=utility?44:w/(grouped?row.length:primary),th=utility?head:nav;
      const tx=utility?x+W-91:X+tw*index,ty=utility?y:y+head;
      const earned=i===1&&tab===2&&focus===1&&League.skillReward();
      const on=hit('tab'+i,titles[i],[tx,ty,tw,th],()=>{
        if(earned&&d.tree[0]<T.caps[0])skill=0;
        open(i)
      });
      if(earned){
        box(tx,ty,tw-2,th,'#543871');
        box(tx,ty+th-3,tw-2,3,lavender)
      }
      if(on||i===tab)box(tx,ty,tw-2,th,i===tab?'#372f4e':'#483956');
      if(i===tab)box(tx,ty+th-3,tw-2,3,color);
      if(!draw&&i===tab)buttons.at(-1).setAttribute('aria-current','page');
      if(utility){
        pic(names[i],tx+13,ty+th/2-9,18,i===tab?color:on?white:mute);
        continue
      }
      const side=min(20,th-25),center=tx+tw/2-1+(grouped&&!reduce&&reveal?(more?1:-1)*7*(1-smooth((performance.now()-reveal)/160)):0);
      const ink=i===tab?color:on?white:'#c7c0d8';
      const count=i===1?free:0,raise=(tab!==2||earned)&&i===focus&&!reduce&&performance.now()<attention?3*sin(5*performance.now()/1000):0;
      pic(names[i],center-side/2-(i===1?8:0),ty+max(4,(th-37)/2)+raise,side,i===1?lavender:raise?gold:ink);
      if(count||i===1){
        text(T.fmt(count),center+4,ty+8,12,i===1?lavender:cyan,tw/2-6);
        if(!draw)describeLast(count+' skill points'+(earned?'. Preview upgrades without spending':''))
      }
      if(tab===2&&i===3){
        if(d.crate)pic('nut',center+10,ty+5,12,green);
        if(!draw)describeLast(d.crate?T.fmt(d.crate)+' bolts ready to collect':d.run>=0?'Trip underway':'Send a trip for bolts and CR')
      }
      text(shortTabs[i],center,ty+th-16,12,ink,tw-6,.5)
    }
    const now=performance.now(),tint=i=>T.tints[T.tierFor(i)];
    const pulse=i=>reduce||T.fitted.i!==i?0:sin(Math.PI*clamp((now-T.fitted.at)/460));
    function ladder(x,y,width,i){
      const l=d.level[i],a=T.tierFor(i),step=width/6;
      for(let r=0;r<6;r++){
        const start=x+r*step,w=step-3,done=l&&r<=a;
        box(start,y,w,8,done?T.tints[r]:edge);
        if(!done&&l&&r===a+1){
          const at=T.grades(i)[a],q=(l-at)/(T.nextFit(i)-at);
          box(start,y,max(2,w*q),8,T.tints[r])
        }
        if(done&&r===a){
          box(start,y-4,w,2,T.tints[r]);
          const p=reduce||T.fitted.i!==i?1:clamp((now-T.fitted.at)/580);
          if(p<1)box(start+(w-3)*p,y-1,3,10,white)
        }
      }
    }
    const boost=d.boost>0?T.surge():1,income=i=>T.gain(i)/boost;
    // Compare the next engine with keeping the CR at today's cruise rate.
    const clubEngine=()=>{
      if(d.cup!==1||!C.guided()||!d.trips||!T.can(0))return;
      const targets=T.targets(),left=targets[4][2]-d.wallet;
      if(left<=0||d.bolts<targets[3][2]||T.gallery()<targets[1][2])return;
      const wait=left/(T.rate()/boost);
      return wait<=60||wait*income(0)<=T.cost(0)?'save':'upgrade'
    };
    const saveClub='Save CR for Club';
    if(L.first){
      const price=T.cost(0),ready=T.can(0),cy=(top+by)/2-2;
      // Four animated pistons are the only artwork in this first card.
      const phase=reduce?0:now*.006,c=tint(0),level=d.level[0];
      box(X+7,cy-19,74,38,'#292638');
      for(let i=0;i<4;i++){
        const px=X+10+i*18,dy=Math.round(7*cos(phase)*(i===1||i===2?1:-1));
        box(px,cy-16,14,32,dark);box(px+5,cy+dy,4,16-dy,mute);
        box(px,cy+dy-5,14,9,c);box(px,cy+dy-5,14,3,light);
        if(dy<=-4)box(px,cy-16,14,3,gold)
      }
      const first=level&&!d.jobs[0]&&!d.cup&&C.guided();
      const full=level>=T.limit[0],next=level+1,bump=T.speedStep(0);
      // Quote the normal gain so a temporary boost cannot inflate the offer.
      const extra=full?'':T.dec(income(0));
      const speed=T.cruiseSpeed()+' km/h',titleY=cy-(level&&!full?29:19);
      text(level?'engine  L'+level:'engine',X+93,titleY,15,c,w-192);
      if(level)ladder(X+w-92,titleY+5,94,0);
      if(level&&!full){
        text('L'+next+'  +'+extra+' CR/s',X+93,cy-6,14,green,w-95);
        text(speed+(bump?'  +'+bump.gain+' at L'+bump.level:''),X+93,cy+15,12,white,w-95)
      }else text(full?speed:'+'+extra+' CR/s  +'+bump.gain+' km/h',X+93,cy+5,13,white,w-95);
      const cut=first?floor(w*.46):0,job=T.claimable(0);
      if(first){
        const R=[X,by,cut-5,bh];
        if(job)press('firstJob','task ready >',()=>open(2),R,gold,true,'View first task');
        else{
          text('First task',X,by+3,14,cyan,cut-10);
          text(Math.ceil((1-d.progress[0])*1000)+' m to bolt',X,by+22,12,white,cut-10);
          bar(X,by+bh-3,cut-10,d.progress[0],cyan)
        }
      }
      press('buy',full?'MAX':!ready&&!level?Math.ceil(price-d.wallet)+' CR to go':(first?'L'+next+'  ':level?'upgrade ':'fit engine ')+T.fmt(price)+' CR',()=>T.buy(0),
        [X+cut,by,w-cut,bh],ready?(level?T.tints[T.tierFor(0,level+1)]:gold):mute,ready,'Buy engine');
      if(!draw){
        const info=full?'Fully fitted':price+' credits. Engine level '+next+' adds '+extra+' credits per second. '+
          T.cruiseSpeed()+' kilometres per hour now.'+(bump?' Level '+bump.level+' adds '+bump.gain+' kilometre'+(bump.gain===1?'':'s')+' per hour.':'');
        describeLast(info+(first&&!job?' First task: '+Math.ceil((1-d.progress[0])*1000)+' m to a bolt.':''))
      }
      if(!level&&ready&&draw){
        const offset=reduce?0:Math.round(3*sin(now*.007));
        text('>',X+9+offset,by+bh*.5-7,14,dark,14);
        text('<',X+w-21-offset,by+bh*.5-7,14,dark,14)
      }
      if(!ready&&!full)bar(X+cut,by+bh-3,w-cut,d.wallet/price)
    }else if(tab===0){
      const j=part,l=d.level[j],maxed=l>=T.limit[j],price=T.cost(j);
      const pit=C.has('pit'),pick=pit?Service.recommend(j):-1;
      const paint=j===9&&l,swatch=(d.paint+1)%(min(l,4)+1);
      const colorButton=R=>press('paint',T.paints[swatch],()=>T.paint(swatch),R,swatches[swatch],true,'Change paint');
      const rail=pit&&!paint&&!rallyReturn&&count>2&&!Service.pending()&&mw>=carAction*6+gap*5?carAction+gap:0;
      const startY=!rail&&(pit||paint)?carAction+gap:0;
      if(paint)colorButton([X+mw-80,top,80,carAction]);
      if(rallyReturn){
        press('rally','Back to '+rallyReturn,()=>RallyUI.open(),[X,top,paint?mw-84:mw,startY-gap],cyan,true,'Back to '+rallyReturn)
      }else if(pit){
        const pw=paint?mw-84:mw;
        const openJobs=Service.pending(),lowFuel=T.fuelFactor()<1,wear=Math.round(100*(1-Service.output()*T.fuelFactor()));
        const strip=startY-gap,hue=openJobs||lowFuel?gold:green,carW=min(pw*.22,64,strip*1.95);
        const alert=lowFuel?'Refuel':openJobs?openJobs+' due':'';
        tile(rail?[X+mw-carAction,top,carAction,mh]:[X,top,pw,strip],'inspect','Pit stop',()=>T.fuelFactor()<1?Pit.open():Pit.open(pick>=0?pick:Service.state.selected),false,hue,'#232335');
        if(!rail&&draw)statusCar(X+6,top+(strip-carW*17/38)/2,carW);
        const loss=wear?'-'+wear+'% CR':'';
        if(!draw){pitButton=buttons.at(-1);pitStatus=''}
        const status=Math.round(Service.condition()*100)+'% condition. '+alert+' '+loss;
        if(status!==pitStatus)pitButton.setAttribute('aria-description',pitStatus=status);
        if(rail){
          const center=X+mw-carAction/2;
          if(draw)statusCar(center-17,top+mh/2-18,34);
          text(lowFuel?'Refuel':'Pit',center,top+mh/2+3,12,lowFuel?gold:light,carAction-4,.5)
        }else{
          text(wear?'Pit':'Pit stop',X+carW+12,top+strip*.5-6,13,hue,pw*.29);
          if(wear)bar(X+pw*.48,top+strip*.5,pw*.22,1-wear/100,wear>10?gold:green);
          text(alert||'>',X+pw-9,top+strip*.5-6,13,hue,pw*.19,1)
        }
      }
      const slots=d.tree[8],used=d.autos.length,on=d.autos.includes(j),full=used===slots&&!on;
      const badges=['Motor','Nav','Cam','Lamps','Tyres','FM','Wing','Rack','Ride','Paint'];
      const pair=count===2&&C.part(0)&&C.part(1)&&mh-startY>=90&&mw-gap>=192;
      const calling=C.has('boost');
      const inventory=parts(),lines=count<=5?1:2,cols=Math.ceil(count/lines);
      if(compact()&&!choosing())picker(T.upgrades[j],l,startY,mw-rail);
      else for(let index=0;index<count;index++){
        const i=inventory[index],R=rows(index,lines,cols,startY,mh-startY,mw-rail),[u,v,a,b]=R;
        const auto=d.autos.includes(i),lev=d.level[i],done=lev===T.limit[i],selected=i===j;
        const c=selected?green:lev?light:mute;
        const compare=pair&&!done;
        const quote=compare?T.dec(income(i)):'';
        const named=b>=66&&a>=43;
        const side=min(32,a*.51,b*(named?.29:.44))*(1+pulse(i)*.19),cx=u+a/2,cy=v+b*(named?.26:.36);
        tile(R,'part'+i,T.upgrades[i],()=>{part=i;asleep=false},selected,c);
        if(!draw){
          const b=buttons.at(-1);
          b.setAttribute('aria-pressed',String(selected));
          b.setAttribute('aria-description',(auto?'Auto on. ':'')+'Level '+lev+' of '+T.limit[i]+(done?'. Fully fitted':'. Next upgrade '+T.cost(i)+' credits'+(compare?'. +'+quote+' credits per second'+(i?'. Bend calls'+(calling?'':' at 2.6 km')+'. Tap the prompt for credits and charge':''):'')))
        }
        if(compare){
          const step=T.speedStep(i);
          const perk=i?(calling?'Bend calls':'Bend calls 2.6 km'):step?'Speed at L'+step.level:'Income';
          text((auto?'Auto ':'')+T.upgrades[i]+' L'+lev,cx,v+b*.16-6,13,white,a-8,.5);
          text(perk,cx,v+b*.4-6,12,light,a-8,.5);
          text(T.fmt(T.cost(i))+' CR',cx,v+b*.62-6,12,T.can(i)?green:gold,a-8,.5);
          text('+'+quote+' CR/s',cx,v+b*.83-6,12,cyan,a-8,.5);
          continue
        }
        pic(i===0?'engine':i===2?'camera':T.actions[i],cx-side/2,cy-side/2,side,c);
        if(named)text(badges[i],cx,v+b*.54-6,12,selected?white:light,a-5,.5);
        const tag=lit===i&&now<until?white:auto?gold:selected?green:low;
        box(cx- min(19,a*.43),v+b-17,min(38,a*.86),14,tag);
        if(auto)pic('power',cx-16,v+b-16,11,dark);
        text('L'+lev,cx+(auto?6:0),v+b-15,11,tag===low?white:dark,auto?21:a-6,.5);
      }
      const toggle=()=>{
        if(T.mechanic(j)&&!reduce){lit=j;until=performance.now()+350}
      };
      if(confirm==='auto'){
        const rule='Every 3s buy one affordable part with CR',fee='Keeps the fee once a Cup is ready';
        desc('Auto • '+T.upgrades[j],rule,fee,gold);
        action('target','Enable Auto',toggle,true,['cancel','Cancel',()=>{}],'Enable Auto for '+T.upgrades[j]);
        if(!draw)describeLast(rule+'. '+fee);
        return
      }
      const next=T.nextFit(j),shade=maxed?gold:tint(j),goal=maxed?green:T.tints[T.tierFor(j,next)];
      const step=maxed?l:1,gain=income(j);
      const hours=min(24,T.cap()+(maxed?0:1)),away=Math.round(min(1,T.awayRate()+(maxed?0:.03))*100);
      const bonus=C.has('rally')&&(j===1&&!l?'calls':'');
      const effect=gain?'+'+T.dec(gain)+(bonus?' CR/s + '+bonus:' CR/s'):[
        '','','auto shot  '+(28-4*(maxed?l:l+1))+'s','+'+13*step+'% photo CR','','',
        '+'+T.dec(.12*step)+'x boost',away+'% away '+hours+'h','+'+14*step+'% pay  -'+2*step+'% impact'][j];
      const auto=slots&&!maxed;
      const kit=Service.cost(j),owned=Service.state.kits;
      const active=Service.can(j),show=pit&&owned>0&&!maxed;
      const auxY=flat?by-bh-5:by,altW=auto?iw*(show?flat?.45:.32:.38):0;
      const kitW=show?(flat?iw-altW:iw*.31):0;
      const space=(auto||show?auxY:by)-iy,shelf=iy+space*.2,scale=min(124,iw*.34);
      text((compact()&&!choosing()?maxed?'MAX':'Next':T.upgrades[j])+(maxed?'':'  > L'+(l+1)),ix,shelf-6,space>58?16:13,shade,iw-scale-9);
      if(!slots&&C.tab(1)&&!maxed)text('Auto needs Mechanic',ix+iw,shelf-6,11,mute,scale,1);
      const line=iy+space*.66-6;
      const calls=pair&&j===1&&!maxed;
      const benefit=(pair||maxed)&&j===0?T.cruiseSpeed()+' km/h':effect;
      const failed=(flat||portrait&&y<270)&&T.notice.failed&&now<T.notice.until;
      if(failed)text(T.notice.text,ix,line,13,pink,iw);
      else text(calls?'Tap bend calls':benefit,ix,line,space>58?14:12,gain&&!maxed?green:white,iw*.47);
      // Keep the new wheels and trim visible on small phones. Put the
      // confirmation in the detail row instead of across the 3D preview.
      const fresh=(j===4||flat||portrait&&y<270)&&T.fitted.i===j&&now-T.fitted.at<1300;
      const evolved=fresh&&l>1&&T.grades(j).includes(l);
      const stepUp=T.speedStep(j);
      const saving=j===0&&pit&&!maxed&&(l+1)%5===0;
      const club=j===0&&clubEngine();
      const tyre=j===4&&C.has('rally');
      const preview=tyre?(l>=6?'Grip max':'Grip '+l+' > '+(l+1)+'/6'):saving?T.consumption(l+1)+' L/100km':stepUp?(stepUp.level===l+1?'':'At L'+stepUp.level+' ')+'+'+stepUp.gain+' km/h':'';
      const payback=T.payback(j);
      const advice=club==='save'?saveClub:club&&!saving&&stepUp?.level!==l+1?'pays in '+payback:'';
      const due=on?T.autoNext():undefined,seconds=Math.ceil(3-d.service)+'s';
      const check=drive.pause?'Auto paused':due!==undefined?badges[due]+' in '+seconds:T.eligible()?'Cup held':'Need CR';
      const hint=tyre&&fresh&&l<=6?'Grip '+l+'/6':auto&&on?check:auto&&full?'Free a slot':calls?'CR + charge':maxed&&j===0&&pit?T.consumption()+' L/100km':fresh&&T.fitted.speed?'+'+T.fitted.speed+' km/h':evolved?(maxed?'mastered':T.parts[j]+' up'):fresh?'fitted L'+l:advice||preview|| (payback?'pays in '+payback:next?T.parts[j]+' L'+next:'fully fitted');
      if(!failed&&!auto&&!calls&&!club&&!preview&&(next||fresh))pic(evolved?'star':fresh?'check':'next',ix+iw*.49,line,11,fresh?shade:goal);
      if(!failed)text(hint,ix+iw,line,space>58?13:12,on?due===undefined?light:gold:fresh?shade:goal,iw*.46,1);
      if(auto){
        press('target',full?'Slots +':(on?'Auto ':'+ Auto ')+used+'/'+slots,()=>{if(full){skill=8;open(1)}else if(d.autoKnown)toggle();else confirm='auto'},[ix,auxY,altW-4,bh],cyan,false,full?'View Mechanic slots':'Toggle automatic purchases for '+T.upgrades[j]);
        if(on)box(ix+6,auxY+bh-5,altW-16,2,cyan);
        if(!draw){
          autoButton=buttons.at(-1);autoStatus='';
          if(!full)autoButton.setAttribute('aria-pressed',on)
        }
        const status=used+' of '+slots+' Auto slots. '+(full?'Turn off another part or train Mechanic.':
          'One affordable part per 3s using CR. '+(on?drive.pause?'Paused':due!==undefined?'Next '+T.upgrades[due]:T.eligible()?'Cup fee protected':'Waiting for CR':''));
        if(status!==autoStatus)autoButton.setAttribute('aria-description',autoStatus=status)
      }
      if(show){
        const x=ix+altW,w=kitW-4,title=active?'Fit '+T.upgrades[j]+' with kits':'Open repair bay';
        const on=hit('repair',title,[x,auxY,w,bh],()=>active?Service.fit(j):Pit.open(pick>=0?pick:Service.state.selected));
        const ink=active||on?dark:gold;
        box(x,auxY,w,bh,on?white:active?gold:'#3b324e');
        if(!draw)describeLast(active?'Spend '+kit+(kit===1?' kit':' kits')+' instead of CR'+(j===4&&l<6?'. Increases Rally grip to '+(l+1)+' of 6':''):owned+' of '+kit+' kits • earn more in Pit');
        text(active?'Use '+kit+(kit===1?' kit':' kits'):'Earn kits',x+w/2,auxY+bh*.5-13,11,ink,w-8,.5);
        text(active?'0 CR':T.fmt(owned)+'/'+kit,x+w/2,auxY+bh*.5+2,11,ink,w-8,.5)
      }
      const start=flat?0:altW+kitW;
      if(maxed){
        // Preserve focus after the last purchase, without another buy action.
        const total=T.limit.length,n=d.level.filter((v,i)=>v===T.limit[i]).length;
        const width=iw-start,x=ix+start;
        if(hit('buy',T.upgrades[j]+' fully fitted',[x,by,width,bh],()=>{}))box(x,by,width,bh,low);
        if(!draw){
          const status=buttons.at(-1);
          status.setAttribute('aria-disabled',true);
          status.setAttribute('aria-description',n+' of '+total+' parts mastered. '+benefit)
        }
        text(n===total?'All parts mastered':n+'/'+total+' mastered',x+width/2,by+bh*.25-5,13,n===total?gold:green,width-6,.5);
        const step=width/total;
        for(let i=0;i<total;i++)box(x+i*step+1,by+bh*.67,step-2,5,i<n?gold:edge)
      }else{
        const ready=T.can(j),accent=gold;
        const verb=l?iw-start<164?'+1 ':'Upgrade ':j===1?'Hire ':'Fit ';
        const label=verb+T.fmt(price)+' CR';
        press('buy',label,()=>T.buy(j),[ix+start,by,iw-start,bh],ready?accent:mute,ready,'Buy '+T.upgrades[j]);
        if(!ready)bar(ix+start,by+bh-5,iw-start,d.wallet/price,accent);
        if(pulse(j))box(ix,iy,iw*pulse(j),3,green);
        if(!draw){
          const message=(l?'Upgrade':'Fit')+' for '+price+' CR';
          describeLast(message+'. '+effect+(gain?' at cruise':'')+(club==='save'?'. '+saveClub:'')+(preview?'. '+preview:'')+(payback?'. Estimated payback '+payback:'')+(next?'. Next model at level '+next:''))
        }
      }
    }else if(tab===1){
      const tree=d.tree,rate=T.awayRate(),hours=T.cap(),blocked=skill===2&&T.reserveBlocked();
      const nextRate=min(1,rate+.07),zone=T.focusMs(),nextFocus=min(T.caps[1],tree[1]+1);
      const focusView='Manual photo '+zone+(nextFocus>tree[1]?' to '+T.focusMs(nextFocus):'')+' ms';
      const preview=tree[2]===T.caps[2]?'Away '+percent(rate)+'  '+hours+'h':
        T.reserveFull()?(!tree[2]?'Capped  unlocks Scout only':blocked?'Capped  train others first':'Capped  completion only'):
        'Away '+percent(rate)+(rate<1-1e-9?' to '+percent(nextRate):'')+'  '+hours+'h'+(hours<24?' to '+(hours+1)+'h':'');
      const descs=['+16% income per level',focusView,preview,'+3 seconds of boost','+7% FM or more by station','10% faster crew trips','5 seconds less to charge','44s swaps • best FM away','Auto slots '+tree[8]+(tree[8]<T.caps[8]?' to '+(tree[8]+1):'')+' in Garage','use boost when charged','auto star photos','repeat trips while away'];
      const hue=i=>T.rankTint(tree[i],T.caps[i]),extra=T.veteran(),points=T.availablePoints();
      const cruise=points&&tree[0]<T.caps[0]?T.rate()/boost:0;
      if(tree[3]<T.caps[3])descs[3]='Boost '+T.duration()+' to '+(T.duration()+3)+'s';
      if(tree[6]<T.caps[6]){
        const seconds=Math.round(100/T.recharge());
        descs[6]='Charge '+seconds+' to '+(seconds-5)+'s'
      }
      if(cruise){
        descs[0]='Cruise '+T.dec(cruise)+' to '+T.dec(cruise*T.torque(tree[0]+1)/T.torque(tree[0]))+' CR/s'
      }
      const depth=skillRows();
      if(skill>=depth*3)skill=0;
      const spentNow=skillPulse?.i===skill&&now-skillPulse.at<1800?'Now  '+skillPulse.benefit:'';
      if(compact()&&!choosing())picker(T.skills[skill],tree[skill]+'/'+T.caps[skill]);
      else for(let i=0;i<depth*3;i++){
        const R=rows(i,depth,3,0,mh);
        const [u,v,a,b]=R,tint=hue(i),locked=T.needed(i);
        tile(R,'skill'+i,T.skills[i],()=>{skill=i},i===skill,lavender,locked?'#211d31':low);
        if(!draw){
          const button=buttons.at(-1);
          button.setAttribute('aria-pressed',i===skill);
          const requirement=locked?' Requires '+T.skills[i-3]+'.':'';
          button.setAttribute('aria-description','Level '+tree[i]+' of '+T.caps[i]+'. '+descs[i]+'.'+requirement)
        }
        const n=T.caps[i],z=min(25,b*.5,a*.3);
        const lift=skillPulse?.i===i&&!reduce?sin(Math.PI*clamp((now-skillPulse.at)/480))*4:0;
        const cy=v+(b-6)/2;
        pic(locked?'lock':skillArt(i),
          u+5,cy-z/2-lift,z,locked?mute:i===skill?lavender:colors[i%3]);
        text(T.skills[i],u+z+9,cy-6,12,locked?mute:white,a-z-14);
        const bw=(a-14)/n;
        for(let j=0;j<n;j++)box(u+7+j*bw,v+b-8,bw-2,4,j<tree[i]?lavender:edge)
      }
      const i=skill;
      const complete=tree.every((n,k)=>n===T.caps[k]);
      const source=T.jobsDone()%3===2&&[0,1,2].some(T.claimable)?'Claim a task':
        d.trips%5===4&&C.has('crew')?'Finish a Crew trip':
        T.gallery()%5===4&&C.has('photo')?'Get a new print':'';
      const progress=!source&&T.rankProgress();
      // Never expand a permanent purchase over Car as the wallet fills.
      const compare=!i&&cruise&&!extra&&d.trips&&d.cup===1&&C.guided();
      const engine=compare&&clubEngine();
      const tip=engine==='save'?saveClub:engine?'Engine '+T.cost(0)+' CR to '+T.dec(cruise+income(0))+' CR/s':extra?'Veteran +'+T.dec(T.veteranPercent())+'% income':
        T.skillTotal()>=31?'Next point adds 2% income':
        (source||'Earn '+T.fmt(progress.remaining)+' CR')+' for 1 point';
      const f=compare&&C.clubForecast();
      const gain=f?.torque&&f.gap>0?'+'+(Math.round(60*f.torque)-Math.round(60*f.rate))+' CR/min  •  no CR cost':'';
      const example=i===1?'Tap in green for more CR':i===2&&tree[2]<T.caps[2]&&!T.reserveFull()?
        rate<1-1e-9?'Per 100 CR  '+percent(rate).slice(0,-1)+' to '+percent(nextRate).slice(0,-1)+' CR':'Credit one more hour':'';
      desc(spentNow||descs[i],gain||(points?complete?'All max':'':tip),'',lavender);
      const canLearn=!blocked&&!T.needed(i)&&T.spare()>0&&tree[i]<T.caps[i];
      action('learn',T.needed(i)?'needs '+T.skills[i-3]:tree[i]===T.caps[i]?'MAX':blocked?'Capped':compare?'Torque • 1 Skill star':points?'Spend 1 Skill star':'No Skill stars',()=>changeSkill(i),canLearn,compare?['viewEngine','Car >',()=>{part=0;open(0)},cyan,false,'Car: view engine']:null,'Learn '+T.skills[i]);
      if(!points&&progress)bar(ix,by+bh-3,iw,progress.fraction,color);
      if(!draw){
        const learn=buttons.at(-1);
        learn.setAttribute('aria-disabled',!canLearn);
        const reason=T.needed(i)?'Requires '+T.skills[i-3]:tree[i]===T.caps[i]?'Maximum level':descs[i];
        learn.setAttribute('aria-description',reason+(example?'. '+example:'')+'. Fixed until ascension or a new game. Points available: '+points+'. '+tip+(gain?'. '+gain:''))
      }
    }else if(tab===2){
      League.draw(L,{draw,rows,gap,box,pic,text,tile,bar,press,desc,action,by,bh,go,muted:mute,low,workshop,quote,review,
        visit(i,j=0){if(i===0)part=j;if(i===1)skill=j;open(i,false,i===6?j:-1);if(i===4&&C.scene(j))road=j;if(i===5&&j){owned=false;band=floor(records.indexOf(j)/recordPage)}}})
    }else if(tab===3){
      const shop=C.has('shop'),curr=d.run,delivery=d.crate>0,browse=shop&&confirm==='shop';
      const trips=d.trips;
      if(curr>=0&&confirm==='end'+trips){
        const name=T.runs[curr],loss='Lose trip CR and '+T.bolts[curr]+' bolts';
        box(X,top,mw,mh,low);
        text('Recall '+name+'?',X+mw/2,top+mh*.34-8,16,white,mw-16,.5);
        text(timeText(Math.ceil(d.left))+' left',X+mw/2,top+mh*.64-7,14,gold,mw-16,.5);
        desc(loss,delivery?'Ready cargo stays yours':'Cancel keeps the trip going','',pink);
        const cut=min(117,iw*.35);
        press('cancel','Cancel',()=>{},[ix,by,cut-5,bh],green,true,'Cancel recall');
        press('endTrip','Recall '+name,()=>{
          if(d.run===curr&&d.trips===trips)T.recall()
        },[ix+cut,by,iw-cut,bh],pink);
        if(!draw)describeLast(loss);
        return
      }
      const auto=d.season>=2&&!delivery&&!browse;
      const scouting=()=>'Auto recon  +'+T.bolts[0]+' bolts  '+timeText(eta());
      const first=auto&&curr>=0&&eta()<Math.ceil(d.left);
      const height=mh-(shop?carAction+gap:0);
      const bolts=T.fmt(d.bolts)+' bolts available',pay=T.fmt(d.haul)+' CR + '+T.fmt(d.crate)+' bolts';
      if(shop)press('confirmShop',browse?delivery?'< Delivery':'< Crew trips':'Crew upgrades >',()=>{
        confirm=browse?'':'shop'
      },[X,top+height+gap,mw,carAction],cyan,false,browse?delivery?'Review delivery':'Crew trips':'Crew upgrades');
      let detail='';
      if(delivery&&!browse){
        box(X,top,mw,height,'#252037');
        text((flat||curr>=0)&&d.autoBolts&&d.crate>d.autoBolts?pay:'Ready to collect',X+mw/2,top+height*.14-6,14,green,mw-12,.5);
        detail=cargo(X,top+height*.28,mw,height*.68)
      }else if(browse)for(let i=0;i<4;i++){
        const R=rows(i,2,2,0,height),[u,v,a,b]=R,price=T.shopCost(i);
        const maxed=T.shopFull(i),ok=!maxed&&d.bolts>=price;
        const effect=[gainText(),'+25% photo CR','Away '+percent(T.awayRate())+(maxed?'':' > '+percent(min(1,T.awayRate()+.025))),'+20% reward CR'][i];
        const cost=maxed?'Capped':(ok?'Spend ':'Need ')+T.fmt(price)+' bolts';
        tile(R,'shop'+i,'Invest in '+T.shop[i],()=>{
          if(T.invest(i)){
            T.show(T.shop[i]+' L'+d.shop[i]+'  -'+T.fmt(price)+' bolts');
            investment=T.notice.until;
            $('receipt').textContent=T.notice.text
          }
          confirm='shop'
        },!i&&workshop(),cyan);
        if(!draw){
          buttons.at(-1).setAttribute('aria-disabled',!ok);
          describeLast(cost+'. '+effect)
        }
        text(T.shop[i]+' L'+d.shop[i],u+8,v+b*.18-6,13,white,a-16);
        text(effect,u+8,v+b*.5-6,12,light,a-16);
        text(cost,u+8,v+b*.82-6,13,ok?cyan:mute,a-16)
      }else for(let i=0;i<3;i++){
        const R=rows(i,1,3,0,height),[u,v,a,b]=R,on=curr===i,c=on?gold:curr>=0?mute:white;
        const time=on?timeText(Math.ceil(d.left)):Math.round(T.journeyTime(i)/6)/10+' min',pay='+'+T.bolts[i]+' bolts';
        tile(R,'trip'+i,'Send '+T.runs[i],()=>{if(T.send(i))collected=false},on,gold);
        if(!draw){
          const button=buttons.at(-1),earn='. Earn CR and '+T.bolts[i]+' bolts';
          button.setAttribute('aria-disabled',String(curr>=0));
          button.setAttribute('aria-description',(on?'On tour':time)+earn);
          if(on)button.addEventListener('focus',()=>button.setAttribute('aria-description',timeText(Math.ceil(d.left))+' left'+earn))
        }
        text((on&&auto?'My ':'')+T.runs[i],u+a/2,v+b*.18-6,14,c,a-8,.5);
        text(time,u+a/2,v+b*.39-6,13,on&&first?white:c,a-8,.5);
        text(pay,u+a/2,v+b*.64-6,13,cyan,a-8,.5);
        text('+CR',u+a/2,v+b*.82-6,12,gold,a-8,.5);
        if(on)bar(u+3,v+b-4,a-3,1-d.left/T.journeyTime(i),gold)
      }
      const warning=!T.stored&&now<T.notice.until&&/save/.test(T.notice.text);
      const reward=collected&&T.notice.reward,paid=reward&&now<T.notice.until;
      const sub=delivery&&arrivals()||(auto?scouting():curr>=0?T.runs[curr]+'  '+timeText(Math.ceil(d.left)):d.cup===1&&!d.trips?'Club  •  1 trip + 3 bolts':T.fmt(d.trips)+' trips completed');
      desc(warning?T.notice.text:paid?'Collected  +'+T.fmt(reward.cr)+' CR  +'+T.fmt(reward.bolts)+' bolts':bolts,
        paid?reward.bank?.line||bolts:browse&&!delivery&&curr<0?now<investment&&investment===T.notice.until?T.notice.text:'Tap an upgrade to spend':sub,'',paid?green:cyan,by,first&&!paid?gold:white);
      if(paid&&!reduce){
        const pulse=sin(Math.PI*clamp((now-reward.at)/540));
        box(ix,by-4,iw*pulse,2,cyan);
        box(X,y+head-3,min(112,mw*.35)*pulse,2,gold)
      }
      const alt=curr>=0?['confirmEnd','recall',()=>{confirm='end'+trips},pink]:null;
      // Keep the receipt under the collecting finger. Route tiles remain available.
      const busy=curr>=0&&!d.crate,receipt=collected&&!busy&&!d.crate;
      if(delivery){
        action('collect',alt||flat&&!browse?'Collect cargo':'Collect '+pay,()=>{if(T.collect())collected=true},true,alt,'Collect trip');
        if(!draw)describeLast(pay+'. '+bolts+'. '+detail+'. '+sub)
      }
      else if(busy||receipt&&!browse){
        action('collect',busy?'on tour':'choose a route',()=>{},false,alt,
          busy?'Crew on tour':'Trip collected. Choose a route');
        if(!draw)buttons.at(-1).setAttribute('aria-disabled','true')
      }else if(!browse)action('dispatch','send recon',()=>T.send(0),true,null,'Dispatch recon')
      if(!draw&&auto){
        const button=buttons.at(-1);
        describeLast(sub);
        button.addEventListener('focus',()=>button.setAttribute('aria-description',scouting()))
      }
    }else if(tab===4){
      const scenes=routes(),name=drive.places[road],here=drive.scene===road;
      // Keep mounted controls stable across star thresholds and automatic photos.
      const describeRoute=(button,read)=>{
        const refresh=()=>{
          const label=read();
          if(button.routeLabel!==label)button.setAttribute('aria-description',button.routeLabel=label)
        };
        button.refreshRoute=refresh;
        button.addEventListener('focus',refresh);
        refresh()
      };
      const cols=flat&&count>8?3:count<2?1:2,nrows=Math.ceil(count/cols);
      const mission=C.routeTask(road),club=C.clubView(),seconds=d.visits[road],grade=T.grade(seconds);
      const benefit=()=>'+'+T.dec(T.starGain())+' base CR/s';
      const hint=(spoken=false)=>road===C.clubView()?'Take Club photo 2 here':C.photoTarget(road)?mission.label+'  •  '+mission.detail:T.grade(d.visits[road])<3?
        (spoken?progress()+' driving here':'Drive '+timeText(Math.ceil(C.remaining(d.visits[road])))+' here')+'  •  '+benefit():'All 3 stars earned';
      for(let n=0;n<count;n++){
        const i=scenes[n],current=drive.scene===i,selected=road===i;
        const R=rows(n,nrows,cols),[u,v,,b]=R;
        if(n===count-1&&count%cols===1&&cols===2)R[2]=mw;
        const width=R[2],on=hit('pick'+i,drive.places[i],R,()=>{road=i});
        const stars=T.grade(d.visits[i]);
        if(!draw){
          const button=buttons.at(-1);
          button.setAttribute('aria-pressed',selected);
          describeRoute(button,()=>T.grade(d.visits[i])+' of 3 stars. '+C.routeTask(i).label+'. '+C.routeTask(i).detail+'. '+(i===C.clubView()?'Club photo 2. ':'')+progress(d.visits[i]));
          if(current)button.setAttribute('aria-current','location');
          continue
        }
        const rim=selected?color:on?white:edge;
        box(u,v,width,b,rim);
        const inset=selected||on?3:1,caption=min(23,max(16,b*.28));
        routeCard(i,u+inset,v+inset,width-2*inset,b-2*inset);
        box(u+inset,v+b-caption-inset,width-2*inset,caption,selected?'#10182fe8':'#120e22db');
        text(drive.places[i],u+width/2,v+b-inset-caption/2-6,width<120?11:13,selected?color:white,width-10,.5);
        if(current||C.photoTarget(i)){
          box(u+4,v+4,19,17,dark);pic(current?'flag':'camera',u+6,v+5,14,current?green:gold)
        }
        if(b>=66){
          const task=C.routeTask(i),photo=task.icon==='camera';
          const line=photo?task.label:task.label==='Mastered'?'3/3 complete':task.label+' • +CR/s';
          const tint=photo?gold:stars===3?green:cyan;
          box(u+inset,v+b-caption-19,width-inset*2,18,'#100d1deb');
          text(line,u+width/2,v+b-caption-16,11,tint,width-10,.5)
        }
        if(stars){
          box(u+width-5-stars*13,v+4,stars*13+1,15,dark);
          for(let j=0;j<stars;j++)pic('star',u+width-17-j*13,v+5,12,gold)
        }
      }
      const tour='Auto tour  •  '+drive.places[nextRoad()];
      const line=here?drive.auto?'Touring':'Driving':'Preview';
      const extra=road===club?(here&&!drive.auto?'Back to drive for the camera':'Watch for the camera cue'):
        C.photoTarget(road)?'New print  •  '+T.stations[d.station]:!drive.auto?tour:grade===3?C.nextSceneHint()||'Stars kept on every drive':
        here?'Stay to earn the next star':'Drive here to earn stars';
      desc(line+'  •  '+name,hint(),extra,here?green:color);
      if(grade<3&&!C.photoTarget(road)){
        const from=[0,60,300][grade];
        bar(ix,by-5,iw,(seconds-from)/(seconds-from+C.remaining(seconds)),gold)
      }
      const setRoute=i=>{
        if(!T.pin(i))return;
        const photo=i>=0&&C.photoTarget(i);
        if(photo)T.aimCamera();
        const status=i<0?tour:'Driving '+name+'\n'+(photo?'Watch for the camera cue':hint());
        if(T.notice.road!=null||performance.now()>=T.notice.until){
          T.show(status,color,2.5);
          T.notice.road=drive.scene
        }
        $('receipt').textContent=status;
        go()
      };
      if(!drive.auto&&here)action('tour','Resume auto tour',()=>setRoute(-1),true,null,'Resume auto tour');
      else action('pin',here?'Stay here':'Drive here',()=>setRoute(road),true,
        drive.auto?null:['tour','Resume auto tour',()=>setRoute(-1),green,false,'Resume auto tour'],(here?'Stay here':'Drive here')+' — '+name);
      if(!draw){
        describeRoute(buttons.at(-1),()=>(drive.auto?'Auto tour':'Driving')+' · '+drive.places[drive.scene]+'. '+hint(true));
        if(!drive.auto&&!here)buttons.at(-2).setAttribute('aria-description',tour)
      }
    }else if(tab===5){
      const on=Radio.playing&&!drive.pause,tracks=Radio.tracks,dial=songs?null:stations();
      // Follow the playing track unless the listener is browsing a different page.
      const shop=songs&&!owned,limit=shop?recordPage:perPage;
      const list=shop?records:songs?library().ids:dial;
      const count=list.length,pages=Math.ceil(count/limit);
      const current=list.indexOf(songs?Radio.index:d.station);
      const sheet=min(pages-1,band??floor(max(0,current)/limit));
      const start=sheet*limit,total=min(limit,count-start);
      const rh=min(43,mh*.22),shift=pages>1?min(151,mw*.46):0,third=(mw-shift)/3;
      const mode=!songs?2:owned?0:1;
      for(let j=0;j<3;j++){
        press('mode'+j,['Play','Get','FM'][j],()=>{
          songs=j!==2;owned=j===0;band=null
        },[X+j*third,top,third-gap,rh],color,mode===j,['Play songs','Get songs','FM dial'][j]);
        if(!draw)buttons.at(-1).setAttribute('aria-pressed',mode===j)
      }
      if(pages>1){
        const ax=X+mw-shift,side=min(48,(shift-39)/2);
        press('pageLeft','<',()=>{band=mod(sheet-1,pages)},[ax,top,side,rh],color,false,'Previous page');
        text((sheet+1)+'/'+pages,ax+shift/2,top+rh/2-6,12,light,shift-2*side-3,.5);
        press('pageRight','>',()=>{band=(sheet+1)%pages},[X+mw-side,top,side,rh],color,false,'Next page')
      }

      function disc(x,y,n){
        const p=n/10,mark=(u,v,a,b,c)=>box(x+u*p,y+(v-5)*p,a*p,b*p,c);
        mark(0,2,10,6,cyan);mark(2,0,6,10,cyan);mark(1,1,8,8,cyan);
        mark(3,3,4,4,dark);mark(4,4,2,2,cyan);mark(2,1,2,2,white)
      }
      function levels(x,y,n){
        const step=n/5,beat=reduce?0:Radio.phase*6.28;
        for(let j=0;j<5;j++){
          const h=step*(1+Math.round(1.7+1.6*cos(j*2.7+beat)));
          box(x+j*step,y+n/2-h,step-1,h,green)
        }
      }
      function listen(play){
        play();band=null;
        if(!Radio.playing)toggleRadio();
        else T.save()
      }
      for(let n=0;n<total;n++){
        const i=list[start+n],selected=i===(songs?Radio.index:d.station);
        const R=rows(n,lines(total),total<=3?1:2,rh+gap,mh-rh-gap);
        if(n===total-1&&total%2)R[2]=mw;
        const [u,v,a,b]=R;
        const name=songs?tracks[i].title:T.stations[i],accent=selected?green:color;
        if(shop){
          const price=T.songPrice(i),have=T.ownsSong(i),cost=T.fmt(price)+' CR';
          const tint=have?green:d.wallet>=price?gold:mute;
          tile(R,'confirmSong'+i,have?'Play '+name:name+' • Buy '+cost,()=>{
            if(have){confirm='';owned=true;listen(()=>Radio.choose(i))}
            else{confirm=i;band=sheet}
          },confirm===i,tint);
          if(!draw&&!have)describeLast('Review price. No charge until confirmed.');
          const font=min(13,b*.35);
          text(name,u+7,v+b*.25-font/2,font,light,a-14);
          text(have?'Owned':cost,u+7,v+b*.75-font/2,font,tint,a-14);
          continue
        }
        tile(R,(songs?'song':'pick')+i,songs?'Play '+name:name,
          ()=>listen(()=>songs?Radio.choose(i):T.tune(i)),selected,accent);
        const size=min(19,b*.44),split=songs&&name.length*9>a-size-21&&b>=36;
        const cy=v+b/2;
        if(selected&&on&&Radio.index===Radio.current)levels(u+9,cy,size);
        else if(songs)disc(u+9,cy,size);
        else pic('FM',u+9,cy-size/2,size,accent);
        const each=split?name.lastIndexOf(' '):-1;
        const words=each<0?[name]:[name.slice(0,each),name.slice(each+1)];
        words.forEach((s,j)=>text(s,u+size+15,cy-(words.length===1?7:15-16*j),a<184?12:14,
          selected?green:white,a-size-21))
      }

      if(shop){
        const i=confirm,price=T.songPrice(i);
        if(price){
          const title=tracks[i].title,ok=d.wallet>=price,cost=T.fmt(price)+' CR';
          const detail=()=>!T.stored&&performance.now()<T.notice.until&&/save/.test(T.notice.text)?T.notice.text:
            d.wallet>=price?'Keep through ascension':'Earn '+T.fmt(Math.ceil(price-d.wallet))+' more CR';
          desc(title,detail());
          action('payRecord','Confirm '+cost,()=>{
            if(!ok)return;
            if(T.buySong(i)){
              owned=true;recordReceipt={i,until:T.notice.until,cost};
              listen(()=>Radio.choose(i))
            }else confirm=i
          },ok,['cancel','Cancel',()=>{},light,false,'Cancel purchase'],title+' • Confirm '+cost);
          if(!draw){
            buttons.at(-2).returnTo='confirmSong'+i;
            const b=buttons.at(-1),describe=()=>b.setAttribute('aria-description',detail());
            b.setAttribute('aria-disabled',!ok);describe();b.addEventListener('focus',describe)
          }
        }else{
          const next=freeSongs.find(i=>!T.ownsSong(i));
          if(next===undefined){
            const full=records.every(T.ownsSong);
            desc(full?'Collection complete':'Permanent records',full?'Choose a song to play':'Select to review the price','Keep through ascension',color,iy+ih)
          }else{
            const km=T.songKm[next],club=km>20&&d.cup<2&&C.guided();
            const hint=club?'Buy Club cup to explore past 20 km':'Explore '+km+' km to unlock';
            desc('Free: '+tracks[next].title,hint);
            if(club)action('free','View Club cup',()=>{open(2);League.open(2)},true,null,'View Club cup');
            else bar(ix,by+4,iw,d.explored/km,gold);
            if(!draw){
              const link=club?buttons.at(-1):buttons.find(b=>b.title==='Get songs');
              link.setAttribute('aria-description',tracks[next].title+'. '+hint)
            }
          }
        }
      }else if(!songs){
        mastery(T.stations[d.station]+'  '+T.frequencies[d.station],d.air[d.station],green);
        const feature=tracks[Radio.featured(d.station)];
        const over=hit('listen','Play featured song',[ix,by,iw,bh],()=>listen(()=>T.tune(d.station)));
        box(ix,by,iw,bh,over?white:color);
        pic('play',ix+12,by+bh/2-8,16,dark);
        text('Featured: '+feature.title,ix+iw/2+9,by+bh/2-7,14,dark,iw-54,.5)
      }else{
        const song=tracks[Radio.index],progress=()=>Radio.duration?clamp(Radio.position/Radio.duration):0;
        const unit=iw*.31,side=(iw-unit-gap*3)/3;
        const stacked=flat&&by-iy>86;
        const mid=iy+(by-iy)*(stacked?.21:.23),trackY=iy+(by-iy)*.73;
        const badgeSize=min(23,(by-iy)*.34);
        disc(ix,mid,badgeSize);
        const left=ix+badgeSize+9;
        text(song.title,left,mid-7,15,on?green:mute,iw-badgeSize-(stacked?9:88));
        const debit=flat&&recordReceipt?.i===Radio.index&&recordReceipt.until===T.notice.until&&now<recordReceipt.until;
        const label=debit?'-'+recordReceipt.cost:Radio.unavailable?'offline':Radio.loading?'loading':'loop '+Radio.lap+'/'+song.plays;
        text(label,stacked?left:ix+iw,stacked?mid+17:mid-6,12,Radio.loading||Radio.unavailable?gold:color,72,stacked?0:1);
        function range(id,title,x,y,width,height,read,write,step,tint){
          if(!draw)slider(id,title,x,y-height/2,width,height,read,write,step);
          const f=drag?.b.padBox.id===id?drag.fraction:read();
          if(draw)controlById(id)?.setAttribute('aria-valuenow',Math.round(f*100));
          bar(x,y-2,width,f,tint);
          box(x+(width-6)*f,y-6,6,11,hot===id?white:tint);
          return f
        }
        const offset=iw<243?40:48;
        const f=range('seek','Seek song',ix+offset,trackY,iw-offset*2,min(44,(by-iy)*.53),progress,v=>Radio.seek(v),.05,cyan);
        text(timeText(Radio.duration*f),ix,trackY-6,11,white,offset-6);
        text(timeText(Radio.duration),ix+iw,trackY-6,11,mute,offset-6,1);
        const playPause=()=>drive.pause&&Radio.playing?setPause(false):toggleRadio();
        for(let j=0;j<3;j++){
          const x=ix+j*(side+gap),center=j===1;
          const name=center?on?'Mute music':'Play music':j?'Next song':'Previous song';
          const over=hit('transport'+j,name,[x,by,side,bh],center?playPause:()=>listen(()=>Radio.skip(j?1:-1)));
          box(x,by,side,bh,over?white:center?green:'#3b324e');
          pic(center?on?'pause':'play':j?'next':'prev',x+side/2-9,by+bh/2-9,18,over||center?dark:light)
        }
        const x=ix+iw-unit;
        pic('sound',x,by+bh/2-8,16,color);
        range('volume','Music volume',x+22,by+bh/2,unit-22,bh,()=>Radio.volume,v=>Radio.setVolume(v),.1,color)
      }
    }else if(tab===6){
      const scenes=routes(),id=page*10+card,pair=C.tab(5)&&C.tab(4);
      const pg=pair?min(44,mh*.22):0;
      function turn(step){const a=stations();page=a[mod(a.indexOf(page)+step,a.length)]}
      if(pair)press('prev','<',()=>turn(-1),[X,top,43,pg],color,false,'Previous station');
      if(pair)press('next','>',()=>turn(1),[X+mw-43,top,43,pg],color,false,'Next station');
      if(pair)text(T.stations[page]+'  '+T.setCount(page)+'/10',X+mw/2,top+pg/2-7,14,white,mw-98,.5);
      const compact=flat||mh<226||count<=5;
      const thumbH=compact?mh-pg-6:max(96,(mh-pg-6)*.45);
      const py=pg+6;
      function print(img,x,y,w,h){
        const pw=min(w,h*5/3),ph=pw*3/5;
        ui.drawImage(img,x+(w-pw)/2,y+(h-ph)/2,pw,ph)
      }
      const status=j=>!d.cards[j]&&d.prints[j]?'Previous run':['Missing','Print','Star'][d.cards[j]];
      const bands=count>5?2:1;
      for(const [n,i] of scenes.entries()){
        const j=10*page+i,R=rows(n,bands,Math.ceil(count/bands),py,thumbH),[u,v,a,b]=R,img=draw&&T.photo(j);
        tile(R,'card'+j,drive.places[i],()=>{card=i},i===card);
        if(!draw){
          const control=buttons.at(-1);
          control.setAttribute('aria-pressed',i===card);
          control.setAttribute('aria-description',T.stations[page]+'. '+status(j)+(d.cards[j]&&!d.prints[j]?' earned, no photo':''))
        }
        if(img)print(img,u+4,v+4,a-8,b-8);
        else if(a<=62&&b>=48){
          const size=min(36,a-10,b-24);
          landscape(i,u+(a-size)/2,v+5+size/2,size);
          pic(d.cards[j]?'check':'camera',u+a/2-7,v+b-18,14,white)
        }else if(a>62&&b>=32){
          const size=min(68,a-30,b-10);
          landscape(i,u+(a-size-20)/2,v+b/2,size);
          pic(d.cards[j]?'check':'camera',u+(a+size-16)/2,v+b/2-8,16,white)
        }else pic(d.cards[j]?'check':'camera',u+a/2-8,v+b/2-8,16,d.cards[j]?color:mute);
        if(d.cards[j]===2)pic('star',u+a-17,v+4,13,gold)
      }
      if(!compact){
        const y=top+py+thumbH+6,h=mh-py-thumbH-6,a=Math.min(mw*.56,h*5/3);
        const img=draw&&T.photo(id);
        if(img)print(img,X,y,a,h);else{
          box(X,y,a,h,'#20192d');
          const size=min(a,h)-8;
          if(draw)landscape(card,X+(a-size)/2,y+h/2,size)
        }
        const px=X+a+11,space=mw-a-12;
        text(T.gallery()+(T.gallery()===1?' print':' prints'),px,y+h*.18,14,white,space);
        text(T.stars()+(T.stars()===1?' star':' stars'),px,y+h*.57,13,gold,space)
      }
      const rank=d.cards[id],missing=rank&&!d.prints[id];
      const guide=rank===0?'Tap camera for a new print':rank===1?'Shoot on green for a star':
        missing?'Take a photo for this stamp':'Best print earned';
      const label=['Drive for print','Drive for star',missing?'Drive for photo':'Revisit road'][rank];
      desc(drive.places[card]+'  •  '+status(id),guide,
        rank===2?'New shots still pay CR':rank?'Star adds a CR bonus':'New prints boost income');
      action(pair?'pair':'back',label,()=>{if(T.frameShot(card,page))go()},true);
      if(!draw)describeLast(
        'Drive '+drive.places[card]+(pair?' with '+T.stations[page]:'')+'. '+guide)
    }else{
      // A deliberately short dashboard. The second group contains only
      // save and app actions, visually separated from driving controls.
      const camera=C.has('camera'),paused=drive.pause;
      const [u,v,w,h]=rows(0,camera?2:1,1);
      const note=paused?'Offline income stopped':'Stops offline income';
      tile([u,v,w,h],'setting5',paused?'drive resume':'drive pause',()=>setPause(!paused),paused,green);
      if(!draw)describeLast(note);
      pic(paused?'play':'pause',u+10,v+h/2-9,18,green);
      text(paused?'Resume':'Pause',u+35,v+h/2-7,14,green,w*.28);
      text(note,u+w-9,v+h/2-6,12,light,w*.58,1);
      if(camera){
        const on=drive.director,cam=drive.cameras[drive.cam];
        const control=(i,id,name,fn,label,value)=>{
          const R=rows(i,2),[x,y,a,b]=R;
          tile(R,id,name,fn,false,cyan);
          text(label,x+a/2,y+b/2-15,11,light,a-10,.5);
          text(value,x+a/2,y+b/2+1,13,cyan,a-10,.5)
        };
        control(2,'director','Auto camera',()=>{setDirector(!on);T.save()},'Auto camera',on?'On':'Off');
        if(!draw)buttons.at(-1).setAttribute('aria-pressed',String(on));
        control(3,'setting1','Change view '+cam,changeCamera,'Change view',cam+' >')
      }
      const app=appAction(),update=app==='update',asc=C.has('ascend');
      const dy=min(50,asc?(ih-6)/2:ih),sy=iy+ih/2+(asc?3:-dy/2);
      if(asc)press('ascend','Ascension',()=>{open(2);League.open(3)},[ix,sy-dy-6,iw,dy],lavender,false);
      const split=app?iw*.45:0;
      if(app)press(app,update?'Update >':app,RallyApp.apply,[ix,sy,split-5,dy],update?green:cyan,update,
        update?'Update and reload Rally & Chill':'Install Rally & Chill');
      const warning=hit('resetSave','Review reset',[ix+split,sy,iw-split,dy],()=>open(2,true));
      text('Review reset >',ix+(iw+split)/2,sy+dy/2-6,13,warning?white:pink,iw-split-14,.5)
    }
    if(draw){
      const gapTop=portrait?y-(T.notice.plate?42:36):hh-50;
      if(T.notice.away&&performance.now()<T.notice.until)return;
      if(!(tab===1&&skillPulse&&now-skillPulse.at<2800&&T.notice.reward)&&!(tab===2&&League.received())&&!(tab===3&&(collected&&T.notice.reward||confirm==='shop'&&investment===T.notice.until&&!d.crate&&d.run<0))&&!flat&&gapTop>10&&(tab!==0||!portrait||y>=270))toast(performance.now(),portrait?hw/2:x*.5,gapTop,min(332,portrait?hw-24:x-24))
    }
  }
  function mount(){drag=null;lastKey=signature();compose(false)}
  let describedAt=-1;
  function draw(){
    if(lastKey!==signature())placeButtons();
    if(tab===4&&describedAt!==floor(drive.time)){
      describedAt=floor(drive.time);
      for(const b of buttons)b.refreshRoute?.()
    }
    compose(true)
  }
  return {open,cycle,previewKit(i,course){part=i;open(0,false,-1,null,6,course)},part:()=>part,selection:()=>tab?'skill'+skill:'part'+part,buttons:mount,draw,reset,tab:()=>tab,layout}
})();
