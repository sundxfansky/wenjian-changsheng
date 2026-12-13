const has=id=>run.skills[id]||0, relic=i=>run.relics[i]||0, bonded=i=>run.links.includes(i);
const polar=(o,a,r)=>({x:o.x+cos(a)*r,y:o.y+sin(a)*r});
const live=(o,r=230)=>run.foes.filter(e=>e.hp>0&&dist(e,o)<r);
const fx=(type,o,life,color,extra={})=>{if(run.fx.length<360)run.fx.push({type,x:o.x,y:o.y,life,cap:life,color,...extra})};
function motes(o,c,n=5){for(let i=0;i<n;i++)fx('spark',o,rand(.18,.48),c,{a:rand(0,tau),r:rand(7,37)})}
const barrier=(n,cap=60)=>{let p=run.p;p.shield=max(p.shield,min(cap,p.shield+n))};
function heal(n){
  if(!n)return;const p=run.p;n=Math.ceil(n*(1+.6*has(68)));const amount=min(p.cap-p.hp,n);
  if(has(71))barrier(n-amount,40);p.hp+=amount;
  if(amount)fx('text',p,.65,'#9dffad',{text:'+'+amount});
  if(bonded(3)&&run.t>=run.bloom){run.bloom=run.t+.55;blast(p,68,36,8)}
}
function hurt(n){
  const g=run,p=g.p;if(p.inv>0||p.hp<=0)return;
  p.inv=.73+.5*has(82);if(p.ice){p.ice=false;fx('wave',p,.5,hues[2],{r:45});return}
  n=round(n*(1+.15*has(80))*(1-.2*has(102))*(has(106)&&!p.moving?.65:1)*(1+(g.curse>0?.38:0)));
  const blocked=min(p.shield,n);p.shield-=blocked;n-=blocked;p.hp=max(0,p.hp-n);g.shock=.22;
  fx('text',p,.58,n?'#ff8d72':hues[2],{text:n?'-'+n:'护体'});tone(141,.24,.16,'triangle',.48);
  if(has(33))for(const e of live(p,74))e.freeze=e.big?.45:2;
  if(has(104))radial(p,12,48,8);
  if(bonded(8)){const k=live(p,76).length;blast(p,76,40,6);heal(min(10,k*2))}
  if(!p.hp&&has(21)&&!g.revived){g.revived=true;p.hp=Math.ceil(p.cap*.6);p.inv=3;radial(p,30,110,1);notify('浴火重生')}
}
function defeat(e){
  const g=run;e.hp=0;g.k++;g.chain=2;g.kRoom++;if(e.elite)g.hunted++;
  motes(e,hues[e.kind%9],e.elite?12:4);fx('wave',e,.26,'#ffbe79',{r:e.r*1.6});
  if(!e.big){
    g.gems.push({x:e.x,y:e.y,t:0,v:e.elite?6:1});
    if(random()<.012+.04*has(69))g.gems.push({x:e.x+4,y:e.y,t:0,v:0});
    if(e.elite&&!e.mimic&&(g.hunted===1||random()<.38))dropChest(e,choose([0,1,2,3,4]));
    if(e.mimic)dropChest(e,5);
    if(g.k%8===0)g.coins+=2;
    if(g.curse>0&&!--g.curse){g.coins+=25;notify('血契已解 · 铜钱 +25')}
    if(has(81)&&g.k%18===0)heal(6);
    if(has(19)&&e.burn>0)blast(e,48,42,1);
    if(has(31)&&e.slow>0)radial(e,6,19,2);
    if(e.kind===3&&!e.child&&g.foes.length<43)for(let j of [-1,1]){const t=spawn(0,0,1);Object.assign(t,{x:e.x+j*12,y:e.y,child:true,hp:12,r:6})}
  }
}
function hit(e,n,s=-1,proc=true){
  if(!e||e.hp<=0)return;
  const g=run,p=g.p;
  const frost=e.slow>0||e.freeze>0;
  const crit=random()<.05+.16*has(9)+.06*relic(3)+(frost?.3*has(35):0);
  const power=1+.05*bank.halls[0]+.18*has(6)+.09*relic(0)+.36*has(80)+g.boost+(g.chain>0?.22*has(20):0)+(p.hp<p.cap*.5?.6*has(78):0)+(e.big||e.elite?.36*has(45):0)+(p.shield?.3*has(105):0)+(e.burn>0?.35*has(23):0)+(p.moving&&s>=0?.25*has(57):0);
  n=max(1,round(n*power*(e.mark>0?1.22:1)*(crit?2+.8*has(10):1)));
  if(e.big){
    if(g.ward)return;
    const floorHP=e.phase<2?Math.ceil(e.cap*(e.phase? .34:.68)):0;
    if(floorHP&&e.hp-n<=floorHP){
      n=e.hp-floorHP;e.phase++;e.cd=.15;e.tell=e.rush=0;
      g.ward={...polar(p,angle(e,p)+rand(-1.1,1.1),102),life:9};
      fx('wave',e,.5,hues[3],{r:95});notify('护印现世 · 踏阵破印');
    }
  }
  e.hp-=n;e.blink=.075;
  if((crit||e.big||e.hp<=0)&&(!e.big||g.t>=e.numberAt)){fx('text',e,.42,crit?'#ffdd75':'#e6fff8',{text:n,crit});if(e.big)e.numberAt=g.t+.1}
  if(e.hp<=0){defeat(e);return}
  if(!proc)return;
  if((s===1&&frost||s===2&&e.burn>0)&&bonded(1)&&g.t>e.melt){e.melt=g.t+.8;blast(e,59,65,2)}
  if(s===1||s===-1&&has(18)){e.burn=2.5;e.dot=max(e.dot,7)}
  if(s===2||s===-1&&has(30))e.slow=2;
  if(s===3){if(!e.big)e.freeze=.27;if(bonded(5)&&g.t>g.ember){field(e,45,22,1);g.ember=g.t+1.5}}
  if(s===4&&!e.big){Object.assign(e,polar(e,angle(p,e),6));if(bonded(6))for(const u of live(e,40))if(!u.big)u.freeze=.7}
  if(s===5){e.poison=3;e.dot=max(e.dot,6)}
  if(s===6&&++g.drain%10===0)heal(3);
  if(s===7)e.mark=3;
  if(s===8&&++g.armor%15===0)barrier(5);
  if(crit&&bonded(4)&&g.t>g.phantom){g.phantom=g.t+.38;launch(p,angle(p,e),32,6,'p',e)}
  if(has(79)&&!e.big&&e.hp>0&&e.hp<e.cap*.18)defeat(e);
}
function blast(o,r,dmg,s,proc=false){
  const radius=r*(1+.25*has(59));fx('wave',o,.45,hues[s],{r:radius});motes(o,hues[s]);
  for(const e of live(o,radius))hit(e,dmg,s,proc);
}
function launch(o,a,n,s,form,target=null,extra=0){
  if(run.shots.length>155)return;
  const speed=form==='b'?226:form==='p'?206:294;
  const q={x:o.x,y:o.y,a,n,s,form,speed,age:0,life:form==='o'?2.6:form==='b'?1.65:1.36,track:target?.id||0,hit:[],pierce:extra+(s===0?1:0)+(['s','p'].includes(form)?2*has(8):0),trail:[]};
  run.shots.push(q);return q;
}
function radial(o,count,n,s){const a=rand(0,tau);count+=5*has(94);for(let j=0;j<count;j++)launch(o,a+tau*j/count,n,s,'r')}
function field(o,r,dmg,s,pull=false,follow=false){run.fields.push({x:o.x,y:o.y,r:r*(1+.25*has(59)),dmg,s,pull,follow,time:2.75,cd:0})}
function strike(o,dmg,s,r,delay){run.falls.push({x:o.x,y:o.y,dmg,s,r,time:delay,cap:delay})}
function arc(o,a,length,n,s){
  const end=polar(o,a,length);fx('beam',o,.33,hues[s],{tx:end.x,ty:end.y});
  for(const e of live(o,length+15)){
    const along=(e.x-o.x)*cos(a)+(e.y-o.y)*sin(a),side=abs((e.x-o.x)*sin(a)-(e.y-o.y)*cos(a));
    if(along>0&&side<e.r+9)hit(e,n,s);
  }
}
function chain(o,n,s,count){
  const seen=[];let prev=o;
  for(let i=0;i<count+3*has(44);i++){
    const e=live(prev,i?145:245).filter(u=>!seen.includes(u)).sort((a,b)=>dist(a,prev)-dist(b,prev))[0];
    if(!e)break;seen.push(e);fx('bolt',prev,.31,hues[s],{tx:e.x,ty:e.y});hit(e,n,s);prev=e;
  }
  return prev;
}
function orbit(i,n,r,power,s,reverse=false){
  const q=launch(run.p,tau*i/n,power,s,'o',null,60);
  if(q){q.orbit=r;q.reverse=reverse}
}
function cast(id,near){
  const {form,s,dmg,n,r}=book[id],p=run.p,target=near[0],a=angle(p,target),power=dmg*(1+.45*(has(id)-1));
  const ascended=has(id)===3;
  const at=i=>near[i%near.length];
  if(form==='r')radial(p,n,power,s);
  if(form==='t'){const last=chain(p,power,s,n);if(ascended)blast(last,61,power*.85,s,true)}
  if(form==='a')blast(target,r,power,s,true);
  if(form==='v'||form==='h')field(target,r,power,s,form==='v');
  if(ascended){
    if(form==='r')for(let j=0;j<5;j++)orbit(j,5,52,power*.46,s,true);
    if(form==='a')field(target,r,power*.25,s);
    if(form==='v'||form==='h')field(p,r*.84,power*.59,s,form==='v',true);
    if(form==='p')for(let j=0;j<3;j++)launch(p,a+(j-1)*1.25,power,s,'p',at(j));
  }
  for(let i=0;i<n;i++){
    const aim=at(i),spread=i-(n-1)/2;
    if(form==='l'){
      const direction=angle(p,aim)+spread*.1;arc(p,direction,r,power,s);
      if(ascended)strike(polar(p,direction,min(r,dist(p,aim))),power*.84,s,51,.24);
    }
    if(form==='m'){strike(aim,power,s,r,.29+i*.095);if(ascended)strike(aim,power*.6,s,r*1.12,.68+i*.095)}
    if(form==='s'||form==='p')launch(polar(p,a+1.57,spread*5),angle(p,aim)+(form==='p'?spread*.49:0),power,s,form,aim);
    if(ascended&&form==='s')launch(polar(p,a+1.57,spread*5+17),angle(p,aim),power*.68,s,'s',aim);
    if(form==='b'||form==='f'){
      const q=launch(p,a+spread*(form==='b'?.34:.18),power,s,form,null,form==='b'?30:1);
      if(ascended&&form==='b'&&i===floor(n/2)&&q)q.split=true;
      if(ascended&&form==='f')launch(p,a+pi+spread*.18,power,s,form,null,1);
    }
    if(form==='o'){orbit(i,n,r,power,s);if(ascended)orbit(i,n,r*.62,power*.58,s,true)}
  }
}
const dashCD=()=>max(.85,2.6-.8*has(55)-.18*relic(7)),ultCD=()=>14-3*has(11);
function dash(){
  if(state!=='play'||run.p.dash>0)return;const g=run,p=g.p,v=moveInput();if(v.len){p.dx=v.x;p.dy=v.y}
  p.frozen=0;p.step=.18;p.dash=dashCD();p.inv=max(p.inv,.4+.45*has(58));tone(619,.21,.1,'triangle',.19);
  if(has(22))field(p,52,24,1);if(has(47))field(p,66,26,3);
  if(has(56))g.hostile=g.hostile.filter(o=>dist(o,p)>100);
  if(bonded(2))field(p,60,16,7,true,true);
  if(has(83)&&++g.steps%3===0)radial(p,15,38,6);
}
function ultimate(){
  if(state!=='play'||run.p.ult>0)return;const g=run,p=g.p;
  p.ult=ultCD();p.inv=max(1.1,p.inv);g.hostile=[];g.shock=.17;
  if(has(107))heal(12);
  for(let i=0;i<=has(11);i++)g.echo.push({time:.08+.48*i});
  const near=live(p,235);for(let i=0;i<7*has(46)+3*relic(11);i++)strike(near[i%near.length]||polar(p,rand(0,tau),90),61,3,39,.23+i*.073);
  for(let i=0;i<6;i++)tone(220*2**(i/5),.92,.13,'triangle',1.16,i*.035);
}
function attacks(dt){
  const g=run,p=g.p;g.swing-=dt;g.chain-=dt;g.frenzy-=dt;
  for(const e of g.echo)if((e.time-=dt)<=0){blast(p,208,135,0,true);radial(p,28,44,0);fx('nova',p,.75,hues[0])}
  g.echo=g.echo.filter(e=>e.time>0);
  if(g.swing<=0&&g.foes.length){
    const targets=live(p,228).sort((a,b)=>dist(a,p)-dist(b,p));
    if(targets.length){
      for(let j=0;j<=has(7);j++){const t=targets[j%targets.length];launch(p,angle(p,t),24+g.room*3,-1,'s',t)}
      g.volley++;if(has(42)&&g.volley%4===0)chain(p,36,3,3);
      if(bonded(0)&&g.volley%5===0)arc(p,angle(p,targets[0]),230,79,3);
      g.swing=.41/(1+.12*relic(6));tone(1060,.105,.036,'sine',.5);
    }
  }
  for(const id of g.active){
    g.cool[id]-=dt*(g.frenzy>0?2:1);
    if(g.cool[id]>0)continue;
    const near=live(p,215).sort((a,b)=>dist(a,p)-dist(b,p));
    if(!near.length){g.cool[id]=.16;continue}
    cast(id,near);g.cool[id]=book[id].cd*(1-.16*has(43));
  }
  for(const f of g.fields){
    if(f.follow){f.x=p.x;f.y=p.y}f.time-=dt;f.cd-=dt;
    if(f.cd<=0){f.cd=.51;for(const e of live(f,f.r)){if(f.pull&&!e.big)Object.assign(e,polar(e,angle(e,f),min(19,dist(e,f))));hit(e,f.dmg,f.s)}}
  }
  g.fields=g.fields.filter(o=>o.time>0);
  for(const f of g.falls)if((f.time-=dt)<=0){blast(f,f.r,f.dmg,f.s,true);fx('beam',f,.25,hues[f.s],{tx:f.x+74,ty:f.y-215})}
  g.falls=g.falls.filter(o=>o.time>0);
  for(const q of g.shots){
    q.age+=dt;q.life-=dt;
    if(q.age*55%1<dt*55){q.trail.push([q.x,q.y]);if(q.trail.length>6)q.trail.shift()}
    if(q.form==='o'){
      q.a+=dt*(q.reverse?-4.3:3.7);Object.assign(q,polar(p,q.a,(q.orbit||53)*min(1,q.age*4)));if(floor(q.age*3)!==floor((q.age-dt)*3))q.hit=[];
    }else{
      let t=g.foes.find(e=>e.id===q.track&&e.hp>0);
      if(q.form==='p'&&!t)t=live(q,149).find(e=>!q.hit.includes(e.id));
      if(q.form==='b'&&q.age>.68){t=p;if(!q.back){q.back=true;q.hit=[];if(q.split)radial(q,12,q.n*.86,q.s)}if(dist(q,p)<10)q.life=0}
      if(t){const a=angle(q,t);q.a+=atan2(sin(a-q.a),cos(a-q.a))*(q.form==='p'?min(1,dt*8):1)}
      Object.assign(q,polar(q,q.a,q.speed*dt));
    }
    for(const e of g.foes){if(e.hp<=0||abs(e.x-q.x)>e.r+5||dist(e,q)>e.r+5||q.hit.includes(e.id))continue;
      q.track=0;q.hit.push(e.id);hit(e,q.n,q.s);if(q.pierce--<=0){q.life=0;break}
    }
  }
  g.shots=g.shots.filter(q=>q.life>0);
}
