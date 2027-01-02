/* Path Lab: independent, deterministic, four-neighbor graph search engine. */
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.PathEngine=api;})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
const WALL=0,PLAIN=1,MUD=5,WATER=9;
function valid(map){return !!map&&Number.isInteger(map.rows)&&Number.isInteger(map.cols)&&map.rows>=2&&map.cols>=2&&map.rows<=20&&map.cols<=25&&Array.isArray(map.cells)&&map.cells.length===map.rows*map.cols&&map.cells.every(v=>[WALL,PLAIN,MUD,WATER].includes(v))&&Number.isInteger(map.start)&&Number.isInteger(map.goal)&&map.start>=0&&map.goal>=0&&map.start<map.cells.length&&map.goal<map.cells.length&&map.start!==map.goal&&map.cells[map.start]===PLAIN&&map.cells[map.goal]===PLAIN;}
function create(rows=10,cols=14,start=4*14+2,goal=4*14+11){const map={rows,cols,cells:Array(rows*cols).fill(PLAIN),start,goal};if(!valid(map))throw new Error("Invalid map");return map;}
function clone(map){return {rows:map.rows,cols:map.cols,cells:map.cells.slice(),start:map.start,goal:map.goal};}
function neighbors(map,i){const r=Math.floor(i/map.cols),c=i%map.cols,arr=[];if(c<map.cols-1)arr.push(i+1);if(r<map.rows-1)arr.push(i+map.cols);if(c>0)arr.push(i-1);if(r>0)arr.push(i-map.cols);return arr.filter(n=>map.cells[n]!==WALL);}
function heuristic(map,i){return Math.abs(Math.floor(i/map.cols)-Math.floor(map.goal/map.cols))+Math.abs(i%map.cols-map.goal%map.cols);}
class MinHeap{
  constructor(){this.items=[];}
  less(a,b){return a.priority<b.priority||(a.priority===b.priority&&a.order<b.order);}
  push(x){const a=this.items;a.push(x);let i=a.length-1;while(i>0){let p=(i-1)>>1;if(!this.less(a[i],a[p]))break;[a[i],a[p]]=[a[p],a[i]];i=p;}}
  pop(){const a=this.items,top=a[0],tail=a.pop();if(a.length){a[0]=tail;let i=0;for(;;){let l=i*2+1,r=l+1,b=i;if(l<a.length&&this.less(a[l],a[b]))b=l;if(r<a.length&&this.less(a[r],a[b]))b=r;if(b===i)break;[a[i],a[b]]=[a[b],a[i]];i=b;}}return top;}
  get length(){return this.items.length;}
}
function result(map,algo,parent,order,dist){let path=[];if(order.includes(map.goal)){for(let i=map.goal;i!==-1;i=parent[i])path.push(i);path.reverse();}return{algorithm:algo,found:path.length>0,path,visited:order,steps:path.length?path.length-1:null,cost:path.length?path.slice(1).reduce((sum,n)=>sum+map.cells[n],0):null};}
function solve(map,algo){if(!valid(map))throw new Error("Invalid map");if(!["bfs","dijkstra","astar"].includes(algo))throw new Error("Unknown algorithm");const n=map.cells.length,parent=Array(n).fill(-1),dist=Array(n).fill(Infinity),order=[],settled=Array(n).fill(false);dist[map.start]=0;
  if(algo==="bfs"){const q=[map.start];for(let h=0;h<q.length;h++){const i=q[h];order.push(i);if(i===map.goal)break;for(const v of neighbors(map,i)){if(dist[v]!==Infinity)continue;dist[v]=dist[i]+1;parent[v]=i;q.push(v);}}return result(map,algo,parent,order,dist);}
  const heap=new MinHeap();let count=0;heap.push({i:map.start,cost:0,priority:algo==="astar"?heuristic(map,map.start):0,order:count++});
  while(heap.length){const x=heap.pop(),i=x.i;if(settled[i]||x.cost!==dist[i])continue;settled[i]=true;order.push(i);if(i===map.goal)break;for(const v of neighbors(map,i)){if(settled[v])continue;const g=dist[i]+map.cells[v];if(g>=dist[v])continue;dist[v]=g;parent[v]=i;heap.push({i:v,cost:g,priority:g+(algo==="astar"?heuristic(map,v):0),order:count++});}}
  return result(map,algo,parent,order,dist);
}
function preset(name){if(name==="tiny"){const m=create(2,3,0,2);m.cells[1]=WATER;return m;}const m=create();if(name==="blank")return m;if(name==="weighted"){for(let c=3;c<=10;c++)m.cells[4*m.cols+c]=MUD;for(let c=6;c<=8;c++)m.cells[3*m.cols+c]=WATER;return m;}
if(name==="maze"){for(const c of [4,7,10])for(let r=0;r<m.rows;r++)if(r!==(c===7?2:7))m.cells[r*m.cols+c]=WALL;for(let c=1;c<4;c++)m.cells[2*m.cols+c]=MUD;return m;}if(name==="blocked"){for(let r=0;r<m.rows;r++)m.cells[r*m.cols+7]=WALL;return m;}throw new Error("Unknown preset");}
function paint(map,index,tool){if(!valid(map)||!Number.isInteger(index)||index<0||index>=map.cells.length)return false;const old=map.cells[index];if(tool==="start"||tool==="goal"){if(index===map[tool]||index===map[tool==="start"?"goal":"start"])return false;map[tool]=index;map.cells[index]=PLAIN;return true;}if(index===map.start||index===map.goal)return false;const values={wall:WALL,mud:MUD,water:WATER,erase:PLAIN};if(!(tool in values)||old===values[tool])return false;map.cells[index]=values[tool];return true;}
return {WALL,PLAIN,MUD,WATER,valid,create,clone,neighbors,heuristic,solve,preset,paint};
});
