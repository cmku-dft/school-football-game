// 6-a-side mode, the chip (lob) skill, the Meteor special and the Smash knock-back.
const fs=require('fs');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const js=html.match(/<script>([\s\S]*)<\/script>/)[1];
const P=new Proxy(function(){}, {get:(t,k)=>k==='width'?30:(k==='height'?30:P),apply:()=>P,set:()=>true});
const mk=()=>({width:30,height:30,getContext:()=>P,addEventListener(){},setAttribute(){},getBoundingClientRect:()=>({width:1024,height:704})});
const store={kickers_lang:'en',kickers_save:JSON.stringify({stars:[7,7],coins:0,front:5,team:['c0','keng'],sk:{lob:1},spOwn:{smash:1,meteor:1}})};
global.localStorage={getItem:k=>store[k],setItem:(k,v)=>{store[k]=v;}};
global.window={innerWidth:1024,innerHeight:704,devicePixelRatio:1,addEventListener(){},localStorage};
global.document={getElementById:mk,createElement:mk,addEventListener(){},documentElement:{}};
global.performance={now:()=>0};global.requestAnimationFrame=()=>{};
new Function('window','document','localStorage',js)(window,document,localStorage);
const g=window.__game,G=g.G,W=1024,H=704,U=Math.min(W,H)/700,S=g.save,out={};
const step=k=>{for(let i=0;i<k;i++)g.update(1/60);};
const begin=()=>{G.state='title';g.start();G.introT=2;g.start();step(90);};
// title toggle: the button left of Kick off switches 4 <-> 6
const sx=W/2-150*U,sy=H*0.27+196*U+16*U+92*U+18*U,bw=Math.min(160*U,sx-26*U);
out.four={n:g.players.length,FW:g.FW};
g.tap(sx-16*U-bw/2,sy+8*U+23*U);
out.six={n:g.players.length,FW:g.FW,saved:store.kickers_n};
out.sixOk=g.NP===6&&g.players.length===12&&g.FW===1160&&store.kickers_n==='6';
out.team=S.team.slice();
out.names=g.players.map(p=>(p.nm?p.nm[1]:'-')+':'+p.role);
out.heroIsFwd=g.hero===g.players[3]&&g.players[9].cap===true;
out.inside=g.players.every(p=>p.hx>0&&p.hx<g.FW&&p.hy>0&&p.hy<g.MIDY*2);
// a full 6-a-side match with a simple bot must run without NaN and finish
begin();let ok=true;
for(let i=0;i<60*200&&G.state!=='end';i++){
  const h=g.hero,b=g.ball;
  if(b.owner===h){const dx=g.FW-h.x,dy=g.MIDY-h.y,d=Math.hypot(dx,dy);g.joy.id=1;g.joy.x=dx/d;g.joy.y=dy/d;if(d<300&&!h.charging)g.pressShoot();if(h.charging&&h.charge>=1)g.releaseShoot();}
  else{const dx=b.x-h.x,dy=b.y-h.y,d=Math.hypot(dx,dy)||1;g.joy.id=1;g.joy.x=dx/d;g.joy.y=dy/d;if(d<40&&i%20===0)g.pressShoot();}
  g.update(1/60);if(!isFinite(b.x+b.y+h.x+h.y)) ok=false;
}
out.matchSix={finished:G.state==='end',finite:ok,score:G.score.slice()};
g.joy.id=null;g.joy.x=g.joy.y=0;
// chip: a defender standing right in the shooting lane must not stop it
const lane=(fire)=>{
  begin();const h=g.hero,d=g.players[g.NP+1];G.len=300;G.time=300;
  g.ball.owner=h;h.hold=1;h.x=g.FW-330;h.y=g.MIDY;h.fx=1;h.fy=0;
  for(const p of g.players) if(p.team===1&&p.role!=='gk'){p.x=200;p.y=60;}
  d.x=h.x+70;d.y=g.MIDY;
  fire(h);let maxZ=0,blocked=false,maxX=0;
  for(let i=0;i<150&&G.state==='play';i++){d.x=h.x+70;d.y=g.MIDY;d.vx=d.vy=0;g.update(1/60);maxZ=Math.max(maxZ,g.ball.z);maxX=Math.max(maxX,g.ball.x);if(g.ball.owner&&g.ball.owner.team===1&&g.ball.owner.role!=='gk')blocked=true;}
  return {maxZ:Math.round(maxZ),blocked,reachedGoalArea:maxX>g.FW-140||G.state==='goal',goal:G.score[0]};
};
out.lob=lane(h=>{g.pressLob();out.lobFlag=!!g.ball.lob&&g.ball.owner===null;});
out.lobOk=out.lobFlag&&out.lob.maxZ>30&&!out.lob.blocked&&out.lob.reachedGoalArea;
S.sk.lob=0;out.lobLocked=lane(h=>{g.pressLob();}).maxZ===0;S.sk.lob=1;
// meteor: flies above keeper reach, then comes down
S.spEq='meteor';
out.meteor=lane(h=>{G.sp=1;g.pressShoot();step(8);g.releaseShoot();out.meteorFlag=!!g.ball.meteor&&!!g.ball.sup;});
out.meteorOk=out.meteorFlag&&out.meteor.maxZ>46&&!out.meteor.blocked;
// smash: the defender in the lane is thrown aside
S.spEq='smash';
{begin();const h=g.hero,d=g.players[g.NP+1];g.ball.owner=h;h.hold=1;h.x=g.FW-330;h.y=g.MIDY;h.fx=1;h.fy=0;
 for(const p of g.players) if(p.team===1&&p.role!=='gk'){p.x=200;p.y=60;}
 d.x=h.x+90;d.y=g.MIDY+6;d.vx=d.vy=0;const y0=d.y;G.sp=1;g.pressShoot();step(8);d.x=h.x+90;d.y=g.MIDY+6;g.releaseShoot();
 let stun=0;for(let i=0;i<40;i++){g.update(1/60);stun=Math.max(stun,d.stun);}
 out.smash={stun:+stun.toFixed(2),moved:Math.round(Math.hypot(d.x-(h.x+90),d.y-y0))};out.smashOk=stun>0.8&&out.smash.moved>30;}
// back to 4-a-side
g.setSize(4);out.backToFour=g.players.length===8&&g.FW===1000;
console.log(JSON.stringify(out,null,1));
