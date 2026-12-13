import {GameEngine,ABILITIES} from './engine/GameEngine.js';
import {load,save} from './systems/Storage.js';
import {sessCreate,sessPersist,sessComplete,homeState} from './systems/Session.js';
import {pgSync,pgView,pgMissions,pgClaim,pgCollect,pgWeekEnd,PG_ACH} from './systems/Progress.js';
import {Sound} from './systems/Audio.js';
import {Quality} from './systems/Quality.js';
import {Anim} from './ui/Anim.js';
import {makeGeometry,grabFromPointer,calculatePlacement,getPlacementPreview,commitPlacement} from './engine/Placement.js';
import {ICONS} from './ui/Icons.js';
import en from './locales/en.json' with {type:'json'};
import ar from './locales/ar.json' with {type:'json'};
import fr from './locales/fr.json' with {type:'json'};
const L={en,ar,fr},$=s=>document.querySelector(s);
let lang=load('lang','en'),E=new GameEngine(),exec=false,tgt=null,sel=new Set(),rcNo=false,lastE=0,ended=false,st=load('stats',{best:0,games:0}),cfg=load('cfg',{sfx:true,music:true});
if(!L[lang])lang='en';Sound.sfx=cfg.sfx!==false;Sound.music=cfg.music!==false;Quality.init(cfg.fx||'auto',l=>Crystal3D.setLevel(l,Quality.cfg));Anim.init(()=>RM.matches);let recDone=false;
const t=k=>(L[lang]&&L[lang][k])||L.en[k];
const MENU=['crystalQuest','daily','achievements','statistics','rewards','store'];
const W=841,Hh=1870,P=(x,y,w,h)=>`left:${x/W*100}%;top:${y/Hh*100}%;width:${w/W*100}%;height:${h/Hh*100}%`;
const store={load,save};let S=null,HS={mode:'PLAY'};
const LB=[['play',360,1135,260,100,'big m-p'],['home.continue',375,1148,240,44,'cmain m-c'],['home.resumeSavedGame',368,1197,254,30,'csub m-c'],['home.newGame',366,1276,270,40,'ng'],['crystalQuest',226,1388,125,56,'pl'],['daily',588,1388,150,56,'pl'],['achievements',190,1510,165,30,'pl'],['statistics',595,1510,120,30,'pl'],['rewards',205,1617,110,30,'pl'],['store',590,1617,80,30,'pl'],['tag',290,1716,262,34,'tag'],['player',157,108,120,28,'n']];
const HT=[['big',165,1120,550,135],['nw',215,1258,415,88],['crystalQuest',45,1360,362,112,1],['daily',435,1360,362,112,1],['achievements',45,1474,362,104,1],['statistics',435,1474,362,104,1],['rewards',45,1580,362,104,1],['store',435,1580,362,104,1],['set',721,80,104,104],['lang',10,1704,185,80],['snd',716,1704,115,80]];
const lbH=([k,x,y,w,h,c])=>`<div class="lb ${c}" style="${P(x,y,w,h)}" data-t="${k}"></div>`,htH=([k,x,y,w,h,soon,c])=>`<button class="hit ${c||''}" ${soon?'data-soon=1':`id="${k}"`} aria-label="${k}" style="${P(x,y,w,h)}"></button>`;
$('#stg').innerHTML=`<div id="hs" class="pm">${LB.map(lbH).join('')}<div class="lb g" style="${P(188,139,110,26)}"><span data-t="level"></span>&nbsp;<span id="lv"></span></div><div class="lb pl" style="${P(442,112,56,26)}" id="bst"></div><div class="lb pl" style="${P(612,112,56,26)}" id="gp"></div><div class="xp2" style="${P(158,169,146,12)}"><i id="hxpf"></i></div><div class="ngdim" style="${P(215,1258,415,88)}"></div><div class="lb pl lt" style="${P(97,1732,40,30)}"></div><i class="mute" style="${P(745,1747,64,0)}"></i>${HT.map(htH).join('')}</div>`;
// ONE full image, aspect locked (841x1870). Scale = full width, limited so the HUD/footer rows stay inside the safe areas; never stretched.
function layoutHome(){if($('#home').hidden)return;const s=$('#stg'),h=$('#hs'),cs=getComputedStyle($('#sa')),it=parseFloat(cs.paddingTop)||0,ib=parseFloat(cs.paddingBottom)||0,vw=innerWidth,vh=s.clientHeight||innerHeight,UT=90,UB=1784,
 sUI=(vh-it-ib-12)/(UB-UT),sc=Math.max(vh/Hh,Math.min(Math.min(vw,640)/W,sUI)),lo=Math.max(it+6-UT*sc,vh-Hh*sc),hi=Math.min(vh-ib-4-UB*sc,0),y0=lo<=hi?Math.min(Math.max((vh-Hh*sc)/2,lo),hi):Math.min(0,Math.max(vh-Hh*sc,(vh-Hh*sc)/2));
 h.style.width=W*sc+'px';h.style.height=Hh*sc+'px';h.style.left=(vw-W*sc)/2+'px';h.style.top=y0+'px';s.classList.toggle('nar',W*sc<vw-2)}
const GW=941,TH=566,BY=1306,BH=366,pc=(x,y,w,h,H)=>`left:${x/GW*100}%;top:${y/H*100}%;width:${w/GW*100}%;height:${h/H*100}%`,Q=(x,y,w,h)=>pc(x,y,w,h,TH),R=(x,y,w,h)=>pc(x,y-BY,w,h,BH);
const TOP=`<div class="lb n gl" style="${Q(197,58,135,36)}" data-t="player"></div><div class="lb g gl" style="${Q(244,98,92,32)}"><span data-t="level"></span>&nbsp;<span id="glv"></span></div><div class="xp2" style="${Q(194,138,156,19)}"><i id="xpf"></i></div>`
 +`<div class="lb gnum" style="${Q(480,66,82,42)}" id="gbst"></div><div class="lb gnum" style="${Q(722,66,40,42)}" id="ggp"></div>`
 +`<div class="lb gv" style="${Q(140,360,122,64)}" id="sc">0</div><div class="lb gv" style="${Q(776,366,92,64)}" id="cb">x0</div>`
 +`<div class="nrg" id="nrg" style="${Q(276,481,322,43)}"><i id="en"></i><u style="left:50%"></u><u style="left:75%"></u></div><div class="lb et" style="${Q(276,481,322,43)}" id="et">0%</div>`
 +`<button id="ab" class="hit" aria-label="Crystal Burst" style="${Q(650,452,271,100)}"></button><div class="lb abl" style="${Q(746,470,125,64)}" data-t="ability"></div><div class="chev" style="${Q(872,484,30,36)}"><svg viewBox="0 0 30 36"><path d="M3 4l12 14L3 32M15 4l12 14-12 14" stroke="url(#gG)" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`
 +`<button id="pause" class="hit rnd" aria-label="Pause" style="${Q(22,494,111,111)}"></button><button id="gset" class="hit rnd" aria-label="Settings" style="${Q(826,38,98,100)}"></button>`;
