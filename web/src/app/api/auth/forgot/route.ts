import { after } from 'next/server';

import { requestReset } from '@/lib/password-reset';
import { allowAttempt } from '@/lib/rate-limit';

export async function POST(request: Request) {
    const body = await request.json().catch(() => null);
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!email.includes('@') || email.length > 254) {
        return Response.json({ error: 'Enter a valid email address' }, { status: 400 });
    }
    if (!allowAttempt(`forgot:${email}`)) {
        return Response.json({ error: 'Too many requests. Try again later.' }, { status: 429 });
    }
    
    // Send the email after responding, so the response looks and takes the
    // same time whether or not the account exists.
    after(() => requestReset(email).catch((e) => console.error('reset email failed', e)));
    return Response.json({ ok: true });
}
