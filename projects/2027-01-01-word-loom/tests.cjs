const assert=require("node:assert/strict"),E=require("./engine.js");
for(const l of E.LEVELS){
 const g=E.cells(l);assert.equal(new Set(l.words).size,l.words.length);assert.equal(l.placements.length,l.words.length);
 for(const w of l.words.concat(l.bonus))assert(E.canForm(l.letters,w),w);
 for(const c of g.values()){assert(c.row>=0&&c.row<l.rows&&c.col>=0&&c.col<l.cols);assert(c.words.length>=1&&c.words.length<=2);}
 // All words must have a crossing in the connected board.
 const visited=new Set([l.words[0]]);for(let i=0;i<l.words.length;i++)for(const c of g.values())if(c.words.some(w=>visited.has(w)))c.words.forEach(w=>visited.add(w));
 assert.equal(visited.size,l.words.length,l.title);
}
let s=E.fresh();
assert.equal(E.submit(s,"BOGUS").type,"bad");assert.equal(s.coins,80);
assert.equal(E.submit(s,"TAB").type,"bonus");assert.equal(s.coins,83);
assert.equal(E.submit(s,"TAB").type,"duplicate");
assert.equal(E.hint(s).type,"hint");assert.equal(s.coins,68);assert.equal(s.hints.length,1);
assert.equal(E.submit(s,"BEAT").type,"word");assert.equal(s.coins,78);
assert.equal(E.submit(s,"BEAT").type,"duplicate");assert.equal(s.solved.length,1);
assert(E.LEVELS[0].words.every(w=>E.canForm(E.LEVELS[0].letters,w)));
for(let i=0;i<E.LEVELS.length;i++){
 for(const w of E.LEVELS[i].words)if(!s.solved.includes(w))assert.equal(E.submit(s,w).type,"word");
 assert(E.isComplete(s));assert.equal(s.completed,i+1);
 const restored=E.normalize(JSON.parse(JSON.stringify(s)));assert.deepEqual(restored,s);
 if(i<E.LEVELS.length-1)assert(E.next(s));else assert(s.finished);
}
assert.equal(s.totalWords,90);assert(!E.next(s));assert.equal(E.normalize(null).coins,80);
for(const l of E.LEVELS){let sh=E.shuffle(l.letters,()=>.5);assert.equal([...sh].sort().join(""),[...l.letters].sort().join(""));assert.notEqual(sh,l.letters);}
const broke=E.fresh();broke.coins=0;assert.equal(E.hint(broke).type,"bad");
console.log("PASS: 15 connected puzzles, 90 words, bonus coins, hints, validation, storage, progression, shuffle, all-level completion.");
