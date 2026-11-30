/* js/main.js — wires up the buttons, builds the type grid / wall / wipe, hides the loader. Loaded last. */

function openDex(){halt();renderDex();show("dex")}
$("dexb").onclick=openDex;$("dex2").onclick=openDex;$("tcb").onclick=()=>{halt();cardRender();show("tc")};
$("pdex").onclick=openDex;$("pcard").onclick=$("tcb").onclick;$("pset").onclick=$("gear").onclick;
$("pmono").onclick=()=>{ST.scr="mono";applyST()};$("pcol").onclick=()=>{ST.scr="color";applyST()};
document.querySelectorAll(".dpad [data-d]").forEach(b=>b.onclick=()=>({u:()=>step(-1),d:()=>step(1),l:()=>ostep(-1),r:()=>ostep(1)})[b.dataset.d]());$("pa").onclick=playSel;
document.addEventListener("keydown",e=>{if(!started||$("menu").classList.contains("hide")||$("start").classList.contains("hide"))return;
 const ae=document.activeElement,free=ae===document.body;if(!free&&!$("menu").contains(ae))return;       // arrows work anywhere in the menu; Enter/Space start the game when nothing is focused, Enter also on a focused list item; other focused buttons handle their own click
 const f={ArrowUp:()=>step(-1),ArrowDown:()=>step(1),ArrowLeft:()=>ostep(-1),ArrowRight:()=>ostep(1)}[e.key]||((free&&(e.key==="Enter"||e.key===" "))||(e.key==="Enter"&&ae.classList.contains("gi"))?playSel:null);if(f){e.preventDefault();sfx("select");f()}});
$("again").onclick=()=>launch(LAST.g,LAST.n);$("menu2").onclick=()=>show("start");
$("dgb").onclick=dleGuess;$("dli").onkeydown=e=>{if(e.key==="Enter")dleGuess()};$("dls").onclick=dleShare;
[["exit",1],["memx",1],["dlx",0],["dback",0],["tcx",0]].forEach(([id,ask])=>bindExit(id,ask));
Object.entries(TY).forEach(([k,[n,c]],i)=>{const b=mk("button","t",n);b.dataset.k=k;b.style.background=c;b.style.setProperty("--i",i);b.onclick=()=>pickType(k);$("grid").append(b)});
D.forEach(x=>{const o=mk("option");o.value=x.n;$("dln").append(o)});
for(let k=0;k<8;k++){const i=mk("i");i.style.setProperty("--k",k);$("wipe").append(i)}
sh([...Array(151).keys()]).slice(0,7).forEach((k,j)=>{const m=mk("img");m.src=spr(k+1);m.alt="";m.style.cssText="left:"+(j*14+Math.random()*6)+"%;animation-delay:-"+Math.random()*3+"s;--f:"+(j%2?-1:1);$("wall").append(m)});
$("tspr").src=spr([1,4,7,25,39,133,143,150][Math.floor(Math.random()*8)]);
function press(){if(started)return;started=true;sfx("select");show("start")}
$("title").onclick=press;document.addEventListener("keydown",e=>{if(!started&&!$("start").classList.contains("hide")&&(e.key==="Enter"||e.key===" ")){e.preventDefault();press()}});
saveTC();applyST();show("start");
(function(){const l=$("loader");let d=0;const hide=()=>{if(d)return;d=1;setTimeout(()=>{l.classList.add("out");boot();setTimeout(()=>l.remove(),500)},Math.max(0,800-performance.now()))};
 Promise.all([new Promise(r=>document.readyState==="complete"?r():addEventListener("load",r)),document.fonts?document.fonts.ready:0]).then(hide,hide);setTimeout(hide,10000)})();
