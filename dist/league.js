'use strict';
// The roadbook opens at the next decision. Its canvas and accessible buttons
// share rectangles. A reset always needs a separate, explicit review.
const League=(()=>{
  let banked,fitted,stageReceipt,page=6,perk=0,quote=null,entered=0,stepIndex=0;
  const titles=['jobs','stages','cups','ascension','tuning','ascend?','journey','finish','team build','reset','erase?','upgrade?','path'];
  function open(index=6){
    // Keep the offer stable through redraws, auto-purchases and rotation.
    banked=fitted=stageReceipt=null;
    quote=index===8?Trip.career.pack():null;
    page=index===8&&!quote?6:index;entered=performance.now();
    if(index===12)stepIndex=Guide.pathStart();
    if(index!==11&&index!==4)perk=0
  }
  // Rebuild the real controls as a passive milestone clears, even if
  // a second requirement still prevents promotion.
  function missing(targets){
    return [3,4,0,1,2].find(i=>targets[i][1]<targets[i][2])
  }
  function record(){
    return Trip.career.tab(5)?Radio.tracks.findIndex((_,i)=>Trip.songPrice(i)<=Trip.data.wallet&&!Trip.ownsSong(i)):-1
  }
  function signature(){
    const C=Trip.career,id=page===6&&C.goal().id;
    return [page,id==='finish'&&C.nextStar(),!!fitted,page===3&&record(),Trip.data.cup,C.stages(),Trip.data.medals,C.done(),C.has('cups'),C.has('boost'),C.has('photo'),C.has('ascend'),page===2&&missing(Trip.targets()),page===2&&Trip.gallery(),id,id==='scenic'&&Trip.visible(),id==='service'&&Service.recommend(),id==='skill'&&!!C.pack(),page===0&&[0,1,2].some(Trip.claimable),Trip.data.cut].join('.')
  }
  // Use the actual road panorama and chassis. A slow drift stops on reduced motion.
  function poster(x,y,w,h,{draw,box,text},title,caption,model=Trip.data.model,scenic=false){
    if(!draw)return;
    const t=reduce?0:performance.now()/1000;
    if(scenic)routeCard(drive.scene,x,y,w,h);
    else panorama(drive.scene,x,y,w,h,sin(t*.18));
    const shade=ui.createLinearGradient(x,y,x+w,y);
    shade.addColorStop(0,'#120d25');shade.addColorStop(.58,'#120d25ba');shade.addColorStop(1,'#120d2511');
    box(x,y,w,h,shade);
    box(x,y+h*.76,w,h*.24,'#140f27ab');
    const dash=w/9;
    for(let i=0;i<9;i++)box(x+((i+t*1.5)%9)*dash,y+h*.83,dash*.44,2,'#ffd48577');
    badge(box,x+w*.79,y+h*.59,max(1,floor(min(w*.01,h/25))),model,t);
    text(caption,x+10,y+h*.18,12,gold,w*.59);
    text(title.toUpperCase(),x+10,y+h*.51,min(22,h*.24),white,w*.59)
  }
  // Pixel garage badges, drawn at integral scale. The road moves under
  // the wheels while the five rooflines stay readable at phone size.
  const paint=['#98efa9','#ffd48b','#79e4ee','#51e5b4','#fd9fb2'];
  function badge(box,x,y,unit,i,elapsed){
    const c=paint[i],ink='#181329',glass='#594a68',trim='#fff8dc';
    const u=floor(x-18*unit),v=floor(y-8*unit);
    function b(x,y,w,h,t=c){box(u+x*unit,v+y*unit,w*unit,h*unit,t)}
    const phase=floor(elapsed*13)%8;
    for(let n=0;n<36;n++)if((n+phase)%8<4)b(n,16,1,1,'#716284');
    b(1,12,34,2,ink);b(1,8,34,4);b(3,7,30,1);
    const roof=[25,30,23,24,24][i],top=[2,1,1,3,2][i];
    for(let j=top;j<8;j++){
      const left=15-(j-top),right=roof+floor((j-top)*[1.2,.3,.2,1.7,1.2][i]);
      b(left,j,right-left,1);if(j>top)b(left+2,j,right-left-3,1,j===top+1?glass:ink)
    }
    b(20,top,1,7-top);b(15,top,roof-15,1,trim);
    if(i===2){b(26,4,7,3,ink);b(27,3,5,2,glass);b(13,0,12,1)}
    if(i>2){b(30,3,2,5);b(27,2,9,2);b(0,11,6,2);b(1,8,6,1,ink)}
    if(i===4){b(25,2,2,5);b(25,1,11,1,trim);b(3,6,6,1)}
    b(2,8,24,1,trim);b(0,9,36,1,ink);b(1,8,4,2,trim);b(32,8,3,2,pink);
    b(15,8,6,5,trim);b(17,9,2,1,ink);b(18,10,1,2,ink);
    for(const hub of [8,28]){
      b(hub-3,10,7,4,ink);b(hub-2,9,5,7,ink);
      b(hub-1,11,3,3,trim);b(hub,12,1,1,glass)
    }
  }
  function draw(layout,tools){
    const {X,top,mw,mh,ix,iw}=layout;
    const {rows,gap,box,pic,text,tile,bar,press,desc,action,by,bh,visit,go,muted,low}=tools;
    const T=Trip,d=T.data,S=T.stages,L=T.legacy,C=T.career;
    const review=page===5||page>=9;
    const strip=min(44,max(34,mh*.16)),offset=review?0:strip+gap;
    const slot=(i,n,columns=1)=>rows(i,n,columns,page===6?0:offset,mh-offset);
    const rewards=C.rewards();
    const lights=[rewards.jobs,rewards.kits,T.eligible(),T.canPrestige()||d.medals];
    const accents=[gold,cyan,green,lavender];
    const medals=n=>n+(n===1?' medal':' medals');
    const medalSum=()=>d.medals+'+'+L.award()+'='+medals(d.medals+L.award());
    function forecast(){
      const now=L.careerFactor(d.season).toFixed(2),next=L.careerFactor(d.season+1).toFixed(2);
      return 'Career CR  '+(now===next?'':now+'× > ')+next+'×'
    }
    function describeReset(id){
      const b=buttons.find(b=>b.padBox.id===id),award=L.award();
      if(!b||b.award===award)return;
      b.award=award;
      b.setAttribute('aria-description',forecast()+' before car and part bonuses. '+d.medals+' held plus '+award+' on ascension gives '+medals(d.medals+award)+'. Resets wallet and skills. No undo.')
    }
    const tourHint=()=>L.nextTour()?'Earn '+T.fmt(Math.ceil(L.nextTour()-d.tourCR))+' CR for +1 NG+ medal':
      'Season CR  +'+medals(L.tourBonus())+' included';
    const stageHint=()=>{
      const n=3-S.count()%3;
      return n+(n===1?' stage':' stages')+' for +1 NG+ medal'
    };
    const featured=L.featured();
    const sponsor=featured<0?'':L.sponsor()?'sponsor clear  +2 medals':
      S.names[featured]+'  '+d.finishes[featured]+'/2 clears  •  +2 medals';
    const nav=['Jobs list','Rally stages','Rally cups','New Game+'];
    const visible=[6,0,1,2,3].filter(i=>i===6||C.has(['jobs','stages','cups','ascend'][i]));
    const tw=(mw+3)/visible.length;
    if(!review)for(const [j,i] of visible.entries()){
      const target=[X+tw*j,page===6?top+mh-strip:top,tw-3,strip],active=i===(page>=6?6:min(page,3));
      press('league'+i,['jobs','stages','cups','NG+'][i]||'tour',()=>open(i),
        target,active?gold:white,active&&page!==6,nav[i]||'Career journey');
      if(!active&&lights[i])box(target[0]+target[2]-7,target[1]+2,4,4,accents[i]);
      if(!active&&i===3)box(target[0],target[1]+strip-2,target[2]*clamp(d.cup/T.requiredCups()),2,lavender)
    }
    const elapsed=reduce?2:max(0,(performance.now()-entered)/1000);
    // Primary actions live on the right. Reviews move the irreversible
    // action to the left, so a second tap in place always cancels.
    function confirm(id,label,ok,back,title,cancel,color=pink){
      press(id,label,ok,[ix,by,iw*.47,bh],color,false,title);
      press('cancel','cancel',back,[ix+iw*.49,by,iw*.51,bh],white,true,cancel)
    }
    function pair(id,label,title,fn,other,side,name,back,c){
      press(other,side,back,[ix,by,iw*.48,bh],c,false,name);
      press(id,label,fn,[ix+iw*.5,by,iw*.5,bh],gold,true,title)
    }
    function claimStage(i){
      const paid=S.claim(i);
      stageReceipt={paid,until:T.notice.until}
    }
    // Short landscape has no toast area. Reuse its detail rows.
    const receipt=layout.flat&&stageReceipt?.until===T.notice.until&&performance.now()<T.notice.until;
    const showStage=()=>desc(stageReceipt.paid?'Stage collected':'Stage kept',T.notice.text,'',stageReceipt.paid?green:pink);
    function advance(fn){
      const won=C.done();
      fn();
      if(!won&&C.done())open(7)
    }
    const progress=(R,label,have,need,symbol,accent,done=false)=>{
      const [x,y,w,h]=R,met=done||have>=need,c=met?green:accent;
      const size=min(19,h*.63);
      pic(met?'check':symbol,x+9,y+(h-size)/2-1,size,c);
      text(label,x+size+17,y+h*.5-7,min(14,h*.5),white,w*.42);
      const km=symbol==='map'||label.endsWith('km');
      const n=km?floor(have*10)/10:T.fmt(have);
      text(n+' / '+(km?need:T.fmt(need)),x+w-9,y+h*.5-7,min(14,h*.5),c,w*.42,1);
      bar(x+3,y+h-3,w-6,met?1:have/need,c)
    };
    if(page===6&&fitted){
      const [x,y,w,h]=slot(0,1);
      poster(x,y,w,h,tools,'1 km test','+'+fitted.count+' levels');
      desc(fitted.rate,fitted.nav?'Tap a bend call for CR + charge':'Cruise or tap to accelerate','',green);
      action('drive','drive',()=>{T.fitted.test={km:0,cr:0};go()},true,null,'Test drive • '+fitted.rate)
    }else if(page===6&&d.cup===8&&C.done()&&featured>=0&&C.stages()){
      // A completed tour stays complete. Both offers open a preview before any spend.
      const [x,y,w,h]=slot(0,1),row=min(60,max(44,h*.37)),half=(w-gap)/2;
      const pending=S.pending(),proto=d.season===3,track=!L.sponsor(),cell=(iw-2*gap)/3;
      poster(x,y,w,h-row-gap,tools,'champion','8/8  •  +'+medals(L.award()));
      const resume=!track&&d.stage!==0,star=pending<0&&!track?C.nextStar():-1;
      press('again',proto?'View Proto':'View NG+',()=>open(3),[x,y+h-row,half,row],lavender,pending<0&&!track&&star<0,proto?'Preview Proto':'View seasons');
      press('sponsor',star>=0?'route star':track?'track sponsor':resume?'long road':'rally >',()=>{
        if(star>=0)return visit(4,star);
        if(!track&&!resume)return RallyUI.open();
        if(S.choose(resume?0:featured))open(1)
      },[x+half+gap,y+h-row,half,row],cyan,pending<0&&(track||star>=0),
        star>=0?'Preview '+drive.places[star]:track?'Track sponsor stage':resume?'Track Long Road':'Browse rally courses');
      const more=L.extra()<3;
      if(receipt)showStage();
      else if(pending>=0)desc(S.names[pending]+' clear'+(more&&S.count()%3===2?'  •  +1 NG+ medal':''),
        '+'+T.fmt(S.reward(pending))+' CR  +'+S.bolts[pending]+' bolts  +1 kit','',green);
      else if(star>=0)desc(drive.places[star]+'  •  '+C.routeTask(star).label,C.routeTask(star).detail+'  •  +2.5% journal','',cyan);
      else if(!track&&more){
        const i=d.stage;
        desc(S.names[i]+'  '+floor(d.stageProgress[i])+'/'+S.target(i)+(i?'':' km'),stageHint(),'',gold)
      }else desc(track?'Sponsor':L.nextTour()?'Season earnings':forecast(),
        track?sponsor.replace('+2 medals','+2 NG+ medals'):tourHint(),'',gold);
      if(!tools.draw&&pending<0){
        const preview=buttons.at(-2),describe=()=>preview.setAttribute('aria-description',
          medals(L.award())+' on ascension. '+(track?sponsor:more?stageHint():tourHint()));
        describe();preview.addEventListener('focus',describe)
      }
      press('path','path',()=>open(12),[ix,by,cell,bh],cyan,false,'Progression path');
      press('goal','finish',()=>open(7),[ix+cell+gap,by,cell,bh],white,false,'view finish');
      if(pending>=0)press('claimStage','claim',()=>claimStage(pending),[ix+2*(cell+gap),by,cell,bh],green,true,'Claim stage');
      else press('cruise','drive on',go,[ix+2*(cell+gap),by,cell,bh],gold,false,'Keep driving')
    }else if(page===6){
      // Keep the destination in view while the next action changes.
      const g=C.goal(),[x,y,w,h]=slot(0,1),high=floor(h*.45);
      const next=g.id==='plus',cup=T.series[d.cup],target=T.targets();
      const bank=g.id==='bank';
      const fee=target[3][2],held=d.bolts;
      const received=banked&&banked.cup===d.cup&&!bank;
      const early=!d.season&&d.cup<2;
      const ribbon=early&&h>=145?38:0;
      const path=[x,y,w,high+ribbon];
      tile(path,'path','Progression path',()=>open(12),false,cyan);
      const title=cup?cup+' cup':C.done()?'champion':'All cups won';
      const price=T.fmt(target[4][2])+' CR + '+fee+(fee===1?' bolt':' bolts');
      poster(x,y,w,high,tools,title,cup?price:C.chapters[C.chapter()],d.model,true);
      text('path >',x+w-8,y+high-14,11,white,w*.28,1);
      if(ribbon){
        // The steps describe progress, not a second set of navigation.
        const steps=d.cup?[
          ['camera','Prints',T.gallery()>=2],['crew','Trip',d.trips>0],
          ['nut','Bolts',held>=fee],['coin','CR',d.wallet>=target[4][2]]
        ]:[
          ['engine','Engine',!!d.level[0]],['nut','Bolt',held>0],
          ['map',target[0][2]+' km',d.km>=target[0][2]],['coin','Entry',d.wallet>=target[4][2]]
        ];
        const active=steps.findIndex(s=>!s[2]),unit=w/steps.length,cy=y+high+10;
        box(x,y+high,w,ribbon,'#171325');
        for(const [i,[symbol,label,done]] of steps.entries()){
          const cx=x+unit*(i+.5),tint=done?green:i===active?gold:muted;
          if(i)box(cx-unit+12,cy-1,unit-24,2,done&&steps[i-1][2]?green:'#534859');
          const size=i===active&&!reduce&&elapsed<3?16+2*sin(6*elapsed):15;
          pic(done?'check':symbol,cx-size/2,cy-size/2,size,tint);
          text(label,cx,cy+10,11,tint,unit-4,.5)
        }
        if(!tools.draw)buttons.at(-1).setAttribute('aria-description',steps.map(([,title,done])=>title+(done?' complete':' ahead')).join('. '))
      }
      const base=y+high+ribbon,space=h-high-ribbon;
      box(x,base,w,space,low);
      const size=min(18,space*.26);
      if(bank||received){
        const amounts=bank?'+'+T.fmt(T.quoteAll())+' CR   +'+T.fmt(rewards.bolts)+' bolts'+(rewards.kits?'   +'+rewards.kits+(rewards.kits===1?' kit':' kits'):''):banked.amounts;
        const left=max(0,fee-held-(bank?rewards.bolts:0));
        const line=bank?rewards.list:'Added to your balance';
        const outcome=!cup?'All cups won':left?(bank?'After collection  •  ':'')+left+' more bolts for '+cup:'Bolt fee covered'+(bank?' after collection':'');
        const lift=bank&&!reduce&&elapsed<3?sin(elapsed*6)*2:0;
        pic(bank?'jobs':'check',x+10,base+space*.14+lift,size,green);
        text(line,x+size+17,base+space*.13,13,white,w-size-26);
        text(amounts,x+10,base+space*.52,size,green,w-20);
        if(cup)bar(x+10,y+h-6,w-20,held/fee,cyan);
        desc(T.fmt(held)+(cup?' / '+fee:'')+' bolts held',outcome,'',cyan);
        if(bank){
          action('all','Collect all',()=>{
            if(T.collectAll())banked={amounts:T.notice.text,cup:d.cup}
          },true,null,'Collect all');
          if(!tools.draw)buttons.at(-1).setAttribute('aria-description',line+'. '+amounts+'. '+held+' bolts held. '+outcome)
        }else action('goal','View '+title,()=>open(2),true,['drive','drive',go,cyan,false,'Back to road'],'View cup requirements');
        return
      }
      if(next){
        const car=L.models[d.season+1]||'NG+';
        const gapToCup=missing(target);
        const need=!cup?'All cups won':gapToCup===undefined?'Entry ready':T.fmt(Math.ceil(target[gapToCup][2]-target[gapToCup][1]))+' more '+target[gapToCup][0];
        text('Keep racing',x+10,base+space*.13,size,green,w-20);
        text(need,x+10,base+space*.54,13,white,w-20);
        desc(car+'  •  +'+medals(L.award()),'Ascend resets '+T.credits()+' CR','',lavender);
        pair('continue',cup?'View '+cup:'View cups','View cup requirements',()=>open(2),'goal','Preview NG+','ascension',()=>open(3),lavender);
        return
      }
      const frac=g.need?clamp(g.have/g.need):1;
      pic(Guide.symbol(g.id),x+10,base+space*.12,size,cyan);
      text(g.id==='cup'?'Entry ready':g.title,x+size+18,base+space*.12,size,white,w-size-26);
      const value=g.unit==='km'?floor(min(g.have,g.need)*10)/10:g.unit==='L'?T.litres(g.have):T.fmt(min(g.have,g.need));
      text(g.id==='cup'?'Keep prints, trips and km':value+' / '+(g.unit==='km'?g.need:T.fmt(g.need))+' '+g.unit,x+10,base+space*.52,14,green,w-20);
      bar(x+10,y+h-7,w-20,frac,green);
      const build=g.id==='skill'&&C.pack();

      if(build){
        desc(build.price+' CR  •  +'+Math.round((build.ratio-1)*100)+'% income','Or 1 Skill star for Torque','',cyan);
        action('setup','review tune',()=>open(8),true,['goal','skills',()=>g.run(visit),cyan,false,g.action],'Review tune-up');
        return
      }
      const side=C.done()&&g.id!=='finish'?['podium','finish',()=>open(7),gold,false,'Career finish']:
        g.id.startsWith('discover')||g.id==='drive'?null:['drive','drive',go,cyan,false,'Back to road'];
      const recon=d.run===0&&d.cup===1&&!d.crate&&g.id!=='trips';
      const tip=recon?'Recon  •  '+timeText(Math.ceil(d.left))+'  •  2 bolts pending':receipt?T.notice.text:g.next;
      desc(g.id==='cup'?'Pay entry fee for '+C.cupGain()+' CR':g.hint,tip,'',cyan);
      action('goal',g.action,g.id==='stage'?()=>claimStage(d.stage):()=>advance(()=>g.run(visit,open,go)),true,side)
    }else if(page===12){
      // One earned step, the next gate, and one glimpse ahead.
      const path=Guide.path,N=path.length,start=max(0,min(N-3,stepIndex-1));
      for(let j=0;j<3;j++){
        const i=start+j,row=path[i],[key,km,name,icon]=row,ready=Guide.complete(key);
        const R=slot(j,3),[x,y,w,h]=R,cy=y+h*.5,active=i===stepIndex;
        const tint=ready?green:active?gold:muted,size=min(24,h*.51);
        tile(R,'mile'+i,'Explain '+name,()=>{stepIndex=i},active,tint);
        const mx=x+24;
        if(i)box(mx-1,y-gap/2,2,h*.5-size/2-3+gap/2,ready?green:muted);
        if(i<N-1)box(mx-1,cy+size/2+3,2,h*.5-size/2-3+gap/2,Guide.complete(path[i+1][0])?green:muted);
        pic(icon,mx-size/2,cy-size/2,size,tint);
        text(name,x+47,cy-7,min(15,h*.37),white,(w-66)*.49);
        if(active&&!reduce&&!ready){
          const n=3+sin(performance.now()*.005)*2;
          box(x+1,cy-n,5,2*n,tint)
        }
        if(ready)pic('check',x+w-30,cy-8,16,green);
        else{
          const task=Guide.pendingAction(key);
          text(task||Guide.gate(row),x+w-10,cy-6,12,task?gold:tint,(w-66)*.50,1);
          if(km&&!task&&active)bar(x+47,y+h-5,w-57,d.explored/km,gold)
        }
      }
      const [key,km,name]=path[stepIndex],ready=Guide.complete(key);
      const left=Math.ceil((km-d.explored)*1000);
      const state=ready?'earned':Guide.pendingAction(key)||(
        km&&left>0&&Guide.gate(path[stepIndex]).includes(' / ')?T.fmt(left)+' m left':Guide.gate(path[stepIndex]));
      desc((stepIndex+1)+'/'+N+'  '+name,Guide.hints[key],state,ready?green:gold);
      const side=min(iw*.24,74);
      press('earlier','<',()=>{stepIndex=mod(stepIndex-1,N)},[ix,by,side,bh],cyan,false,'Previous milestone');
      press('goal','journey',()=>open(6),[ix+side+gap,by,iw-2*(side+gap),bh],gold,true,'Back to journey');
      press('later','>',()=>{stepIndex=mod(stepIndex+1,N)},[ix+iw-side,by,side,bh],cyan,false,'Next milestone')
    }else if(page===7){
      const [x,y,w,h]=slot(0,1),height=floor(h*.66);
      poster(x,y,w,height,tools,'champion','4 / 4  •  LEGEND');
      box(x,y+height,w,h-height,low);
      text('drive time',x+12,y+height+h*.17-7,14,white,w*.49);
      text(timeText(d.finishTime),x+w-12,y+height+h*.17-8,16,gold,w*.4,1);
      const optional=featured>=0&&!L.sponsor()&&C.stages();
      desc('Gold trim  •  #1',optional?sponsor.replace('+2 medals','+2 NG+ medals'):'NG+  •  '+(d.season===3?L.models[4]:'more tuning'),'',gold);
      if(optional){
        const cell=(iw-2*gap)/3;
        press('again','NG+',()=>open(3),[ix,by,cell,bh],lavender,false,'View seasons');
        press('sponsor','track',()=>{if(S.choose(featured))open(1)},[ix+cell+gap,by,cell,bh],cyan,false,'Track sponsor stage');
        press('cruise','drive on',go,[ix+2*(cell+gap),by,cell,bh],gold,true,'Keep driving')
      }else
      action('cruise','drive on',go,true,['again','NG+',()=>open(3),lavender,false,'View seasons'],'Keep driving')
    }else if(page===8){
      const offer=quote,parts=offer.levels.filter(Boolean).length;
      let row=0;
      offer.levels.forEach((levels,i)=>{
        if(!levels)return;
        const [x,y,w,h]=slot(row++,parts),size=min(22,h*.62);
        box(x,y,w,h,low);
        const tint=T.tints[T.tierFor(i,d.level[i]+levels)];
        pic(T.actions[i],x+10,y+(h-size)/2,size,tint);
        text(T.upgrades[i],x+size+20,y+h/2-7,14,white,w*.55);
        text('L'+d.level[i]+' > '+(d.level[i]+levels),x+w-11,y+h/2-7,14,tint,w*.31,1)
      });
      const failed=layout.flat&&T.notice.failed&&performance.now()<T.notice.until;
      desc(failed?T.notice.text:'+'+Math.round((offer.ratio-1)*100)+'% drive CR',
        offer.count+' upgrades  •  '+offer.price+' CR','',failed?pink:green);
      press('fitPack','fit build',()=>{
        if(offer!==quote)return;
        if(C.fitPack(offer)){
          open(6);
          T.notice.until=0;
          fitted={count:offer.count,rate:T.notice.text,nav:d.level[1]&&C.has('boost')}
        }else if(!T.notice.failed)open(6)
      },[ix,by,iw*.48,bh],green,true,'Fit team build');
      press('cancel','cancel',()=>open(6),[ix+iw*.5,by,iw*.5,bh],white,false,'Cancel team build');
      if(!tools.draw)buttons.at(-1).returnTo='setup'
    }else if(page===0){
      const jobs=[0,1,2].filter(i=>C.has(['jobs','photo','boost'][i]));
      for(const [j,i] of jobs.entries()){
        const R=slot(j,jobs.length),[u,v,a,b]=R,done=T.claimable(i),num=T.goal(i);
        const amount=i?floor(min(num,d.progress[i])):(floor(min(num,d.progress[i])*100)/100).toFixed(2);
        const name=['distance','postcards','boost'][i];
        tile(R,'job'+i,'Claim '+name,()=>T.claim(i),done,gold);
        const split=a*.63;
        text(name,u+12,v+b*.17,min(15,b*.25),white,split-14);
        text(amount+' / '+num+(i?'':' km'),u+12,v+b*.54,min(13,b*.23),muted,split-14);
        text(done?'claim':'+'+T.fmt(T.reward(i))+' CR',u+a-11,v+b*.17,min(14,b*.24),done?green:gold,a*.36,1);
        text('+1 bolt',u+a-11,v+b*.54,min(12,b*.22),muted,a*.35,1);
        bar(u+3,v+b-3,a-6,d.progress[i]/num)
      }
      if(!C.has('boost')){
        desc(T.fmt(d.bolts)+' bolts',T.claimable(0)?'tap distance for +1 bolt':d.bolts?'save bolts for Rookie':'drive to earn');
        action('drive','drive',go);return
      }
      const ready=d.charge>=100&&d.boost<=0&&!drive.pause;
      const balance=T.fmt(d.bolts)+' bolts'+(C.has('skills')?'  •  '+T.jobsDone()%3+'/3 skill':'');
      const multiplier='boost  '+T.dec(T.surge())+'x  •  '+T.duration()+'s';
      if(C.stages()){
        const list=rewards.list;
        const cell=(iw-2*gap)/3;
        desc(balance,list||multiplier);
        press('hint','goal',()=>open(6),[ix,by,cell,bh],cyan,false,'Next goal');
        press('all',list.length?(cell<86?'all':'collect all'):'none',()=>T.collectAll(),[ix+cell+gap,by,cell,bh],list.length?gold:muted,!!list.length,'Collect all');
        if(!tools.draw&&!list.length)buttons.at(-1).setAttribute('aria-disabled','true');
        press('boost',d.boost?Math.ceil(d.boost)+'s':ready?'boost':floor(d.charge)+'%',()=>T.boost(),[ix+2*(cell+gap),by,cell,bh],ready?green:muted,ready,'Boost');
        return
      }
      desc(balance,multiplier);
      action('boost',d.boost?'boost '+Math.ceil(d.boost)+'s':ready?'boost':'charging '+floor(d.charge)+'%',()=>T.boost(),ready,
        ['hint','next goal',()=>open(6),cyan,false,'Next goal'])
    }else if(page===1){
      for(let i=0;i<S.names.length;i++){
        const R=slot(i,4);
        tile(R,'stage'+i,'Track '+S.names[i],()=>S.choose(i),i===d.stage,cyan);
        progress(R,(i===featured?'+ ':'')+S.names[i],d.stageProgress[i],S.target(i),['map','camera','flag','garage'][i],i===d.stage?cyan:muted)
      }
      const i=d.stage;
      if(receipt)showStage();
      else desc(S.tasks[i]+'  •  '+d.finishes[i]+' clear',
        '+'+T.fmt(S.reward(i))+' CR  +'+S.bolts[i]+' bolts  +1 kit',
        i===featured&&!L.sponsor()?sponsor:L.extra()===3?'NG+ bonus  +3 medals':stageHint(),cyan);
      if(S.ready())action('claimStage','claim stage',()=>claimStage(i),true,null,'Claim stage');
      else action('driveStage','tracking  •  '+S.names[i],go,true,null,'Drive stage')
    }else if(page===2){
      const done=d.cup>=T.series.length,targets=T.targets(),goals=targets.slice(0,3).filter(t=>t[2]);
      goals.forEach(([label,have,need],i)=>{
        const R=slot(i,goals.length);
        box(...R,low);
        progress(R,label,have,need,['flag','camera','crew'][i],gold,done)
      });
      if(done){
        desc('legend  8/8','NG+  •  +2 medals');
        action('more','new season',()=>open(3),true,null,'Season goals');
        return
      }
      const ready=lights[2],fee=targets[3][2],price=targets[4][2];
      const pay='Pay '+T.fmt(price)+' CR + '+fee+(fee===1?' bolt':' bolts');
      const hint=()=>d.bolts<fee?(d.crate?'Cargo • need ':'Jobs: earn ')+(fee-d.bolts)+' more bolt'+(fee-d.bolts===1?'':'s'):
        d.wallet<price?'Earn '+T.fmt(Math.ceil(price-d.wallet))+' more CR':
        d.km<targets[0][2]?'Drive '+targets[0][2]+' km total':
        T.gallery()<targets[1][2]?'new photos • vary road or FM':d.trips<targets[2][2]?'Finish Crew trips':'Keep km, prints and trips';
      desc(T.series[d.cup]+' cup  •  '+C.cupGain()+' CR',pay,d.km<targets[0][2]&&C.has('pit')&&d.bolts>=fee&&d.wallet>=price?C.shortcut():hint());
      if(ready){
        action('cup','buy cup',()=>advance(T.promote),true,
          T.canPrestige()?['ng','NG+ ready',()=>open(3),lavender,true,'Season goals']:['hint','next goal',()=>open(6),cyan,false,'Next goal'],'Buy cup')
      }else{
        const need=missing(targets);
        let step=['Keep driving',go,'Back to road'];
        if(need===3)step=d.crate&&C.tab(3)?['View cargo',()=>visit(3),'View crew cargo']:['View jobs',()=>open(0),'View bolt jobs'];
        if(need===2&&C.tab(3))step=['View crew',()=>visit(3),'View crew trips'];
        if(need===1&&C.tab(6)){
          const current=d.station*10;
          const pair=d.cards.findIndex((_,i)=>{
            const id=(i+current)%d.cards.length;
            return !d.cards[id]&&C.scene(id%10)&&(C.tab(4)||id%10===drive.scene)&&
              (floor(id/10)===d.station||C.tab(4)&&C.tab(5)&&C.station(floor(id/10)))
          });
          if(pair>=0)step=['Find print',()=>visit(6,(pair+current)%d.cards.length),'Find missing print']
        }
        action('cupGuide',step[0],step[1],true,['cup','locked',()=>{},muted,false,'Buy cup'],step[2])
      }
      if(!tools.draw){
        const b=buttons.at(ready?-1:-2),describe=()=>b.setAttribute('aria-description',pay+'. '+hint()+'. '+C.cupGain()+' CR.');
        b.setAttribute('aria-disabled',!ready);
        if(!ready)buttons.at(-1).setAttribute('aria-description',hint());
        describe();
        b.addEventListener('focus',describe)
      }
    }else if(page===3){
      const unlocked=L.unlocked(),ready=T.canPrestige(),next=min(unlocked+1,L.models.length-1);
      const n=L.models.length,need=T.requiredCups(),head=slot(0,1);
      const [x,y,w,h]=head,rail=min(58,h*.32),high=h-rail-gap;
      const gift=C.gifts[d.season],song=ready?record():-1;
      if(song>=0)tile([x,y,w,high],'reviewSongs','Review permanent songs',()=>visit(5,song),false,green);
      else box(x,y,w,high,'#302541');
      const target=next,accent=paint[target];
      const unit=max(1,min(4,floor(min(w*.42/36,(high-7)/17))));
      const shift=10*(1-smooth(elapsed*3));
      badge(box,x+w*.75+shift,y+high*.46,unit,target,elapsed);
      text(song>=0?'songs >':unlocked<next?'next car':'season '+(d.season+2),x+10,y+high*.15,12,accent,w*.46);
      text(L.models[target],x+10,y+high*.45-4,min(18,high*.21),white,w*.46);
      text(ready?'ready  +'+medals(L.award()):d.cup+'/'+need+' cups',x+10,y+high*.76-4,12,ready?green:gold,w*.46);
      bar(x,y+high-3,w,d.cup/need,ready?green:lavender);
      for(let i=0;i<n;i++){
        const R=rows(i,1,n,offset+high+gap,rail),[u,v,a,b]=R;
        const lock=i>unlocked,current=d.model===i,co=lock?muted:paint[i];
        tile(R,'car'+i,(lock?'Locked ':'Drive ')+L.models[i],()=>{
          if(lock)T.show(L.models[i]+'  •  NG+ '+i,lavender);
          else if(L.select(i))nextCamera(0)
        },current,co);
        const mid=u+a/2,sz=min(17,b*.42);
        pic(lock?'lock':current?'check':'grip',mid-sz/2,v+b*.29-sz/2,sz,co);
        text(L.models[i].split(' ')[0],mid,v+b*.71-6,11,co,a-4,.5)
      }
      desc(gift?'NG+  •  '+gift:forecast(),
        L.models[d.model]+'  •  '+L.traits[d.model],ready?(song>=0?'Keep a song  '+T.songPrice(song)+' CR':T.credits()+' CR resets'):'',lavender);
      const tune=C.has('tune');
      pair('review',ready?'ascend':'view cups',ready?'Review New Game+':'View cup goals',()=>open(ready?5:2),
        tune?'perks':'drive',tune?'tune '+medals(d.medals):'drive',tune?'Legacy tuning':'Back to road',tune?()=>open(4):go,gold)
      if(ready)describeReset('review')
    }else if(page===4||page===11){
      const cost=L.cost(perk),maxed=d.perks[perk]>=L.limits[perk],ok=!maxed&&d.medals>=cost;
      const hint=perk===1&&!maxed?(T.reserveFull()?'Helps after NG+':'Away time and income rate'):'';
      const quote=medals(cost)+' • '+L.effect(perk)+' • '+hint+' permanent, no refund';
      if(page===4){
        for(let i=0;i<3;i++){
          const R=slot(i,3),[x,y,w,h]=R;
          const tint=T.rankTint(d.perks[i],L.limits[i]);
          tile(R,'perk'+i,'Select '+L.perks[i],()=>{perk=i},i===perk,tint);
          if(!tools.draw)buttons.at(-1).setAttribute('aria-description',L.effect(i));
          pic(['bolt','timer','crew'][i],x+10,y+h*.5-10,19,tint);
          text(L.perks[i]+' '+d.perks[i],x+37,y+h*.5-7,min(15,h*.32),white,w*.56-56);
          text(L.effect(i),x+w-9,y+h*.5-6,min(13,h*.29),gold,w*.42,1);
          bar(x+3,y+h-3,w-6,d.perks[i]/L.limits[i],tint)
        }
        desc(medals(d.medals),hint||'Permanent • no refund','',gold);
        press('back','back',()=>open(3),[ix,by,iw*.48,bh],white);
        press('upgrade',maxed?'MAX':(ok?'review ':'need ')+medals(cost),()=>{if(ok)open(11)},
          [ix+iw*.5,by,iw*.5,bh],ok?gold:muted,ok,'Upgrade '+L.perks[perk])
        if(!tools.draw){
          buttons.at(-1).setAttribute('aria-disabled',!ok);
          buttons.at(-1).setAttribute('aria-description',maxed?'Max level':quote)
        }
      }else{
        const [x,y,w,h]=slot(0,1);
        const center=x+w/2;
        box(x,y,w,h,low);
        pic(['bolt','timer','crew'][perk],center-14,y+h*.15,28,gold);
        text(L.perks[perk]+'  '+d.perks[perk]+' > '+(d.perks[perk]+1),center,y+h*.45,17,white,w-20,.5);
        text(L.effect(perk)+(hint?' • '+hint:''),center,y+h*.68,15,green,w-20,.5);
        desc('spend '+medals(L.cost(perk))+'?',T.stored?'permanent  •  no refund':'save failed  •  medals kept','',T.stored?gold:pink);
        confirm('train','upgrade',()=>{if(L.train(perk))open(4)},()=>open(4),'Confirm '+L.perks[perk],'Cancel tuning',gold)
        if(!tools.draw){
          buttons.at(-2).setAttribute('aria-description',quote);
          buttons.at(-1).returnTo='perk'+perk
        }
      }
    }else if(page===5){
      const [x,y,w,h]=slot(0,1),height=h*.38;
      const model=min(L.models.length-1,d.season+1);
      box(x,y,w,height,'#332742');
      badge(box,x+w*.76,y+height*.46,max(1,min(4,floor(min(w*.4/36,(height-6)/17)))),model,elapsed);
      text(L.models[model],x+10,y+height*.2,min(18,height*.28),paint[model],w*.51);
      text(medalSum(),x+10,y+height*.6,14,gold,w*.48);
      const song=record();
      const groups=[
        [green,'keep','cars, tuning, stars, album','XP, PBs, maps, FM, total CR'+(song<0?', songs':'')],
        [pink,'reset','wallet, parts, skills, cups, km','jobs, crew, shop, kits, bolts']
      ];
      groups.forEach(([c,label,a,b],i)=>{
        const [u,v,r,t]=rows(i,2,1,height+gap,h-height-gap);
        if(!i&&song>=0){
          tile([u,v,r,t],'reviewSongs','Review permanent songs',()=>visit(5,song),false,c,'#183539');
          text(label,u+9,v+t*.30-6,12,c,51);
          text('songs >',u+9,v+t*.70-6,12,c,51)
        }else{
          box(u,v,r,t,low);
          text(label,u+9,v+t*.5-6,12,c,51)
        }
        box(u,v,3,t,c);
        text(a,u+67,v+t*.30-6,12,white,r-75);
        text(b,u+67,v+t*.70-6,12,muted,r-75)
      });
      const reward=C.gifts[d.season];
      desc(reward?'keep  •  '+reward:forecast(),T.stored?'new season  •  no undo':'save failed  •  season kept','',T.stored?gold:pink);
      confirm('start','ascend',()=>{if(T.prestige()){nextCamera(0);go()}},()=>open(3),'Start New Game+','Cancel New Game+',green)
      describeReset('start')
    }else{
      const sure=page===10;
      const [x,y,w,h]=slot(0,1),center=x+w/2;
      box(x,y,w,h,'#332131');
      pic('close',center-12,y+h*.08,24,pink);
      text(sure?'ERASE ALL?':'reset progress',center,y+h*.32,18,pink,w-16,.5);
      text(sure?'all cars  •  all upgrades':'season '+(d.season+1)+'  •  '+T.fmt(d.earned)+' CR',center,y+h*.56,14,white,w-24,.5);
      text(sure?'album  •  medals  •  records':T.gallery()+' prints  •  '+medals(d.medals),center,y+h*.76,13,white,w-24,.5);
      desc(T.stored?(sure?'cannot be undone':'includes NG+ and Rally'):'save failed  •  progress kept',
        'only preferences stay','',pink);
      const leave=()=>visit(7);
      if(!sure)pair('reviewReset','review reset','Review full reset',()=>open(10),
        'cancel','cancel','Cancel reset',leave,white);
      else confirm('erase','erase all',()=>{
        if(T.reset()){nextCamera(0);go()}
      },leave,'Erase all progression','Cancel erase')
    }
  }
  return {draw,open,signature,received:()=>page===6&&banked?.amounts===Trip.notice.text,title:()=>titles[page]};
})();
