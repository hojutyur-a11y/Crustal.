// Session model: status NO_SESSION | ACTIVE | PAUSED | INTERRUPTED | COMPLETED | INVALID. Lifetime stats live in a separate key ('stats').
export const SCHEMA=2,RESUMABLE=['ACTIVE','PAUSED','INTERRUPTED'];
const okPiece=p=>p===null||!!(p&&Array.isArray(p.cells)&&p.cells.length>0&&p.cells.every(c=>Array.isArray(c)&&Number.isInteger(c[0])&&Number.isInteger(c[1])&&c[0]>=0&&c[1]>=0&&c[0]<5&&c[1]<5)&&p.w>=1&&p.h>=1&&Number.isInteger(p.color)&&p.color>=1&&p.color<=6);
export function sessValidate(s){try{const t=s&&s.state;
 return !!(s&&s.v===SCHEMA&&typeof s.id==='string'&&RESUMABLE.includes(s.status)&&t&&Array.isArray(t.g)&&t.g.length===8&&t.g.every(r=>Array.isArray(r)&&r.length===8&&r.every(v=>Number.isInteger(v)&&v>=0&&v<=6))&&Array.isArray(t.hand)&&t.hand.length===3&&t.hand.every(okPiece)&&t.hand.some(Boolean)&&Number.isFinite(t.score)&&t.score>=0&&Number.isFinite(t.energy)&&t.energy>=0&&t.energy<=100&&(t.rescues===undefined||(Number.isInteger(t.rescues)&&t.rescues>=0&&t.rescues<=9)))}catch(e){return false}}
const makeId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
export function sessCreate(engine,now=Date.now()){return{v:SCHEMA,id:makeId(),status:'ACTIVE',created:now,saved:now,state:JSON.parse(JSON.stringify(engine.toJSON())),counters:{moves:0,lines:0}}}
export function sessPersist(store,s,engine,status,now=Date.now()){s.status=status;s.saved=now;s.state=JSON.parse(JSON.stringify(engine.toJSON()));store.save('session',s)}
export function sessComplete(store,s,now=Date.now()){store.save('session',{v:SCHEMA,id:s.id,status:'COMPLETED',created:s.created,saved:now,counters:s.counters})}
// v1 -> v2: old single 'game' key becomes an INTERRUPTED session (only if valid), then the old key is removed.
export function sessMigrate(store){const o=store.load('game',null);if(o&&!store.load('session',null)){const r={v:SCHEMA,id:makeId(),status:'INTERRUPTED',created:Date.now(),saved:Date.now(),state:{g:o.g,score:o.score,combo:o.combo|0,energy:o.energy|0,hand:o.hand},counters:{moves:0,lines:0}};if(sessValidate(r))store.save('session',r)}if(o!==null)store.save('game',null)}
export function homeState(store){sessMigrate(store);const s=store.load('session',null);
 if(!s)return{mode:'PLAY',status:'NO_SESSION'};if(s.status==='COMPLETED')return{mode:'PLAY',status:'COMPLETED'};
 if(sessValidate(s))return{mode:'CONTINUE',status:s.status,session:s};
 console.warn('Invalid saved session rejected');store.save('invalid',{at:Date.now(),id:(s&&s.id)||null});store.save('session',null);return{mode:'PLAY',status:'INVALID'}}
