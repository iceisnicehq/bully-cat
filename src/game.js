/*
          /\_____/\
         /  -   -  \       Проверка кода пройдена.
        ( ==  ^  == )      Замечания закопал.
        /|    U    |\
       (_|_________|_)
           ||   ||
        ___||___||___
       |  git blame  |
       |  человека   |
       |_____________|
*/
console.info(String.raw`
     /\_/\
    ( -.- )   Раз уж открыл консоль,
    / >  >    открой и банку тунца.
   (_____)  )           ___
          \/          (_____)
                      | ><> |
                      |_____|`);

const $=id=>document.getElementById(id);
const awards={
  fish:['fish','Мишлен за открытую банку','Накорми кота.'],
  catch:['ball','Спортивный интерес','Поймай клубок три раза за игру.'],
  purr:['heart','Мотор завелся','Погладь кота три раза подряд.'],
  tv:['tv','Диванный критик','Посмотри с котом все три канала.'],
  plant:['plant','Веган поневоле','Узнай, куда делся лист фикуса.'],
  boss:['crown','Переворот','Доведи наглость до 100%.'],
  deal:['moon','Личные границы','Откажи коту в ночной сделке.'],
  magic:['trophy','Слово на букву «с»','Доживи до конца третьего дня.']
};
const storageKey='kotoham.game.v1';
const initial=()=>({day:1,food:55,joy:45,nerve:75,channel:0,pets:0,won:[],sound:true,ended:false,asleep:false,
  line:'О, персонал. Ты с рыбой?'});
