/* js/quiz.js — the quiz engine shared by Types, Silhouette, Classic, Cry and Evolution (10 / 20 questions or Survival) + the sprite easter egg (poke it 6 times and it turns into its real shiny). */

const GM={ // kind: "types" = pick 1-2 types · "pick" = choose 1 of 4 · ball = pokéball reveal · reveal = ball on answer · oi = option image · norec = not tied to the pokédex
 t:{n:"Types",kind:"types",pool:()=>D,ball:1},
 c:{n:"Classic",kind:"types",pool:()=>D.slice(0,151),px:1},   // types games: ★ shiny chance + legendary entrance (js/effects.js)
 s:{n:"Silhouette",kind:"pick",pool:()=>D,sil:1,reveal:1},
 cry:{n:"Who’s that cry?",kind:"pick",pool:()=>D,cry:1,reveal:1,oi:"art"},
 evo:{n:"Evolution chain",kind:"pick",pool:()=>D.filter(x=>EV[x.i-1]||CH[x.i]),evo:1,oi:"art",norec:1}};
function quizStart(g,n){Object.assign(Q,{g,n,q:0,tot:0,seen:new Set(),streak:0,best:0,newc:0,full:0,shiny:0,leg:0,over:false,busy:false,done:false,ans:null,ts:{}});
 TC.games++;saveTC();show("game");$("game").classList.toggle("sv",!n);$("mb").textContent=GM[g].n+(n?"":" · Survival");next()}
function next(){const G=GM[Q.g],P=G.pool();if((Q.n&&Q.q>=Q.n)||Q.seen.size>=P.length)return finish();
 halt();taps=0;$("bub").classList.remove("on");
 let p;do p=P[Math.floor(Math.random()*P.length)];while(Q.seen.has(p.i));Q.seen.add(p.i);Object.assign(Q,{cur:p,sel:new Set(),done:false,busy:false,sh:G.kind==="types"&&SHINY_ODDS>0&&Math.random()*SHINY_ODDS<1});stageReset();
 const V=!Q.n,hid=G.sil||G.cry;
 $("count").textContent=V?"Round "+(Q.q+1)+" · 1 life ❤":"Question "+(Q.q+1)+" of "+Q.n;$("prog").style.width=(V?Q.q%10*10:Q.q/Q.n*100)+"%";$("run").textContent="Score "+num(Q.tot)+(Q.streak>1?" · 🔥"+Q.streak:"");
 $("chips").textContent="";talk("");$("pd").textContent=hid?"No. ???":"Pokédex #"+pad(p.i);$("pn").textContent=hid?"???":G.ball&&Q.n?"":p.n;
 $("grid").classList.toggle("hide",G.kind!=="types");$("opts").classList.toggle("hide",G.kind!=="pick");$("go").classList.toggle("hide",G.kind==="pick");$("cryb").classList.toggle("hide",!G.cry);$("qm").classList.toggle("hide",!G.cry);
 const im=$("img");im.className="";im.style.visibility="hidden";           // reset first: no leftover animation/filter can leak the sprite
 if(G.sil)im.classList.add("sil");else if(G.cry||(G.ball&&Q.n))im.classList.add("hid");
 im.classList.toggle("px",!!G.px);im.alt=hid?"":p.n;im.src=pic(p.i,G.px,Q.sh);
 const ok=()=>{if(Q.cur===p)im.style.visibility=""};im.decode?im.decode().then(ok,ok):ok();
 if(!im.classList.contains("hid"))rerun(im,"in");
 G.kind==="types"?typesQ(p,G):pickQ(p,G)}
function typesQ(p,G){$("go").textContent="Confirm";$("go").disabled=true;
 $("grid").querySelectorAll(".t").forEach(b=>{b.className="t";b.style.animation="none";void b.offsetWidth;b.style.animation=""});
 const intro=()=>{const w=special(p);$("pn").textContent=(Q.sh?"★ ":"")+p.n;talk(G.ball?"A wild "+w+p.n.toUpperCase()+" appeared!":"What type is "+w+p.n.toUpperCase()+"?")};
 if(G.ball&&Q.n){Q.busy=true;reveal(()=>{Q.busy=false;intro()})}else intro()}
function pickQ(p,G){let ans=p,q="Who’s that Pokémon?";
 if(G.cry){q="Whose cry is this?";cry(p.i)}
 if(G.evo){const par=EV[p.i-1],kid=CH[p.i];
  if(par&&(!kid||Math.random()<.5)){ans=D[par-1];q="Who does "+p.n.toUpperCase()+" evolve from?"}else{ans=D[sh(kid)[0]-1];q="What does "+p.n.toUpperCase()+" evolve into?"}}
 Q.ans=ans;
 const bad=new Set([p.i,ans.i,EV[p.i-1],EV[ans.i-1],...(CH[p.i]||[]),...(CH[ans.i]||[])]),ds=D.filter(x=>!bad.has(x.i)),same=ds.filter(x=>x.t.some(t=>ans.t.includes(t)));
 const o=$("opts");o.textContent="";
 sh([ans,...sh(same.length>=3?same:ds).slice(0,3)]).forEach((x,ix)=>{const b=mk("button","o");
  if(G.oi){const m=mk("img",G.oi==="spr"?"px":"");m.src=G.oi==="spr"?spr(x.i):art(x.i);m.alt="";b.append(m)}
  b.append(mk("span",null,x.n));b.dataset.i=x.i;b.style.animationDelay=ix*70+"ms";b.onclick=()=>pickAns(b);o.append(b)});
 talk(q)}
