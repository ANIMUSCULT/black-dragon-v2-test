# The Monad: handoff (2026-12-15)

Branch `monad-governor`. Not merged into `main`, so the live site is unchanged.

## What it is
`js/monad.js` takes the place of `requestAnimationFrame` for the whole page. Every drawing loop still calls
`requestAnimationFrame` as before; the Monad keeps one heartbeat and feeds the loops at a set pace:
- phones: 30 a second, stepping down to 20 when the drawing work per beat stays heavy, back up when it eases;
- computers: at most 60 a second (a 120 Hz screen no longer doubles the work);
- `MONAD.rest(true)` stops every picture while the sound plays on; `MONAD.rest(false)` wakes them.
Sound is not touched: the audio engine runs on the audio thread and its own timers.

## What changed
- `js/monad.js` (new), loaded in `index.html` just before the main inline script.
- Three loops that skipped every other frame on phones (`frame` in index.html, the sigil loop in 08, the gem loop in 14)
  now skip only when the Monad is off, so phones do not drop to 15 a second.
- All script stamps raised to `?v=1215mo`. `js/README.md` notes the rule.

## Measured (headless Chromium as an iPhone 13, board open, 6 seconds)
- drawing-loop runs per second: 402 with `?monad=off`, 206 with the Monad: about half the drawing work on phones.
- No page errors in either mode, on phone or computer sizes.
Not measured yet: battery, heat and audio dropouts on a real phone. Headless software graphics are much slower than a
phone, so treat these numbers as direction, not proof.

## How to check on a real phone
1. Open the page with `?diag` (audio health readout), play the same song and state for 5 minutes.
2. Repeat with `?monad=off&diag`.
3. Compare dropouts and stalls in the readout, and how warm the phone gets. Repeat once more each way.
4. `MONAD.report()` (Safari Web Inspector) lists the heaviest loops by name: start optimizing from the top.

## Next, in order (owner's direction: the phone becomes a sound machine)
1. Phone sound machine: open on the altar, presets and tones to mix (sleep, study, ritual); no keyboard on phones.
   Keep the keyboard on the website and in Ascension.
2. Rest the pictures on phones when the screen is idle or in Sleep mode (`MONAD.rest(true)`), and wake on touch.
3. Audio crackle on phones, suspects to check with `?diag`:
   - about ten AudioWorklet engines share the one audio thread (limiter, master, hall, Ascension voices, Lodestone,
     Hourglass, Sitar, Monad voice, health, recorder); on phones load only those the chosen preset needs;
   - about 97 oscillators are created, and Web Audio runs them even at zero volume: stop or disconnect idle ones;
   - live key voices on top of drones and stems (goes away with the keyboard on phones);
   - feed the health readout's dropout count to the Monad, so pictures slow down first when the sound is struggling.
