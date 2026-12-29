'use server';

import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { db } from "@/db";
import { users } from "@/db/schema";
import {
    SESSION_COOKIE,
    createSession,
    deleteSession,
    getCurrentUser,
    hashPassword,
    verifyPassword,
} from '@/lib/auth';
import { allowAttempt, clearAttempts } from "@/lib/rate-limit";
import { changePassword, deleteAccount } from '@/lib/account';

async function startSession(userId: number) {
    const { token, expiresAt } = await createSession(userId);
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
    if (!allowAttempt(email)) {
        return { error: 'Too many attempts. Try again in 15 minutes.' };
    }
    
    const user = await db.select().from(users).where(eq(users.email, email)).get();
    const ok = user ? await verifyPassword(password, user.passwordHash) : false;
    if (!user || !ok) return { error: 'Invalid email or password' };
    
    clearAttempts(email);
    await startSession(user.id);
    redirect('/');
}

export async function signupAction(_prev: FormState, formData: FormData): Promise<FormState> {
    const { email, password } = readCredentials(formData);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8 || password.length > 200) {
        return { error: 'A valid email and a password of at least 8 characters are required' };
    }
    if (await db.select({ id: users.id }).from(users).where(eq(users.email, email)).get()) {
        return { error: 'Email already registered' };
    }
    
    const passwordHash = await hashPassword(password);
    const user = await db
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
    if (token) await deleteSession(token);
    jar.delete(SESSION_COOKIE);
    redirect('/login');
}

export async function updateGoalAction(formData: FormData) {
    const user = await getCurrentUser();
    if (!user) redirect('/login');
    
    const goal = Number(formData.get('goal'));
    if (!Number.isInteger(goal) || goal < 1000 || goal > 100000) return;
    
    await db.update(users).set({ dailyGoal: goal, profileChangedAt: Date.now() }).where(eq(users.id, user.id)).run();
    revalidatePath('/'); // reload the dashboard with the new goal
}

type FormState = { error?: string; message?: string };

export async function changePasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
    const user = await getCurrentUser();
    if (!user) redirect('/login');
    const token = (await cookies()).get(SESSION_COOKIE)?.value;
    if (!token) redirect('/login');
    
    const currentPassword = String(formData.get('currentPassword') ?? '');
    const newPassword = String(formData.get('newPassword') ?? '');
    const confirm = String(formData.get('confirm') ?? '');
    if (newPassword !== confirm) return { error: 'The new passwords do not match' };
    
    const result = await changePassword(user.id, token, currentPassword, newPassword);
    if (!result.ok) return { error: result.error };
    return { message: 'Password changed. Your other devices were signed out.' };
}

export async function deleteAccountAction(_prev: FormState, formData: FormData): Promise<FormState> {
    const user = await getCurrentUser();
    if (!user) redirect('/login');
    
    const password = String(formData.get('password') ?? '');
    const result = await deleteAccount(user.id, password);
    if (!result.ok) return { error: result.error };
    
    (await cookies()).delete(SESSION_COOKIE);
    redirect('/login');
}
