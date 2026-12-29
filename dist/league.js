'use strict';
// The roadbook opens at the next decision. Its canvas and accessible buttons
// share rectangles. A reset always needs a separate, explicit review.
const League=(()=>{
  let banked,fitted,stageReceipt,page=6,perk=0,quote=null,entered=0,stepIndex=0;
  const titles=['tasks','stages','milestones','ascension','tuning','ascend?','quests','finish','team build','reset','erase?','upgrade?','unlocks'];
  function open(index=6){
    // Keep the offer stable through redraws, auto-purchases and rotation.
    banked=fitted=stageReceipt=null;
    quote=index===8?Trip.career.pack():null;
    page=index===8&&!quote?6:index;entered=performance.now();
    if(index===12)stepIndex=Guide.pathStart();
    if(index!==11&&index!==4)perk=0
  }
  function record(){
    return Trip.career.tab(5)?Radio.tracks.findIndex((_,i)=>Trip.songPrice(i)<=Trip.data.wallet&&!Trip.ownsSong(i)):-1
  }
  const delivered=()=>page===6&&banked?.cargo&&banked.cargo===Trip.notice.reward&&performance.now()-banked.cargo.at<1600;
  function signature(){
    const C=Trip.career,goal=page===6&&C.quest(),id=goal?.id;
    // The live menu may cross a price or payback threshold before review.
    const offer=goal?.offer;
    const f=offer&&C.clubForecast(offer);
    return [page,!!delivered(),goal?.action,!!goal?.repair,goal?.print,id==='plus'&&goal.next,offer?.price,f?.saveFirst,!!f?.torque,Trip.legacy.tier(),id==='finish'&&C.nextStar(),!!fitted,page===3&&record(),Trip.data.cup,C.stages(),Trip.data.medals,C.done(),C.has('cups'),C.has('boost'),C.has('photo'),C.has('ascend'),C.has('rally'),page===2&&C.missing(Trip.targets()),page===2&&Trip.gallery(),id,id==='scenic'&&Trip.visible(),id==='service'&&Service.recommend(),page===0&&Trip.data.charge>=100&&Trip.data.boost<=0,Trip.data.cut].join('.')
  }
  // Use the actual road panorama and chassis. A slow drift stops on reduced motion.
  function poster(x,y,w,h,{draw,box,text},title,caption,model=Trip.data.model,scenic=false,scene=drive.scene){
    if(!draw)return;
    const t=reduce?0:performance.now()/1000;
    if(scenic)routeCard(scene,x,y,w,h);
    else panorama(drive.scene,x,y,w,h,sin(t*.18));
    const shade=ui.createLinearGradient(x,y,x+w,y);
    shade.addColorStop(0,'#120d25');shade.addColorStop(.58,'#120d25ba');shade.addColorStop(1,'#120d2511');
    box(x,y,w,h,shade);
    box(x,y+h*.76,w,h*.24,'#140f27ab');
    const dash=w/9;
    for(let i=0;i<9;i++)box(x+((i+t*1.5)%9)*dash,y+h*.83,dash*.44,2,'#ffd48577');
    badge(box,x+w*.79,y+h*.59,max(1,floor(min(w*.01,h/25))),model,t);
    text(caption,x+10,y+h*.18,12,gold,scenic?w-20:w*.59);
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
  const reviewing=()=>page===5||page>=9;
  function draw(layout,tools){
    const {X,top,mw,mh,ix,iy,iw}=layout;
    const {rows,gap,box,pic,text,tile,bar,press,desc,action,by,bh,visit,go,muted,low}=tools;
    const T=Trip,d=T.data,S=T.stages,L=T.legacy,C=T.career;
    const review=reviewing();
    const strip=44,offset=review?0:strip+gap;
    const slot=(i,n,columns=1)=>rows(i,n,columns,0,mh-offset);
    const rewards=C.rewards();
    const lights=[rewards.jobs,rewards.kits,T.eligible()];
    const accents=[gold,cyan,green,lavender];
    const medals=n=>n+(n===1?' Diamond':' Diamonds');
    // Pixel-cut reflections echo the mountain silhouette in the rear window.
    function night(x,y,w,h){
      if(!tools.draw)return;
      box(x,y,w,h,'#161c38');
      for(let i=0;i<12;i++){
        const rise=floor(h*(.08+.11*(1+sin(i*2.1))));
        const u=x+floor(i*w/12);
        box(u,y+h-rise,Math.ceil(w/12),rise,i%2?'#2b3259':'#243151');
        const light=reduce?1:1+sin(elapsed*2+i);
        box(u+4,y+4+floor(h*.46*((i*7)%11)/11),1+floor(light),2,light>1?cyan:'#7873ae')
      }
      box(x,y+h-3,w,3,'#446b98')
    }
    function forecast(){
      const now=L.careerFactor(d.season).toFixed(2),next=L.forecast().toFixed(2);
      return 'Career CR  '+(now===next?'':now+'× > ')+next+'×'
    }
    const benefits=()=> '+'+L.support(d.trophies+d.cup)+' base CR/s  •  2x away km';
    function describeReset(id){
      const b=controlById(id),award=L.award();
      if(!b||b.award===award&&b.level===L.tier())return;
      b.award=award;b.level=L.tier();
      b.setAttribute('aria-description',forecast()+' before car and part bonuses. '+d.medals+' held plus '+award+' on ascension gives '+medals(d.medals+award)+'. '+L.prizes().map(([name,n])=>name+' +'+n).join(', ')+'. '+benefits()+'. Resets wallet and skills, parts, tasks, crew, kits, bolts, Cups, workshop XP, routes, FM and print progress. Keeps Diamonds, permanent upgrades, cars, purchased songs, photos and records. No undo.')
    }
    const tourHint=()=>L.nextStop()!==L.nextTour()?'Earn '+T.fmt(Math.ceil(L.nextStop()-d.tourCR))+' CR for a stronger reset':L.nextTour()?'Earn '+T.fmt(Math.ceil(L.nextTour()-d.tourCR))+' CR for +1 NG+ Diamond':
      'Season CR  +'+medals(L.tourBonus())+' included';
    function stretch(x,y,w,h){
      if(featured<0)return poster(x,y,w,h,tools,'champion','8/8  •  +'+medals(L.award()));
      night(x,y,w,h);
      const goal=L.nextStop(),tier=L.tier(),mid=x+w/2,training=S.training();
      const activated=T.notice.training&&performance.now()<T.notice.until;
      const font=min(14,h*.16);
      if(goal&&tier>=1){
        text('Leg '+(L.tourBonus()+1)+'  '+L.step()%5+'/5',x+7,y+h*.04,font,cyan,w*.39);
        text(T.fmt(L.nextTour())+' CR  +1',x+w-24,y+h*.04,font,gold,w*.43,1);
        pic('diamond',x+w-21,y+h*.02,min(16,h*.21),cyan)
      }else text(activated?'Reward earned':training?'Champion  •  '+S.driveFactor().toFixed(1)+'× drive CR':'Champion  •  '+(goal?'Checkpoint '+L.step()+'/5':tier>d.tourBest?'First-time bonus':'All goals met'),mid,y+h*.04,font,gold,w-10,.5);
      if(!goal){
        const size=min(44,h*.48);
        pic('diamond',x+w*.06,y+h*.35,size,cyan);
        text('+'+medals(L.award()),mid,y+h*.32,min(20,h*.23),cyan,w*.55,.5);
        text(forecast(),mid,y+h*.67,font,white,w*.69,.5);
        return
      }
      const left=T.fmt(Math.ceil(goal-d.tourCR));
      text(activated?T.notice.training:training?(3-S.count()%3)+' stage'+(S.count()%3===2?'':'s')+' > '+S.nextSet():left+' CR to go',mid,y+h*.24,min(24,h*.24),white,w-18,.5);
      text(training?left+' CR to '+L.forecast(L.nextTier()).toFixed(2)+'× reset':'Reset now '+L.forecast(tier).toFixed(2)+'× • later '+L.forecast(L.nextTier()).toFixed(2)+'×',mid,y+h*.55,font,gold,w-12,.5);
      text('Ascend now  +'+medals(L.award()),mid,y+h*.76,font,cyan,w-12,.5);
      const total=training?3:5,reached=training?S.count()%3:L.step()%5;
      const pitch=(w+4)/total;
      for(let i=0;i<total;i++){
        const u=x+i*pitch,done=i<reached;
        bar(u,y+h-4,pitch-4,done?1:i===reached?training?d.stageProgress[d.stage]/S.target(d.stage):L.fraction():0,done?cyan:gold);
        if(done&&i===reached-1&&!reduce&&elapsed<.8){
          const k=elapsed/.8;
          box(u+(pitch-4)*k,y+h-6,3,6,white)
        }
      }
    }
    function checkpoint(){
      const y=layout.iy,h=by-y-4,i=L.step()%5,first=L.tier()>d.tourBest;
      if(h<44)return desc(first?'First-time bonus':'Away CR counts','Diamond at '+T.fmt(L.nextTour())+' CR','',gold);
      night(ix,y,iw,h);
      const a=ix+20,b=ix+iw-16,v=y+h*.69;
      text(first?'New best':'Away CR',ix+6,y+4,12,cyan,iw*.5-18);
      text(T.fmt(L.nextTour())+' CR +1',ix+iw-25,y+4,12,white,iw*.5-22,1);
      pic('diamond',ix+iw-20,y+2,16,cyan);
      box(a,v,b-a,2,'#6578a6');
      for(let j=1;j<=5;j++){
        const u=a+(b-a)*j/5;
        box(u-4,v-4,9,9,'#161c38');
        box(u-2,v-2,5,5,j<=i?cyan:j===i+1?gold:muted)
      }
      const position=(i+L.fraction())/5;
      const progress=reduce?1:smooth(elapsed*1.4);
      badge(box,a+(b-a)*position*progress,v-4,1,d.model,reduce?0:min(.72,elapsed))
    }
    function scenic(i){
      const y=layout.iy,h=by-y-4,w=Math.min(iw*.39,h*1.9);
      const name=drive.places[i],task=C.routeTask(i);
      tile([ix,y,iw,h],'scenic','Preview '+name,()=>visit(4,i),false,cyan,'#162239');
      if(!tools.draw){
        const link=buttons.at(-1);
        const describe=()=>{const t=C.routeTask(i);link.setAttribute('aria-description',t.label+' for '+t.detail+'. Preview only.')};
        describe();link.addEventListener('focus',describe);
        return
      }
      routeCard(i,ix,y,w,h);
      box(ix,y+h-3,iw*(reduce?1:smooth(elapsed*1.8)),3,cyan);
      const drift=reduce?0:1-smooth(elapsed*1.5);
      badge(box,ix+w*(.53-.18*drift),y+h*.72,1,d.model,reduce?0:min(.67,elapsed));
      const left=ix+w+7,span=iw-w-12;
      text(name+' >',left,y+h*.12,min(16,h*.3),cyan,span);
      text(task.label.replace(' here','')+' > '+task.detail,left,y+h*.59,min(13,h*.25),white,span)
    }
    const stageHint=()=>{
      const n=3-S.count()%3;
      return n+(n===1?' stage':' stages')+' for +1 NG+ Diamond'
    };
    const featured=L.featured();
    const sponsor=featured<0?'':L.sponsor()?'sponsor clear  +2 Diamonds':
      S.names[featured]+'  '+d.finishes[featured]+'/2 clears  •  +2 Diamonds';
    const collect=fn=>{
      const points=T.availablePoints();
      if(!fn())return;
      const n=T.availablePoints()-points,stars=n>0?'+'+n+' Skill star'+(n===1?'':'s'):'';
      banked={bank:T.notice.bank,amounts:T.notice.text,cup:d.cup,until:T.notice.until,at:performance.now(),stars};
      if(stars)$('receipt').textContent+='. '+stars
    };
    const payout=()=> '+'+T.fmt(T.quoteAll())+' CR  +'+T.fmt(rewards.bolts)+(rewards.bolts===1?' bolt':' bolts')+(rewards.kits?'  +'+rewards.kits+(rewards.kits===1?' kit':' kits'):'');
    const nav=['Tasks','Rally stages','Milestones','New Game+'];
    const visible=[6,0,2,1,3].filter(i=>i===6||C.has(['jobs','stages','cups','ascend'][i]));
    // Keep the same three career destinations under the thumb. Give
    // Milestones more room and introduce later activities only at unlock.
    const weights=[1,1,1.48,.92,0,0,1.08];
    const tw=(mw+3)/visible.reduce((sum,i)=>sum+weights[i],0);
    let left=X;
    if(!review)for(const i of visible){
      const target=[left,layout.dock?layout.y+layout.H-layout.pad-strip:top+mh-strip,tw*weights[i]-3,strip],active=i===(page>=6?6:min(page,3));
      left+=tw*weights[i];
      tile(target,'league'+i,nav[i]||'Quests',()=>open(i),false,gold,active?'#362945':'#1c1a31');
      text(i===1?'Stages':i===3?'NG+':nav[i]||'Quests',left-tw*weights[i]/2-1,target[1]+strip/2-6,13,active?gold:muted,target[2]-5,.5);
      if(active)box(target[0],target[1]+strip-3,target[2],3,gold);
      if(!tools.draw){
        const link=buttons.at(-1);
        if(active)link.setAttribute('aria-current','page');
        link.setAttribute('aria-description',(['Repeat for credits and bolts','Complete driving challenges','Cups won and next entry requirements','Preview your next season'][i]||'Follow the next career objective'))
      }
      if(!active&&lights[i])box(target[0]+target[2]-7,target[1]+2,4,4,accents[i]);
    }
    const elapsed=reduce?2:max(0,(performance.now()-entered)/1000);
    // Primary actions live on the right. Reviews move the irreversible
    // action to the left, so a second tap in place always cancels.
    function confirm(id,label,ok,back,title,cancel,color=pink){
      press(id,label,ok,[ix,by,iw*.47,bh],color,false,title);
      press('cancel','cancel',back,[ix+iw*.49,by,iw*.51,bh],white,true,cancel)
    }
    function pair(id,label,title,fn,other,side,name,back,c){
      if(other)press(other,side,back,[ix,by,iw*.48,bh],c,false,name);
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
      const club=d.cup===1;
      fn();
      if(club&&d.cup===2&&C.quest().id==='practice')open();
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
      poster(x,y,w,h,tools,'1 km test','+'+fitted.count+' levels  •  '+(fitted.speed===T.cruiseSpeed()?'':fitted.speed+' > ')+T.cruiseSpeed()+' km/h');
      const next=!C.has('builds')&&C.clubForecast()&&C.nextTune();
      desc(fitted.rate,next>d.wallet&&next<T.targets()[4][2]?'Next tune at '+T.fmt(next)+' CR':fitted.nav?d.charge>=100&&!d.boost?'Cruise or Boost, then tap Bend':'Cruise or tap Bend for CR':'Cruise or tap to accelerate','',green);
      action('drive','Test drive 1 km',()=>{T.fitted.lap=null;T.fitted.test={km:0,cr:0};go()},true,null,'Test drive • '+fitted.rate)
    }else if(page===6&&d.cup===8&&C.done()&&featured>=0&&C.stages()){
      // A completed tour stays complete. Both offers open a preview before any spend.
      const [x,y,w,h]=slot(0,1),row=min(60,max(44,h*.37));
      const pending=S.pending(),proto=d.season===3,track=!L.sponsor();
      const previewLabel=proto?'Proto  •  '+L.traits[4]+' >':'Preview reset >';
      const ready=pending>=0,more=L.extra()<3,offer=!ready&&S.offer();
      const tracking=featured===d.stage;
      if(ready){
        const amount=T.fmt(S.reward(pending))+' CR + '+S.bolts[pending]+' bolts + 1 kit';
        const headline=receipt?T.notice.text:track&&pending===featured&&!more?(d.finishes[featured]?'Sponsor  +2 on reset':'Sponsor  1/2'):more&&S.count()%3===2?S.nextSet()+' +1 NG+ Diamond':'Stage complete';
        poster(x,y,w,h-row-gap,tools,S.names[pending],headline,d.model,true);
        press('claimStage','Collect '+amount,()=>claimStage(pending),[x,y+h-row,w,row],green,true,'Claim stage');
        if(!tools.draw)describeLast(S.names[pending]+'. '+headline+'. '+amount)
      }else if(offer){
        const a=h-row-gap,mid=x+w/2;
        night(x,y,w,a);
        text(tracking?'Sponsor  '+offer.done+'/2 stages':offer.ratio?'Track to resume':'Track to start',mid,y+a*.06,13,cyan,w-10,.5);
        const reward=T.notice.training&&performance.now()<T.notice.until;
        text(reward?T.notice.training:offer.left+(tracking?' left':' for sponsor'),mid,y+a*.29,min(22,a*.23),white,w-12,.5);
        pic('diamond',x+6,y+a*.65-2,16,cyan);
        text(L.award()+' now • '+offer.prize+' after sponsor',mid+9,y+a*.65,14,gold,w-34,.5);
        for(let i=0;i<2;i++)bar(x+i*(w+4)/2,y+a-5,(w-4)/2,2*offer.ratio-i,cyan)
      }else stretch(x,y,w,h-row-gap);
      const cruising=track&&d.stage!==featured&&L.nextStop();
      const resume=!track&&d.stage!==0;
      const road=pending<0&&(cruising||!track)&&L.nextStop()&&L.tourBonus()?C.nextStar():-1;
      const star=road<0&&pending<0&&!track?C.nextStar():-1;
      const history=min(93,iw*.29);
      const secondary=(id,label,name,R,fn)=>{
        tile(R,id,name,fn,false,cyan,'#1c1a31');
        text(label,R[0]+R[2]/2,R[1]+R[3]/2-6,13,white,R[2]-6,.5)
      };
      if(!ready)secondary('again',offer?(proto?'Preview reset • Proto >':'Preview reset >'):previewLabel,proto?'Preview Proto':'View seasons',[x,y+h-row,w,row],()=>open(3));
      const sponsorBox=[ix+history+gap,by,iw-history-gap,bh];
      const stageAction=()=>{
        if(star>=0)return visit(4,star);
        if(!track&&!resume)return RallyUI.open();
        if(S.choose(resume?0:featured))open(1)
      };
      if(track){
        const [u,v,a,b]=sponsorBox;
        const primary=!ready&&road<0;
        tile(sponsorBox,'sponsor','Track sponsor stage',stageAction,false,cyan,primary?'#21414b':'#28223b');
        const pulse=reduce?0:sin(min(1,elapsed)*Math.PI)**2;
        if(primary)box(u,v,3+3*pulse,b,cyan);
        text((d.stage===featured?'View ':'Track ')+S.names[featured]+' >',u+10,v+b*.27-6,13,primary?cyan:white,a-16);
        text(offer?'Bonus  +2':'Sponsor '+d.finishes[featured]+'/2  +2',u+10,v+b*.72-6,12,gold,a-39);
        pic('diamond',u+a-22,v+b*.71-7,14,cyan);
        if(!tools.draw)describeLast(sponsor+' on ascension. '+S.tasks[featured]+(offer?'. '+offer.left+' left. '+medals(L.award())+' now, '+medals(offer.prize)+' with sponsor':''))
      }else press('sponsor',star>=0?'route star':resume?'long road':'rally >',stageAction,sponsorBox,cyan,!ready&&star>=0,
        star>=0?'Preview '+drive.places[star]:resume?'Track Long Road':'Browse rally courses');
      if(ready){
        const height=by-layout.iy-4;
        tile([ix,layout.iy,iw,height],'again',proto?'Preview Proto':'View seasons',()=>open(3),false,cyan,'#1c1a31');
        text(previewLabel,ix+iw/2,layout.iy+height*.27-6,13,white,iw-12,.5);
        text('+'+medals(L.award())+' on reset',ix+iw/2,layout.iy+height*.72-6,12,cyan,iw-12,.5)
      }
      else if(receipt)showStage();
      else if(offer)desc(S.tasks[featured],tracking?offer.title+' this stage':S.target(featured)+' '+['km','shots','wins','repairs'][featured]+' per stage','',cyan);
      else if(road>=0)scenic(road);
      else if(star>=0)desc(drive.places[star]+'  •  '+C.routeTask(star).label,C.routeTask(star).detail,'',cyan);
      else if(cruising)checkpoint();
      else if(!track&&more){
        const i=d.stage;
        desc(S.names[i]+'  '+floor(d.stageProgress[i])+'/'+S.target(i)+(i?'':' km'),stageHint(),'',gold)
      }else if(!track&&L.nextStop())checkpoint();
      else desc(track?'Sponsor':L.nextTour()?'Away CR counts too':'Earnings complete',
        track?sponsor.replace('+2 Diamonds','+2 NG+ Diamonds'):tourHint(),'',gold);
      if(!tools.draw){
        const preview=controlById('again'),describe=()=>preview.setAttribute('aria-description',
          (proto?'Proto: '+L.traits[4]+'. ':'')+medals(L.award())+' on ascension. '+forecast()+'. '+(L.nextTour()?tourHint()+' and '+L.forecast(L.nextTier()).toFixed(2)+'× career CR. ':'')+(L.tier()>d.tourBest?'First-time bonus included. ':'')+(L.nextTour()?'Checkpoint '+L.step()%5+' of 5. Away income counts. One Diamond at '+T.fmt(L.nextTour())+' CR. ':'')+(track?sponsor:more?stageHint():''));
        describe();preview.addEventListener('focus',describe)
      }
      secondary('goal','Finish','view finish',[ix,by,history,bh],()=>open(7));

    }else if(page===6){
      // Keep the destination in view while the next action changes.
      const g=C.quest(),[x,y,w,h]=slot(0,1);
      if(g.id==='practice'){
        const track=Rally.tracks[0],high=floor(h*.51);
        poster(x,y,w,high,tools,track.name,'Club  •  Rally unlocked',d.model,true,track.scene);
        if(tools.draw)RallyUI.route(0,x,y+high,w,h-high,track.color);
        desc(g.hint+'  •  Red Mesa',g.next+'  •  '+track.limit+'s','',green);
        action('rally-unlock',g.action,g.run);
        if(!tools.draw)describeLast(track.name+'. '+g.next+'. '+track.limit+'s. '+g.hint+' and Red Mesa.');
        return
      }
      const build=g.offer;
      const outlook=build&&C.clubForecast(build);
      const compare=outlook?.tuned&&outlook.gap>0&&!outlook.saveFirst;
      const high=g.id==='plus'&&h<100?44:floor(h*(compare?.35:.45));
      const next=g.id==='plus',cup=T.series[d.cup],target=T.targets();
      const bank=g.id==='bank';
      const fee=target[3][2],held=d.bolts;
      const received=banked&&banked.cup===d.cup&&!bank;
      const early=!d.season&&d.cup<2;
      const path=[x,y,w,high];
      tile(path,'path','Unlock guide',()=>open(12),false,cyan);
      const title=cup?cup+' cup':C.done()?'champion':'All cups won';
      const details=cup?cup+' requirements':'All milestones';
      const price=T.fmt(target[4][2])+' CR + '+fee+(fee===1?' bolt':' bolts');
      poster(x,y,w,high,tools,title,next&&cup?'+'+medals(g.extra):compare?T.credits()+' / '+T.fmt(target[4][2])+' CR':cup?(early&&g.id!=='cup'?'Next milestone':price):C.chapters[C.chapter()],d.model,true);
      pic('next',x+w-19,y+5,13,white);
      const base=y+high,space=h-high;
      box(x,base,w,space,low);
      const size=min(18,space*.26);
      if(delivered()){
        const r=banked.cargo;
        tile([ix,by,iw,bh],'banked','Cargo added to balance',()=>{});
        if(!tools.draw)buttons.at(-1).setAttribute('aria-disabled','true');
        text(T.notice.text,x+10,base+space*.18,size,green,w-20);
        text('Club  •  '+held+' / '+fee+' bolts held',x+10,base+space*.54,14,white,w-20);
        desc('Cargo collected',g.title+' next','',green);
        for(let j=0;j<fee;j++)pic('nut',ix+iw/2+(j-1)*32-10,by+bh/2-10-(reduce?0:6*sin(Math.PI*clamp((performance.now()-r.at-j*90)/450))),20,j<held?gold:muted);
        return
      }
      // Project the claim on a temporary target table. Held totals stay real.
      if(bank){
        target[3][1]+=rewards.bolts;
        target[4][1]+=T.quoteAll()
      }
      const gapToCup=C.missing(target);
      const need=!cup?'All cups won':gapToCup===undefined?'Entry ready':T.fmt(Math.ceil(target[gapToCup][2]-target[gapToCup][1]))+' more '+target[gapToCup][0];
      const help=next&&g.next,review=()=>T.fuelFactor()<1?Pit.open():visit(0,0);
      if(bank||received){
        const amounts=bank?payout():banked.amounts;
        const line=bank?rewards.list:banked.stars||banked.bank?.line||'Added to your balance';
        const outcome=T.notice.failed&&performance.now()<T.notice.until?T.notice.text:'After collection • '+need;
        const lift=reduce?0:bank?(elapsed<3?sin(elapsed*6)*2:0):6*sin(Math.PI*clamp((performance.now()-banked.at)/540));
        pic(bank?'jobs':'check',x+10,base+space*.14-lift,size,green);
        text(line,x+size+17,base+space*.13,13,white,w-size-26);
        text(amounts,x+10,base+space*.52-(bank?0:lift),size,green,w-20);
        const [,have,goal]=target[gapToCup??3];
        if(cup)bar(x+10,y+h-6,w-20,bank?held/fee:have/goal,cyan);
        desc(bank?T.fmt(held)+(cup?' / '+fee:'')+' bolts held':need,bank?outcome:cup?cup+' cup  •  '+C.cupGain()+' CR':'', '',cyan);
        if(bank){
          action('all','Collect all',()=>collect(T.collectAll),true,null,'Collect all');
          if(!tools.draw)describeLast(line+'. '+amounts+'. '+held+' bolts held. '+outcome)
        }else{
          action('goal',help||details,help?review:()=>open(2),true,null,help||details);
          if(!tools.draw)describeLast(need)
        }
        return
      }
      if(next){
        if(!cup){
          text('Ascend to '+C.chapters[min(3,d.season+1)],x+w/2,base+space*.4,size,green,w-20,.5);
          desc(medals(L.award()),'World title in World Tour');
          action('goal','Preview NG+',()=>open(3),true,null,'ascension');
          return
        }
        const photo=g.print>=0,road=g.print%10,fm=floor(g.print/10);
        text(photo?drive.places[road]+'  •  '+T.stations[fm]:g.have<g.need?T.fmt(g.have)+' / '+T.fmt(g.need)+' '+g.unit:need,x+w/2,base+space*.25-7,size,white,w-20,.5);
        bar(x+12,base+space*.63,w-24,g.have/g.need,cyan);
        const link=help|| (photo?'Drive for print':g.repair?'Repair • cut 20%':details);
        action('continue',link,help?review:photo?()=>{if(T.frameShot(road,fm))go()}:g.repair?()=>Pit.open(Service.recommend()):()=>open(2));
        return
      }
      if(compare){
        const {rate,torque,gap,tuned}=outlook,cruiseSeconds=gap/rate;
        const lines=[['No spend',cruiseSeconds,white,Math.round(rate*60)]];
        if(torque)lines.push(['Torque  1 star',gap/torque,lavender,Math.round(torque*60)]);
        lines.push(['Tune  '+build.price+' CR',(gap+build.price)/tuned,cyan,outlook.net]);
        const heading=min(21,space*.22),step=(space-heading)/lines.length,peak=max(1,...lines.map(row=>row[1]));
        text(T.fmt(target[4][2])+' CR at these rates',x+8,base+3,min(13,heading*.7),gold,w-16);
        const reveal=reduce?1:smooth(min(1,elapsed*2.8));
        const amount=n=>Math.ceil(n/60)+' min';
        lines.forEach(([label,value,tint],i)=>{
          const v=base+heading+i*step,font=min(14,step*.54);
          text(label,x+8,v+step*.35-font/2,font,tint,w*.56);
          text(amount(value),x+w-8,v+step*.35-font/2,font,tint,w*.36,1);
          bar(x+8,v+step-5,w-16,clamp(value/peak)*reveal,tint)
        });
        desc('Tune pays back in '+Math.ceil(outlook.payback)+'s',torque?'Torque stacks with tuning':'Tune cost included','',cyan);
        const side=torque?['goal','Torque >',()=>visit(1,0),lavender,false,'view skills']:null;
        action('setup','Review tune',()=>open(8),true,side,g.id==='skill'?'Review tune-up':g.action);
        {
          const note='Net CR in one minute and estimated time to '+cup+' funds at cruise including tune cost. '+lines.map(([name,n,,net])=>name+': '+(net>0?'+':'')+net+' CR, '+amount(n)).join('. ');
          const setup=controlById('setup');
          if(setup&&setup.getAttribute?.('aria-description')!==note){
            setup.setAttribute('aria-description',note);
            if(side)controlById('goal')?.setAttribute('aria-description',note+'. Torque is fixed until ascension or new game.')
          }
        }
        return
      }
      const frac=g.need?clamp(g.have/g.need):1;
      pic(Guide.symbol(g.id),x+10,base+space*.12,size,cyan);
      text(g.id==='cup'?'Entry ready':g.title,x+size+18,base+space*.12,size,white,w-size-26);
      const value=g.unit==='km'?floor(min(g.have,g.need)*10)/10:g.unit==='L'?T.litres(g.have):T.fmt(min(g.have,g.need));
      text(g.id==='cup'?'Keep prints, trips and km':value+' / '+(g.unit==='km'?g.need:T.fmt(g.need))+' '+g.unit,x+10,base+space*.52,14,green,w-20);
      if(d.cup===1&&g.unit==='bolts held'){
        const pop=reduce?0:5*sin(Math.PI*clamp((performance.now()-T.notice.reward?.at)/540)||0);
        for(let j=0;j<fee;j++)pic('nut',x+w-26-(fee-j-1)*20,base+space*.52-(j===held-1?pop:0),14,j<held?gold:muted);
        if(d.run===0&&!d.crate)bar(x+10,y+h-7,w-20,1-d.left/T.journeyTime(0),cyan)
      }else bar(x+10,y+h-7,w-20,frac,green);
      if(g.id==='skill'&&build&&!outlook){
        desc(build.price+' CR  •  +'+Math.round((build.ratio-1)*100)+'% income','Or 1 Skill star for Torque','',cyan);
        action('setup','review tune',()=>open(8),true,['goal','skills',()=>g.run(visit),cyan,false,g.action],'Review tune-up');
        return
      }
      const side=g.id.startsWith('print')&&(T.notice.camera?.first||d.cup===1&&T.gallery()===1)&&!T.autoPeriod()&&C.part(2)?
        ['optionalCamera','Auto photos',()=>visit(0,2),cyan,false,'view dash cam']:
        d.cup===8&&C.done()&&g.id!=='finish'?['podium','finish',()=>open(7),gold,false,'Career finish']:
        null;
      const recon=d.run===0&&d.cup===1&&!d.crate&&g.id!=='trips';
      const tip=layout.flat&&T.notice.failed&&performance.now()<T.notice.until?T.notice.text:recon?'Recon  •  '+timeText(Math.ceil(d.left))+'  •  2 bolts pending':receipt?T.notice.text:g.next;
      desc(g.id==='cup'?'Pay entry fee for '+C.cupGain()+' CR':g.hint,g.id==='send'&&!receipt&&!recon?'':tip,'',cyan);
      if(g.action)action(g.id==='cup'?'entryFee':g.id==='send'?'dispatch':'goal',g.action,g.id==='stage'?()=>claimStage(d.stage):()=>advance(()=>{
        if(g.run(visit,open,go)&&g.id==='collect'&&d.cup===1)banked={cargo:T.notice.reward}
      }),true,side);
      if(g.action&&(g.unit==='bolts held'||g.id==='rookie')&&!tools.draw)describeLast(g.hint+'. '+T.fmt(g.have)+' of '+g.need+' '+g.unit+'. '+g.next)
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
      press('goal','quests',()=>open(6),[ix+side+gap,by,iw-2*(side+gap),bh],gold,true,'Back to quests');
      press('later','>',()=>{stepIndex=mod(stepIndex+1,N)},[ix+iw-side,by,side,bh],cyan,false,'Next milestone')
    }else if(page===7){
      const [x,y,w,h]=slot(0,1),height=floor(h*.66);
      stretch(x,y,w,height);
      box(x,y+height,w,h-height,low);
      text('Champion time',x+12,y+height+h*.17-7,14,white,w*.49);
      text(timeText(d.finishTime),x+w-12,y+height+h*.17-8,16,gold,w*.4,1);
      const optional=featured>=0&&!L.sponsor()&&C.stages();
      desc('Gold trim  •  #1',optional?sponsor.replace('+2 Diamonds','+2 NG+ Diamonds'):'NG+  •  '+(d.season===3?L.models[4]:'more tuning'),'',gold);
      if(optional)pair('sponsor','Track sponsor','Track sponsor stage',()=>{if(S.choose(featured))open(1)},
        'again','Ascension','View seasons',()=>open(3),lavender);
      else action('again','View ascension',()=>open(3),true,null,'View seasons')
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
      const f=C.clubForecast(offer);
      const summary=f?.tuned?T.dec(f.rate)+' > '+T.dec(f.tuned)+' CR/s at cruise':'';
      const cost=summary?offer.price+' CR  •  '+(f.saveFirst?'Save for '+(d.cup===1?'Club':'Touring')+' first':'pays back in '+Math.ceil(f.payback)+'s'):'';
      if(summary)desc(failed?T.notice.text:summary,cost,'',failed?pink:green);
      else desc(failed?T.notice.text:'+'+Math.round((offer.ratio-1)*100)+'% drive CR',
        offer.count+' upgrades  •  '+offer.price+' CR','',failed?pink:green);
      press('fitPack','fit build',()=>{
        if(offer!==quote)return;
        const speed=T.cruiseSpeed();
        if(C.fitPack(offer)){
          open(6);
          T.notice.until=0;
          fitted={speed,count:offer.count,rate:T.notice.text,nav:d.level[1]&&C.has('boost')}
        }else if(!T.notice.failed)open(6)
      },[ix,by,iw*.48,bh],green,true,'Fit team build');
      if(offer&&f){
        const fit=controlById('fitPack');
        const note=summary?summary+'. '+cost:'Review the changed car before fitting.';
        if(fit&&fit.getAttribute?.('aria-description')!==note)fit.setAttribute('aria-description',note)
      }
      press('cancel','cancel',()=>open(6),[ix+iw*.5,by,iw*.5,bh],white,false,'Cancel team build');
      if(!tools.draw)buttons.at(-1).returnTo='setup'
    }else if(page===0){
      const paid=banked?.until===T.notice.until&&performance.now()<T.notice.until;
      const boost=C.has('boost'),batch=C.stages(),due=rewards.jobs;
      const age=performance.now()-(paid?banked.at:entered);
      const pop=reduce||age>600?0:sin(age*Math.PI/600);
      const stars=paid&&banked.stars;
      const jobs=[0,1,2].filter(i=>C.has(['jobs','photo','boost'][i]));
      for(const [j,i] of jobs.entries()){
        const R=slot(j,jobs.length),[u,v,a,b]=R,done=T.claimable(i),num=T.goal(i);
        const amount=i?floor(min(num,d.progress[i])):(floor(min(num,d.progress[i])*100)/100).toFixed(2);
        const name=['distance','postcards','boost'][i];
        const lead=done&&!batch,ink=lead?'#141026':white,split=a*.56;
        tile(R,'job'+i,'Claim '+name,()=>collect(()=>T.claim(i)),done,green);
        if(lead)box(u+3,v+2,a-5,b-4,green);
        if(done){
          const size=min(18,b*.32)+pop*4;
          pic('check',u+split-13-size/2,v+b/2-size/2,size,lead?ink:green)
        }
        if(!tools.draw){
          const link=buttons.at(-1);
          link.setAttribute('aria-disabled',!done);
          link.setAttribute('aria-description',(done?'Ready. ':'')+T.fmt(T.reward(i))+' CR and 1 bolt')
        }
        text(name,u+12,v+b*.17,min(15,b*.25),ink,split-38);
        text(done?'Collect >':amount+' / '+num+(i?'':' km'),u+12,v+b*.54,min(13,b*.23),lead?ink:done?green:muted,split-38);
        text('+'+T.fmt(T.reward(i))+' CR',u+a-11,v+b*.17,min(14,b*.24),lead?ink:done?green:gold,a*.42,1);
        text('+1 bolt',u+a-11,v+b*.54,min(12,b*.22),lead?ink:muted,a*.35,1);
        if(!done)bar(u+3,v+b-3,a-6,d.progress[i]/num)
      }
      const receipt=balance=>{
        desc('Collected  '+T.notice.text,stars?stars+(C.tab(1)?'  •  View Skills':d.cup?'  •  Skills at 12 km':'  •  Saved for Skills'):banked.bank?.line||T.notice.reward?.tip||balance,'',green);
        const t=reduce?1:smooth(clamp(age/450)),size=14+pop*5;
        box(ix,by-5,iw*t,2,green);
        if(stars)pic('skills',ix+iw-size,by-size-7,size,lavender)
      };
      if(!boost){
        if(paid)receipt('Added to your balance');
        else desc(due?'Distance complete':'Repeat for CR + bolts',d.bolts||due?'Save bolts for Rookie':'Drive to earn');
        return
      }
      const ready=d.charge>=100&&d.boost<=0&&!drive.pause;
      const skill=T.jobsDone()%3+'/3 to '+(T.skillTotal()>=T.skillCapacity?'Veteran':'Skill star');
      const balance=T.fmt(d.bolts)+' bolts'+(C.has('skills')?'  •  '+skill:'');
      const repeat='Repeat for CR + bolts';
      if(batch){
        const charge=d.boost?'Boost '+Math.ceil(d.boost)+'s':ready?'Boost':'Boost '+floor(d.charge)+'%';
        if(rewards.total){
          const amount=payout();
          desc(paid?'Collected  '+T.notice.text:rewards.list,paid?'Ready  '+amount:amount,'',green);
          action('all',rewards.total===1?'Collect':'Collect all',()=>collect(T.collectAll),true,
            ['boost',charge,()=>T.boost(),ready?green:muted,false,'Boost'],'Collect all');
          if(!tools.draw)describeLast(rewards.list+'. '+amount)
        }else{
          const crew=C.tab(3),away=d.run>=0;
          if(paid)receipt(balance);
          else desc(balance,crew?(away?'Crew trip underway':'Send Crew for bolts'):repeat);
          if(crew)action('trip',away?'View trip >':'Crew trips >',()=>visit(3),!paid&&!ready,
            ['boost',charge,()=>T.boost(),ready?green:muted,!paid&&ready,'Boost'],'View crew');
          else action('boost',charge,()=>T.boost(),!paid&&ready,null,'Boost')
        }
        if(!tools.draw)controlById('boost').setAttribute('aria-disabled',!ready);
        return
      }
      if(paid)receipt(balance);
      else desc(due?due+(due===1?' task ready':' tasks ready'):repeat,C.has('skills')?skill:'Save bolts for '+T.series[d.cup]+' Cup','',due?green:gold);
      action('boost',ready?'Boost':'Boost '+floor(d.charge)+'%',()=>T.boost(),ready&&!due&&!paid,null,'Boost');
      if(!tools.draw)buttons.at(-1).setAttribute('aria-disabled',!ready)
    }else if(page===1){
      for(let i=0;i<S.names.length;i++){
        const R=slot(i,4);
        tile(R,'stage'+i,'Track '+S.names[i],()=>S.choose(i),i===d.stage,cyan);
        progress(R,(i===featured?'+ ':'')+S.names[i],d.stageProgress[i],S.target(i),['map','camera','flag','garage'][i],i===d.stage?cyan:muted)
      }
      const i=d.stage;
      if(receipt)showStage();
      else desc(S.tasks[i]+'  •  '+(S.nextSet()||d.finishes[i]+' clear'),
        '+'+T.fmt(S.reward(i))+' CR  +'+S.bolts[i]+' bolts  +1 kit',
        i===featured&&!L.sponsor()?sponsor:L.extra()===3?'NG+ bonus  +3 Diamonds':stageHint(),cyan);
      if(S.ready())action('claimStage','claim stage',()=>claimStage(i),true,null,'Claim stage');
      else if(i===2&&S.offer()&&C.has('rally'))action('rally','Rally courses >',()=>RallyUI.open(),true,null,'Browse rally courses');
      else text('Tracking  •  '+S.names[i],ix,by+bh/2-7,14,cyan,iw)
    }else if(page===2){
      const done=d.cup>=T.series.length,targets=T.targets(),goals=targets.slice(0,3).filter(t=>t[2]);
      if(done){
        poster(...slot(0,1),tools,'Legend','8/8 Cups  •  +2 Diamonds',d.model,true);
        desc('All Cups won','Keep driving or preview ascension');
        action('more','View ascension',()=>open(3),true,['path','Guide',()=>open(12),cyan,false,'Unlock guide'],'Season goals');
        return
      }
      goals.forEach(([label,have,need],i)=>{
        const R=slot(i,goals.length);
        box(...R,low);
        progress(R,label,have,need,['flag','camera','crew'][i],gold,done)
      });
      const ready=lights[2],fee=targets[3][2],price=targets[4][2];
      const pay='Pay '+T.fmt(price)+' CR + '+fee+(fee===1?' bolt':' bolts');
      const hint=()=>d.bolts<fee?(d.crate?'Cargo • need ':'Tasks: earn ')+(fee-d.bolts)+' more bolt'+(fee-d.bolts===1?'':'s'):
        d.wallet<price?'Earn '+T.fmt(Math.ceil(price-d.wallet))+' more CR':
        d.trips<targets[2][2]?'Finish Crew trips':T.gallery()<targets[1][2]?'new photos • vary road or FM':
        d.km<targets[0][2]?'Drive '+targets[0][2]+' km total':'Keep km, prints and trips';
      desc(T.series[d.cup]+' cup  •  '+C.cupGain()+' CR',pay,d.km<targets[0][2]&&(d.season||d.cut||Service.pending())&&C.has('pit')&&d.bolts>=fee&&d.wallet>=price?C.shortcut():hint());
      if(ready){
        action('cup','buy cup',()=>advance(T.promote),true,
          T.canPrestige()?['ng','NG+ ready',()=>open(3),lavender,true,'Season goals']:['hint','next goal',()=>open(6),cyan,false,'Next goal'],'Buy cup')
      }else{
        const need=C.missing(targets);
        let step;
        if(need===3)step=d.crate&&C.tab(3)?['View cargo',()=>visit(3),'View crew cargo']:['View tasks',()=>open(0),'View bolt tasks'];
        if(need===2&&C.tab(3))step=['View crew',()=>visit(3),'View crew trips'];
        if(need===1&&C.tab(6)){
          const pair=C.nextPrint();
          if(pair>=0)step=['Find print',()=>visit(6,pair),'Find missing print']
        }
        if(step)action('cupGuide',step[0],step[1],true,['cup','locked',()=>{},muted,false,'Buy cup'],step[2]);
        else action('cup','Entry locked',()=>{},false,null,'Buy cup')
      }
      if(!tools.draw){
        const b=controlById('cup'),describe=()=>b.setAttribute('aria-description',pay+'. '+hint()+'. '+C.cupGain()+' CR.');
        b.setAttribute('aria-disabled',!ready);
        if(!ready&&buttons.at(-1)!==b)describeLast(hint());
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
      if(ready)night(x+2,y+2,w-4,high-4);
      const target=next,accent=paint[target];
      const unit=max(1,min(4,floor(min(w*.42/36,(high-7)/17))));
      const shift=reduce?0:10*(1-smooth(elapsed*3));
      badge(box,x+w*.75+shift,y+high*.46,unit,target,elapsed);
      text(song>=0?'Keep songs >':unlocked<next?'next car':'season '+(d.season+2),x+10,y+high*.15,12,accent,w*.46);
      text(L.models[target],x+10,y+high*.45-4,min(18,high*.21),white,w*.46);
      if(ready)pic('diamond',x+9,y+high*.76-6,15,cyan);
      text(ready?'+'+medals(L.award()):d.cup+'/'+need+' cups',x+(ready?29:10),y+high*.76-4,12,ready?cyan:gold,w*.44);
      bar(x,y+high-3,w,d.cup/need,ready?green:lavender);
      for(let i=0;i<n;i++){
        const R=rows(i,1,n,high+gap,rail),[u,v,a,b]=R;
        const lock=i>unlocked,current=d.model===i,co=lock?muted:paint[i];
        tile(R,'car'+i,(lock?'Locked ':'Drive ')+L.models[i],()=>{
          if(lock)T.show(L.models[i]+'  •  NG+ '+i,lavender);
          else if(L.select(i))nextCamera(0)
        },current,co);
        if(!tools.draw&&lock&&i===next&&ready)describeLast('Unlock on ascension. '+L.traits[i]);
        const mid=u+a/2,sz=min(17,b*.42);
        pic(lock?'lock':current?'check':'grip',mid-sz/2,v+b*.29-sz/2,sz,co);
        text(L.models[i].split(' ')[0],mid,v+b*.71-6,11,co,a-4,.5)
      }
      desc(ready?forecast():gift?'NG+  •  '+gift:forecast(),
        ready&&next>unlocked?'Ascend for '+L.models[next]+'  '+L.traits[next]:L.models[d.model]+'  •  '+L.traits[d.model],ready?(song>=0?'Keep a song  '+T.songPrice(song)+' CR':T.credits()+' CR resets'):'',lavender);
      const tune=C.has('tune');
      pair('review',ready?'ascend':'milestones',ready?'Review New Game+':'View milestone details',()=>open(ready?5:2),
        tune&&'perks','tune '+medals(d.medals),'Legacy tuning',()=>open(4),gold)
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
          if(!tools.draw)describeLast(L.effect(i));
          pic(['bolt','timer','crew'][i],x+10,y+h*.5-10,19,tint);
          text(L.perks[i]+' '+d.perks[i],x+37,y+h*.5-7,min(15,h*.32),white,w*.56-56);
          text(L.effect(i),x+w-9,y+h*.5-6,min(13,h*.29),gold,w*.42,1);
          bar(x+3,y+h-3,w-6,d.perks[i]/L.limits[i],tint)
        }
        desc(medals(d.medals),hint||'Permanent • no refund','',cyan);
        press('back','back',()=>open(3),[ix,by,iw*.48,bh],white);
        press('upgrade',maxed?'MAX':(ok?'review ':'need ')+medals(cost),()=>{if(ok)open(11)},
          [ix+iw*.5,by,iw*.5,bh],ok?gold:muted,ok,'Upgrade '+L.perks[perk])
        if(!tools.draw){
          buttons.at(-1).setAttribute('aria-disabled',!ok);
          describeLast(maxed?'Max level':quote)
        }
      }else{
        const [x,y,w,h]=slot(0,1);
        const center=x+w/2;
        night(x,y,w,h);
        pic(['bolt','timer','crew'][perk],center-14,y+h*.15,28,gold);
        text(L.perks[perk]+'  '+d.perks[perk]+' > '+(d.perks[perk]+1),center,y+h*.45,17,white,w-20,.5);
        text(L.effect(perk)+(hint?' • '+hint:''),center,y+h*.68,15,green,w-20,.5);
        desc('spend '+medals(L.cost(perk))+'?',T.stored?'permanent  •  no refund':'save failed  •  Diamonds kept','',T.stored?gold:pink);
        confirm('train','upgrade',()=>{if(L.train(perk))open(4)},()=>open(4),'Confirm '+L.perks[perk],'Cancel tuning',gold)
        if(!tools.draw){
          buttons.at(-2).setAttribute('aria-description',quote);
          buttons.at(-1).returnTo='perk'+perk
        }
      }
    }else if(page===5){
      const [x,y,w,h]=slot(0,1),height=h*.38;
      const model=min(L.models.length-1,d.season+1);
      night(x,y,w,height);
      const size=min(52,height*.68,w*.16),bob=reduce?0:3*sin(Math.PI*clamp(elapsed*2));
      pic('diamond',x+6,y+(height-size)/2-bob,size,cyan);
      const left=x+size+12,span=w*.68-size-13;
      text('+'+medals(L.award()),left,y+height*.24,min(20,height*.28),cyan,span);
      text(d.medals+' > '+(d.medals+L.award())+' • '+L.forecast().toFixed(2)+'× CR',left,y+height*.61,min(13,height*.23),white,span);
      badge(box,x+w*.84,y+height*.35,max(1,min(4,floor(min(w*.3/36,height*.6/17)))),model,elapsed);
      text(L.models[model],x+w*.84,y+height*.68,11,paint[model],w*.3,.5);
      const song=record();
      const groups=[
        [green,'keep','Diamonds, cars, tuning','PBs, photos, bought songs'],
        [pink,'reset','CR, bolts, skills, parts, kits','Cups, crew, routes, tasks, XP']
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
      const items=L.prizes().map(([name,n])=>name+' +'+n);
      desc(items.slice(0,3).join('  '),T.stored?[...items.slice(3),'No undo'].join('  '):'save failed  •  season kept','',T.stored?cyan:pink);
      confirm('start','ascend',()=>{if(T.prestige()){nextCamera(0);go()}},()=>open(3),'Start New Game+','Cancel New Game+',green)
      describeReset('start')
    }else{
      const sure=page===10;
      const [x,y,w,h]=slot(0,1),center=x+w/2;
      box(x,y,w,h,'#332131');
      pic('close',center-12,y+h*.08,24,pink);
      text(sure?'ERASE ALL?':'reset progress',center,y+h*.32,18,pink,w-16,.5);
      text(sure?'all cars  •  all upgrades':'season '+(d.season+1)+'  •  '+T.fmt(d.earned)+' CR',center,y+h*.56,14,white,w-24,.5);
      text(sure?'album  •  Diamonds  •  records':T.gallery()+' prints  •  '+medals(d.medals),center,y+h*.76,13,white,w-24,.5);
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
  return {draw,open,reviewing,signature,skillReward:()=>page===0&&banked?.stars,received:()=>delivered()||page===6&&banked?.amounts===Trip.notice.text||page===0&&banked?.until===Trip.notice.until,title:()=>titles[page]};
})();
