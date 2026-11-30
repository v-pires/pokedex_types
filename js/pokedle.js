/* js/pokedle.js — Pokédle: one mystery Pokémon per day, 8 guesses. */

const dleDay=()=>new Date().toISOString().slice(0,10);
const dleTarget=d=>{let h=7;for(const c of d)h=(h*31+c.charCodeAt(0))>>>0;return D[h%D.length]};
let DL;
function dleCells(g,T){const ty=j=>{const x=g.t[j];return[x?TY[x][0].slice(0,3).toUpperCase():"—",x===T.t[j]?"ok":x&&T.t.includes(x)?"mid":"no"]},
 nm=(a,b,f)=>[f(a)+(a===b?"":b>a?"▲":"▼"),a===b?"ok":"no"];
 return[ty(0),ty(1),nm(gen(g.i),gen(T.i),String),nm(stage(g.i),stage(T.i),x=>"S"+x),nm(HT[g.i-1],HT[T.i-1],x=>x/10+"m"),nm(WT[g.i-1],WT[T.i-1],x=>x/10+"kg")]}
function dleStart(){const day=dleDay();DL=store.get("dle",null);if(!DL||DL.day!==day)DL={day,g:[],done:0};show("dle");dleRender()}
function dleRender(){const T=dleTarget(DL.day),b=$("dleb");b.textContent="";
 ["","T1","T2","GEN","STG","HT","WT"].forEach(h=>b.append(mk("div","h",h)));
 DL.g.forEach(i=>{const p=D[i-1],im=mk("img");im.src=art(i);im.alt=p.n;im.title=p.n;b.append(im);dleCells(p,T).forEach(([x,c],k)=>{const e=mk("div",c,x);e.style.animationDelay=k*90+"ms";b.append(e)})});
 $("dlc").textContent=DL.done?"":"Guess "+(DL.g.length+1)+"/8";$("dlin").classList.toggle("hide",!!DL.done);$("dlf").classList.toggle("hide",!DL.done);
 if(DL.done){$("dlimg").src=art(T.i);$("dlm").textContent=DL.done===1?"You got it in "+DL.g.length+"/8! It’s "+T.n.toUpperCase()+".":"Out of guesses! It was "+T.n.toUpperCase()+". Try again tomorrow!"}}
function dleGuess(){if(DL.done)return;const v=$("dli").value.trim().toLowerCase(),p=D.find(x=>x.n.toLowerCase()===v);
 if(!p)return toast("Pick a name from the list");if(DL.g.includes(p.i))return toast("Already guessed");
 DL.g.push(p.i);const T=dleTarget(DL.day);if(p.i===T.i)DL.done=1;else if(DL.g.length>=8)DL.done=2;
 store.set("dle",DL);$("dli").value="";
 if(DL.done){rec(T.i,DL.done===1);sfx(DL.done===1?"success":"failure")}else sfx("pin");dleRender()}
async function share(text){try{if(navigator.share){await navigator.share({text});return}}catch(e){if(e.name==="AbortError")return}
 try{await navigator.clipboard.writeText(text);toast("Copied to clipboard!")}catch(e){toast("Take a screenshot to share!")}}
const dleShare=()=>{const T=dleTarget(DL.day),E={ok:"🟩",mid:"🟨",no:"🟥"};share("Pokédle "+DL.day+" "+(DL.done===1?DL.g.length:"X")+"/8\n"+DL.g.map(i=>dleCells(D[i-1],T).map(c=>E[c[1]]).join("")).join("\n"))};
