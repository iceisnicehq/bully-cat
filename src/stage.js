const canvas=$('scene'),ctx=canvas.getContext('2d',{alpha:false});
const hover=matchMedia('(hover:hover)');
let decor,W,H,night,frame=0,layoutKey;
function position(id,x,y,w,h){
  const el=$(id);
  const a=Math.max(44,w*canvas.clientWidth/W),b=Math.max(44,h*canvas.clientHeight/H);
  el.style.width=a+'px';el.style.height=b+'px';
  el.style.left='clamp('+a/2+'px,'+100*x/W+'%,calc(100% - '+a/2+'px))';
  el.style.top='clamp('+b/2+'px,'+100*y/H+'%,calc(100% - '+b/2+'px))';
}
function render(){
  const time=performance.now(),dt=time-reactionAt,still=motion.matches;
  const t=still?0:time,phase=Math.min(1,dt/1250);
  const w=Math.round(180*canvas.clientWidth/Math.max(1,canvas.clientHeight));
  const ww=w<=225?Math.round(w*1.1):w,hh=w<=225?198:180;
  const sleeping=mode==='nap';
  const rebuild=ww!==W||hh!==H||night!==sleeping;
  if(rebuild){
    W=ww;H=hh;night=sleeping;canvas.width=W;canvas.height=H;
    decor=room(W,H,night);
  }
  pen=ctx;pen.drawImage(decor.c,0,0);
  const m=Math.floor(W/2),base=H-24;
  at(decor.tvx+21,decor.ty+16,()=>{
    if(state.channel===2){
      const noise=randomSource(Math.floor(t/150));
      for(let i=0;i<180;i++)rect(noise(24)-12,noise(18)-9,noise(4)+1,1,noise(2)?'#bb9fcb':'#45295e');
    }else{
      const a=['paw','fish','tv','heart'][state.channel];
      at(-8,-8,()=>{pen.scale(.77,.77);icon(a)});
    }
    for(let i=-9;i<11;i+=3)rect(-12,i,25,1,'#39104344');
  });
  const wide=W>=305,foodX=wide?m-106:Math.max(22,m-79),yarnX=wide?m+109:Math.min(W-20,m+76);
  const bx=mode==='game'?m+(lane-1)*Math.min(100,m-27):yarnX;
  const by=mode==='game'?[H-39,H-16,H-57][lane]:H-21;
  const expression=night?'nap':mode==='boss'?'smug':mode==='game'?'play':dt<1250?mood:'idle';
  drawCat(m,base,t,expression,still?0:gaze,mode==='boss',still?0:phase);
  bowl(foodX,H-20);drawBall(bx,by);
  if(mode==='game'){
    sparkle(bx-14,by-17,cream,2);sparkle(bx+13,by-7,light,2);
  }
  if(mode==='home'&&hover.matches){
    for(const [id,x,y] of [['tv',decor.tvx+22,decor.ty-9],['plant',decor.px+6,decor.base-51],['dish',foodX,H-40],['yarn',bx,by-24]]){
      if($(id).matches(':hover')){
        path(ink,3,x-5,y,x-1,y+4,x+3,y);
        path(cream,1,x-4,y+1,x,y+5,x+4,y+1);
      }
    }
  }
  if(dt<1250&&effect&&!sleeping){
    const dist=still?8:Math.round(28*phase);
    for(const dir of [-1,1]){
      const x=m+dir*54,y=base-49-dist;
      if(effect==='heart'||dir<0)at(x-9,y-9,()=>icon(effect));
      sparkle(x+dir*8,y+12,cream,2);sparkle(x-dir*6,y-12,light,1);
    }
  }
  if(sleeping){
    for(let i=0;i<3;i++){
      const left=m+44+8*i,top=base-57-i*10+(still?0:Math.round(Math.sin(t/350)*2));
      path(cream,2,left,top,left+5,top,left,top+6,left+5,top+6);
    }
  }
  if(!night&&!still)for(let i=0;i<9;i++){
    const dx=Math.round(13+((i*37+t/700)%(W-30))),dy=Math.floor(32+(i*19+t/410)%(H-55));
    if(Math.abs(dx-m)>58)rect(dx,dy,1,1,'#ffd19199');
  }
  const key=[W,H,canvas.clientWidth,canvas.clientHeight,bx,by,mode].join();
  if(key!==layoutKey){
    position('cat',m,base-40,85,81);position('dish',foodX,H-24,40,22);
    position('yarn',bx,by-6,29,25);position('plant',decor.px,decor.base-20,34,41);
    position('tv',decor.tvx+22,decor.ty+16,44,35);
    layoutKey=key;
  }
}
function animate(now){
  if(!document.hidden&&!$('panel').open&&now-frame>=60&&(!motion.matches||frame<=reactionAt+1250)){
    render();frame=now;
  }
  requestAnimationFrame(animate);
}
new ResizeObserver(render).observe($('room'));
motion.addEventListener('change',render);
if(state.asleep)wake();else refresh();
requestAnimationFrame(animate);
