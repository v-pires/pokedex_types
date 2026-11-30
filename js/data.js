/* js/data.js — Pokémon data (from data/pokemon.js), type colours and ranks. */

const TY={B:["Bug","#a8b820"],K:["Dark","#705848"],X:["Dragon","#7038f8"],E:["Electric","#f8d030"],A:["Fairy","#ee99ac"],C:["Fighting","#c03028"],F:["Fire","#f08030"],Y:["Flying","#a890f0"],H:["Ghost","#705898"],G:["Grass","#78c850"],D:["Ground","#e0c068"],I:["Ice","#98d8d8"],N:["Normal","#a8a878"],P:["Poison","#a040a0"],S:["Psychic","#f85888"],R:["Rock","#b8a038"],T:["Steel","#b8b8d0"],W:["Water","#6890f0"]};
const TCODE={bug:"B",dark:"K",dragon:"X",electric:"E",fairy:"A",fighting:"C",fire:"F",flying:"Y",ghost:"H",grass:"G",ground:"D",ice:"I",normal:"N",poison:"P",psychic:"S",rock:"R",steel:"T",water:"W"};
const D=POKEMON_DATA.map(p=>({n:p.name,i:p.id,t:p.types.map(x=>TCODE[x]),gen:p.gen,r:p.rarity}));   // D[i-1] = Pokémon #i (data/pokemon.js)
const EV=POKEMON_DATA.map(p=>p.evolvesFrom),HT=POKEMON_DATA.map(p=>p.height),WT=POKEMON_DATA.map(p=>p.weight);   // evolves-from #, height (dm), weight (hg)
const gen=i=>D[i-1].gen,isLeg=i=>!!D[i-1].r;      // r = "legendary" / "mythical" / ""
const CH={};EV.forEach((p,k)=>{if(p)(CH[p]=CH[p]||[]).push(k+1)});          // CH[parent] = children
const stage=i=>EV[i-1]?(EV[EV[i-1]-1]?3:2):1;
const chip=(k,j=0)=>{const c=mk("span","chip",TY[k][0]);c.style.background=TY[k][1];c.style.animationDelay=j*120+150+"ms";return c};
const TT=p=>p>=90?"Pokémon Master":p>=70?"Gym Leader":p>=50?"Ace Trainer":p>=30?"Rookie Trainer":"Youngster";
const TV=c=>c>=30?"Legendary Trainer":c>=20?"Champion":c>=10?"Elite Four":c>=5?"Gym Leader":"Rookie Trainer";
