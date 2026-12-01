const fs=require('fs');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const js=html.match(/<script>([\s\S]*)<\/script>/)[1];
const P=new Proxy(function(){}, {get:(t,k)=>k==='width'?30:(k==='height'?30:P),apply:()=>P,set:()=>true});
const mk=()=>({width:30,height:30,getContext:()=>P,addEventListener(){},setAttribute(){},getBoundingClientRect:()=>({width:1024,height:704})});
const store={kickers_save:JSON.stringify({stars:[7,7,1,7,7,1,7,0,0,0,7],coins:400,front:11,team:['c3','c1']})};
global.localStorage={getItem:k=>store[k],setItem:(k,v)=>{store[k]=v;}};
global.window={innerWidth:1024,innerHeight:704,devicePixelRatio:1,addEventListener(){},localStorage};
global.document={getElementById:mk,createElement:mk,addEventListener(){},documentElement:{}};
global.performance={now:()=>0};global.requestAnimationFrame=()=>{};
new Function('window','document','localStorage',js)(window,document,localStorage);
const g=window.__game,G=g.G,W=1024,H=704,U=Math.min(W,H)/700,S=g.save;
const out={team:S.team.slice(),mates:[g.players[1].nm[1]+'/'+g.players[1].sp,g.players[2].nm[1]+'/'+g.players[2].sp]};
// coin shop: buy zigzag (index 1), smash refused after spending, upgrade shot
G.state='shop';G.shopTab=1;
const top=70*U,gp=10*U,rh=(H-top-8*U)/3,w4=(W-28*U-gp*4)/5,w3=(W-28*U-gp*2)/3,th0=rh-30*U;
const spT=i=>[14*U+i*(w4+gp)+w4/2,top+24*U+th0/2],upT=i=>[14*U+i*(w4+gp)+w4/2,top+rh+24*U+th0/2],skT=i=>[14*U+i*(w3+gp)+w3/2,top+rh*2+24*U+th0/2];
g.tap(...spT(1));out.zigzag=S.spEq==='zigzag'&&S.coins===250;
g.tap(...upT(2));out.shotUp=S.up.shot===1&&S.coins===170;
g.tap(...spT(3));out.smashRefused=!S.spOwn.smash&&S.coins===170;
g.tap(...spT(0));out.backToDefault=S.spEq==='def';
g.tap(...skT(0));out.lobBought=S.sk.lob===1&&S.coins===50;
g.tap(...skT(2));out.sturdyRefused=!S.sk.sturdy&&S.coins===50;
g.tap(...spT(4));out.meteorRefused=!S.spOwn.meteor&&S.coins===50;
// five training levels, 80/160/260/380/520, and the two new trainings
S.coins=5000;S.up.spd=0;for(let i=0;i<7;i++)g.tap(...upT(0));out.fiveLevels=S.up.spd===5&&S.coins===5000-1400;
out.speedAtMax=Math.abs(g.players[3].speed-168*1.16)<0.01;
g.tap(...upT(3));g.tap(...upT(4));out.newTrainings=S.up.tkl===1&&S.up.pow===1&&S.coins===3600-160;
g.tap(...skT(1));g.tap(...skT(2));out.newSkills=S.sk.qdodge===1&&S.sk.sturdy===1&&S.coins===3440-450;
S.up.spd=0;S.up.tkl=0;S.up.pow=0;S.sk.qdodge=0;S.sk.sturdy=0;g.tap(...upT(1));S.up.stam=0;
// team screen: select slot 1 (mid) then tap 'big' (tile 0); then locked tile (index 4 = c2) ignored
G.state='team';
const n=4,sg=12*U,sw=Math.min(176*U,(W-28*U-sg*3)/4),sh=Math.min(150*U,H*0.2),x0=W/2-(n*sw+sg*3)/2;
g.tap(x0+2*(sw+sg)+sw/2,74*U+sh/2);
const ttop=74*U+sh+34*U,tg=8*U,tw=(W-28*U-tg*4)/5,th=Math.min(140*U,(H-ttop-8*U-tg*3)/4);
g.tap(14*U+tw/2,ttop+th/2);out.bigInMid=S.team[1]==='big'&&g.players[2].nm[1]==='Big';
g.tap(14*U+1*(tw+tg)+tw/2,ttop+(th+tg)+th/2);out.lockedIgnored=S.team.indexOf('c2')<0;
// each special shot from the star, and a controlled mate's rocket
const step=k=>{for(let i=0;i<k;i++)g.update(1/60);};
const shoot=(kind)=>{
  G.state='title';S.spEq=kind;g.start();G.introT=2;g.start();step(90);
  const h=g.hero;g.ball.owner=h;h.hold=1;h.x=720;h.y=300;h.fx=1;h.fy=0;G.sp=1;
  g.pressShoot();step(8);g.releaseShoot();
  const b=g.ball,r={sup:!!b.sup,zig:!!b.zig,decoys:b.decoys?b.decoys.length:0,smash:!!b.smash,curve:!!b.curve,fire:!!b.fire};
  step(150);r.score=G.score[0];return r;
};
out.def=shoot('def');out.zz=shoot('zigzag');out.split=shoot('split');out.smash=shoot('smash');out.meteor=shoot('meteor');
// controlled rocket mate (c3 = Tee Yai in def slot)
G.state='title';g.start();G.introT=2;g.start();step(90);
const m=g.players[1];g.ball.owner=null;g.ball.x=m.x;g.ball.y=m.y;if(g.hero!==m)g.switchCtl();out.switchedToMate=g.hero===m;
g.ball.owner=m;m.hold=1;m.x=700;m.y=300;m.fx=1;m.fy=0;G.sp=1;g.pressShoot();step(8);g.releaseShoot();
out.mateRocket={who:m.nm[1],fire:!!g.ball.fire,sup:!!g.ball.sup};
console.log(JSON.stringify(out,null,1));
