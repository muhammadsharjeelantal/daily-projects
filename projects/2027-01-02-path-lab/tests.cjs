"use strict";
const assert=require("node:assert/strict"),E=require("./engine.js"),algos=["bfs","dijkstra","astar"];
let checks=0;
function check(v,msg){assert.ok(v,msg);checks++;}
function validateRoute(map,r){if(!r.found){check(r.path.length===0&&r.cost===null&&r.steps===null,"unreachable result");return;}check(r.path[0]===map.start&&r.path.at(-1)===map.goal,"route endpoints");check(r.path.every((v,i)=>i===0||E.neighbors(map,r.path[i-1]).includes(v)),"route adjacency and walls");check(r.cost===r.path.slice(1).reduce((s,v)=>s+map.cells[v],0),"cost excludes start");check(r.steps===r.path.length-1,"steps");check(new Set(r.visited).size===r.visited.length,"unique visited nodes");}
const tiny=E.preset("tiny");
const a=E.solve(tiny,"bfs"),b=E.solve(tiny,"dijkstra"),c=E.solve(tiny,"astar");
check(a.steps===2&&a.cost===10,"BFS tiny weighted route");
check(b.steps===4&&b.cost===4,"Dijkstra tiny weighted route");
check(c.steps===4&&c.cost===4,"A* tiny weighted route");
for(const name of ["weighted","maze","tiny","blocked","blank"]){const map=E.preset(name);check(E.valid(map),name);const res=algos.map(alg=>E.solve(map,alg));res.forEach(r=>validateRoute(map,r));check(res[0].found===res[1].found&&res[1].found===res[2].found,"reachable agreement");check(res[1].cost===res[2].cost,"weighted optimum agreement");if(name==="blocked")check(res.every(x=>!x.found),"blocked preset");if(name==="blank")check(res.every(x=>x.steps===9&&x.cost===9),"blank preset");}
let seed=12345;function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
for(let k=0;k<100;k++){const m=E.create(7,9,0,62);for(let i=1;i<m.cells.length-1;i++){const x=random();m.cells[i]=x<.22?0:x<.48?5:x<.63?9:1;}const rs=algos.map(x=>E.solve(m,x));rs.forEach(r=>validateRoute(m,r));check(rs[0].found===rs[1].found&&rs[1].found===rs[2].found,"random reachability");check(rs[1].cost===rs[2].cost,"random A* agrees with Dijkstra");if(rs[0].found)check(rs[0].steps<=rs[1].steps,"BFS shortest moves");}
let m=E.preset("tiny");check(!E.paint(m,m.start,"wall"),"start protected");check(!E.paint(m,m.goal,"start"),"endpoints distinct");check(E.paint(m,4,"water")&&m.cells[4]===9,"paint");check(E.paint(m,4,"start")&&m.start===4&&m.cells[4]===1,"move start");check(E.valid(m),"valid after editing");check(E.valid(JSON.parse(JSON.stringify(m))),"persisted map valid");check(!E.valid({rows:2,cols:3,cells:[1],start:0,goal:2}),"invalid storage rejected");check(E.clone(m).cells!==m.cells,"clone independent");
console.log("PASS:",checks,"assertions; 5 presets, 100 deterministic random weighted boards, endpoint edits, path validity and persistence schema.");
console.log("Tiny weighted fixture: BFS 2 moves / cost 10; Dijkstra and A* 4 moves / cost 4.");
