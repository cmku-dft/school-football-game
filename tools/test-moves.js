const fs=require('fs');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const js=html.match(/<script>([\s\S]*)<\/script>/)[1];
const P=new Proxy(function(){}, {get:(t,k)=>k==='width'?30:(k==='height'?30:P),apply:()=>P,set:()=>true});
const mk=()=>({width:30,height:30,getContext:()=>P,addEventListener(){},setAttribute(){},getBoundingClientRect:()=>({width:1024,height:704})});
const store={};
global.localStorage={getItem:k=>store[k],setItem:(k,v)=>{store[k]=v;}};
global.window={innerWidth:1024,innerHeight:704,devicePixelRatio:1,addEventListener(){},localStorage};
global.document={getElementById:mk,createElement:mk,addEventListener(){},documentElement:{}};
global.performance={now:()=>0};global.requestAnimationFrame=()=>{};
const run=(char)=>{
  store.kickers_char=char;
  new Function('window','document','localStorage',js)(window,document,localStorage);
  const g=window.__game,G=g.G,ps=()=>g.players;
  const step=n=>{for(let i=0;i<n;i++)g.update(1/60);};
  const out={char};
  g.start();G.introT=2;g.start();step(90); // past kickoff freeze
  // 1 dodge: hero has ball, opponent on top of him
  let h=g.hero,o=ps()[6];
  g.ball.owner=h;h.hold=1;o.x=h.x+10;o.y=h.y;o.stun=0;
  g.pressDodge();step(3);
  out.dodgeFells=o.stun>0.5; out.keptBall=g.ball.owner===h; out.spAfterDodge=+G.sp.toFixed(2);
  // 2 special shot
  G.sp=1;g.ball.owner=h;h.hold=1;h.x=700;h.y=300;h.fx=1;h.fy=0;h.dodge=0;
  g.pressShoot();step(10);g.releaseShoot();
  out.special=!!g.ball.sup; out.curve=!!g.ball.curve; out.fire=!!g.ball.fire; out.spReset=G.sp===0;
  step(120);out.scoreAfterSpecial=G.score.join('-');
  // 3 switch on defence
  while(G.state!=='play')step(1); step(90);
  g.ball.owner=ps()[5];ps()[5].hold=0;const before=g.hero;
  g.pressPass();out.switched=g.hero!==before&&g.hero.team===0&&g.hero.role!=='gk';
  // 4 sprint drains stamina, then exhausts
  g.joy.id=1;g.joy.x=1;g.joy.y=0;g.setRun(true);const s0=g.hero.stam;step(60);out.stamDrop=+(s0-g.hero.stam).toFixed(2);
  step(200);out.exhausted=g.hero.exh||g.hero.stam<0.35;g.setRun(false);
  // 5 pass with switch on moves control to receiver and fills the meter
  G.sp=0;const a=g.hero;g.ball.owner=a;a.hold=1;g.pressPass();out.ctlFollowsPass=g.hero!==a;
  return out;
};
console.log(run('wen'));console.log(run('mei'));
