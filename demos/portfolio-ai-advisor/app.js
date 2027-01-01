"use strict";
const $=id=>document.getElementById(id),data=globalThis.HELIOS_DATA,pct=v=>(v*100).toFixed(1)+"%",money=v=>Math.round(v).toLocaleString("en-PK");
const sectors=[...new Set(data.rows.map(x=>x.sector))].sort();
for(const [i,s] of sectors.entries()){$("sectors").insertAdjacentHTML("beforeend",'<div><span>'+s.replace(/&/g,"&amp;")+'</span><label><input type="checkbox" id="p'+i+'">Prefer</label><label><input type="checkbox" id="e'+i+'">Exclude</label></div>')}
function profile(){return{amount:Number($("amount").value),target:Number($("target").value)/100,risk:$("risk").value,maxWeight:Number($("maxWeight").value)/100,minHoldings:Number($("minHoldings").value),dividend:$("dividend").checked,preferred:sectors.filter((s,i)=>$("p"+i).checked),excluded:sectors.filter((s,i)=>$("e"+i).checked)}}
const bar=v=>'<div class="bar"><span style="width:'+Math.min(100,Math.max(0,v*100))+'%"></span></div>';
function render(x,p){
 const best=x.best,m=best.metrics; 
 $("metrics").innerHTML=[["Historical return input",pct(m.historicalReturn),"Target "+pct(p.target)],["Annual volatility",pct(m.vol),"Soft cap "+pct(m.cap)],["Sharpe-style ratio",m.sharpe.toFixed(2),"Assumed risk-free rate 10%"],["Holdings > 1%",m.holdings,"Diversification "+m.div.toFixed(2)]].map(t=>'<div><span>'+t[0]+'</span><strong>'+t[1]+'</strong><span>'+t[2]+'</span></div>').join("");
 $("comparison").innerHTML='<div class="compare">'+[x.hill,x.anneal].map(y=>'<div><b class="'+(y===best?"winner":"")+'">'+y.name+(y===best?" · higher utility":"")+'</b>Utility '+y.metrics.utility.toFixed(4)+'<br>Historical return input '+pct(y.metrics.historicalReturn)+'<br>Volatility '+pct(y.metrics.vol)+'<br>Penalty '+y.metrics.penalty.toFixed(4)+'</div>').join("")+'</div>';
 const histories=[x.hill.history,x.anneal.history],colors=["#78baf9","#68e2ae"],min=Math.min(...histories.flat()),max=Math.max(...histories.flat()),range=max-min||1;
 let svg='<text x="8" y="17" fill="#a3b6c2" font-size="11">Utility</text>';
 for(let i=0;i<4;i++){let yy=25+i*45;svg+='<path d="M55 '+yy+'H625" stroke="#294050"/><text x="5" y="'+(yy+4)+'" fill="#a3b6c2" font-size="11">'+(max-range*i/3).toFixed(2)+'</text>'}
 histories.forEach((h,k)=>{let count=Math.min(220,h.length),points=[];for(let i=0;i<count;i++){let v=h[Math.round(i/(count-1||1)*(h.length-1))];points.push((55+i/(count-1||1)*570).toFixed(2)+","+(25+(max-v)/range*135).toFixed(2))}svg+='<polyline points="'+points.join(" ")+'" fill="none" stroke="'+colors[k]+'" stroke-width="2.5"/>'});
 svg+='<text x="55" y="187" fill="#a3b6c2" font-size="11">0% search progress</text><text x="520" y="187" fill="#a3b6c2" font-size="11">100%</text>';$("chart").innerHTML=svg;
 const messages=[];if(m.stockOver>1e-8)messages.push("Stock-weight cap exceeded");if(m.short)messages.push("Minimum holdings shortfall");if(m.volOver>1e-8)messages.push("Volatility above cap");if(m.sectorOver>1e-8)messages.push("Sector share above 50%");$("allocation-note").textContent=best.name+" produced the higher objective in this run. "+(messages.length?"Soft-constraint warnings: "+messages.join("; ")+".":"All four soft constraints met in this run.")+" Historical return input "+(m.historicalReturn>=p.target?"meets":"is below")+" the selected target.";
 $("allocation").innerHTML=x.rows.map((row,i)=>({row,w:best.weights[i]})).sort((a,b)=>b.w-a.w).filter(a=>a.w>1e-8).map(a=>'<tr><td><b>'+a.row.ticker+'</b><small>'+a.row.company+'</small></td><td>'+pct(a.w)+bar(a.w)+'</td><td>'+money(a.w*p.amount)+'</td></tr>').join("");
 $("mix").innerHTML=Object.entries(m.sectors).filter(([,w])=>w>1e-8).sort((a,b)=>b[1]-a[1]).map(([s,w])=>'<div><span>'+s+'</span>'+bar(w)+'<span>'+pct(w)+'</span></div>').join("");
 $("ranking").innerHTML=x.rows.map(r=>'<tr><td><b>'+r.ticker+'</b></td><td>'+r.sector+'</td><td>'+r.score.toFixed(2)+bar(r.score/100)+'</td><td>'+pct(r.exp_annual_return)+'</td><td>'+pct(r.volatility)+'</td></tr>').join("");
 $("status").className="";$("status").textContent="Simulation complete · "+x.rows.length+" eligible historical companies · PKR "+money(p.amount)+" hypothetical budget";$("output").hidden=false;
}
function run(){if(!$("profile").reportValidity())return;const p=profile();$("run").disabled=true;$("status").className="";$("status").textContent="Running both optimization strategies…";$("output").hidden=true;setTimeout(()=>{try{render(Helios.compare(data,p),p)}catch(e){$("status").textContent=e.message;$("status").className="error"}finally{$("run").disabled=false}},30)}
$("profile").addEventListener("submit",e=>{e.preventDefault();run()});$("profile").addEventListener("reset",()=>setTimeout(run,0));run();

