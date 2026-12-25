'use client';

import { useActionState, useState } from 'react';

import { changePasswordAction, deleteAccountAction } from '@/app/actions';

type FormState = { error?: string; message?: string };
const initial: FormState = {};

const inputClass = 'w-full rounded-lg border border-black/20 bg-transparent p-2 dark:border-white/25';

export function ChangePasswordForm() {
    const [state, action, pending] = useActionState(changePasswordAction, initial);
    return (
        <form action={action} className="flex flex-col gap-3">
            <input
                name="currentPassword"
                type="password"
                placeholder="Current password"
                autoComplete="current-password"
                required
                className={inputClass}
            />
            <input
                name="newPassword"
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
            {state.error && <p className="text-sm text-red-500">{state.error}</p>}
            {state.message && <p className="text-sm text-emerald-500">{state.message}</p>}
            <button
                type="submit"
                disabled={pending}
                className="rounded-lg bg-sky-500 px-3 py-2 text-white disabled:opacity-50"
            >
                {pending ? 'Saving…' : 'Change password'}
            </button>
        </form>
    );
}

export function DeleteAccountForm() {
    const [state, action, pending] = useActionState(deleteAccountAction, initial);
    const [armed, setArmed] = useState(false);
    
    if (!armed) {
        return (
            <button
                type="button"
                onClick={() => setArmed(true)}
                className="rounded-lg border border-red-500 px-3 py-2 text-red-500"
            >
                Delete account…
            </button>
        );
    }
    
    return (
        <form action={action} className="flex flex-col gap-3">
            <p className="text-sm">
                This permanently deletes your account, steps and badges. Enter your password to confirm.
            </p>
            <input
                name="password"
                type="password"
                placeholder="Password"
                autoComplete="current-password"
                required
                className={inputClass}
            />
            {state.error && <p className="text-sm text-red-500">{state.error}</p>}
            <div className="flex gap-2">
                <button
                    type="submit"
                    disabled={pending}
                    className="rounded-lg bg-red-500 px-3 py-2 text-white disabled:opacity-50"
                >
                    {pending ? 'Deleting…' : 'Yes, delete everything'}
                </button>
                <button
                    type="button"
                    onClick={() => setArmed(false)}
                    className="rounded-lg border border-black/20 px-3 py-2 dark:border-white/25"
                >
                    Cancel
                </button>
            </div>
        </form>
    );
}
