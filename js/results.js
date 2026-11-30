/* js/results.js — results screen (EXP bar, stats, medals, accuracy by type) and the comparison with other players. */

function finish(){const V=!Q.n,u=V?"":"%",pct=V?Q.tot:Q.tot/Q.n*100,key=Q.g+Q.n,pb=BEST[key]||0;if(pct>pb){BEST[key]=pct;store.set("best",BEST)}
 const md=[];if(!V&&pct===100)md.push("🏅 Perfect round");if(Q.best>=5)md.push("🔥 Streak of "+Q.best);if(Q.newc)md.push("📖 "+Q.newc+" new Pokédex entr"+(Q.newc>1?"ies":"y"));if(Q.shiny)md.push("✨ "+Q.shiny+" shiny found");if(Q.leg)md.push("👑 "+Q.leg+" legendary encounter"+(Q.leg>1?"s":""));if(pb>0&&pct>pb)md.push("⭐ New personal best");
 endScreen({big:pct,u,title:V?TV(pct):TT(pct),sub:V?"in a row · "+GM[Q.g].n+" survival":num(Q.tot)+" of "+Q.n+" points · "+GM[Q.g].n,xp:V?Q.tot*100/30:pct,
  stats:V?[["Survived",Q.tot],["Record",Math.max(Math.round(pb),Q.tot)],["New entries",Q.newc],["Ended by",Q.over?Q.cur.n:"Perfect clear"]]:[["Correct",Q.full+"/"+Q.n],["Accuracy",Math.round(pct)+"%"],["Best streak",Q.best],["New entries",Q.newc]],
  medals:md,ts:Q.ts,party:pct>=(V?10:70)});
 compare(pct,u)}
function endScreen(o){show("end");$("ttl").textContent="🏆 "+o.title;$("sub").textContent=o.sub;countUp(o.big,o.u==null?"%":o.u);
 const x=$("xpf");x.style.width="0";void x.offsetWidth;setTimeout(()=>x.style.width=Math.min(100,o.xp)+"%",60);sfx("exp");
 const g=$("stats");g.textContent="";o.stats.forEach(([l,v])=>{const d=mk("div");d.append(mk("b",null,v),l);g.append(d)});
 const m=$("medals");m.textContent="";(o.medals.length?o.medals:["Keep playing to earn medals!"]).forEach(t=>m.append(mk("span","medal",t)));
 const ty=$("tys"),E=Object.entries(o.ts||{});ty.textContent="";$("tysh").classList.toggle("hide",!E.length);
 E.sort((a,b)=>b[1][0]-a[1][0]).forEach(([k,[n,h]])=>{const r=mk("div","tr"),bar=mk("div","lbar"),f=mk("i");f.style.width=h/n*100+"%";bar.append(f);r.append(chip(k),bar,mk("b",null,Math.round(h/n*100)+"%"));ty.append(r)});
 $("cmp").textContent="";$("lb").textContent="";$("note").textContent="";$("cmph").classList.add("hide");if(o.party)confetti()}
async function compare(pct,u){const V=!Q.n,note=$("note");$("cmph").classList.remove("hide");note.textContent="Comparing with other players…";
 try{const be=LB.backend();if(!be)throw 0;
  const {uid,docs}=await be.submit({n:Q.n,m:Q.g,p:pct,t:Date.now()}),ps=[],rows=[];
  docs.forEach(d=>{let b=-1;d.plays.forEach(x=>{if(x.n===Q.n&&(x.m||"t")===Q.g){ps.push(x.p);if(x.p>b)b=x.p}});if(b>=0)rows.push({id:d.id,p:b})});
  if(!ps.length)throw 0;rows.sort((a,b)=>b.p-a.p);
  const avg=ps.reduce((a,b)=>a+b,0)/ps.length,rank=Math.max(1,rows.findIndex(r=>r.id===uid)+1);
  [[Math.round(pct)+u,"You"],[Math.round(avg)+u,"Average"],["#"+rank+" of "+rows.length,"Ranking"]].forEach(([v,l])=>{const d=mk("div");d.append(mk("b",null,v),l);$("cmp").append(d)});
  const row=(r,k)=>{const e=mk("div","lr"+(r.id===uid?" me":"")),bar=mk("div","lbar"),f=mk("i");e.style.animationDelay=k*90+"ms";f.style.width=(V?r.p/Math.max(1,rows[0].p)*100:r.p)+"%";bar.append(f);
   e.append(mk("span","rk",["🥇","🥈","🥉"][k]||"#"+(k+1)),mk("span","nm",r.id===uid?"You (best)":"Trainer "+r.id.slice(0,4).toUpperCase()),bar,mk("b",null,Math.round(r.p)+u));return e};
  rows.slice(0,5).forEach((r,k)=>$("lb").append(row(r,k)));if(rank>5)$("lb").append(mk("div","lsep","⋯"),row(rows[rank-1],rank-1));
  note.textContent=ps.length+" game"+(ps.length>1?"s":"")+" played in "+GM[Q.g].n+" ("+(Q.n?Q.n+" questions":"survival")+"). You scored "+(pct>=avg?"above":"below")+" the average"+(Math.round(pct)===Math.round(avg)?" (about equal)":"")+"."}
 catch(e){note.textContent="Comparison with other players is unavailable right now. Personal best: "+Math.round(BEST[Q.g+Q.n]||pct)+u}}
