/* js/memory.js — Memory match (8 or 12 pairs of Gen 1 sprites). */

const fmtT=s=>Math.floor(s/60)+":"+String(s%60).padStart(2,"0"),memT=()=>M_.t0?Math.floor((Date.now()-M_.t0)/1000):0;
const memHud=()=>$("memi").textContent="Moves "+M_.moves+" · "+fmtT(memT());
function memStart(n){clearInterval(M_.tid);const ids=sh([...Array(151).keys()].map(i=>i+1)).slice(0,n);
 Object.assign(M_,{n,cards:sh([...ids,...ids]),open:[],lock:false,moves:0,found:0,t0:0,tid:0});
 const g=$("memg");g.textContent="";M_.cards.forEach((id,k)=>{const b=mk("button","mcd"),f=mk("img");f.src=spr(id);f.alt="";b.dataset.k=k;b.setAttribute("aria-label","Card "+(k+1));b.append(mk("span","q","?"),f);b.onclick=()=>memFlip(b);g.append(b)});
 show("mem");memHud()}
function memFlip(b){const k=+b.dataset.k;if(M_.lock||b.classList.contains("up"))return;if(!M_.t0)M_.tid=setInterval(memHud,1000),M_.t0=Date.now();
 b.classList.add("up");sfx("rg_card_flip");M_.open.push(k);if(M_.open.length<2)return;
 M_.moves++;const[a,c]=M_.open,cs=$("memg").children;M_.open=[];
 if(M_.cards[a]===M_.cards[c]){cs[a].classList.add("hit");cs[c].classList.add("hit");sfx("pin");if(++M_.found===M_.n)setTimeout(memWin,700)}
 else{M_.lock=true;setTimeout(()=>{cs[a].classList.remove("up");cs[c].classList.remove("up");M_.lock=false},fx()?800:400)}memHud()}
function memWin(){clearInterval(M_.tid);const s=memT(),eff=Math.min(100,M_.n/M_.moves*100),key="mem"+M_.n,pb=BEST[key]||1e9,nb=M_.moves<pb;if(nb){BEST[key]=M_.moves;store.set("best",BEST)}
 endScreen({big:eff,u:"%",title:eff>=80?"Elite Memory":eff>=55?"Sharp Mind":"Warming Up",sub:"Cleared in "+M_.moves+" moves · "+fmtT(s),xp:eff,stats:[["Moves",M_.moves],["Time",fmtT(s)],["Pairs",M_.n],["Best",Math.min(pb,M_.moves)+" moves"]],medals:nb?["⭐ New best"]:[],party:eff>=70})}
