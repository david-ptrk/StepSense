import { changePassword } from '@/lib/account';
import { bearerToken, getUserFromRequest } from '@/lib/auth';

// POST /api/account/password { "currentPassword": "...", "newPassword": "..." }
export async function POST(request: Request) {
    const user = await getUserFromRequest(request);
    const token = bearerToken(request);
    if (!user || !token) return Response.json({ error: 'Not logged in' }, { status: 401 });
    
    const body = await request.json().catch(() => null);
    const currentPassword = typeof body?.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : '';
    
    const result = await changePassword(user.id, token, currentPassword, newPassword);
    if (!result.ok) return Response.json({ error: result.error }, { status: result.status });
    return Response.json({ ok: true });
}
