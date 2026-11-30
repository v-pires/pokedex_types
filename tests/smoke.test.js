/* tests/smoke.test.js — clicks through the whole game in a simulated browser (jsdom) and checks what happens.
     node tests/smoke.test.js                                   test index.html
     node tests/smoke.test.js dist/pokemon-quiz-single-file.html   test the one-file build
   It plays every game, the Pokédle, the memory game, the Pokédex, trainer card, settings and menu controls, and uses a
   fake leaderboard backend to exercise the results screen. Exit code 1 if anything fails. (jsdom has no layout/CSS engine:
   run tests/browser-check.py for the real-browser checks.) */
const {JSDOM,VirtualConsole}=require("jsdom"),fs=require("fs"),path=require("path"),{pathToFileURL}=require("url");
const root=path.join(__dirname,".."),target=path.resolve(root,process.argv[2]||"index.html");
const errs=[],vc=new VirtualConsole(),plays=[];
vc.on("jsdomError",e=>{if(!/Could not load (img|link)|Not implemented/i.test(e.message))errs.push("jsdomError: "+(e.detail&&e.detail.stack||e.message).slice(0,300))});vc.on("error",e=>errs.push("console.error: "+e));
const dom=new JSDOM(fs.readFileSync(target,"utf8"),{runScripts:"dangerously",resources:"usable",pretendToBeVisual:true,virtualConsole:vc,url:pathToFileURL(target).href,beforeParse(w){
 w.matchMedia=q=>({matches:/reduced-motion/.test(q),addEventListener(){},removeEventListener(){}});
 w.scrollTo=()=>{};w.AudioContext=function(){return{currentTime:0,resume(){},destination:{},createOscillator:()=>({frequency:{},connect(){},start(){},stop(){}}),createGain:()=>({gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}})}};
 w.Audio=function(src){this.src=src;this.play=()=>Promise.resolve()};
 w.LB_BACKEND={async submit(p){plays.push(p);return{uid:"me",docs:[{id:"me",plays:[p]},{id:"abcd1234",plays:[{n:p.n,m:p.m,p:p.n?60:3,t:1}]},{id:"ffff0000",plays:[{n:p.n,m:p.m,p:p.n?20:1,t:1}]}]}}};   // fake online leaderboard
 w.addEventListener("error",e=>errs.push("window error: "+e.message))}});
const w=dom.window,d=w.document,$=id=>d.getElementById(id),sleep=ms=>new Promise(r=>setTimeout(r,ms)),ev=s=>w.eval(s),click=e=>e.dispatchEvent(new w.MouseEvent("click",{bubbles:true}));
const log=[],ok=(c,m)=>{log.push((c?"PASS ":"FAIL ")+m);if(!c)errs.push("assert: "+m)};
const vis=id=>!$(id).classList.contains("hide");
const isPic=(el,code)=>el.src===new w.URL(ev(code),d.baseURI).href;   // works for file paths and for the one-file build's data: URIs
async function ready(){for(let k=0;k<40&&!(vis("game")&&ev("Q.cur&&Q.q===0")&&!d.querySelector("#wipe.on")&&ev("document.body.dataset.mode")!==""&&true);k++)await sleep(100)}
async function menuStart(g,label){const i=ev("MENU.findIndex(m=>m[0]==='"+g+"')");click(d.querySelectorAll("#glist .gi")[i]);await sleep(20);
 const b=[...d.querySelectorAll("#gopts .ob")].find(x=>x.title.startsWith(label));ok(!!b,"menu option "+g+" · "+label);click(b);await sleep(150);if(label!=="Play"&&label!=="8 pairs")await ready()}
