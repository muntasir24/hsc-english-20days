import { NextRequest, NextResponse } from 'next/server';
import { ensureTables } from '@/lib/db';
import type { StudentProgress } from '@/lib/types';

export const dynamic = 'force-dynamic';

const DEFAULT_KEY = 'sister_hsc_2026';

export async function GET() {
  try {
    const sql = await ensureTables();
    if (!sql) {
      return NextResponse.json({ mode: 'local', data: null });
    }

    const rows = await sql`
      SELECT completed_topics, unlocked_days, exam_scores, study_minutes, updated_at
      FROM student_progress
      WHERE student_key = ${DEFAULT_KEY}
      LIMIT 1
    `;

    if (rows.length === 0) {
      return NextResponse.json({ mode: 'neon', data: null });
    }

    const row = rows[0];
    const data: StudentProgress = {
      completedTopics: (row.completed_topics as Record<string, boolean>) || {},
      unlockedDays: (row.unlocked_days as Record<number, boolean>) || {},
      examScores: (row.exam_scores as StudentProgress['examScores']) || {},
      studyMinutes: (row.study_minutes as Record<number, number>) || {},
      updatedAt: String(row.updated_at || ''),
    };

    return NextResponse.json({ mode: 'neon', data });
  } catch (err) {
    return NextResponse.json(
      {
        mode: 'local',
        data: null,
        error: err instanceof Error ? err.message : 'Failed to load progress',
      },
      { status: 200 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as StudentProgress;
    const sql = await ensureTables();

    if (!sql) {
      return NextResponse.json({ ok: true, mode: 'local' });
    }

    await sql`
      INSERT INTO student_progress (
        student_key,
        completed_topics,
        unlocked_days,
        exam_scores,
        study_minutes,
        updated_at
      )
      VALUES (
        ${DEFAULT_KEY},
        ${JSON.stringify(body.completedTopics || {})}::jsonb,
        ${JSON.stringify(body.unlockedDays || {})}::jsonb,
        ${JSON.stringify(body.examScores || {})}::jsonb,
        ${JSON.stringify(body.studyMinutes || {})}::jsonb,
        NOW()
      )
      ON CONFLICT (student_key)
      DO UPDATE SET
        completed_topics = EXCLUDED.completed_topics,
        unlocked_days = EXCLUDED.unlocked_days,
        exam_scores = EXCLUDED.exam_scores,
        study_minutes = EXCLUDED.study_minutes,
        updated_at = NOW()
    `;

    return NextResponse.json({ ok: true, mode: 'neon' });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        mode: 'local',
        error: err instanceof Error ? err.message : 'Failed to save progress',
      },
      { status: 200 }
    );
  }
}

export async function DELETE() {
  try {
    const sql = await ensureTables();
    if (!sql) {
      return NextResponse.json({ ok: true, mode: 'local' });
    }

    await sql`
      DELETE FROM student_progress
      WHERE student_key = ${DEFAULT_KEY}
    `;

    return NextResponse.json({ ok: true, mode: 'neon' });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        mode: 'local',
        error: err instanceof Error ? err.message : 'Failed to reset progress',
      },
      { status: 200 }
    );
  }
}
