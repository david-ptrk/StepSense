import { connection } from 'next/server';
import { desc } from 'drizzle-orm';
import { db } from '@/db';
import { dailySteps } from '@/db/schema';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// GET /api/steps -> last 30 days, newest first
export async function GET() {
    await connection(); // read the database on every request, never prerender
    const rows = db
        .select()
        .from(dailySteps)
        .orderBy(desc(dailySteps.date))
        .limit(30)
        .all();
    return Response.json(rows);
}

// POST /api/steps  { "date": "2026-12-02", "steps": 4200 }
// Creates the day's row, or updates it if it already exists.
export async function POST(request: Request) {
    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return Response.json({ error: 'Invalid JSON' }, { status: 400 });
    }
    
    const { date, steps } = (body ?? {}) as { date?: unknown; steps?: unknown };
    if (
        typeof date !== 'string' ||
        !DATE_RE.test(date) ||
        typeof steps !== 'number' ||
        !Number.isInteger(steps) ||
        steps < 0
    ) {
        return Response.json(
            { error: 'Expected { date: "YYYY-MM-DD", steps: non-negative integer }' },
            { status: 400 },
        );
    }
    
    const now = new Date();
    db.insert(dailySteps)
        .values({ date, steps, updatedAt: now })
        .onConflictDoUpdate({ target: dailySteps.date, set: { steps, updatedAt: now } })
        .run();
    
    return Response.json({ ok: true, date, steps });
}