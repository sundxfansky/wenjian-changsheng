function start(){
  activate();if(!slot){selectStyle(min(11,bank.cleared));return}
  run=slot;enter();if(run.pending)showPending();else play();
}
function enter(){
  $('menu').hidden=$('tools').hidden=true;$('hud').hidden=false;
  noticeTime=0;size();hud();nextSave=run.t+5;
}
function play(){
  state='play';run.pending=null;$('hud').inert=false;$('overlay').hidden=true;lastTime=performance.now();releaseControls();persist();
}
function begin(ch,style){
  const hp=115+bank.halls[1]*12;
  run={ch,style,room:0,elapsed:0,t:0,k:0,lv:1,xp:0,need:7,coins:24,opened:0,keys:1+bank.halls[3],rolls:4+bank.halls[2],
    p:{hp,cap:hp,shield:0,x:0,y:0,dx:-1,dy:0,facing:-1,ice:false},
    skills:{},active:[],links:[],cool:{},relics:Array(12).fill(0),uid:0,revived:false,regen:6,bell:8,ice:0,chain:0,shock:0,
    volley:0,steps:0,armor:0,drain:0,orbs:0,curse:0,boost:0,bloom:0,ember:0,phantom:0,frenzy:0,route:-1,fx:[]};
  for(const id of styles[style][3])learn(id);enterRoom();chime();
}
function enterRoom(){
  const g=run,p=g.p;
  Object.assign(g,{foes:[],shots:[],fields:[],falls:[],echo:[],zones:[],gems:[],chests:[],hostile:[],fx:[],
    shock:0,spawn:.7,elapsed:0,wave:10,elite:17,bossLive:false,nextChest:9,swing:0,trap:6,kRoom:0,hold:0,nodes:0,hunted:0,point:{x:0,y:0},ward:null,omen:24,cycle:0});
  Object.assign(p,{x:0,y:0,inv:1.5,step:0,frozen:0,ult:0,dash:0,moving:false});
  barrier(bank.halls[4]*6+relic(4)*18);
  if(g.room===1)g.point=polar(p,-.5,102);
  if(has(92))dropChest(polar(p,1,79),4);
  if(g.route===4){dropChest(polar(p,2.7,99),1);dropChest(polar(p,0,88),5)}
  for(const id of g.active)g.cool[id]=rand(.01,.42);
  enter();for(let i=0;i<7;i++)spawn((g.ch+i%3)%12,tau*i/7+.21,rand(92,132));
  notify(`${chapters[g.ch][0]} · ${missions[g.room]}`,1.7);play();
}
function learn(id){
  const g=run,b=book[id];g.skills[id]=has(id)+1;
  if(!bank.known.includes(id))bank.known.push(id);
  if(b.form&&!g.active.includes(id)){g.active.push(id);g.cool[id]=.03}
  if(id===66){g.p.cap+=40;heal(40)}if(id===91){g.rolls+=3;g.keys++}
  if(id===92&&g.chests)dropChest(polar(g.p,-1.2,79),4);
  const types=new Set(Object.keys(g.skills).map(i=>book[i].s));
  links.forEach(([a,b,n],i)=>{if(!bonded(i)&&types.has(a)&&types.has(b)){g.links.push(i);notify('合招 · '+n,2)}});
}
function sample(array,n){const a=array.slice(),out=[];while(a.length&&out.length<n)out.push(...a.splice(floor(random()*a.length),1));return out}
function grant(id){
  const g=run;g.relics[id]++;if(id===1){g.p.cap+=18;heal(18)}if(id===4)barrier(18);if(id===10){g.keys++;g.rolls+=2}
}
function pending(m){run.pending=m;persist();showPending()}
function draft(next='play',old=[]){
  const allowed=book.filter(b=>b.form?(has(b.id)?has(b.id)<3:run.active.length<7):!has(b.id));
  let pool=allowed.filter(b=>!old.includes(b.id));if(pool.length<3)pool=allowed;
  if(!pool.length){run.boost+=.1;proceed(next);return}
  const fav=pool.filter(b=>b.form&&(has(b.id)||run.active.length<5));
  const a=choose(fav.length?fav:pool),ids=[a.id,...sample(pool.filter(b=>b!==a),2).map(b=>b.id)];
  pending({type:'draft',ids,next});chime();
}
function proceed(next){
  if(next==='next'){run.room++;enterRoom();return}
  run.p.inv=max(run.p.inv,.72);play();
}
function prize(n=1,next='play'){pending({type:'prize',items:sample(relics.map((_,i)=>i),3),n,next})}
function chestDialog(c){pending({type:'chest',id:c.id});chime()}
function openChest(c,mode){
  const g=run,p=g.p;
  if(mode==='leave'){c.lock=6;c.passed=true;proceed();return}
  if(mode==='key'){if(!g.keys)return;g.keys--}
  if(mode==='coins'){if(g.coins<24)return;g.coins-=24}
  g.chests=g.chests.filter(b=>b!==c);g.opened++;bank.boxes++;bank.dust++;
  if(has(95))g.frenzy=15;if(has(103))barrier(18);
  fx('treasure',c,1.12,'#ffe388');motes(c,'#ffcc59',24);chime();
  if(mode==='split'){g.coins+=18;notify('铜钱 +18')}
  if(mode==='bronze'){g.coins+=22;g.keys++;heal(12);notify('铜钱 +22 · 玄钥 +1')}
  if(mode==='key')return prize(2);
  if(mode==='blood'){g.curse+=18;return prize(2)}
  if(mode==='fight'){
    const e=spawn(7,angle(p,c),86,true);e.mimic=true;notify('幻形甲卫 · 现身');
  }
  if(mode==='coins')return prize();
  if(mode==='draft')return draft();
  if(mode==='star'){g.rolls+=2;return prize()}
  if(mode==='gold')return prize(2);
  proceed();
}
function clearRoom(){
  const g=run;
  const success=metObjective();
  const recovery=22+12*relic(8);heal(recovery);g.keys++;bank.dust+=3;g.coins+=success?32:15;
  g.opened++;bank.boxes++;if(has(103))barrier(18);if(has(95))g.frenzy=15;
  const options=sample([0,1,2,3,4,5],3);
  if(g.room===0&&!options.includes(3))options[2]=3;
  if(g.room===2&&!options.includes(0))options[2]=0;
  g.reward=success?2:1;g.options=options;pending({type:'camp',success,recovery});chime();
}
function takeRoute(id){
  const g=run;g.route=id;
  if(id===0){heal(32);g.keys++}
  if(id===1)return prize(2,'next');
  if(id===2)return draft('next');
  if(id===3)return pending({type:'shop',stock:sample(relics.map((_,i)=>i),2)});
  if(id===5){g.p.hp=max(1,g.p.hp-15);g.rolls+=2;g.boost+=.1}
  proceed('next');
}
function showPending(){
  const g=run,m=g.pending;state='choose';
  const cards=arr=>`<div class="cards">${arr.map(([name,tip,desc,ic,c],i)=>`<button class="card" data-i="${i}" style="--tone:${c}">${icon(ic)}<div><b>${name}</b><small>${tip}</small><p>${desc}</p></div></button>`).join('')}</div>`;
  const bind=fn=>document.querySelectorAll('[data-i]').forEach(el=>el.onclick=()=>{if(g.pending===m)fn(+el.dataset.i)});
  if(m.type==='draft'){
    modal('悟道',sub(`第 ${g.lv} 重 · 招式 ${g.active.length} / 7`)+cards(m.ids.map(id=>{
      const b=book[id],types=g.active.map(n=>book[n].s).concat(Object.keys(g.skills).map(n=>book[n].s),b.s);
      const combo=links.filter(([x,y],i)=>!bonded(i)&&types.includes(x)&&types.includes(y)).map(a=>a[2]);
      const extra=has(id)===2?`<em>化境 · ${awaken[b.form]}</em>`:combo.length?`<em>合招 · ${combo.join('、')}</em>`:'';
      return [b.name,schools[b.s]+' · '+(b.form?`招式 ${has(id)+1} 重`:'心法'),b.desc+(has(id)?' 升重 +45% 基础威力。':'')+extra,b.form?marks[b.s]:'scroll-text',hues[b.s]];
    }))+actions(btn('reroll','重悟 · '+g.rolls,'refresh-cw',false,!g.rolls)),true);
    $('reroll').onclick=()=>{if(!g.rolls)return;g.rolls--;if(has(93))g.boost+=.04;draft(m.next,m.ids)};
    bind(i=>{learn(m.ids[i]);proceed(m.next)});
  }else if(m.type==='chest'){
    const c=g.chests.find(o=>o.id===m.id),k=c.kind;
    const choices=[
      [['bronze','收取灵物'],['draft','换取功法']],
      [['key','玄钥开启',!g.keys],['split','强拆']],
      [['blood','立下血契'],['leave','暂避']],
      [['fight','唤醒甲卫'],['coins','镇压',g.coins<24]],
      [['star','取星砂'],['draft','参悟星图']],
      [['gold','取双宝']]
    ][k];
    const info=['铜钱 +22、玄钥 +1、恢复 12 气血，或改选一门功法。','消耗一把玄钥自选两件法宝，或强拆得 18 铜钱。','自选两件法宝。再斩 18 妖前承伤增加 38%，解契获得 25 铜钱。','击败守匣甲卫可得金匣，或支付 24 铜钱直接取一件法宝。','取一件法宝和两次重悟，或另悟一门功法。','自选两件法宝。'][k];
    modal(boxes[k],`<div class="treasureIcon">${icon('gift')}</div>`+sub(`玄钥 ${g.keys} · 铜钱 ${g.coins}`)+`<p class="story">${info}</p>`+actions(...choices.map(([mode,name,off],i)=>btn(mode,name,i?'arrow-left':'key-round',i===0,off)),...(k===2?[]:[btn('leave','稍后','timer')])));
    for(const [mode] of choices)$(mode).onclick=()=>openChest(c,mode);$('leave').onclick=()=>openChest(c,'leave');
  }else if(m.type==='camp'){
    modal('镇境金匣',`<div class="treasureIcon">${icon('crown')}</div>`+sub(`${missions[g.room]} · ${m.success?'圆满':'过关'} · 法宝 ×${g.reward}`)+`<p class="story">铜钱 +${m.success?32:15} · 玄钥 +1 · 灵石 +3</p>`+actions(btn('open','开匣','gift',true)));
    $('open').onclick=()=>prize(g.reward,'route');
  }else if(m.type==='prize'){
    modal('择宝',sub(`尚可选 ${m.n} 件`)+cards(m.items.map(i=>[relics[i][0],`法宝 · 已有 ${relic(i)}`,relics[i][1],'gem',hues[i%9]])),true);
    bind(i=>{const id=m.items[i];grant(id);if(m.n>1)return prize(m.n-1,m.next);if(m.next==='route')pending({type:'route',options:g.options});else proceed(m.next)});
  }else if(m.type==='route'){
    modal('择路',sub(`下一境 · ${missions[g.room+1]}　气血 ${g.p.hp}/${g.p.cap}　铜钱 ${g.coins}`)+cards(m.options.map(i=>[routes[i][0],'岔路',routes[i][1],routes[i][2],hues[i]])),true);
    bind(i=>takeRoute(m.options[i]));
  }else if(m.type==='shop'){
    const items=[['还元丹','恢复 42 点气血',18],['玄钥','开启玄锁宝箱',15],...m.stock.map(i=>[...relics[i],42])];
    modal('行脚商会',sub(`铜钱 ${g.coins} · 气血 ${g.p.hp}/${g.p.cap}`)+items.map(([name,info,price],i)=>`<button class="shop" data-i="${i}" ${g.coins<price||!i&&g.p.hp>=g.p.cap?'disabled':''}><b>${name}</b><small>${info}</small><span>${price} 钱</span></button>`).join('')+actions(btn('go','前行','chevron-right',true)));
    bind(i=>{g.coins-=items[i][2];if(!i)heal(42);else if(i===1)g.keys++;else grant(m.stock[i-2]);pending(m)});$('go').onclick=()=>proceed('next');
  }
}