const BOT=`<div id="abar" hidden><div class="abt"><b id="abn"></b><em id="abc"></em></div><div class="abh" id="abh"></div><div class="abb"><button id="abx" class="abbtn nv" data-t="ab.cancel"></button><button id="aby" class="abbtn pu" data-t="ab.confirm" disabled></button></div></div><div id="hand" style="${R(140,1335,680,112)}"></div><div class="lb tag" style="${R(330,1518,284,44)}" data-t="tag"></div><div class="lb pl lt" style="${R(105,1572,38,34)}"></div><i class="mute" style="${R(845,1590,64,0)}"></i>`
 +`<button id="glang" class="hit" aria-label="language" style="${R(20,1550,185,75)}"></button><button id="gsnd" class="hit" aria-label="sound" style="${R(822,1548,98,77)}"></button>`;
$('#gs').innerHTML=`<div id="tb"><div class="bi" id="tbi">${TOP}</div></div><div id="mid"><div id="bd"><div id="board" style="left:4.49%;top:4.96%;width:91%;height:91.1%"></div></div><div id="qa"><button id="undo" class="qb" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7L4 12l5 5M4 12h10a6 6 0 010 12" transform="translate(0 -4)" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="ql" id="undoL">FREE</span><small class="qr"><b id="undoN">3</b>/3</small></button><button id="hint" class="qb" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2V17h5v-1.1c0-.8.4-1.5 1-2A6 6 0 0012 3zM9.5 20h5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="ql" id="hintL">FREE</span><small class="qr"><b id="hintN">5</b>/5</small></button></div></div><div id="bt"><div class="bi" id="bbi">${BOT}</div></div>`;
// Phase 12: pause panel = one transparent PNG (CSS background, decoded once). Only invisible, original-id buttons + a live OFF badge sit on top. Coordinates are px of the 1122x1402 image.
const Pp=(x,y,w,h)=>`left:${(x/11.22).toFixed(2)}%;top:${(y/14.02).toFixed(2)}%;width:${(w/11.22).toFixed(2)}%;height:${(h/14.02).toFixed(2)}%`,ph=(id,x,y,w,h,k)=>`<button id="${id}" class="hit" data-aria="${k}" style="${Pp(x,y,w,h)}"></button>`;
$('#pz').innerHTML=`<div class="pzp" id="pzp">`+ph('res',160,462,800,166,'pz.resume')+ph('rs',160,632,800,166,'pz.restart')+ph('pmenu',160,800,800,166,'pz.menu')+ph('pzs',225,975,180,200,'pz.sound')+ph('pzm',470,975,180,200,'pz.music')+ph('pzset',720,975,180,190,'pz.settings')+ph('pzres2',470,70,180,170,'pz.resume')
+`<div class="zp" id="pzsp" hidden style="${Pp(248,1127,130,44)}"></div><div class="zp" id="pzmp" hidden style="${Pp(493,1127,132,44)}"></div></div>`;
const N=8;
function layout(){if($('#game').hidden)return;const gs=$('#gs'),vw=innerWidth,vh=gs.clientHeight||innerHeight,pt=parseFloat(getComputedStyle($('#tb')).paddingTop)||0,pb=parseFloat(getComputedStyle($('#bt')).paddingBottom)||0,av=vh-pt-pb;
 // band width: full width, capped for tablets/desktop; shrinks only when the 8x8 board would drop below 80% of it
 const bw=Math.min(vw,640,vh*.62,av/1.79),mid=av-932/941*bw,F=Math.max(120,Math.min(bw*.97,mid-36));
 gs.style.setProperty('--bw',bw+'px');gs.style.setProperty('--F',F+'px');gs.classList.toggle('nar',bw<vw-2);Fx.size($('#board').clientWidth,$('#board').clientHeight)}
const fxc=document.createElement('canvas');fxc.id='fx';$('#board').append(fxc);Fx.init(fxc,()=>document.body.classList.contains('paused'),()=>RM.matches);
const cells=[],cl=[];for(let i=0;i<N*N;i++){const d=document.createElement('i');d.className='c e';d.dataset.r=i/N|0;d.dataset.c=i%N;$('#board').append(d);cells.push(d)}
Crystal3D.attach($('#board'),cells,N); // V17 B04: real 3D cubes on top of the empty-cell art; CSS cubes return automatically if WebGL2 is missing / lost / low quality
function fit(){document.querySelectorAll('.lb.cmain,.lb.csub,.lb.ng,.lb.gv,.lb.gnum,.lb.gl,.lb.pl,.zl').forEach(e=>{e.style.fontSize='';if(!e.offsetParent)return;let f=parseFloat(getComputedStyle(e).fontSize);const m=f*(e.classList.contains('gv')?.4:e.classList.contains('zl')?.5:.75),r=document.createRange();r.selectNodeContents(e);
 while(r.getBoundingClientRect().width>e.clientWidth&&f>m){f-=.5;e.style.fontSize=f+'px'}})}
function refresh(){HS=homeState(store);const c=HS.mode==='CONTINUE';$('#hs').className=c?'cm':'pm';
 document.querySelectorAll('.m-c').forEach(e=>e.hidden=!c);document.querySelectorAll('.m-p').forEach(e=>e.hidden=c)}
