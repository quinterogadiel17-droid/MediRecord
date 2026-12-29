export const schema = `
CREATE TABLE profile (
 id TEXT PRIMARY KEY, name TEXT NOT NULL DEFAULT '', birth TEXT NOT NULL DEFAULT '',
 weight TEXT NOT NULL DEFAULT '', height TEXT NOT NULL DEFAULT '', gender TEXT NOT NULL DEFAULT '',
 blood TEXT NOT NULL DEFAULT '', notes TEXT NOT NULL DEFAULT ''
);
CREATE TABLE health_items (
 profile_id TEXT NOT NULL REFERENCES profile(id), kind TEXT NOT NULL CHECK(kind IN ('allergy','condition')),
 value TEXT NOT NULL, PRIMARY KEY(profile_id,kind,value)
);
CREATE TABLE preferences (
 id INTEGER PRIMARY KEY CHECK(id=1), contrast INTEGER NOT NULL DEFAULT 0,
 palette INTEGER NOT NULL DEFAULT 0, scale INTEGER NOT NULL DEFAULT 100,
 large INTEGER NOT NULL DEFAULT 0, reminders INTEGER NOT NULL DEFAULT 0
);
INSERT INTO preferences(id) VALUES(1);
CREATE TABLE medicines (
 id TEXT PRIMARY KEY, profile_id TEXT NOT NULL REFERENCES profile(id), name TEXT NOT NULL, form TEXT NOT NULL,
 unit TEXT NOT NULL, expiry TEXT NOT NULL, threshold INTEGER NOT NULL CHECK(threshold>=0)
);
CREATE TABLE treatments (
 id TEXT PRIMARY KEY, medicine_id TEXT NOT NULL REFERENCES medicines(id),
 quantity INTEGER NOT NULL CHECK(quantity>0), start TEXT NOT NULL, end TEXT NOT NULL,
 active INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE schedules (
 id TEXT PRIMARY KEY, treatment_id TEXT NOT NULL REFERENCES treatments(id), time TEXT NOT NULL,
 weekdays TEXT NOT NULL, zone TEXT NOT NULL, through_day TEXT NOT NULL DEFAULT '',
 active INTEGER NOT NULL DEFAULT 1, effective_at INTEGER NOT NULL
);
CREATE TABLE doses (
 id TEXT PRIMARY KEY, schedule_id TEXT NOT NULL REFERENCES schedules(id), day TEXT NOT NULL,
 at INTEGER NOT NULL, reminder INTEGER, quantity INTEGER NOT NULL CHECK(quantity>0),
 UNIQUE(schedule_id,day)
);
CREATE TABLE records (
 id TEXT PRIMARY KEY, dose_id TEXT NOT NULL UNIQUE REFERENCES doses(id),
 outcome TEXT NOT NULL CHECK(outcome IN ('Tomada','Omitida')), recorded INTEGER NOT NULL
);
CREATE TABLE movements (
 id TEXT PRIMARY KEY, medicine_id TEXT NOT NULL REFERENCES medicines(id), record_id TEXT UNIQUE REFERENCES records(id),
 delta INTEGER NOT NULL CHECK(delta<>0), reason TEXT NOT NULL, at INTEGER NOT NULL
);
CREATE INDEX treatments_med ON treatments(medicine_id);
CREATE INDEX schedules_tx ON schedules(treatment_id);
CREATE INDEX calendar ON doses(at);
CREATE INDEX movements_med ON movements(medicine_id);
CREATE TRIGGER prevent_negative BEFORE INSERT ON movements
 WHEN NEW.delta<0 AND (SELECT coalesce(sum(delta),0) FROM movements WHERE medicine_id=NEW.medicine_id)+NEW.delta<0
 BEGIN SELECT RAISE(ABORT,'stock_insuficiente'); END;
CREATE VIEW stock AS SELECT m.*, coalesce((SELECT sum(delta) FROM movements v WHERE v.medicine_id=m.id),0) AS balance FROM medicines m;
CREATE VIEW agenda AS SELECT d.*, m.id AS medicine_id,m.name,m.unit,t.id AS treatment_id,
 r.recorded,coalesce(r.outcome,CASE WHEN d.reminder IS NULL THEN 'Pendiente' ELSE 'Pospuesta' END) AS status
 FROM doses d JOIN schedules s ON s.id=d.schedule_id JOIN treatments t ON t.id=s.treatment_id
 JOIN medicines m ON m.id=t.medicine_id LEFT JOIN records r ON r.dose_id=d.id;
PRAGMA user_version=1;
`;
