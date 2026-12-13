const saveKey='wjcs.shanhai.2';
let bank,slot=null,nextSave=0,savedAt=0,stored=true;
function newBank(){
  const legacy=load('known',[]),log=load('history',[]);
  return {cleared:0,dust:0,halls:Array(6).fill(0),known:Array.isArray(legacy)?legacy.map(k=>oldIds[k]).filter(Number.isInteger):[],log:[],boxes:0,seconds:0,old:Array.isArray(log)?log.length:0};
}
const idx=(n,count)=>Number.isInteger(n)&&n>=0&&n<count;
const numeric=(o,fields)=>fields.split(' ').every(k=>Number.isFinite(o[k])&&Math.abs(o[k])<1e10);
const ids=(a,maxId,count)=>Array.isArray(a)&&a.length===count&&new Set(a).size===count&&a.every(i=>idx(i,maxId));
function valid(data){
  try{
    if(data.v!==2||!Number.isFinite(data.time))return false;
    const b=data.bank,g=data.slot;
    if(!idx(b.cleared,13)||b.halls.length!==6||!b.halls.every(n=>idx(n,6))||!ids(b.known,108,b.known.length)||!Array.isArray(b.log)||b.log.length>100||!b.log.every(a=>idx(a.ch,12)&&Number.isInteger(a.k)&&Number.isFinite(a.t)&&idx(a.room,6)&&typeof a.win==='boolean'))return false;
    if(![b.boxes,b.seconds,b.dust,b.old].every(n=>Number.isFinite(n)&&n>=0))return false;
    if(g===null)return true;
    if(!idx(g.ch,12)||!idx(g.room,6)||!idx(g.style,5)||g.ch>b.cleared||!idx(g.route+1,7))return false;
    if(!numeric(g,'t k lv elapsed rolls keys coins opened need xp uid regen bell ice chain shock volley steps armor drain orbs curse boost bloom ember phantom frenzy spawn wave elite nextChest swing trap kRoom hold nodes hunted omen cycle')||g.need<1||g.t<0)return false;
    if(!numeric(g.p,'x y hp cap shield inv dx dy facing step frozen ult dash')||g.p.hp<=0||g.p.hp>g.p.cap||!numeric(g.point,'x y'))return false;
    if(!['foes','chests','shots','hostile','gems','zones','fields','falls','echo','active','links','relics','fx'].every(k=>Array.isArray(g[k])&&g[k].length<1500))return false;
    if(!ids(g.links,9,g.links.length)||!ids(g.active,108,g.active.length)||g.active.length<2||g.active.length>7||!g.active.every(i=>book[i].form&&g.skills[i]&&Number.isFinite(g.cool[i])))return false;
    if(!Object.entries(g.skills).every(([i,k])=>idx(+i,108)&&String(+i)===i&&k>0&&idx(k,book[i].form?4:2)&&(!book[i].form||g.active.includes(+i)))||g.relics.length!==12||!g.relics.every(i=>idx(i,500)))return false;
    if(!g.chests.every(c=>idx(c.kind,6)&&numeric(c,'x y lock id'))||!g.foes.every(e=>idx(e.kind,24)&&numeric(e,'x y id hp cap r spd cd volley tell aim rush blink slow freeze mark poison burn dot tick melt')&&e.cap>0&&e.r>0&&(!e.big||idx(e.phase,3)&&Number.isFinite(e.numberAt))))return false;
    if(g.bossLive&&(!g.foes.some(e=>e.big&&e.hp>0)||g.room!==5)||g.ward&&(!g.bossLive||!numeric(g.ward,'x y life')))return false;
    if(!g.shots.every(q=>numeric(q,'x y a n speed age life track pierce')&&idx(q.s+1,10)&&['o','s','r','p','b','f'].includes(q.form)&&Array.isArray(q.hit)&&Array.isArray(q.trail)&&q.trail.length<=6&&q.trail.every(t=>Array.isArray(t)&&t.length===2&&t.every(Number.isFinite))))return false;
    for(const [k,keys] of Object.entries({echo:'time',gems:'x y t v',hostile:'x y a v curve life',zones:'x y r life cap',fields:'x y r dmg time cd',falls:'x y r dmg time cap'}))if(!g[k].every(o=>numeric(o,keys)))return false;
    if(g.fx.length||!g.fields.concat(g.falls).every(f=>idx(f.s,9)))return false;
    const m=g.pending;
    if(m){if(!['draft','chest','route','shop','prize','camp'].includes(m.type))return false;
      if(['route','camp','shop'].includes(m.type)&&g.room===5||['route','camp'].includes(m.type)&&!ids(g.options,6,3))return false;
      if(['draft','prize'].includes(m.type)&&(!['play','next','route'].includes(m.next)||g.room===5&&m.next!=='play'))return false;
      if(m.type==='draft'&&(m.next==='route'||m.ids.length<1||m.ids.length>3||!ids(m.ids,108,m.ids.length)||!m.ids.every(i=>book[i].form?(g.skills[i]?g.skills[i]<3:g.active.length<7):!g.skills[i])))return false;
      if(m.type==='chest'&&!g.chests.some(c=>c.id===m.id))return false;
      if(m.type==='route'&&!ids(m.options,6,3))return false;
      if(m.type==='camp'&&(![1,2].includes(g.reward)||typeof m.success!=='boolean'))return false;
      if(m.type==='shop'&&!ids(m.stock,12,2))return false;
      if(m.type==='prize'&&(!ids(m.items,12,3)||![1,2].includes(m.n)||m.next==='route'&&!ids(g.options,6,3)))return false;
    }
    return true;
  }catch{return false}
}
function parseSave(s){
  if(s.length>2000000)throw Error();
  const data=JSON.parse(s,(k,v)=>{if(['__proto__','prototype','constructor'].includes(k)||typeof v==='string'&&/[<>"'&]/.test(v))throw Error();return v});
  if(!valid(data))throw Error();return data;
}
function loadSave(){
  bank=newBank();
  try{const text=localStorage.getItem(saveKey);if(text){const a=parseSave(text);bank=a.bank;slot=a.slot;savedAt=a.time}}
  catch{stored=false;warn('自动存档暂不可用，请导出备份')}
}
function warn(msg){$('warning').hidden=false;$('warning').textContent=msg;setTimeout(()=>{$('warning').hidden=true},5400)}
function snapshot(){return JSON.stringify({v:2,time:savedAt,bank,slot},(k,v)=>k==='fx'?[]:v)}
function persist(){
  if(run&&state!=='end')slot=run;savedAt=Date.now();
  try{localStorage.setItem(saveKey,snapshot());stored=true}catch{stored=false;warn('本机写入失败，请及时导出备份')}
}
function exportSave(){
  const a=document.createElement('a');const u=URL.createObjectURL(new Blob([snapshot()],{type:'application/json'}));
  a.href=u;a.download=`问剑长生-${new Date().toISOString().slice(0,10)}.json`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);
}
async function readBackup(){
  const input=$('file'),file=input.files?.[0];input.value='';if(!file||state!=='info')return;
  try{
    if(file.size>2000000)throw Error();const d=parseSave(await file.text());
    if(state!=='info')return;
    modal('导入存档',`<p class="sub">已通关 ${d.bank.cleared} 章 · 图鉴 ${d.bank.known.length} / 108</p><p>将替换本机修行进度与战绩。</p>`+actions(btn('cancel','取消','arrow-left'),btn('accept','确认导入','upload',true)));
    $('cancel').onclick=records;$('accept').onclick=()=>{bank=d.bank;slot=d.slot;persist();home()};
  }catch{modal('存档无效','<p>文件损坏或版本不符，当前进度未变。</p>'+actions(btn('back','返回','arrow-left')));$('back').onclick=records}
}
loadSave();
