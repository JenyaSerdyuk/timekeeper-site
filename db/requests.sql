-- Time Keeper requests (draw sign-ups and pre-orders). One isolated D1 database per site and environment.
-- Retention: delete rows older than 365 days, e.g. DELETE FROM requests WHERE created_at < datetime('now','-365 days');
CREATE TABLE IF NOT EXISTS requests(
 id TEXT PRIMARY KEY,
 kind TEXT NOT NULL,
 body_hash TEXT NOT NULL,
 payload TEXT NOT NULL,
 total_usd INTEGER,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 mirror_http_ok INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS recent_requests ON requests(created_at DESC);
