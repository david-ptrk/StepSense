import * as SecureStore from 'expo-secure-store';
import {
    createContext,
    ReactNode,
    useCallback,
    useContext,
    useEffect,
    useState,
} from 'react';

import { authenticate, setAuthToken, setUnauthorizedHandler, logoutRequest } from '@/lib/api';
import { clearCache } from '@/lib/cache';

const KEY = 'stepsense_token';

type Session = {
    token: string | null;
    loading: boolean;
    signIn: (mode: 'login' | 'signup', email: string, password: string) => Promise<void>;
    signOut: () => Promise<void>;
};

const SessionContext = createContext<Session | null>(null);

export function SessionProvider({ children}: { children: ReactNode }) {
    const [token, setToken] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    
    const applyToken = useCallback(async (value: string | null) => {
        await clearCache();
        setAuthToken(value);
        setToken(value);
        if (value) await SecureStore.setItemAsync(KEY, value);
        else await SecureStore.deleteItemAsync(KEY);
    }, []);
    
    // On app start, load the saved token (if any)
    useEffect(() => {
        SecureStore.getItemAsync(KEY)
            .then((saved) => {
                setAuthToken(saved);
                setToken(saved);
            })
        .finally(() => setLoading(false));
    }, []);
    
    // If the server rejects our token, log out
    useEffect(() => {
        setUnauthorizedHandler(() => {
            applyToken(null);
        });
        return () => setUnauthorizedHandler(null);
    }, [applyToken]);
    
    const signIn = useCallback(
        async (mode: 'login' | 'signup', email: string, password: string) => {
            const newToken = await authenticate(mode, email.trim(), password);
            await applyToken(newToken);
        },
        [applyToken],
    );
    
    const signOut = useCallback(async () => {
        await logoutRequest();
        await applyToken(null);
    }, [applyToken]);
    
    return (
        <SessionContext.Provider value={{ token, loading, signIn, signOut }}>
            {children}
        </SessionContext.Provider>
    );
}

export function useSession() {
    const ctx = useContext(SessionContext);
    if (!ctx) throw new Error('useSession must be used inside SessionProvider');
    return ctx;
}
