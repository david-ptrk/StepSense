import { deleteSession } from "@/lib/auth";

export async function POST(request: Request) {
    const header = request.headers.get('authorization');
    if (header?.startsWith('Bearer ')) {
        deleteSession(header.slice('Bearer '.length));
    }
    return Response.json({ ok: true });
}
