/* js/leaderboard.js — optional online leaderboard.
   A backend is any object:   { async submit(play) -> { uid, docs: [ { id, plays: [ {n, m, p, t}, ... ] }, ... ] } }
     play = { n: questions (0 = survival), m: game id, p: score, t: timestamp }; docs = every player's stored plays (uid = this player's id).
   Plug yours in before the game scripts run:   window.LB_BACKEND = { submit: async play => { ...Firebase / Supabase / your API... } };
   Inside Claude the artifact database is used automatically. With no backend the results screen just shows your personal best. */

const LB_CLAUDE={async submit(play){
 const [user,db]=await lim(Promise.all([claude.use("user"),claude.use("db")]));if(!user||!db)throw 0;
 const uid=await lim(user.id());if(!uid)throw 0;
 const ref=db.doc("results/"+uid),sn=await lim(ref.get()),plays=(sn.exists&&sn.data().plays)||[];
 await lim(ref.set({plays:[...plays,play].slice(-30)}));
 const all=await lim(db.collection("results").get());
 return{uid,docs:all.docs.map(d=>({id:d.id,plays:(d.data().plays)||[]}))}}};
const LB={backend:()=>window.LB_BACKEND||(typeof claude!=="undefined"&&claude&&claude.use?LB_CLAUDE:null)};
