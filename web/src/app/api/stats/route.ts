import { getUserFromRequest } from '@/lib/auth';
import { computeStreaks, computeWeek } from '@/lib/stats';
import { listAchievements } from '@/lib/achievements';

// GET /api/stats?today=2026-12-16
export async function GET(request: Request) {
    const user = await getUserFromRequest(request);
    if (!user) return Response.json({ error: 'Not logged in' }, { status: 401 });
    
    const today = new URL(request.url).searchParams.get('today') ?? '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(today)) {
        return Response.json({ error: 'today must look like 2026-12-16' }, { status: 400 });
    }
    
    return Response.json({
        ...(await computeStreaks(user.id, user.dailyGoal, today)),
        week: await computeWeek(user.id, user.dailyGoal, today),
        achievements: await listAchievements(user.id),
    });
}
