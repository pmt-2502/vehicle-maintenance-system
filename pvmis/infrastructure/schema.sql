CREATE TABLE IF NOT EXISTS users (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    name            TEXT NOT NULL,
    email           TEXT NOT NULL COLLATE NOCASE UNIQUE,
    phone           TEXT UNIQUE,
    address         TEXT NOT NULL DEFAULT '',
    note            TEXT NOT NULL DEFAULT '',
    role            TEXT NOT NULL CHECK (role IN ('owner', 'admin')),
    status          TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'locked')),
    avatar          TEXT NOT NULL DEFAULT '',
    pass_hash       TEXT NOT NULL,
    pass_salt       TEXT NOT NULL,
    pass_iterations INTEGER NOT NULL,
    created_at      TEXT
);

CREATE TABLE IF NOT EXISTS vehicles (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name       TEXT NOT NULL,
    plate      TEXT NOT NULL,
    type       TEXT NOT NULL,
    odo        INTEGER NOT NULL DEFAULT 0 CHECK (odo >= 0),
    year       INTEGER,
    color      TEXT NOT NULL DEFAULT '',
    image_file TEXT UNIQUE,
    image_url  TEXT
);
CREATE INDEX IF NOT EXISTS idx_vehicles_user ON vehicles(user_id);

CREATE TABLE IF NOT EXISTS schedules (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    vehicle_id   INTEGER NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
    service_name TEXT NOT NULL,
    date         TEXT NOT NULL,
    cost         INTEGER NOT NULL DEFAULT 0 CHECK (cost >= 0),
    location     TEXT NOT NULL DEFAULT '',
    notes        TEXT NOT NULL DEFAULT '',
    status       TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed'))
);
CREATE INDEX IF NOT EXISTS idx_schedules_vehicle ON schedules(vehicle_id);

CREATE TABLE IF NOT EXISTS history (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    vehicle_id   INTEGER NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
    service_name TEXT NOT NULL,
    date         TEXT NOT NULL,
    cost         INTEGER NOT NULL DEFAULT 0 CHECK (cost >= 0),
    provider     TEXT NOT NULL DEFAULT '',
    notes        TEXT NOT NULL DEFAULT '',
    odo          INTEGER
);
CREATE INDEX IF NOT EXISTS idx_history_vehicle ON history(vehicle_id);

CREATE TABLE IF NOT EXISTS services (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT NOT NULL,
    category    TEXT NOT NULL,
    base_price  INTEGER NOT NULL DEFAULT 0,
    interval_km INTEGER NOT NULL DEFAULT 5000
);
