/* js/util.js — small helpers used everywhere. */

const $=id=>document.getElementById(id);
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const sh=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const pad=i=>String(i).padStart(3,"0"),num=v=>String(+v.toFixed(1));
const art=i=>ASSET.art(i),spr=i=>ASSET.spr(i);
const pic=(i,px,sh)=>px?(sh?ASSET.sprS(i):spr(i)):(sh?ASSET.artS(i):art(i));   // the right picture: pixel sprite or artwork, normal or shiny
const lim=(p,ms=10000)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error("timeout")),ms))]);
const RM=matchMedia("(prefers-reduced-motion:reduce)"),fx=()=>ST.anim&&!RM.matches;
const rerun=(el,c)=>{el.classList.remove("in","cheer","shake","spin","wiggle");void el.offsetWidth;el.classList.add(c)};
const retrigger=(el,c)=>{el.classList.remove(c);void el.offsetWidth;el.classList.add(c)};
