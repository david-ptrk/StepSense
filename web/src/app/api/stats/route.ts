import { getUserFromRequest } from "@/lib/auth";
import { computeStreaks, computeWeek } from "@/lib/stats";

// GET /api/stats?today=2026-12-16
export async function GET(request: Request) {
    const user = getUserFromRequest(request);
    if (!user) return Response.json({ error: 'Not logged in' }, { status: 401 });
    
    const today = new URL(request.url).searchParams.get('today') ?? '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(today)) {
        return Response.json({ error: 'today must look like 2026-12-16' }, { status: 400 });
    }
    
    return Response.json({
        ...computeStreaks(user.id, user.dailyGoal, today),
        week: computeWeek(user.id, user.dailyGoal, today),
    });
}
