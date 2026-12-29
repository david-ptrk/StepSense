import { eq, sql } from 'drizzle-orm';

import { db } from '@/db';
import { achievements, dailySteps } from '@/db/schema';
import { computeStreaks } from '@/lib/stats';

export const BADGES = [
    { key: 'first_goal', name: 'First goal', description: 'Reach your daily goal once' },
    { key: 'streak_3', name: '3-day streak', description: 'Reach your goal 3 days in a row' },
    { key: 'streak_7', name: 'Week streak', description: 'Reach your goal 7 days in a row' },
    { key: 'streak_30', name: '30-day streak', description: 'Reach your goal 30 days in a row' },
    { key: 'steps_10k', name: '10K day', description: '10,000 steps in one day' },
    { key: 'steps_20k', name: '20K day', description: '20,000 steps in one day' },
    { key: 'total_100k', name: '100K club', description: '100,000 steps in total' },
] as const;

// Saves any badge this user now qualifies for. A badge already earned is never removed.
export async function awardAchievements(userId: number, goal: number, today: string) {
    const { best } = await computeStreaks(userId, goal, today);
    
    const facts =
        (await db
            .select({
                maxSteps: sql<number>`coalesce(max(${dailySteps.steps}), 0)`,
                total: sql<number>`coalesce(sum(${dailySteps.steps}), 0)`,
                goalDays: sql<number>`coalesce(sum(case when ${dailySteps.steps} >= ${goal} then 1 else 0 end), 0)`,
            })
            .from(dailySteps)
            .where(eq(dailySteps.userId, userId))
            .get()) ?? { maxSteps: 0, total: 0, goalDays: 0 };
    
    const qualifies: Record<string, boolean> = {
        first_goal: facts.goalDays >= 1,
        streak_3: best >= 3,
        streak_7: best >= 7,
        streak_30: best >= 30,
        steps_10k: facts.maxSteps >= 10000,
        steps_20k: facts.maxSteps >= 20000,
        total_100k: facts.total >= 100000,
    };
    
    for (const badge of BADGES) {
        if (qualifies[badge.key]) {
            await db
                .insert(achievements)
                .values({ userId, key: badge.key, date: today })
                .onConflictDoNothing()
                .run();
        }
    }
}

// Every badge, with whether this user has earned it and when
export async function listAchievements(userId: number) {
    const rows = await db
        .select({ key: achievements.key, date: achievements.date })
        .from(achievements)
        .where(eq(achievements.userId, userId))
        .all();
    const earned = new Map(rows.map((row) => [row.key, row.date]));
    
    return BADGES.map((badge) => ({
        ...badge,
        earned: earned.has(badge.key),
        date: earned.get(badge.key) ?? null,
    }));
}
