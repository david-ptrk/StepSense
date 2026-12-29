import { and, eq, gte, lte } from 'drizzle-orm';

import { db } from '@/db';
import { dailySteps } from '@/db/schema';

function previousDay(key: string) {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d - 1)).toISOString().slice(0, 10);
}

export async function computeStreaks(userId: number, goal: number, today: string) {
    const rows = await db
        .select({ date: dailySteps.date })
        .from(dailySteps)
        .where(and(eq(dailySteps.userId, userId), gte(dailySteps.steps, goal)))
        .all();
    const hit = new Set(rows.map((row) => row.date));
    
    let cursor = hit.has(today) ? today : previousDay(today);
    let current = 0;
    while (hit.has(cursor)) {
        current += 1;
        cursor = previousDay(cursor);
    }
    
    let best = 0;
    let run = 0;
    let previous: string | null = null;
    for (const date of [...hit].sort()) {
        run = previous !== null && previousDay(date) === previous ? run + 1 : 1;
        best = Math.max(best, run);
        previous = date;
    }
    
    return { current, best };
}

function daysBefore(key: string, n: number) {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d - n)).toISOString().slice(0, 10);
}

export async function computeWeek(userId: number, goal: number, today: string) {
    const thisStart = daysBefore(today, 6); // last 7 days, including today
    const prevStart = daysBefore(today, 13); // the 7 days before that
    
    const rows = await db
        .select({ date: dailySteps.date, steps: dailySteps.steps })
        .from(dailySteps)
        .where(and(eq(dailySteps.userId, userId), gte(dailySteps.date, prevStart), lte(dailySteps.date, today)))
        .all();
    
    const thisWeek = rows.filter((r) => r.date >= thisStart);
    const prevWeek = rows.filter((r) => r.date < thisStart);
    
    const total = thisWeek.reduce((sum, r) => sum + r.steps, 0);
    const previousTotal = prevWeek.reduce((sum, r) => sum + r.steps, 0);
    
    return {
        total,
        average: Math.round(total / 7),
        daysHit: thisWeek.filter((r) => r.steps >= goal).length,
        previousTotal,
        changePercent: previousTotal > 0 ? Math.round(((total - previousTotal) / previousTotal) * 100) : null,
    };
}
