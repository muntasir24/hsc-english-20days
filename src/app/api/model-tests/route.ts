import { NextRequest, NextResponse } from 'next/server';
import { ensureTables } from '@/lib/db';
import type { CustomModelTest } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const sql = await ensureTables();
    if (!sql) {
      return NextResponse.json({ mode: 'local', data: [] });
    }

    const rows = await sql`
      SELECT test_key, title, paper, exam_date, instructions, questions_markdown,
             section_scores, total_score, completed, updated_at
      FROM custom_model_tests
      ORDER BY test_key ASC
    `;

    const data: CustomModelTest[] = rows.map((r) => ({
      testKey: r.test_key as 'model-test-1' | 'model-test-2',
      title: String(r.title),
      paper: String(r.paper),
      examDate: String(r.exam_date),
      instructions: String(r.instructions || ''),
      questionsMarkdown: String(r.questions_markdown || ''),
      sectionScores: (r.section_scores as Record<string, number>) || {},
      totalScore: Number(r.total_score || 0),
      completed: Boolean(r.completed),
      updatedAt: String(r.updated_at || ''),
    }));

    return NextResponse.json({ mode: 'neon', data });
  } catch (err) {
    return NextResponse.json(
      {
        mode: 'local',
        data: [],
        error: err instanceof Error ? err.message : 'Failed to load model tests',
      },
      { status: 200 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as CustomModelTest;
    const sql = await ensureTables();

    if (!sql) {
      return NextResponse.json({ ok: true, mode: 'local' });
    }

    await sql`
      INSERT INTO custom_model_tests (
        test_key,
        title,
        paper,
        exam_date,
        instructions,
        questions_markdown,
        section_scores,
        total_score,
        completed,
        updated_at
      )
      VALUES (
        ${body.testKey},
        ${body.title},
        ${body.paper},
        ${body.examDate},
        ${body.instructions || ''},
        ${body.questionsMarkdown || ''},
        ${JSON.stringify(body.sectionScores || {})}::jsonb,
        ${Number(body.totalScore || 0)},
        ${Boolean(body.completed)},
        NOW()
      )
      ON CONFLICT (test_key)
      DO UPDATE SET
        title = EXCLUDED.title,
        paper = EXCLUDED.paper,
        exam_date = EXCLUDED.exam_date,
        instructions = EXCLUDED.instructions,
        questions_markdown = EXCLUDED.questions_markdown,
        section_scores = EXCLUDED.section_scores,
        total_score = EXCLUDED.total_score,
        completed = EXCLUDED.completed,
        updated_at = NOW()
    `;

    return NextResponse.json({ ok: true, mode: 'neon' });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        mode: 'local',
        error: err instanceof Error ? err.message : 'Failed to save model test',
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

    await sql`DELETE FROM custom_model_tests`;

    return NextResponse.json({ ok: true, mode: 'neon' });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        mode: 'local',
        error: err instanceof Error ? err.message : 'Failed to reset model tests',
      },
      { status: 200 }
    );
  }
}
