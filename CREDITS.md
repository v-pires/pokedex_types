# Credits and legal notes

This is a non-commercial fan project. **Pokémon and all related names, artwork, sprites, cries and music are trademarks
and copyrights of Nintendo, Creatures Inc. and GAME FREAK inc.** This project is not affiliated with or endorsed by them.

| What | Where it is used | Source |
|---|---|---|
| Pokémon names, types, evolutions, height, weight | `data/pokemon.json`, `data/pokemon.js` | [PokéAPI](https://pokeapi.co) CSV data (`scripts/build-data.py`) |
| Official artwork (resized to 150 px) | `assets/artwork/` | [PokéAPI/sprites](https://github.com/PokeAPI/sprites) (`scripts/fetch-assets.py`) |
| Shiny official artwork (resized to 150 px) | `assets/artwork_shiny/` | [PokéAPI/sprites](https://github.com/PokeAPI/sprites) |
| 16-bit Gen 1 sprites (FireRed / LeafGreen), normal and shiny | `assets/sprites/`, `assets/sprites_shiny/` | [PokéAPI/sprites](https://github.com/PokeAPI/sprites) |
| Cries of all 1025 Pokémon (original cries where available, converted to 8-bit 11 kHz WAV) | `assets/cries/` | [PokéAPI/cries](https://github.com/PokeAPI/cries) |
| Sound-effect *note data* (select, Poké Ball opening, correct/wrong, …) | `data/sfx.js` | MIDI files of [pret/pokeemerald](https://github.com/pret/pokeemerald), played with synthesised waves (`scripts/build-sfx.py`) |
| Poké Ball pixel sprites | `assets/balls/` | cut from a sprite sheet supplied by the project owner (original author unknown) |
| Press Start 2P (CodeMan38), VT323 (Peter Hull) | `assets/fonts/` | Google Fonts, SIL Open Font License 1.1 (licence texts are next to the fonts) |

The source code (`index.html`, `css/`, `js/`, `scripts/`, `tests/`) is MIT licensed, see `LICENSE`.

## If you put this on a public GitHub repository
The artwork, sprites, cries and sound data above belong to their owners and can be removed on request. A safe setup is to
commit only the code and let people download the assets themselves:

```
# add to .gitignore
assets/artwork/  assets/artwork_shiny/  assets/sprites/  assets/sprites_shiny/  assets/cries/  assets/balls/
data/sfx.js
```

then tell users to run `python3 scripts/fetch-assets.py` and `python3 scripts/build-sfx.py` once (see README). Keeping the
repository private, or only sharing the project with friends, is also fine.
