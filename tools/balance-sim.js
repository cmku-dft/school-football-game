// Headless balance simulation: a bot plays every stage several times.
const fs=require('fs');
const html=fs.readFileSync(require('path').resolve(process.argv[2]||require('path').join(__dirname,'..','index.html')),'utf8');
const N=+(process.argv[3]||6), skill=+(process.argv[4]||1);const sw=process.argv[5]!=='0';
const js=html.match(/<script>([\s\S]*)<\/script>/)[1];
const P=new Proxy(function(){}, {get:(t,k)=>k==='width'?30:(k==='height'?30:P),apply:()=>P,set:()=>true});
const mk=()=>({width:30,height:30,getContext:()=>P,addEventListener(){},setAttribute(){},getBoundingClientRect:()=>({width:1024,height:704})});
const store={kickers_lang:'en',kickers_save:process.argv[7]||''};
global.localStorage={getItem:k=>store[k],setItem:(k,v)=>{store[k]=v;}};
global.window={innerWidth:1024,innerHeight:704,devicePixelRatio:1,addEventListener(){},localStorage};
global.document={getElementById:mk,createElement:mk,addEventListener(){},documentElement:{}};
global.performance={now:()=>0};global.requestAnimationFrame=()=>{};
new Function('window','document','localStorage',js)(window,document,localStorage);
const g=window.__game,G=g.G;g.opt.sw=false;if(process.argv[6]==='6') g.setSize(6);
const rows=[],CUP=process.argv[8]==='cup';
// with 'cup' as the 7th argument: rows 1-5 are the league matches against the five schools, row 6 is a final against the strongest
for(let st=0;st<(CUP?6:13);st++){
  let gf=0,ga=0,w=0,d=0;
  for(let m=0;m<N;m++){
    if(CUP){G.len=90;g.cup.play(Math.min(st,4),st===5);G.introT=2;g.start();}
    else{g.setStage(st,0);G.state='title';G.len=90;g.start();G.introT=2;g.start();}
    let react=0,tx=0,ty=0;
    for(let i=0;i<60*400&&G.state!=='end';i++){
      const h=g.hero,b=g.ball;
      // skill<1: bot reacts late and aims sloppily, like a child
      if(i%Math.max(1,Math.round(45*(1-skill)))===0){tx=b.x+(skill<1?(Math.random()-0.5)*50:0);ty=b.y+(skill<1?(Math.random()-0.5)*50:0);}
      if(b.owner===h){
        const dx=g.FW-h.x,dy=g.MIDY-h.y,dd=Math.hypot(dx,dy);g.joy.id=1;g.joy.x=dx/dd;g.joy.y=dy/dd;
        g.setRun(false);
        if(dd<300&&!h.charging)g.pressShoot();
        if(h.charging&&h.charge>=(skill>=1?1:0.45))g.releaseShoot();
      }else{
        const dx=tx-h.x,dy=ty-h.y,dd=Math.hypot(dx,dy)||1;g.joy.id=1;g.joy.x=dx/dd;g.joy.y=dy/dd;
        g.setRun(dd>60&&h.stam>0.35&&(skill>=1||i%120<60));
        if(dd<40&&i%(skill>=1?20:70)===0)g.pressShoot();
        if(skill<1&&i%200===0)g.pressPass();
      }
      g.update(1/60);
      if(!isFinite(b.x+b.y+h.x+h.y)) throw new Error('NaN stage '+st);
    }
    gf+=G.score[0];ga+=G.score[1];if(G.score[0]>G.score[1])w++;else if(G.score[0]===G.score[1])d++;
  }
  rows.push(`${String(st+1).padStart(2)} ${G.opp.style.padEnd(5)} for ${(gf/N).toFixed(1)} against ${(ga/N).toFixed(1)} wins ${w}/${N}`+(CUP?` draws ${d}`:''));
}
console.log(rows.join('\n'));
