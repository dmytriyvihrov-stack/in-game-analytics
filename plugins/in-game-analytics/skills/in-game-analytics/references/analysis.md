# Reading the data without fooling yourself

Numbers say **where** and **how many**. They almost never say **why**. The why comes from playing that minute yourself,
watching someone play it, and reading what players wrote.

## The order of work

1. **Can the data be trusted?** The table below. If it fails, report that and stop.
2. **Who is in it.** Take out the developer, friends, bots and test builds, and say how many went.
3. **Fix the frame**: which build, which stage, which dates, and whether the unit is a player or a run.
4. **The funnel**, with players who may still come back kept apart.
5. **The worst step only**: what happened there, what hurt, what was chosen, was it slow.
6. **Read whole timelines** of the players who stopped there, and as many who passed.
7. **At most three recommendations**, each on the card in section 9.

Write the questions down before the first query. Keep every query. Count every cut you tried and say the count: among twenty
unrelated cuts of data with nothing in it, one looks "significant" about two times in three.

## 1. The trust table

| Check | What it means when it fails |
|---|---|
| The same batch twice | count it once, and say so |
| Missing numbers in a session's batches | data was lost; exit points are weak |
| An event that vanished or doubled between two builds | probably the code, not the players: stop |
| Players who pressed play, against players with any run on record | the difference is lost data or people who left while loading. Find out which before any percentage |
| Sessions with no goodbye | normal on the web and on phones, where the page is killed; not a crash. If the share differs by build or platform, do not compare exits |
| Web players who come back | inside another site's frame, as on itch, the browser may forget the id, so one person looks like several and returns look rare |
| One player with a big share of all events | run everything again without that player |
| The player's clock against the server's | order events by the batch number and the seconds inside the session, never by the clock |
| One session played by you | must match your own notes |

## 2. How much can this many players tell?

Give every share as a count, a percentage and a range: "7 of 12, 58%, likely between 32% and 81%". Use the Wilson interval at 95%.

| Players | If you saw 20% | If you saw 50% | Good for | Not for |
|---|---|---|---|---|
| 5 | 4 to 62 | | common problems: one that hits a third of players shows up | any percentage |
| 10 | 6 to 51 | 24 to 76 | reading every timeline | rates |
| 20 | 8 to 42 | 30 to 70 | a cliff | telling 40% from 60% |
| 50 | 11 to 33 | 37 to 63 | ranking the two or three worst places | two builds, unless about 27 points apart |
| 200 | 15 to 26 | 43 to 57 | pass rates of places | two builds under about 14 points apart |
| 1000 | 18 to 23 | 47 to 53 | builds, rough groups | rare items by place |

Players needed **in each build** to see a change (80% power): from 50% to 55%, 1565; to 60%, 388; to 70%, 93; to 80%, 39;
from 20% to 30%, 294; from 10% to 15%, 686. Fewer than 10 people in the deciding cell: tell their stories, give no rate.

Two builds one after another are not an experiment: other weeks bring other people. Write "after the change", not "because of it".

## 3. The funnel

- **Count people, never events.** Someone with forty tries counts once.
- Print two rates: of the step before (finds the worst place) and of everyone (shows how many a fix can reach).
- Split those who did not pass into **gone** (silent for 72 hours; a week for a long game) and **may be back**. Give the loss as a
  range between the two. Try another cut-off: if the conclusion turns over, it was not a conclusion.
- A later step with more people than an earlier one means a lost event or a way around, not a miracle.
- In games built on runs, make two funnels: the furthest place ever by player, and the place reached by run.

## 4. The exit

A loss before leaving proves little: in a run-based game every run ends in one. Compare the share of losses that were the
player's **last act** in this place with the same share in all places.

| The last minute | Likely | Also possible |
|---|---|---|
| a loss, no new try | gave up | a natural stop between runs |
| the middle of a place after several losses | frustration | the doorbell |
| the middle of a place, no losses, wandering | lost or bored | left it running |
| right after a win or the demo's end | satisfied | nothing pulled them on |
| a menu or the settings | controls, language, speed | only looking |
| a loading screen, or few frames a second | technical | lost events |
| the first minute | the wrong audience, a slow load, a bot | |

