CREATE TABLE IF NOT EXISTS feedback (
	id TEXT PRIMARY KEY,
	day INTEGER NOT NULL CHECK (day > 0),
	vote TEXT NOT NULL CHECK (vote IN ('yes', 'no')),
	level TEXT CHECK (level IN ('too-basic', 'about-right', 'too-advanced')),
	version TEXT,
	created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
) STRICT;
