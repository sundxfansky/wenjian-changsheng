const $=id=>document.getElementById(id),canvas=$('world'),ctx=canvas.getContext('2d',{alpha:false});
const art={},tau=Math.PI*2,{sin,cos,atan2,hypot,abs,min,max,round,floor,random}=Math;
const clamp=(a,b,c)=>min(c,max(a,b)), rand=(a,b)=>a+random()*(b-a), choose=a=>a[floor(random()*a.length)];
const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y), angle=(a,b)=>atan2(b.y-a.y,b.x-a.x);
const touch=matchMedia('(pointer:coarse)').matches;
document.body.classList.toggle('touch',touch);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let state='menu',run=null,W,H,tall=false,lastTime=0,frameTime=0,menuView,noticeTime=0;
function icon(name){return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconData[name].map(([t,attrs])=>`<${t} ${Object.entries(attrs).map(([k,v])=>`${k}="${v}"`).join(' ')}/>`).join('')}</svg>`}
document.querySelectorAll('[data-icon]').forEach(n=>n.outerHTML=icon(n.dataset.icon));
function load(key,fallback){try{return JSON.parse(localStorage.getItem('wjcs.1.'+key))??fallback}catch{return fallback}}
function save(key,value){try{localStorage.setItem('wjcs.1.'+key,JSON.stringify(value))}catch{}}
let audio,on=load('sound',true),master,nextNote=0,noteIndex=0;
function activate(){
  if(!on)return;
  try{
    if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();master=audio.createGain();master.gain.value=.54;master.connect(audio.destination)}
    if(audio.state==='suspended')audio.resume().catch(()=>{});
  }catch{}
}
function tone(f,len=.35,vol=.12,type='sine',bend=1,delay=0){
  if(!audio||!on||document.hidden)return;
  const t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*bend,t+len);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+len);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+len+.02);
}
function chime(won=true){(won?[293.66,440,587.33,880]:[392,293.66,196,146.83]).forEach((n,i)=>tone(n,1.2,.16,'sine',1,.12*i))}
function music(){
  if(!audio||!on||audio.currentTime<nextNote)return;
  const seq=[293.66,440,587.33,659.25,587.33,0,440,392,329.63,392,440,0,293.66,329.63,392,0,220,293.66,392,440,587.33,659.25,880,0,659.25,587.33,440,392,329.63,293.66,0,0];
  const f=seq[noteIndex%seq.length];
  if(f){tone(f,1.6,.08,'sine');tone(f*2,.54,.024,'triangle');tone(f,1,.019,'sine',1,.26)}
  if(noteIndex%4===0)tone([146.83,110,98,110][(noteIndex>>2)%4],2.8,.1,'triangle');
  noteIndex++;nextNote=audio.currentTime+(state==='play'?.43:.62);
}
function soundUI(){
  $('sound').innerHTML=icon(on?'volume-2':'volume-x');$('sound').title=on?'关闭声音':'开启声音';$('sound').setAttribute('aria-label',$('sound').title);
  if(master)master.gain.value=on?.54:0;
}
function toggleSound(){on=!on;activate();soundUI();save('sound',on);if(on)tone(659);if(state==='pause')pauseGame()}
function clock(t){t=max(0,Math.ceil(t));return String(floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')}
