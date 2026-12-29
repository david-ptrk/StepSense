import { connection } from 'next/server';
import { desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { dailySteps, users } from '@/db/schema';
import { getUserFromRequest } from '@/lib/auth';
import { awardAchievements } from '@/lib/achievements';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// GET /api/steps -> this user's last 30 days, newest first
export async function GET(request: Request) {
    await connection(); // read the database on every request, never prerender
    const user = await getUserFromRequest(request);
    if (!user) return Response.json({ error: 'Not logged in' }, { status: 401 });
    
    const rows = await db
        .select()
        .from(dailySteps)
        .where(eq(dailySteps.userId, user.id))
        .orderBy(desc(dailySteps.date))
        .limit(30)
        .all();
    return Response.json(rows);
}

// POST /api/steps  { "date": "2026-12-02", "steps": 4200 }
export async function POST(request: Request) {
    const user = await getUserFromRequest(request);
    if (!user) return Response.json({ error: 'Not logged in' }, { status: 401 });
    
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
    
    // A new account starts fresh: ignore steps from before it existed.
    // One day of grace covers the difference between the phone's date and the server's.
    const account = await db
        .select({ createdAt: users.createdAt })
        .from(users)
        .where(eq(users.id, user.id))
        .get();
    if (account) {
        const earliest = new Date(account.createdAt.getTime() - 24 * 60 * 60 * 1000)
            .toISOString()
            .slice(0, 10);
        if (date < earliest) {
            return Response.json({ ok: true, date, steps, ignored: true });
        }
    }
    
    const now = new Date();
    await db.insert(dailySteps)
        .values({ userId: user.id, date, steps, updatedAt: now })
        .onConflictDoUpdate({
            target: [dailySteps.userId, dailySteps.date],
            set: { steps, updatedAt: now },
        })
        .run();
    
    await awardAchievements(user.id, user.dailyGoal, date);
    return Response.json({ ok: true, date, steps });
}