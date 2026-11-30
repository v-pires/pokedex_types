/* js/pokedex.js — the personal Pokédex view (mastery per Pokémon) and the trainer card. */

const DF=[...Array(9)].map((_,k)=>["g"+(k+1),"Gen "+(k+1)]).concat([["c","Caught"]]);let dg="g1",ds=1;
function detail(){const x=D[ds-1],d=PD[ds],im=$("dimg");im.src=pic(ds,0,d&&d.sh);im.className=d?(d.c>0?"":"dim"):"sil";$("dlab").textContent="#"+pad(ds)+" - "+(d?x.n+(d.sh?" ★":""):"???");
 const t=$("dty");t.textContent="";if(d)x.t.forEach(k=>t.append(chip(k)));else t.textContent="Not seen yet";
 const s=$("dst");s.textContent="";const c=d?d.c:0,se=d?d.s:0,acc=se?Math.round(c/se*100):0;
 [["Correct",c,5,"#e5393a",c],["Seen",se,Math.max(se,5),"#3d7dd8",se],["Accuracy",acc,100,"#f0a800",acc+"%"],["Mastery",lv(c),3,"#22a55a",LN[lv(c)]]].forEach(([l,v,m,col,txt])=>{
  const r=mk("div","st"),bar=mk("div","sb"),f=mk("i");f.style.cssText="width:"+Math.min(100,v/m*100)+"%;background:"+col;bar.append(f,mk("b",null,txt));r.append(mk("span",null,l),bar);s.append(r)})}
function renderDex(){const v=Object.values(PD);$("dprog").textContent=v.filter(d=>d.c>0).length+"/1025 caught · "+v.filter(d=>lv(d.c)===3).length+" mastered";
 const f=$("dfil");f.textContent="";DF.forEach(([k,n])=>{const b=mk("button","th"+(k===dg?" on":""),n);b.onclick=()=>{dg=k;renderDex()};f.append(b)});
 const list=dg==="c"?D.filter(x=>PD[x.i]&&PD[x.i].c>0):D.filter(x=>"g"+gen(x.i)===dg),g=$("dgrid");g.textContent="";
 list.forEach(x=>{const d=PD[x.i],b=mk("button","dc"+(d?d.c>0?" cg":" sn":" un")+(x.i===ds?" cur":"")),im=mk("img");b.title=d?x.n:"???";im.src=art(x.i);im.alt="";im.loading="lazy";b.append(im,mk("small",null,pad(x.i)));
  if(d&&d.c>0)b.append(mk("i","md m"+lv(d.c)));if(d&&d.sh)b.append(mk("i","dstar","★"));
  b.onclick=()=>{ds=x.i;detail();g.querySelectorAll(".dc").forEach(e=>e.classList.toggle("cur",e===b));if(d)cry(x.i)};g.append(b)});
 if(!list.length)g.textContent="Nothing here yet. Play a round to fill your Pokédex!";detail()}
const BADGES=[[10,"#b0b0b0"],[25,"#3b82f6"],[50,"#f08030"],[100,"#facc15"],[151,"#e53935"],[250,"#f85888"],[500,"#78c850"],[1000,"#a040a0"]];
function cardSummary(){const v=Object.values(PD),caught=v.filter(d=>d.c>0).length,fav=Object.entries(TC.ty).filter(([,a])=>a[0]>=5).sort((a,b)=>b[1][1]/b[1][0]-a[1][1]/a[1][0])[0];
 return{caught,gold:v.filter(d=>lv(d.c)===3).length,shiny:v.filter(d=>d.sh).length,leg:Object.keys(PD).filter(k=>PD[k].c>0&&isLeg(+k)).length,fav:fav?TY[fav[0]][0]:"—",badges:BADGES.filter(([n])=>caught>=n).length}}
function cardRender(){const s=cardSummary();$("tcn").value=TC.name;$("tcid").textContent="ID No."+TC.id;
 const g=$("tcg");g.textContent="";[["Pokédex",s.caught+"/1025"],["Mastered",s.gold],["Shinies",s.shiny],["Legendaries",s.leg],["Games",TC.games],["Answers",TC.ok+"/"+TC.ans],["Best streak",TC.bs],["Favorite type",s.fav]].forEach(([l,v])=>{const d=mk("div");d.append(mk("b",null,l),String(v));g.append(d)});
 const b=$("bdg");b.textContent="";BADGES.forEach(([n,c])=>{const i=mk("i",s.caught>=n?"on":"",n);i.style.setProperty("--c",c);b.append(i)})}
$("tcn").oninput=e=>{TC.name=e.target.value.toUpperCase().slice(0,10)||"TRAINER";saveTC()};
$("tcs").onclick=()=>{const s=cardSummary();share(TC.name+" · Trainer ID "+TC.id+"\nPokédex "+s.caught+"/1025 · Mastered "+s.gold+"\nShinies "+s.shiny+" · Legendaries "+s.leg+"\nBadges "+s.badges+"/8 · Best streak "+TC.bs+"\nFavorite type: "+s.fav)};