function load(){
  const s=initial();
  try{
    const raw=localStorage.getItem(storageKey);
    if(!raw)return s;
    const d=JSON.parse(raw);
    if(!d||!Object.keys(s).every(k=>typeof d[k]===typeof s[k])||!Array.isArray(d.won)||
      !d.won.every(k=>Object.hasOwn(awards,k))||!Number.isSafeInteger(d.day)||d.day<1||
      !['food','joy','nerve','pets','channel'].every(k=>Number.isInteger(d[k])&&d[k]>=0&&d[k]<=100)||
      d.channel>3||d.line.length>100)throw Error();
    return {...d,won:[...new Set(d.won)]};
  }catch{
    warning('Не получилось прочитать сохранение. Можно играть с начала.');
    return s;
  }
}
function warning(text){
  $('saveWarning').hidden=false;$('saveWarning').textContent=text;
}
function save(){
  try{
    localStorage.setItem(storageKey,JSON.stringify(state));$('saveWarning').hidden=true;
  }catch{warning('Браузер блокирует сохранение. Игра продолжится, пока открыта вкладка.')}
}
let state=load(),mode=state.asleep?'nap':state.nerve===100?'boss':'home',hits=0,modeLine='',mood='idle',effect='',gaze=0;
let reactionAt=-5000,sleepTimer,audio,hintIndex=0,lane=2,finishPending=false;
const lanes=['left','center','right'];
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const keys=[
  ['feed','fish','Кормить'],['play','ball','Играть'],['pet','hand','Гладить'],['sleep','moon','Уложить']
];
const tips=[
  ['small',null,'10%'],['large',null,'50%'],['flat',null,'Квартиру'],['skip',null,'Ничего']
];
const royalDecrees={
  feed:'Рыба мне, счет тебе. Жми на нос.',
  play:'Апорт! Неси курсор мне на нос.',
  pet:'Аудиенция окончена. Жми на нос.',
  sleep:'Спишь в прихожей. Жми на нос.'
};
const deals=[
  ['Подушку мне. Тебе пакет с пакетами.','Забирай','Спи на своей'],
  ['Лягу, если удалишь мое фото из ванны.','Удаляю','Уже в сети'],
  ['Уступишь кровать? Тебе же завтра вставать.','Сплю на полу','Подвинься'],
  ['Хочу колыбельную. Про скумбрию.','Спеть','Сам мурлыкай'],
  ['Завтрак в пять. Мяукну в четыре.','Понял','Я в берушах'],
  ['Ты у стенки. Я поперек.','Как всегда','Подвинься']
];
function deal(){return deals[(state.day-1)%deals.length]}
function beep(kind){
  if(!state.sound)return;
  try {
    audio??=new AudioContext();
    if(audio.state==='suspended')audio.resume().catch(()=>{});
    if(kind==='meow'){
      const pitch=audio.createOscillator(),gain=audio.createGain(),filter=audio.createBiquadFilter(),t=audio.currentTime;
      pitch.type='sawtooth';filter.type='lowpass';filter.frequency.value=1300;
      for(const [offset,hz] of [[0,380],[.08,750],[.18,685],[.32,360],[.37,280]])
        pitch.frequency.linearRampToValueAtTime(hz,t+offset);
      gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.047,t+.055);
      gain.gain.exponentialRampToValueAtTime(.0001,t+.4);
      pitch.connect(filter);filter.connect(gain);gain.connect(audio.destination);pitch.start(t);pitch.stop(t+.41);
      return;
    }
    const notes=({feed:[390,528,660],pet:[440,554,659,880],play:[330,495],nap:[440,330,220],
      mad:[247,196,147],win:[523,660,784,1046,784,1046],hit:[500+hits*100,850+hits*120]})[kind]||[620];
    notes.forEach((f,i)=>{
      const o=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime+i*.079;
      o.type=kind==='pet'?'sine':'triangle';o.frequency.setValueAtTime(f,now);
      gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.065,now+.012);
      gain.gain.exponentialRampToValueAtTime(.0001,now+.16);o.connect(gain);gain.connect(audio.destination);
      o.start(now);o.stop(now+.17);
    });
  }catch{/* Коту можно и без звука. Соседи тоже за. */}
}
function award(id){if(!state.won.includes(id))state.won.push(id)}
function art(el,id){el.setAttribute('data-art',id);el.replaceChildren(sprite(id))}
document.querySelectorAll('[data-art]').forEach(el=>art(el,el.dataset.art));
document.querySelectorAll('.caption').forEach(el=>{
  const label=document.createElement('span');label.className='stat-name';
  const node=el.childNodes[1];label.textContent=node.textContent;node.replaceWith(label);
});
document.querySelector('link[rel="icon"]').href=sprite('paw').toDataURL();
function react(kind,fx='',sound=kind){
  mood=kind;effect=fx;reactionAt=performance.now();beep(sound);
}
function tickStats(food,joy,nerve){
  for(const [k,n] of Object.entries({food,joy,nerve}))state[k]=Math.max(0,Math.min(100,state[k]+n));
}
function button(label,fn,artId,accent=false){
  const btn=document.createElement('button');btn.type='button';btn.className='key'+(accent?' accent':'');
  if(artId){const el=document.createElement('span');art(el,artId);btn.append(el)}
  btn.append(label);btn.addEventListener('click',fn);return btn;
}
function commands(){
  if(mode==='boss')return keys.map(([id])=>[id,'paw','Мяу']);
  if(mode==='tips')return tips;
  if(mode==='game')return [['left',null,'Слева'],['center',null,'В центре'],['right',null,'Справа'],['cancel',null,'Хватит']];
  if(mode==='deal')return [['yes',null,deal()[1]],['no',null,deal()[2]]];
  if(mode==='nap')return [['wake','moon','Разбудить']];
  return keys;
}
let drawn='';
function refresh(){
  $('counter').textContent='День '+state.day;
  $('score').textContent=state.won.length+'/'+Object.keys(awards).length;
  $('trophies').setAttribute('aria-label','Достижения, открыто '+state.won.length+' из 8');
  const label=state.sound?'Выключить звук':'Включить звук';
  $('sound').title=label;$('sound').setAttribute('aria-label',label);
  const iconKey=state.sound?'sound':'mute';
  if($('sound').firstChild.dataset.art!==iconKey)art($('sound').firstChild,iconKey);
  for(const k of ['food','joy','nerve']){
    $(k).querySelector('output').value=state[k]+'%';
    $(k).querySelector('.track div').style.transform='scaleX('+state[k]/100+')';
  }
  $('speech').textContent=modeLine||state.line;
  $('direction').textContent=mode==='game'?'Клубок '+['слева','в центре','справа'][lane]:'';
  const list=commands(),fingerprint=JSON.stringify(list);
  if(drawn!==fingerprint){
    const keyboard=$('actions').contains(document.activeElement)&&document.activeElement.matches(':focus-visible');
    $('actions').classList.toggle('compact',list.length===1);
    $('actions').replaceChildren(...list.map(([id,pic,word])=>{
      const b=button(word,()=>act(id),pic);
      b.dataset.action=id;return b;
    }));
    drawn=fingerprint;
    if(keyboard)(mode==='boss'?$('cat'):$('actions').firstElementChild).focus({preventScroll:true});
  }
  const suggested=state.food<70?'feed':state.joy<55?'play':state.joy<70?'pet':'sleep';
  for(const key of $('actions').children)key.classList.toggle('accent',mode==='home'&&key.dataset.action===suggested);
  for(const id of ['tv','plant','dish','yarn','cat'])$(id).disabled=mode!=='home'&&!(mode==='boss'&&id==='cat')&&!(mode==='game'&&id==='yarn');
  $('cat').setAttribute('aria-label',mode==='boss'?'Вернуть кнопки, нажав коту на нос':'Потрогать кота');
  $('yarn').setAttribute('aria-label',mode==='game'?'Поймать клубок':'Играть с клубком');
  render();
}
function takeOver(line='Я тут царь. Жми на нос, холоп.'){
  // Продакт-менеджер просил больше мяу. Уточнять не стали.
  state.nerve=100;state.line=line;mode='boss';modeLine='';
  award('boss');react('smug','','meow');save();refresh();
}
function respond(text,kind='idle',fx='',sound=kind){
  if(state.nerve===100)return takeOver();
  mode='home';modeLine='';state.line=text;
  react(kind,fx,sound);save();refresh();
}
function choose(...lines){return lines[hintIndex++%lines.length]}
function act(action){
  if($('panel').open)return;
  if(mode==='boss'){
    if(action==='cat'){
      state.nerve=35;state.pets=0;respond('Кнопки вернул. Квартиру нет.','happy','heart','pet');
    }else{
      modeLine=royalDecrees[action]||'Вопросы к моему носу. Жми.';react('mad','','meow');refresh();
    }
    return;
  }
  if(mode==='nap'){if(action==='wake')wake();return}
  if(mode==='tips'){
    if(action==='cancel'){mode='home';modeLine='';refresh();return}
    if(action==='flat'){
      takeOver('Твой балкон вон там. Жми на нос.');
    }else if(action==='skip'){
      tickStats(0,0,-10);respond('Ладно. Свои чаевые я оставил в тапке.','mad','','meow');
    }else if(action==='small'||action==='large'){
      const generous=action==='large';
      tickStats(0,generous?10:5,generous?15:5);
      respond(generous?'Вторую половину занесешь завтра.':'Десять? Это ты за запах заплатил.','happy','heart','pet');
    }
    return;
  }
  if(mode==='deal'){
    if(action==='yes'||action==='no'){
      const yes=action==='yes';if(!yes)award('deal');
      state.nerve=Math.max(0,Math.min(95,state.nerve+(yes?15:-30)));
      mode='nap';state.asleep=true;state.line=modeLine=yes?'Умница. Можешь идти. Хр-р…':'Тогда я в три ночи начну ремонт.';
      react('nap','moon');save();refresh();sleepTimer=setTimeout(wake,2300);
    }else if(action==='cancel'){mode='home';modeLine='';refresh()}
    return;
  }
  if(mode==='game'){
    if(action==='cancel'){respond(hits?'Запишу тебе полмыши.':'А я уже позвал всех посмотреть.');return}
    if(action!=='yarn'&&lanes.indexOf(action)!==lane){
      modeLine=choose('У тебя лапки? А, нет. Это у меня.','Мыши просят тебя не увольнять.','Клубок в комнате. Это подсказка.');
      react('mad','','meow');refresh();return;
    }
    if(++hits===3){
      award('catch');tickStats(-5,40,10);
      respond('Молодец. Завтра на выставку тебя свожу.','play','ball','win');
    }else{
      lane=(lane+1+Math.floor(Math.random()*2))%3;
      modeLine=hits===1?'Один. И кто тут у нас котик?':'Два. Еще раз, и дам тебе пакет.';react('play','','hit');refresh();
    }
    return;
  }
  if(!['cat','pet'].includes(action))state.pets=0;
  if(action==='feed'&&state.food>=90){
    // Терминал повернут к человеку. Кот демонстративно смотрит в окно.
    mode='tips';modeLine='Чаевые за то, что я поел?';react('idle','','meow');refresh();return;
  }
  switch(action){
    case 'feed':{
      award('fish');tickStats(40,5,5);
      respond(choose('Неплохо. Позови повара. Ты свободен.','А мне как обычно? Только без тебя.','Миску тоже помой. Ты уже стоишь.','Один хвост? Ты по дороге ел?'),
        'eat','fish','feed');break;
    }
    case 'play':case 'yarn':
      hits=0;lane=Math.random()<.5?0:2;mode='game';modeLine='Лови клубок три раза. Я посмотрю.';react('play');refresh();break;
    case 'cat':case 'pet':
      state.pets=state.pets%4+1;if(state.pets>=3)award('purr');
      tickStats(0,15,10);
      respond(['Левее. Есть. Теперь не дыши.','Вторая рука у тебя для красоты?','Мур-р-р. В зарплату не входит.','Руку оставь. Сам можешь идти.'][state.pets-1],'happy','heart','pet');break;
    case 'sleep':
      if(state.food<70)respond('У нас ужин сам себя откроет?','mad');
      else if(state.joy<70)respond('А развлечь меня? Я за что тебя держу?','mad');
      else{mode='deal';modeLine=deal()[0];react('idle');refresh()}
      break;
    case 'tv':
      if(state.channel===3){
        state.channel=0;respond('Уже три звонка. Собирай вещи.');classified();return;
      }
      state.channel++;
      if(state.channel===3)award('tv');
      respond(['','Аквариум. Поставь на паузу у лосося.','Снег. Прямой эфир из твоей головы.','Дальше мое объявление. Щелкни еще.'][state.channel]);break;
    case 'plant':
      award('plant');respond(choose('Фикус первый начал.','Я его подстриг. Оплата тунцом.','Это мой салат. Он еще растет.'),'mad');break;
    case 'dish':
      respond(state.food>=90?'Жми «Кормить» еще раз. Там счет.':'Вижу дно. Давай без этих ужасов.');break;
  }
}
function wake(){
  clearTimeout(sleepTimer);
  if(mode!=='nap')return;
  state.asleep=false;
  const final=state.day===3&&!state.ended;
  if(final){
    state.ended=true;state.day++;state.food=40;state.joy=40;award('magic');
    respond('Спа… спасибо. Ничего я не говорил.','happy','heart','win');
    if(!$('panel').open)ending();else finishPending=true;
  }else{
    state.day++;state.food=40;state.joy=40;state.pets=0;
    respond(state.day===2?'Вставай. Я уже час как хочу завтрак.':state.day===3?'Я выучил слово на «с». Скумбрия.':'Утро доброе. Чем докажешь?','idle','','win');
  }
}
function showPanel(title,...elements){
  $('heading').textContent=title;$('content').replaceChildren(...elements);
  if(!$('panel').open)$('panel').showModal();$('panel').scrollTop=0;
  $('close').focus({preventScroll:true});
}
function paragraph(text){const p=document.createElement('p');p.textContent=text;return p}
function classified(){
  const ad=document.createElement('pre');
  ad.className='classified';ad.setAttribute('aria-hidden','true');
  ad.textContent=String.raw`    /\_/\      _____
   ( o.o )    |  ?  |
  / > ^ < \   |_____|
 /|       |\    /|\
(_|_______|_)  _/ \_`;
  const reply=(text)=>()=>{closePanel();respond(text,'happy','heart','meow')};
  showPanel('Отдам человека',ad,
    paragraph('В добрые руки. К лотку приучен, убирает дважды в день. Банки открывает с первой попытки.'),
    paragraph('Причина отдачи – встает, когда я на нем сплю.'),
    button('Это я, что ли?',reply('Нет, диван. Он тоже банки открывает.'),null,true),
    button('Снять объявление',reply('Поздно. За тобой уже едут.')));
}
function pair(pic,title,body){
  const row=document.createElement('div');row.className='pair';
  const img=document.createElement('span');art(img,pic);
  const copy=document.createElement('span'),label=document.createElement('b'),small=document.createElement('small');
  label.textContent=title;small.textContent=body;copy.append(label,small);row.append(img,copy);return row;
}
function help(){
  const items=[
    paragraph('Добейся от Котохама слова «спасибо» за три игровых дня.'),
    pair('fish','Ужин и развлечения','Доведи сытость и настроение до 70% или выше. Оранжевая кнопка подскажет следующий ход.'),
    pair('moon','Торг перед сном','Уложи кота. Если уступишь, он обнаглеет. Откажешь – станет скромнее.'),
    pair('devil','Хозяин в доме','При 100% наглости кот присвоит кнопки. Нажми ему на нос, чтобы вернуть их.'),
    pair('paw','Загляни в комнату','Нажимай на предметы или выбирай действия клавишами 1–4. Esc закрывает окно или отменяет игру с клубком.'),
    paragraph('Пока тебя нет, кот не голодает.'),
    button('Начать заново',resetPrompt)];
  showPanel('Как играть',...items);
}
function resetPrompt(){
  showPanel('Начать заново?',paragraph('Сбросятся дни, шкалы и все достижения. Кот сделает вид, что вы незнакомы.'),
    button('Оставить как есть',closePanel,null,true),button('Сбросить игру',()=>{
      clearTimeout(sleepTimer);finishPending=false;state={...initial(),sound:state.sound};mode='home';modeLine='';hits=hintIndex=0;
      reactionAt=-5000;closePanel();save();refresh();
    }));
}
function trophies(){
  showPanel('Достижения',...Object.entries(awards).map(([id,[pic,title,body]])=>{
    const won=state.won.includes(id);
    return pair(won?pic:'lock',title,won?'Получено. '+body:body);
  }));
}
function ending(){
  showPanel('Он это сказал!',pair('trophy','«Спа… спасибо».','На третий день Котохам все-таки сдался.'),
    paragraph('«И давай договоримся, что этого разговора не было».'),
    button('Жить дальше',closePanel,null,true),button('Достижения',trophies,'trophy'));
}
function closePanel(){$('panel').close()}
$('panel').onclose=()=>{if(finishPending){finishPending=false;ending()}};
$('panel').onclick=e=>{
  if(e.target!==$('panel'))return;
  const b=$('panel').getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closePanel();
};
$('close').onclick=closePanel;
$('trophies').onclick=trophies;$('help').onclick=help;
$('sound').onclick=()=>{state.sound=!state.sound;beep('hit');save();refresh()};
for(const id of ['plant','tv','cat','dish','yarn'])$(id).onclick=()=>act(id);
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||$('panel').open)return;
  if(e.key==='Escape'){act('cancel');return}
  if(/^[1-4]$/.test(e.key)){
    const command=commands()[Number(e.key)-1];if(command)act(command[0]);
  }
});
$('room').addEventListener('pointermove',e=>{
  const b=$('room').getBoundingClientRect();
  gaze=Math.round(4*((e.clientX-b.left)/b.width-.5));
});
$('room').addEventListener('pointerleave',()=>{gaze=0});
