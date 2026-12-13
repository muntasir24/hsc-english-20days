import { NextResponse } from 'next/server';
import { ensureTables } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const sql = await ensureTables();
    if (!sql) {
      return NextResponse.json({
        ok: true,
        mode: 'local',
        message: 'DATABASE_URL not set. Running in Local Browser Mode.',
      });
    }
    await sql`SELECT 1`;
    return NextResponse.json({
      ok: true,
      mode: 'neon',
      message: 'Connected to Neon PostgreSQL.',
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        mode: 'local',
        message: err instanceof Error ? err.message : 'Database connection error',
      },
      { status: 200 }
    );
  }
}
