'use strict';
// The roadbook opens at the next decision. Its canvas and accessible buttons
// share rectangles. A reset always needs a separate, explicit review.
const League=(()=>{
  let page=6,perk=0,quote=null;
  const titles=['jobs','stages','cups','new game+','legacy','new season','journey','finish','team build'];
  function open(index=6){
    // Keep the offer stable through redraws, auto-purchases and rotation.
    quote=index===8?Trip.career.pack():null;
    page=index===8&&!quote?6:index;perk=0
  }
  function signature(){
    const C=Trip.career;
    return [page,Trip.data.cup,C.stages(),C.plus(),C.done(),page===6&&C.goal().id,Trip.data.cut].join('.')
  }
  // Four miniature travel posters. The horizon becomes a gold podium at
  // the finish. Keep live text on the dark side of the hills.
  function poster(x,y,w,h,n,{box,pic,text},title,caption){
    const [sky,haze,sun,ink]=[
      ['#573951','#cb727b','#ffdd96','#31243d'],
      ['#61344e','#d98053','#ffe2b0','#372233'],
      ['#354474','#94b9d1','#f5e9f8','#21274a'],
      ['#3b356a','#65b3b0','#f5e1c4','#20233e'],
      ['#543553','#b65c53','#ffdf88','#34213b']
    ][n];
    const win=n===4,m=x+w*.78,a=max(1,floor(min(h*.053,w*.013)));
    box(x,y,w,h,sky);
    box(x,y+h*.34,w,h*.66,haze);
    for(let i=-6;i<7;i++){
      const r=floor(Math.sqrt(42-i*i));
      box(m-r*a,y+h*.38+i*a,2*r*a,a*(i<2?1.12:.72),sun)
    }
    const grid=k*pxRatio,edge=i=>Math.round((x+w*i/80)*grid)/grid;
    for(let i=0;i<80;i++){
      const dx=edge(i),width=edge(i+1)-dx;
      const b=.26+.12*cos(i*.36)+.04*cos(i*.83);
      box(dx,y+h*(1-b-.15),width,h*(b+.15),sky);
      const z=clamp(b+.8-i*.016);
      box(dx,y+h*(1-z),width,h*z,ink);
      if(i<56)box(dx,y,width,h,ink+min(170,(56-i)*20).toString(16))
    }
    if(win){
      for(let j=0;j<4;j++)for(let i=0;i<6;i++)if((i+j)%2===0)
        box(m+(i-3)*a*2,y+h*.7+j*a,2*a,a,white)
      pic('star',m-4*a,y+h*.37-4*a,a*8,ink)
    }
    const size=min(22,h*.23);
    text(caption,x+13,y+h*.2,12,sun,w*.57);
    text(title.toUpperCase(),x+13,y+h*.51,size,white,w*.56)
  }
  function draw(layout,tools){
    const {X,top,mw,mh,ix,iw}=layout;
    const {rows,gap,box,pic,text,tile,bar,press,desc,action,by,bh,visit,go,muted,low}=tools;
    const T=Trip,d=T.data,S=T.stages,L=T.legacy,C=T.career;
    const strip=min(39,max(32,mh*.145)),offset=strip+gap;
    const slot=(i,n,columns=1)=>rows(i,n,columns,offset,mh-offset);
    const lights=[[0,1,2].some(T.claimable),S.ready(),T.eligible(),T.canPrestige()||d.medals];
    const accents=[gold,cyan,green,lavender];
    const medals=n=>n+(n===1?' medal':' medals');
    const featured=L.featured();
    const sponsor=featured<0?'':L.sponsor()?'sponsor clear  +2 medals':
      S.names[featured]+'  '+d.finishes[featured]+'/2  •  +2 medals';
    const nav=['Jobs list','Rally stages','Rally cups','New Game+'];
    const visible=[6,0,1,2,3].filter(i=>i===1?C.stages():i!==3||C.plus());
    const tw=(mw+3)/visible.length;
    for(const [j,i] of visible.entries()){
      const target=[X+tw*j,top,tw-3,strip],active=i===(page>=6?6:min(page,3));
      press('league'+i,['jobs','stages','cups','NG+'][i]||'tour',()=>open(i),
        target,accents[i]||gold,active,nav[i]||'Career journey');
      if(!active&&lights[i])box(target[0]+target[2]-8,top+3,5,5,accents[i])
    }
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
    if(page===6){
      const g=C.goal(),n=C.chapter(),cups=d.early||d.cup>T.requiredCups()?8:T.requiredCups();
      const [x,y,w,h]=slot(0,1),height=floor(h*.51);
      poster(x,y,w,height,n,tools,C.chapters[n],C.done()?'season '+(d.season+1):'chapter '+(n+1)+' / 4');
      const base=y+height,space=h-height,pad=13;
      box(x,base,w,space,low);
      const step=(w-pad*2+4)/cups;
      for(let i=0;i<cups;i++)box(x+pad+i*step,base-6,step-4,4,i<d.cup?gold:'#695776');
      const fraction=g.need?clamp(g.have/g.need):1;
      const amount=g.unit==='km'?floor(min(g.have,g.need)*10)/10:T.fmt(min(g.have,g.need));
      const value=g.id==='collect'?'+'+T.fmt(g.have)+' bolts':g.id==='tune'?medals(g.have):
        amount+' / '+(g.unit==='km'?g.need:T.fmt(g.need))+' '+g.unit;
      const score=g.unit==='cups'?'+'+medals(L.award()):d.cup+' / '+cups+' cups';
      text(g.title,x+pad,base+space*.14,min(19,space*.24),white,w-pad*2);
      text(value,x+pad,base+space*.54,14,green,w*.57);
      text(score,x+w-pad,base+space*.54,12,gold,w*.3,1);
      bar(x+pad,y+h-9,w-pad*2,fraction,green);
      desc(g.hint,g.next,'',cyan);
      action('goal',g.action,()=>advance(()=>g.run(visit,open,go)),true,
        C.done()&&g.id!=='finish'?['podium','finish',()=>open(7),gold,false,'Career finish']:null)
    }else if(page===7){
      const [x,y,w,h]=slot(0,1),height=floor(h*.66);
      poster(x,y,w,height,4,tools,'champion','4 / 4  •  LEGEND');
      box(x,y+height,w,h-height,low);
      text('drive time',x+12,y+height+h*.17-7,14,white,w*.49);
      text(timeText(d.finishTime),x+w-12,y+height+h*.17-8,16,gold,w*.4,1);
      desc('World tour complete','Gold trim and #1 on every car','Keep this build or start NG+.',gold);
      action('cruise','drive on',go,true,['again','NG+',()=>open(3),lavender,false,'View seasons'],'Keep driving')
    }else if(page===8){
      const offer=quote,parts=offer.levels.filter(Boolean).length;
      let row=0;
      offer.levels.forEach((levels,i)=>{
        if(!levels)return;
        const [x,y,w,h]=slot(row++,parts),size=min(22,h*.62);
        box(x,y,w,h,low);
        pic(T.actions[i],x+10,y+(h-size)/2,size,green);
        text(T.upgrades[i],x+size+20,y+h/2-7,14,white,w*.55);
        text('+'+levels+' Lv',x+w-11,y+h/2-7,14,green,w*.27,1)
      });
      desc('+'+Math.round((offer.ratio-1)*100)+'% drive CR',
        offer.count+' upgrades  •  '+offer.price+' CR','',green);
      press('fitPack','fit build',()=>{
        if(offer===quote){C.fitPack(offer);open(6)}
      },[ix,by,iw*.48,bh],green,true,'Fit team build');
      press('cancel','cancel',()=>open(6),[ix+iw*.5,by,iw*.5,bh],white,false,'Cancel team build')
    }else if(page===0){
      for(let i=0;i<3;i++){
        const R=slot(i,3),[u,v,a,b]=R,done=T.claimable(i),num=T.goal(i);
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
      const ready=d.charge>=100&&d.boost<=0&&!drive.pause;
      desc(T.fmt(d.bolts)+' bolts',
        d.jobs.reduce((s,n)=>s+n,0)%3+'/3 jobs for a skill point',
        'boost  '+T.dec(T.surge())+'x CR  •  '+T.duration()+'s');
      action('boost',d.boost?'boost '+Math.ceil(d.boost)+'s':ready?'boost':'charging '+floor(d.charge)+'%',()=>T.boost(),ready,
        ['hint','next goal',()=>open(6),cyan,false,'Next goal'])
    }else if(page===1){
      for(let i=0;i<S.names.length;i++){
        const R=slot(i,4);
        tile(R,'stage'+i,'Track '+S.names[i],()=>S.choose(i),i===d.stage,cyan);
        progress(R,(i===featured?'+ ':'')+S.names[i],d.stageProgress[i],S.target(i),['map','camera','flag','garage'][i],i===d.stage?cyan:muted)
      }
      const i=d.stage;
      desc(S.tasks[i]+'  •  '+d.finishes[i]+' clear',
        '+'+T.fmt(S.reward(i))+' CR  +'+S.bolts[i]+' bolts  +1 kit',
        i===featured?sponsor:L.extra()===3?'NG+ bonus  +3 medals':(3-S.count()%3)+' more for +1 NG+ medal',cyan);
      action('claimStage',S.ready()?'claim stage':'tracking  •  '+S.names[i],()=>{if(!S.claim())go()},true,null,S.ready()?'Claim stage':'Drive stage')
    }else if(page===2){
      const done=d.cup>=T.series.length,targets=T.targets(),required=targets.filter(t=>t[2]>0);
      required.forEach((t,i)=>{
        const [label,have,need]=t,R=slot(i,required.length);
        box(...R,low);
        progress(R,label,have,need,['flag','camera','crew','nut','coin'][targets.indexOf(t)],gold,done)
      });
      desc(done?'legend  8/8':T.series[d.cup]+' cup  •  +25% CR',
        done?'series complete':C.shortcut(),
        done?'New Game+ ready  •  +2 legend medals':'pay '+T.fmt(targets[4][2])+' CR + '+targets[3][2]+(targets[3][2]===1?' bolt':' bolts'));
      if(done)action('more','new season',()=>open(3),true,null,'Season goals');
      else action('cup',T.eligible()?'buy cup':'locked',()=>advance(T.promote),T.eligible(),
        T.canPrestige()?['ng','NG+ ready',()=>open(3),lavender,true,'Season goals']:['hint','next goal',()=>open(6),cyan,false,'Next goal'],'Buy cup')
    }else if(page===3){
      const unlocked=L.unlocked(),ready=T.canPrestige();
      const colors=[green,gold,cyan,'#47e8bf'];
      for(let i=0;i<4;i++){
        const R=slot(i,2,2),[x,y,w,h]=R,lock=i>unlocked,equipped=i===d.model;
        const next=i===unlocked+1,tint=lock&&!next?muted:colors[i];
        tile(R,'car'+i,'Drive '+L.models[i],()=>{if(L.select(i))nextCamera(0)},equipped,tint,lock?'#211d31':low);
        const compact=h<71,cy=y+h*.5;
        const size=compact?15:19;
        pic(lock?'lock':equipped?'check':'grip',x+8,cy-(compact?15:24),size,tint);
        text(L.models[i],x+size+14,cy-(compact?15:22),compact?13:15,lock?muted:white,w-size-20);
        const requirement=next&&ready?'ready for NG+':'S'+i+'  •  '+(i+2)+' cups';
        text(lock?requirement:L.traits[i],x+8,cy+(compact?5:7),compact?10.5:12,tint,w-16);
        if(!compact){
          for(let j=0;j<4;j++)box(x+w-9-5*j,y+h-17+j*2,3,10-j*2,j<=i?tint:'#5a4666')
        }
      }
      const nextName=unlocked<3?L.models[unlocked+1]:'legacy',required=T.requiredCups();
      desc('season '+(d.season+1)+'  •  '+d.cup+(d.cup>required?'':'/'+required)+' cups',
        ready?'next  '+nextName+'  +'+medals(L.award()):'win '+(T.requiredCups()-d.cup)+' more for '+nextName,
        sponsor||'permanent  •  '+C.gifts[unlocked],lavender);
      action('review',ready?'review NG+':'view cups',()=>open(ready?5:2),true,
        ['perks','tune '+d.medals,()=>open(4),gold,d.medals>0,'Legacy tuning'],ready?'Review New Game+':'View cup goals')
    }else if(page===4){
      for(let i=0;i<3;i++){
        const R=slot(i,3),[x,y,w,h]=R;
        tile(R,'perk'+i,'Select '+L.perks[i],()=>{perk=i},i===perk,gold);
        pic(['bolt','timer','crew'][i],x+10,y+h*.5-10,19,gold);
        text(L.perks[i]+' '+d.perks[i],x+37,y+h*.5-7,min(15,h*.32),white,w*.43);
        text(L.effects[i],x+w-9,y+h*.5-6,min(13,h*.29),gold,w*.42,1);
        bar(x+3,y+h-3,w-6,d.perks[i]/L.limits[i],gold)
      }
      const cost=L.cost(perk),maxed=d.perks[perk]>=L.limits[perk];
      desc(medals(d.medals)+'  •  '+d.trophies+' past cups',
        'permanent  •  '+L.effects[perk],d.best?'best season  '+timeText(d.best):'medals come from New Game+',gold);
      action('upgrade',maxed?'MAX':'spend '+medals(cost),()=>L.train(perk),!maxed&&d.medals>=cost,
        ['back','back',()=>open(3),white],'Upgrade '+L.perks[perk])
    }else{
      const brief=[
        ['keep','album, FM, routes, CR total, PBs',green],
        ['keep','mastery, repair XP, legacy',green],
        ['reset','wallet, bolts, kits, cups, km',pink],
        ['reset','parts, jobs, skill tree, stages',pink],
        ['reset','crew trips, crates, workshop',pink]
      ];
      brief.forEach(([label,line,tint],i)=>{
        const R=slot(i,brief.length),[x,y,w,h]=R;
        box(...R,low);box(x,y,3,h,tint);
        text(label,x+9,y+h*.5-6,12,tint,51);
        text(line,x+64,y+h*.5-6,12,white,w-72)
      });
      desc(L.models[min(3,d.season+1)]+'  •  +'+medals(L.award()),
        C.gifts[d.season]?'permanent  •  '+C.gifts[d.season]:'+'+Math.round(35*Math.sqrt(d.season+1))+'% career CR',
        T.stored?'this reset cannot be undone':'save unavailable  •  try again',T.stored?gold:pink);
      press('start','start NG+',()=>{if(T.prestige()){nextCamera(0);go()}},[ix,by,iw*.48,bh],pink,true,'Start New Game+');
      press('cancel','cancel',()=>open(3),[ix+iw*.5,by,iw*.5,bh],white,false,'Cancel New Game+')
    }
  }
  return {draw,open,signature,title:()=>titles[page]};
})();
