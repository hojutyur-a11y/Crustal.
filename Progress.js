// Batch 06. Key 'progress' (localStorage, v1). Lifetime = total (finished games) + cur (live game), so undo/refresh never double count.
export const PG_MISSIONS=[{stat:'games',goal:3,reward:10,daily:true},{stat:'lines',goal:30,reward:20,daily:true},{stat:'double',goal:3,reward:20,daily:true},{stat:'triple',goal:2,reward:35},{stat:'chain',goal:1,reward:35},{stat:'best',goal:2000,reward:50},{stat:'perfect',goal:1,reward:50}];
export const PG_RUN_SCORE=300; // S08 target, chosen from simulated score percentiles
const def=(cat,list)=>list.map(([id,stat,goal,reward])=>({id,cat,stat,goal,reward}));
export const PG_WEEKLY=def('weekly',[['W01','done',10,35],['W02','lines',150,35],['W03','c2',10,35],['W04','c3',5,40],['W05','chain',3,50],['W06','doneScore',15000,50]]);
export const PG_SKILL=def('skill',[['S01','cleanU',1,20],['S02','cleanH',1,20],['S03','mega',1,25],['S04','ultra',1,35],['S05','chain',1,35],['S06','perfect',1,50],['S07','pb',1,35],['S08','run',3,35]]);
const pgMonday=d=>pgDay(new Date(d.getFullYear(),d.getMonth(),d.getDate()-(d.getDay()+6)%7));
export const pgWeekEnd=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate()-(d.getDay()+6)%7+7);
const pgRun=(P)=>{const c=P.cur&&P.cur.rec,run=P.run|0;return c&&c.done?(c.score>PG_RUN_SCORE?run+1:0):run};
export const PG_ACH=[{id:'combo',stat:'streak',goal:4},{id:'hunter',stat:'chain',goal:5},{id:'perfect',stat:'perfect',goal:1},{id:'energy',stat:'earned',goal:1000},{id:'persist',stat:'done',goal:25},{id:'mind',stat:'clean',goal:5}];
const SUM=['games','done','score','lines','double','triple','mega','ultra','chain','perfect','undos','paidUndos','hints','paidHints','earned','combo','claimed','spent','clean','lineE','perfectE','doneScore','scored','c2','c3','cleanU','cleanH','pb'];
const MAX=['best','top','streak','doneBest'];
const pgZero=()=>Object.fromEntries([...SUM,...MAX].map(k=>[k,0]));
const pgAdd=(a,b)=>{const o=pgZero();for(const k in o)o[k]=MAX.includes(k)?Math.max(a[k]|0,b[k]|0):(a[k]|0)+(b[k]|0);return o};
const pgDay=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; // device local date
export const pgView=P=>{const v=pgAdd(P.total,P.cur?P.cur.rec:{});v.avg=v.scored?Math.round(v.doneScore/v.scored):0;const c=P.cur&&P.cur.rec;v.abandoned=Math.max(0,v.games-v.done-(c&&c.games&&!c.done?1:0));v.pending=(P.bank||[]).reduce((a,q)=>a+q.left,0);return v};
export function pgLoad(store){const p=store.load('progress',null);if(p&&p.v===1&&p.total&&p.claimed&&p.ach&&p.pending){if(p.total.doneBest===undefined)p.total.doneBest=(store.load('stats',null)||{}).best|0;p.bank=p.bank||[];if(!p.v7){p.total.combo=0;if(p.cur)p.cur.rec.combo=0;p.v7=true}return p}
 const old=store.load('stats',null)||{},total=pgZero();total.best=old.best|0;total.games=total.done=old.games|0;total.doneBest=old.best|0;return{v:1,total,cur:null,day:null,claimed:{},ach:{},pending:[],bank:[],v7:true}}