function pickType(k){if(Q.done||Q.busy)return;
 if(Q.sel.has(k))Q.sel.delete(k);else if(Q.sel.size>=2)return toast("Max 2 types: untap one first.");else Q.sel.add(k);
 $("grid").querySelectorAll(".t").forEach(b=>{const on=Q.sel.has(b.dataset.k);b.classList.toggle("sel",on);b.setAttribute("aria-pressed",on)});$("go").disabled=!Q.sel.size}
function pickAns(b){if(Q.done)return;const G=GM[Q.g],s=+b.dataset.i===Q.ans.i?1:0;
 $("opts").querySelectorAll(".o").forEach(x=>{x.disabled=true;if(+x.dataset.i===Q.ans.i)x.classList.add("ans");else if(x===b)x.classList.add("bad")});
 settle(s,Q.cur.t.map(()=>s));G.reveal?reveal(()=>feedback(s,false)):feedback(s,true)}
$("go").onclick=()=>{if(Q.busy)return;if(Q.done){if(Q.over)return finish();Q.q++;return next()}
 const a=new Set(Q.cur.t),s=[...Q.sel].filter(x=>a.has(x)).length/new Set([...Q.sel,...a]).size;
 $("grid").querySelectorAll(".t").forEach(b=>{b.classList.remove("sel");if(a.has(b.dataset.k))b.classList.add("ans");else if(Q.sel.has(b.dataset.k))b.classList.add("bad")});
 settle(s,Q.cur.t.map(k=>Q.sel.has(k)?1:0));feedback(s,true)};
$("cryb").onclick=()=>cry(Q.cur.i);
function settle(s,h){const G=GM[Q.g];Q.done=true;if(!Q.n&&s<1)Q.over=true;if(!Q.over)Q.tot+=s;   // survival: the fatal miss adds nothing
 if(s===1){Q.streak++;Q.full++}else Q.streak=0;Q.best=Math.max(Q.best,Q.streak);
 TC.ans++;TC.ok+=s===1?1:0;TC.bs=Math.max(TC.bs,Q.streak);
 if(!G.norec){if(rec(Q.cur.i,s===1,Q.sh))Q.newc++;if(Q.sh)Q.shiny++;Q.cur.t.forEach((k,j)=>{for(const m of[Q.ts,TC.ty]){const a=m[k]||(m[k]=[0,0]);a[0]++;a[1]+=h[j]}})}
 saveTC()}
function feedback(s,react){const G=GM[Q.g],p=Q.cur,N=p.n.toUpperCase(),A=(Q.ans||p).n.toUpperCase(),tn=p.t.map(k=>TY[k][0]).join("/");
 let t=G.kind==="types"?(s===1?"Correct! "+N+" is "+tn+" type!":(s>0?"Almost! ":"Oh no! ")+N+" is "+tn+" type."):s?"Correct! It’s "+A+"!":"Wrong… it was "+A+".";
 if(!Q.n&&s<1)t="GAME OVER! "+t;
 talk(t);sfx(s===1?"success":s>0?"effective":"failure");if(s===1)particles(true);
 if(!G.norec)p.t.forEach((k,j)=>$("chips").append(chip(k,j)));$("pn").textContent=p.n;
 const go=$("go");go.classList.remove("hide");go.disabled=false;go.textContent=Q.over||(Q.n&&Q.q+1>=Q.n)?"See results":"Next";
 if(react)rerun($("img"),s===1?"cheer":s===0?"shake":"in")}
function reveal(cb){tm.forEach(clearTimeout);const D0=fx()?900:60,b=$("ball"),im=$("img");im.classList.add("hid");b.className="ball";void b.offsetWidth;b.className="ball show";
 tm=[setTimeout(()=>{b.className="ball open";sfx("ball_open");retrigger($("flash"),"go");$("qm").classList.add("hide");im.classList.add("rv");im.classList.remove("hid","sil");rerun(im,"in");cb&&cb()},D0),setTimeout(()=>b.className="ball",D0+700)]}

/* easter egg: poke the sprite 6 times */
let taps=0;
function bubble(t){const s=$("bub");s.textContent=t;retrigger(s,"on")}
$("pic").onclick=()=>{const im=$("img");if(!Q.cur||im.classList.contains("hid")||$("ball").className.includes("show"))return;
 if(im.classList.contains("sil"))return bubble("No peeking!"),rerun(im,"wiggle");
 taps++;const L=["Hey, that tickles!","Do I look like a button?","I’m working here!","Stop poking me!","Okay, you asked for it…"];
 if(taps<6){bubble(L[taps-1]);rerun(im,"wiggle")}
 else{if(taps===6){if(!Q.sh)im.src=pic(Q.cur.i,im.classList.contains("px"),true);im.classList.add("shiny");sfx("shiny")}bubble(taps===6?"✨ It’s shiny! ✨":"Still shiny, still fabulous ✨");rerun(im,"spin");particles(false)}};   // the real shiny picture
