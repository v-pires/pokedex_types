/* js/config.js — where the game finds its files.
   Every image and cry goes through ASSET, so moving a folder means changing it here (paths are relative to index.html).
   scripts/bundle-single-file.py defines window.ASSET_PACK to build a one-file version with everything embedded. */

const ASSET_BASE = "assets/";
const p4 = i => String(i).padStart(4, "0");                 // 25 -> "0025", the numbering used by the files in assets/
const PACK = window.ASSET_PACK;                              // only exists in the single-file build
const ASSET = {
  art: i => PACK ? "data:image/webp;base64," + PACK.art[i - 1] : ASSET_BASE + "artwork/" + p4(i) + ".webp",   // official artwork, #1-#1025
  spr: i => PACK ? "data:image/png;base64," + PACK.spr[i - 1] : ASSET_BASE + "sprites/" + p4(i) + ".png",     // 16-bit sprite, Gen 1 only
  artS: i => PACK ? "data:image/webp;base64," + PACK.artS[i - 1] : ASSET_BASE + "artwork_shiny/" + p4(i) + ".webp",   // shiny official artwork, #1-#1025
  sprS: i => PACK ? "data:image/png;base64," + PACK.sprS[i - 1] : ASSET_BASE + "sprites_shiny/" + p4(i) + ".png",     // shiny 16-bit sprite, Gen 1 only
  cry: i => PACK ? "data:audio/wav;base64," + PACK.cry[i - 1] : ASSET_BASE + "cries/" + p4(i) + ".wav",       // cry, #1-#1025
};
let SHINY_ODDS = 20;                                         // 1 in N Pokémon shows up shiny in the Types games (0 = never)
