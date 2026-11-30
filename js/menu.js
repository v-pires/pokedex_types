/* js/menu.js — the Pokédex menu: game list, option buttons, D-pad / keyboard, LCD text, launching a game. */

/* menu: the Pokédex. right = game list + option buttons, left = screen that plays a scene for the selected game */
const MENU=[ // [id, icon, title, lcd text, colour, category, scope]
 ["t","🔴","Guess the types","Pick the types of any Pokémon. How many can you get?","#e53935","QUIZ","ALL GENS"],
 ["s","❔","Who’s that Pokémon?","Name it from its shadow, just like in the anime!","#3b82f6","QUIZ","ALL GENS"],
 ["c","🎮","Classic Gen 1","The original 151, drawn in 16-bit pixel art.","#306230","QUIZ","GEN 1"],
 ["cry","🔊","Who’s that cry?","Listen to the cry and name the Pokémon.","#f08030","MINI-GAME","ALL GENS"],
 ["evo","🧬","Evolution chain","Who evolves into who? Test your Pokédex.","#78c850","MINI-GAME","EVOLUTION"],
 ["mem","🃏","Memory match","Flip the cards and find all the pairs.","#a040a0","MINI-GAME","GEN 1"],
 ["dle","📅","Pokédle (daily)","One mystery Pokémon a day. You get 8 guesses.","#facc15","MINI-GAME","DAILY"]];
const OPT=g=>g==="mem"?[["8 pairs",8,"8"],["12 pairs",12,"12"]]:g==="dle"?[["Play today’s",1,"GO"]]:[["10 questions",10,"10"],["20 questions",20,"20"],["Survival",0,"💀"]];
let mg="t",oi=0,sNow="",lt=0,lcdNow="";
const gIdx=()=>MENU.findIndex(m=>m[0]===mg);
function infoRows(g){const b=k=>BEST[g+k]||0,pc=(l,k)=>[l,b(k)?Math.round(b(k))+"%":"—",b(k),"#e53935"];
 if(g==="mem")return[8,12].map((n,i)=>[n+" pairs",BEST["mem"+n]?BEST["mem"+n]+" moves":"—",BEST["mem"+n]?n/BEST["mem"+n]*100:0,["#e53935","#f0a800"][i]]);
 if(g==="dle"){const T=store.get("dle",null),on=T&&T.day===dleDay();return[["Today",!on?"—":T.done===1?"Solved "+T.g.length+"/8":T.done?"Missed":T.g.length+"/8 tries",!on?0:T.done===1?100:T.g.length*12.5,"#22a55a"]]}
 return[pc("Best 10",10),pc("Best 20",20),["Survival",b(0)?b(0)+" in a row":"—",Math.min(100,b(0)*100/30),"#facc15"]]}
function lcdType(t){if(t===lcdNow)return;lcdNow=t;clearInterval(lt);const e=$("lcd");if(!fx()){e.textContent=t;return}let k=0;e.textContent="";lt=setInterval(()=>{e.textContent=t.slice(0,++k);if(k>=t.length)clearInterval(lt)},22)}
function menu(){const [g,,,d,c,cat,scope]=MENU[gIdx()],ops=OPT(g);oi=Math.min(oi,ops.length-1);

 const fa=document.activeElement,fl=[...$("glist").children].indexOf(fa),fo=[...$("gopts").children].indexOf(fa);   // keep keyboard focus across re-renders
 const L=$("glist");L.textContent="";MENU.forEach(([g2,ic,t2])=>{const b=mk("button","gi"+(g2===g?" on":""));b.setAttribute("aria-pressed",g2===g);b.append(mk("span","gic",ic),mk("span",null,t2));b.onclick=()=>{mg=g2;oi=0;menu()};L.append(b)});
 const O=$("gopts");O.textContent="";for(let k=0;k<10;k++){const o=ops[k],b=mk("button","ob"+(o&&k===oi?" on":""),o?o[2]:"");if(o){b.title=o[0];b.setAttribute("aria-label",o[0]);b.onclick=()=>launch(g,o[1])}else b.disabled=true;O.append(b)}
 const T=$("gtags");T.textContent="";[[cat,c],[scope,"#3d7dd8"]].forEach(([x,col])=>{const b=mk("b",null,x);b.style.background=col;T.append(b)});
 const B=$("gbars");B.textContent="";infoRows(g).forEach(([l,txt,pct,col])=>{const r=mk("div","st"),bar=mk("div","sb"),f=mk("i");f.style.cssText="width:"+Math.min(100,pct)+"%;background:"+col;bar.append(f,mk("b",null,txt));r.append(mk("span",null,l),bar);B.append(r)});
 if(fl>=0)L.querySelector(".gi.on").focus();if(fo>=0)O.children[fo].focus();
 lcdType(d);const n=Object.values(PD).filter(x=>x.c>0).length;$("minfo").textContent="Caught "+n+" / 1025";$("mbar").style.width=n/1025*100+"%";
 if(sNow!==g){sNow=g;scenePlay(g)}}
const step=d=>{mg=MENU[(gIdx()+d+MENU.length)%MENU.length][0];oi=0;menu()},ostep=d=>{const n=OPT(mg).length;oi=(oi+d+n)%n;menu()},playSel=()=>launch(mg,OPT(mg)[oi][1]);
function launch(g,n){Object.assign(LAST,{g,n});wipe(()=>g==="mem"?memStart(n):g==="dle"?dleStart():quizStart(g,n))}
