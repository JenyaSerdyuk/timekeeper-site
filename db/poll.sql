-- Votes of the poll. One row per poll and browser. voter is a hash of the browser's random number: no name, no email, no address.
CREATE TABLE IF NOT EXISTS poll_votes(
 poll_id TEXT NOT NULL,
 voter TEXT NOT NULL,
 options TEXT NOT NULL,
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(poll_id,voter)
) WITHOUT ROWID;
-- Ready totals: one row per set of answers (at most 127), so showing the results costs the same with 10 and with 1 000 000 votes.
-- The database itself keeps them equal to the votes, in the same operation.
CREATE TABLE IF NOT EXISTS poll_totals(
 poll_id TEXT NOT NULL,
 options TEXT NOT NULL,
 people INTEGER NOT NULL,
 PRIMARY KEY(poll_id,options)
) WITHOUT ROWID;
CREATE TRIGGER IF NOT EXISTS poll_added AFTER INSERT ON poll_votes BEGIN
 INSERT INTO poll_totals(poll_id,options,people) VALUES(NEW.poll_id,NEW.options,1) ON CONFLICT(poll_id,options) DO UPDATE SET people=people+1;
END;
CREATE TRIGGER IF NOT EXISTS poll_changed AFTER UPDATE OF options ON poll_votes BEGIN
 UPDATE poll_totals SET people=people-1 WHERE poll_id=OLD.poll_id AND options=OLD.options;
 INSERT INTO poll_totals(poll_id,options,people) VALUES(NEW.poll_id,NEW.options,1) ON CONFLICT(poll_id,options) DO UPDATE SET people=people+1;
END;
CREATE TRIGGER IF NOT EXISTS poll_removed AFTER DELETE ON poll_votes BEGIN
 UPDATE poll_totals SET people=people-1 WHERE poll_id=OLD.poll_id AND options=OLD.options;
END;
