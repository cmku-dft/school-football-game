const fs=require('fs');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const js=html.match(/<script>([\s\S]*)<\/script>/)[1];
const P=new Proxy(function(){}, {get:(t,k)=>k==='width'?30:(k==='height'?30:P),apply:()=>P,set:()=>true});
const mk=()=>({width:30,height:30,getContext:()=>P,addEventListener(){},setAttribute(){},getBoundingClientRect:()=>({width:1024,height:704})});
const store={kickers_stage:'2',kickers_save:JSON.stringify({stars:[7,3],spent:0,front:2})};
global.localStorage={getItem:k=>store[k],setItem:(k,v)=>{store[k]=v;}};
global.window={innerWidth:1024,innerHeight:704,devicePixelRatio:1,addEventListener(){},localStorage};
global.document={getElementById:mk,createElement:mk,addEventListener(){},documentElement:{}};
global.performance={now:()=>0};global.requestAnimationFrame=()=>{};
new Function('window','document','localStorage',js)(window,document,localStorage);
const g=window.__game,G=g.G,W=1024,H=704,U=Math.min(W,H)/700;
const out={walletStart:g.wallet(),stage:G.stage};
// shop: buy blue band (row 1, col 2), then try gold ball (row 0, col 4) without enough stars
const top=74*U,rh=(H-top-10*U)/4,w=(W-28*U-50*U)/6;
const tile=(c,n)=>[14*U+n*(w+10*U)+w/2, top+c*rh+24*U+(rh-32*U)/2];
G.state='shop';g.tap(...tile(1,2));
out.boughtBlue=!!g.save.owned.band_blue&&g.save.eq.band==='blue';out.walletAfter=g.wallet();
g.tap(...tile(0,4));out.goldRefused=!g.save.owned.ball_gold&&g.save.eq.ball==='classic';
g.tap(...tile(1,0));out.reEquipYellow=g.save.eq.band==='yellow'&&g.wallet()===out.walletAfter;
out.starColor=g.players[3].bandCol;
// back, then stage select: replay stage 0, locked stage 5 does nothing
g.tap(30,30);out.backToTitle=G.state==='title';
G.state='stages';const cols=7,tw=(W-28*U-48*U)/cols,th=Math.min(158*U,(H-240*U)/2);
g.tap(14*U+5*(tw+8*U)+tw/2,92*U+th/2);out.lockedIgnored=G.state==='stages';
g.tap(14*U+tw/2,92*U+th/2);out.replayStage0=G.state==='intro'&&G.stage===0;
// play it out with a forced result
G.introT=2;g.start();for(let i=0;i<100;i++)g.update(1/60);
G.score[0]=3;G.score[1]=0;G.m.pass=7;G.time=0.01;for(let i=0;i<10;i++)g.update(1/60);
out.endState=G.state;out.got=G.got;out.newStars=G.newStars;out.frontUnchanged=g.save.front===2;out.stats=g.save.st;
out.persisted=JSON.parse(store.kickers_save).st.g===3;
console.log(out);
