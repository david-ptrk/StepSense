import { getUserFromRequest } from '@/lib/auth';

export async function GET(request: Request) {
    const user = getUserFromRequest(request);
    if (!user) return Response.json({ error: 'Not logged in' }, { status: 401 });
    return Response.json({ user });
}
