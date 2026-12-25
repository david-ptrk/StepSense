import Link from 'next/link';
import { Suspense } from 'react';
import { redirect } from 'next/navigation';

import { getCurrentUser } from '@/lib/auth';
import { ChangePasswordForm, DeleteAccountForm } from './settings-forms';

async function Settings() {
    const user = await getCurrentUser();
    if (!user) redirect('/login');
    
    return (
        <>
            <p className="text-sm opacity-60">{user.email}</p>
            
            <section className="flex flex-col gap-3 rounded-2xl border border-black/10 p-6 dark:border-white/15">
                <h2 className="font-semibold">Change password</h2>
                <ChangePasswordForm />
            </section>
            
            <section className="flex flex-col gap-3 rounded-2xl border border-black/10 p-6 dark:border-white/15">
                <h2 className="font-semibold">Delete account</h2>
                <DeleteAccountForm />
            </section>
        </>
    );
}

export default function SettingsPage() {
    return (
        <main className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">Settings</h1>
                <Link href="/" className="text-sm underline">
                    Back to dashboard
                </Link>
            </div>
            <Suspense fallback={<p className="opacity-60">Loading…</p>}>
                <Settings />
            </Suspense>
        </main>
    );
}
