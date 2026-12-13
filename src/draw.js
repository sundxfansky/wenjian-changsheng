const pi=Math.PI;
let ratio=1,menuPlate,worldScale=1,prevHud=-1,dirty=true,lastMenu=-Infinity;
function size(){
  dirty=true;
  const a=innerWidth/innerHeight;tall=a<=1;ratio=min(devicePixelRatio||1,2,2160/max(innerWidth,innerHeight));
  canvas.width=round(innerWidth*ratio);canvas.height=round(innerHeight*ratio);
  if(!run){W=innerWidth;H=innerHeight;menuPlate=null}
  else{const s=touch?335:365;W=s*max(1,a);H=s*max(1,1/a)}
  worldScale=canvas.width/W;ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality=run?'medium':'high';
}
function line(c,w,...pts){ctx.beginPath();ctx.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()}
function poly(c,...pts){ctx.beginPath();ctx.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);ctx.closePath();ctx.fillStyle=c;ctx.fill()}
function oval(x,y,a,b,c){ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,tau);ctx.fillStyle=c;ctx.fill()}
function ring(x,y,r,c,w=.8,fill='',a=0,b=tau){ctx.beginPath();ctx.arc(x,y,max(.01,r),a,b);if(fill){ctx.fillStyle=fill;ctx.fill()}ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()}
function label(o,txt,c='#ffdc92',sz=9){ctx.font=`600 ${sz}px Georgia,"Microsoft YaHei",serif`;ctx.textAlign='center';ctx.strokeStyle='#07131f';ctx.lineWidth=2.4;ctx.strokeText(txt,o.x,o.y);ctx.fillStyle=c;ctx.fillText(txt,o.x,o.y)}
function halo(x,y,r,color){const v=ctx.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,color+'ad');v.addColorStop(.4,color+'47');v.addColorStop(1,color+'00');ctx.fillStyle=v;ctx.fillRect(x-r,y-r,r*2,r*2)}
function hero(x,y,h,face,t,moving){
  ctx.save();ctx.translate(x,y-(moving?abs(sin(t*10))*2:0));const u=h/580;ctx.scale(-face*u,u);
  ctx.drawImage(art.sage,-146,-542,560,580);
  if(h>80){
    for(let i=0;i<2;i++){
      ctx.beginPath();ctx.moveTo(61,-393);
      const dy=sin(t*2+i*.7)*27,o=i*29;
      ctx.bezierCurveTo(208,-395+dy,237,-245+o,431,-348+dy+o);
      ctx.bezierCurveTo(235,-238+o,210,-379+dy,61,-393);ctx.fillStyle=i?'#b12d1f':'#cf3b24';ctx.fill();
    }
  }
  ctx.restore();
}
function wind(t,n){
  for(let i=0;i<n;i++){
    const x=W+10-((i*147.33+t*(8+i%14)+sin(i+t*.43)*7+90)%(W+30)),y=(i*72.1+t*(6+i%9)+cos(i+t)*4)%(H+12)-7;
    if(i%3===0){oval(x,y,1.3,.9,'#ffdb915f');continue}
    ctx.save();ctx.translate(x,y);ctx.rotate(sin(i*3+t)*1.2-.4);ctx.scale(.5+i%4*.21,cos(i+t*1.8));
    ctx.beginPath();ctx.moveTo(-5,0);ctx.quadraticCurveTo(-2,-4,6,0);ctx.quadraticCurveTo(0,4,-5,0);ctx.fillStyle=i%2?'#d94821c2':'#f69142bd';ctx.fill();ctx.restore();
  }
}
function menuDraw(t){
  const plate=tall?art.cliff:art.peak;
  if(!menuPlate){
    menuPlate=document.createElement('canvas');menuPlate.width=canvas.width;menuPlate.height=canvas.height;
    const c=menuPlate.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(plate,0,0,menuPlate.width,menuPlate.height);
  }
  ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(menuPlate,0,0);ctx.setTransform(worldScale,0,0,worldScale,0,0);
  const hx=W*(tall?.611:.733),hy=H*(tall?.834:.79),h=tall?min(.285*H,.535*W):min(.426*H,.297*W);
  const sx=W*(tall?.36:.633),sy=H*(tall?.51:.328);
  for(let i=0;i<6;i++){
    const x=sx+(i-3)*H*.027+sin(t*.12+i*.12)*H*.036,y=sy+cos(i*8.13)*H*.025+sin(t*.7+i)*4;
    const s=(.53+.28*cos(i))*min(W,H)/650,b=sin(t*3+i)*7;
    ctx.beginPath();ctx.moveTo(x-12*s,y+b*s);ctx.quadraticCurveTo(x-5*s,y-5*s,x,y);ctx.quadraticCurveTo(x+5*s,y-6*s,x+12*s,y+b*s);ctx.lineWidth=1.25;ctx.strokeStyle='#1c3035b5';ctx.stroke();
  }
  oval(hx,hy,h*.17,h*.021,'#04101888');hero(hx,hy,h,-1,t,false);
  wind(t,tall?38:69);
}
function seal(x,y,r,c,a,n=8){
  ring(x,y,r,c+'b0',.8,c+'0b');ring(x,y,r*.93,c+'80',.45);
  for(let j=0;j<n;j++){
    const b=a+j*tau/n,dx=cos(b),dy=sin(b);ring(x,y,r*.82,c+'8b',1.15,'',b,b+tau/n*.74);
    line(c+'be',.79,x+dx*r*.86,y+dy*r*.86,x+dx*r*1.04,y+dy*r*1.04);
    if(j%2===0)line(c+'64',.44,x+dx*r*.77,y+dy*r*.77,x+cos(b+tau*2/n)*r*.77,y+sin(b+tau*2/n)*r*.77);
  }
}
function blade(x,y,a,c,s=1){
  ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(s,s);
  poly(c+'42',-27,0,4,-4,18,0,4,4);poly(c,-6,-1.5,8,-1.9,16,0,7,1.9,-6,1.5);
  poly('#fffef4',-6,0,7,-1.3,16,0);line('#ffe2a2',1.5,-6,-4,-5,0,-6,4);line('#fdd97a',1.7,-11,0,-5,0);ctx.restore();
}
function projectile(q){
  const c=hues[q.s]||'#83ffed';let x=q.x,y=q.y;
  for(let i=q.trail.length-1;i>=0;i--){const [u,v]=q.trail[i];line(c+'90',(i+1)*.46,x,y,u,v);x=u;y=v}
  if(q.form==='b'){
    ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.age*18);ring(0,0,10,c,2.4,'',-1.8,1.4);ring(0,0,12,'#fffbe2',.8,'',-2.3,1.56);ctx.restore();
  }else if([1,2,5,6,7,8].includes(q.s)&&q.form!=='o'){
    ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.a);halo(0,0,12,c);
    if(q.s===1){poly(c,-19,-1,-5,-4,2,-4,6,0,1,4,-11,3,-7,0);poly('#fff4ab',-10,1,1,-2,5,0,0,2)}
    if(q.s===2){poly(c,-10,0,-1,-4,12,0,-1,4);poly('#eaffff',-6,0,-1,-3,10,0);line('#6399f5',.7,-1,4,-1,-3)}
    if(q.s===5){ctx.rotate(q.age*7);for(let j=0;j<5;j++){ctx.rotate(tau/5);oval(3,0,3.4,1.7,c)}oval(0,0,1.6,1.6,'#ffeeb9')}
    if(q.s===6){ctx.rotate(q.age*9);ring(0,0,5,c,2.1,'',-2,2);ring(0,0,3,'#fff1ff',1,'',-1,1.6)}
    if(q.s===7){ctx.rotate(q.age*3);for(let j=0;j<4;j++){ctx.rotate(pi/2);poly(c,-1.9,0,0,8,1.9,0)}oval(0,0,1.7,1.7,'#fff')}
    if(q.s===8){ctx.rotate(pi/4+q.age*3);ctx.strokeStyle=c;ctx.lineWidth=1.5;ctx.strokeRect(-4,-4,8,8);ctx.fillStyle='#ffedb4';ctx.fillRect(-2,-2,4,4)}
    ctx.restore();
  }else blade(q.x,q.y,q.a+(q.form==='o'?pi*.5:0),c,q.form==='r'?.75:1);
}
function drawFx(f){
  const q=f.life/f.cap,a=1-q,x=f.x,y=f.y,c=f.color;ctx.globalAlpha=min(1,q*2.35);
  if(f.type==='spark'){line(c,1.35,x+cos(f.a)*a*f.r,y+sin(f.a)*a*f.r,x+cos(f.a)*(a-.12)*f.r,y+sin(f.a)*(a-.12)*f.r)}
  if(f.type==='wave'){ring(x,y,f.r*(1-q*q),c,1.8*q,c+'1a');ring(x,y,f.r*a*.84,c+'93',.7)}
  if(f.type==='nova'){seal(x,y,147*(1-q**3),c,a,12);for(let j=0;j<16;j++){const b=j*tau/16+a*.36;blade(x+cos(b)*137*a,y+sin(b)*137*a,b,c,1.6)}}
  if(f.type==='echo'){ctx.globalAlpha=q*.41;hero(x,y+15,49,f.face,run.t,true)}
  if(f.type==='text')label({x,y:y-13-a*23},f.text,c,f.crit?12:9);
  if(f.type==='beam'||f.type==='bolt'){
    const pts=[x,y];if(f.type==='bolt')for(let j=1;j<9;j++)pts.push(x+(f.tx-x)*j/9+sin(j*34+a*13)*6,y+(f.ty-y)*j/9+cos(j*7+a*12)*6);
    pts.push(f.tx,f.ty);line(c+'45',8*q,...pts);line(c,3*q,...pts);line('#ffffff',1.05*q,...pts);
  }
  if(f.type==='treasure'){
    for(let i=0;i<24;i++){const dx=cos(i*13)*a*78,dy=sin(i*13)*a*30-68*sin(a*pi);const u=x+dx,v=y+dy;
      line('#ffd68b88',.75,u,v,u-dx*.22,v+8);poly(i%2?c:hues[4],u,v-4,u+2.4,v,u,v+4,u-2.4,v)}
  }
  ctx.globalAlpha=1;
}
function chest(c,t){
  const color=['#f3ae69','#88dfff','#ff6967','#eb91ff','#c2abff','#ffe988'][c.kind];
  ctx.save();ctx.translate(c.x,c.y);oval(0,7,16,6,'#040f1888');halo(0,0,25,color);
  const b=sin(t*3.5+c.id);ctx.translate(0,b*1.7);
  poly('#522522',-12,-6,11,-6,11,8,-12,8);poly('#a95c32',-12,-6,-9,-11,8,-11,12,-6);
  line(color,1.5,-12,8,-12,-6,-9,-11,8,-11,12,-6,12,8,-12,8);line(color,1.2,-12,-3,12,-3);
  for(const x of [-8,8])line(color,1.2,x,-10,x,8);poly(color,0,-6,4,-2,0,3,-4,-2);oval(0,-2,1.4,1.4,'#592929');
  for(let i=0;i<5;i++){const a=(t*14+i*6)%32;line(color+'8f',.75,-9+i*4,-12-a,-9+i*4,-15-a)}
  ctx.restore();label({x:c.x,y:c.y-19},boxes[c.kind],color,8.4);
}
function arrow(o,c,txt){
  const p=run.p,a=angle(p,o),d=dist(p,o),r=min((W/2-28)/max(.01,abs(cos(a))),(H/2-51)/max(.01,abs(sin(a))));
  if(d<r+15)return;const u=polar(p,a,r);ctx.save();ctx.translate(u.x,u.y);ctx.rotate(a);poly(c,8,0,-4,-4,-2,0,-4,4);ctx.restore();label({x:u.x,y:u.y+13},txt,c,8);
}
function draw(){
  const g=run,p=g.p,t=g.t,ox=p.x-W/2,oy=p.y-H/2,shake=calm?0:g.shock*6;
  ctx.setTransform(worldScale,0,0,worldScale,0,0);ctx.save();ctx.translate(-ox+sin(t*88)*shake,-oy+cos(t*79)*shake);
  const tile=art['ground'+chapters[g.ch][2]],s=458;
  for(let x=floor((ox-3)/s)*s;x<ox+W+3;x+=s)for(let y=floor((oy-3)/s)*s;y<oy+H+3;y+=s)ctx.drawImage(tile,x,y,s+.32,s+.32);
  if(g.room===2||g.room===1&&g.nodes<6){const o=g.point;seal(o.x,o.y,g.room===2?91:24,hues[4],t*.38);arrow(o,hues[4],g.room===2?'阵眼':'灵脉');if(g.room===1)halo(o.x,o.y,17,hues[4])}
  if(g.ward){
    const o=g.ward,e=boss();if(e)line('#db97fa9a',1.8,e.x,e.y,o.x,o.y);
    halo(o.x,o.y,37,hues[4]);seal(o.x,o.y,25,hues[4],-t*1.7);label({x:o.x,y:o.y+4},'破印','#edfffc',11);arrow(o,hues[4],'破印');
  }
  for(const f of g.fields)seal(f.x,f.y,f.r,hues[f.s],t*(f.pull?2:.5));
  for(const f of g.falls){const n=f.time/f.cap;blade(f.x+n*65,f.y-n*160,1.96,hues[f.s],1.4);ring(f.x,f.y,f.r,hues[f.s]+'88',.6)}
  for(const o of g.gems){const x=o.x,y=o.y+sin(t*4+o.t)*2,c=o.v?hues[4]:'#ff6884';halo(x,y,8,c);poly(c,x,y-4,x+3,y,x,y+4,x-3,y);oval(x-.4,y-1,.9,1.6,'#fff')}
  for(const c of g.chests)chest(c,t);
  for(const z of g.zones){const c=z.ice?'#8bccff':'#ff6e51';ring(z.x,z.y,z.r,c,1.4,c+'48');ring(z.x,z.y,z.r*(1-z.life/z.cap),c,1.7);line(c,.9,z.x-4,z.y,z.x+4,z.y)}
  for(const e of g.foes){
    if(e.tell>0){const o=polar(e,e.aim,126);line('#ff362e62',17,e.x,e.y,o.x,o.y);line('#ffb666',1,e.x,e.y,o.x,o.y)}
    const x=e.x,y=e.y+sin(t*4+e.id)*1.75,w=e.r*(e.big?2.85:2.61);
    oval(x,e.y+e.r*.85,e.r*1.09,e.r*.31,'#040c1a85');
    if(e.big||e.elite)seal(x,y,e.r*1.52,e.big?'#ff985c':'#eeb966',-t*.47);
    if(g.ward&&e.big){ring(x,y,39,'#dfa3ff',1.6,'#c876f742');ring(x,y,43,'#e1bbff',.75,'',t*2,t*2+g.ward.life*tau/9)}
    if(e.slow>0||e.freeze>0)ring(x,y,e.r+2,hues[2],.9,'#9bdfff45');
    if(e.burn>0||e.poison>0)halo(x,y,e.r*1.85,e.burn>0?hues[1]:hues[5]);
    if(e.blink>0)ctx.globalAlpha=.68;ctx.drawImage(art.demons,e.kind%6*270,floor(e.kind/6)*270,270,270,x-w/2,y-w/2-2,w,w);ctx.globalAlpha=1;
    if(!e.big&&(e.elite||e.hp<e.cap)){line('#1d0913',2.2,x-e.r,y-e.r-8,x+e.r,y-e.r-8);line(e.elite?'#ffd552':'#fa7654',1.2,x-e.r,y-e.r-8,x-e.r+2*e.r*e.hp/e.cap,y-e.r-8)}
  }
  for(const q of g.shots)projectile(q);
  oval(p.x,p.y+17,14,4,'#00111999');ring(p.x,p.y+3,20,'#a3fbe27c',.6,'#74ffe511');
  if(p.shield||p.inv>0||p.ice||p.frozen)ring(p.x,p.y,23,p.ice||p.frozen?hues[2]:p.shield?hues[0]:hues[4],1,'#91f7ce1b');
  hero(p.x,p.y+17,51,p.facing,t,p.moving);blade(p.x+cos(t*2)*19,p.y-25+3*sin(t*2),-1.34,hues[4],.76);
  for(const f of g.fx)drawFx(f);
  for(const b of g.hostile){const o=polar(b,b.a,-7);line('#ff512788',4,b.x,b.y,o.x,o.y);ring(b.x,b.y,4.3,'#ff6647',1.1,'#bc263b');oval(b.x,b.y,2.5,2.5,'#fff2a0')}
  const first=g.chests.filter(c=>!c.passed).sort((a,b)=>dist(a,p)-dist(b,p))[0];if(first)arrow(first,hues[0],'宝匣');
  if(g.bossLive&&boss())arrow(boss(),'#ffa773','首领');
  ctx.restore();if(!calm)wind(t,14);
}
function text(el,v){if(el.textContent!==v)el.textContent=v}
function cooldown(id,t,cap){const el=$(id);el.classList.toggle('cool',t>0);el.style.setProperty('--pct',round(t/cap*360)+'deg');text(el.lastElementChild,t>0?String(Math.ceil(t)):'')}
function hud(){
  const g=run,p=g.p,e=boss();text($('level'),'第'+g.lv+'重');text($('life'),Math.ceil(p.hp)+' / '+p.cap);
  $('hp').style.transform=`scaleX(${p.hp/p.cap})`;$('xp').style.transform=`scaleX(${min(1,g.xp/g.need)})`;
  $('place').hidden=!!e;text($('placeName'),chapters[g.ch][0]+' · '+missions[g.room]);text($('timer'),clock(times[g.room]-g.elapsed));
  if($('kills').dataset.k!=g.k){$('kills').innerHTML=icon('sword')+g.k;$('kills').dataset.k=g.k}
  $('boss').hidden=!e;if(e){text($('boss').firstElementChild,chapters[g.ch][1]);$('boss').lastElementChild.firstElementChild.style.transform=`scaleX(${max(0,e.hp/e.cap)})`}
  text($('quest'),objective()+(g.curse?' · 血契 '+g.curse:''));text($('guard'),(p.shield?'护盾 '+p.shield+' ':'')+(p.ice?'冰心 ':'')+(g.frenzy>0?'斗宿 '+Math.ceil(g.frenzy):''));
  const val=g.keys+' '+g.coins;if($('loot').dataset.val!==val){$('loot').dataset.val=val;$('loot').innerHTML=icon('key-round')+g.keys+'　'+icon('gem')+g.coins}
  if(noticeTime<=0)$('notice').style.opacity=0;$('hurt').style.opacity=g.shock*2;cooldown('dash',p.dash,dashCD());cooldown('ult',p.ult,ultCD());
}
function animate(now){
  const dt=min(.09,max(0,(now-lastTime)/1000));lastTime=now;frameTime+=dt;music();
  if(!run){if(dirty||state==='menu'&&!calm&&now-lastMenu>=32){menuDraw(calm?0:frameTime);dirty=false;lastMenu=now}}
  else if(state==='play'||dirty){
    if(state==='play'){const n=Math.ceil(dt*66);for(let j=0;j<n&&state==='play';j++)tick(dt/n)}
    draw();if(now-prevHud>65||dirty){hud();prevHud=now}dirty=false;
  }
  requestAnimationFrame(animate);
}
