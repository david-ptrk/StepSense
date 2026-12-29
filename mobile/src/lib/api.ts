const BASE_URL = process.env.EXPO_PUBLIC_API_URL;

if (!BASE_URL) {
    console.warn('EXPO_PUBLIC_API_URL is not set. Check mobile/.env.local');
}

let authToken: string | null = null;
let onUnauthorized: (() => void) | null = null;

export function setAuthToken(token: string | null) {
    authToken = token;
}

// Called when the server says our token is no longer valid
export function setUnauthorizedHandler(handler: (() => void) | null) {
    onUnauthorized = handler;
}

async function request(path: string, init: RequestInit = {}) {
    const res = await fetch(`${BASE_URL}${path}`, {
        ...init,
        headers: {
            'Content-Type': 'application/json',
            ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
    });
    if (res.status === 401 && authToken) onUnauthorized?.();
    return res;
}

// Local calendar date, e.g. "2026-12-02"
export function todayKey() {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export type DayRecord = {
    id: number;
    date: string; // "2026-12-02"
    steps: number;
    updatedAt: string;
};

export async function authenticate(
    mode: 'login' | 'signup',
    email: string,
    password: string
): Promise<string> {
    const res = await request(`/api/auth/${mode}`, {
        method: 'POST',
        body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error ?? 'Something went wrong');
    return data.token;
}

export async function logoutRequest() {
    try {
        await request('/api/auth/logout', { method: 'POST' });
    } catch {
        // Offline? We still log out on the phone below.
    }
}

export async function fetchHistory(): Promise<DayRecord[]> {
    const res = await request('/api/steps');
    if (!res.ok) {
        throw new Error(`GET /api/steps failed: ${res.status}`);
    }
    return res.json();
}

export async function fetchStepsFor(date: string): Promise<number> {
    const rows = await fetchHistory();
    return rows.find((row) => row.date === date)?.steps ?? 0;
}

export async function saveSteps(date: string, steps: number) {
    const res = await request('/api/steps', {
        method: 'POST',
        body: JSON.stringify({ date, steps }),
    });
    if (!res.ok) throw new Error(`POST /api/steps failed: ${res.status}`);
}

export type WeekSummary = {
    total: number;
    average: number;
    daysHit: number;
    previousTotal: number;
    changePercent: number | null;
};

export type Achievement = {
    key: string;
    name: string;
    description: string;
    earned: boolean;
    date: string | null;
};

export type Stats = {
    current: number;
    best: number;
    week: WeekSummary
    achievements: Achievement[];
};

export async function fetchStats(): Promise<Stats> {
    const res = await request(`/api/stats?today=${todayKey()}`);
    if (!res.ok) throw new Error(`GET /api/stats failed: ${res.status}`);
    return res.json();
}

export async function changePasswordRequest(currentPassword: string, newPassword: string) {
    const res = await request('/api/account/password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error ?? 'Could not change the password');
}

export async function deleteAccountRequest(password: string) {
    const res = await request('/api/account', {
        method: 'DELETE',
        body: JSON.stringify({ password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error ?? 'Could not delete the account');
}

export type Body = {
    heightCm: number | null;
    weightKg: number | null;
};


export type Profile = {
    dailyGoal: number;
    heightCm: number | null;
    weightKg: number | null;
    profileChangedAt: number; // when it was last changed, ms
    startDate: string | null; // earliest day the server accepts steps for
};

function toProfile(user: Record<string, unknown>): Profile {
    const created = typeof user.createdAt === 'string' ? new Date(user.createdAt) : null;
    return {
        dailyGoal: user.dailyGoal as number,
        heightCm: (user.heightCm as number | null) ?? null,
        weightKg: (user.weightKg as number | null) ?? null,
        profileChangedAt: (user.profileChangedAt as number | undefined) ?? 0,
        // Same rule as the server: one day of grace before the account was created
        startDate:
            created && !Number.isNaN(created.getTime())
                ? new Date(created.getTime() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
                : null,
    };
}

export async function fetchProfile(): Promise<Profile> {
    const res = await request('/api/me');
    if (!res.ok) throw new Error(`GET /api/me failed: ${res.status}`);
    const data = await res.json();
    return toProfile(data.user);
}

// changedAt says when the change was made on this phone. If the server already has a newer
// change, it ignores this one and returns its own values, which we then adopt.
export async function pushProfile(
    values: { dailyGoal?: number; heightCm?: number; weightKg?: number },
    changedAt: number,
): Promise<Profile> {
    const res = await request('/api/me', {
        method: 'PATCH',
        body: JSON.stringify({ ...values, changedAt }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error ?? 'Could not save');
    return toProfile(data.user);
}
