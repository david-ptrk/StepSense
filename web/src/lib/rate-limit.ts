type Entry = { count: number; resetAt: number };

const attempts = new Map<string, Entry>();

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

// Returns true if this key may try again, and counts the attempt
export function allowAttempt(key: string): boolean {
    const now = Date.now();
    const entry = attempts.get(key);
    
    if (!entry || entry.resetAt <= now) {
        attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
        return true;
    }
    if (entry.count >= MAX_ATTEMPTS) return false;
    
    entry.count += 1;
    return true;
}

// Call after a successful login so honest typos don't pile up
export function clearAttempts(key: string) {
    attempts.delete(key);
}
