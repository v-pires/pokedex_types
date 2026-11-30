/* js/ui.js — screen switching, toasts, dialogue box, transitions, particles, boot screen, settings panel. */

const SCR=["start","game","end","dle","mem","dex","tc"];
let started=false,tm=[],tw=0,tt="";
const Q={},M_={},LAST={};
function show(id){sceneStop();sNow="";SCR.forEach(x=>$(x).classList.toggle("hide",x!==id));document.body.dataset.mode=id==="game"?Q.g:"";document.body.dataset.scr=id;
 if(id==="start"){$("title").classList.toggle("hide",started);$("menu").classList.toggle("hide",!started);if(started)menu()}scrollTo(0,0)}
function toast(t){const e=$("toast");e.textContent=t;retrigger(e,"on")}
function talk(t){clearInterval(tw);tt=t;const e=$("dlg");e.classList.remove("done");e.textContent="";if(!t)return;
 if(!fx()){e.textContent=t;e.classList.add("done");return}
 let k=0;tw=setInterval(()=>{e.textContent=t.slice(0,++k);if(k>=t.length){clearInterval(tw);e.classList.add("done")}},26)}
function wipe(cb){if(!fx())return cb();const w=$("wipe");sfx("warp_in");w.className="on";setTimeout(()=>{cb();w.className="off"},650);setTimeout(()=>w.className="",1400)}
function countUp(v,u){const e=$("sc");if(!fx()){e.textContent=Math.round(v)+u;return}const t0=performance.now();(function f(t){const p=Math.min(1,(t-t0)/900);e.textContent=Math.round(v*(1-(1-p)**3))+u;if(p<1)requestAnimationFrame(f)})(t0)}
function particles(px){const p=$("pic"),cs=["#facc15","#e53935","#3b82f6","#fff","#22a55a"],n=px?18:12;
 for(let i=0;i<n;i++){const e=mk("span","spark"+(px?" px":""),px?"":i%2?"✨":"⭐"),a=i/n*6.283,r=60+Math.random()*60;e.style.cssText="--dx:"+Math.cos(a)*r+"px;--dy:"+Math.sin(a)*r+"px"+(px?";background:"+cs[i%5]:"");p.append(e);setTimeout(()=>e.remove(),950)}
 if(px)retrigger($("flash"),"go")}
function confetti(){const c=$("end"),cs=["#facc15","#e53935","#3b82f6","#22a55a","#fff"];for(let i=0;i<28;i++){const e=mk("span","conf");e.style.cssText="left:"+Math.random()*100+"%;background:"+cs[i%5]+";animation-delay:"+Math.random()*.6+"s";c.append(e);setTimeout(()=>e.remove(),2600)}}
function bindExit(id,ask){const b=$(id);let t=0;b.onclick=()=>{if(ask&&!t){b.textContent="Sure? Tap again";t=setTimeout(()=>{t=0;b.textContent="← Menu"},2500);return}clearTimeout(t);t=0;b.textContent="← Menu";halt();show("start")}};
function halt(){tm.forEach(clearTimeout);clearInterval(M_.tid);clearInterval(tw);$("ball").className="ball"}
function boot(){const b=$("boot");if(!fx()){b.remove();return}b.classList.remove("hide");sfx("pc_on");const end=()=>{b.classList.add("out");setTimeout(()=>b.remove(),500)};b.onclick=end;setTimeout(end,2600)}

/* settings */
const THEMES=[["auto","Classic"],["light","Crystal"],["dark","Night"],["dex","Red"],["gb","Mono GB"]];
function applyST(){const r=document.documentElement;r.classList.toggle("noanim",!ST.anim);ST.theme==="auto"?r.removeAttribute("data-theme"):r.dataset.theme=ST.theme;store.set("st",ST);
 document.querySelectorAll("#ths .th").forEach(b=>b.classList.toggle("on",b.dataset.k===ST.theme));$("sSnd").checked=!!ST.snd;$("sAnim").checked=!!ST.anim;
 $("scr").classList.toggle("mono",ST.scr==="mono");$("pmono").classList.toggle("on",ST.scr==="mono");$("pcol").classList.toggle("on",ST.scr!=="mono");document.querySelectorAll("#scrs .th").forEach(b=>b.classList.toggle("on",b.dataset.k===ST.scr))}
THEMES.forEach(([k,n])=>{const b=mk("button","th",n);b.dataset.k=k;b.onclick=()=>{ST.theme=k;applyST()};$("ths").append(b)});
[["color","Color"],["mono","Mono GB"]].forEach(([k,n])=>{const b=mk("button","th",n);b.dataset.k=k;b.onclick=()=>{ST.scr=k;applyST()};$("scrs").append(b)});
$("sSnd").onchange=e=>{ST.snd=e.target.checked?1:0;applyST();sfx("success")};$("sAnim").onchange=e=>{ST.anim=e.target.checked?1:0;applyST()};
$("gear").onclick=()=>$("set").classList.remove("hide");$("sClose").onclick=()=>$("set").classList.add("hide");$("set").onclick=e=>{if(e.target.id==="set")$("set").classList.add("hide")};
$("dlg").onclick=()=>{clearInterval(tw);$("dlg").textContent=tt;$("dlg").classList.add("done")};
