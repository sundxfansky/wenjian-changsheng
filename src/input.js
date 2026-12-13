const keys=new Set(),stick=$('stick'),pad=stick.firstElementChild;
let pointer=null,sx=0,sy=0,mx=0,my=0;
function moveInput(){
  let x=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft')),
      y=Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'));
  if(!x&&!y){x=mx;y=my}
  const d=hypot(x,y);return {x:x/(d||1),y:y/(d||1),len:min(1,d)};
}
function releaseControls(){keys.clear();pointer=null;mx=my=0;pad.style.transform='';stick.classList.remove('active');stick.removeAttribute('style')}
function drag(e){
  if(e.pointerId!==pointer)return;
  const dx=e.clientX-sx,dy=e.clientY-sy,len=hypot(dx,dy),m=max(34,len);
  mx=len<4?0:dx/m;my=len<4?0:dy/m;
  pad.style.transform=`translate(${mx*33}px,${my*33}px)`;
}
canvas.onpointerdown=e=>{
  if(state!=='play'||pointer!==null||e.button!==0)return;
  pointer=e.pointerId;canvas.setPointerCapture(pointer);
  const box=stick.getBoundingClientRect(),cx=box.left+box.width/2,cy=box.top+box.height/2;
  const fixed=touch&&hypot(e.clientX-cx,e.clientY-cy)<70;
  sx=fixed?cx:e.clientX;sy=fixed?cy:e.clientY;
  stick.classList.add('active');stick.style.left=(sx-51)+'px';stick.style.top=(sy-51)+'px';drag(e);
};
canvas.onpointermove=drag;
canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{if(e.pointerId===pointer)releaseControls()};
for(const [key,fn] of [['dash',dash],['ult',ultimate]]){
  $(key).onpointerdown=e=>{e.preventDefault();fn()};$(key).onclick=e=>{if(e.detail===0)fn()};
}
window.addEventListener('keydown',e=>{
  if(e.repeat)return;
  if(e.code==='Escape'||e.code==='KeyP'){
    if(state==='play')pauseGame();else if(state==='pause')play();else if(state==='info')home();return;
  }
  if(state==='choose'&&/^Digit[123]$/.test(e.code)){document.querySelectorAll('.card')[Number(e.code.at(-1))-1]?.click();return}
  if(state!=='play')return;
  if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();
  keys.add(e.code);if(e.code==='Space'||e.code==='ShiftLeft')dash();if(e.code==='KeyE'||e.code==='KeyR')ultimate();
});
window.onkeyup=e=>keys.delete(e.code);
window.onblur=()=>{releaseControls();if(state==='play')pauseGame()};
window.addEventListener('pagehide',()=>{if(run&&state!=='end')persist()});
document.onvisibilitychange=()=>{if(document.hidden){if(state==='play')pauseGame();audio?.suspend().catch(()=>{})}else if(audio)activate()};
window.addEventListener('resize',()=>{releaseControls();size()});
document.addEventListener('pointerdown',activate,{once:true});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('click',e=>{if(e.target.closest('button'))tone(690,.18,.052,'sine',.87)},true);
$('sound').onclick=toggleSound;$('start').onclick=start;$('history').onclick=records;$('library').onclick=library;$('pause').onclick=pauseGame;
$('map').onclick=chapterMap;$('hall').onclick=mountain;$('file').onchange=readBackup;
$('overlay').onclick=e=>{if(e.target===$('overlay')&&state==='info')home()};
function fullUI(){
  const active=!!(document.fullscreenElement||document.webkitFullscreenElement);
  $('full').innerHTML=icon(active?'minimize':'maximize');$('full').title=active?'退出全屏':'全屏';$('full').setAttribute('aria-label',$('full').title);
}
const root=document.documentElement;
if(!root.requestFullscreen&&!root.webkitRequestFullscreen)$('full').hidden=true;
$('full').onclick=async()=>{
  try{
    if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
    else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root);
    fullUI();
  }catch{$('full').hidden=true}
};
document.onfullscreenchange=fullUI;document.addEventListener('webkitfullscreenchange',fullUI);
soundUI();home();
Promise.all(Object.entries(embedded).map(([key,src])=>new Promise((resolve,reject)=>{
  const img=art[key]=new Image();img.onload=resolve;img.onerror=reject;img.src=src;
}))).then(()=>{requestAnimationFrame(animate)});
