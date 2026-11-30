/* js/scenes.js — the animated scenes shown on the Pokédex screen (CSS in css/scenes.css). */

const sp=(i,c="spr")=>'<img class="'+c+'" src="'+spr(i)+'" alt="">',pk=n=>sh([...Array(151).keys()]).slice(0,n).map(i=>i+1),nmU=i=>D[i-1].n.toUpperCase();
const EVP=D.slice(0,151).filter(x=>EV[x.i-1]&&EV[x.i-1]<=151).map(x=>[EV[x.i-1],x.i]);          // gen-1 evolution pairs [from,to]
const typed=t=>'<span style="--n:'+t.length+'">'+t+'</span>';
let sTm=[];
const SC={
 t:{len:4400,still:2400,build(){const i=pk(1)[0];return'<div class="bg1"></div><div class="shad"></div>'+sp(i)+'<div class="chs">'+D[i-1].t.map(k=>'<b style="background:'+TY[k][1]+'">'+TY[k][0]+'</b>').join("")+'</div><div class="wh"></div>'},
  st:[[200,".spr","re","pop"],[200,".wh","re","go"],[1900,".chs","add","on"]]},
 s:{len:5600,still:3500,build(){const i=pk(1)[0];return'<div class="rays"></div><div class="silh">'+sp(i)+'</div><div class="qq">?</div><div class="wt">WHO’S THAT<br>POKÉMON?</div><div class="rev">'+sp(i)+'<b>IT’S '+nmU(i)+'!</b></div><div class="wh"></div>'},
  st:[[100,".silh","add","zoom"],[2450,".silh","add","shk"],[3300,".wh","re","go"],[3300,".silh","add","off"],[3300,".qq","add","off"],[3300,".wt","add","off"],[3300,".rev","add","on"]]},
 c:{len:4600,still:1500,build(){const i=pk(1)[0];return'<div class="gbf"></div><div class="pe"></div><div class="pp"></div><div class="en">'+sp(i)+'</div><div class="sc-name">'+nmU(i)+'<small>Lv5</small></div><div class="tb">'+typed("A wild "+nmU(i)+" appeared!")+'</div>'},
  st:[[150,".en","add","in"],[1100,".sc-name","add","on"],[1300,".tb","add","on"]]},
 cry:{len:3800,still:400,build(){const i=pk(1)[0];return'<div class="bg2"></div>'+sp(i)+'<div class="wv"><i></i><i></i><i></i></div><div class="nt"><b>♪</b><b>♫</b><b>♪</b></div><div class="eq">'+'<i></i>'.repeat(9)+'</div>'},
  st:[[300,".spr","re","chop"],[300,".wv","add","on"]]},
 evo:{len:5800,still:2600,build(){const [a,b]=EVP[Math.floor(Math.random()*EVP.length)];return'<div class="bg3"></div><div class="ev e1">'+sp(a)+'</div><div class="ev e2">'+sp(b)+'</div><div class="wh"></div><div class="tb"><span class="t1" style="--n:'+("What? "+nmU(a)+" is evolving!").length+'">What? '+nmU(a)+' is evolving!</span><span class="t2" style="--n:'+(nmU(a)+" evolved into "+nmU(b)+"!").length+'">'+nmU(a)+' evolved into '+nmU(b)+'!</span></div>'},
  st:[[200,".tb","add","on"],[1000,".e1","add","fl"],[2400,".e1","add","off"],[2400,".e2","add","on"],[2400,".wh","re","go"],[2450,".tb","add","two"]]},
 mem:{len:6600,still:5100,build(){const [a,b,c]=pk(3);return'<div class="bg4"></div><div class="cds">'+[a,b,c,a,b,c].map((x,k)=>'<div class="cd c'+(k+1)+'">'+sp(x,"")+'</div>').join("")+'</div>'},
  st:[[500,".c1","add","up"],[1000,".c2","add","up"],[1800,".c1","rm","up"],[1800,".c2","rm","up"],[2200,".c1","add","up"],[2700,".c4","add","up"],[2750,".c1","add","hit"],[2750,".c4","add","hit"],[3400,".c2","add","up"],[3900,".c5","add","up"],[3950,".c2","add","hit"],[3950,".c5","add","hit"],[4600,".c3","add","up"],[5000,".c6","add","up"],[5050,".c3","add","hit"],[5050,".c6","add","hit"]]},
 dle:{len:4000,still:2000,build(){const i=pk(1)[0];return'<div class="bg5"></div><div class="pk">'+sp(i)+'</div><div class="gr g1"></div><div class="gr g2"></div><div class="sc-bang">!</div>'},
  st:[[500,".pk","add","peek"],[1500,".gr","re","rustle"],[1500,".sc-bang","add","on"],[3000,".pk","add","dn"],[3000,".sc-bang","rm","on"]]}};
const sceneStop=()=>{sTm.forEach(clearTimeout);sTm=[]};
function scenePlay(g){sceneStop();const S=SC[g],e=$("scr");if(!S)return;e.dataset.g=g;
 const apply=([,sel,op,c])=>e.querySelectorAll(sel).forEach(x=>op==="rm"?x.classList.remove(c):op==="re"?retrigger(x,c):x.classList.add(c));
 const run=()=>{sTm=[];e.innerHTML=S.build();if(!fx()){S.st.filter(x=>x[0]<=S.still).forEach(apply);return}   // reduced motion: one still frame
  S.st.forEach(x=>sTm.push(setTimeout(()=>apply(x),x[0])));sTm.push(setTimeout(run,S.len))};run()}
