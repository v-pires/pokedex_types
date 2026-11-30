/* js/storage.js — everything saved on this device (localStorage): settings, Pokédex progress, best scores, trainer card. */

const store={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const ST=Object.assign({snd:1,anim:1,theme:"auto",scr:"color"},store.get("st",{}));          // settings
const PD=store.get("pdx",{});                                                     // pokédex {id:{s:seen,c:correct}}
const BEST=store.get("best",{});                                                  // personal bests per game+length
const TC=Object.assign({name:"TRAINER",id:Math.floor(1e4+Math.random()*9e4),games:0,ans:0,ok:0,bs:0,ty:{}},store.get("tc",{}));
const saveTC=()=>store.set("tc",TC);
const lv=c=>c>=5?3:c>=3?2:c>=1?1:0,LN=["None","Bronze ★","Silver ★★","Gold ★★★"];
function rec(i,ok,sh){const d=PD[i]||(PD[i]={s:0,c:0}),a=lv(d.c);d.s++;if(ok)d.c++;if(sh)d.sh=1;store.set("pdx",PD);
 if(ok&&d.c===1){toast("📖 New Pokédex entry: "+D[i-1].n);sfx("pin");return true}
 if(ok&&lv(d.c)>a)toast("🏅 "+D[i-1].n+": "+LN[lv(d.c)]+" mastery")}
