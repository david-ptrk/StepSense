'use client';

import Link from 'next/link';
import { useActionState } from 'react';

import { requestResetAction, resetPasswordAction } from '@/app/actions';

const inputClass = 'rounded-xl border border-black/20 bg-transparent p-3 dark:border-white/25';
const buttonClass = 'rounded-xl bg-sky-500 p-3 font-medium text-white disabled:opacity-60';

export default function ForgotPasswordPage() {
    const [reqState, reqAction, reqPending] = useActionState(requestResetAction, {});
    const [resetState, resetAction, resetPending] = useActionState(resetPasswordAction, {});
    
    const email = resetState.email ?? reqState.email ?? '';
    
    if (resetState.done) {
        return (
            <main key="done" className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 p-6">
                <h1 className="text-2xl font-bold">Password changed</h1>
                <p className="text-sm opacity-60">
                    Your password was updated and you were signed out everywhere. Log in with the new one.
                </p>
                <Link href="/login" className={`${buttonClass} text-center`}>
                    Go to log in
                </Link>
            </main>
        );
    }
    
    if (reqState.step === 'code') {
        return (
            <main key="code" className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 p-6">
                <h1 className="text-2xl font-bold">Enter your code</h1>
                <p className="text-sm opacity-60">
                    If an account exists for {email}, we sent a 6-digit code. It expires in 10 minutes.
                </p>
                
                <form action={resetAction} className="flex flex-col gap-3">
                    <input type="hidden" name="email" value={email} />
                    <input
                        name="code"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="6-digit code"
                        autoComplete="one-time-code"
                        required
                        className={inputClass}
                    />
                    <input
                        name="password"
                        type="password"
                        placeholder="New password (8+ characters)"
                        autoComplete="new-password"
                        minLength={8}
                        required
                        className={inputClass}
                    />
                    <input
                        name="confirm"
                        type="password"
                        placeholder="Repeat new password"
                        autoComplete="new-password"
                        minLength={8}
                        required
                        className={inputClass}
                    />
                    {resetState.error && <p className="text-sm text-red-500">{resetState.error}</p>}
                    <button type="submit" disabled={resetPending} className={buttonClass}>
                        {resetPending ? 'Please wait…' : 'Change password'}
                    </button>
                </form>
                
                <form action={reqAction}>
                    <input type="hidden" name="email" value={email} />
                    <button type="submit" disabled={reqPending} className="text-sm opacity-60">
                        {reqPending ? 'Sending…' : 'Send a new code (wait a minute first)'}
                    </button>
                </form>
            </main>
        );
    }
    
    return (
        <main key="email" className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 p-6">
            <h1 className="text-2xl font-bold">Forgot password</h1>
            <p className="text-sm opacity-60">Enter your email and we will send you a 6-digit code.</p>
            
            <form action={reqAction} className="flex flex-col gap-3">
                <input name="email" type="email" placeholder="Email" required className={inputClass} />
                {reqState.error && <p className="text-sm text-red-500">{reqState.error}</p>}
                <button type="submit" disabled={reqPending} className={buttonClass}>
                    {reqPending ? 'Please wait…' : 'Send code'}
                </button>
            </form>
            
            <Link href="/login" className="text-sm opacity-60">
                Back to log in
            </Link>
        </main>
    );
}
