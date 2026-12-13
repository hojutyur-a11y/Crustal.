// Quality.js — effect quality tiers + a live frame-time governor. Pure effects setting: never touches game logic or input.
// auto = pick from device hints, then step DOWN (never up) if effect frames are consistently slow.
export const Quality=(()=>{
 const T={high:{cap:140,mult:1,glow:1,cam:1,flash:1,gl:2,lite:0},med:{cap:70,mult:.55,glow:1,cam:1,flash:1,gl:1.25,lite:1},low:{cap:24,mult:.2,glow:0,cam:0,flash:0,gl:0,lite:0},off:{cap:0,mult:0,glow:0,cam:0,flash:0,gl:0,lite:0}};
 const ORDER=['auto','high','med','low','off'];
 let mode='auto',level='high',acc=0,n=0,slow=0,onChange=()=>{};
 const detect=()=>{const m=navigator.deviceMemory||4,c=navigator.hardwareConcurrency||4;return m<=2||c<=2?'low':(m<=4||c<=4)?'med':'high'};
 const apply=l=>{level=l;if(typeof document!=='undefined')['high','med','low','off'].forEach(k=>document.body.classList.toggle('q-'+k,k===l));onChange(level)};
 return{
  get mode(){return mode},get level(){return level},get cfg(){return T[level]},
  init(m,cb){onChange=cb||onChange;mode=ORDER.includes(m)?m:'auto';acc=n=slow=0;apply(mode==='auto'?detect():mode)},
  set(m){mode=ORDER.includes(m)?m:'auto';acc=n=slow=0;apply(mode==='auto'?detect():mode)},
  cycle(){this.set(ORDER[(ORDER.indexOf(mode)+1)%ORDER.length]);return mode},
  // called by the effect loop with real frame times (ms) while effects run
  report(ms){if(mode!=='auto'||level==='low'||level==='off'||ms>250)return;acc+=ms;n++;if(n>=45){const avg=acc/n;acc=n=0;if(avg>27){if(++slow>=2){slow=0;apply(level==='high'?'med':'low')}}else slow=0}},
  levels:T,order:ORDER
 }})();
