/* Pure game state engine; also available to the Node test harness. */
(function(root){
"use strict";
const LEVELS=typeof WORD_LEVELS!=="undefined"?WORD_LEVELS:require("./levels.js");
const INITIAL_COINS=80, HINT_COST=15, WORD_REWARD=10, BONUS_REWARD=3, LEVEL_REWARD=15;
function cells(level){
  const map=new Map();
  for(const p of level.placements){
    for(let i=0;i<p.word.length;i++){
      const r=p.row+(p.dir==="down"?i:0),c=p.col+(p.dir==="across"?i:0),key=r+","+c;
      if(map.has(key)&&map.get(key).letter!==p.word[i])throw Error("Conflicting crossword cell");
      if(!map.has(key))map.set(key,{key,row:r,col:c,letter:p.word[i],words:[]});
      map.get(key).words.push(p.word);
    }
  }
  return map;
}
function fresh(){return{version:1,level:0,coins:INITIAL_COINS,solved:[],hints:[],bonus:[],completed:0,totalWords:0,totalBonus:0,finished:false};}
function normalize(raw){
  if(!raw||raw.version!==1||!Number.isInteger(raw.level)||raw.level<0||raw.level>=LEVELS.length)return fresh();
  const lev=LEVELS[raw.level],grid=cells(lev);
  const set=(x,valid)=>Array.isArray(x)?[...new Set(x.filter(v=>valid.includes(v)))]:[];
  const finite=(x,max)=>Number.isInteger(x)&&x>=0?Math.min(x,max):0;
  const solved=set(raw.solved,lev.words),bonus=set(raw.bonus,lev.bonus),hints=set(raw.hints,[...grid.keys()]);
  const completed=Math.min(finite(raw.completed,LEVELS.length),raw.level+(solved.length===lev.words.length?1:0));
  return{version:1,level:raw.level,coins:finite(raw.coins,100000),solved,hints,bonus,completed,totalWords:finite(raw.totalWords,LEVELS.reduce((a,l)=>a+l.words.length,0)),totalBonus:finite(raw.totalBonus,1000),finished:raw.finished===true&&completed===LEVELS.length};
}
function revealed(state,cell){return cell.words.some(w=>state.solved.includes(w))||state.hints.includes(cell.key);}
function isComplete(state){return state.solved.length===LEVELS[state.level].words.length;}
function canForm(letters,word){let bag=letters.split("");for(const ch of word){const i=bag.indexOf(ch);if(i<0)return false;bag.splice(i,1);}return true;}
function submit(state,value){
  const word=String(value||"").trim().toUpperCase(),level=LEVELS[state.level];
  if(isComplete(state))return{type:"complete",message:"Level complete. Continue to the next puzzle."};
  if(word.length<2)return{type:"bad",message:"Connect at least two letters."};
  if(!/^[A-Z]+$/.test(word)||!canForm(level.letters,word))return{type:"bad",message:"Use each letter no more than once."};
  if(state.solved.includes(word)||state.bonus.includes(word))return{type:"duplicate",message:word+" is already found."};
  if(level.words.includes(word)){
    state.solved.push(word);state.totalWords++;state.coins+=WORD_REWARD;
    let complete=isComplete(state);
    if(complete){state.completed=Math.max(state.completed,state.level+1);state.coins+=LEVEL_REWARD;if(state.level===LEVELS.length-1)state.finished=true;}
    return{type:"word",word,complete,message:complete?"Level complete! +25 coins":word+" — wonderful! +10 coins"};
  }
  if(level.bonus.includes(word)&&!level.words.includes(word)){
    state.bonus.push(word);state.totalBonus++;state.coins+=BONUS_REWARD;
    return{type:"bonus",word,message:word+" — bonus word! +3 coins"};
  }
  return{type:"bad",word,message:word+" isn’t in this puzzle. Try another word."};
}
function hint(state){
  if(isComplete(state))return{type:"complete",message:"All words are found!"};
  if(state.coins<HINT_COST)return{type:"bad",message:"You need 15 coins for a hint."};
  const grid=cells(LEVELS[state.level]);
  // Reveal letters in an unsolved word, one at a time. Never charge for a fully revealed board.
  const p=LEVELS[state.level].placements.find(x=>!state.solved.includes(x.word)&&[...grid.values()].some(c=>c.words.includes(x.word)&&!revealed(state,c)));
  if(!p)return{type:"bad",message:"All letters are revealed. Read the board and submit the remaining words."};
  const c=[...grid.values()].find(x=>x.words.includes(p.word)&&!revealed(state,x));
  state.hints.push(c.key);state.coins-=HINT_COST;return{type:"hint",key:c.key,message:"A letter revealed! −15 coins"};
}
function next(state){if(!isComplete(state)||state.finished||state.level>=LEVELS.length-1)return false;state.level++;state.solved=[];state.hints=[];state.bonus=[];return true;}
function shuffle(letters,rng=Math.random){const a=letters.split("");for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}if(a.join("")===letters&&a.length>1)a.push(a.shift());return a.join("");}
const api={LEVELS,INITIAL_COINS,HINT_COST,WORD_REWARD,BONUS_REWARD,LEVEL_REWARD,cells,fresh,normalize,revealed,isComplete,canForm,submit,hint,next,shuffle};
if(typeof module==="object")module.exports=api;else root.WordEngine=api;
})(globalThis);
