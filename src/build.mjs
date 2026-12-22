import {mkdirSync, readFileSync as read, writeFileSync as write} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join,dirname} from 'node:path';
const here=dirname(fileURLToPath(import.meta.url));
const file=name=>read(join(here,name),'utf8');
const packs=[
  ['@fontsource/press-start-2p','Press Start 2P','400'],
  ['@fontsource/pixelify-sans','Pixelify Sans','700'],
  ['@fontsource-variable/rubik','Rubik','wght']
];
let fonts='',licenses='';
for (const [dir,family,weight] of packs){
  const root=join(here,'../node_modules',dir);
  licenses+=read(join(root,'LICENSE'),'utf8')+'\n';
  for(const subset of ['latin','cyrillic']){
    const name=dir.split('/')[1]+'-'+subset+'-'+weight+'-normal.woff2';
    const base=read(join(root,'files',name)).toString('base64');
    fonts+='@font-face{font-family:"'+family+'";font-weight:'+(weight==='wght'?'300 900':weight)+';font-style:normal;font-display:swap;src:url(data:font/woff2;base64,'+base+') format("woff2");'+(subset==='cyrillic'?'unicode-range:U+0400-04FF;':'')+'}\n';
  }
}
const css=file('style.css').replace('/*fonts*/',()=>fonts);
const game=['art','room','cat','game','stage'].map(name=>file(name+'.js')).join('\n');
const html=file('index.html').replace('<!--CSS-->',()=>css)
    .replace('<!--SCRIPT-->',()=>game).replace('<!--LICENSE-->',()=>'<script id="font-licenses" type="text/plain">'+licenses+'</script>');
mkdirSync(join(here,'../dist'),{recursive:true});
write(join(here,'../dist/index.html'),html);
write(join(here,'../index.html'),html);
