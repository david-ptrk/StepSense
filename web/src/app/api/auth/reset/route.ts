import { resetPassword } from '@/lib/password-reset';

export async function POST(request: Request) {
    const body = await request.json().catch(() => null);
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const code = typeof body?.code === 'string' ? body.code.trim() : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    if (!email || !/^\d{6}$/.test(code)) {
        return Response.json({ error: 'Invalid or expired code' }, { status: 400 });
    }
    
    const result = await resetPassword(email, code, password);
    if (!result.ok) return Response.json({ error: result.error }, { status: 400 });
    return Response.json({ ok: true });
}