const snap=s=>{if(S){sessPersist(store,S,E,s);pgB.classList.toggle('rdy',pgMissions(pgSync(store,S.id,E)).some(m=>m.state==='claimable'))}};
function toast(m){const o=$('#toast');if(o)o.remove();let d=document.createElement('div');d.id='toast';d.textContent=m||t('soon');document.body.append(d);Anim.after(1200,()=>d.remove(),{key:'toast',grp:'ui'})}
document.querySelectorAll('[data-soon]').forEach(b=>b.addEventListener('click',()=>{Sound.init();Sound.play('btn');toast()}));
function applyLang(){qaText();document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
 document.querySelectorAll('[data-t]').forEach(e=>{e.textContent=t(e.dataset.t)});
 document.querySelectorAll('.lt').forEach(e=>e.textContent=lang.toUpperCase());$('#bst').textContent=$('#gbst').textContent=st.best;$('#gp').textContent=$('#ggp').textContent=st.games;
 $('#lv').textContent=$('#glv').textContent=1+Math.floor(st.games/5);$('#xpf').style.width=$('#hxpf').style.width=(st.games%5)*20+'%';
 refresh();barUpdate();if(!$('#sh').hidden)sheet();if(!$('#rc').hidden)openRc();fit();
 document.querySelectorAll('.mute').forEach(e=>e.style.display=(Sound.sfx||Sound.music)?'none':'block');
 [['pzs',Sound.sfx,'pzsp'],['pzm',Sound.music,'pzmp']].forEach(([id,on,pp])=>{$('#'+id).setAttribute('aria-pressed',on);const p=$('#'+pp);p.hidden=on;p.textContent=t('pz.off')});document.querySelectorAll('#pz [data-aria]').forEach(e=>e.setAttribute('aria-label',t(e.dataset.aria)));
 [['ts',Sound.sfx],['tm',Sound.music]].forEach(([id,on])=>{const p=$('#'+id+' .pill');p.classList.toggle('off',!on);p.textContent=t(on?'pz.on':'pz.off')});$('#sqv').textContent=t('fx.'+Quality.mode);$('#slv').textContent={en:'English',ar:'العربية',fr:'Français'}[lang]}
const setCfg=()=>{cfg={sfx:Sound.sfx,music:Sound.music,fx:Quality.mode};save('cfg',cfg);Sound.sync();applyLang()};
const show=id=>{pg=null;E.cancel();tgt=null;sel.clear();if(id==='game'){$('#game').hidden=false;layout()}$('#bg').className=id==='game'?'gm':'';$('#home').hidden=id!=='home';$('#game').hidden=id!=='game';['over','pz','cf','st','nwd','sh','rc'].forEach(x=>$('#'+x).hidden=true);document.body.classList.remove('paused');Anim.setPaused(false);layoutHome()};
const btn=(sel,fn)=>document.querySelectorAll(sel).forEach(e=>e.addEventListener('click',()=>{Sound.init();Sound.play('btn');fn()}));
function start(){clearHint();Anim.flush('fx');Fx.clear();$('#board').querySelectorAll('.cbn,.fpop,.gh2').forEach(x=>x.remove());E.reset();S=sessCreate(E);ended=false;recDone=false;endMode();rcNo=false;lastE=0;snap('ACTIVE');show('game');draw()}
function cont(){clearHint();const s=HS.session;if(s&&E.restore(s.state)){S=s;ended=false;recDone=false;endMode();rcNo=false;lastE=E.energy;snap('ACTIVE');show('game');draw()}else start()}
btn('#big',()=>HS.mode==='CONTINUE'?cont():start());btn('#again',start);btn('#sq',()=>{Quality.cycle();setCfg()});
btn('#nw',()=>{if(HS.mode==='CONTINUE')$('#nwd').hidden=false});btn('#nc',()=>{$('#nwd').hidden=true});btn('#ny',()=>{$('#nwd').hidden=true;start()});
const paused=()=>!$('#pz').hidden,setPz=on=>{if(on)clearHint();const z=$('#pz');z.classList.remove('out');z.hidden=!on;document.body.classList.toggle('paused',on);Anim.setPaused(on);if(!on)Fx.wake()};
function openPause(){if($('#game').hidden||E.over||ended||!S||paused())return;snap('PAUSED');setPz(true)}
function closePause(){if(!paused()||$('#pz').classList.contains('out'))return;snap('ACTIVE');const z=$('#pz');if(RM.matches){setPz(false);return}z.classList.add('out');setTimeout(()=>{if(z.classList.contains('out'))setPz(false)},170)}
const life=()=>{if(S&&!E.over&&!ended&&!$('#game').hidden&&S.status!=='COMPLETED'){if(paused())snap('PAUSED');else{snap('INTERRUPTED');setPz(true)}}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)life()});addEventListener('pagehide',life);
btn('#lang,#glang,#sl',()=>{lang={en:'ar',ar:'fr',fr:'en'}[lang];save('lang',lang);applyLang()});
btn('#snd,#gsnd',()=>{const on=Sound.sfx||Sound.music;Sound.sfx=Sound.music=!on;setCfg()});
btn('#set,#gset,#pzset',()=>{$('#st').hidden=false});btn('#sx',()=>{$('#st').hidden=true});
btn('#tm',()=>{Sound.music=!Sound.music;setCfg()});btn('#ts',()=>{Sound.sfx=!Sound.sfx;setCfg()});
btn('#pause',openPause);btn('#res,#pzres2',closePause);btn('#pmenu',()=>{snap('PAUSED');show('home');applyLang()});btn('#pzs',()=>{Sound.sfx=!Sound.sfx;setCfg()});btn('#pzm',()=>{Sound.music=!Sound.music;setCfg()});
btn('#rs',()=>{$('#cf').hidden=false});btn('#no',()=>{$('#cf').hidden=true});btn('#yes',start);
document.querySelectorAll('.hm').forEach(b=>b.addEventListener('click',()=>{Sound.play('btn');show('home');applyLang()}));
function mini(p,sx,sy=sx){const d=document.createElement('div');d.className='mini';
 d.style.gridTemplate=`repeat(${p.h},${sy}px)/repeat(${p.w},${sx}px)`;
 p.cells.forEach(([y,x])=>{const c=document.createElement('i');c.className='c k'+p.color;c.style.gridArea=`${y+1}/${x+1}`;d.append(c)});return d}
