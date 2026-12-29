import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { users } from '@/db/schema';
import { getUserFromRequest } from '@/lib/auth';

export async function GET(request: Request) {
    const user = await getUserFromRequest(request);
    if (!user) return Response.json({ error: 'Not logged in' }, { status: 401 });
    return Response.json({ user });
}

function wholeNumberIn(value: unknown, min: number, max: number) {
    return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}

// PATCH /api/me { "dailyGoal": 8000, "heightCm": 175, "weightKg": 70, "changedAt": 1766900000000 }
// Any of the first three. changedAt is when the change was made on the device (ms),
// so an edit made offline can be recognised as older than what the server already has.
export async function PATCH(request: Request) {
    const user = await getUserFromRequest(request);
    if (!user) return Response.json({ error: 'Not logged in' }, { status: 401 });
    
    const body = await request.json().catch(() => null);
    const updates: { dailyGoal?: number; heightCm?: number; weightKg?: number } = {};
    
    if (body?.dailyGoal !== undefined) {
        if (!wholeNumberIn(body.dailyGoal, 1000, 100000)) {
            return Response.json(
                { error: 'dailyGoal must be a whole number between 1000 and 100000' },
                { status: 400 },
            );
        }
        updates.dailyGoal = body.dailyGoal;
    }
    if (body?.heightCm !== undefined) {
        if (!wholeNumberIn(body.heightCm, 100, 250)) {
            return Response.json(
                { error: 'heightCm must be a whole number between 100 and 250' },
                { status: 400 },
            );
        }
        updates.heightCm = body.heightCm;
    }
    if (body?.weightKg !== undefined) {
        if (!wholeNumberIn(body.weightKg, 30, 300)) {
            return Response.json(
                { error: 'weightKg must be a whole number between 30 and 300' },
                { status: 400 },
            );
        }
        updates.weightKg = body.weightKg;
    }
    
    const changedAt = body?.changedAt;
    if (
        changedAt !== undefined &&
        (typeof changedAt !== 'number' || !Number.isFinite(changedAt) || changedAt <= 0)
    ) {
        return Response.json({ error: 'changedAt must be a timestamp in milliseconds' }, { status: 400 });
    }
    if (Object.keys(updates).length === 0) {
        return Response.json({ error: 'Nothing to update' }, { status: 400 });
    }
    
    // Older than what the server already has: ignore it, and send back the current values
    if (changedAt !== undefined && changedAt < user.profileChangedAt) {
        return Response.json({ user, ignored: true });
    }
    
    // Without changedAt the change counts as happening now. A phone clock that runs ahead
    // is capped at 5 minutes, so it can't lock out later edits.
    const now = Date.now();
    const stamp = changedAt === undefined ? now : Math.min(changedAt, now + 5 * 60 * 1000);
    
    await db.update(users)
        .set({ ...updates, profileChangedAt: stamp })
        .where(eq(users.id, user.id))
        .run();
    return Response.json({ user: { ...user, ...updates, profileChangedAt: stamp } });
}
