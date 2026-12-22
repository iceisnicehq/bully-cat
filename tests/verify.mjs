import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {mkdirSync} from 'node:fs';
const href=pathToFileURL(resolve('dist/index.html')).href;
mkdirSync('test-results',{recursive:true});
const chrome=process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'};
const browser=await puppeteer.launch({...chrome,headless:true,args:['--disable-background-networking']});
const errors=[],requests=[];
const wait=n=>new Promise(r=>setTimeout(r,n));
const checkPage=async(mobile=false)=>{
  const p=await browser.newPage();
  p.setDefaultTimeout(4000);
  p.on('pageerror',err=>errors.push(err.message));
  p.on('request',req=>{if(/^https?:/.test(req.url())) requests.push(req.url())});
  await p.setOfflineMode(true);
  await p.setViewport(mobile?{width:390,height:844,hasTouch:true,isMobile:true,deviceScaleFactor:1}:{width:1280,height:800});
  return p;
};
const loadPage=async p=>{await p.goto(href);await p.evaluate(()=>document.fonts.ready)};
const inspect=async p=>p.evaluate(()=>({
  day:document.querySelector('#counter').textContent,
  stats:[...document.querySelectorAll('output')].map(e=>Number.parseInt(e.value)),
  score:document.querySelector('#score').textContent,
  line:document.querySelector('#speech').textContent,
  buttons:[...document.querySelectorAll('#actions button')].map(e=>e.textContent),
  active:document.activeElement.id, focus:document.activeElement.matches(':focus-visible'),
  panel:document.querySelector('dialog').open?document.querySelector('h2').textContent:'',
  guide:document.querySelector('#actions .accent')?.dataset.action,
  warning:!document.querySelector('#saveWarning').hidden
}));
const capture=(p,name)=>p.screenshot({path:'test-results/'+name+'.png',fullPage:true});
const run=async()=>{
  const p=await checkPage();
  const messages=[];
  p.on('console',message=>{if(message.type()==='info')messages.push(message.text())});
  await p.evaluateOnNewDocument(()=>{
    const start=OscillatorNode.prototype.start;
    window.testNotes=0;
    OscillatorNode.prototype.start=function(...args){window.testNotes++;return start.apply(this,args)};
  });
  await loadPage(p);
  assert.ok(messages.some(text=>text.includes('банку тунца')));
  assert.ok(await p.evaluate(()=>document.fonts.check('700 23px Play','Слева Справа Хватит')&&
    getComputedStyle(document.querySelector('#actions button')).fontFamily.startsWith('Play')));
  assert.deepEqual((await inspect(p)).stats,[55,45,75]);
  assert.equal((await inspect(p)).guide,'feed');
  const press=k=>p.keyboard.press(k),click=s=>p.click(s);
  const act=k=>click('[data-action='+k+']');
  const pictured=()=>p.$eval('#scene',e=>e.toDataURL());
  const first=await pictured();await wait(700);assert.notEqual(first,await pictured());
  await press('Tab');assert.equal((await inspect(p)).active,'trophies');assert.ok((await inspect(p)).focus);
  await press('Enter');assert.equal((await inspect(p)).panel,'Достижения');await press('Escape');
  await press('Tab');assert.equal((await inspect(p)).active,'sound');await press('Enter');
  await p.reload();assert.equal(await p.$eval('#sound',e=>e.title),'Включить звук');
  await click('#sound');assert.ok(await p.evaluate(()=>testNotes>0));
  await click('#sound');const count=await p.evaluate(()=>testNotes);await press('4');
  assert.equal(await p.evaluate(()=>testNotes),count);assert.match((await inspect(p)).line,/ужин/);
  await click('#sound');
  await press('1');assert.equal((await inspect(p)).guide,'play');await press('4');
  assert.match((await inspect(p)).line,/развлечь/);await press('2');await press('Escape');
  assert.equal((await inspect(p)).guide,'play');
  await click('#dish');assert.match((await inspect(p)).line,/Кормить/);await click('#plant');
  for(let i=0;i<3;i++)await click('#tv');
  await click('#tv');assert.equal((await inspect(p)).panel,'Отдам человека');
  assert.match(await p.$eval('.classified',e=>e.textContent),/o\.o/);
  await click('#content button:last-of-type');assert.match((await inspect(p)).line,/едут/);
  await press('3');await press('3');
  assert.deepEqual((await inspect(p)).buttons,['Мяу','Мяу','Мяу','Мяу']);
  await p.reload();assert.equal((await inspect(p)).buttons[0],'Мяу');
  await press('1');assert.match((await inspect(p)).line,/меня|нос|кота/);
  await p.focus('#cat');await press('Enter');assert.equal((await inspect(p)).stats[2],35);
  for(let i=0;i<3;i++)await press('3');
  assert.equal((await inspect(p)).score,'5/8');await press('2');
  const lane=()=>p.$eval('#direction',e=>['Клубок слева','Клубок в центре','Клубок справа'].indexOf(e.textContent));
  await press(String(((await lane())+1)%3+1));assert.equal((await inspect(p)).buttons[1],'В центре');
  for(let i=0;i<3;i++){const pos=await lane();assert.ok(pos>=0);await press(String(pos+1))}
  assert.equal((await inspect(p)).score,'6/8');
  assert.equal((await inspect(p)).guide,'sleep');await press('4');await press('Escape');await press('4');
  assert.equal((await inspect(p)).buttons.length,2);
  await press('2');assert.equal((await inspect(p)).buttons[0],'Разбудить');
  await p.reload();assert.equal((await inspect(p)).day,'День 2');
  console.log('PASS offline start, animation, focus, sound, hunger, refusals, hidden objects, takeover, keyboard chase, night reload');
  for(let day=2;day<=3;day++){
    await act('feed');await act('play');
    for(let i=0;i<3;i++)await click('#yarn');
    await act('sleep');
    if(day===2){await act('yes');await p.waitForFunction(()=>document.querySelector('#counter').textContent==='День 3')}
    else{await act('no');await act('wake')}
  }
  assert.equal((await inspect(p)).score,'8/8');
  assert.equal((await inspect(p)).panel,'Он это сказал!');
  await capture(p,'finale');await press('Escape');await p.reload();
  assert.equal((await inspect(p)).score,'8/8');assert.equal((await inspect(p)).day,'День 4');
  await click('#help');await click('#content button');await click('#content button:first-of-type');
  assert.equal((await inspect(p)).score,'8/8');
  await click('#help');await click('#content button');await click('#content button:last-of-type');
  assert.equal((await inspect(p)).score,'0/8');assert.equal((await inspect(p)).day,'День 1');
  console.log('PASS three days, automatic wake, both deals, ending, all 8 awards, continuing, reset cancel and confirm');
  await act('feed');await act('feed');
  assert.deepEqual((await inspect(p)).buttons,['10%','50%','Квартиру','Ничего']);
  await press('Escape');assert.deepEqual((await inspect(p)).stats,[95,50,80]);
  await act('feed');await act('skip');assert.deepEqual((await inspect(p)).stats,[95,50,70]);
  await act('feed');await act('small');assert.deepEqual((await inspect(p)).stats,[95,55,75]);
  await act('feed');await act('large');assert.deepEqual((await inspect(p)).stats,[95,65,90]);
  await act('feed');await act('flat');assert.match((await inspect(p)).line,/балкон/);
  const taunts=new Set();
  for(const key of ['1','2','3','4']){await press(key);taunts.add((await inspect(p)).line)}
  assert.equal(taunts.size,4);await click('#cat');assert.equal((await inspect(p)).stats[2],35);
  console.log('PASS Cyrillic controls, console cat, TV listing, tip choices and four royal decrees');
  await p.evaluate(()=>localStorage.setItem('kotoham.game.v1','{corrupt'));
  await p.reload();assert.ok((await inspect(p)).warning);
  await act('feed');assert.equal((await inspect(p)).warning,false);
  await p.evaluate(()=>localStorage.clear());await p.close();
  const t=await checkPage(true);
  await t.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
  await t.evaluateOnNewDocument(()=>{Object.defineProperty(window,'localStorage',{get:()=>{throw new DOMException('Denied','SecurityError')}})});
  await loadPage(t);assert.ok((await inspect(t)).warning);
  const still=await t.$eval('#scene',e=>e.toDataURL());await wait(500);assert.equal(still,await t.$eval('#scene',e=>e.toDataURL()));
  await t.tap('#cat');await t.tap('[data-action=feed]');assert.equal((await inspect(t)).stats[0],95);
  await t.tap('#yarn');for(let i=0;i<3;i++)await t.tap('#yarn');
  assert.equal((await inspect(t)).stats[2],100);await t.tap('#cat');
  assert.equal((await inspect(t)).guide,'sleep');
  await capture(t,'nosave');await t.close();
  console.log('PASS malformed and denied storage, reduced motion, actual touch events, recovery');
  const v=await checkPage();await loadPage(v);
  const widths=['320x568','360x640','375x667','390x844','412x915','430x932','600x800','601x760','740x800','741x745','768x1024','900x800','901x768','1024x600','1280x720','1280x800','1366x768','1440x900','1920x1080'];
  widths.push('568x320','667x375','844x390','915x412','1024x512');
  const issues=[];
  for(const dims of widths){
    const [width,height]=dims.split('x').map(Number);
    await v.setViewport({width,height,deviceScaleFactor:1});
    await v.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    const problems=await v.evaluate(()=>{
      const trouble=[],g=s=>document.querySelector(s),box=e=>e.getBoundingClientRect();
      if(document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight)trouble.push(['scroll',document.documentElement.scrollWidth,document.documentElement.scrollHeight]);
      for(const e of document.querySelectorAll('main button,.caption,h1')){
        const r=box(e);
        if(e.scrollWidth>e.clientWidth+1||r.x<0||r.right>innerWidth||r.bottom>innerHeight||e.matches('button')&&(r.width<43.9||r.height<43.9))trouble.push([e.id||e.textContent,r.width,e.scrollWidth,e.clientWidth,Math.round(r.bottom)]);
      }
      const s=g('#speech'),saved=s.textContent,d=box(g('#day'));
      for(const word of ['Лягу, если удалишь мое фото из ванны.','Молодец. Завтра на выставку тебя свожу.','Спа… спасибо. Ничего я не говорил.','Уступишь кровать? Тебе же завтра вставать.','Неплохо. Позови повара. Ты свободен.','Твой балкон вон там. Жми на нос.','Нет, диван. Он тоже банки открывает.']){
        s.textContent=word;const r=box(s);if(r.left<=d.right+4&&r.top<=d.bottom+3||r.top<box(g('#room')).top)trouble.push(['speech at '+r.top.toFixed(1),d.bottom.toFixed(1),word]);
      }
      s.textContent=saved;return trouble;
    });
    if(problems.length)issues.push([dims,problems]);
  }
  console.log('LAYOUT',JSON.stringify(issues));
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);assert.deepEqual(issues,[]);
  console.log('PASS '+widths.length+' viewports, tap targets, long lines, no browser errors or external requests');
};
try{await run()}finally{await browser.close()}
