# The genre decides what to measure

## Find the genre by its life unit

Store tags mislead: one game carries twenty. Ask what the player **starts, finishes or loses, and starts again**, and find that
in the code: the function that resets the world, the save format, the level list, the lobby.

| Life unit | What it looks like in a project | Genre | The first question |
|---|---|---|---|
| a run | a random seed, a reset of everything on death, unlocks kept between runs | action roguelite, bullet heaven, deckbuilder | do they start another run after losing? |
| a level or an attempt | a list of levels, a respawn, stars or times | platformer, linear action, puzzle | which level stops them? |
| a checkpoint in one long story | chapters, scenes, save points | metroidvania, story, horror | where is the last save of those who left? |
| a reset with time away | growing costs, offline income, prestige | idle, incremental | do they reach the first reset? |
| a match or a mission | sides, waves, turns, a result screen | strategy, tower defence, auto-battler, versus | does a result lead to another match? |
| a save | a world, a base, a city that lives for hours | builder, management, survival, open world | how old is a save when it is dropped? |
| an evening of a group | lobby, host and clients | co-op | did the group form, and did it come back? |

**A hybrid** takes the unit of the thing that is lost on failure, then borrows two or three metrics from its second genre. A city
builder played in short runs uses the run's table and adds the builder's "first crisis".

Tell the developer in one line: the unit, the genre, what in the project says so. Ask only if two units fit equally well.

**The numbers for one genre are not targets for another.** Mobile day-1 and day-7 retention, session counts and fail rates come from
endless free games with bought traffic. A paid game that ends in five hours has done its job when the player leaves.

## In every genre

1. Never read one pooled average. The makers of Slay the Spire 2 published 240 million runs: 25% won overall, yet 16% on the lowest
   difficulty and about 17% on the highest (May 2026). The pooled number described neither.
2. Split by experience first: try 1, 2 to 5, 6 to 20, more. Then by difficulty, then by build.
3. Report players and runs apart. One person with 300 runs outvotes a hundred newcomers.
4. Log what was offered, not only what was taken.
5. Losses and completions alone hide the stuck. Replica Island logged only those two, and a puzzle where people got stuck and
   left stayed invisible until players complained. The pulse event is for that.

In the tables below "add" means: on top of the base set in the events file.

## Action roguelite, bullet heaven

Ask: does a player who dies on run 1 start run 2? What ends runs at each experience level? Do items change how people play?

| Add | A bad reading | Try first |
|---|---|---|
| time from a loss to the next run, with the run number; each step through the hub between runs | drops hard after run 1 or 2, or in the hub | a faster restart, something gained on the first death, a shorter hub |
| the furthest place, with the run number and the level of permanent upgrades | flat over the first ten runs | teach the danger that kills; steadier growth |
| at a loss: killer, its attack, health on entering this room and this floor, everything that hit in the last ten seconds | one source far above the others | make it readable before making it weaker |
| each offer: options, taken, place | almost never taken when offered | rewrite its text, then its strength |

Misread often: a low win rate as "too hard" (Slay the Spire averages 9% on its lowest difficulty and is loved); growth from permanent
upgrades as learning; a rarely taken item with many wins as too strong, when it is only for specialists.

Real case: the makers of Dome Keeper logged purchases to find ignored upgrades and strengthen them, compared win rates by world
and weakened one start, then later switched the logging off as too large for their needs. Budget the volume.

## Deckbuilder, turn-based roguelite

Ask: is every card a real choice for someone? Which fight costs most health to which deck? Do people climb after the first win?

| Add | A bad reading | Try first |
|---|---|---|
| each pick with what it was taken over, act, experience | near zero in every group | rework it: nobody sees it as a card |
| health lost in each fight, enemy, kind of deck | one enemy crushes one kind of deck | soften that counter |
| each fight: turns, cards played | long fights already decided | end them sooner |
| difficulty tried after the first win | few try the next | a smaller step, a visible reward |

Misread often: cards read alone when they live in a combination; making all cards equal, when the aim is a purpose for each.

## Platformer, metroidvania, linear action

Ask: which level or boss do people never come back from? Is it hard or unclear? Do help options keep them in?

| Add | A bad reading | Try first |
|---|---|---|
| attempts by level, the position of each death | a jump out of line with the neighbours | ease or move that level |
| time in the level beside deaths | long time, few deaths | they are lost: signs, light, a landmark |
| boss tries before stopping for the day | many leave after few tries | shorten the way back |
| help options switched on, and where | most turn them on at one place | that place, not the option |

Misread often: many deaths as bad. With an instant respawn a death costs a second, so read deaths beside exits. Real case: in
Replica Island a mass of deaths in pits came from the camera. Showing the floor cut them sharply: the jumps were not the problem.

## Puzzle

Ask: which puzzle ends the game? Is it hard thinking or a missing rule? Is the order right?

| Add | A bad reading | Try first |
|---|---|---|
| time to solve, moves, resets, hints | the slowest tenth takes many times the median | an optional hint after some minutes |
| wrong answers of all answers | many, at short times | the goal is unclear, or guessing pays |
| the first move and the pause before it | most make the same wrong move | something looks like what it is not |
| started and never solved | out of line with neighbours | move it later, split it, allow a skip |

