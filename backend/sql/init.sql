-- Schema iniziale e dati predefiniti per HYROX TV.
-- Eseguito automaticamente dal backend all'avvio (idempotente).

CREATE TABLE IF NOT EXISTS students (
  id TEXT PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL DEFAULT '',
  nickname TEXT NOT NULL DEFAULT '',
  demo BOOLEAN NOT NULL DEFAULT FALSE,
  default_present BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Migration per database creati prima del flag "presente di default".
ALTER TABLE students ADD COLUMN IF NOT EXISTS default_present BOOLEAN NOT NULL DEFAULT TRUE;

CREATE TABLE IF NOT EXISTS exercises (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'funzionale',
  position INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS app_state (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL
);

-- Inserisce gli esercizi HYROX predefiniti solo se la tabella è vuota.
-- Se hai già modificato gli esercizi dall'interfaccia, non vengono sovrascritti.
INSERT INTO exercises (id, name, category, position)
SELECT v.id, v.name, v.category, v.position
FROM (VALUES
  ('run',           'Corsa',              'hyrox',       1),
  ('skierg',        'SkiErg',             'hyrox',       2),
  ('sled-push',     'Sled push',          'hyrox',       3),
  ('sled-pull',     'Sled pull',          'hyrox',       4),
  ('burpee-jump',   'Burpee broad jump',  'hyrox',       5),
  ('rowing',        'Rowing',             'hyrox',       6),
  ('farmers',       'Farmers carry',      'hyrox',       7),
  ('lunges',        'Sandbag lunges',     'hyrox',       8),
  ('wall-balls',    'Wall balls',         'hyrox',       9),
  ('trx',           'Trazioni TRX',       'funzionale', 10),
  ('step-up',       'Step up su cubo',    'funzionale', 11),
  ('push-ups',      'Piegamenti',         'funzionale', 12),
  ('kb-deadlift',   'Stacchi kettlebell', 'funzionale', 13),
  ('kb-press',      'Spinte kettlebell',  'funzionale', 14)
) AS v(id, name, category, position)
WHERE NOT EXISTS (SELECT 1 FROM exercises);
