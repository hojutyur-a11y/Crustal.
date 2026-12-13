// InputMon.js — Input Performance Monitor (V17 B02). Measures WHERE input time goes, per drag, instead of guessing.
// Disabled = one boolean check per call site (no timing, no allocation). Enable with ?perf=1 or CQInput.enable() in the console.
// Counters: pointermove events received, rAF frames that computed a placement, duplicate frames skipped (same finger position),
// preview (DOM highlight) updates, ghost transform writes / skipped writes; timings: event->frame-end latency, placement compute, preview update, frame gap.
export const InputMon=(()=>{
 const mk=()=>({drags:0,moves:0,frames:0,dup:0,previews:0,writes:0,wskip:0,lat:[],calc:[],prev:[],gap:[],lastF:0});
 let on=false,S=mk();const CAP=800,push=(a,v)=>{if(a.length<CAP)a.push(v)};
 const q=(a,p)=>{if(!a.length)return null;const b=a.slice().sort((x,y)=>x-y);return +b[Math.min(b.length-1,Math.floor(b.length*p))].toFixed(3)};
 const sm=a=>a.length?+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(4):null;
 return{
  get on(){return on},enable(v=true){on=!!v;S=mk()},reset(){S=mk()},
  drag(){S.drags++;S.lastF=0},move(){S.moves++},dupe(){S.dup++},write(){S.writes++},skipWrite(){S.wskip++},
  frame(now,lat){S.frames++;if(S.lastF&&now-S.lastF<100)push(S.gap,now-S.lastF); // only gaps inside continuous movement (idle pauses between moves are not frame cost)
  S.lastF=now;push(S.lat,lat)},
  calc(ms){push(S.calc,ms)},prev(ms){S.previews++;push(S.prev,ms)},
  stats(){return{drags:S.drags,pointermoves:S.moves,framesComputed:S.frames,duplicateFramesSkipped:S.dup,previewUpdates:S.previews,transformWrites:S.writes,transformWritesSkipped:S.wskip,
   latencyMs:{p50:q(S.lat,.5),p95:q(S.lat,.95),max:q(S.lat,1)},calcMs:{avg:sm(S.calc),p95:q(S.calc,.95)},previewMs:{avg:sm(S.prev),p95:q(S.prev,.95)},frameGapMs:{p50:q(S.gap,.5),p95:q(S.gap,.95)}}}
 }})();
