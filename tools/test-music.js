// Background music: track data is well formed, the scheduler runs against a stub AudioContext,
// each track loops, and the automatic choice follows the match.
const fs=require('fs');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const js=html.match(/<script>([\s\S]*)<\/script>/)[1];
const P=new Proxy(function(){}, {get:(t,k)=>k==='width'?30:(k==='height'?30:P),apply:()=>P,set:()=>true});
const mk=()=>({width:30,height:30,getContext:()=>P,addEventListener(){},setAttribute(){},getBoundingClientRect:()=>({width:1024,height:704})});
const store={kickers_lang:'en',kickers_save:JSON.stringify({front:12,champ:1})};
global.localStorage={getItem:k=>store[k],setItem:(k,v)=>{store[k]=v;}};
global.window={innerWidth:1024,innerHeight:704,devicePixelRatio:1,addEventListener(){},localStorage};
global.document={getElementById:mk,createElement:mk,addEventListener(){},documentElement:{}};
global.performance={now:()=>0};global.requestAnimationFrame=()=>{};global.setTimeout=()=>{};
new Function('window','document','localStorage',js)(window,document,localStorage);
const g=window.__game,G=g.G,M=g.music,out={};
// data shape
out.shape=M.tracks.every(T=>T.mel.every(m=>m.length===8&&/^[0-9a-c.\-]+$/.test(m))&&[T.b,T.a,T.k,T.s,T.h].every(p=>p.length===16)&&T.mel.length%T.prog.length===0);
// melody notes on strong beats should belong to the bar's chord most of the time
out.chordFit=M.tracks.map(T=>{let hit=0,n=0;T.mel.forEach((m,bar)=>{const ch=T.prog[bar%T.prog.length];[0,4].forEach(j=>{const c=m[j];if(c==='.'||c==='-')return;n++;if([0,2,4].includes(((parseInt(c,36)-ch)%7+7)%7))hit++;});});return hit+'/'+n;});
// stub AudioContext
const freqs=[];let bad=0;
const param=()=>({value:0,setValueAtTime(v,t){if(!isFinite(v)||!isFinite(t)||v<0)bad++;if(this.isF)freqs.push(v);},linearRampToValueAtTime(v,t){if(!isFinite(v+t))bad++;},exponentialRampToValueAtTime(v,t){if(!(v>0)||!isFinite(t))bad++;},setTargetAtTime(){}});
const node=()=>({connect(){},disconnect(){},start(t){if(!isFinite(t))bad++;},stop(){},gain:param(),frequency:Object.assign(param(),{isF:true}),Q:param(),type:'',buffer:null});
const AC={state:'running',currentTime:0,sampleRate:8000,destination:{},createOscillator:node,createGain:node,createBiquadFilter:node,createBufferSource:node,createBuffer:(c,n)=>({getChannelData:()=>new Float32Array(n)})};
M.setAC(AC);
const run=secs=>{const n0=M.state.n;for(let i=0;i<secs*60;i++){AC.currentTime+=1/60;M.tick();}return M.state.n-n0;};
// automatic choice
G.state='title';run(1);out.titleTrack=M.state.cur;
const pick=st=>{g.setStage(st,0);G.state='play';run(0.1);return M.state.cur;};
out.auto=[pick(0),pick(7),pick(10),pick(12)];
out.autoOk=out.titleTrack===0&&out.auto.join()==='1,2,3,4';
G.paused=true;run(0.1);out.pausedSilent=M.state.cur===-1&&run(1)===0;G.paused=false;G.state='title';
// every track plays a full loop and wraps
out.tracks=[];
for(let k=0;k<M.tracks.length;k++){
  M.state.sel=String(k);run(0.05);const T=M.tracks[k],loop=T.mel.length*4*60/T.bpm;freqs.length=0;
  const notes=run(loop+1);out.tracks.push({k,bpm:T.bpm,loopSec:+loop.toFixed(1),notes,lo:Math.round(Math.min(...freqs)),hi:Math.round(Math.max(...freqs))});
}
out.rangeOk=out.tracks.every(t=>t.notes>100&&t.lo>=40&&t.hi<=2200);
// golden goal speeds the music up
M.state.sel='1';G.state='play';G.golden=false;run(0.2);const a=run(8);G.golden=true;const b=run(8);G.golden=false;out.goldenFaster=b>a;
// button cycles auto -> 1..5 -> off -> auto and is saved
M.state.sel='auto';const seq=[];for(let i=0;i<7;i++){M.cycle();seq.push(M.state.sel);}
out.cycleOk=seq.join()==='0,1,2,3,4,off,auto'&&store.kickers_mus==='auto';
M.state.sel='off';run(0.1);out.offSilent=run(2)===0;
out.noBadValues=bad===0;
console.log(JSON.stringify(out,null,1));
