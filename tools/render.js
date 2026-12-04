// Render game frames offline with a real canvas implementation.
const fs=require('fs'),path=require('path');
const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');
for(const w of ['500','600']) GlobalFonts.registerFromPath(path.join(__dirname,'node_modules/@fontsource/mitr/files/mitr-thai-'+w+'-normal.woff2'),'Mitr');
for(const w of ['500','600']) GlobalFonts.registerFromPath(path.join(__dirname,'node_modules/@fontsource/mitr/files/mitr-latin-'+w+'-normal.woff2'),'Mitr');
const html=fs.readFileSync(require('path').resolve(process.argv[2]||require('path').join(__dirname,'..','index.html')),'utf8');
const lang=process.argv[3]||'en', W=+(process.argv[4]||1024), H=+(process.argv[5]||704), out=process.argv[6]||'out';
const js=html.match(/<script>([\s\S]*)<\/script>/)[1];
const noop=()=>{};
const main=createCanvas(10,10);
main.addEventListener=noop;main.setAttribute=noop;main.getBoundingClientRect=()=>({width:W,height:H});
const store={kickers_save:process.argv[10]||'',kickers_lang:lang,kickers_char:process.argv[7]||'wen',kickers_stage:process.argv[9]||'0'};
global.localStorage={getItem:k=>store[k],setItem:(k,v)=>{store[k]=v;}};
global.window={innerWidth:W,innerHeight:H,devicePixelRatio:2,addEventListener:noop,localStorage:global.localStorage};
global.document={getElementById:()=>main,createElement:()=>createCanvas(10,10),addEventListener:noop,documentElement:{}};
global.performance={now:()=>0};global.requestAnimationFrame=noop;
new Function('window','document','localStorage',js)(window,document,localStorage);
const g=window.__game,G=g.G;if(process.argv[12]==='6') g.setSize(6);
const snap=n=>{g.draw();fs.writeFileSync(out+'-'+n+'.png',main.toBuffer('image/png'));};
let t0=Date.now(),drawMs=0,draws=0;
if(process.argv[8]) g.setMode(process.argv[8]);snap('title');
for(const st of ['stages','shop','trophy','team']){G.state=st;snap(st);}G.state='shop';G.shopTab=1;snap('coins');G.shopTab=0;G.state='cup';snap('cup');G.state='title';
if(process.argv[13]!==undefined) g.cup.play(+process.argv[13],process.argv[14]==='f'); else g.start();
for(let i=0;i<40;i++)g.update(1/60);
snap('intro');if(process.argv[11]&&process.argv[11]!=='-') g.setEnv(process.argv[11]);G.introT=2;g.start();
let shots={play:false,goal:false,end:false,charge:false},frames=0,errs=0;
for(let i=0;i<60*400;i++){
  frames++;
  const h=g.hero,b=g.ball;
  if(G.state==='end'){ if(!shots.end&&G.endT>1){snap('end');shots.end=true;break;} g.update(1/60); continue; }
  if(b.owner===h){
    const dx=g.FW-h.x,dy=g.MIDY-h.y,d=Math.hypot(dx,dy);g.joy.id=1;g.joy.x=dx/d;g.joy.y=dy/d;
    if(d<300&&!h.charging)g.pressShoot();
    if(h.charging&&h.charge>0.6&&!shots.charge){snap('charge');shots.charge=true;}
    if(h.charging&&h.charge>=1)g.releaseShoot();
  }else{
    const dx=b.x-h.x,dy=b.y-h.y,d=Math.hypot(dx,dy)||1;g.joy.id=1;g.joy.x=dx/d;g.joy.y=dy/d;
    if(d<40&&i%20===0)g.pressShoot();
  }
  g.update(1/60);
  if(i%10===0){const s=Date.now();g.draw();drawMs+=Date.now()-s;draws++;}
  if(!shots.play&&i===200){snap('play');shots.play=true;}
  if(!shots.goal&&G.state==='goal'&&G.goalE>0.2){snap('goal');shots.goal=true;}
  if(!shots.goal2&&G.state==='goal'&&G.goalE>1.0){snap('goal2');shots.goal2=true;}
}
console.log({frames,shots,score:G.score,avgDrawMs:(drawMs/draws).toFixed(2)});
