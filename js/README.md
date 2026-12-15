# Black Dragon II, the scripts

No build step and no modules. `index.html` holds the page, the audio engine, the states and the visualizer shader in one inline script; then the files below load in this order as plain `<script>` tags. Every file shares one global scope: a top-level `const`, `let` or `function` in one file is visible to every file after it.

Order matters. Most later blocks wrap or extend something an earlier one made (for example a later block wraps `noteOn` or `GROOVE.play`, or adds CSS that overrides an earlier panel), so a block can move later only if nothing after it leans on it. To add a feature, add a block at the end of the file it belongs to, or a new numbered file at the end.

Each block starts with a header comment in capitals, `/* ================= NAME ================= */`. Search for the name to find a block.

Parts of the screen that keep themselves in place or in step (a panel placed under another, a button lit while something plays) join one shared clock with `EVERY(name, ms, fn)` from `00-clock.js` instead of starting their own timer; `EVERY.list()` in the console names every job. Timers that keep sound in time keep their own.

Every drawing loop's `requestAnimationFrame` goes through the Monad (`monad.js`, loaded in the page's head before the main script). It feeds the loops 30 times a second on phones (20 under heavy load) and at most 60 on computers, and `MONAD.rest(true)` stops all pictures while the sound plays on. `?monad=off` turns it off for comparison; `MONAD.report()` in the console names the heaviest loops. Do not skip frames by hand on phones: the Monad sets the pace.

When any file changes, raise the `?v=` stamp on every script tag at the foot of `index.html` (the same value on all of them), so browsers fetch the new files.

| file | what it holds |
|---|---|
| `monad.js` | the Monad: one heartbeat for every drawing loop (loaded in the head, before the main script) |
| `00-clock.js` | one clock for the parts of the screen that look after themselves (`EVERY`) |
| `01-bank.js` | the sound bank: every tone, layer and sound the board can play, its levels, the every-sound list and the codex |
| `02-env.js` | the stones: their sounds, levels, scales, the stone panel, sounding now and the mobile tabs |
| `03-rituals.js` | healing table, body programs and trance inductions, rites, the forge, the Monad that revs |
| `04-board.js` | tunings, reset and volume, the mixer, sessions, dice, the sand plate, the Proof screen, video, silence, the audio readout |
| `05-umbra-phantoms-transmute.js` | Umbral Ocean, the keys bar, phantoms, the transmutation deck, the Dreamachine, the loop player, the dial engraving |
| `06-voices.js` | the vowel space, the Ascension engine and its voice, the stone key voices (undine, lodestone, hourglass, dune sitar), chords, the Monad voice |
| `07-grooves-and-groups.js` | grooves, the four menus (Vision, Sound, Rituals, Session), the Dream spells, the light warning, layout pieces |
| `08-stones-and-realms.js` | realm keys, press again to silence, cymatics placing, stone films, vision dials, the Proof readout, Black Magic, Seraph, realms, stone scales |
| `09-keymap-timer-help.js` | the key map, the timer, the ? notes, rituals drop you in |
| `10-breath-and-tide.js` | Obsession's breath clock (Spiritus) and tide of heat (Aestus) |
| `11-fornax-midi-possess.js` | Fornax, the second press, easier reading, the furnace on phones, MIDI, Possess, dials let go, the deck fits the window |
| `12-vigil-mixer-layout.js` | the Vigil, body program films, the one mixer, the layout cleanup, the phone keys, cymatics and stone sounds under the Proof |
| `13-stone-jewel.js` | the stones as gems, the stone jewel, sand in glass, glitter in the keys, the board takes the stone's colour |
| `14-songs.js` | the gem song player and its gem, see-through states, the Proof restyled, the Monad's colours, the stone in the dial, the twins, the dial's ring and lever |
| `15-key-dials.js` | the key dials, the phone slimmed, hidden buttons, the Proof and Theta size |
| `16-zippers.js` | the volume slider, drawn for each stone |
| `17-dials-keys-and-readout.js` | Black Magic in black, the vision dials, analog dials, Theta, the furnace flame, the transmute dial, taller keys, the bottom row, sounding now, slower films, the readout |
| `18-rest-pause-and-door.js` | the two windows, the pearl, the board rests, the twins see the transmutation, the glittering pause, songs only, no loops, the panel rims, the front door, the music button on phones |

## The blocks in each file

**00-clock.js**: THE BOARD'S CLOCK.

**01-bank.js**: one table of data.

**02-env.js**: one table of data.

**03-rituals.js**: HEALING TABLE: banks of held tones, each in one of five tone recipes; PROGRAM RUNNER: body programs and trance inductions; RITES, carried over from Black Dragon 01; THE FORGE: an intention made into a seal on a planet's square; THE MONAD: hold to rev through its five stages.

**04-board.js**: tunings, as in Black Dragon 01; reset and volume; phones: no text selection or callout on the keys, and keep the screen awake; THE MIXER: five faders with level lights, as in Black Dragon 01; sessions: one shape for files and for the three save slots; journey lengths, dice and freeze; the sand plate: cymatics in real grains, inside the centre dial; the small screen in Proof: spectrum, figure, seal; video: a vertical clip of the glass with the sound, for sharing; the intro: the live effect shows itself off until you step through the lens; silence: empty the board so the sound is built up from nothing; audio health readout: add ?diag to the address to see it.

**05-umbra-phantoms-transmute.js**: UMBRA: the hidden heart of the Universe stone; the Keys bar: choose the keyboard's voice from directly over the keyboard, centred; PHANTOMS: sounds the ear finishes for itself; THE TRANSMUTATION DECK: the clip run through the machines of the image underground; THE DREAMACHINE: flicker watched through closed eyes; LOOPS: the grooves made for Varanus Salvation; the dial's engine-turning: guilloché, thin-film rim, a ripple on the beat.

