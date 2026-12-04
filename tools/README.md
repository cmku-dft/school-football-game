# Test tools

These scripts check `../index.html` without a browser. They were written while building the game with Claude, because the Claude workspace has no iPad or real browser. None of them is loaded by the game.

Setup (only `render.js` needs the packages; it needs `@napi-rs/canvas` 1.2 or newer, as 0.1.x ran out of memory on a full match):

```
cd tools
npm install
```

## Functional tests

```
npm test
```

| Script | What it checks |
|---|---|
| `test-moves.js` | Dodge floors a tackler, special shots for Wen and Mei, switching player, sprint drains stamina, control follows a pass |
| `test-stars-shop.js` | Buying and equipping with stars, refusal when short, match select, locked matches, match stats saved |
| `test-team-coins.js` | Coin shop (specials, chip skill, training levels), team selection, every special shot, a recruited captain's move |
| `test-music.js` | Music data is well formed, the scheduler runs against a stub AudioContext, each tune loops, the tune follows the match, pause and Off are silent. It cannot tell you how the music sounds |
| `test-cup.js` | Cup lock, league table and simulated results, draw without golden goal, final with golden goal, prizes, trophies, a new cup, and that every new captain move fires |
| `test-six-lob.js` | The 4/6-a-side button on the title screen, a full 6-a-side match, the chip shot and Meteor clearing a defender in the lane, Smash throwing a defender aside |

Each prints an object of results. The named checks (for example `boughtBlue`, `switched`, `zigzag`) should be `true`. The per-shot detail fields (`curve`, `fire`, `zig`, `smash`, `decoys`) describe which kind of shot was fired, so `false` is normal there. They run the game logic against a stub canvas, so they do not catch drawing errors. The tap tests recompute button positions with the same formulas as the game: if a screen layout changes, update the formulas in the test too.

## Balance simulation

```
node balance-sim.js ../index.html 8 1      # strong bot, 8 matches per class
node balance-sim.js ../index.html 8 0.6    # weaker bot standing in for a child
node balance-sim.js ../index.html 8 1 1 6  # 6-a-side on the larger pitch (5th argument 0 turns player switching off)
node balance-sim.js ../index.html 8 0.6 1 4 '<save-json>' cup   # the five cup schools, then a final against the strongest
node balance-sim.js ../index.html 8 0.6 1 4 '{"up":{"spd":5,"stam":5,"shot":5,"tkl":5,"pow":5}}'  # with a save, here full training
```

Prints goals for, goals against and wins for each of the 13 classes. The bot uses the default team with no training, sprints and uses special shots, but never dodges or switches player. Matches are 90 seconds. Results vary a lot between runs at low match counts.

Targets used so far: the weak bot wins most of grade 4, about half of grade 5 and little of grade 6; the strong bot wins most matches but the last classes are close.

## Render to PNG

```
node render.js ../index.html <lang> <width> <height> <out-prefix> <char> <mode> <stage> '<save-json>' <env> <team-size> [cup-school 0-4] [f]
node render.js ../index.html th 1024 704 out/a wen touch 6 '{"front":8}' rain
```

- `lang`: `th` or `en`; `char`: `wen` or `mei`; `mode`: `touch` or `kb`
- `stage`: season position 0 to 12; `save-json`: contents for the `kickers_save` key; `env`: `sun`, `hot`, `rain`, `wind`, `concrete`, `dusk`; `team-size`: `4` (default) or `6`
- Writes `<prefix>-title.png`, `-stages`, `-shop`, `-coins`, `-trophy`, `-team`, `-intro`, `-play`, `-charge`, `-goal`, `-goal2`, `-end`, and plays one full match with a bot.

This uses a real canvas implementation, so it catches errors in drawing code that the stub tests miss (for example a variable named the same as a drawing function). The white circle in the top-left of play frames is the bot's joystick and is not a bug. Digits can show a slashed zero because two font subsets are registered; real browsers do not do this.

## What these tools cannot tell you

Frame rate on a real iPad, touch comfort, sound, mouse input, and whether the game is fun. Those need a person.
