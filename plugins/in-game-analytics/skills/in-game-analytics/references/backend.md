# Your own server on Cloudflare

For a small game this is one small Worker and one D1 database. The free plan is enough for most demos. Check today's limits
and prices in Cloudflare's own documentation before promising anything: they change.

If the folders `cloudflare`, `clients` and `analysis` lie beside this skill, start from them: they were tested on a local machine and hold to
everything below. If not, write the parts from this description. If the project already has a service that collects events, keep it and
check it against this list; do not build a second one.

## Is an own server the right choice?

| Choose | When |
|---|---|
| your own Worker and database | you want raw events, you will ask questions by talking to Claude, the game is small or middling, no ready charts are needed |
| a ready service (GameAnalytics, PostHog, Talo, Unity Analytics) | several people need charts every day, or nobody will keep a server alive. Read today's price, raw export and consent default |
| a crash service such as Sentry, beside any of these | the engine itself crashes: your own events cannot report that |
| the portal's own events | the web portal blocks outside requests |
| nothing | fewer than about ten strangers will play: watch them instead |

## What goes over the wire

One request carries a **batch**: the player id, the session id, the batch number in the session, the build, the stage, the platform,
the session's start time, and a list of events. An event is its name, the seconds since the session's start, and a flat set of
properties.

- Send every 30 seconds, at the end of a place, and at the exit. Not one request an event.
- **The game writes the batch to disk before sending it** and erases it only after the server says yes. A batch without an answer goes
  again, with the same number.
- The server keeps one row for player, session and number, and quietly ignores a repeat. So nothing is lost and nothing counts twice.
- On the web send as plain text, so the browser asks no permission first, and use `sendBeacon` when the tab is **hidden**: the
  closing event often never comes, above all on phones.
- Sending never blocks the game. At the exit wait a second at most: the batch is on disk and leaves at the next start.

## What the server does

1. Accepts only its own addresses: one for events, one for "delete my data", and a bare page that says it is alive.
2. Refuses early: a body over about 60 KB, more than 200 events, names outside small letters, digits and underscores, ids of the
   wrong shape, text values over 200 characters, an unknown stage.
3. Never puts a value into the text of a query. It binds it.
4. Writes one row a batch, with the events inside as one JSON text, and offers a **view** that opens them into one row an event. Cloudflare
   bills written rows, and every index adds one more, so this costs many times less than a row an event.
5. Limits requests by address with the rate limit binding, and does not store the address.
6. Says "try later" when the database is full or down, never "yes".
7. Deletes old rows every day, a thousand at a time, after a term that you name in the privacy text.
8. **Has no address for reading.** Reading goes through the developer's own signed-in command line, so there is no key to leak.

Anyone can send false events: a game's client cannot keep a secret. Do not pretend that a key inside the game protects anything. The
limits, the shape checks and one busy player's share in the trust table are the defence.

## Setting it up, in this order

Before each step that creates something in the developer's account, say what will appear there, and wait for a yes.

1. Look for a Cloudflare configuration in the project. If there is one, use its tool and its names. If not, take the
   tool that Cloudflare's documentation recommends today.
2. The developer signs in themselves. Never ask for a password or a token in the chat.
3. Create the database. **Its legal region (the EU, for example) can be chosen only now, never later.** Put its id in the configuration.
4. Create the table and the view: first in the local copy, then in the real one. Cloudflare's two command-line tools have opposite defaults here (one goes to the real database unless told otherwise), so always say which.
5. Run the Worker locally and test: a good batch, the same batch again, wrong shapes, a body that is too big, quotes and query
   words inside values, deletion, the daily cleaning.
6. Publish it, and send one hand-made batch with the stage `dev`. Read it back.
7. Put the address into the game, in one place, beside the build number and the stage. The build number comes from the project's own version,
   never typed twice.
8. Do the five proofs at the end of the events file.
9. Watch the account's usage against its limits. On the free plan writing stops at the daily limit and starts again the next day.

## How much will it take

Batches a day are about: players a day, times minutes each, times two. A thousand players for twenty minutes give 40,000 batches. Each is
two written rows, the table and its key, so 80,000, and deleting them later costs as many again.

D1's free plan in December 2026: 100,000 written rows and 5,000,000 read rows a day, and **500 MB in one database** (5 GB is the sum of all
of them). A batch with only a few events takes about a third of a kilobyte, so at a thousand players a day the storage is full in a month or so, long before a year.

| Players a day | On the free plan |
|---|---|
| up to a hundred | nothing to do |
| several hundred | send once a minute, keep the rows for a shorter time |
| a thousand and more | the paid plan, from 5 dollars a month, or copy old rows out and delete them |
| ten thousand | one row a run in place of raw events, or a storage made for streams |

Work it out with the game's own numbers, and look at the real size after the first day. One answer from D1 may not pass 50 MB, so read
big data in pieces, by date.

## The player's consent

This is good practice for players in Europe and not legal advice. A game with children, payments or health needs a lawyer.

- **Ask before sending anything**, and before keeping a player id. Two equal buttons. "No" changes nothing in the game.
- Say in plain words what is sent, what is not, how long it is kept, and who reads it. Let the player change their mind in the settings.
- The id is random, made on this machine after the yes. Not the Steam id, not a name, not a machine number.
- "Delete my data" sends that id to the server, which removes every row, and the game makes no new one until the next yes. D1 can still restore deleted rows for 7 days on the free plan and 30 on
  the paid one: say so in the privacy text.
- With a no, no counter and no "anonymous" ping goes out either.
- The laws differ (Britain and France allow some first-party statistics without a yes, under conditions; other countries may not). Asking everybody once is
  simpler than telling countries apart.
- Write the same in the privacy text on the store page and beside the web build. Check that the store's own questionnaires agree.
- **The game must play the same without a yes, without the network, and with the server gone.** Test all three.

## The client in the game

One small object that lives through all scenes. Its whole surface: consent, `event`, `first` (only once per player, ever), `flush`, `leave`,
`forget`. The game's code calls only these, so the server behind can change, or be a portal's own events in the web build.

| Engine | Where it lives | Mind |
|---|---|---|
| Godot | an autoload that runs also in pause | switch off the automatic quit, or the last batch is cut; the game's own Quit button sends no closing notice, so it must call `leave` first; a request waits for ever unless given a time limit; Android needs the internet permission |
| Unity | one object kept between scenes | the quit callback never comes on the web and iOS: treat a lost focus as the exit; write to disk first |
| Unreal | a subsystem of the game instance | flushing requests at shutdown blocks the game: write to disk, send at the next start |
| Web, Phaser, Three | one module | the hidden tab event, private windows without storage, a page inside another site's frame, the portal's rules |
| Any other | wherever something outlives a level | a queue on disk, sending apart from the frame |

Only the Godot client (on a desktop) and the web client in the ready folders have been run. For the others write from the engine's current documentation
and do the five proofs.