export function pgSync(store,id,E,now=new Date()){const P=pgLoad(store),d=pgDay(now);
 const w=pgMonday(now),carry=f=>{for(const m of pgMissions(P))if(f(m)&&!m.claimed&&m.value>=m.goal&&!P.pending.some(q=>q.key===m.key))P.pending.push({...m,daily:false,fixed:true})};
 if(!P.day||d>P.day.d){if(P.day)carry(m=>m.daily);P.day={d,base:pgView(P)}}
 if(P.cur&&P.cur.id!==id){const c=P.cur.rec;if(c.games){P.run=pgRun(P);if(!c.done)P.run=0;P.runMax=Math.max(P.runMax|0,P.run)}P.total=pgAdd(P.total,P.cur.rec);P.cur=null}
 const y=E.tally,played=y.moves>0?1:0,done=E.over&&played?1:0;
 P.cur={id,rec:{...y,games:played,done,score:E.score,best:E.score,undos:E.undos,paidUndos:Math.max(0,E.undos-1),hints:E.hints,paidHints:Math.max(0,E.hints-1),claimed:E.claimed,spent:E.spent,doneScore:done?E.score:0,scored:done,clean:done&&!E.undos&&!E.hints?1:0,cleanU:done&&!E.undos?1:0,cleanH:done&&!E.hints?1:0,doneBest:done?E.score:0,pb:done&&P.total.doneBest>0&&E.score>P.total.doneBest?1:0}};
 // weekly and skill baselines start from now: nothing earned earlier is counted retroactively
 if(!P.week||w>P.week.id){if(P.week)carry(m=>m.cat==='weekly');P.week={id:w,base:pgView(P)}}
 if(!P.skillBase)P.skillBase=pgView(P);
 const v=pgView(P);for(const a of PG_ACH)if(!P.ach[a.id]&&v[a.stat]>=a.goal)P.ach[a.id]=d;
 store.save('progress',P);return P}
export function pgMissions(P){const v=pgView(P),state=m=>({...m,tx:'reward:'+m.key,state:m.claimed?'claimed':m.value>=m.goal?'claimable':m.stat==='pb'&&!v.doneBest?'locked':m.value>0?'progress':'active'});
 const extra=[];if(P.week)for(const m of PG_WEEKLY){const key=m.id+'@'+P.week.id;extra.push({...m,key,week:P.week.id,value:Math.max(0,v[m.stat]-(P.week.base[m.stat]|0)),claimed:!!P.claimed[key]})}
 if(P.skillBase)for(const m of PG_SKILL)extra.push({...m,key:m.id,value:m.stat==='run'?Math.max(P.runMax|0,pgRun(P)):Math.max(0,v[m.stat]-(P.skillBase[m.stat]|0)),claimed:!!P.claimed[m.id]});
 return[...extra,...P.pending,...(P.day?PG_MISSIONS:[]).map(m=>{const key=m.stat+(m.daily?'@'+P.day.d:'');return{...m,key,value:m.daily?Math.max(0,v[m.stat]-P.day.base[m.stat]):v[m.stat],claimed:!!P.claimed[key]}})].map(state)}
export function pgClaim(store,id,E,key,now=new Date()){const P=pgSync(store,id,E,now),m=pgMissions(P).find(m=>m.key===key);
 if(!m||m.claimed||m.value<m.goal||E.over)return null;
 const got=E.claim(m.reward);P.claimed[key]=true;P.pending=P.pending.filter(q=>q.key!==key);P.cur.rec.claimed=E.claimed;if(got<m.reward)P.bank.push({id:'reward:'+key,source:key,left:m.reward-got});store.save('progress',P);return{got,pending:m.reward-got}}
export function pgCollect(store,id,E,now=new Date()){const P=pgSync(store,id,E,now);if(E.over)return null;let got=0;
 for(const q of P.bank){const n=E.claim(q.left);q.left-=n;got+=n}
 P.bank=P.bank.filter(q=>q.left>0);P.cur.rec.claimed=E.claimed;store.save('progress',P);return{got,pending:pgView(P).pending}}
