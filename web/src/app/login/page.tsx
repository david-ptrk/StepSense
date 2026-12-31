'use client';

import { useActionState, useState } from "react";
import { loginAction, signupAction } from "@/app/actions";

import Link from "next/link";

export default function LoginPage() {
    const [mode, setMode] = useState<'login' | 'signup'>('login');
    const [loginState, loginFormAction, loginPending] = useActionState(loginAction, {});
    const [signupState, signupFormAction, signupPending] = useActionState(signupAction, {});
    
    const isLogin = mode === 'login';
    const error = isLogin ? loginState.error : signupState.error;
    const pending = isLogin ? loginPending : signupPending;
    
    return (
        <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 p-6">
            <h1 className="text-2xl font-bold">StepSense</h1>
            <p className="text-sm opacity-60">
                {isLogin ? 'Log in to your account' : 'Create an account'}
            </p>
            
            <form action={isLogin ? loginFormAction : signupFormAction} className="flex flex-col gap-3">
                <input
                    name="email"
                    type="email"
                    placeholder="Email"
                    required
                    className="rounded-xl border border-black/20 bg-transparent p-3 dark:border-white/25"
                />
                <input
                    name="password"
                    type="password"
                    placeholder="Password (8+ characters)"
                    required
                    className="rounded-xl border border-black/20 bg-transparent p-3 dark:border-white/25"
                />
                {error && <p className="text-sm text-red-500">{error}</p>}
                <button
                    type="submit"
                    disabled={pending}
                    className="rounded-xl bg-sky-500 p-3 font-medium text-white disabled:opacity-60"
                >
                    {pending ? 'Please wait…' : isLogin ? 'Log in' : 'Sign up'}
                </button>
                {isLogin && (
                    <Link href="/forgot-password" className="text-sm opacity-60">
                        Forgot password?
                    </Link>
                )}
            </form>
            
            <button
                type="button"
                onClick={() => setMode(isLogin ? 'signup' : 'login')}
                className="text-sm opacity-60"
            >
                {isLogin ? 'No account? Sign up' : 'Have an account? Log in'}
            </button>
        </main>
    );
}
