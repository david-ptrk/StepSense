import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { users } from '@/db/schema';
import { getUserFromRequest } from '@/lib/auth';

export async function GET(request: Request) {
    const user = getUserFromRequest(request);
    if (!user) return Response.json({ error: 'Not logged in' }, { status: 401 });
    return Response.json({ user });
}

// PATCH /api/me { "dailyGoal": 8000 }
export async function PATCH(request: Request) {
    const user = getUserFromRequest(request);
    if (!user) return Response.json({ error: 'Not logged in' }, { status: 401 });
    
    const body = await request.json().catch(() => null);
    const goal = body?.dailyGoal;
    if (typeof goal !== 'number' || !Number.isInteger(goal) || goal < 1000 || goal > 100000) {
        return Response.json(
            { error: 'dailyGoal must be a whole number between 1000 and 100000' },
            { status: 400 },
        );
    }
    
    db.update(users).set({ dailyGoal: goal }).where(eq(users.id, user.id)).run();
    return Response.json({ user: { ...user, dailyGoal: goal } });
}
