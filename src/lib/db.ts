import { neon } from '@neondatabase/serverless';

export function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url || url.trim() === '' || url.includes('ep-your-project')) {
    return null;
  }
  return neon(url);
}

let tablesInitialized = false;

export async function ensureTables() {
  const sql = getSql();
  if (!sql) return null;

  if (!tablesInitialized) {
    await sql`
      CREATE TABLE IF NOT EXISTS student_progress (
        id SERIAL PRIMARY KEY,
        student_key TEXT UNIQUE NOT NULL DEFAULT 'default_student',
        completed_topics JSONB NOT NULL DEFAULT '{}'::jsonb,
        unlocked_days JSONB NOT NULL DEFAULT '{}'::jsonb,
        exam_scores JSONB NOT NULL DEFAULT '{}'::jsonb,
        study_minutes JSONB NOT NULL DEFAULT '{}'::jsonb,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS custom_model_tests (
        id SERIAL PRIMARY KEY,
        test_key TEXT UNIQUE NOT NULL,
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
    `;
    tablesInitialized = true;
  }

  return sql;
}
