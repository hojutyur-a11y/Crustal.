// Crystal FX v16: ONE canvas over the board. Fixed-size object POOLS (no per-effect allocation, no filter() garbage), one rAF loop that runs
// only while something is alive, quality-scaled caps (Quality.js), frozen while paused, cleared when the tab hides, off with Reduce Motion.
// Effects are cosmetic: they never read or change the Grid, score or input.
import {Quality} from '../systems/Quality.js';
import {Anim} from './Anim.js';
export const Fx=(()=>{
 const COL=[0,'#4aa8ff','#46e08a','#ffb13a','#b46bff','#ff5468','#3fe0e8'],GOLD=['#ffd75a','#ffe9a0','#fff6d0','#ffb13a'],GREEN=['#7dffb0','#46e08a','#c8ffd8'];
 const P=Array.from({length:160},()=>({on:0,x:0,y:0,vx:0,vy:0,g:0,r:0,vr:0,s:0,c:'',t:0,life:0,d:0,k:0}));
 const RG=Array.from({length:24},()=>({on:0,x:0,y:0,R:0,w:0,c:'',t:0,d:0,life:0}));
 const BM=Array.from({length:24},()=>({on:0,row:0,i:0,t:0,d:0,life:0,c:''}));
 const BZ=Array.from({length:24},()=>({on:0,ax:0,ay:0,bx:0,by:0,c:'',t:0,d:0,life:0}));
 let cv,ctx,W=0,H=0,run=false,last=0,nP=0,nR=0,nB=0,nZ=0,isPaused=()=>false,isReduced=()=>false;
 const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[(Math.random()*a.length)|0],cnt=n=>{const v=n*Quality.cfg.mult;return Math.floor(v)+(Math.random()<v%1?1:0)};
 const free=A=>{for(let i=0;i<A.length;i++)if(!A[i].on)return A[i];return null};
 const sp=(x,y,vx,vy,s,c,life,d,k,g)=>{if(nP>=Quality.cfg.cap)return;const p=free(P);if(!p)return;p.on=1;nP++;p.x=x;p.y=y;p.vx=vx;p.vy=vy;p.s=s;p.c=c;p.life=life;p.d=d;p.k=k;p.g=g;p.t=0;p.r=rnd(0,6);p.vr=rnd(-9,9)};
 const ring=(x,y,R,w,c,life,d)=>{const g=free(RG);if(!g)return;g.on=1;nR++;g.x=x;g.y=y;g.R=R;g.w=w;g.c=c;g.life=life;g.d=d||0;g.t=0};
 const beam=(row,i,life,c)=>{const b=free(BM);if(!b)return;b.on=1;nB++;b.row=row;b.i=i;b.life=life;b.d=.02;b.t=0;b.c=c||'190,255,230'};
 const bolt=(a,b,c,life,d)=>{const z=free(BZ);if(!z)return;z.on=1;nZ++;z.ax=a[0];z.ay=a[1];z.bx=b[0];z.by=b[1];z.c=c;z.life=life;z.d=d;z.t=0};
 const clearAll=()=>{[P,RG,BM,BZ].forEach(A=>A.forEach(o=>o.on=0));nP=nR=nB=nZ=0;if(ctx&&W)ctx.clearRect(0,0,W,H)};
 // V17 B03: the particle loop is a driver on the central Anim clock (one rAF for everything; Anim pause/time-scale apply; frozen, not lost, while paused)
 function frame(dt,raw){
  if(raw>0&&dt>0)Quality.report(raw);
  ctx.clearRect(0,0,W,H);const s=W/8,lite=!Quality.cfg.glow;ctx.globalCompositeOperation=lite?'source-over':'lighter';
  for(let i=0;i<BM.length;i++){const b=BM[i];if(!b.on)continue;b.d-=dt;if(b.d>0)continue;b.t+=dt;if(b.t>b.life){b.on=0;nB--;continue}
   const a=Math.sin(Math.PI*b.t/b.life);ctx.globalAlpha=a*.5;ctx.fillStyle='rgb('+b.c+')';
   if(b.row){ctx.fillRect(0,b.i*s+s*.18,W,s*.64);ctx.globalAlpha=a*.85;ctx.fillStyle='#fff';ctx.fillRect(0,b.i*s+s*.44,W,s*.12)}else{ctx.fillRect(b.i*s+s*.18,0,s*.64,H);ctx.globalAlpha=a*.85;ctx.fillStyle='#fff';ctx.fillRect(b.i*s+s*.44,0,s*.12,H)}}
  for(let i=0;i<RG.length;i++){const g=RG[i];if(!g.on)continue;g.d-=dt;if(g.d>0)continue;g.t+=dt;if(g.t>g.life){g.on=0;nR--;continue}
   const k=g.t/g.life;ctx.globalAlpha=(1-k)*.9;ctx.strokeStyle=g.c;ctx.lineWidth=Math.max(2,g.w*(1-k));ctx.beginPath();ctx.arc(g.x,g.y,g.R*(1-(1-k)*(1-k)),0,6.283);ctx.stroke()}
  ctx.lineCap='round';
  for(let i=0;i<BZ.length;i++){const g=BZ[i];if(!g.on)continue;g.d-=dt;if(g.d>0)continue;g.t+=dt;if(g.t>g.life){g.on=0;nZ--;continue}
   const k=g.t/g.life,q=Math.min(1,k*2.2);ctx.globalAlpha=Math.sin(Math.PI*k)*.95;ctx.strokeStyle=g.c;ctx.lineWidth=Math.max(2,s*.16);ctx.beginPath();ctx.moveTo(g.ax,g.ay);ctx.lineTo(g.ax+(g.bx-g.ax)*q,g.ay+(g.by-g.ay)*q);ctx.stroke()}
  ctx.globalCompositeOperation=lite?'source-over':'lighter';
  for(let i=0;i<P.length;i++){const p=P[i];if(!p.on)continue;p.d-=dt;if(p.d>0)continue;p.t+=dt;if(p.t>p.life){p.on=0;nP--;continue}
   p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const k=1-p.t/p.life;
   if(p.k){ctx.globalAlpha=Math.min(1,k*1.8);ctx.fillStyle=p.c;const z=p.s*(.5+k*.5);ctx.fillRect(p.x-z/2,p.y-z/2,z,z)}
   else{p.r+=p.vr*dt;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.r);ctx.globalAlpha=Math.min(1,k*1.6);ctx.fillStyle=p.c;ctx.beginPath();ctx.moveTo(0,-p.s);ctx.lineTo(p.s*.6,0);ctx.lineTo(0,p.s);ctx.lineTo(-p.s*.6,0);ctx.closePath();ctx.fill();ctx.fillStyle='#fff';ctx.globalAlpha*=.7;ctx.fillRect(-p.s*.12,-p.s*.5,p.s*.24,p.s*.5);ctx.restore()}}
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  if(nP||nR||nB||nZ)return true;run=false;ctx.clearRect(0,0,W,H);return false}
 const go=()=>{if(!run||!Anim.has('fx')){run=true;Anim.drive('fx',frame)}}; // re-registers if the driver was ever removed from outside
 const ok=()=>cv&&W&&!isReduced()&&Quality.level!=='off';
 if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{if(document.hidden)clearAll()});
 return{
  init(c,paused,reduced){cv=c;ctx=c.getContext('2d');isPaused=paused;isReduced=reduced},
  size(w,h){if(!cv||!w||!h)return;const d=Math.min(devicePixelRatio||1,2);if(w===W&&h===H&&cv.width===Math.round(w*d))return;W=w;H=h;cv.width=w*d;cv.height=h*d;ctx.setTransform(d,0,0,d,0,0)},
  clear:clearAll,
  wake(){if(nP||nR||nB||nZ)go()}, // V17 B01: called when Pause closes; continues the frozen effects

  // cells: [[r,c,colorIdx]], o: [row,col] origin (cascade starts here), rows/cols: cleared line indexes
  burst(cells,rows,cols,o){if(!ok())return;const s=W/8,multi=rows.length+cols.length>1,per=multi?3:2,dl=(r,c)=>Math.hypot(r-o[0],c-o[1])*.028;
   rows.forEach(i=>beam(1,i,multi?.5:.36));cols.forEach(i=>beam(0,i,multi?.5:.36));
   for(const[r,c,v]of cells){for(let k=cnt(per);k>0;k--){const a=rnd(0,6.283),q=rnd(70,multi?280:210);
    sp((c+.5)*s+rnd(-s*.3,s*.3),(r+.5)*s+rnd(-s*.3,s*.3),Math.cos(a)*q,Math.sin(a)*q-90,s*rnd(.1,multi?.24:.19),COL[v]||'#9cf',rnd(.4,multi?.9:.7),dl(r,c),0,520)}}
   // gold sparks streaming along every cleared line (reference: particles flying along the cleared row)
   const n=cnt(multi?12:9);
   rows.forEach(i=>{for(let k=0;k<n;k++){const x=rnd(0,W);sp(x,(i+.5)*s+rnd(-s*.25,s*.25),rnd(-170,170),rnd(-110,-15),s*rnd(.07,.14),pick(GOLD),rnd(.45,.95),Math.abs(x/W-o[1]/8)*.12,1,160)}});
   cols.forEach(i=>{for(let k=0;k<n;k++){const y=rnd(0,H);sp((i+.5)*s+rnd(-s*.25,s*.25),y,rnd(-110,110),rnd(-150,150),s*rnd(.07,.14),pick(GOLD),rnd(.45,.95),Math.abs(y/H-o[0]/8)*.12,1,120)}});
   go()},
  // placement: short shockwave + a few sparks at the piece centre (cells = [[r,c]])
  place(cells,col){if(!ok()||!cells.length)return;const s=W/8;let x=0,y=0;cells.forEach(([r,c])=>{x+=(c+.5)*s;y+=(r+.5)*s});x/=cells.length;y/=cells.length;
   ring(x,y,s*(1+Math.sqrt(cells.length)*.35),s*.14,COL[col]||'#9cf',.32);
   for(let k=cnt(6);k>0;k--){const[r,c]=pick(cells),a=rnd(0,6.283),q=rnd(50,130);sp((c+.5)*s,(r+.5)*s,Math.cos(a)*q,Math.sin(a)*q,s*rnd(.06,.11),'#fff',rnd(.25,.4),0,1,0)}go()},
  blast(r,c,cells){if(!ok())return;const s=W/8,x=(c+.5)*s,y=(r+.5)*s;ring(x,y,s*2.1,s*.3,'#7fe6ff',.45);ring(x,y,s*3,s*.18,'#e6fbff',.55,.07);this.burst(cells,[],[],[r,c]);go()},
  prism(cells){if(!ok())return;const s=W/8,Pp=cells.map(([r,c])=>[(c+.5)*s,(r+.5)*s]);for(let i=0;i<Pp.length;i++){const a=Pp[i],b=Pp[(i+1)%Pp.length];if(Pp.length>1)bolt(a,b,'#d9a8ff',.5,i*.05);ring(a[0],a[1],s*.9,s*.16,'#c58bff',.35,.3+i*.03)}this.burst(cells,[],[],[cells[0][0],cells[0][1]]);go()},
  wave(){if(!ok())return;ring(W/2,H/2,W*.75,W*.1,'#7dffb0',.7);ring(W/2,H/2,W*.55,W*.05,'#ffe27a',.6,.12);go()},
  // Combo: rings (purple x2-3 -> magenta x4 -> gold x5) + green/gold crystal motes rising from the board floor (reference video)
  combo(l){if(!ok()||l<2)return;const c=l>=5?'#ffd75a':l===4?'#ff8be8':'#b46bff';ring(W/2,H/2,W*(.35+.08*l),W*(.03+.015*l),c,.5);if(l>=5)ring(W/2,H/2,W*.8,W*.05,'#fff3b0',.7,.1);
   for(let k=cnt(5+4*l);k>0;k--)sp(rnd(0,W),H*rnd(.7,1),rnd(-25,25),-rnd(130,300),W/8*rnd(.06,.12),l>=4&&k%3===0?pick(GOLD):pick(GREEN),rnd(.7,1.2),rnd(0,.25),1,-20);go()},
  // Perfect Clear: gold/purple/cyan rings + shards over the whole board
  perfect(){if(!ok())return;const s=W/8;[['#ffd75a',.85,0],['#c58bff',.65,.1],['#7fe6ff',.5,.2]].forEach(([c,k,d])=>ring(W/2,H/2,W*k,s*.5,c,.8,d));
   const cols=['#ffd75a','#c58bff','#7fe6ff','#fff'];for(let k=cnt(60);k>0;k--){const a=Math.random()*6.283,q=120+Math.random()*260;sp(W/2+(Math.random()-.5)*W*.5,H/2+(Math.random()-.5)*H*.5,Math.cos(a)*q,Math.sin(a)*q-60,s*(.12+Math.random()*.14),cols[k%4],.7+Math.random()*.5,0,0,520)}go()},
  // New personal best: gold rings + rising gold motes
  record(){if(!ok())return;const s=W/8;ring(W/2,H*.3,W*.6,s*.3,'#ffd75a',.7);ring(W/2,H*.3,W*.4,s*.18,'#fff3b0',.6,.1);for(let k=cnt(26);k>0;k--)sp(rnd(0,W),H*rnd(.5,1),rnd(-30,30),-rnd(150,320),s*rnd(.07,.13),pick(GOLD),rnd(.8,1.3),rnd(0,.3),1,-30);go()},
  stats(){return{shards:nP,rings:nR,beams:nB,bolts:nZ,cap:Quality.cfg.cap,pool:P.length,running:run&&!isPaused()}},
  delay:(r,c,o)=>Math.hypot(r-o[0],c-o[1])*28
 }})();
