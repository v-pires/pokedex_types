/* js/audio.js — sound effects (Emerald's note data played with oscillators) and Pokémon cries (assets/cries/). */

const SE=window.SFX_DATA||{};   // sound-effect note data (data/sfx.js)
let AC;
const note=(n,t,d,v,w)=>{const o=AC.createOscillator(),g=AC.createGain(),t0=AC.currentTime+t;o.type=w;o.frequency.value=440*2**((n-69)/12);g.gain.setValueAtTime(.08*v/127,t0);g.gain.exponentialRampToValueAtTime(.0008,t0+d);o.connect(g);g.connect(AC.destination);o.start(t0);o.stop(t0+d+.02)};
function sfx(k){if(!ST.snd||!SE[k])return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume();SE[k].forEach(([t,d,n,v,tr])=>note(n,t,Math.max(d,.05),v,tr%2?"square":"triangle"))}catch(e){}}
const cry=i=>{try{new Audio(ASSET.cry(i)).play().catch(()=>{})}catch(e){}};
document.addEventListener("click",e=>{if(e.target.closest("button"))sfx("select")});
