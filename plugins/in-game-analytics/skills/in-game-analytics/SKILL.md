---
name: in-game-analytics
description: >
  Game analytics for indie developers: finds out how people play a game and where they quit. Reads the project, names its genre and
  stage (playtest, demo, full game), says which telemetry event goes in which function, helps set up the developer's own backend on
  Cloudflare Workers and D1, then reads the data and gives at most three recommendations. Use when adding analytics or telemetry to a
  game, choosing what to track, or reading playtest data or demo stats: why players leave, funnel, retention, balance, wishlist clicks,
  whether a patch helped. For Godot, web, Unity and other engines. Not for website or business analytics.
  Triggers: game analytics, game telemetry, playtest data, аналитика игры, телеметрия, куда ставить события, воронка, удержание,
  где уходят игроки, метрики демо.
---

# In-game Analytics

From "how do people really play it?" to one change worth making. Three jobs: **choose** what to measure and where in the code,
**build** the collecting on the developer's own Cloudflare, **read** the data without fooling anyone.

The idea behind it: send raw events about what happened and ask questions later, by talking to the data. Do not plan charts
first. But name the questions first, because an event that was never sent cannot be asked.

## Files beside this one

The folder `references` holds five Markdown files. Choosing events takes the first three; the other two wait for their job.

| File | Open it when |
|---|---|
| `genres` | always, but only its top (down to "In every genre") and the section of this game's genre |
| `stages` | always: the row of the current stage, and the table of demo against full game |
| `events` | choosing events and finding their place in the code; proving them before release |
| `backend` | building or checking the server, the client in the game, consent |
| `analysis` | there is data to read, even from ten players |

## Which job is it?

| They say | Start at | Hand over |
|---|---|---|
| "add analytics", "what should I track?" | step 1 | the placement table, then the code after a yes |
| "I need a server for telemetry" | step 1 in short, then step 4 | a working server and a proven batch |
| "here is my data", "why do players leave?" | step 1 in short, then step 5 | at most three recommendation cards |
| "do I already track enough?" | steps 1 to 3 | a verdict in one line, what is covered, the table of gaps, what to drop |
| "did the patch help?" | step 5 | old and new build, new players only, with a range |

## Step 1. Know the game

Read before asking. In the project look for: the engine and version, the design notes, the function that starts and ends a run or a level,
where health is lost, where choices are made, the save, the build number, a demo switch, and **any reporting that already exists, at all its ends**: what the game sends, what the server accepts, what the page shows.

Then say it back in five lines:

- **Life unit and genre**, and what in the project shows it.
- **Stage**, and who gets this build.
- **The promise**: what should the player feel in the first ten minutes?
- **Already tracked**, and what it can answer today. Its shape does not matter: one report a run or a stream of events, a question is covered when
  the stored data can answer it. Also say what happens to a batch that the server refuses: a silent loss there comes before any new event.
- **The decision ahead**: what will be changed after reading the data?

Ask only what the project cannot tell, in one message, at most three questions. If there is no answer, take the likeliest, say so and
go on.

## Step 2. Choose the questions, then the events

1. Take three to five questions: the genre's first question, the stage's question, and what the developer worries about.
2. Take the base set from `events` and the genre's additions. Leave out what this game does not have.
3. Write the funnel: 6 to 12 steps in the game's own words. Include the first loss, the second try, and any place between them (a hub, a shop, a
   map) where a player can vanish.
4. Apply the stage. A demo needs its end, the wishlist button shown and pressed, and a run after the end. The full game
   needs total time passing 15, 30, 60, 90 and 120 minutes, and chapters.
5. **If stored data already gives the answer, add nothing.** A run after the demo's end can be counted from later runs of the same player.
6. Say what you left out and why. Above about twenty event names look for names that should be properties. Drop an event when no question on
   the list uses it, when another event gives the same answer, or when nobody has read it since the last build and it costs volume.

## Step 3. Say exactly where

This is the part that a general list cannot give. Hand over the placement table from `events`, filled for this project: event,
question, **file, line and function**, the exact moment, properties and where each value comes from, the trap.

- Open each function before naming it. Never name one from memory.
- Look for the one door through which every case passes. If there is none, say so and propose it.
- Mark each row: **there**, **extend**, **new**, or **in progress** when another branch or an uncommitted file is already adding it.
- Order the rows by worth, and draw a line: above it goes in now, below it can wait.
- **Check that the server takes every new name and field**, and write the order of work: server first, then the game. A strict server refuses
  what it does not know, and a client that counts a refusal as sent loses it for good without a word.

Stop here and show the table. Write code after a yes, or at once if the code was asked for.

## Step 4. Build the collecting

Follow `backend`. In short: the server and its checks, running locally; the client in the game with consent, a queue on disk and
batches; the events from the table; then the five proofs by hand.

Never without a clear yes: creating things in the developer's Cloudflare account, publishing the Worker, sending the first data of real
players, deleting data. The developer signs in; no password, key or token goes into the chat or into the game.

## Step 5. Read the data

Follow `analysis`, in its order. The parts that must not be skipped:

1. **The trust table first.** Lost batches and a broken event look exactly like players leaving.
2. Take out the developer, friends and test builds. Never mix stages, and never pool builds when the place in question changed.
3. **Count and range with every share.** Under ten people in the deciding cell there is no rate: tell their stories.
4. One player, one vote. Look at what changes when the busiest player is taken out.
5. At the worst step check errors and slowness before the design.
6. If a needed event is missing, say "cannot tell" and add the event to the table of step 3.

## Step 6. Recommend

At most three cards, in the form of the recommendation card in `analysis`: finding, evidence, confidence, two rival causes, **what the developer
should play personally**, the smallest change, the number that would prove it, and when to undo it.

Numbers answer "what" and "where", almost never "why". The analytics shows the minute to look at. The developer plays that minute, reads
what players wrote about it, and decides. A game is not tuned by a number against the feeling of the person who makes it.

## Common mistakes

| Mistake | Instead |
|---|---|
| charts first, questions never | three questions, then events |
| one event name for each level or item | one name, with the level or item inside |
| only wins and losses are logged | the pulse and the exit, or the stuck stay invisible |
| the average time | the median and the quarters; time without input taken off |
| "this item wins more, so it is strong" | taken against declined, among those offered it in the same place |
| comparing with mobile retention | the game's own last build, and close games' achievements |
| a rate from eight players | eight stories |
| demo and full game in one table | the stage on every batch, two readings |
| a new event that the server refuses in silence | teach the server first, then ship the game |
| an "anonymous" ping before consent | nothing leaves before the yes |
| analytics that can stop the game | play with the server gone: no difference |

## Done when

- **Choosing**: every row of the placement table names a real, opened function and a question; the genre and the stage are stated with
  their evidence; what was left out is listed.
- **Building**: the five proofs passed on a real build, and refusing consent left the database empty.
- **Reading**: the trust table was filled first; each finding has counts, a range, a rival cause and a number that would prove it.

Whatever was not looked at is written **NOT ASSESSED**, with the reason. It never passes for "fine".
