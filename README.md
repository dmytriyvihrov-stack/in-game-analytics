# In-game Analytics: a Claude skill

**Find out how people really play your game, where they quit, and what to change first.**

A [Claude](https://claude.com) skill for indie developers. It covers game analytics from the first event to a decision:

1. **What should I track, and where do I put it?** Claude reads your project and names its genre and stage (playtest, demo, early access,
   full game). Then you get a table: the event, the question it answers, the file and function, and the trap to avoid.
2. **Where does the data go?** To your own small server on Cloudflare: one Worker and one D1 database. The raw data is yours.
3. **What does it mean?** Where players quit, what kills them, which items nobody picks. You get at most three pieces of advice, each with
   its evidence, how sure Claude is, and the part of the game to play yourself before you change anything.

Small numbers are treated as small. With ten players you get their stories, not percentages, and "the data cannot tell" is a possible
answer.

**Keywords:** game analytics, game telemetry, playtest data, Steam demo, wishlist clicks, retention, drop-off funnel, game balance,
Cloudflare Workers, D1, Godot, Unity, Claude Code plugin.

## Ask Claude in your game's project

- "What should I track in my game, and where in the code do I put it?"
- "My demo goes out next month. Do I already track enough?"
- "Set up my own telemetry server on Cloudflare."
- "Here is my playtest data. Where do players quit, and what should I change first?"
- "Did the last patch help?"

## Install

In Claude Code:

```
/plugin marketplace add dmytriyvihrov-stack/in-game-analytics
/plugin install in-game-analytics@in-game-analytics
```

The plugin is text only. To let Claude start from the ready server and clients, copy the folders `cloudflare`, `clients` and `analysis`
from this repository into your project and tell Claude where they are.

## What is in this repository

| Folder | What it is |
|---|---|
| `plugins/in-game-analytics` | the skill: text only |
| `cloudflare` | the Worker, the database schema, the configuration and a test that sends good and bad batches |
| `clients/web`, `clients/godot` | the small client for the game: consent, a queue on disk, batches |
| `analysis` | a script that turns the database into a report: trust, time, funnel, last seen, places, runs, harm, choices, economy, speed, errors |

[GUIDE.md](GUIDE.md) has the commands.

## What has been tried, and what has not

| Tried | Not yet |
|---|---|
| the whole skill, on one action roguelite | any other genre: that advice comes from research |
| the server, on a local machine | a deploy to a real Cloudflare account |
| the Godot 4 client, on a Windows desktop | a Godot web export, a phone |
| the web client, in a browser | a ready client for Unity or Unreal: there is only written guidance |

## Privacy

The plugin collects nothing and connects to nothing by itself. Nothing is created in your Cloudflare account without your yes. The clients
send nothing until the player has agreed, and can delete that player's data.

An independent project, not connected with the GameAnalytics service. MIT licence, see [LICENSE](LICENSE).
