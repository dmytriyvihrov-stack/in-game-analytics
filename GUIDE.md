# In-game Analytics: the guide

How to collect data on how people play your game, and how to read it.

You need Node.js 22.19 or newer and a free [Cloudflare](https://dash.cloudflare.com/sign-up) account.

## 1. Try the server on your own computer

```
cd cloudflare
npx wrangler d1 execute my-game-telemetry --local --file schema.sql
npx wrangler dev --test-scheduled
```

In a second window:

```
node check.mjs http://127.0.0.1:8787
```

The test sends more than 30 requests, so for a minute after it the server answers 429. That is the rate limit at work.

## 2. Put it on Cloudflare

This creates a database and a Worker in your account.

```
npx wrangler login
npx wrangler d1 create my-game-telemetry
```

Copy the `database_id` it prints into `wrangler.toml`. For players in Europe add `--jurisdiction eu` to the second command: it cannot
be set later. Then:

```
npx wrangler d1 execute my-game-telemetry --remote --file schema.sql
npx wrangler deploy
```

## 3. The game

**Godot 4**: add `clients/godot/telemetry.gd` as an autoload named `Telemetry`. Set `URL` and `STAGE` at the top of that
file, and the version in Project Settings (Application, Config, Version).

```gdscript
Telemetry.consent(true)                 # after the player said yes
Telemetry.first("tutorial_done")        # a funnel step, once a player
Telemetry.event("place_enter", {"place": "level_1"})
```

For Android switch on the INTERNET permission in the export. The client was run on Windows, not yet in a web export or on a phone.

**Web**:

```js
import { createTelemetry } from './telemetry.js';
const tm = createTelemetry({ url: 'https://my-game-telemetry.YOUR-NAME.workers.dev/e', build: '0.3.1', stage: 'demo' });
tm.start();                             // at every launch: does nothing until the player has agreed
tm.consent(true);                       // run this only when the player presses Yes; show your question while tm.asked() is false
tm.event('place_enter', { place: 'level_1' });
```

## 4. Read the data

```
npx wrangler d1 execute my-game-telemetry --remote --json --command "SELECT * FROM batches" > data.json
node ../analysis/report.mjs data.json --stage demo --steps open,play,first_loss,second_try,level_1_done
```

In Windows PowerShell 5, run these two lines in Command Prompt or Git Bash: PowerShell saves the file in an encoding the script cannot
read.

One answer from D1 may not be larger than 50 MB. When there is more, take it by date: add `WHERE got > 1798000000000` (milliseconds).

Or ask a question directly; the view `events` has one row per event:

```
npx wrangler d1 execute my-game-telemetry --remote --command "SELECT name, COUNT(*) FROM events GROUP BY name"
```

## 5. Delete one player

Give your game a "delete my data" button that calls `forget()`. It sends the player's id to `/forget`, and every row goes.