**06-voices.js**: THE VOWEL SPACE: the seven vowels of the rites as a place you can sing through; THE ASCENSION ENGINE: the same sound engine as Black Dragon: Ascension; ASCENSION'S VOICE FOR V2'S OWN INSTRUMENTS (pilot, 2026-11-27); UNDINE AND LODESTONE: the keys of Wet and Magnetism; HOURGLASS: the keys of Sand; DUNE SITAR: the keys of Sand; CHORDS AND MAGIC CHORDS: the keyboard modes of Black Dragon: Ascension; THE MONAD'S VOICE, from Black Dragon: Ascension (MonadVoice.h, 2026-11-28).

**07-grooves-and-groups.js**: GROOVES: rhythm played live by the synth, in the styles of the loops; THE FOUR GROUPS: Vision, Sound, Rituals, Session; THE DREAM SPELLS, as Ascension's Dream page; ONE LIGHT WARNING, ON THE DOOR; LAYOUT PIECES (2026-11-27, evening).

**08-stones-and-realms.js**: REALM KEYS: each stone brings its Ascension realm voice to the keys; PRESS AGAIN TO SILENCE; CYMATICS IN THE MONAD OR THE CENTRE DIAL; VISUALIZER BY THE VISION DIALS; LIVING STONES; EACH STONE BRINGS ITS OWN VISUALIZER; TAKE IT WITH YOU, AND SAND YOU CAN DRAG; TWO NEW VISION DIALS, POSSESS BY THE DIALS; THE PROOF READOUT AS LIQUID; BLACK ALTAR: the Black Magic stone's own voice; BLACK MASS: the Black Magic stone's keys; REALM KEYS ABOVE THEIR STONES; SERAPH: Celestial's keys; POSSESS, DARKER AND MODERN; REALMS, PART ONE: Black Magic, Blood, Dragon; THE DIALS, TIDIED; A SMALL DREAM BUTTON BY THE DIALS; EACH STONE ITS OWN SCALE AND ROOM.

**09-keymap-timer-help.js**: KEY MAP; THE TIMER; THE ? BUTTON; RITUALS DROP YOU IN.

**10-breath-and-tide.js**: one table of data.

**11-fornax-midi-possess.js**: FORNAX; A SECOND PRESS PUTS IT AWAY; EASIER TO READ (2026-11-29); THE FURNACE ON PHONES; MIDI; POSSESS, THE SOUNDSCAPE; DIALS LET GO; THE DECK FITS THE WINDOW.

**12-vigil-mixer-layout.js**: VIGIL: SET IT AND LET IT PLAY; EACH BODY PROGRAM ITS OWN PICTURE; THE ONE MIXER; THE LAYOUT CLEANUP; THE KEYS CLEAR THE TAB BAR (phone, 2026-12-12); CYMATICS IN THE PROOF'S PLACE; THE STONE SOUNDS UNDER THE PROOF; THE DIAL ROW TIDIED.

**13-stone-jewel.js**: THE STONES AS GEMS; THE PROOF'S WAVE TAKES THE STONE'S COLOUR; THE STONE JEWEL; THE SAND IN GLASS; GLITTER IN THE KEYS; THE BOARD TAKES THE STONE'S COLOUR.

**14-songs.js**: HEY GOD: DRAGON'S SONG, IN TEN STEMS; THE SONG'S GEM BESIDE THE DRAGON STONE; SEE-THROUGH STATES; THE PROOF, RESTYLED; THE MONAD IN THE STONE'S COLOURS; THE STONE IN THE DIAL; THE TWINS BESIDE THE DIAL; SLEEP SHOWS ONLY THE SPHERE; THE DIAL'S RING, ITS LEVER AND THE SONG AT THE DOOR; HEY GOD, CLEAR OR WARM.

**15-key-dials.js**: THE KEY DIALS; THE PHONE, SLIMMED; THE DREAM BUTTON HIDDEN; THE PROOF AND THETA 10% SMALLER; THE KEY MAP BUTTON HIDDEN.

**16-zippers.js**: THE ZIPPERS: THE VOLUME SLIDER, DRAWN FOR EACH STONE.

**17-dials-keys-and-readout.js**: BLACK MAGIC IN BLACK; THE VISION DIALS GET ROOM; ANALOG DIALS; THETA UNDER THE PROOF; THE VISION DIALS UNDER THETA; THE FURNACE, ALIVE; THE TRANSMUTE DIAL CLICKS; FOUR VISION DIALS TAKEN OUT; TALLER KEYS; THE VISION DIALS TURN TRUE; THE KEYS' GOLD VOLUME; THE BOTTOM ROW EVENED; THE DIAL'S RING STEPS THE STONES; SOUNDING NOW, BETTER BUTTONS; SLOWER FILMS; SOLID VISION DIALS; THE READOUT GOES ROUND.

**18-rest-pause-and-door.js**: THE TWO WINDOWS; THE PEARL; THE BOARD RESTS; THE TWINS SEE THE TRANSMUTATION; A NEW STONE, A CLEAN PICTURE; THE STATES REST UNDER THE SONG; ROOM ABOVE THE KEYS; THE GLITTERING PAUSE; SONGS ONLY; NO LOOPS; THE PANELS TAKE THE STONE'S TWO COLOURS; THE KEY DIALS IN TWO ROWS; THE FRONT DOOR; THE MUSIC BUTTON ON PHONES; THE VISION DICE.
