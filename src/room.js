// У города за окном своя жизнь. А у обоев, судя по царапинам, уже девятая.
function windowView(x,y,w,h,night) {
  const rand=randomSource(255);
  pen.save();pen.beginPath();pen.rect(x,y,w,h);pen.clip();
  const sunset=['#584497','#9854b7','#eb709c','#ff996c','#ffe6a1'];
  rect(x,y,w,h,gradient(y,h,...(night?['#211e51','#413685','#7257b6','#ee7f9d']:sunset)));
  for(let i=0;i<42;i++) {
    const sx=x+rand(w),sy=y+rand(54);
    if(i%11===0)sparkle(sx,sy,cream,1);else rect(sx,sy,1,1,'#ffd7bc');
  }
  const sunX=Math.round(x+w*.58);
  oval(sunX,y+57,17,17,night?'#eee0ff':'#fff3b0');
  if(night)oval(sunX+6,y+52,15,16,'#584092');
  for(const [a,b,size] of [[9,28,21],[59,21,18],[88,39,23],[2,51,24],[41,49,12],[22,62,20],[72,56,19],[5,18,12],[89,65,21]]) {
    const left=x+a,top=y+b;
    for(let i=0;i<9;i++){
      const len=2+rand(size),rise=rand(7);
      rect(left+rand(size)-size/2,top-rise,len,1+rand(5),night?'#7260ac':(b<34?'#e684bc':'#ffb486'));
    }
    rect(left-size*.6,top,size*1.8,2,night?'#a57dd3':(b<34?'#ffadc0':'#ffdab1'));
    rect(left+size,top+4,rand(10)+3,1,'#ffc797');
  }
  for(let layer=0;layer<3;layer++){
    let left=x-3;
    while(left<x+w){
      const ww=7+rand(11),top=y+60+layer*11+rand(15)-rand(6);
      const wall=['#bd6596','#875291','#4e3b78'][layer];
      rect(left,top,ww,52,wall);rect(left,top-2,ww-3,3,wall);
      if(rand(3)===0)rect(left+2,top-9,1,9,wall);
      rect(left+ww-2,top,2,50,['#e5808b','#b46598','#705097'][layer]);
      for(let j=top+2;j<y+h;j+=5)for(let k=left+2;k<left+ww-3;k+=4)
        if(rand(3))rect(k,j,2,rand(2)+1,rand(3)?'#ffbd81':'#f18a85');
      left+=ww;
    }
  }
  pen.restore();
  const frame='#4f284c';
  for(let i of [x-3,x+Math.floor(w*.33),x+w-3]) {
    rect(i,y,5,h,frame);rect(i+4,y,1,h,'#fa9081');rect(i-1,y,1,h,'#b15778');
  }
  rect(x,y+33,w,3,frame);rect(x,y+36,w,1,'#ef877c');
  box(x-8,y+h,w+19,7,'#a35165',ink,2);rect(x-6,y+h,w+15,2,'#ffb584');
  rect(x-3,y+h+7,w+9,3,'#562b54');
  // Ткань перехвачена шнурками. Кот уверяет, что это не он.
  for(const side of [-1,1]){
    pen.save();pen.translate(side<0?x-3:x+w+4,y);pen.scale(-side,1);
    poly('#412447',-9,0,34,0,31,20,24,39,10,57,18,91,23,h+4,10,h+10,-12,h+4);
    poly('#944274',-8,0,31,0,27,21,20,39,7,57,15,92,20,h+4,8,h+7,-7,h+3);
    poly('#cd5a83',19,0,30,0,26,21,21,36,6,56,15,32);
    poly('#662f65',3,0,13,0,10,29,2,56,-5,52);
    poly('#e56b84',4,60,8,61,17,98,12,h+3);
    poly('#652d65',-4,61,2,62,6,h+5,-6,h+2);
    path('#ff947e',2,31,0,27,20,22,36,9,56,15,86,20,h+3);
    box(-6,55,17,6,'#ef915e','#4e2349');rect(-5,56,14,1,'#ffc47a');
    pen.restore();
  }
}
function plant(x,y) {
  at(x,y,()=>{
    const foliage=['#243044','#284e56','#347068','#50956c','#99b963'];
    for(const [lx,ly,dir,k] of [[-18,-26,-1,1],[-6,-35,-1,1],[9,-34,1,2],[16,-27,1,1],[-12,-31,-1,2],[1,-37,1,3],[8,-27,1,3],[-16,-22,-1,3],[-4,-28,-1,3],[17,-20,1,2]]) {
      line(0,-10,lx,ly,foliage[0],2);
      poly(foliage[0],lx-6*dir,ly+9,lx-5*dir,ly-2,lx+6*dir,ly-8,lx+5*dir,ly+3,lx,ly+8);
      poly(foliage[k],lx-5*dir,ly+7,lx-4*dir,ly-1,lx+5*dir,ly-7,lx+4*dir,ly+2,lx,ly+6);
      path(foliage[k+1],1,lx-4*dir,ly+4,lx,ly-1,lx+4*dir,ly-5);
      rect(lx,ly-3,2,1,'#acd076');
    }
    poly(ink,-12,-15,12,-15,9,1,-9,1);poly('#a64751',-10,-13,10,-13,8,-1,-8,-1);
    poly('#ed7752',-10,-13,3,-13,1,-1,-7,-1);rect(-7,-12,2,9,'#ffb55e');
    box(-13,-17,27,6,'#db6852');rect(-12,-16,19,2,'#ffad6e');rect(-9,-11,18,2,'#8e384c');
  });
}
function room(W,H,night) {
  const c=document.createElement('canvas'),prev=pen;
  c.width=W;c.height=H;pen=c.getContext('2d');
  const r=randomSource(9),m=Math.floor(W/2),floor=H-62,compact=W<305;
  const wx=compact?Math.min(-8,m-147):6, wy=floor-104;
  const tvx=compact?W-38:W-79,ty=floor-58;
  rect(0,0,W,floor,gradient(0,floor,'#482453','#97507c','#c06978','#8a4871'));
  rect(0,0,W,floor,(()=>{const g=pen.createLinearGradient(0,0,W,0);g.addColorStop(0,'#ff924f66');g.addColorStop(.38,'#ff92552a');g.addColorStop(.81,'#431f5569');g.addColorStop(1,'#2c174fa0');return g})());
  for(let i=4;i<W;i+=13) {
    rect(i,0,1,floor,'#4c21411a');rect(i+1,0,1,floor,'#ffaf8c0c');
    for(let j=i%2?7:19;j<floor;j+=24) {
      rect(i+6,j,1,5,'#632e571e');rect(i+5,j+2,3,1,'#632e571e');
    }
  }
  for(let i=0;i<350;i++)rect(r(W),r(floor),r(4)+1,1,'#39153d14');
  rect(0,floor-11,W,12,'#482142');rect(0,floor-10,W,2,'#b5616c');rect(0,floor-7,W,5,'#733457');
  rect(0,floor+1,W,62,gradient(floor,62,'#592a50','#af5062','#783552','#462246'));
  let top=floor;
  for(let j=0;j<6;j++){
    const height=5+j*3;
    rect(0,top,W,1,'#451e45');rect(0,top+1,W,1,'#e0776b8c');
    for(let i=-45+r(70);i<W;i+=42+r(47)){
      const d=(i-m)*.004*height;
      line(i,top,i+d,top+height,'#562646');
      line(i+1,top+1,i+1+d,top+height,'#f9937a44');
    }
    for(let i=0;i<45;i++)rect(r(W),top+1+r(height-2),r(24)+1,1,r(2)?'#ff997836':'#37143f36');
    top+=height;
  }
  poly('#ffac6540',wx+32,floor-10,wx+107,floor-10,m+141,H,m-16,H);
  poly('#ffad673b',wx+4,floor-10,wx+27,floor-10,m-27,H,m-81,H);
  poly('#ffb97621',wx+86,wy+45,wx+110,wy+19,m+89,floor-11,m+15,floor-11);
  windowView(wx,wy,104,94,night);
  // Небольшая полка с книгами и кактусом.
  if(!compact){
    at(W-70,floor-84,()=>{
      rect(-6,4,77,5,'#40204077');box(-7,0,83,5,'#9b4865');rect(-6,0,82,1,'#f78a74');
      for(const [x,h,t] of [[23,17,'#dd665f'],[29,15,'#edb36f'],[35,19,'#865da1'],[42,16,'#cd6774'],[48,14,'#5e8a92']]){
        box(x,-h,7,h,t,'#452449');rect(x+1,-h+4,5,1,'#ffcf98');rect(x+1,-3,5,1,'#643256');
      }
      for(let i=0;i<4;i++) {
        const xx=-4+i*5;
        path('#293451',1,xx,-12,xx+4,3,xx+1,7,xx,15+i*2);
        for(let j=0;j<4;j++)oval(xx+(j%2?2:-1),3+i*2+j*4,2,2,j%2?'#487867':'#5d9969');
        oval(xx,-12-i%2*4,4,6,'#345661');oval(xx-1,-14-i%2*4,3,4,'#67a269');
      }
      box(-5,-10,19,10,'#c45b60');rect(-4,-9,16,2,'#ff9973');rect(-2,-6,4,5,'#f08062');
    });
    at(W-128,floor-90,()=>{
      pen.rotate(-.08);rect(2,2,34,41,'#49244c68');box(0,0,34,40,'#ed997c','#693457');
      rect(3,3,28,31,gradient(3,32,'#44306a','#9b5893','#ff9d73'));oval(17,18,10,10,'#ffc778');
      poly('#553263',3,30,12,22,17,27,22,24,30,30,30,34,3,34);
      poly('#352548',6,34,12,28,12,19,16,23,20,23,24,19,24,29,28,34);
      rect(13,25,3,1,'#ffe381');rect(20,25,3,1,'#ffe381');sparkle(8,10,cream,1);
      rect(11,-1,11,4,'#e8ae90');rect(6,36,21,1,'#b15d67');
    });
    at(131,floor-57,()=>{
      pen.rotate(.1);box(0,0,21,24,'#ffcf95','#955063');rect(1,1,19,5,'#bf535f');rect(8,-2,6,4,'#ffe2ab');
      for(let i=0;i<3;i++)path('#ae5262',1,5+i*4,18,9+i*4,10);
    });
  }
  const base=floor+11, px=compact?10:43;
  oval(px+4,base+1,30,4,'#442047b0');plant(px,base);
  // Тумба и пузатый телевизор.
  at(tvx,ty,()=>{
    oval(32,66,62,5,'#411942a8');rect(-7,56,8,11,ink);rect(57,56,8,11,ink);
    box(-10,34,83,29,'#733453',ink,2);box(-13,32,89,6,'#b95d64',ink,2);
    rect(-11,33,83,1,'#f78a77');rect(-8,38,77,3,'#4d2447');
    box(-6,41,38,18,'#381e42');box(35,41,34,18,'#934460');
    rect(37,43,30,1,'#cd696e');rect(48,47,9,4,'#562442');rect(48,47,9,2,'#f3a373');
    box(-3,48,30,10,'#674978');rect(-2,49,28,2,'#96769c');rect(0,53,15,2,ink);rect(21,53,2,2,'#ff7548');
    rect(0,44,21,4,'#e58d80');rect(2,45,19,2,'#ac445c');
    path(ink,1,8,-12,21,0,25,0,37,-16);rect(7,-13,3,3,'#3f2447');rect(36,-17,3,3,'#3f2447');
    box(1,-2,45,35,'#513456',ink,2);rect(3,-1,40,2,'#9d5a77');rect(2,1,2,28,'#785076');
    box(5,2,32,27,'#2f1e41',ink);box(7,4,28,23,'#684a97','#a06d99');
    rect(9,5,23,1,'#d58db2');rect(8,6,2,9,'#a473b1');
    for(let i=0;i<2;i++){oval(41,8+i*8,3,3,ink);oval(41,8+i*8,2,2,'#bc8196');rect(40,8+i*8,2,1,ink)}
    for(let i=0;i<3;i++)rect(39,22+2*i,4,1,'#261630');
    rect(38,28,2,1,'#fe6d58');
    box(49,25,22,7,'#cd6975');box(51,19,22,7,'#e4aa80');rect(54,21,18,3,'#ffcf99');
    box(53,5,13,15,'#ac607a');rect(54,7,11,2,'#ef9090');box(65,7,5,9,'#9d526a');rect(55,6,3,10,'#d9808a');
  });
  const lampStep=compact?18:22;
  for(let xx=-1;xx<W;xx++){
    const yy=Math.round(3+10*Math.abs(Math.sin((xx+9)*Math.PI/122)));
    rect(xx,yy,1,1,'#351e3c');rect(xx,yy+1,1,1,'#512942');
    if((xx-8)%lampStep===0){
      const y=yy+2+r(4);
      rect(xx-1,yy,2,y-yy+1,ink);rect(xx-2,y,4,2,'#532c47');
      oval(xx,y+4,7,7,'#ffaf5523');oval(xx,y+4,4,5,'#ffc65c40');
      oval(xx,y+4,2,3,'#ffb94b');rect(xx-1,y+2,3,4,'#fff6ab');
    }
  }
  // Ковер пережил три переезда, один пылесос и появление кота.
  const ry=H-25,rx=Math.min(105,m-14);
  oval(m,ry+3,rx+2,21,'#431c41');oval(m,ry,rx+1,21,ink);
  oval(m,ry,rx,20,'#eb8087');oval(m,ry,rx-2,19,'#993e72');oval(m,ry,rx-6,17,'#592c69');
  oval(m,ry,rx-12,15,'#d36384');oval(m,ry,rx-15,14,'#763977');oval(m,ry,rx-22,12,'#85427c');
  for(let i=0;i<38;i++){
    const a=2*Math.PI*i/38;
    rect(m+Math.cos(a)*(rx-8)-2,ry+Math.sin(a)*16.4,4,1,'#ff9b8c');
  }
  if(night)rect(0,0,W,H,'#26165585');
  pen=prev;
  return {c,tvx,ty,px,base};
}
