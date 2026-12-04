import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { and, eq, gt } from 'drizzle-orm';
import { db } from "@/db";
import { sessions, users } from "@/db/schema";

const SESSION_DAYS = 30;

function scrypt(password: string, salt: Buffer, keylen: number) {
    return new Promise<Buffer>((resolve, reject) => {
        scryptCb(password, salt, keylen, (err, key) => (err ? reject(err) : resolve(key)));
    });
}

// "salt:hash", both hex. A fresh random salt means equal passwords get different hashes.
export async function hashPassword(password: string) {
    const salt = randomBytes(16);
    const key = await scrypt(password, salt, 64);
    return `${salt.toString('hex')}:${key.toString('hex')}`;
}

export async function verifyPassword(password: string, stored: string) {
    const [saltHex, keyHex] = stored.split(':');
    if (!saltHex || !keyHex) return false;
    const expected = Buffer.from(keyHex, 'hex');
    const actual = await scrypt(password, Buffer.from(saltHex, 'hex'), expected.length);
    return timingSafeEqual(actual, expected);
}

function hashToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
}

// The raw token goes to the client once. Only its hash is stored.
export function createSession(userId: number) {
    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
    db.insert(sessions).values({ userId, tokenHash: hashToken(token), expiresAt }).run();
    return { token, expiresAt };
}

// Reads "Authorization: Bearer <token>" and returns the user, or null.
export function getUserFromRequest(request: Request) {
    const header = request.headers.get('authorization');
    if (!header?.startsWith('Bearer ')) return null;
    const token = header.slice('Bearer '.length);
    
    const row = db
        .select({ id: users.id, email: users.email })
        .from(sessions)
        .innerJoin(users, eq(users.id, sessions.userId))
        .where(and(eq(sessions.tokenHash, hashToken(token)), gt(sessions.expiresAt, new Date())))
        .get();
    
    return row ?? null;
}