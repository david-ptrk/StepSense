import * as SecureStore from 'expo-secure-store';

const PREFIX = 'cache_';
const NAMES = ['profile', 'stats', 'badges'] as const;
type Name = (typeof NAMES)[number];

export async function readCache<T>(name: Name): Promise<T | null> {
    try {
        const raw = await SecureStore.getItemAsync(PREFIX + name);
        return raw ? (JSON.parse(raw) as T) : null;
    } catch {
        return null;
    }
}

export async function writeCache(name: Name, value: unknown) {
    try {
        await SecureStore.setItemAsync(PREFIX + name, JSON.stringify(value));
    } catch {
        // the cache is a convenience, never a reason to fail
    }
}

// Called on login and logout, so one account never sees another's saved data
export async function clearCache() {
    await Promise.all(NAMES.map((n) => SecureStore.deleteItemAsync(PREFIX + n).catch(() => {})));
}
