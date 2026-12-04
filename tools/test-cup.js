// Inter-school cup: lock, league table, simulated results, final with golden goal, prizes, trophies, unlocks, new captain moves.
const fs=require('fs');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const js=html.match(/<script>([\s\S]*)<\/script>/)[1];
const P=new Proxy(function(){}, {get:(t,k)=>k==='width'?30:(k==='height'?30:P),apply:()=>P,set:()=>true});
const mk=()=>({width:30,height:30,getContext:()=>P,addEventListener(){},setAttribute(){},getBoundingClientRect:()=>({width:1024,height:704})});
const store={kickers_lang:'en',kickers_save:JSON.stringify({stars:[7,7],coins:0,front:12,champ:0})};
global.localStorage={getItem:k=>store[k],setItem:(k,v)=>{store[k]=v;}};
global.window={innerWidth:1024,innerHeight:704,devicePixelRatio:1,addEventListener(){},localStorage};
global.document={getElementById:mk,createElement:mk,addEventListener(){},documentElement:{}};
global.performance={now:()=>0};global.requestAnimationFrame=()=>{};
new Function('window','document','localStorage',js)(window,document,localStorage);
const g=window.__game,G=g.G,W=1024,H=704,U=Math.min(W,H)/700,S=g.save,out={};
const step=k=>{for(let i=0;i<k;i++)g.update(1/60);};
// tile positions, same formulas as the game
const cols=7,sg=8*U,sw=(W-28*U-sg*6)/7,sh=Math.min(158*U,(H-240*U)/2),stop=92*U;
const cupTile=[14*U+6*(sw+sg)+sw/2,stop+sh+12*U+sh/2],cupBtn=[W*0.6+(W-W*0.6-14*U)/2,H-74*U+29*U];
// 1. locked until school champions
G.state='stages';g.tap(...cupTile);out.lockedBeforeChamp=G.state==='stages';
S.champ=1;g.tap(...cupTile);out.opensAfterChamp=G.state==='cup';
// 2. start a cup
g.tap(...cupBtn);out.started=S.cup.st===1&&S.cup.md===0&&S.cup.tbl.length===6&&S.cup.tbl.every(r=>r.join()==='0,0,0,0,0');
// play one cup match with a forced score; returns what happened at full time
const play=(us,them)=>{
  g.tap(...cupBtn);const intro=G.state==='intro'&&G.cupM;G.introT=2;g.start();step(100);
  G.score[0]=us;G.score[1]=them;G.time=0.02;step(5);
  const r={intro,ended:G.state==='end',golden:G.golden,win:G.win};
  if(G.state==='end'){G.endT=2;g.start();}
  return r;
};
// 3. league: win, draw, loss, win, win
const res=[[2,0],[1,1],[0,3],[4,1],[1,0]],seen=[];let coins0=S.coins;
for(let r=0;r<5;r++){
  const opp=S.cup.md,x=play(...res[r]);seen.push(opp);
  if(r===1){out.drawEndsWithoutGoldenGoal=x.ended&&!x.golden;}
  if(r===0){out.cupIntro=x.intro;out.backToTable=G.state==='cup'&&G.cupM===false;}
}
out.facedEachSchoolOnce=seen.join()==='0,1,2,3,4';
const T=S.cup.tbl,pts=i=>T[i][0]*3+T[i][1];
out.everyonePlayed5=T.every(r=>r[0]+r[1]+r[2]===5);
out.goalsBalance=T.reduce((a,r)=>a+r[3],0)===T.reduce((a,r)=>a+r[4],0);
out.resultsBalance=T.reduce((a,r)=>a+r[0],0)===T.reduce((a,r)=>a+r[2],0);
out.ourRow=T[5].join()==='3,1,1,8,5'&&pts(5)===10;
const rank=g.cup.rank();out.rankSorted=rank.every((t,i)=>i===0||pts(rank[i-1])>=pts(t));
out.table=rank.map(t=>(t===5?'US':g.cup.schools[t].en)+' '+pts(t));
const pos=rank.indexOf(5)+1;out.ourPos=pos;
// 4. force the table so that we are second, then check the final
if(S.cup.st!==2){S.cup.st=2;S.cup.fin=rank[0]===5?rank[1]:rank[0];S.cup.best=Math.max(S.cup.best,2);S.cup.rank=2;}
out.finalist=S.cup.st===2&&S.cup.fin>=0&&S.cup.fin<5&&S.cup.best>=2;
// final: level at full time goes to golden goal, then we score
g.tap(...cupBtn);G.introT=2;g.start();step(100);out.finalFlag=G.cupM&&G.cupFin;
G.score[0]=1;G.score[1]=1;G.time=0.02;step(5);out.finalDrawGoesGolden=G.state==='play'&&G.golden;
coins0=S.coins;G.score[0]=2;G.time=0;G.golden=false;step(5);
out.champion=G.state==='end'&&G.win&&S.cup.st===3&&S.cup.rank===1&&S.cup.titles===1&&S.cup.best===3&&S.cup.prize===500;
out.prizePaid=S.coins-coins0>=500;
out.trophies=!!S.tr.cupF&&!!S.tr.cupW;
G.endT=2;g.start();out.afterFinalShowsTable=G.state==='cup';
// 5. a new cup resets the table but keeps the title; losing everything gives a small prize and eases the next cup
g.tap(...cupBtn);out.newCup=S.cup.st===1&&S.cup.md===0&&S.cup.titles===1&&S.cup.best===3;
for(let r=0;r<5;r++) play(0,5);
out.lastPlace={st:S.cup.st,rank:S.cup.rank,prize:S.cup.prize,fail:S.cup.fail};
out.lastPlaceOk=S.cup.st===3&&S.cup.rank===6&&S.cup.prize===30&&S.cup.fail===1;
// 6. a season match afterwards is a normal one
G.state='title';g.start();out.seasonMatchNormal=G.state==='intro'&&G.cupM===false;G.introT=2;g.start();step(30);
// 7. every new captain move fires in bot matches without breaking anything
out.moves={};let finite=true;
for(let s=0;s<5;s++){
  let fired=0;const sp=g.cup.schools[s].cap.sp;
  for(let m=0;m<3&&!fired;m++){
    G.len=90;g.cup.play(s,false);G.introT=2;g.start();const cap=g.players[g.NP+3];let prev=cap.spCd;
    for(let i=0;i<60*130&&G.state!=='end';i++){
      const h=g.hero,b=g.ball;
      if(b.owner===h){g.joy.id=1;g.joy.x=1;g.joy.y=0;if(g.FW-h.x<280&&!h.charging)g.pressShoot();if(h.charging&&h.charge>=0.5)g.releaseShoot();}
      else{const dx=b.x-h.x,dy=b.y-h.y,d=Math.hypot(dx,dy)||1;g.joy.id=1;g.joy.x=dx/d;g.joy.y=dy/d;}
      g.update(1/60);if(cap.spCd>prev+2)fired++;prev=cap.spCd;
      if(!isFinite(b.x+b.y+b.z+h.x+h.y+cap.x+cap.y))finite=false;
    }
  }
  out.moves[sp]=fired>0;
}
out.allMovesFire=Object.values(out.moves).every(Boolean);out.finite=finite;
console.log(JSON.stringify(out,null,1));
