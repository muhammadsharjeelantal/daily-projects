(function(){
"use strict";
const E=window.WordEngine,$=id=>document.getElementById(id),key="word-loom-v1";
let state=E.fresh();
try{state=E.normalize(JSON.parse(localStorage.getItem(key)));}catch(_){}
let wheel=E.LEVELS[state.level].letters,selected=[],pointer=null;
const board=$("board"),dial=$("dial"),buttons=$("letterButtons"),feedback=$("feedback"),trace=$("path");
const current=()=>E.LEVELS[state.level];
function save(){try{localStorage.setItem(key,JSON.stringify(state));}catch(_){}}
function notify(text,type=""){feedback.textContent=text;feedback.className="feedback "+type;}
function selectionWord(){return selected.map(i=>wheel[i]).join("");}
function renderSelection(){
  $("selection").textContent=selectionWord()||"—";
  buttons.querySelectorAll(".letter").forEach((b,i)=>{b.classList.toggle("selected",selected.includes(i));b.setAttribute("aria-pressed",String(selected.includes(i)));});
  const pts=selected.map(i=>position(i));
  if(pointer?.dragging&&pointer.point&&pts.length)pts.push(pointer.point);
  trace.setAttribute("points",pts.map(p=>p.x+","+p.y).join(" "));
  $("submitWord").disabled=selected.length<2||E.isComplete(state);
}
function position(i){const angle=(i/wheel.length)*Math.PI*2-Math.PI/2;return{x:50+32*Math.cos(angle),y:50+32*Math.sin(angle)};}
function renderWheel(){
  buttons.replaceChildren();
  [...wheel].forEach((ch,i)=>{
    const b=document.createElement("button"),p=position(i);
    b.type="button";b.className="letter";b.textContent=ch;b.dataset.index=i;b.style.left=p.x+"%";b.style.top=p.y+"%";
    b.setAttribute("aria-label","Letter "+ch);b.setAttribute("aria-pressed","false");
    // Keyboard-generated click on a focused button. Pointer taps are handled by the dial.
    b.addEventListener("click",e=>{if(e.detail===0){append(i);renderSelection();}});
    buttons.append(b);
  });
  renderSelection();
}
function renderBoard(freshKeys=[]){
  const level=current(),grid=E.cells(level);board.style.setProperty("--cols",level.cols);
  board.replaceChildren();
  for(let r=0;r<level.rows;r++)for(let c=0;c<level.cols;c++){
    const el=document.createElement("div"),data=grid.get(r+","+c);
    el.className="tile";el.setAttribute("role","gridcell");
    if(!data){el.classList.add("empty");el.setAttribute("aria-hidden","true");}
    else if(E.revealed(state,data)){
      el.classList.add(data.words.some(w=>state.solved.includes(w))?"revealed":"hinted");
      el.textContent=data.letter;el.setAttribute("aria-label",data.letter);
      if(freshKeys.includes(data.key))el.classList.add("fresh");
    }else el.setAttribute("aria-label","Hidden letter");
    board.append(el);
  }
}
function renderStats(){
 const level=current(),done=E.isComplete(state);
 $("coins").textContent=state.coins;
 $("completed").textContent=state.completed+" / "+E.LEVELS.length;
 $("levelLabel").textContent="LEVEL "+String(state.level+1).padStart(2,"0")+" / "+E.LEVELS.length;
 $("levelTitle").textContent=level.title;
 $("wordProgress").textContent=state.solved.length+" / "+level.words.length+" words";
 $("progressFill").style.width=(state.solved.length/level.words.length*100)+"%";
 document.querySelector(".progress").setAttribute("aria-valuemax",level.words.length);
 document.querySelector(".progress").setAttribute("aria-valuenow",state.solved.length);
 $("bonusCount").textContent="✦ "+state.bonus.length+" bonus "+(state.bonus.length===1?"word":"words");
 $("hint").disabled=done||state.coins<E.HINT_COST;
 $("shuffle").disabled=done;$("complete").hidden=!done;
 $("boardMessage").textContent=done?(state.finished?"Every puzzle is complete!":"Nice work! Ready for the next puzzle?"):"Connect the letters to uncover hidden words.";
 $("completeTitle").textContent=state.finished?"Word master!":"Beautifully woven!";
 $("completeText").textContent=state.finished?"All 15 levels complete!":"Level complete. +15 coins";
 $("next").textContent=state.finished?"Play again":"Next level ›";
 renderSelection();
}
function renderAll(){renderBoard();renderWheel();renderStats();}
function append(i){
 if(E.isComplete(state))return;
 if(selected.length>1&&selected[selected.length-2]===i){selected.pop();return;}
 if(!selected.includes(i))selected.push(i);
}
function clearSelection(){selected=[];renderSelection();}
function submit(){
 const before=E.cells(current());const oldKeys=[...before.values()].filter(c=>E.revealed(state,c)).map(c=>c.key),word=selectionWord();
 if(!word)return;
 const r=E.submit(state,word);selected=[];save();renderStats();
 const newKeys=[...before.values()].filter(c=>E.revealed(state,c)&&!oldKeys.includes(c.key)).map(c=>c.key);
 if(r.type==="word")renderBoard(newKeys);
 notify(r.message,r.type==="word"||r.type==="bonus"?"good":r.type==="bad"?"bad":"");
}
function pointerPoint(e){const r=dial.getBoundingClientRect();return{x:100*(e.clientX-r.left)/r.width,y:100*(e.clientY-r.top)/r.height};}
function nearest(e){
 const p=pointerPoint(e);let best=-1,dist=Infinity;
 const r=dial.getBoundingClientRect();
 for(let i=0;i<wheel.length;i++){const v=position(i),d=Math.hypot((v.x-p.x)*r.width/100,(v.y-p.y)*r.height/100);if(d<dist){dist=d;best=i;}}
 return dist<=r.width*.12?best:-1;
}
dial.addEventListener("pointerdown",e=>{
 const b=e.target.closest(".letter");if(!b||E.isComplete(state)||e.button!==0)return;
 pointer={id:e.pointerId,start:Number(b.dataset.index),x:e.clientX,y:e.clientY,dragging:false,point:null};
 dial.setPointerCapture(e.pointerId);e.preventDefault();
});
dial.addEventListener("pointermove",e=>{
 if(!pointer||pointer.id!==e.pointerId)return;
 if(!pointer.dragging&&Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>8){pointer.dragging=true;selected=[pointer.start];}
 if(pointer.dragging){const i=nearest(e);if(i>=0)append(i);pointer.point=pointerPoint(e);renderSelection();}
});
dial.addEventListener("pointerup",e=>{
 if(!pointer||pointer.id!==e.pointerId)return;
 const p=pointer;
 if(p.dragging){const i=nearest(e);if(i>=0)append(i);pointer=null;renderSelection();if(selected.length>=2)submit();}
 else{pointer=null;append(p.start);renderSelection();}
 if(dial.hasPointerCapture(e.pointerId))dial.releasePointerCapture(e.pointerId);
});
dial.addEventListener("pointercancel",()=>{pointer=null;clearSelection();});
$("submitWord").addEventListener("click",submit);
$("clear").addEventListener("click",()=>{clearSelection();notify("Selection cleared.");});
$("shuffle").addEventListener("click",()=>{wheel=E.shuffle(wheel);selected=[];renderWheel();notify("Letters shuffled!");});
$("hint").addEventListener("click",()=>{
 const r=E.hint(state);save();renderStats();if(r.type==="hint")renderBoard([r.key]);notify(r.message,r.type==="hint"?"good":"bad");
});
$("next").addEventListener("click",()=>{
 if(state.finished){$("resetDialog").showModal();return;}
 if(E.next(state)){wheel=current().letters;selected=[];save();renderAll();notify("New puzzle! You can do it.");}
});
$("help").addEventListener("click",()=>$("helpDialog").showModal());
$("closeHelp").addEventListener("click",()=>$("helpDialog").close());
$("reset").addEventListener("click",()=>$("resetDialog").showModal());
$("cancelReset").addEventListener("click",()=>$("resetDialog").close());
$("confirmReset").addEventListener("click",()=>{state=E.fresh();wheel=current().letters;selected=[];save();renderAll();$("resetDialog").close();notify("A fresh start!");});
$("selection").addEventListener("keydown",e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||$("helpDialog").open||$("resetDialog").open||E.isComplete(state))return;
 if(e.key==="Enter"&&selected.length>=2){e.preventDefault();submit();}
 else if(e.key==="Backspace"){e.preventDefault();selected.pop();renderSelection();}
 else if(e.key==="Escape"){clearSelection();}
 else if(/^[a-z]$/i.test(e.key)&&!e.repeat){const i=[...wheel].findIndex((v,n)=>v===e.key.toUpperCase()&&!selected.includes(n));if(i>=0){e.preventDefault();selected.push(i);renderSelection();}}
});
renderAll();notify(E.isComplete(state)?"Puzzle completed!":"Find your first word!");
})();
