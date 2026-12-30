-- One row a POST, not one row an event: the events stay together as JSON in `events`. On D1 every row written counts
-- against the plan (100 000 a day free), so fifty events in one row cost the same as one. An insert here writes two rows:
-- the table and its key. An index more is a row more a batch.
CREATE TABLE IF NOT EXISTS batches (
  session TEXT NOT NULL,      -- one launch of the game
  seq INTEGER NOT NULL,       -- 0, 1, 2 ... inside the session: a gap is a lost batch, a repeat is a resend
  player TEXT NOT NULL,       -- a random id made on the player's machine
  build TEXT NOT NULL,
  stage TEXT NOT NULL,        -- dev, playtest, demo, full
  platform TEXT,
  at INTEGER NOT NULL,        -- when the session began, the player's clock, ms
  got INTEGER NOT NULL,       -- when this batch arrived, our clock, ms
  events TEXT NOT NULL,       -- JSON: [{ "n": name, "t": seconds into the session, "p": { properties } }]
  PRIMARY KEY (player, session, seq)   -- the player first, so that deleting one player reads only that player's rows
);

-- The same data as one row an event, for questions in plain SQL.
CREATE VIEW IF NOT EXISTS events AS
  SELECT b.player, b.session, b.build, b.stage, b.platform, b.at, b.got, b.seq, j.key AS i,
    json_extract(j.value, '$.n') AS name,
    json_extract(j.value, '$.t') AS t,
    json_extract(j.value, '$.p') AS props
  FROM batches b, json_each(b.events) j;