**Check errors and speed at the exit before touching the design.** In published cases a sharp drop at one step has turned
out to be a plain bug more than once.

## 5. Too hard, unclear or dull?

| | Hard | Unclear | Dull |
|---|---|---|---|
| Tries before leaving | many | none to two | one, or passed and left |
| Losses | many, the same enemy or spot | few or scattered | few |
| Time | long, over many tries | long, inside one try | normal, with gaps in the input |
| Progress by try | creeps up | flat from the start | complete |
| Do next | watch the fight | watch the first minute | ask what was new there |

These are signs, not measured limits. Late places are reached by the skilled, so a late place with a better pass rate is not
proven easier: compare two places only among players who reached both.

## 6. What hurts

Make two columns: the share of all harm, and the share **for the average player** (each player's own shares first, then their
mean). When the two disagree, one stubborn player is speaking for everybody. Add how many players were hit at all, and harm
per encounter, because a common enemy always looks guilty.

## 7. Choices and balance

- Taken **of offered**, never of all runs.
- **An item's win rate lies.** People who live longer find more items. In a simulation of runs of ten floors, an item that does
  nothing at all "won" 20% of the runs that had it, against 6% without it. Compare only runs that were offered it in the same
  place: taken against declined.
- Split newcomers from the experienced before calling anything strong or weak.
- Taken often and wins: too strong, or simply good. Taken often and loses: a trap. Taken rarely and wins: its text or icon
  undersells it. Taken rarely and loses: weak, or for few.
- With 200 runs and 40 items most items have a handful of picks. Give the counts and refuse to rank.

## 8. Money, features, speed

- Money: what is left unspent at the end of a run or a chapter. A lot can mean nothing worth buying, no shop met, or saving up:
  check that a shop was visited first.
- A feature needs three numbers: could reach it, tried it, used it again. Never seen is a question of showing; tried and dropped
  is a question of worth.
- "Players who use it stay longer" is mostly backwards: those who stay have more time to find it. Compare use in the first
  minutes among people who all lasted that long.
- Speed: group players by their slowest moments, not by the average, and compare how far the groups get **in the same places**.
  No study was found that proves how many players slowness costs, so measure it here.

## 9. The recommendation card

- **Finding**: one sentence, the place and what happens there.
- **Evidence**: counts, range, build, dates, who was left out.
- **Confidence**: high (large gap, clean data, seen in two kinds of sources), medium (the place is clear, the cause is not),
  low (under ten people in the deciding cell, or one source), or **cannot tell**, with the event that is missing.
- **At least two rival causes**, and what would tell them apart.
- **Play this yourself**: the exact place and the state to start from.
- **The smallest change**: one, in one place.
- **Proof**: which number, from what to what, among whom, and how many new players it takes.
- **Undo if**: the number that must not get worse.

## 10. Hard rules

1. No percentage without its count. No comparison without a range.
2. "Because" needs a second source. With numbers alone, write "may".
3. "The data cannot tell" is a good answer. Say which event to add.
4. Look for what contradicts the finding before writing it down.
5. A change that makes the number better and the game worse is a bad change. The developer's own sense of the game decides.

## A worked example: a funnel from one playtest

Real numbers from one playtest of one game, an action roguelite. They show how to read a small funnel. They are not a yardstick for
another game. More than one build was out while it ran.

| Step | Players | Of everyone | Of the step before | The step rate is likely between |
|---|---|---|---|---|
| opened the game | 21 | | | |
| pressed play | 15 | 71% | 71% | 50% and 86% |
| has at least one run on record | 12 | 57% | 80% | 55% and 93% |
| finished the first floor | 7 | 33% | 58% | 32% and 81% |

| First reading | What the check showed | What was written |
|---|---|---|
| "Three starters never played" | all three were on builds made before a bug in sending data was fixed; on the builds after it, 8 of 8 who pressed play have a run | no sign that players were lost there: leave the old builds out of this line |
| "Only 58% finish the first floor" | 7 of 12 is a wide range. The five timelines: one left after 27 seconds, one stopped in the middle, three lost in the last third of the floor | a lead, not a rate: play the last third of the first floor |

The second line is the useful one. The percentage said almost nothing, and five timelines read in a few minutes said where to look.
