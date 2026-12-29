'use strict';
// Each stage has its own set of fasteners or sockets. Saving the completed
// targets rather than the animation lets a job continue after a restart.
const Service=(()=>{
  const T=Trip,d=T.data;
  const plugs=[0,1,2,3].map(i=>[126+36*i,106]);
  const tyre=[[180,122]],battery=[[65,125]],filter=[[300,126]],cap=[[236,193]];
  const red=[[47,106]],black=[[83,106]],clips=[[270,126],[330,126]];
  const nuts=Array.from({length:5},(_,i)=>[180+24*Math.sin(i*Math.PI*.4),122-24*Math.cos(i*Math.PI*.4)]);
  const stage=(title,mode,points,part='')=>({title,mode,points,part});
  const jobs=[
    {name:'spark plugs',short:'plugs',part:0,symbol:'plug',tasks:[
      stage('pull the plugs up','pull',plugs,'plug'),
      stage('fit new plugs','fit',plugs,'plug'),
      stage('push plugs down','push',plugs,'plug')]},
    {name:'battery',short:'battery',part:3,symbol:'battery',tasks:[
      stage('lift black cable','pull',black,'lead'),
      stage('lift red cable','pull',red,'lead'),
      stage('pull battery up','pull',battery,'battery'),
      stage('fit new battery','fit',battery,'battery'),
      stage('press red cable','push',red,'lead'),
      stage('press black cable','push',black,'lead')]},
    {name:'air filter',short:'filter',part:0,symbol:'filter',tasks:[
      stage('release clips','open',clips),
      stage('pull filter up','pull',filter,'filter'),
      stage('fit new filter','fit',filter,'filter'),
      stage('close clips','close',clips)]},
    {name:'coolant',short:'coolant',part:8,symbol:'drop',tasks:[
      stage('turn cap left','turn',cap,'cap'),
      stage('hold to refill','pour',cap,'bottle'),
      stage('replace cap','fit',cap,'cap'),
      stage('turn cap right','twist',cap,'cap')]},
    {name:'rally wheel',short:'wheel',part:4,symbol:'grip',tasks:[
      stage('undo wheel nuts','tap',nuts,'nut'),
      stage('pull wheel off','pull',tyre,'tyre'),
      stage('fit new wheel','fit',tyre,'tyre'),
      stage('tighten in a star','star',nuts,'nut')]}
  ];
  // The ticket records its work order. A promotion or overnight return
  // can open new tasks without changing a gesture already in progress.
  const lesson={...jobs[0],tasks:jobs[0].tasks.map(t=>({...t,points:[plugs[0]]}))};
  const work=(slot,minutes,name,mode,title,points)=>({
    ...jobs[slot],slot,minutes,name,tasks:[stage(title,mode,points)]
  });
  // IDs in saves are one-based. Append future tools to keep them stable.
  const bench=[
    work(0,8,'spark gap','gauge','slide to green',[[93,148,183,148],[266,148,183,148]]),
    work(3,12,'coolant pump','pump','pull up then down',[[132,165,132,72],[132,165,132,72]]),
    work(4,19,'tyre patch','seal','drag and hold',[[65,119,172,119]]),
    work(1,28,'jump leads','wire','connect the leads',[[65,84,290,152],[65,152,290,84]]),
    work(2,43,'clean filter','brush','brush the dust',[[87,85,273,85],[273,119,87,119],[87,153,273,153]]),
    work(0,60,'drive belt','belt','loop the belt',[[82,164,180,66],[180,66,278,164],[278,164,82,164]])
  ];
  const order=(j,r)=>r.lesson?lesson:r.bench?bench[r.bench-1]:jobs[j];
  function nextOrder(j){
    const cleared=s.levels[j],minutes=(d.elapsed+d.tourTime)/60;
    if(j===0&&!cleared&&openCount()===1)return {lesson:true};
    if(cleared%2){
      const index=j===0&&minutes>=bench[5].minutes&&cleared%4===3?5:roadOrder.indexOf(j);
      if(minutes>=bench[index].minutes)return {bench:index+1}
    }
    return {}
  }
  const reset=()=>({shortcut:false,active:false,wear:0,variant:0,ticket:0,step:0,bits:0,fluid:.18,paid:false,prize:0,perfect:false,installed:-1});
  const initial=()=>({format:2,next:15,trips:0,wins:0,event:null,selected:0,levels:[0,0,0,0,0],legacy:0,kits:0,clock:0,records:jobs.map(reset),sound:true});
  let s=initial(),finish;
  // Keep a late win visible without extending the live event or saving a second reward.
  function roadResult(){
    if(!finish||s.event)return;
    const left=(finish.until-performance.now())/1000;
    if(left>0)return {...finish,wonAt:3.6,left}
  }
  // Weather continues after an early win. Only the visible receipt
  // reserves the guidance area, including a win just before expiry.
  function roadCard(){
    const e=event();
    return e?.won&&e.wonAt-e.left>=3.6?null:e||roadResult()
  }
  const safe=(n,cap=1e9)=>Number.isFinite(n)?Math.min(cap,Math.max(0,Math.floor(n))):0;
  function load(v,old){
    s=initial();finish=null;
    if(v&&Array.isArray(v.records)){
      s.selected=safe(v.selected,4);s.kits=safe(v.kits);s.sound=v.sound!==false;
      s.legacy=safe(v.legacy,60);
      if(v.format===2){
        s.next=Number.isFinite(v.next)?Math.max(.001,Math.min(v.next,150)):15;
        s.trips=safe(v.trips);s.wins=safe(v.wins);
        const e=v.event;
        if(e&&Object.hasOwn(names,e.kind)&&Number.isFinite(e.left)&&e.left>0){
          s.event={kind:e.kind,job:Number.isInteger(e.job)&&jobs[e.job]?e.job:-1,
            duration:20,left:Math.min(20,e.left),won:!!e.won,phase:safe(e.phase,1),
            hold:0,prize:safe(e.prize,1e15),kit:!!e.kit,
            wonAt:Number.isFinite(e.wonAt)?Math.min(20,e.wonAt):e.left}
        }
      }
      s.clock=Number.isFinite(v.clock)?Math.max(0,Math.min(v.clock,240)):0;
      for(let j=0;j<5;j++){
        s.levels[j]=safe(v.levels?.[j]);
        const p=v.records[j];if(!p)continue;
        const r=s.records[j];
        if(p.lesson===true&&j===0)r.lesson=true;
        else if(Number.isInteger(p.bench)&&bench[p.bench-1]?.slot===j)r.bench=p.bench;
        const n=order(j,r).tasks;
        r.step=safe(p.step,n.length);
        if(n[r.step])r.bits=safe(p.bits,(1<<n[r.step].points.length)-2);
        r.fluid=Number.isFinite(p.fluid)?Math.min(1,Math.max(.18,p.fluid)):.18;
        r.variant=safe(p.variant,3);r.ticket=safe(p.ticket);
        if(r.step===n.length&&p.paid&&s.levels[j]){
          r.paid=true;r.shortcut=!!p.shortcut;r.prize=safe(p.prize,1e15);r.perfect=!!p.perfect;
          r.installed=Number.isInteger(p.installed)&&T.upgrades[p.installed]?p.installed:-1
        }else if(p.active===true||r.step||r.bits||j===3&&r.fluid>.18){
          // An unfinished job from 1.1 remains playable without waiting.
          r.active=true;r.wear=Number.isFinite(p.wear)?Math.max(.2,Math.min(1,p.wear)):.2
        }
      }
      // A discarded unattended fault can leave the garage on a hidden tab.
      if(!enabled(s.selected))s.selected=0
    }else if(old&&Array.isArray(old.grid)){
      // Carry completed order bonuses and turn spare stock, spare machines
      // and tuning levels into immediately usable upgrade kits once.
      s.legacy=safe(old.orders,60);
      const machines=old.grid.concat(Array.isArray(old.shelf)?old.shelf:[]).filter(Boolean);
      const salvage=machines.reduce((sum,v)=>sum+safe(v.lv,8),0);
      const spare=[1,1,3].reduce((sum,w,i)=>sum+w*safe(old.stock?.[i]),0);
      s.kits=Math.ceil(spare/6)+Math.max(0,salvage-2)
    }
  }
  const total=()=>s.levels.reduce((a,b)=>a+b,s.legacy);
  const bonus=(plus=0)=>1+.025*Math.min(60,total()+plus);
  const crew=()=>Math.min(...s.levels);
  const period=()=>Math.max(90,240-15*Math.max(0,crew()-1));
  // Road time is the only source of new service orders. Keep unfinished
  // work (including its timing test) across trips, upgrades and reloads.
  const available=(j=s.selected)=>!!s.records[j]?.active&&T.career.pitCount()>0;
  const variant=(j=s.selected)=>s.records[j]?.variant||0;
  const faults=[
    ['misfire','cold start','plug fouling','weak spark'],
    ['dim lamps','low voltage','loose lead','power drain'],
    ['dust clog','mud spray','sand build-up','blocked intake'],
    ['hot radiator','low coolant','air pocket','heat soak'],
    ['rough tread','slow leak','flat spot','rim impact']
  ];
  const reason=(j=s.selected)=>available(j)?faults[j][variant(j)]:'';
  const health=(j=s.selected)=>available(j)?1-s.records[j].wear:1;
  const condition=()=>jobs.reduce((a,_,j)=>a+health(j),0)/jobs.length;
  // A continuous green to yellow to red ramp, quantized for the pixel HUD.
  const colors=Array.from({length:101},(_,i)=>{
    const stops=[[255,78,78],[255,208,75],[109,244,154]];
    const k=i<50?0:1,f=i/50-k;
    return '#'+stops[k].map((v,n)=>Math.round(v+(stops[k+1][n]-v)*f).toString(16).padStart(2,'0')).join('')
  });
  const color=j=>colors[Math.round(100*health(j))];
  const pending=()=>T.career.pitCount()?s.records.filter(r=>r.active).length:0;
  function recommend(part=-1){
    let best=-1,score=-1;
    s.records.forEach((r,j)=>{
      if(!available(j))return;
      const weight=(part===jobs[j].part?8:0)+(r.step||r.bits||j===3&&r.fluid>.18?2:0)+r.wear;
      if(weight>score){best=j;score=weight}
    });
    return best
  }
  const wait=()=>Math.ceil(s.next);
  // Hold only an unfinished challenge carried in from offline play.
  // Wear, income and the next incident retain their own clocks.
  const queued=()=>s.event&&!s.event.won&&T.notice.waiting===s.event&&performance.now()<T.notice.until;
  const event=(includeQueued=false)=>!includeQueued&&queued()||Rally.running()||!T.career.events()?null:s.event;
  const names={sprint:'sprint',night:'night run',rain:'rain line',dust:'dust cloud',heat:'heat wave',gravel:'loose gravel'};
  const roadOrder=[0,3,4,1,2],weather=['sprint','night','dust','heat','gravel'];
  const favoured=[0,2,4,3,1,1,3,4,2,1];
  // Park older saves' started jobs without charging wear until pit access.
  // After that, keep their in-progress work and earned parts selectable.
  function enabled(j){
    const n=T.career.pitCount();
    return n>0&&Number.isInteger(j)&&!!jobs[j]&&
      (roadOrder.indexOf(j)<n||s.records[j].active||s.records[j].paid||!!s.levels[j])
  }
  const openCount=()=>roadOrder.filter(enabled).length;
  function incident(away){
    const n=s.trips++;
    // Prefer untried repairs, then rotate the queue. Route conditions
    // influence the tie break. A full board never replaces partial work.
    let j=-1,score=Infinity;
    for(let i=0;i<5;i++){
      const id=roadOrder[(i+n)%5],r=s.records[id];
      if(r.active||!enabled(id))continue;
      const cost=s.levels[id]*9+i+(r.paid&&s.trips-r.ticket<3?10:0)
        -(n&&id===favoured[T.visible()]?2.5:0);
      if(cost<score){score=cost;j=id}
    }
    let kind=n%6===5?'rain':j>=0?weather[j]:weather[n%5];
    // A long boost already in progress could occupy the entire sprint.
    if(kind==='sprint'&&(!T.career.has('boost')||d.boost>10&&!away)||kind==='night'&&!T.career.has('photo'))kind='gravel';
    if(j>=0){
      s.records[j]={...reset(),...nextOrder(j),active:true,wear:.2,ticket:n+1,variant:s.levels[j]%4};
      if(s.records.every((item,i)=>i===j||!item.active))s.selected=j
    }
    const duration=20;
    if(T.career.events()){
      s.event={kind,job:j,left:duration,duration,won:false,hold:0,phase:0,prize:0,kit:false};
      if(kind==='sprint'&&!away)d.charge=100
    }
    if(!away&&j>=0&&!s.event&&performance.now()>=T.notice.until)T.show(order(j,s.records[j]).name+'  •  pit open','#ffdb93',2.4);
    s.next=n<4?[49,68,82,95][n]:[120,98,145,116,132,108][n%6]
  }
  // Action bonuses are extra. Missing a challenge has no cost. Automatic
  // photos or boost never spend a manual challenge on the player's behalf.
  function challenge(action){
    const e=s.event;
    if(queued()||!T.career.events()||!e||e.won||e.left<=0||drive.pause)return false;
    const goal=e.kind==='sprint'?'boost':e.kind==='night'?'photo':['rain','dust','gravel','heat'].includes(e.kind)?'line':'';
    if(goal!==action)return false;
    e.won=true;e.wonAt=e.left;
    e.prize=Math.ceil(T.baseRate()*T.payout()*12);
    e.kit=++s.wins%3===0;
    if(e.kit)s.kits++;
    d.bolts++;T.credit(e.prize,true);
    const returning=T.notice.away&&performance.now()<T.notice.until;
    T.stages.advance(2,1,returning);
    T.career.mark(2,returning);
    finish={...e,until:performance.now()+3600};
    const title=names[e.kind];
    $('receipt').textContent=title[0].toUpperCase()+title.slice(1)+' won. +'+T.fmt(e.prize)+' CR, +1 bolt'+(e.kit?', +1 kit':'');
    T.save();return true
  }
  // Targets are measured across the tarmac in the same units as steering.
  function gate(e){
    switch(e.kind){
      case 'dust':return [1.94,2.95];
      case 'rain':return [.46,1.31];
      case 'gravel':return e.phase?[.33,1.14]:[1.9,2.88];
      case 'heat':return e.phase?[-.21,.21]:[1.22,2.38];
    }
  }
  function line(dt){
    const e=s.event;
    if(!e||e.won||typeof steer==='undefined')return;
    const target=gate(e);if(!target)return;
    const coast=e.kind==='heat'&&e.phase;
    const manual=steer.held||steer.keys;
    if((coast?!manual:manual)&&steer.x>=target[0]&&steer.x<=target[1]){
      e.hold+=dt/(e.kind==='gravel'||e.kind==='heat'?.55:1.55);
    }else e.hold=Math.max(0,e.hold-dt*1.6);
    if(e.hold>=1){
      if(!e.phase&&(e.kind==='gravel'||e.kind==='heat')){e.phase=1;e.hold=0}
      else challenge('line')
    }
  }
  const defence=i=>1+.09*Math.min(10,d.level[i])+.08*Math.min(5,crew());
  const penalty=r=>r.active?Math.max(0,r.wear-.2)*.1:0;
  const output=()=>!T.career.pitCount()?1:1-s.records.reduce((sum,r)=>sum+penalty(r),0);
  // Compare one completed order with the same fuel, boost and other faults.
  const gain=j=>available(j)?T.rate()*((1+penalty(s.records[j])/output())*bonus(1)/bonus()-1):0;
  // Maintenance previews outlast a temporary Sprint or Boost.
  const quote=j=>gain(j)/(d.boost>0?T.surge():1);
  const loss=()=>Math.round((1-output())*100);
  // Integrate each linear wear ramp up to saturation. Foreground and
  // offline CR use the same area, even when a session crosses many faults.
  function wearFor(seconds){
    let earnedTime=seconds;
    for(let j=0;j<5;j++){
      const r=s.records[j];if(!r.active)continue;
      const before=r.wear,span=900*defence(jobs[j].part);
      const rising=Math.min(seconds,(1-before)*span);
      r.wear=Math.min(1,before+rising/span);
      earnedTime-=.1*((before+r.wear-.4)*.5*rising+.8*(seconds-rising))
    }
    return earnedTime
  }
  function accrueKits(dt){
    if(crew()>=1){
      const t=period();s.clock+=dt;
      const count=Math.floor(s.clock/t);
      if(count){s.clock-=count*t;s.kits+=count}
    }
  }
  function tick(dt,away=false){
    if(!Number.isFinite(dt)||dt<=0)return 0;
    if(!T.career.pitCount())return dt;
    accrueKits(dt);
    let creditTime=0;
    while(dt>0){
      const block=Math.min(s.next,dt);
      creditTime+=wearFor(block);
      if(s.event&&(away||!queued())){
        if(!away&&!Rally.running())line(Math.min(s.event.left,block));
        s.event.left-=block;
        if(s.event.left<1e-8)s.event=null
      }
      dt-=block;s.next-=block;
      if(s.next<1e-8)incident(away)
    }
    // Return from a short absence with enough charge to play the event.
    if(away&&s.event?.kind==='sprint'&&!s.event.won)d.charge=100;
    return creditTime
  }
  const record=()=>s.records[s.selected],job=()=>order(s.selected,record()),task=()=>available()?job().tasks[record().step]:undefined;
  const count=()=>record().bits.toString(2).split('1').length-1;
  const star=[0,2,4,1,3];
  const cylinderOrder=[null,[0,2,3,1],[3,0,2,1],[1,3,0,2]];
  function targets(){
    const a=task();if(!a)return [];
    const todo=i=>!(record().bits&(1<<i)),v=variant();
    // Later faults reveal one socket at a time. Follow the lit cylinders
    // in firing order or undo the clips starting on the marked side.
    let order;
    if(record().bench)return a.points.map((_,i)=>i).filter(todo).slice(0,1);
    if(a.mode==='star')order=star.map(k=>(k+v)%5);
    if(v&&!record().lesson&&a.part==='plug')order=a.mode==='pull'?cylinderOrder[v].slice().reverse():cylinderOrder[v];
    if(v&&(a.mode==='open'||a.mode==='close'))order=(v%2===1)===(a.mode==='open')?[1,0]:[0,1];
    if(order)return order.filter(todo).slice(0,1);
    return a.points.map((_,i)=>i).filter(todo)
  }
  function select(i){
    if(!enabled(i))return;
    s.selected=i;T.save()
  }
  function act(i){
    const a=task(),r=record();
    if(!a||!targets().includes(i))return false;
    if(a.mode==='pour')r.fluid=1;
    r.bits|=1<<i;
    if(r.bits===(1<<a.points.length)-1){r.step++;r.bits=0}
    T.save();return true
  }
  const pay=()=>Math.ceil(T.baseRate()*T.payout()*[26,21,17,14,30][s.selected]);
  function test(perfect=false){
    const r=record();if(!available()||r.paid||r.step!==job().tasks.length)return false;
    const before={...r},j=s.selected,level=s.levels[j];
    if(T.bankReward(()=>{
      r.prize=pay();r.perfect=!!perfect;r.paid=true;r.active=false;r.wear=0;
      s.levels[j]++;s.kits+=r.bench?2:1;d.bolts+=perfect?2:1;
      T.credit(r.prize,true);T.stages.advance(3);r.shortcut=T.career.mark(0)
    },true)){T.notice.failed=false;return true}
    s.levels[j]=level;Object.assign(r,before);return false
  }
  const cost=i=>1+Math.floor(d.level[i]/3)+Math.floor(Math.max(0,d.level[i]-7)**1.4);
  const unlocked=i=>!!T.upgrades[i]&&d.level[i]<T.limit[i]&&T.career.part(i);
  const can=i=>unlocked(i)&&cost(i)<=s.kits;
  function fit(i){
    if(!can(i))return false;
    const kits=s.kits,r=record(),installed=r.installed;
    s.kits-=cost(i);
    if(r.paid)r.installed=i;
    if(T.commitFit(i))return true;
    s.kits=kits;r.installed=installed;return false
  }
  const suggested=()=>{
    const order=[job().part,0,4,3,2,8,6,9,5,7,1];
    return order.find(can)??order.find(unlocked)??-1
  };
  function parts(){
    const f=(j,k,i=0)=>{const a=s.records[j];return !available(j)||!!a.bench||a.lesson&&i>0||a.step>k||a.step===k&&!!(a.bits&(1<<i))};
    const item=(j,k,i=0)=>+f(j,k,i)+ +f(j,k+1,i);
    return {seated:plugs.map((p,i)=>f(0,2,i)),plugs:plugs.map((p,i)=>item(0,0,i)),battery:item(1,2),cables:[!f(1,1)||f(1,4),!f(1,0)||f(1,5)],
      filter:item(2,1),clips:clips.map((p,i)=>!f(2,0,i)||f(2,3,i)),cap:+(!f(3,0)||f(3,2)),fluid:available(3)&&!s.records[3].bench?s.records[3].fluid:1,
      tyre:item(4,1),nuts:nuts.map((p,i)=>!f(4,0,i)||f(4,3,i)),paint:d.paint}
  }
  return {enabled,openCount,roadOrder,bench,available,variant,reason,health,color,condition,pending,recommend,wait,event,roadResult,roadCard,gate,names,challenge,defence,output,gain,quote,loss,
    jobs,load,bonus,crew,period,tick,accrueKits,select,record,job,task,targets,count,act,test,pay,cost,can,fit,suggested,parts,total,get state(){return s}}
})();
