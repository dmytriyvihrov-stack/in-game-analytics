# The events, and where in the code they go

## Rules for every event

1. **An event answers a question.** Write the question first. If nobody would change the game after reading the answer, leave
   the event out. The exception is raw play data that costs nothing extra (places, harm, choices): send it from the start,
   because a question asked next month cannot be answered with data that was never sent.
2. **Few names, many properties.** One `place_enter` with the place inside it, not forty events named after forty levels.
3. **Every batch carries the context**: a random player id, a session id, the number of the batch in the session, the build, the
   stage (`dev`, `playtest`, `demo`, `full`), the platform, and when the session began. Every event carries the seconds since
   then. Without the build and the stage half of the later questions cannot be asked at all.
4. **Names never change their meaning.** A new meaning gets a new name, or old and new builds can no longer be compared.
5. **Send names, not positions in a list.** An item is `fire_sword`, not `17`: the list will be reordered.
6. **Nothing personal.** No name, e-mail, platform account, typed text, exact address or machine name.

## The base set: every genre

"Place" is whatever the game is cut into: level, floor, room, puzzle, chapter, day, wave, match.

| Event | Properties | Put it | Answers |
|---|---|---|---|
| `session_start` | graphics card, cores, language | where the game has loaded and the player has agreed | who plays, and on what |
| `first` | step | at the moment of each funnel step, sent only once per player, ever | the funnel |
| `place_enter` | place, try number | in the one function that loads or starts a place, after it is playable | how far people get |
| `place_end` | place, result (`done`, `lost`, `left`), active seconds | in the one function that closes a place, whatever the reason | how long, how hard |
| `run_start`, `run_end` | run number, result (`won`, `lost`, `quit`), cause, place, seconds | where a run, match or save begins and ends | what stops people |
| `hurt` | by (who and with what), amount, place, health left | in the single function where the player loses health, after armour and dodges. Look also for health **paid as a price**: it often goes around that function | what is unfair |
| `offer` | kind, options shown, taken (or none), place | where a choice closes, also when the player declines | what is never picked |
| `gain`, `spend` | what, amount, from or on, place | in the wallet's own add and take functions, not at every shop | whether money means anything |
| `use` | feature | at the first use in a session | what nobody finds |
| `beat` | seconds without input | on a timer every 30 seconds | when someone vanished, and who left it running |
| `perf` | typical and slowest frames a second, place, resolution | at the end of a place, over the whole place | whether slowness costs players |
| `error` | where, short message, count | in the engine's error hook, the same error once a session with a count | bugs that look like design |
| `leave` | place, what screen | when the window closes or the tab is hidden | the exit point |

**The funnel's steps** come from the genre and the stage. A good set is 6 to 12 steps: the game opened, play pressed, the first
control used, each tutorial step, the first loss, **the second try**, the first place finished, the first big reward, the end of the
demo or the first chapter, a second day. The step from the first loss to the second try is the one most games forget.

**Heavier data, only for a question that needs it**: positions every 5 to 10 seconds for heat maps (only when places are
big, and only useful from some hundreds of players), every shot, every camera move.

## The placement table: the thing to hand over

Do not stop at a list of event names. Read the project, find the functions, and give this table before writing code:

| No. | Mark | Event | Question | File, line, function | Fires exactly when | Properties, and where each value comes from | Trap |
|---|---|---|---|---|---|---|---|

How to find the places:

1. **Search for the one door.** Look for the function that every case passes through: the one that takes health away, the one that
   changes the scene, the one that adds money, the one that opens the death screen. One call there beats twenty calls around it.
2. **No single door?** That is a finding. Propose a small one, or name every place that needs a call.
3. **Check who else calls it.** Enemies often lose health in the same function as the player. Tests, bots, replays, the
   editor and cheat modes also go through it: mark them with the `dev` stage or keep them out.
4. **Check when it runs twice.** A restart from the pause menu, a revive, a scene loaded in the background, a co-op partner.
5. **Check that it runs at all when the player leaves**: a quit to the menu, a closed window, a closed tab, a crash.

Traps seen in real projects:

- A field called health that holds the **largest** health and not the current one. Read what a value is, not its name.
- A new event that an older server refuses, and a client that marks a refusal as sent.
- The cause of a death is the last hit, and the last hit is often a leftover burn or a fall. Send who hit in the last ten
  seconds as well.
- A player who presses "play again" very fast ends one run and starts another in the same frame: the end must be written first.
- Time on a paused screen counted as play. Count active time.
- A loss that opens a menu which pauses the whole game also pauses the sender. Let the sender run through a pause.
- An unlocked item never offered looks like an unpopular one. Log what was on the table.

## Prove it before release

1. Play one run by hand with a pen: every place, loss and choice, with rough times.
2. Read the same run from the database and compare line by line.
3. Pull the network cable mid-run, play on, start again with the network: nothing lost, nothing twice, no pause in the game.
4. Say no to the question about data: the database must stay empty.
5. Close the window in the middle of a place: the place and the exit must be there.
