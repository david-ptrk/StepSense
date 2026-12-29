import { deleteAccount } from '@/lib/account';
import { getUserFromRequest } from '@/lib/auth';

// DELETE /api/account { "password": "..." }
export async function DELETE(request: Request) {
    const user = await getUserFromRequest(request);
    if (!user) return Response.json({ error: 'Not logged in' }, { status: 401 });
    
    const body = await request.json().catch(() => null);
    const password = typeof body?.password === 'string' ? body.password : '';
    
    const result = await deleteAccount(user.id, password);
    if (!result.ok) return Response.json({ error: result.error }, { status: result.status });
    return Response.json({ ok: true });
}
