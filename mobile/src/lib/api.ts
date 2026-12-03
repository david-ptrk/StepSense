const BASE_URL = process.env.EXPO_PUBLIC_API_URL;

// Local calendar date, e.g. "2026-12-02"
export function todayKey() {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export async function fetchTodaySteps(): Promise<number> {
    const res = await fetch(`${BASE_URL}/api/steps`);
    if (!res.ok) throw new Error(`GET /api/steps failed: ${res.status}`);
    const rows: { date: string; steps: number }[] = await res.json();
    return rows.find((row) => row.date === todayKey())?.steps ?? 0;
}

export async function saveSteps(steps: number) {
    const res = await fetch(`${BASE_URL}/api/steps`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: todayKey(), steps }),
    });
    if (!res.ok) throw new Error(`POST /api/steps failed: ${res.status}`);
}

export type DayRecord = {
    id: number;
    date: string; // "2026-12-02"
    steps: number;
    updatedAt: string;
};

export async function fetchHistory(): Promise<DayRecord[]> {
    const res = await fetch(`${BASE_URL}/api/steps`);
    if (!res.ok) throw new Error(`GET /api/steps failed: ${res.status}`);
    return res.json();
}