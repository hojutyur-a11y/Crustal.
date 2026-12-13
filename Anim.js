// Anim.js — V17 central animation ORCHESTRATOR. ONE rAF loop and ONE clock for everything time-based on the DOM/Canvas side:
//   tween(dur,fn,o)       keyed value tween (score counter)            after(ms,fn,o)   pausable timer (replaces ad-hoc setTimeout for cosmetic cleanup)
//   timeline(key,[[at,fn]],o) / seq(key,[[delay,fn]],o)  sequences     drive(key,fn)    per-frame driver (Fx particle loop) fn(dtSeconds,rawMs) -> keep going?
// Features: cancel by key (a new item with the same key replaces the old one = no two effects fight), groups (cancelGroup = drop silently, flush = run cleanup now),
// priorities (pri 0 cosmetic < 1 important; above MAX items the oldest lowest-priority one is FINISHED early, never leaked), pause/resume of the whole clock,
// time scaling, completion callbacks, finish-everything when the tab hides. The loop exists only while something is active and not paused.
// Rules kept from V16: nothing here reads/writes game state; Reduce Motion makes tweens finish instantly (timers still wait: they are cleanup, not motion).
export const Anim=(()=>{
 const act=new Map(),MAX=64;let raf=0,reduced=()=>false,uid=0,last=0,paused=false,scale=1,drivers=0;
 const ease={out:k=>1-(1-k)*(1-k),cubic:k=>1-Math.pow(1-k,3),lin:k=>k};
 const fin=(id,a)=>{act.delete(id);if(a.drv){drivers--;return}if(a.fn)a.fn(1,a.dur);if(a.done)a.done()};
 const loop=ts=>{raf=0;const raw=last?ts-last:0;last=ts;
  for(const[id,a]of act){
   if(a.drv){const r=a.fn(Math.min(50,raw)*scale/1000,raw);if(r===false){act.delete(id);drivers--}continue}
   a.el+=raw*scale;const k=a.dur>0?Math.min(1,a.el/a.dur):1;if(a.fn)a.fn(a.ease(k),a.el);if(k>=1){act.delete(id);if(a.done)a.done()}}
  if(act.size&&!paused)raf=requestAnimationFrame(loop);else last=0};
 const kick=()=>{if(!raf&&!paused&&act.size){last=0;raf=requestAnimationFrame(loop)}};
 const add=(key,a)=>{key=key||('#'+(++uid));const old=act.get(key);if(old){act.delete(key);if(old.drv)drivers--}
  if(act.size>=MAX){let vId=null,v=null;for(const[id,x]of act){if(x.drv)continue;if(!v||x.pri<v.pri){vId=id;v=x;if(!x.pri)break}}if(v)fin(vId,v)}
  a.el=0;a.pri=a.pri|0;act.set(key,a);if(a.drv)drivers++;kick();return key};
 const each=(g,f)=>{if(g==null)return;for(const[id,a]of act)if(a.grp===g)f(id,a)}; // a missing group name never matches (flush(undefined) must not touch ungrouped items / drivers)
 const finishAll=()=>{for(const[id,a]of act){if(a.drv)continue;fin(id,a)}};
 if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{if(document.hidden)finishAll()});
 return{
  init(r){reduced=r},
  tween(dur,fn,o={}){if(reduced()||dur<=0){const key=o.key||('#'+(++uid));act.delete(key);fn(1);if(o.done)o.done();return key}
   return add(o.key,{dur,fn,ease:o.ease||ease.out,done:o.done,grp:o.grp,pri:o.pri})},
  // cleanup timer on the shared clock: pauses with the game, scales with timeScale, cancelled/replaced by key, completed (not dropped) on flush / tab hide
  after(ms,fn,o={}){return add(o.key,{dur:ms,fn:null,ease:ease.lin,done:fn,grp:o.grp,pri:o.pri})},
  // steps: [[atMs, fn], ...] fired in order on ONE clock; every step fires exactly once even if the timeline is flushed early
  timeline(key,steps,o={}){const S=steps.slice().sort((a,b)=>a[0]-b[0]),dur=S.length?S[S.length-1][0]:0;let i=0;
   return add(key,{dur,ease:ease.lin,grp:o.grp,pri:o.pri,done:o.done,fn:(k,el)=>{while(i<S.length&&S[i][0]<=el)S[i++][1]()}})},
  seq(key,steps,o={}){let t=0;return this.timeline(key,steps.map(([d,f])=>[t+=d,f]),o)},
  drive(key,fn,o={}){return add(key,{drv:1,fn,grp:o.grp})},
  has:key=>act.has(key),
  cancel(key){const a=act.get(key);if(a){act.delete(key);if(a.drv)drivers--}},
  cancelGroup(g){each(g,(id,a)=>{act.delete(id);if(a.drv)drivers--})},
  flush(g){each(g,(id,a)=>fin(id,a))},
  setPaused(p){p=!!p;if(p===paused)return;paused=p;if(p){if(raf){cancelAnimationFrame(raf);raf=0}last=0}else kick()},
  setTimeScale(s){scale=Math.max(0,+s||0)},
  // animated integer counter: textContent always ends exactly on `to`
  countTo(el,from,to,dur,fmt=v=>v){return this.tween(dur,k=>{el.textContent=fmt(k>=1?to:Math.round(from+(to-from)*k))},{key:'cnt:'+(el.id||'x'),ease:ease.cubic,pri:1})},
  finishAll,ease,stats:()=>({active:act.size-drivers,drivers,loop:!!raf,paused,scale})
 }})();
