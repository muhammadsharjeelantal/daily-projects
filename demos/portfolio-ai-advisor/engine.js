/* Browser port of src/scoring.py, portfolio.py, optimization.py. */
(function(root){
"use strict";
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const norm=(v)=>{const min=Math.min(...v),max=Math.max(...v);return v.map(x=>max-min<1e-12?.5:(x-min)/(max-min))};
const policies={low:[2.5,.22],medium:[1.2,.32],high:[.4,.5]};
function score(data,p){
 const rows=data.rows.filter(x=>!p.excluded.includes(x.sector));
 if(!rows.length)throw Error("All sectors are excluded. Select at least one sector.");
 const g=norm(rows.map(x=>x.avg_annual_growth)),v=norm(rows.map(x=>x.volatility)),d=norm(rows.map(x=>x.dividend_yield)),m=norm(rows.map(x=>x.momentum_1y)),r=norm(rows.map(x=>x.risk_score)),rare=norm(rows.map(x=>rows.filter(y=>y.sector===x.sector).length));
 return rows.map((x,i)=>{
   const sector=p.preferred.length?.5*(1-rare[i])+.5*Number(p.preferred.includes(x.sector)):1-rare[i];
   const factors=[30*g[i],20*(1-v[i]),15*d[i]*(p.dividend?1.5:1),20*sector,15*m[i]];
   const tilt=p.risk==="low"?1-.15*r[i]:p.risk==="high"?1+.10*g[i]-.05*(1-r[i]):1;
   return {...x,factors,score:Math.round(dot(factors,[1,1,1,1,1])*tilt*100)/100};
 }).sort((a,b)=>b.score-a.score);
}
function problem(data,p,rows){
 const idx=rows.map(r=>data.tickers.indexOf(r.ticker)),cov=idx.map(i=>idx.map(j=>data.cov[i][j])),ret=rows.map(r=>r.exp_annual_return),h=rows.map(r=>r.score),[aversion,cap]=policies[p.risk];
 function metrics(w){let variance=0;for(let i=0;i<w.length;i++)for(let j=0;j<w.length;j++)variance+=w[i]*cov[i][j]*w[j];
 const historicalReturn=dot(w,ret),vol=Math.sqrt(Math.max(0,variance)),div=1-dot(w,w),holdings=w.filter(v=>v>.01).length,sectors={};
 rows.forEach((r,i)=>{sectors[r.sector]=(sectors[r.sector]||0)+w[i]});
 const stockOver=w.reduce((a,x)=>a+Math.max(0,x-p.maxWeight),0),short=Math.max(0,p.minHoldings-holdings),volOver=Math.max(0,vol-cap),sectorOver=Math.max(0,Math.max(...Object.values(sectors))-.5);
 const quality=dot(w,h),penalty=5*stockOver+.1*short+3*volOver+2*sectorOver;
 const utility=historicalReturn-aversion*variance+.30*quality/100+.20*div+.50*(historicalReturn-p.target)-penalty;
 return{historicalReturn,vol,sharpe:vol<1e-9?0:(historicalReturn-.1)/vol,div,holdings,sectors,quality,utility,stockOver,short,volOver,sectorOver,cap,penalty};}
 return{metrics};
}
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
function initial(n,k,r){let w=Array.from({length:n},()=>r()),ids=w.map((_,i)=>i);for(let i=n-1;i>0;i--){let j=Math.floor(r()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}if(k<n)for(let i=k;i<n;i++)w[ids[i]]=0;let s=w.reduce((a,b)=>a+b,0);return w.map(x=>s>1e-12?x/s:1/n)}
function neighbour(w,r,step){const i=Math.floor(r()*w.length),j=Math.floor(r()*w.length);if(i===j)return w;let z=w.slice(),move=Math.min(z[i],r()*step);z[i]-=move;z[j]+=move;return z}
function compare(data,p){
 const rows=score(data,p),n=rows.length,pr=problem(data,p,rows),f=w=>pr.metrics(w).utility,k=Math.max(p.minHoldings,5);
 let r=rng(42),best=null,bestS=-Infinity,hc=[];
 for(let restart=0;restart<8;restart++){let w=initial(n,k,r),s=f(w);for(let i=0;i<500;i++){let cand=w,cs=s;for(let j=0;j<12;j++){let x=neighbour(w,r,.15),t=f(x);if(t>cs){cs=t;cand=x}}let improved=cs>s;w=cand;s=cs;hc.push(Math.max(bestS,s));if(!improved)break}if(s>bestS){best=w;bestS=s}}
 const hill={name:"Hill Climbing",weights:best,history:hc,metrics:pr.metrics(best)};
 r=rng(42);let w=initial(n,k,r),s=f(w),t=1;best=w;bestS=s;let sa=[bestS],cool=Math.pow(.001,1/12000);
 for(let i=0;i<12000;i++){let x=neighbour(w,r,.20),ns=f(x);if(ns>s||r()<Math.exp((ns-s)/Math.max(t,1e-9))){w=x;s=ns;if(s>bestS){best=w;bestS=s}}sa.push(bestS);t*=cool}
 const anneal={name:"Simulated Annealing",weights:best,history:sa,metrics:pr.metrics(best)};
 return {rows,hill,anneal,best:hill.metrics.utility>=anneal.metrics.utility?hill:anneal};
}
root.Helios={score,problem,compare};if(typeof module!=="undefined")module.exports=root.Helios;
})(globalThis);

