import { createHash, randomInt, timingSafeEqual } from "node:crypto";
import { and, eq, gt, lt, sql } from "drizzle-orm";

import { db } from "@/db";
import { passwordResets, sessions, users } from "@/db/schema";
import { hashPassword } from "@/lib/auth";
import { sendResetCode } from "@/lib/mailer";

const CODE_MINUTES = 10;
const COOLDOWN_SECONDS = 60;
const MAX_ATTEMPTS = 5;
const INVALID = 'Invalid or expired code';

function hashCode(userId: number, code: string) {
    return createHash('sha256').update(`${userId}:${code}`).digest('hex');
}

export async function requestReset(email: string): Promise<void> {
    const [user] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.email, email))
        .limit(1);
    if (!user) return;
    
    const [existing] = await db
        .select()
        .from(passwordResets)
        .where(eq(passwordResets.userId, user.id))
        .limit(1);
    const now = new Date();
    // Too soon after the last code: do nothing.
    if (existing && now.getTime() - existing.createdAt.getTime() < COOLDOWN_SECONDS * 1000) return;
    
    const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
    const values = {
        codeHash: hashCode(user.id, code),
        expiresAt: new Date(now.getTime() + CODE_MINUTES * 60_000),
        attempts: 0,
        createdAt: now,
    };
    await db
        .insert(passwordResets)
        .values({ userId: user.id, ...values })
        .onConflictDoUpdate({ target: passwordResets.userId, set: values });
    
    await sendResetCode(email, code);
}

export type ResetResult = { ok: true } | { ok: false; error: string };

export async function resetPassword(email: string, code: string, newPassword: string): Promise<ResetResult> {
    if (newPassword.length < 8 || newPassword.length > 200) {
        return { ok: false, error: 'Password must be 8 to 200 characters' };
    }
    
    const [user] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.email, email))
        .limit(1);
    if (!user) return { ok: false, error: INVALID };
    
    // Use up one attempt BEFORE checking the code. Doing it in one atomic
    // statement stops parallel guesses from sneaking past the limit.
    const [claimed] = await db
        .update(passwordResets)
        .set({ attempts: sql`${passwordResets.attempts} + 1` })
        .where(
            and(
                eq(passwordResets.userId, user.id),
                gt(passwordResets.expiresAt, new Date()),
                lt(passwordResets.attempts, MAX_ATTEMPTS),
            ),
        )
        .returning();
    if (!claimed) return { ok: false, error: INVALID };
    
    const given = Buffer.from(hashCode(user.id, code));
    const real = Buffer.from(claimed.codeHash);
    if (given.length !== real.length || !timingSafeEqual(given, real)) {
        return { ok: false, error: INVALID };
    }
    
    const passwordHash = await hashPassword(newPassword);
    await db.update(users).set({ passwordHash }).where(eq(users.id, user.id));
    await db.delete(sessions).where(eq(sessions.userId, user.id)); // sign out everywhere
    await db.delete(passwordResets).where(eq(passwordResets.userId, user.id));
    return { ok: true };
}