async function answerLoop(g,correct,max=40){for(let k=0;k<max;k++){await sleep(120);if(vis("end"))return;
 const kind=ev("GM."+g+".kind");
 if(kind==="types"){const t=ev("[...Q.cur.t]");const want=correct?t:["B"].filter(x=>!t.includes(x)).concat(["K"].filter(x=>!t.includes(x))).slice(0,1);
  for(const k2 of want)click(d.querySelector('.t[data-k="'+k2+'"]'));await sleep(10);click($("go"));await sleep(30);ok($("go").textContent.length>0,"types answered");click($("go"))}
 else{const a=ev("Q.ans.i");const opts=[...d.querySelectorAll("#opts .o")];ok(opts.length===4,g+": 4 options");
  const pick=correct?opts.find(o=>+o.dataset.i===a):opts.find(o=>+o.dataset.i!==a);click(pick);await sleep(150);click($("go"))}}}
(async()=>{
 for(let k=0;k<60&&!(w.eval("typeof main!=='undefined'||typeof show==='function'")&&!$("loader"));k++)await sleep(100);
 ok(!$("loader"),"loader removed");ok(w.eval("typeof POKEMON_DATA")==="object"&&w.eval("D.length")===1025,"data loaded: 1025 Pokémon");ok(w.eval("Object.keys(SE).length")===14,"14 sound effects loaded");
 click($("title"));await sleep(20);ok(vis("menu"),"menu visible after press start");
 ok(d.querySelectorAll("#glist .gi").length===7,"7 games in the list");ok(d.querySelectorAll("#gopts .ob").length===10,"10 option buttons");
 for(const g of ev("MENU.map(m=>m[0])")){ok(ev("(()=>{const t=document.createElement('div');t.innerHTML=SC['"+g+"'].build();return SC['"+g+"'].st.every(s=>t.querySelector(s[1]))})()"),"scene "+g+": all step selectors exist in its markup");
  click(d.querySelectorAll("#glist .gi")[ev("MENU.findIndex(m=>m[0]==='"+g+"')")]);await sleep(30);ok($("scr").dataset.g===g&&$("scr").children.length>0,"scene "+g+" rendered ("+$("scr").children.length+" layers)");ok($("lcd").textContent.length>0,"lcd text for "+g)}
 click(d.querySelector('.dpad [data-d="d"]'));ok(ev("mg")==="t","dpad down wraps last→first");
 click(d.querySelector('.dpad [data-d="r"]'));ok(ev("oi")===1,"dpad right moves the option");
 d.dispatchEvent(new w.KeyboardEvent("keydown",{key:"ArrowDown",bubbles:true}));ok(ev("mg")==="s","keyboard ArrowDown selects next game");
 {const gi=d.querySelectorAll("#glist .gi")[3];gi.focus();click(gi);await sleep(20);ok(d.activeElement.classList.contains("gi")&&d.activeElement.classList.contains("on"),"focus follows the selected game");d.activeElement.dispatchEvent(new w.KeyboardEvent("keydown",{key:"ArrowDown",bubbles:true}));await sleep(20);ok(ev("mg")==="evo"&&d.activeElement.classList.contains("on"),"arrows work while a menu button has focus, focus follows")}
 click($("pmono"));ok($("scr").classList.contains("mono")&&ev("ST.scr")==="mono","mono screen on");click($("pcol"));ok(!$("scr").classList.contains("mono"),"colour screen on");
 ok(fs.readFileSync(path.join(root,"css/base.css"),"utf8").includes('--b0:url("../assets/balls/poke-ball.png")'),"ball sprites are declared in css/base.css");
 for(const g of ["t","s","c","cry","evo"]){await menuStart(g,"10 questions");ok(vis("game"),g+": game screen");ok(ev("sTm.length")===0,g+": scene timers stopped");ok(ev("document.body.dataset.mode")===g,g+": mode attr");
  await answerLoop(g,true);ok(vis("end"),g+": reached results");ok(/\d+%/.test($("sc").textContent),g+": score text "+$("sc").textContent);
  ok($("stats").children.length===4,g+": stats");await sleep(200);ok($("cmp").children.length===3&&d.querySelectorAll("#lb .lr").length===3&&!!d.querySelector("#lb .lr.me"),g+": leaderboard rows from the backend");click($("menu2"));await sleep(20);ok($("scr").children.length>0,g+": scene back after returning to menu")}
 // survival: correct answers then a miss ends the run
 for(const g of ["t","s","c"]){await menuStart(g,"Survival");ok(ev("Q.n")===0,g+": survival n=0");ok($("game").classList.contains("sv"),g+": sv frame");
  await sleep(100);if(g==="t"){const t=ev("[...Q.cur.t]");t.forEach(k=>click(d.querySelector('.t[data-k="'+k+'"]')));click($("go"));await sleep(30);click($("go"));await sleep(100);ok(vis("game"),"survival continues after a correct answer")}
  else if(g==="s"){const a=ev("Q.ans.i");click([...d.querySelectorAll("#opts .o")].find(o=>+o.dataset.i===a));await sleep(150);click($("go"));await sleep(100);ok(vis("game"),"survival s continues")}
  await answerLoop(g,false,6);ok(vis("end"),g+": survival ends on a miss");ok(!/%/.test($("sc").textContent),g+": survival shows a count, got "+$("sc").textContent);
  click($("menu2"));await sleep(20)}
 // classic survival should not allow repeats
 ok(ev("new Set(D.slice(0,151).map(x=>x.i)).size")===151,"gen1 pool");
 // pokedle
 await menuStart("dle","Play");ok(vis("dle"),"dle screen");
 const T=ev("dleTarget(dleDay())");$("dli").value="notapokemon";click($("dgb"));ok(ev("DL.g.length")===0,"invalid name rejected");
 const wrong=ev("D.find(x=>x.i!==dleTarget(dleDay()).i&&x.n==='Pikachu')").n;$("dli").value=wrong;click($("dgb"));ok(ev("DL.g.length")===1&&$("dleb").children.length===14,"guess rendered (7 header + 7 row)");
 $("dli").value=T.n;click($("dgb"));ok(ev("DL.done")===1&&vis("dlf"),"pokedle win state, target "+T.n);click($("dls"));click($("dlx"));await sleep(20);
 // memory
 await menuStart("mem","8 pairs");ok(vis("mem")&&$("memg").children.length===16,"memory 16 cards");
 const cards=ev("M_.cards"),cs=[...$("memg").children];const seen={};cards.forEach((c,i)=>(seen[c]=seen[c]||[]).push(i));
 for(const [,[a,b]] of Object.entries(seen)){click(cs[a]);click(cs[b])}await sleep(900);ok(vis("end"),"memory win → results ("+$("sc").textContent+")");click($("menu2"));await sleep(20);
 // pokedex + trainer + settings
 click($("pdex"));await sleep(20);ok(vis("dex"),"device Dex button opens the pokédex");click($("dback"));await sleep(20);ok(vis("menu")&&$("glist").children.length===7,"back from dex → pokédex menu");click($("pcard"));await sleep(20);ok(vis("tc"),"device Card button");click($("tcx"));await sleep(20);click($("pset"));ok(!$("set").classList.contains("hide"),"device ⚙ opens settings");click($("sClose"));
 click($("dexb"));await sleep(20);ok(vis("dex")&&$("dgrid").children.length===151,"dex gen1 grid");
 const caught=ev("Object.values(PD).filter(d=>d.c>0).length");ok(caught>0,"pokédex recorded "+caught+" entries");click($("dgrid").children[24]);click($("dback"));
 click($("tcb"));await sleep(20);ok(vis("tc")&&$("tcg").children.length===8&&$("bdg").children.length===8,"trainer card");click($("tcs"));
 $("tcn").value="victor";$("tcn").dispatchEvent(new w.Event("input"));ok(ev("TC.name")==="VICTOR","trainer name saved");click($("tcx"));
 click($("gear"));click(d.querySelector('#ths .th[data-k="gb"]'));ok(d.documentElement.dataset.theme==="gb","theme switch");$("sAnim").checked=false;$("sAnim").dispatchEvent(new w.Event("change"));ok(d.documentElement.classList.contains("noanim"),"animations off");click($("sClose"));
 // reveal timing regression: sprite must stay hidden until the ball opens (animations ON)
 ev("ST.anim=1");w.matchMedia=q=>({matches:false});ev("RM.matches=false");
 await menuStart("t","10 questions");
 const im=$("img");const early=[];for(let k=0;k<8;k++){early.push(im.classList.contains("hid"));await sleep(90)}
 ok(early.slice(0,5).every(Boolean),"types: sprite hidden while ball animates "+early.join(","));
 await sleep(400);ok(!im.classList.contains("hid"),"types: sprite revealed after ball opens");
 click($("exit"));click($("exit"));await sleep(20);
 await menuStart("s","10 questions");ok(im.classList.contains("sil")&&!im.classList.contains("rv"),"silhouette: no colour-fade class at question start");
click($("exit"));click($("exit"));await sleep(30);ev("ST.anim=1;RM.matches=false");
 click(d.querySelectorAll("#glist .gi")[ev("MENU.findIndex(m=>m[0]==='t')")]);await sleep(450);ok(!!$("scr").querySelector(".spr.pop"),"t scene: sprite pops in after 200ms");
 click(d.querySelectorAll("#glist .gi")[ev("MENU.findIndex(m=>m[0]==='s')")]);await sleep(350);ok(!!$("scr").querySelector(".silh.zoom")&&!$("scr").querySelector(".silh.shk"),"s scene: zooming WITHOUT shaking");await sleep(2300);ok(!!$("scr").querySelector(".silh.shk"),"s scene: short shake after the zoom");await sleep(1100);ok(!!$("scr").querySelector(".rev.on")&&$("scr").querySelector(".silh").classList.contains("off"),"s scene: reveal after the shake");
 click(d.querySelectorAll("#glist .gi")[ev("MENU.findIndex(m=>m[0]==='mem')")]);await sleep(1100);ok($("scr").querySelectorAll(".cd.up").length>=2,"mem scene: cards flipping");
 await sleep(5900);ok($("scr").querySelectorAll(".cd").length===6,"mem scene looped and rebuilt");
 // special appearances (animations off = instant reveal): legendary entrance, shiny, shiny easter egg, cries for all 1025
 ev("ST.anim=0;globalThis.P0=GM.t.pool");const out=async()=>{click($("exit"));click($("exit"));await sleep(30)};
 ev("SHINY_ODDS=0;GM.t.pool=()=>[D[149]]");await menuStart("t","10 questions");await sleep(300);          // Mewtwo, never shiny
 ok($("pic").classList.contains("leg")&&$("dlg").classList.contains("leg"),"legendary: night stage + gold dialogue");
 ok(!!d.querySelector("#chips .chip.rar")&&ev("Q.leg")===1&&!d.querySelector("#chips .chip.shn"),"legendary: tag + counted, and not shiny");
 ok(/legendary MEWTWO/i.test($("dlg").textContent)&&d.querySelectorAll("#pic .spark.gold").length>0,"legendary: dialogue + golden burst");
 ok(!isPic($("img"),"ASSET.artS(150)")&&!$("img").classList.contains("shiny"),"legendary but not shiny: normal picture");
 ev("[...Q.cur.t]").forEach(k=>click(d.querySelector('.t[data-k="'+k+'"]')));click($("go"));await sleep(30);click($("go"));await sleep(100);
 ok(vis("end")&&$("medals").textContent.includes("legendary encounter"),"legendary: medal on the results screen");click($("menu2"));await sleep(20);
 ev("GM.t.pool=()=>[D[0]]");await menuStart("t","10 questions");await sleep(300);ok(!$("pic").classList.contains("leg")&&!$("dlg").classList.contains("leg")&&!d.querySelector("#chips .chip"),"ordinary Pokémon: no legendary stage left over");await out();
 ev("SHINY_ODDS=1;GM.t.pool=()=>[D[24]]");await menuStart("t","10 questions");await sleep(300);                // Pikachu, always shiny
 ok(isPic($("img"),"ASSET.artS(25)")&&$("img").classList.contains("shiny"),"shiny: shiny artwork + glow");
 ok(!!d.querySelector("#chips .chip.shn")&&$("pn").textContent.startsWith("★")&&/shiny PIKACHU/i.test($("dlg").textContent)&&!$("pic").classList.contains("leg"),"shiny: tag, ★ name, dialogue, no legendary stage");
 ev("[...Q.cur.t]").forEach(k=>click(d.querySelector('.t[data-k="'+k+'"]')));click($("go"));await sleep(30);
 ok(ev("PD[25].sh")===1&&ev("Q.shiny")===1,"shiny: remembered in the Pokédex and counted");click($("go"));await sleep(100);
 ok(vis("end")&&$("medals").textContent.includes("shiny found"),"shiny: medal on the results screen");click($("menu2"));await sleep(20);
 ev("GM.c.pool=()=>[D[24]]");await menuStart("c","10 questions");ok(isPic($("img"),"ASSET.sprS(25)"),"classic: shiny sprite");await out();
 ev("dg='g1';ds=25");click($("dexb"));await sleep(20);ok(d.querySelectorAll("#dgrid .dstar").length>=1&&$("dlab").textContent.includes("★")&&isPic($("dimg"),"ASSET.artS(25)"),"pokédex: ★ on the shiny entry, shiny artwork in the detail");click($("dback"));await sleep(20);
 click($("tcb"));await sleep(20);ok(ev("cardSummary().shiny")>=1&&ev("cardSummary().leg")>=0&&$("tcg").textContent.includes("Shinies"),"trainer card: shinies + legendaries");click($("tcx"));await sleep(20);
 ev("SHINY_ODDS=0;GM.t.pool=()=>[D[24]]");await menuStart("t","10 questions");await sleep(300);                // easter egg: poke 6 times
 ok(!isPic($("img"),"ASSET.artS(25)"),"egg: not shiny before");for(let k=0;k<6;k++){click($("pic"));await sleep(10)}
 ok(isPic($("img"),"ASSET.artS(25)")&&$("img").classList.contains("shiny")&&!ev("Q.sh"),"egg: 6 pokes turn it into its REAL shiny picture");await out();
 ok(ev("GM.cry.pool().length")===1025,"cry game uses all 1025 Pokémon");ev("GM.cry.pool=()=>[D[899]]");await menuStart("cry","10 questions");await sleep(150);
 ok(d.querySelectorAll("#opts .o img").length===4&&![...d.querySelectorAll("#opts .o img")].some(i=>i.classList.contains("px")),"cry game: 4 options with artwork");await out();
 ev("GM.t.pool=P0;GM.c.pool=()=>D.slice(0,151);GM.cry.pool=()=>D;SHINY_ODDS=20;ST.anim=1");
 // assets: every path the game builds exists on disk (skipped in the one-file build, where they are embedded)
 if(!ev("!!PACK")){const miss=[];for(let i=1;i<=1025;i++)if(!fs.existsSync(path.resolve(path.dirname(target),ev("ASSET.art("+i+")"))))miss.push("art "+i);
  for(let i=1;i<=1025;i++){for(const k of["artS","cry"])if(!fs.existsSync(path.resolve(path.dirname(target),ev("ASSET."+k+"("+i+")"))))miss.push(k+" "+i)}
  for(let i=1;i<=151;i++){for(const k of["spr","sprS"])if(!fs.existsSync(path.resolve(path.dirname(target),ev("ASSET."+k+"("+i+")"))))miss.push(k+" "+i)}
  ok(miss.length===0,"all artwork, shiny, sprite and cry paths exist on disk"+(miss.length?": "+miss.slice(0,5):""))}
 ok(plays.length>=8&&plays.every(p=>typeof p.p==="number"&&"n" in p&&p.m),"backend received "+plays.length+" valid plays");
 const fails=log.filter(l=>l.startsWith("FAIL"));console.log(log.join("\n"));console.log("\n"+(log.length-fails.length)+" passed, "+fails.length+" failed");console.log("ERRORS:",errs.length?errs:"none");process.exit(errs.length?1:0)})();
