'use server';

import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { users } from "@/db/schema";
import {
    SESSION_COOKIE,
    createSession,
    deleteSession,
    hashPassword,
    verifyPassword,
} from '@/lib/auth';

type FormState = { error?: string };

async function startSession(userId: number) {
    const { token, expiresAt } = createSession(userId);
    (await cookies()).set(SESSION_COOKIE, token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production', // plain http is fine on your home network
        path: '/',
        expires: expiresAt,
    });
}

function readCredentials(formData: FormData){
    return {
        email: String(formData.get('email') ?? '').trim().toLowerCase(),
        password: String(formData.get('password') ?? ''),
    };
}

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
    const { email, password } = readCredentials(formData);
    const user = db.select().from(users).where(eq(users.email, email)).get();
    const ok = user ? await verifyPassword(password, user.passwordHash) : false;
    if (!user || !ok) return { error: 'Invalid email or password' };
    
    await startSession(user.id);
    redirect('/');
}

export async function signupAction(_prev: FormState, formData: FormData): Promise<FormState> {
    const { email, password } = readCredentials(formData);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8 || password.length > 200) {
        return { error: 'A valid email and a password of at least 8 characters are required' };
    }
    if (db.select({ id: users.id }).from(users).where(eq(users.email, email)).get()) {
        return { error: 'Email already registered' };
    }
    
    const passwordHash = await hashPassword(password);
    const user = db
        .insert(users)
        .values({ email, passwordHash, createdAt: new Date() })
        .returning({ id: users.id })
        .get();
    
    await startSession(user.id);
    redirect('/');
}

export async function logoutAction() {
    const jar = await cookies();
    const token = jar.get(SESSION_COOKIE)?.value;
    if (token) deleteSession(token);
    jar.delete(SESSION_COOKIE);
    redirect('/login');
}