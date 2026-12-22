// Все измерения в пикселях игровой комнаты. Рисуем только целые пиксели.
let pen;
const ink='#20132f', cream='#fff2cd', orange='#ff943b', light='#ffce61', rust='#da4d33';
function rect(x,y,w,h,c) {
  pen.fillStyle=c;
  pen.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
}
function box(x,y,w,h,c,d=ink,b=1) {
  rect(x,y,w,h,d);rect(x+b,y+b,w-2*b,h-2*b,c);
}
function oval(x,y,rx,ry,c) {
  for(let i=-ry; i<=ry;i++) {
    const n=Math.floor(rx*Math.sqrt(1-(i/(ry+.35))**2)+.32);
    rect(x-n,y+i,n*2+1,1,c);
  }
}
function line(x,y,X,Y,c,n=1) {
  const count=Math.max(1,Math.ceil(Math.abs(x-X)),Math.ceil(Math.abs(y-Y)));
  for (let i=0;i<=count;i++) rect(x+(X-x)*i/count,y+(Y-y)*i/count,n,n,c);
}
function path(c,n,...p) {
  for(let i=2;i<p.length;i+=2)line(p[i-2],p[i-1],p[i],p[i+1],c,n);
}
function poly(c,...p) {
  const ys=p.filter((_,i)=>i%2);
  for(let y=Math.min(...ys);y<=Math.max(...ys);y++) {
    const xs=[];
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
      if ((p[i+1]>y)!==(p[j+1]>y)) xs.push(p[i]+(y-p[i+1])*(p[j]-p[i])/(p[j+1]-p[i+1]));
    }
    xs.sort((a,b)=>a-b);
    for(let i=0;i<xs.length;i+=2)rect(Math.round(xs[i]),y,Math.round(xs[i+1])-Math.round(xs[i])+1,1,c);
  }
}
function at(x,y,fn) {
  pen.save();pen.translate(Math.round(x),Math.round(y));fn();pen.restore();
}
function gradient(y,h,...colors) {
  const g=pen.createLinearGradient(0,y,0,y+h);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
  return g;
}
function sparkle(x,y,c,n=2){
  rect(x-n,y,n*2+1,1,c);rect(x,y-n,1,n*2+1,c);
  if(n>2)rect(x-1,y-1,3,3,c);
}
function randomSource(seed) {
  return n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(n*seed/4294967296)};
}
// Иконки живут здесь же, поэтому рыба в меню и рыба в зубах – одна и та же рыба.
function icon(id) {
  const pink='#ff6081', lilac='#cca4ff', purple='#885ecb', gold='#ffbb36',mint='#71edc6';
  switch(id) {
    case 'devil':
      poly('#8752c2',1,1,7,6,13,6,19,1,19,7,15,12,5,12,1,7);
      oval(10,11,8,8,'#8952cb');oval(10,10,8,7,'#c092ff');
      path(ink,2,4,8,7,10);path(ink,2,15,8,12,10);
      path(ink,1,7,13,9,15,11,15,13,13);break;
    case 'paw':
      for(const [x,y] of [[3,9],[7,5],[13,5],[17,9]]) {
        oval(x,y,2,3,orange);rect(x-1,y-2,2,1,light);
      }
      oval(10,14,5,4,orange);oval(7,16,3,2,orange);oval(13,16,3,2,orange);
      rect(9,10,3,1,light);break;
    case 'heart':
      path('#ba3059',2,2,5,17,5,17,10,10,17,2,10,2,5);
      poly(pink,2,6,5,3,8,3,10,5,12,3,15,3,18,6,18,10,10,17,2,10);
      rect(4,6,2,3,'#ffb8bf');rect(5,5,3,1,cream);rect(14,5,2,1,'#ffb8bf');break;
    case 'bolt':
      poly('#e77e2c',11,1,16,1,12,9,17,9,7,20,8,13,3,13);
      poly('#ffe252',10,1,15,1,11,8,16,8,6,19,8,11,3,11);
      line(11,2,6,9,cream);rect(11,9,3,1,cream);break;
    case 'drum':
      path('#efd7b7',3,4,14,10,8);
      oval(3,14,2,2,cream);oval(6,17,2,2,cream);
      oval(12,8,6,6,'#bb4a29');oval(13,7,6,5,'#ee782e');oval(10,10,4,4,'#e56a26');
      rect(10,4,6,2,gold);rect(9,6,3,2,light);rect(13,5,2,1,cream);
      rect(15,9,2,2,'#b65127');rect(11,11,2,1,'#bd5128');break;
    case 'fish':
      poly('#5894cb',12,10,19,5,18,10,19,16);oval(8,11,8,5,'#4982bc');
      poly('#5795c9',6,7,12,3,12,8);
      oval(8,10,8,4,'#80e2e8');rect(3,12,10,2,'#d7f6df');rect(3,8,6,1,'#cffff0');
      rect(4,9,2,2,ink);path('#4f86b3',1,8,7,9,10,8,13);rect(11,10,3,1,'#499cc5');break;
    case 'ball':
      oval(9,10,8,8,'#b53577');oval(9,9,8,7,pink);
      path('#ce3466',1,3,5,10,8,15,14);path('#ffd1ca',1,5,4,11,7,15,11);
      path('#d33574',1,2,8,7,9,13,16);path('#ff9aa1',1,2,10,6,11,10,15);
      line(7,15,12,10,'#b83262',2);line(10,16,14,12,'#ff9199');
      line(10,6,13,3,'#be335e');path(pink,1,13,15,15,18,19,17);break;
    case 'hand':
      path('#cb7751',3,4,11,6,15,11,18,14,16,16,8);
      rect(6,7,11,9,'#ffbc83');
      for(const [x,y] of [[5,5],[8,2],[11,1],[14,4]]){
        rect(x+1,y+1,3,9,'#d5835a');rect(x,y,3,8,'#ffd9a1');rect(x,y,2,2,cream);
      }
      path('#ffd9a1',3,2,9,7,14,12,15,13,10);rect(5,9,11,5,'#ffd9a1');
      rect(8,16,6,3,'#ffc28b');rect(8,17,6,2,lilac);break;
    case 'moon':
      oval(9,10,8,8,'#fb963c');oval(9,9,8,8,'#ffcf50');
      pen.save();pen.globalCompositeOperation='destination-out';oval(13,6,7,7,ink);pen.restore();
      path(cream,1,3,8,4,5,6,3);sparkle(14,5,cream,2);sparkle(18,9,gold,1);break;
    case 'sun':
      oval(10,10,5,5,gold);oval(10,9,4,4,'#ffdf67');
      for(let i=0;i<8;i++){const a=i*Math.PI/4;line(9.5+7*Math.cos(a),9.5+7*Math.sin(a),9.5+9*Math.cos(a),9.5+9*Math.sin(a),gold,2)}break;
    case 'trophy':
      path('#dd8129',2,4,4,1,4,1,7,4,10,14,10,17,7,17,4,14,4);
      rect(9,11,3,5,gold);rect(5,16,11,2,gold);rect(4,18,13,1,'#d97a2d');
      poly('#e48b22',4,3,16,3,15,10,12,13,8,13,5,10);
      poly('#ffca44',4,3,14,3,13,10,10,12,8,12,5,9);
      rect(4,2,13,2,'#ffeb8a');rect(6,4,2,4,cream);rect(8,9,2,1,cream);break;
    case 'sound':case 'mute':
      rect(1,8,5,6,cream);poly(cream,4,8,10,3,10,18,4,13);
      if(id==='sound'){path(cream,2,12,7,13,9,13,11,12,13);path(cream,2,15,4,17,7,17,13,15,16)}
      else {line(13,8,18,13,pink,2);line(18,8,13,13,pink,2)}break;
    case 'help':
      path(cream,3,4,6,4,4,6,2,12,2,14,4,14,7,9,11,9,12);rect(9,16,3,3,cream);break;
    case 'close':line(4,4,14,14,cream,3);line(14,4,4,14,cream,3);break;
    case 'crown':
      poly('#db742b',1,4,6,9,10,2,14,9,19,4,17,17,3,17);
      poly('#ffce4d',1,4,6,9,10,2,14,9,19,4,16,15,4,15);rect(4,13,13,2,cream);
      rect(9,9,3,3,pink);rect(4,10,2,2,mint);rect(15,10,2,2,mint);break;
    case 'lock':
      path(lilac,2,5,10,5,5,8,2,11,2,14,5,14,10);rect(3,9,15,9,purple);
      rect(3,9,15,2,lilac);rect(9,12,3,4,ink);break;
    case 'tv':
      path(cream,1,6,1,10,5,14,1);rect(1,5,19,13,purple);rect(3,7,12,9,mint);
      rect(16,8,2,2,cream);rect(16,12,2,1,cream);break;
    case 'plant':
      rect(9,6,2,8,'#52b498');oval(6,8,4,2,mint);oval(14,5,4,3,'#45bd86');
      rect(6,13,9,6,rust);rect(5,12,11,2,orange);break;
  }
}
function sprite(id){
  const c=document.createElement('canvas'),prev=pen;
  c.width=c.height=21;pen=c.getContext('2d');icon(id);pen=prev;
  c.setAttribute('aria-hidden','true');c.className='sprite';return c;
}
