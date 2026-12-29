import { eq } from 'drizzle-orm';

import { db } from '@/db';
import { users } from '@/db/schema';
import { deleteOtherSessions, hashPassword, verifyPassword } from '@/lib/auth';
import { allowAttempt, clearAttempts } from '@/lib/rate-limit';

type Result = { ok: true } | { ok: false; status: number; error: string };

// A wrong password is 403, not 401: the phone logs out on 401
async function checkPassword(userId: number, password: string): Promise<Result> {
    const key = `account:${userId}`;
    if (!allowAttempt(key)) {
        return { ok: false, status: 429, error: 'Too many attempts. Try again later' };
    }
    const row = await db
        .select({ passwordHash: users.passwordHash })
        .from(users)
        .where(eq(users.id, userId))
        .get();
    if (!row || !(await verifyPassword(password, row.passwordHash))) {
        return { ok: false, status: 403, error: 'Wrong password' };
    }
    clearAttempts(key);
    return { ok: true };
}

export async function changePassword(
    userId: number,
    currentToken: string,
    currentPassword: string,
    newPassword: string,
): Promise<Result> {
    if (newPassword.length < 8 || newPassword.length > 200) {
        return { ok: false, status: 400, error: 'The new password must be 8 to 200 characters' };
    }
    const check = await checkPassword(userId, currentPassword);
    if (!check.ok) return check;
    
    const passwordHash = await hashPassword(newPassword);
    await db.update(users).set({ passwordHash }).where(eq(users.id, userId)).run();
    await deleteOtherSessions(userId, currentToken);
    return { ok: true };
}

// Deletes the user. Their steps, badges and sessions go with them (foreign keys cascade).
export async function deleteAccount(userId: number, password: string): Promise<Result> {
    const check = await checkPassword(userId, password);
    if (!check.ok) return check;
    
    await db.delete(users).where(eq(users.id, userId)).run();
    return { ok: true };
}
