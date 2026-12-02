import { useEffect, useRef, useState } from "react";
import { Pedometer } from 'expo-sensors';

import { fetchTodaySteps, saveSteps } from "@/lib/api";

type Status = 'loading' | 'ready' | 'denied' | 'unavailable';
type Sync = 'syncing' | 'synced' | 'offline';

export function useStepCounter() {
    const [session, setSession] = useState(0); // steps since the app opened
    const [base, setBase] = useState<number | null>(null); // today's saved total
    const [status, setStatus] = useState<Status>('loading');
    const [sync, setSync] = useState<Sync>('syncing');
    
    const total = (base ?? 0) + session;
    const latest = useRef(total);
    const lastSaved = useRef<number | null>(null);
    
    useEffect(() => {
        latest.current = total;
    }, [total]);
    
    // 1. Load today's saved total (retry until the server answers)
    useEffect(() => {
        let cancelled = false;
        let timer: ReturnType<typeof setTimeout>;
        const load = async () => {
            try {
                const value = await fetchTodaySteps();
                if (!cancelled) setBase(value);
            } catch {
                if (!cancelled) {
                    setSync('offline');
                    timer = setTimeout(load, 5000);
                }
            }
        };
        load();
        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, []);
    
    // 2. Listen to the step sensor
    useEffect(() => {
        let subscription: { remove: () => void } | undefined;
        let cancelled = false;
        
        (async () => {
            const available = await Pedometer.isAvailableAsync();
            if (cancelled) return;
            if (!available) return setStatus('unavailable');
            
            const { granted } = await Pedometer.requestPermissionsAsync();
            if (cancelled) return;
            if (!granted) {
                setStatus('denied');
                return;
            }
            
            setStatus('ready');
            subscription = Pedometer.watchStepCount((result) => setSession(result.steps));
        })();
        
        return () => {
            cancelled = true;
            subscription?.remove();
        };
    }, []);
    
    // 3. Every 10 seconds, save the total if it changed
    useEffect(() => {
        if (base === null) return; // never save before we know the server's value
        lastSaved.current = base;
        setSync('synced');
        const id = setInterval(async () => {
            const value = latest.current;
            if (value === lastSaved.current) return;
            try {
                await saveSteps(value);
                lastSaved.current = value;
                setSync('synced');
            } catch {
                setSync('offline');
            }
        }, 10000);
        return () => clearInterval(id);
    }, [base]);
    
    return { steps: total, status, sync };
}