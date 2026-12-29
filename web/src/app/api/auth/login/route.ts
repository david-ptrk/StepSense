import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { users } from '@/db/schema';
import { createSession, verifyPassword } from '@/lib/auth';
import { allowAttempt, clearAttempts } from '@/lib/rate-limit';

export async function POST(request: Request) {
    const body = await request.json().catch(() => null);
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    
    if (!allowAttempt(email)) {
        return Response.json(
            { error: 'Too many attempts. Try again in 15 minutes.' },
            { status: 429 },
        );
    }
    
    const user = await db.select().from(users).where(eq(users.email, email)).get();
    const ok = user ? await verifyPassword(password, user.passwordHash) : false;
    
    // Same message for "no such email" and "wrong password", so it doesn't reveal which emails exist
    if (!user || !ok) {
        return Response.json({ error: 'Invalid email or password' }, { status: 401 });
    }
    
    clearAttempts(email);
    const { token } = await createSession(user.id);
    return Response.json({ user: { id: user.id, email: user.email }, token });
}
