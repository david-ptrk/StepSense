import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { users } from '@/db/schema';
import { createSession, verifyPassword } from '@/lib/auth';

export async function POST(request: Request) {
    const body = await request.json().catch(() => null);
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    
    const user = db.select().from(users).where(eq(users.email, email)).get();
    const ok = user ? await verifyPassword(password, user.passwordHash) : false;
    
    // Same message for "no such email" and "wrong password", so it doesn't reveal which emails exist
    if (!user || !ok) {
        return Response.json({ error: 'Invalid email or password' }, { status: 401 });
    }
    
    const { token } = createSession(user.id);
    return Response.json({ user: { id: user.id, email: user.email }, token });
}