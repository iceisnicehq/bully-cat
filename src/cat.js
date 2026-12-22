const fur='#ff953e',ginger='#e85b2a',shade='#c8412b', butter='#ffca64',milk='#ffedbb', white='#fff6d8';
function tail(t,sleep){
  const pts=[];
  for(let i=0;i<42;i++){
    const a=i/41,sway=Math.sin(t/570);
    pts.push([32+33*Math.sin(a*1.77)+sway*4*a*a,-8-27*a*a+(sleep?17:0)*a*a-4*Math.sin(a*5+t/630)*a, a]);
  }
  for(const [x,y] of pts) oval(Math.round(x),Math.round(y),7,7,ink);
  for(const [x,y,a] of pts){
    const dark=a>.84||a>.46&&a<.62;
    oval(Math.round(x),Math.round(y),5,5,dark?ginger:fur);
    oval(Math.round(x-1),Math.round(y),4,4,dark?'#f3712f':butter);
  }
  for(const [x,y,a] of pts) if(a>.95)oval(Math.round(x),Math.round(y),5,5,milk);
}
function faceSide(side,mood,blink,gaze,t) {
  pen.save();pen.scale(side,1);
  // Стаж работы ухом – с самого рождения.
  const twitch=t%4100>3800&&side===1?2:0;
  at(0,twitch,()=>{
    poly(ink,12,-67,30,-84,36,-85,39,-82,40,-54,32,-45);
    poly(fur,15,-67,31,-81,35,-82,37,-80,37,-51,31,-49);
    path(butter,2,17,-67,31,-80,34,-81,36,-79,36,-71);
    poly(ginger,22,-65,33,-76,34,-58);
    poly('#ff8c85',23,-64,32,-73,34,-56);
    poly('#ffb38f',23,-64,28,-68,34,-56);
  });
  pen.restore();
}
function eye(side,mood,blink,gaze) {
  pen.save();pen.scale(side,1);
  at(20,-43,()=>{
    if(blink||['happy','nap','eat'].includes(mood)){
      if(mood==='nap')path(ink,3,-7,0,-4,3,3,3,6,0);
      else path(ink,3,-8,2,-4,-2,2,-2,6,2);
    }else{
      const angry=mood==='mad',wide=mood==='play';
      if(wide){
        oval(0,0,9,10,ink);oval(0,0,7,8,white);oval(-1+gaze*side,0,5,7,ink);
        rect(-3+gaze*side,-5,3,3,white);
      }else{
        const slope=angry?-6:2;
        poly(ink,-10,-6-slope,-10,1,-7,6,-3,8,5,8,9,4,10,-6);
        poly(white,-8,-4-slope,-8,1,-5,4,-3,5,4,5,7,3,8,-4);
        const look=gaze*side;
        oval(look-1,0,4,6,ink);rect(look-3,-2,2,2,white);
        poly(fur,-13,-13,11,-13,11,-5,-11,-5-slope);
        path(ink,3,-11,-7-slope,8,-7,10,-8);
        if(angry)path(ink,2,-10,-6,5,-12);
        else path(ink,2,-7,-13,0,-15,5,-15);
      }
    }
  });
  if(mood!=='nap'){
    rect(23,-33,8,3,'#ff8154');rect(25,-34,5,5,'#ff8154');
    if(mood==='happy'||mood==='eat'){rect(22,-34,10,4,'#ff7274');line(24,-32,25,-35,'#ffd3a1');line(28,-32,29,-35,'#ffd3a1')}
  }
  path(ink,2,34,-34,43,-36,49,-36);path(ink,2,35,-30,42,-30,47,-28);
  pen.restore();
}
function sunglasses(){
  // Поляризация 100%. Не пропускают ни одного чужого мнения.
  rect(-35,-52,71,4,ink);rect(-9,-49,19,3,ink);
  for(const x of [-32,6]){
    rect(x,-49,27,9,ink);rect(x+2,-40,23,3,ink);rect(x+5,-37,17,2,ink);
    rect(x+2,-49,23,6,'#392647');rect(x+5,-43,17,4,'#291c3a');
    for(let i=0;i<4;i++){
      rect(x+9-i*2,-49+i*2,4,2,white);
      rect(x+15-i*2,-49+i*2,2,2,'#b499de');
    }
  }
}
function drawCat(x,y,t,mood,gaze,hat,phase) {
  const sleep=mood==='nap',blink=t%3700>3570;
  const bob=sleep?0:Math.round(Math.sin(t/530));
  const hop=mood==='play'?Math.round(9*Math.abs(Math.sin(phase*Math.PI*3))):0;
  oval(x+2,y,47,6,'#492052');
  at(x,y-hop,()=>{
    tail(t,sleep);
    if(sleep){pen.translate(0,0);pen.scale(1.05,.78)}
    at(0,bob,()=>{
      faceSide(-1,mood,blink,gaze,t);faceSide(1,mood,blink,gaze,t);
      oval(0,-29,43,31,ink);oval(0,-43,42,29,ink);
      oval(0,-29,40,28,ginger);oval(0,-43,39,26,fur);
      oval(0,-32,40,26,fur);
      for(const s of [-1,1]){
        pen.save();pen.scale(s,1);
        // Лоб, усы и стратегические запасы тунца.
        poly(fur,12,-65,19,-68,35,-57,37,-61,38,-46,25,-49);
        poly(butter,16,-66,32,-81,35,-81,21,-66);
        poly(fur,18,-65,31,-76,23,-64,31,-57);
        poly(ginger,37,-51,39,-46,31,-47,34,-50);
        poly(ginger,39,-42,39,-38,32,-40);
        poly(ginger,40,-26,38,-19,30,-23,34,-25);
        poly(shade,38,-19,36,-15,31,-17);
        path(ginger,2,30,-13,35,-16,38,-22);
        path(butter,2,18,-65,12,-67,6,-68);
        pen.restore();
      }
      rect(-6,-69,13,2,butter);
      for(const i of [-1,0,1]){
        const v=i*9;
        poly(ginger,v-3,-67+Math.abs(i),v+3,-67+Math.abs(i),v+1,-59-Math.abs(i)*2,v-1,-57-Math.abs(i)*2);
      }
      oval(0,-13,24,12,'#ffc177');oval(0,-15,23,11,milk);
      // Белая манишка.
      poly(milk,-18,-29,-12,-35,0,-33,12,-35,18,-29,13,-21,18,-12,-18,-12,-13,-21);
      oval(-8,-30,10,6,milk);oval(8,-30,10,6,milk);
      eye(-1,mood,blink,gaze);eye(1,mood,blink,gaze);
      poly(ink,-5,-37,5,-37,3,-34,0,-32,-3,-34);
      rect(-3,-37,6,2,'#733444');rect(-3,-37,3,1,'#ff9b80');
      rect(-1,-33,2,4,ink);
      if(mood==='eat'||mood==='play'){
        oval(0,-28,6,5,ink);oval(0,-26,4,2,'#fc7a7d');
      }else if(mood==='mad'){
        path(ink,2,-8,-27,-4,-30,3,-30,7,-27);
      }else{
        path(ink,2,-10,-32,-8,-29,-4,-29,0,-32,4,-29,9,-30,12,-34);
        if(!sleep){poly(ink,5,-29,12,-31,8,-24);poly(white,7,-29,10,-29,8,-26)}
      }
      if(hat){
        sunglasses();
        at(-16,-94,()=>{pen.scale(1.55,1.55);icon('crown')});
      }
    });
    for(const s of [-1,1]){
      pen.save();pen.scale(s,1);
      const up=(mood==='play'&&s===1)?-12:0;
      at(0,up,()=>{
        path(ginger,3,14,-16,13,-12,12,-8);
        path(ink,2,11,-13,10,-7,12,-3);
        oval(22,-5,12,7,ink);oval(22,-6,10,5,'#e7a36f');oval(22,-7,10,4,milk);
        rect(18,-6,2,4,'#bd7055');rect(25,-6,2,4,'#bd7055');
      });pen.restore();
    }
  });
}
function bowl(x,y){
  at(x,y,()=>{
    oval(0,2,21,3,'#37203d');
    poly(ink,-15,-11,15,-11,20,1,-20,1);
    poly('#ce3f55',-14,-10,14,-10,17,-1,-17,-1);
    rect(-14,-10,27,3,'#ff7064');rect(-15,-7,5,5,'#ff7b5d');
    oval(0,-10,15,3,ink);oval(0,-10,14,2,'#ff9b76');oval(0,-10,12,1,'#612541');
    oval(-1,-5,4,1,milk);rect(3,-6,2,3,milk);
  })
}
function drawBall(x,y){
  at(x,y,()=>{
    oval(-1,4,16,3,'#432042');
    path('#462043',2,-3,3,-10,3,-18,0,-25,2,-20,5,-15,4);
    path('#ff7191',1,-3,3,-10,3,-18,0,-25,2,-20,5,-15,4);
    oval(0,-5,11,11,ink);
    at(-11,-17,()=>{pen.scale(1.2,1.2);icon('ball')});
  });
}
