-- HSC English 20-Day Sprint — Neon PostgreSQL Schema
-- Optional: The app also auto-creates these tables on first API call if DATABASE_URL is set.

CREATE TABLE IF NOT EXISTS student_progress (
  id SERIAL PRIMARY KEY,
  student_key TEXT UNIQUE NOT NULL DEFAULT 'default_student',
  completed_topics JSONB NOT NULL DEFAULT '{}'::jsonb,
  unlocked_days JSONB NOT NULL DEFAULT '{}'::jsonb,
  exam_scores JSONB NOT NULL DEFAULT '{}'::jsonb,
  study_minutes JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS custom_model_tests (
  id SERIAL PRIMARY KEY,
  test_key TEXT UNIQUE NOT NULL, -- 'model-test-1' or 'model-test-2'
  title TEXT NOT NULL,
  paper TEXT NOT NULL,
  exam_date TEXT NOT NULL,
  instructions TEXT NOT NULL DEFAULT '',
  questions_markdown TEXT NOT NULL DEFAULT '',
  section_scores JSONB NOT NULL DEFAULT '{}'::jsonb,
  total_score NUMERIC NOT NULL DEFAULT 0,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