Misread often: long time as hard, when it may be pleasure or a phone call; a straight funnel over a hub where any of five
puzzles may be next. There "stuck" means no solve anywhere for some minutes.

## Idle, incremental

Ask: do people reach and understand the first reset? Where is there nothing to buy? If the game has an end, do they reach it?

| Add | A bad reading | Try first |
|---|---|---|
| time to the first purchase, first automation, first reset | many leave just before the reset | show it earlier, explain the gain |
| the longest gap between purchases, by stage | exits gather in one gap | a cheaper step, a goal |
| at a reset: gain beside what they had | resets for almost nothing | preview the gain, say when it pays |
| active, open but idle, and offline time, apart | hours high, input near zero | do not call it engagement |

Simulate the curve first, and use the data to see where real players leave it. Finishing a short paid incremental looks like
leaving: count the ending.

## Strategy, tower defence, auto-battler

Ask: do people finish a match, or drift off in the middle? Is there one best opening? Is a defeat understood?

| Add | A bad reading | Try first |
|---|---|---|
| a match finished, given up or abandoned, with the turn or wave | abandoned while winning | end decided games sooner |
| real minutes and actions by turn | rises all the time | automate chores |
| the wave where the loss became certain, beside the last wave | a long hopeless tail | an early warning, a quick restart |
| each unit or tower: built, harm for its cost, map | one tower on every map | a counter before a weakening |

Misread often: 50% wins as a goal in single player. It belongs to fair matches between people. Real case: fewer than half of
the players of Civilization VI finished a game; its makers blamed a growing list of chores and cut the next game into ages.

## City builder, management

Ask: does the first settlement survive its first crisis, and if not, is there a second one? When does a stable city become boring?

| Add | A bad reading | Try first |
|---|---|---|
| the age of a save when last played | a cliff at one season | look at the event there |
| a second save after a failed first | few | show the cause; soften the first crisis |
| the first use of each system | a key system found very late | move it forward |
| stock and money by game time | rising with nothing to buy | a new use or goal |
| the cause of a failure and the first warning before it | death soon after the warning | warn earlier |

Misread often: an abandoned save as a lost player. Restarting is normal here, so follow the person, not the save.

## Survival, crafting, open world

Ask: what kills in the first hour, and do they return after it? Which recipe or place holds back progress? Do they know where to go?

| Add | A bad reading | Try first |
|---|---|---|
| cause of death by day, and what was lost | a basic need still kills after hours | a clearer warning, a gentler drain |
| time to each tier of tool, base, vehicle | a long tail at one tier | its material is hidden or too rare |
| position with zone and frames a second, every 5 to 10 seconds | big areas nobody enters | a landmark, or cut the area |
| the game's clock at the exit | many leave at nightfall | a shorter night, or something to do in it |

Misread often: raw totals of deaths. The commonest cause is the one met most often, so divide by encounters or by hours.

## Story, visual novel, adventure

Ask: at which scene do people stop? Do choices split? Is any branch never seen?

| Add | A bad reading | Try first |
|---|---|---|
| each scene opened, reading or skipping | a drop inside one long scene | trim it, bring a hook forward |
| each choice: options, taken, seconds to decide | 95 to 5, at once | the options are not equal: reword |
| scenes never opened | zero | look for a bug first |
| a second playthrough, and where it differs | none, though routes are the promise | make the branching visible |

Misread often: an uneven split as a failure, when the few treasure it; day-7 retention for a story of three hours.

## Horror, walking

Ask: did they stop from fear, from boredom, or lost? Does a repeated death kill the fear? Is it smooth in the dark scenes?

| Add | A bad reading | Try first |
|---|---|---|
| seconds since the last scare or death at the exit | exits in long quiet parts | boredom: cut |
| the same, and whether they came back the next day | gone after one scare | too much, or an unfair death |
| deaths per encounter with the same monster | four or more | it became a chore: ease it after the second |
| time standing, hiding, turning back | very long in one room | lost, or no sign that it is safe |

An exit after a scare can be a success if they return tomorrow. No horror developer with published telemetry was found, so this table
is reasoning and not practice. Say so when you use it.

## Co-op and versus

Co-op asks: did the group form? Is it worse alone? Do they come back together? Versus asks: is there a match in a bearable time?
Does a loss end the evening? Is anything a must-pick?

| Add | A bad reading | Try first |
|---|---|---|
| lobby made, friend joined, match begun | people lost at the invitation | join by a code |
| group size and a random group id in the context of **every** event | alone stops where groups pass | scale the danger, or give a helper |
| a lost connection: host or client, the minute, came back or not | clients drop far more | the network code, a way back in |
| the wait for a match, by mode, region, hour | grows outside the evening | fewer modes, bots, set evenings |
| a new match after a win and after a loss | a large gap | shorter matches, something for losing |

In a group each event comes from **one** machine (the host for the world, each player for their own choices), or everything counts
twice. Before adding a mode do the sum: with 40 people online, half-hour matches and three modes, one developer worked out about seven
minutes of waiting for four players; one mode brought it to about two.

## A free yardstick from similar games

Steam shows for every game the share of owners with each achievement. Take three to five close games, find the achievement
nearest to each of your steps, and compare the **shape** of the fall, not its height. These are lifetime numbers of hits, bought
by fans. An achievement added late looks tiny, and "ever did it" is not "did it in the first run".
