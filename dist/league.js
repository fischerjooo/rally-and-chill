'use strict';
// The jobs tab shares the roadbook's grid, touch targets and text renderer.
// Preview and confirmation are separate views with different button positions.
const League=(()=>{
  let page=0,perk=0;
  const titles=['jobs','stages','cups','new game+','legacy','new season'];
  function open(index=0){page=index;perk=0}
  function draw(layout,tools){
    const {X,top,mw,mh,ix,iw}=layout;
    const {rows,gap,box,pic,text,tile,bar,press,desc,action,by,bh,visit,go,muted,low}=tools;
    const T=Trip,d=T.data,S=T.stages,L=T.legacy;
    const strip=min(39,max(32,mh*.145)),offset=strip+gap;
    const slot=(i,n,columns=1)=>rows(i,n,columns,offset,mh-offset);
    const lights=[[0,1,2].some(T.claimable),S.ready(),T.eligible(),T.canPrestige()||d.medals];
    const accents=[gold,cyan,green,lavender];
    const medals=n=>n+(n===1?' medal':' medals');
    const featured=L.featured();
    const sponsor=featured<0?'':L.sponsor()?'sponsor clear  +2 medals':
      S.names[featured]+'  '+d.finishes[featured]+'/2  •  +2 medals';
    const nav=['Jobs list','Rally stages','Rally cups','New Game+'];
    for(let i=0;i<4;i++){
      const target=[X+mw*i/4,top,mw/4-3,strip],active=i===min(page,3);
      press('league'+i,['jobs','stages','cups '+d.cup,'NG+'][i],()=>open(i),target,accents[i],active,nav[i]);
      if(!active&&lights[i])box(target[0]+target[2]-8,top+3,5,5,accents[i])
    }
    const progress=(R,label,have,need,symbol,accent,done=false)=>{
      const [x,y,w,h]=R,met=done||have>=need,c=met?green:accent;
      const size=min(19,h*.63);
      pic(met?'check':symbol,x+9,y+(h-size)/2-1,size,c);
      text(label,x+size+17,y+h*.5-7,min(14,h*.5),white,w*.42);
      const n=have<need&&(symbol==='map'||label==='km')?Math.floor(have*10)/10:T.fmt(have);
      text(n+' / '+T.fmt(need),x+w-9,y+h*.5-7,min(14,h*.5),c,w*.42,1);
      bar(x+3,y+h-3,w-6,met?1:have/need,c)
    };
    if(page===0){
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
      const n=T.next(),ready=d.charge>=100&&d.boost<=0&&!drive.pause;
      const needPrints=d.cup<T.series.length&&T.gallery()<T.targets()[1][2];
      const needCam=needPrints&&!d.level[2]&&d.earned>=T.at[2];
      const hint=S.ready()?['claim stage',()=>open(1),cyan]:T.eligible()?['buy cup',()=>open(2),green]:
        needCam?['dash cam',()=>visit(0,2),green]:d.crate?['collect',()=>visit(3),gold]:
        d.earned>=220&&d.run<0?['crew',()=>visit(3),gold]:['stages',()=>open(1),cyan];
      desc(S.ready()?'stage clear  •  '+S.names[d.stage]:n?'next  '+n.name+'  '+T.fmt(n.at)+' CR':'season '+(d.season+1)+'  •  '+T.fmt(d.tourCR)+' CR',
        '3 jobs = 1 pt  •  '+d.jobs.reduce((s,n)=>s+n,0)%3+'/3',
        needCam?'dash cam takes photos for cups':needPrints?'new print = new route + FM pair':'tap speed for '+T.dec(T.surge())+'x CR  •  '+T.duration()+'s');
      action('boost',d.boost?'boost '+Math.ceil(d.boost)+'s':ready?'boost':'charging '+floor(d.charge)+'%',()=>T.boost(),ready,
        ['hint',hint[0],hint[1],hint[2],false,'Next goal'])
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
      const done=d.cup>=T.series.length,targets=T.targets();
      targets.forEach(([label,have,need],i)=>{
        const R=slot(i,5);
        box(...R,low);
        progress(R,label,have,need,['flag','camera','crew','nut','coin'][i],gold,done)
      });
      const more=d.cup>=T.requiredCups();
      desc(done?'legend  8/8':T.series[d.cup]+' cup  '+(d.cup+1)+'/8',
        done?'series complete':targets[1][1]<targets[1][2]?'new print = new route + FM pair':'+25% base income and race plate',
        done?'New Game+ ready  •  +2 legend medals':'pay '+T.fmt(targets[4][2])+' CR + '+targets[3][2]+' bolts');
      action('cup',done?'champion':T.eligible()?'buy cup':'locked',T.promote,T.eligible(),
        ['ng',more?'NG+ ready':d.cup+'/'+T.requiredCups()+' NG+',()=>open(3),lavender,more,'Season goals'],'Buy cup')
    }else if(page===3){
      const unlocked=L.unlocked(),ready=T.canPrestige();
      const colors=[green,gold,cyan,'#47e8bf'];
      for(let i=0;i<4;i++){
        const R=slot(i,2,2),[x,y,w,h]=R,lock=i>unlocked,equipped=i===d.model;
        const tint=lock?muted:colors[i];
        tile(R,'car'+i,'Drive '+L.models[i],()=>{if(L.select(i))nextCamera(0)},equipped,tint,lock?'#211d31':low);
        const compact=h<71,cy=y+h*.5;
        const size=compact?15:19;
        pic(lock?'lock':equipped?'check':'grip',x+8,cy-(compact?15:24),size,tint);
        text(L.models[i],x+size+14,cy-(compact?15:22),compact?13:15,lock?muted:white,w-size-20);
        text(lock?'season '+(i+1):L.traits[i],x+8,cy+(compact?5:7),compact?10.5:12,tint,w-16);
        if(!compact){
          for(let j=0;j<4;j++)box(x+w-9-5*j,y+h-17+j*2,3,10-j*2,j<=i?tint:'#5a4666')
        }
      }
      const nextName=unlocked<3?L.models[unlocked+1]:'legacy';
      desc('season '+(d.season+1)+'  •  '+d.cup+'/'+(ready?8:T.requiredCups())+' cups',
        ready?'next  '+nextName+'  +'+medals(L.award()):'win '+(T.requiredCups()-d.cup)+' more for '+nextName,
        sponsor||(d.cup===8?'legend bonus  +2 medals':L.extra()===3?'stages max  •  extra cup +1':'extra cup +1  •  3 stages +1'),lavender);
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
        ['keep','mastery, repair skills, legacy',green],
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
      desc('season '+(d.season+2)+'  •  '+L.models[min(3,d.season+1)],
        '+'+medals(L.award())+'  •  +'+Math.round(35*Math.sqrt(d.season+1))+'% career CR',
        T.stored?'this reset cannot be undone':'save unavailable  •  try again',T.stored?gold:pink);
      press('start','start NG+',()=>{if(T.prestige()){nextCamera(0);go()}},[ix,by,iw*.48,bh],pink,true,'Start New Game+');
      press('cancel','cancel',()=>open(3),[ix+iw*.5,by,iw*.5,bh],white,false,'Cancel New Game+')
    }
  }
  return {draw,open,title:()=>titles[page]};
})();
