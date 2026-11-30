/* js/effects.js — special appearances in the Types games: shiny sparkles and the legendary entrance. */

const RAR={legendary:"LEGENDARY",mythical:"MYTHICAL"};
function stageReset(){$("pic").classList.remove("leg","quake");$("dlg").classList.remove("leg")}   // called for every new question
function goldBurst(n){const p=$("pic");for(let i=0;i<n;i++){const e=mk("span","spark px gold"),a=i/n*6.283,r=70+Math.random()*90;
 e.style.cssText="--dx:"+Math.cos(a)*r+"px;--dy:"+Math.sin(a)*r+"px;animation-duration:1.3s;animation-delay:"+i%3*90+"ms";p.append(e);setTimeout(()=>e.remove(),1500)}}
/* runs the moment the Pokémon appears; returns the words to put in the dialogue ("shiny legendary ") */
function special(p){const r=p.r,tag=(c,t)=>{const b=mk("span","chip "+c,t);$("chips").append(b)};let w="";
 if(r){Q.leg++;w=(r==="mythical"?"mythical ":"legendary ");stageReset();$("pic").classList.add("leg");$("dlg").classList.add("leg");
  retrigger($("pic"),"quake");retrigger($("flash"),"go");goldBurst(30);sfx("legend");setTimeout(()=>cry(p.i),350);tag("rar","👑 "+RAR[r])}
 if(Q.sh){w="shiny "+w;$("img").classList.add("shiny");setTimeout(()=>{sfx("shiny");particles(false)},r?700:0);tag("shn","★ SHINY")}
 return w}
