import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { users } from '@/db/schema';
import { createSession, hashPassword } from '@/lib/auth';

export async function POST(request: Request) {
    const body = await request.json().catch(() => null);
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8 || password.length > 200) {
        return Response.json(
            { error: 'A valid email and a password of at least 8 characters are required' },
            { status: 400 },
        );
    }
    
    const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).get();
    if (existing) {
        return Response.json({ error: 'Email already registered' }, { status: 409 });
    }
    
    const passwordHash = await hashPassword(password);
    const user = await db
        .insert(users)
        .values({ email, passwordHash, createdAt: new Date() })
        .returning({ id: users.id, email: users.email })
        .get();
    
    const { token } = await createSession(user.id);
    return Response.json({ user, token }, { status: 201 });
}