# In-game Analytics

Find out how people really play your game, where they quit, and what to change first.

This is game analytics for indie developers. Claude reads your project before it says anything:

1. **It names the genre and the stage.** The genre comes from what a player starts, loses and starts again. The stage is a playtest, a
   demo, early access or the full game. Each one needs different questions.
2. **It says which event goes where.** You get a table: the event, the question it answers, the file and function, and the trap to avoid.
3. **It helps you set up your own backend.** One small Worker and one database in your own Cloudflare account, so the raw data is yours.
4. **It reads the data with you.** You get at most three pieces of advice, each with its evidence, how sure Claude is, and the part of the
   game to play yourself before you change anything.

Things to ask for:

- "What should I track in my game, and where in the code do I put it?"
- "My demo goes out next month. Do I already track enough?"
- "Set up my own telemetry server on Cloudflare."
- "Here is my playtest data. Where do players quit, and what should I change first?"
- "Did the last patch help?"

Small numbers are treated as small. With ten players you get their stories, not percentages, and "the data cannot tell" is a possible
answer.

## What has been tried

- The whole skill was used on one game, an action roguelite. The advice for other genres comes from research.
- The server was run on a local machine, not yet in a real Cloudflare account.
- The Godot client was run on a Windows desktop and the web client in a browser. A Godot web export and phones are not tested.
- For Unity, Unreal and other engines there is written guidance, not a ready client.

The ready server, clients and report script are in the plugin's repository, outside the plugin itself. Without them Claude writes its own
from the instructions.

## Good to know

The plugin is text only and connects to nothing by itself. Nothing is created in your Cloudflare account without your yes. It is an
independent project, not connected with the GameAnalytics service.
