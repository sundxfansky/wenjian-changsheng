const boss=()=>run.foes.find(e=>e.big&&e.hp>0);
function spawn(kind,a=rand(0,tau),distance=0,elite=false){
  const g=run,p=g.p,big=kind>=12,k=kind%12;
  const r=distance||min(252,W*.5/max(.01,abs(cos(a))),H*.5/max(.01,abs(sin(a))))+13;
  const scale=(1+.089*g.ch)*(1+.49*g.room+.027*g.room*g.room);
  const hp=big?(43000+6900*g.ch):[20,32,27,36,62,24,30,47,28,37,68,26][k]*scale*(elite?6.2:1);
  const e={...polar(p,a,r),id:++g.uid,kind,big,elite,hp,cap:hp,r:big?26:elite?16:10,
    spd:big?29:([38,55,33,38,25,34,28,39,43,53,23,51][k]+g.ch*.82)*(g.route===4?1.18:1),
    cd:big?1.6:rand(.9,2.8),volley:0,tell:0,aim:a,rush:0,blink:0,slow:0,freeze:0,mark:0,poison:0,burn:0,dot:0,tick:.5,melt:0};
  if(big){e.phase=0;e.numberAt=0}
  g.foes.push(e);return e;
}
function hazard(o,r,life,ice=false){run.zones.push({x:o.x,y:o.y,r,life,cap:life,ice})}
function shoot(e,a,v,curve=0){if(run.hostile.length<140)run.hostile.push({x:e.x,y:e.y,a,v:v*(e.slow>0&&has(34)?.6:1),curve,life:4.7,heavy:e.big})}
function spray(e,a,n,v,w=tau,c=0){for(let j=0;j<n;j++)shoot(e,a+(w===tau?tau*j/n:(j-(n-1)/2)*w/(n-1)),v,c)}
function bossMove(e,a,d){
  const g=run,p=g.p,k=g.ch,rage=e.hp<e.cap*.47,v=83+g.ch*2.2,n=8+(rage?4:0);e.volley++;
  const t=e.volley;const wheel=(num,rad,ice=false)=>{for(let j=0;j<num;j++)hazard(polar(p,t*.37+tau*j/num,rad),24,1.1+j*.036,ice)};
  if(k===0){spray(e,a,n,v);if(t%2===0)hazard(p,38,1.3)}
  if(k===1){spray(e,a,7,127,1.8);e.tell=.8;e.aim=a}
  if(k===2){wheel(6,60,true);spray(e,a,n,v,tau,.43)}
  if(k===3){for(let i=0;i<3;i++)spawn(3,a+tau*i/3,135);hazard(p,55,1.25)}
  if(k===4){for(let i=-2;i<=2;i++)hazard(polar(p,a+1.57,42*i),25,1.08);spray(e,a,n,v);e.tell=.69;e.aim=a}
  if(k===5){spray(e,t,n,v,tau,.79);spray(e,-t,n,v*.76,tau,-.67)}
  if(k===6){wheel(7,79);hazard(p,35,1.35);spray(e,a,6,123,1.43)}
  if(k===7){for(let i=-1;i<=1;i++)spray(e,a+i*1.5,4,112,.65);spawn(7,a,124);e.tell=.75;e.aim=a}
  if(k===8){for(let j=0;j<7;j++)hazard(polar(p,t,j*34-92),20,.75+j*.13);spray(e,t,n,94,tau,.35)}
  if(k===9){wheel(9,92,true);hazard(p,35,1.1,true);e.tell=.7;e.aim=a;spawn(9,a,145)}
  if(k===10){spray(e,t,n+5,96,tau,-.45);for(let i=0;i<4;i++)hazard(polar(p,a+i*1.57,41),25,1.2)}
  if(k===11){wheel(8,66);hazard(p,34,1.17);spray(e,t,n+5,v,tau,t%2?.4:-.4);if(rage)spawn(11,a,115)}
  if(rage&&t%2===0)spray(e,a,3,v*1.25,.6);e.cd=(rage?2.38:3.25)-g.ch*.04;
}
function monsters(dt){
  const g=run,p=g.p;
  for(let j=g.foes.length-1;j>=0;j--){
    const e=g.foes[j];if(e.hp<=0)continue;
    for(const k of ['blink','slow','freeze','mark','poison','burn','cd','tick'])e[k]-=dt;
    if(e.tick<=0){e.tick=.62;if(e.burn>0||e.poison>0)hit(e,e.dot*(e.burn>0&&e.poison>0?2:1),-2,false)}
    if(e.hp<=0||e.freeze>0)continue;
    const a=angle(e,p),d=dist(e,p),k=e.kind;
    if(d>(e.big?263:410)){
      Object.assign(e,polar(p,e.big?a+Math.PI:rand(0,tau),e.big?169:221));e.tell=e.rush=0;e.cd=1.35;continue;
    }
    if(e.tell>0){e.tell-=dt;if(e.tell<=0){e.rush=.37;e.cd=3.3}}
    else if(e.rush>0){e.rush-=dt;Object.assign(e,polar(e,e.aim,dt*341))}
    else{
      let v=e.spd*(e.slow>0?.49:1),b=a;
      if([2,5,6,8].includes(k)&&d<125)b+=d<81?Math.PI:(j%2?1.5:-1.5);
      if(k===9)b+=sin(g.t*3+e.id)*.87;
      if(k===11&&d<93)v*=1.5;
      Object.assign(e,polar(e,b,dt*v));
      if(e.cd<=0&&d<202){
        e.cd=rand(2.75,4.1);
        if(e.big)bossMove(e,a,d);
        else if(k===1||k===9){e.tell=.73;e.aim=a}
        else if(k===2)shoot(e,a,97);
        else if(k===4)hazard(e,52,1.15);
        else if(k===5)spray(e,a,4,78,1.3,.3);
        else if(k===6)hazard(p,24,1.48,true);
        else if(k===7)spray(e,a,6,76);
        else if(k===8){shoot(e,a,137);hazard(polar(p,a+1.57,30),20,1.3)}
        else if(k===10){if(g.foes.length<39)spawn(0,a,144);hazard(e,39,1)}
        else if(k===11)hazard(e,34,.97);
        if(e.elite)spray(e,a,7,79);
      }
    }
    if(dist(e,p)<e.r+6)hurt((e.big?20:e.elite?15:9)+floor(g.ch*.4));
    for(let i=0;i<j;i++){
      const u=g.foes[i],dx=e.x-u.x,dy=e.y-u.y,r=e.r+u.r-3;if(abs(dx)>r||abs(dy)>r)continue;
      const h=hypot(dx,dy)||1;if(h<r){const f=(r-h)*.4/h;if(!e.big){e.x+=dx*f;e.y+=dy*f}if(!u.big){u.x-=dx*f;u.y-=dy*f}}
    }
  }
  for(const b of g.hostile){b.a+=dt*b.curve;Object.assign(b,polar(b,b.a,b.v*dt));b.life-=dt;if(dist(b,p)<9){hurt(b.heavy?13:9);b.life=0}}
  g.hostile=g.hostile.filter(b=>b.life>0);
  for(const z of g.zones)if((z.life-=dt)<=0){
    fx('wave',z,.33,z.ice?hues[2]:hues[1],{r:z.r});fx('beam',z,.37,z.ice?hues[2]:hues[1],{tx:z.x+17,ty:z.y-140});
    if(dist(p,z)<z.r&&p.inv<=0){hurt(z.ice?13:16);if(z.ice)p.frozen=1.48}
  }
  g.zones=g.zones.filter(z=>z.life>0);
}
function dropChest(o,kind){
  const g=run;const chest={x:o.x,y:o.y,kind,id:++g.uid,lock:1};g.chests.push(chest);
  fx('wave',chest,.67,hues[[0,2,1,6,7,8][kind]],{r:45});motes(chest,'#ffdf88',15);
}
function collect(dt){
  const g=run,p=g.p;
  for(const o of g.gems){
    o.t+=dt;const d=dist(o,p);
    if(o.pull||d<87*(1+has(90))||o.t>7){
      o.pull=true;Object.assign(o,polar(o,angle(o,p),min(d,dt*(213+o.t*23))));
      if(d<12){o.dead=true;
        if(o.v){g.xp+=o.v*(1+.06*bank.halls[5]+.12*relic(5)+.2*has(90));g.orbs++;
          if(has(70)&&g.orbs%10===0)heal(2);if(bonded(7)&&g.orbs%8===0)radial(p,10,28,5);
        }else heal(9);
        tone(o.v?1270:670,.1,.025);
      }
    }
  }
  g.gems=g.gems.filter(o=>!o.dead);
  for(const c of g.chests){c.lock-=dt;const d=dist(c,p);if(d>48)c.passed=false;if(!c.passed&&c.lock<=0&&d<22){chestDialog(c);break}}
}
function omen(){
  const g=run,p=g.p,k=g.ch%4,stage=floor(g.ch/4),a=g.cycle++*2.399+g.ch*.73;
  g.omen+=max(21,33-stage*4);
  if(k===0){
    const centre=polar(p,a,124);for(let j=-3-stage;j<=3+stage;j++){
      const o=polar(centre,a+1.57,j*30),e=spawn(1,angle(p,o),dist(p,o));e.tell=1.56;e.aim=a+pi;
    }
  }else if(k===1){
    for(let j=0;j<7+stage*2;j++)hazard(polar(p,a+j*2.39,j*15),30,1.27+j*.15);
  }else if(k===2){
    for(let j=-4;j<=4;j++)for(let i=0;i<=stage;i++)hazard(polar(polar(p,a,j*39),a+pi/2,i*66),21,1.17+.065*j+i*.46,true);
  }else{
    for(let j=0;j<3+stage;j++){
      const e=spawn((g.ch+2)%12,a+j*tau/(3+stage),151);spray(e,angle(e,p),4+stage,68,.95,(j%2?1:-1)*.21);
    }
  }
}
function director(dt){
  const g=run,p=g.p,r=g.room,dtm=g.elapsed;
  g.spawn-=dt;
  const pool=5+min(7,floor(g.ch*.85)+r);
  const kind=()=>((floor(random()*pool)+g.ch)%12);
  if(g.spawn<=0&&g.foes.length<43){
    spawn(kind());g.spawn=max(.31,.78-r*.046-g.ch*.014-.12*(g.route===1)-min(.14,dtm*.0015));
    if(g.bossLive)g.spawn=1.8;
  }
  if(dtm>=g.wave&&!g.bossLive){
    g.wave+=17;let n=5+floor(g.ch/3)+r;
    for(let j=0;j<n&&g.foes.length<49;j++)spawn(kind(),j*tau/n,rand(142,187));
  }
  if(dtm>=g.elite&&!g.bossLive){g.elite+=r===3?23:56;spawn(kind(),rand(0,tau),144,true)}
  if(dtm>=g.nextChest&&dtm<times[r]-7){
    const a=rand(0,tau);dropChest(polar(p,a,rand(65,112)),g.opened===0&&!g.room?0:choose([0,1,2,3,4]));
    g.nextChest+=53;
  }
  if(!g.bossLive&&dtm>g.omen)omen();
  if(g.ward){
    g.ward.life-=dt;const broken=dist(p,g.ward)<25;
    if(broken||g.ward.life<=0){
      const e=boss();
      if(broken){g.hostile=[];barrier(14);motes(g.ward,hues[4],24);if(e)e.freeze=1.4;notify('破印 · 护盾 +14',1.35)}
      else if(e)spray(e,angle(e,p),16,101,tau,.32);
      g.ward=null;
    }
  }
  if((r===4||g.route===2)&&dtm>g.trap){g.trap+=r===4?4:9;hazard(p,35,1.16);if(r===4)hazard(polar(p,atan2(p.dy,p.dx),87),26,1.44,g.ch%2===0)}
  if(r===1&&g.nodes<6&&dist(p,g.point)<25){
    g.nodes++;motes(g.point,hues[4],18);g.point=polar(p,rand(0,tau),rand(113,196));g.coins+=5;heal(4);
  }
  if(r===2&&dist(p,g.point)<91)g.hold+=dt;
  if(dtm>=times[r]&&r===5&&!g.bossLive){g.bossLive=true;spawn(12+g.ch,-1.29,127);tone(142,1.4,.2,'triangle',.45)}
}
function metObjective(){const g=run;return [g.kRoom>=150,g.nodes>=6,g.hold>=50,g.hunted>=3,g.p.hp>=.5*g.p.cap][g.room]}
function objective(){
  const g=run;
  if(g.room===5)return g.ward?'踏阵破印 · '+Math.ceil(g.ward.life)+' 秒':g.bossLive?'决战 · 第 '+(1+(boss()?.phase||0))+' 阶':'首领将至';
  const target=['斩妖 '+min(150,g.kRoom)+'/150','灵脉 '+g.nodes+'/6','守阵 '+min(50,floor(g.hold))+'/50 秒','猎首 '+min(3,g.hunted)+'/3','气血 ≥ 50%'][g.room];
  return target+(metObjective()?' · 双宝已达成':' · 争双宝');
}
function tick(dt){
  const g=run,p=g.p;g.t+=dt;g.elapsed+=dt;g.shock=max(0,g.shock-dt);noticeTime-=dt;
  const v=moveInput();p.moving=!!v.len;
  p.inv-=dt;p.frozen=max(0,p.frozen-dt);p.dash=max(0,p.dash-dt);p.ult=max(0,p.ult-dt);
  if(p.step>0){p.step-=dt;fx('echo',p,.17,hues[4],{face:p.facing});p.x+=p.dx*dt*397;p.y+=p.dy*dt*397}
  else if(v.len){p.dx=v.x;p.dy=v.y;if(abs(v.x)>.05)p.facing=Math.sign(v.x);const sp=96*(1+.22*has(54)+.08*relic(2))*v.len*(p.frozen?.55:1);p.x+=v.x*dt*sp;p.y+=v.y*dt*sp}
  if(g.t>=g.regen){g.regen=g.t+6;heal(4*has(67))}
  if(g.t>=g.bell){g.bell=g.t+8;heal(2*relic(9))}
  if(has(32)&&g.t>=g.ice){p.ice=true;g.ice=g.t+18}
  director(dt);attacks(dt);monsters(dt);g.foes=g.foes.filter(e=>e.hp>0);
  for(const f of g.fx)f.life-=dt;g.fx=g.fx.filter(f=>f.life>0);
  if(p.hp<=0){finish(false);return}
  if(g.room===5&&g.bossLive&&!boss()){finish(true);return}
  if(g.room!==5&&g.elapsed>=times[g.room]){clearRoom();return}
  collect(dt);if(state!=='play')return;
  if(g.xp>=g.need){g.xp-=g.need;g.lv++;g.need=15+g.lv*5;draft()}
  if(g.t>=nextSave){nextSave=g.t+5;persist()}
}
