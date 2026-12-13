const btn=(id,text,ic,primary=false,disabled=false)=>`<button id="${id}" class="btn ${primary?'red':''}" ${disabled?'disabled':''}>${icon(ic)}${text}</button>`;
const actions=(...items)=>`<div class="btns">${items.join('')}</div>`;
const sub=text=>`<p class="sub">${text}</p>`;
const stats=items=>`<div class="stats">${items.map(([key,n])=>`<div><b>${n}</b><small>${key}</small></div>`).join('')}</div>`;
const entry=(ic,name,desc,c='#ffda93',tag='')=>`<div class="entry" style="--tone:${c}">${icon(ic)}<div><b>${name}</b><small>${tag}</small><p>${desc}</p></div></div>`;
function modal(title,html,wide=false,close=false){
  releaseControls();$('dialog').className=wide?'wide':'';
  $('hud').inert=$('menu').inert=$('tools').inert=true;
  $('dialog').innerHTML=`<h2 id="heading">${title}</h2>${close?`<button class="close" title="关闭" aria-label="关闭" id="close">${icon('x')}</button>`:''}${html}`;
  $('overlay').hidden=false;$('dialog').scrollTop=0;if(close)$('close').onclick=home;
}
function home(){
  state='menu';run=null;$('menu').inert=$('tools').inert=false;$('menu').hidden=$('tools').hidden=false;$('hud').hidden=$('overlay').hidden=true;releaseControls();size();
  const ch=slot?.ch??min(11,bank.cleared);
  $('start').querySelector('strong').textContent=slot?'续上仙途':bank.cleared===12?'重游山海':'踏入仙途';
  $('chapterLine').textContent=slot?`${chapters[ch][0]} · ${missions[slot.room]} · ${clock(slot.t)}`:bank.cleared===12?'十二境 · 已圆满':`第 ${ch+1} 章 · ${chapters[ch][0]}`;
}
function notify(text,t=2){$('notice').textContent=text;noticeTime=t;$('notice').style.opacity=1}
function records(){
  state='info';const b=bank;
  modal('存档与战绩',stats([['山海卷',b.cleared+'/12'],['宝箱',b.boxes],['灵石',b.dust],['旧历练',b.old]])+
  `<p class="story">${slot?chapters[slot.ch][0]+' · '+missions[slot.room]+' · '+clock(slot.t):'暂无进行中的历练'}</p>`+
  sub(stored?(savedAt?'本机存档 · '+new Date(savedAt).toLocaleString('zh-CN'):'尚未落笔'):'未写入本机')+
  actions(btn('download','导出','download'),btn('upload','导入','upload'),...(slot?[btn('continue','继续','play',true)]:[]))+
  `<div class="rowlist log">${b.log.slice(0,12).map(o=>`<div class="record"><b>${chapters[o.ch][0]}</b><span>${o.win?'通关':missions[o.room]}</span><span>斩妖 ${o.k}</span><time>${clock(o.t)}</time></div>`).join('')}</div>`,false,true);
  $('download').onclick=exportSave;$('upload').onclick=()=>$('file').click();if(slot)$('continue').onclick=start;
}
function library(tab=0){
  if(typeof tab!=='number')tab=0;state='info';
  const tabs=[...schools,'合招','法宝','妖录'];
  const text=tab<9?book.filter(b=>b.s===tab).map(b=>entry(b.form?marks[tab]:'scroll-text',b.name,b.desc+(b.form?`<br>三重化境 · ${awaken[b.form]}`:''),hues[tab],(b.form?'招式':'心法')+(bank.known.includes(b.id)?' · 已习':''))).join(''):
    tab===9?links.map(([a,b,name,desc])=>entry('sparkles',name,desc,hues[a],schools[a]+' + '+schools[b])).join(''):
    tab===10?relics.map(([name,desc])=>entry('gem',name,desc)).join(''):
    beasts.map((name,i)=>`<div class="entry"><div class="portrait" style="background-position:${i%6*20}% ${floor(i/6)*100/3}%"></div><div><b>${name}</b><p>${['群袭','直线冲撞','远射','分裂幼体','震地','弧形弹幕','冰牢','环形散射','追雷','迂回突进','召唤','疾行炎爆'][i]} · ${chapters[i][1]}</p></div></div>`).join('');
  modal('山海图鉴',sub(`功法 ${bank.known.length} / 108`)+`<div class="tabs">${tabs.map((t,i)=>`<button data-tab="${i}" class="${i===tab?'selected':''}">${t}</button>`).join('')}</div><div class="list">${text}</div>`,true,true);
  document.querySelectorAll('[data-tab]').forEach(el=>el.onclick=()=>library(+el.dataset.tab));
  document.querySelectorAll('.portrait').forEach(el=>el.style.backgroundImage=`url(${art.demons.src})`);
}
function mountain(){
  state='info';modal('山门',sub(`灵石 ${bank.dust} · 修复 ${bank.halls.reduce((a,b)=>a+b,0)} / 30`)+`<div class="list halls">${halls.map(([name,desc,ic],i)=>{
    const level=bank.halls[i],price=12+level*9;
    return `<button class="entry" style="--tone:${hues[i]}" data-hall="${i}" ${level===5||price>bank.dust?'disabled':''}>${icon(ic)}<div><b>${name}</b><small>${level} / 5</small><p>${desc} · ${level===5?'圆满':price+' 灵石'}</p></div></button>`;
  }).join('')}</div>`,true,true);
  document.querySelectorAll('[data-hall]').forEach(el=>el.onclick=()=>{const i=+el.dataset.hall,price=12+bank.halls[i]*9;if(bank.dust<price||bank.halls[i]>=5)return;bank.dust-=price;bank.halls[i]++;persist();chime();mountain()});
}
function chapterMap(){
  state='info';modal('山海卷',sub(`已破 ${bank.cleared} / 12 境`)+`<div class="chapterGrid">${chapters.map(([n,b],i)=>`<button data-ch="${i}" ${i>bank.cleared?'disabled':''}>${icon(i>bank.cleared?'lock':i<bank.cleared?'check':'mountain')}<span>${i+1} · ${n}<small>${b}</small></span></button>`).join('')}</div>`,true,true);
  document.querySelectorAll('[data-ch]').forEach(el=>el.onclick=()=>{
    const ch=+el.dataset.ch;if(ch>bank.cleared)return;
    if(!slot){selectStyle(ch);return}
    modal('另起一程',sub('将替换正在进行的章节，山门与图鉴保留。')+actions(btn('keep','返回','arrow-left'),btn('new','重新开局','sword',true)));
    $('keep').onclick=chapterMap;$('new').onclick=()=>selectStyle(ch);
  });
}
function selectStyle(ch){
  state='info';modal(chapters[ch][0],`<p class="story">${chapters[ch][3]}</p><div class="styles">${styles.map(([name,combo,ic,ids],i)=>`<button class="stylePick" data-style="${i}" style="--tone:${hues[book[ids[0]].s]}">${icon(ic)}<b>${name}</b><span>${ids.map(j=>book[j].name).join(' · ')}</span><small>${combo}</small></button>`).join('')}</div>`,true,true);
  document.querySelectorAll('[data-style]').forEach(el=>el.onclick=()=>begin(ch,+el.dataset.style));
}
function summary(){
  const g=run;return sub(`${chapters[g.ch][0]} · ${missions[g.room]} · 第 ${g.lv} 重`)+stats([['斩妖',g.k],['宝箱',g.opened],['铜钱',g.coins],['历时',clock(g.t)]])+`<div class="tags">${g.links.map(i=>`<b>${links[i][2]}</b>`).join('')}${Object.keys(g.skills).map(id=>`<span style="color:${hues[book[id].s]}">${book[id].name}${has(id)>1?' ×'+has(id):''}</span>`).join('')}${g.relics.map((n,i)=>n?`<span>${relics[i][0]} ×${n}</span>`:'').join('')}</div>`;
}
function pauseGame(){
  if(!['play','pause'].includes(state))return;state='pause';persist();
  modal('暂歇',summary()+actions(btn('exit','存档回山','save'),btn('mute',on?'静音':'声音',on?'volume-2':'volume-x'),btn('go','继续','play',true)),true);
  $('exit').onclick=home;$('go').onclick=play;$('mute').onclick=toggleSound;
}
function finish(win){
  const g=run;state='end';const earning=(win?28:4)+g.room*2+floor(g.k/90);
  bank.dust+=earning;bank.seconds+=g.t;bank.log.unshift({win,ch:g.ch,k:g.k,t:g.t,room:g.room});bank.log=bank.log.slice(0,100);
  if(win)bank.cleared=max(bank.cleared,g.ch+1);slot=null;persist();chime(win);
  const complete=win&&g.ch===11;
  modal(complete?'长生归来':win?'破境':'历练结束',summary()+`<p class="story">${complete?'天锁已破，云海之下，万家灯火次第亮起。<br>':''}灵石 +${earning}</p>`+actions(btn('exit','回山门','home'),btn('again',win&&!complete?'下一章':'再入仙途','sword',true)),true);
  $('exit').onclick=home;$('again').onclick=()=>{home();selectStyle(win&&!complete?g.ch+1:g.ch)};
}