const RM=matchMedia('(prefers-reduced-motion: reduce)'),BP=[0,'0%','16.667%','33.333%','50%','66.667%','83.333%'];let pg=null,lastC=0,lastS=0,qk='',hm=null;
const pop=el=>{el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop')};
function ghost(i,v){if(RM.matches||Quality.level==='off'||(Quality.level==='low'&&i%2)||(Quality.level==='med'&&i%3===0))return;const dl=fxO?Fx.delay(i/N|0,i%N,fxO):0,g=document.createElement('i');g.className='c gh2 k'+v;g.style.cssText=`animation-delay:${dl|0}ms;left:${i%N*100/N}%;top:${(i/N|0)*100/N}%;width:${100/N}%;height:${100/N}%;--rot:${(Math.random()*40-20)|0}deg`;$('#board').append(g);Anim.after(560+dl,()=>g.remove(),{grp:'fx'})}
function draw(fx){qaState();const g=E.board.g,cur=[],b=$('#board'),anim=fx&&pg&&!RM.matches;
 for(let r=0;r<N;r++)for(let c=0;c<N;c++){const i=r*N+c,v=g[r][c],cls='c'+(v?' k'+v:' e');cur[i]=v;
  if(cl[i]!==cls){cl[i]=cls;cells[i].className=cls;if(pg){if(v&&!pg[i]&&anim)cells[i].classList.add('snap');else if(!v&&pg[i])ghost(i,pg[i])}}}
 pg=cur;Crystal3D.sync(g,!!anim);
 const sc=$('#sc'),cb=$('#cb');const sFrom=+sc.textContent||0;if(fx&&!RM.matches&&Quality.level!=='off'&&E.score>sFrom)Anim.countTo(sc,sFrom,E.score,Math.min(380,Math.max(140,(E.score-sFrom)*2)));else{Anim.cancel('cnt:sc');sc.textContent=E.score}cb.textContent='x'+E.combo;
 if(!fx)recDone=recDone||E.score>st.best;else if(!recDone&&st.best>0&&E.score>st.best){recDone=true;newRecord()}if(fx&&!RM.matches){if(E.combo>lastC)pop(cb);if(E.score>lastS)pop(sc)}lastC=E.combo;lastS=E.score;
 $('#en').style.width=E.energy+'%';$('#et').textContent=Math.round(E.energy)+'%';$('#nrg').classList.toggle('full',E.energy>=100);
 $('#ab').classList.toggle('rdy',E.energy>=ABILITIES.shuffle.cost&&!E.over);b.classList.toggle('pick',!!E.active);b.classList.toggle('mp',E.active==='prism');$('#abar').hidden=!E.active;if(!$('#sh').hidden&&!$('#sh').classList.contains('out'))sheet();$('#hand').classList.toggle('dim',!!E.active);
 if(fx&&!RM.matches){const n=$('#nrg');if(E.energy>=100&&lastE<100){n.classList.remove('fp');void n.offsetWidth;n.classList.add('fp');Sound.play('full')}else if(E.energy<lastE){n.classList.remove('sp');void n.offsetWidth;n.classList.add('sp')}}lastE=E.energy;
 const h=$('#hand'),hr=h.getBoundingClientRect(),br=b.getBoundingClientRect(),sw=hr.width/3,hk=E.hand.map(p=>p?p.color+':'+p.cells.join(';'):'-').join('|')+'@'+Math.round(hr.width)+'x'+Math.round(hr.height)+'/'+Math.round(br.width);
 if(h.dataset.k!==hk&&dragId===null){h.dataset.k=hk;h.innerHTML='';
 E.hand.forEach((p,i)=>{const d=document.createElement('div');d.className='slot';
  if(p){const s=Math.max(8,Math.floor(Math.min(br.width/N*.62,sw*.88/p.w,hr.height*.9/p.h)));d.append(mini(p,s,s));d.onpointerdown=e=>drag(e,i)}h.append(d)})}
 fit();
 if(E.over){if(!ended&&!rcNo&&E.canRescue().ok){snap('ACTIVE');openRc();return}$('#over').hidden=false;if(!ended){ended=true;st.games++;st.best=Math.max(st.best,E.score);st.bestCombo=Math.max(st.bestCombo|0,S.counters.best|0);save('stats',st);pgSync(store,S.id,E);sessComplete(store,S);$('#fs').textContent=E.score}}}
// ---- Energy Core 2.0 UI: sheet (choose) -> aim/select bar (confirm / cancel) -> engine op -> FX. All rules live in the engine; this only drives it.
const AID=['blast','shuffle','rescue','prism'],tt=(k,o={})=>t(k).replace(/\{(\w)\}/g,(_,x)=>o[x]);
const aname=i=>t('ab.'+i+'.name'),adesc=i=>tt('ab.'+i+'.desc',{n:i==='rescue'?ABILITIES.rescue.max:ABILITIES.prism.max});
const nrgTxt=i=>tt('ab.err.energy')+' ('+Math.floor(E.energy)+'/'+ABILITIES[i].cost+')';
// Phase 13b: popup visual = supplied PNG. sheet() only positions transparent zones, sets their state/labels, and shows live-value patches when the game's value differs from the PNG's example (Energy 100/100, Used 0/2).
const ZN={blast:[160,386,776,172],shuffle:[160,570,776,164],rescue:[160,744,776,212],prism:[160,980,776,162]},zp=([x,y,w,h])=>`left:${(x/10.86).toFixed(2)}%;top:${(y/14.48).toFixed(2)}%;width:${(w/10.86).toFixed(2)}%;height:${(h/14.48).toFixed(2)}%`;
function sheet(){const L=$('#shl');L.innerHTML='';AID.forEach(i=>{const a=ABILITIES[i],c=E.check(i),b=document.createElement('button');b.className='ac hit a-'+i+(c.ok?' on':' off');b.dataset.a=i;b.setAttribute('aria-disabled',!c.ok);b.style.cssText=zp(ZN[i]);
  const why=c.ok?'':c.reason==='energy'?nrgTxt(i):t('ab.err.'+c.reason)+(i==='rescue'?' · '+t('ab.used')+' '+E.rescues+'/'+a.max:'');
  b.setAttribute('aria-label',aname(i)+' — '+a.cost);b.innerHTML=`<span class="sr"><b>${aname(i)}</b> <small>${adesc(i)}</small> ${why?`<small class="why">${why}</small>`:''} <i class="cst">${a.cost}</i></span>`;b.onclick=()=>{Sound.init();pickAb(i)};L.append(b)});
 const en=t('ab.energy')+' '+Math.floor(E.energy)+'/100';$('#she').textContent=en;const ev=$('#shev');ev.hidden=Math.floor(E.energy)===100;ev.textContent=en;
 const ru=$('#rcu');ru.hidden=E.rescues===0;ru.textContent='· '+t('ab.used')+' '+E.rescues+'/'+ABILITIES.rescue.max}
function closeSheet(){const z=$('#sh');if(z.hidden)return;if(RM.matches){z.hidden=true;return}z.classList.add('out');setTimeout(()=>{if(z.classList.contains('out')){z.hidden=true;z.classList.remove('out')}},170)}
function openSheet(){if(paused()||E.over||exec)return;if(E.active){cancelAb();return}sheet();const z=$('#sh');z.classList.remove('out');z.hidden=false}
function pickAb(i){const c=E.check(i);if(!c.ok){Sound.play('deny');toast(c.reason==='energy'?nrgTxt(i):t('ab.err.'+c.reason));return}
 closeSheet();Sound.play('btn');if(i==='shuffle'){doShuffle();return}if(E.begin(i).ok){tgt=null;sel.clear();markT();draw();barUpdate()}}
function barUpdate(){const i=E.active;if(!i)return;$('#abn').textContent=aname(i);$('#abc').textContent=t('ab.cost')+' '+ABILITIES[i].cost;let ok=false,h='';
 if(i==='blast'){ok=!!tgt;h=t(tgt?'ab.aimed':'ab.aim')}else{ok=sel.size>0;h=tt('ab.pickMax',{a:sel.size,n:ABILITIES.prism.max})+' · '+t('ab.pick')}$('#abh').textContent=h;$('#aby').disabled=!ok}
function markT(){document.querySelectorAll('#board .tgt,#board .psel').forEach(x=>x.classList.remove('tgt','psel'));
 if(E.active==='blast'&&tgt)for(let a=-1;a<=1;a++)for(let k=-1;k<=1;k++){const r=tgt[0]+a,c=tgt[1]+k;if(r>=0&&r<N&&c>=0&&c<N)cells[r*N+c].classList.add('tgt')}
 if(E.active==='prism')sel.forEach(i=>cells[i].classList.add('psel'))}
function endMode(){E.cancel();tgt=null;sel.clear();markT();$('#abar').hidden=true;$('#hand').classList.remove('dim');$('#board').classList.remove('pick','mp')}
function cancelAb(){if(!E.active)return;Sound.play('btn');endMode();draw()}
btn('#ab',openSheet);btn('#shx',()=>{Sound.play('btn');closeSheet()});btn('#abx',cancelAb);btn('#aby',confirmAb);
$('#board').onclick=e=>{const d=e.target.dataset;if(paused()||d.r===undefined||!E.active||exec)return;const r=+d.r,c=+d.c,i=r*N+c;Sound.init();
 if(E.active==='blast'){let n=0;for(let a=-1;a<=1;a++)for(let k=-1;k<=1;k++)if(E.board.g[r+a]&&E.board.g[r+a][c+k])n++;if(!n){tgt=null;toast(t('ab.err.empty'))}else tgt=[r,c]}
 else{if(sel.has(i))sel.delete(i);else if(!E.board.g[r][c])toast(t('ab.err.empty'));else if(sel.size>=ABILITIES.prism.max)toast(tt('ab.max',{n:ABILITIES.prism.max}));else sel.add(i)}
 Sound.play('btn');markT();barUpdate()};
function confirmAb(){if(exec||paused()||!E.active)return;const id=E.active,r=id==='blast'?(tgt?E.blast(tgt[0],tgt[1]):{ok:false,reason:'empty'}):E.prism([...sel].map(i=>[i/N|0,i%N]));
 if(!r.ok){Sound.play('deny');toast(t('ab.err.'+r.reason));return}
 exec=true;const o=id==='blast'?r.center:[r.cells.reduce((s,q)=>s+q[0],0)/r.cells.length,r.cells.reduce((s,q)=>s+q[1],0)/r.cells.length];
 Sound.play(id);buzz([20,30,30]);if(id==='blast')Fx.blast(r.center[0],r.center[1],r.cells);else Fx.prism(r.cells);shake(r.removed>3);popup({gain:r.pts,lines:r.removed>4?2:1,mult:0},o);
 S.counters.moves++;tgt=null;sel.clear();markT();snap('ACTIVE');draw(true);setTimeout(()=>{exec=false},380)}
function doShuffle(){if(exec)return;const r=E.shuffle();if(!r.ok){Sound.play('deny');toast(t('ab.err.'+r.reason));return}exec=true;Sound.play('shuffle');buzz(14);snap('ACTIVE');const h=$('#hand');h.classList.add('shuf');draw(true);setTimeout(()=>{h.classList.remove('shuf');exec=false},520)}
function openRc(){$('#rcm').textContent=tt('ab.rc.msg',{c:ABILITIES.rescue.cost,l:ABILITIES.rescue.max-E.rescues});$('#rc').hidden=false}
btn('#rcn',()=>{$('#rc').hidden=true;rcNo=true;draw()});
btn('#rcy',()=>{if(exec)return;const r=E.rescue();$('#rc').hidden=true;if(!r.ok){rcNo=true;toast(t('ab.err.'+r.reason));draw();return}exec=true;Sound.play('rescue');buzz([20,40,20]);Fx.wave();snap('ACTIVE');$('#hand').classList.add('shuf');draw(true);setTimeout(()=>{$('#hand').classList.remove('shuf');exec=false},520)});
let dragId=null,fxO=null;
const buzz=p=>{if(Sound.sfx&&navigator.vibrate)try{navigator.vibrate(p)}catch(_){}};
function flash(c){if(RM.matches||!Quality.cfg.flash)return;let f=$('#fl');if(!f){f=document.createElement('i');f.id='fl';$('#board').append(f)}f.style.setProperty('--fc',c);f.classList.remove('on');void f.offsetWidth;f.classList.add('on')}
function newRecord(){Sound.play('record');buzz([20,30,20,30,40]);Fx.record();flash('#ffd75a99');const sc=$('#sc');sc.classList.remove('rec');void sc.offsetWidth;sc.classList.add('rec');Anim.after(1300,()=>sc.classList.remove('rec'),{key:'rec',grp:'fx'});cbn('cb c5 rc',t('cx.record'),'',1500)}
function cancelShake(){const b=$('#bd');if(!b.classList.contains('shk')&&!b.classList.contains('shk2'))return;b.classList.remove('shk','shk2');b.getAnimations().forEach(a=>a.cancel())} // V17 B02: a running shake translates the board; geometry must be measured at rest
function shake(multi){if(RM.matches||!Quality.cfg.cam)return;const b=$('#bd');b.classList.remove('shk','shk2');void b.offsetWidth;b.classList.add(multi?'shk2':'shk');Anim.after(300,()=>b.classList.remove('shk','shk2'),{key:'shake',grp:'fx'})}
// Phase 11: combo evolution + Perfect Clear. One banner at a time (old removed), removed by timer, no layout impact (absolute, pointer-events:none).
const cbn=(cls,txt,sub,ms)=>{const b=$('#board');b.querySelectorAll('.cbn').forEach(x=>x.remove());const e=document.createElement('div');e.className='cbn '+cls;e.innerHTML='<b></b>'+(sub?'<i></i>':'');e.firstChild.textContent=txt;if(sub)e.lastChild.textContent=sub;b.append(e);Anim.after(ms,()=>e.remove(),{key:'cbn',grp:'fx'})};
function comboFx(r){if(r.perfect){Sound.play('perfect');buzz([30,40,30,40,60]);Fx.perfect();shake(true);cbn('pc',t('cx.perfect'),tt('cx.bonus',{n:r.perfectBonus}),1900);return}
 if(r.tier){const T=r.tier,l=Math.min(T.lvl,5);Sound.play(T.id==='chain'?'multi':'c'+l);Fx.combo(l);if(l>=3)shake(l>=4);if(l>=4)flash(l>=5?'#ffd75a88':'#ff8be888');if(l>=4)buzz(l>=5?[20,30,40]:[16,24]);cbn((T.id==='chain'?'cb c5 ch':'cb c'+l),t('cx.'+T.id),tt('cx.sub',{n:r.bonus,m:r.mult}),l>=5?1400:1000)}
 else if(!r.lines&&r.broke>=3){Sound.play('brk');cbn('br',t('cx.break')+' x'+r.broke,'',900)}}
function popup(r,o){if(RM.matches||!r.gain)return;const e=document.createElement('b');e.className='fpop'+(r.lines>1?' big':'');e.textContent='+'+r.gain+(r.mult>1?'  x'+r.mult:'');const pr=r.gain>=600?'pr.amazing':r.gain>=300?'pr.excellent':r.gain>=150?'pr.great':'';if(pr){const q=document.createElement('i');q.textContent=t(pr);e.prepend(q);Sound.play('great')}
 e.style.left=Math.min(82,Math.max(18,(o[1]+.5)*100/N))+'%';e.style.top=Math.max(4,o[0]*100/N)+'%';const old=$('#board').querySelectorAll('.fpop');if(old.length>2)old[0].remove();$('#board').append(e);Anim.after(950,()=>e.remove(),{grp:'fx'})}
if(/[?&]perf=1/.test(location.search)){window.CQPerf={lat:[]};InputMon.enable()}window.CQInput=InputMon;
// Drag & drop (v15 precision engine). ALL placement math lives in engine/Placement.js; this function only wires pointer events,
// the ghost element and the board highlight to ONE placement object (`cur`). Preview, ghost and commit read the same `cur`.
function drag(e,i){if(dragId!==null||E.over||E.active||!$('#pz').hidden||e.button>0||e.isPrimary===false)return;const p=E.hand[i];if(!p)return;clearHint();e.preventDefault();Sound.init();
 const pid=e.pointerId,slot=e.currentTarget,TR=window.CQTrace;dragId=pid;
 cancelShake();const boardEl=$('#board'),measure=()=>makeGeometry(boardEl.getBoundingClientRect(),N);let geo=measure();
 const mn=slot.querySelector('.mini'),mr=mn.getBoundingClientRect(),grab=grabFromPointer(p,mr,e.clientX,e.clientY),k0=Math.min(1,mr.width/(p.w*geo.cw)),g=mini(p,geo.cw,geo.ch);
 g.classList.add('ghost');g.style.transform=`translate(${mr.left}px,${mr.top}px) scale(${k0})`;document.body.append(g);slot.classList.add('sel','drag');const tok=slot._t=(slot._t|0)+1;try{slot.setPointerCapture(pid)}catch(_){}
 buzz(6);Sound.play('pick');
 let px=e.clientX,py=e.clientY,lt=e.timeStamp,t0=performance.now(),cur=null,shown='',sn=false,raf=0,fin=false,mk=[],lpx=NaN,lpy=NaN,lgeo=null,la=0,ltf='';const PF=window.CQPerf,IM=InputMon,K8=[...Array(N).keys()],am=new Uint8Array(N*N);if(IM.on)IM.drag();
 const clr=()=>{mk.forEach(n=>n.classList.remove('hint','bad','clr'));mk=[]},mark=(n,c)=>{n.classList.add(c);mk.push(n)};
 const preview=()=>{const tp=IM.on?performance.now():0;clr();const pv=getPlacementPreview(E.board,p,cur);am.fill(0);
  pv.cells.forEach(k=>{am[k.r*N+k.c]=1;const n=cells[k.r*N+k.c];mark(n,pv.valid?'hint':'bad');n.style.setProperty('--bp',BP[p.color])});
  g.classList.toggle('g-ok',pv.state==='valid');g.classList.toggle('g-no',pv.state==='invalid');
  if(pv.valid){const f=(r,c)=>E.board.g[r][c]||am[r*N+c],K=K8;
   for(let r=0;r<N;r++)if(K.every(c=>f(r,c)))for(let c=0;c<N;c++)if(E.board.g[r][c])mark(cells[r*N+c],'clr');
   for(let c=0;c<N;c++)if(K.every(r=>f(r,c)))for(let r=0;r<N;r++)if(E.board.g[r][c])mark(cells[r*N+c],'clr')}
  if(TR)TR.preview=pv.cells.map(k=>k.r+','+k.c).join(';')+'|'+pv.state;if(IM.on)IM.prev(performance.now()-tp)};
 const frame=()=>{raf=0;if(fin)return;
  // intro: the piece grows from tray size to board-cell size and lifts, keeping the grab point under the finger (no jump)
  const a=RM.matches?1:Math.min(1,(performance.now()-t0)/140),ea=1-(1-a)*(1-a),k=k0+(1-k0)*ea,L=Math.max(56,geo.ch*1.3)*ea;
  // V17 B02: same finger position + same geometry after the intro = same placement; skip the recompute and the DOM writes entirely
  if(la>=1&&cur&&px===lpx&&py===lpy&&geo===lgeo){if(IM.on)IM.dupe();return}
  const tc=IM.on?performance.now():0;cur=calculatePlacement(geo,p,grab,px,py,L,k);if(IM.on)IM.calc(performance.now()-tc);lpx=px;lpy=py;lgeo=geo;la=a;
  const key=cur.r+','+cur.c+(cur.anyInside?'':'x');if(key!==shown){shown=key;preview()}
  // over the board the ghost sits exactly on the cells the preview marks; elsewhere it follows the finger freely
  const snapped=a>=1&&cur.anyInside;
  if(snapped!==sn){sn=snapped;g.classList.toggle('g-snap',snapped)}
  const tf=snapped?`translate(${cur.x}px,${cur.y}px) scale(1)`:`translate(${cur.rawX}px,${cur.rawY}px) scale(${k})`; // no CSS transform transition while dragging: instant, deterministic
  if(tf!==ltf){ltf=tf;g.style.transform=tf;if(IM.on)IM.write()}else if(IM.on)IM.skipWrite();
  if(IM.on||PF){const nw=performance.now();if(IM.on)IM.frame(nw,nw-lt);if(PF)PF.lat.push(nw-lt)}if(a<1)raf=requestAnimationFrame(frame)};
 const sched=()=>{if(!raf)raf=requestAnimationFrame(frame)};
 t0=performance.now();frame();requestAnimationFrame(()=>g.classList.add('up'));
 const mv=ev=>{if(ev.pointerId!==pid)return;px=ev.clientX;py=ev.clientY;lt=ev.timeStamp;if(IM.on)IM.move();sched()};
 const rs=()=>{if(fin)return;geo=measure();sched()};
 const vis=()=>{g.remove();if(slot._t===tok)slot.classList.remove('sel','drag')},done=cm=>{dragId=null;if(!cm)return;
  const m0={moves:S.counters.moves,lines:S.counters.lines,perfects:S.counters.perfects|0,best:S.counters.best|0},r=paused()?null:E.place(i,cm.r,cm.c);if(!r)return;E.tagUndo(m0);clearHint();S.counters.best=Math.max(S.counters.best|0,r.combo);
  if(TR)TR.commit=cm.cells.map(k=>k.join(',')).join(';');
  S.counters.moves++;S.counters.lines+=r.lines;const o=[cm.r+(p.h-1)/2,cm.c+(p.w-1)/2];fxO=r.lines?o:null;
  Sound.play('place');buzz(8);Fx.place(cm.cells,p.color);
  if(r.lines){Sound.play(r.lines>1?'multi':r.combo>1?'combo':'clear');buzz(r.lines>1?[18,30,26]:16);Fx.burst(r.cells,r.rows,r.cols,o);shake(r.lines>1);if(r.lines>=3)flash('#fff3b099')}
  popup(r,o);comboFx(r);if(r.perfect)S.counters.perfects=(S.counters.perfects|0)+1;
  if(E.over)draw(true);else{snap('ACTIVE');draw(true)};fxO=null};
 const end=(ev,ok)=>{if(fin||(ev&&ev.pointerId!==pid))return;fin=true;if(raf)cancelAnimationFrame(raf);raf=0;
  removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',cn);removeEventListener('blur',lo);removeEventListener('resize',rs);removeEventListener('orientationchange',rs);document.removeEventListener('visibilitychange',lo);slot.removeEventListener('lostpointercapture',cn);try{slot.releasePointerCapture(pid)}catch(_){}clr();
  // commit uses the LAST placement the player saw (`cur`), never a recomputation from the release coordinates
  const cm=ok&&!paused()?commitPlacement(E.board,p,cur):null;if(RM.matches){vis();done(cm);return}
  g.classList.remove('g-snap');
  if(cm){g.style.transition='transform .07s ease-out,opacity .07s';g.style.opacity='1';g.style.transform=`translate(${cur.x}px,${cur.y}px) scale(1)`;done(cm);setTimeout(vis,70)}
  else{if(ok&&cur&&cur.anyInside){slot.classList.add('rej');buzz([10,24,10]);Sound.play('rej');Anim.after(300,()=>slot.classList.remove('rej'),{grp:'fx'})}
   const c=mn.getBoundingClientRect();g.classList.add('back');g.style.transform=`translate(${c.left}px,${c.top}px) scale(${k0})`;g.style.opacity='.35';done(null);setTimeout(vis,190)}};
 const up=ev=>end(ev,true),cn=ev=>end(ev,false),lo=()=>end(null,false);
 addEventListener('pointermove',mv,{passive:true});addEventListener('pointerup',up);addEventListener('pointercancel',cn);addEventListener('blur',lo);addEventListener('resize',rs);addEventListener('orientationchange',rs);document.addEventListener('visibilitychange',lo);slot.addEventListener('lostpointercapture',cn)}
addEventListener('contextmenu',e=>{if(!$('#game').hidden)e.preventDefault()});addEventListener('resize',()=>{Crystal3D.resize();layoutHome();if(!$('#game').hidden){layout();draw()}});addEventListener('orientationchange',()=>setTimeout(()=>{layout();draw()},200));
layoutHome();applyLang();document.fonts&&document.fonts.ready.then(fit);addEventListener('resize',fit);

// ---- V14 Batch 04: Undo + Hint quick actions (pure logic lives in GameEngine/Hint; this is presentation only)
function qcost(c){return c?c+' \u26A1':t('qa.free')}
function qaText(){qk='';qaState()}
function qaState(){const u=E.canUndo(),h=E.canHint(),uc=E.undoCost(),hc=E.hintCost(),en=Math.floor(E.energy),k=[u.ok?1:0,E.undos,uc,en>=uc?1:0,h.ok?1:0,E.hints,hc,en>=hc?1:0,lang,u.reason,h.reason].join('|');if(k===qk)return;qk=k;
 const lowU=!u.ok&&u.reason==='energy',lowH=!h.ok&&h.reason==='energy';
 [['undo',u,uc,UNDO_MAX-E.undos,UNDO_MAX,lowU],['hint',h,hc,HINT_MAX-E.hints,HINT_MAX,lowH]].forEach(([n,o,c,left,max,low])=>{const b=$('#'+n);b.classList.toggle('off',!o.ok);b.classList.toggle('low',low);b.classList.toggle('free',!c&&left>0);b.setAttribute('aria-disabled',!o.ok);
  $('#'+n+'L').textContent=left>0?qcost(c):'\u2014';$('#'+n+'N').textContent=left;
  const lab=t(n+'.label')+' \u2014 '+(left>0?qcost(c):t('qa.none'))+' \u00B7 '+left+'/'+max+' \u00B7 '+en+' \u26A1';b.setAttribute('aria-label',lab);b.title=lab})}
const qaFx=(n,txt)=>{const b=$('#'+n);if(RM.matches)return;b.classList.remove('act');void b.offsetWidth;b.classList.add('act');const f=document.createElement('i');f.className='qf';f.textContent=txt;b.append(f);Anim.after(900,()=>f.remove(),{grp:'fx'})};
const qaNeed=(n,r)=>{const b=$('#'+n);if(!RM.matches){b.classList.remove('nope');void b.offsetWidth;b.classList.add('nope')}Sound.play('deny');toast(tt(n+'.err.energy',{c:r.cost,e:Math.floor(E.energy)}))};
let qlock=0;const qaBusy=()=>{const n=performance.now();if(n<qlock)return true;qlock=n+350;return false};  // rapid-tap guard: one activation per 350 ms
function clearHint(){if(!hm)return;clearTimeout(hm.t);hm.n.forEach(n=>n.classList.remove('hm'));if(hm.s)hm.s.classList.remove('hnt');if(hm.m)hm.m.remove();hm=null}
function doHint(){if(paused()||exec||dragId!==null||!$('#sh').hidden||qaBusy())return;Sound.init();clearHint();const k=E.canHint();
 if(!k.ok){if(k.reason==='energy')qaNeed('hint',k);else{Sound.play('deny');toast(t('hint.err.'+k.reason))}return}
 const h=E.hint();if(!h.ok){Sound.play('deny');toast(t('hint.err.'+h.reason));return}
 lastE=E.energy;snap('ACTIVE');draw(false);if(h.cost)qaFx('hint','-'+h.cost+' \u26A1');else qaFx('hint',t('qa.free'));
 const p=E.hand[h.i],n=[];p.cells.forEach(([y,x])=>{const c=cells[(h.r+y)*N+h.c+x];c.classList.add('hm');c.style.setProperty('--bp',BP[p.color]);n.push(c)});
 const sl=document.querySelectorAll('#hand .slot')[h.i];if(sl)sl.classList.add('hnt');
 const m=document.createElement('div');m.className='hmsg';m.textContent=h.reason==='clear'?tt('hint.clear',{n:h.lines}):t('hint.'+h.reason);$('#board').append(m);
 Sound.play('btn');buzz(8);hm={n,s:sl,m,t:setTimeout(clearHint,6000)}}
function doUndo(){if(paused()||exec||dragId!==null||!$('#sh').hidden||qaBusy())return;Sound.init();clearHint();const k=E.canUndo();
 if(!k.ok){if(k.reason==='energy')qaNeed('undo',k);else{Sound.play('deny');toast(t('undo.err.'+k.reason))}return}
 const u=E.undo();if(!u.ok)return;if(u.snap.meta)Object.assign(S.counters,u.snap.meta);$('#board').querySelectorAll('.cbn').forEach(x=>x.remove());
 Sound.play('btn');buzz(10);pg=null;lastC=E.combo;lastS=E.score;lastE=E.energy;snap('ACTIVE');draw(false);if(u.cost)qaFx('undo','-'+u.cost+' \u26A1');else qaFx('undo',t('qa.free'))}
$('#undo').addEventListener('click',doUndo);$('#hint').addEventListener('click',doHint);

// ---- Batch 06 panel: missions, statistics, achievements.
const pgEl=document.querySelector('#pgp'),pgB=document.querySelector('#pgb');let pgTab=0,pgMsg='';
let pgCat='daily',pgNew='';const PG_ICON={games:'🎮',done:'🏁',lines:'📏',c2:'🔗',c3:'⛓️',chain:'💎',doneScore:'👑',best:'🎯',double:'✌️',triple:'🔱',cleanU:'🛡️',cleanH:'👁️',mega:'🔥',ultra:'⚡',perfect:'✨',pb:'🏆',run:'📈'};
function pgCards(P,v,x){const all=pgMissions(P),cat=m=>m.cat||'daily',list=all.filter(m=>cat(m)===pgCat);let head='';
 if(pgCat==='weekly'){const wk=all.filter(m=>m.cat==='weekly'&&m.week===P.week.id),ms=pgWeekEnd(new Date())-Date.now(),h=Math.floor(ms/36e5);
  head=`<div class="wk"><span>${x('completed')} <bdi>${wk.filter(m=>m.value>=m.goal).length}/${wk.length}</bdi></span><span>${x('claimedW')} <bdi>${wk.filter(m=>m.claimed).reduce((a,m)=>a+m.reward,0)} ⚡</bdi></span><span>${x('s.pending')} <bdi>${v.pending} ⚡</bdi></span>${h<168?`<span>${x('left')} <bdi>${Math.floor(h/24)}${x('d')} ${h%24}${x('h')} ${Math.floor(ms/6e4)%60}${x('min')}</bdi></span>`:''}</div>`}
 return `<nav>${['daily','weekly','skill'].map(c=>`<button data-k="${c}" class="${c===pgCat?'on':''}">${x('c.'+c)}</button>`).join('')}</nav>${head}`+list.map(m=>`<article class="${m.state}${m.key===pgNew?' pop':''}"><i>${PG_ICON[m.stat]}</i><div><b>${x((m.id?'n.':'m.')+(m.id||m.stat))}</b>${m.id?`<p>${x('q.'+m.id)}</p>`:''}<progress max="${m.goal}" value="${Math.min(m.value,m.goal)}"></progress><small><bdi dir="ltr">${Math.min(m.value,m.goal)} / ${m.goal}</bdi> · ${x(m.reward<=20?'easy':m.reward<=25?'medium':m.reward<50?'hard':'special')} · ${x('st.'+m.state)}${m.fixed?' · '+x('past'):''}</small></div><button data-c="${m.key}" ${m.state!=='claimable'||E.over?'disabled':''}>${m.claimed?'✓':'<bdi dir="ltr">+'+m.reward+' ⚡</bdi>'}</button></article>`).join('')}
function pgDraw(){const P=pgSync(store,S.id,E),v=pgView(P),x=k=>t('pg.'+k),row=(n,a,g,btn='')=>`<div class="pr"><div><b>${n}</b><progress max="${g}" value="${Math.min(a,g)}"></progress><small dir="ltr">${Math.min(a,g)} / ${g}</small></div>${btn}</div>`;
 const body=pgTab===0?pgCards(P,v,x)
 :pgTab===1?['games','done','abandoned','best','avg','score','lines','top','double','triple','mega','ultra','chain','perfect','undos','paidUndos','hints','paidHints','earned','lineE','combo','perfectE','claimed','pending','spent'].map(k=>`<div class="pr"><span>${x('s.'+k)}</span><b>${v[k]}</b></div>`).join('')
 :PG_ACH.map(a=>row((P.ach[a.id]?'🏆 ':'🔒 ')+x('a.'+a.id),v[a.stat],a.goal,P.ach[a.id]?`<small>${P.ach[a.id]}</small>`:'')).join('');
 pgEl.innerHTML=`<header>${['missions','stats','ach'].map((k,i)=>`<button data-t="${i}" class="${i===pgTab?'on':''}">${x(k)}</button>`).join('')}<button data-x aria-label="close">✕</button></header><p role="status"><bdi dir="ltr">⚡ ${E.energy} / 100</bdi> ${pgMsg}</p>${v.pending?`<div class="pr"><span>${x('s.pending')}: <bdi>${v.pending} ⚡</bdi></span><button data-p ${E.energy>=100||E.over?'disabled':''}>${x('collect')}</button></div>`:''}${body}`}
pgB.onclick=()=>{if(!S)return;E.cancel();pgMsg='';pgEl.dir=lang==='ar'?'rtl':'ltr';pgEl.hidden=false;pgDraw()};
pgEl.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if('x' in d){pgEl.hidden=true;draw();return}if(d.k){pgCat=d.k;pgNew='';pgMsg=''}else if(d.t){pgTab=+d.t;pgMsg=''}else if(d.c||'p' in d){const r=d.c?pgClaim(store,S.id,E,d.c):pgCollect(store,S.id,E);if(r){pgNew=d.c||'';pgMsg=`· ${t('pg.got')} ${r.got}`+(r.pending?` · ${t('pg.s.pending')} ${r.pending}`:'');if(!ended)snap('ACTIVE')}}pgDraw()};
