import * as Pedometer from 'expo-android-pedometer';
import * as SecureStore from 'expo-secure-store';
import { useCallback, useEffect, useState } from "react";

import { fetchHistory, saveSteps } from "@/lib/api";

type Status = 'loading' | 'ready' | 'denied' | 'unavailable' | 'paused';
type Sync = 'syncing' | 'synced' | 'offline';

const TRACKING_KEY = 'stepsense_tracking';
const NOTIFICATION = {
    title: 'StepSense',
    contentTemplate: 'Counting steps. %d today',
};

const LAST_SYNC_KEY = 'stepsense_last_sync';

// How many days to check: everything since the last successful sync, at least 7, at most 30
function catchUpDays(lastOk: string | null) {
    if (!lastOk) return 7;
    const [y, m, d] = lastOk.split('-').map(Number);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diff = Math.round((today.getTime() - new Date(y, m - 1, d).getTime()) / 86400000);
    return Math.max(7, Math.min(30, diff + 1));
}

function dateKey(d: Date) {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Turn on background counting (asks for permissions first)
async function startTracking(): Promise<Status> {
    try {
        if (!(await Pedometer.isSensorAvailable())) return 'unavailable';
        const activity = await Pedometer.requestActivityPermissions();
        if (!activity.granted) return 'denied';
        await Pedometer.requestNotificationPermissions();
        await Pedometer.setupBackgroundUpdates(NOTIFICATION);
        return 'ready';
    } catch {
        return 'denied';
    }
}

// Save the phone's count for the last `days` days, only when it is higher than the server's
async function syncDays(days: number) {
    const rows = await fetchHistory();
    const saved = new Map(rows.map((row) => [row.date, row.steps]));
    for (let i = 0; i < days; i++) {
        const day = new Date();
        day.setDate(day.getDate() - i);
        const steps = await Pedometer.getStepsCountAsync(day.toISOString());
        const key = dateKey(day);
        if (steps > (saved.get(key) ?? 0)) await saveSteps(key, steps);
    }
}

export function useStepCounter() {
    const [total, setTotal] = useState(0);
    const [status, setStatus] = useState<Status>('loading');
    const [sync, setSync] = useState<Sync>('syncing');
    const [tracking, setTrackingState] = useState(true);
    
    useEffect(() => {
        let cancelled = false;
        let subscription: { remove: () => void } | undefined;
        
        // After a failed sync the next one checks every missed day, not just today
        let needsCatchUp = true;
        let lastOk: string | null = null;
        let running = false;
        
        const runSync = async () => {
            if (running) return;
            running = true;
            const days = needsCatchUp ? catchUpDays(lastOk) : 1;
            try {
                await syncDays(days);
                needsCatchUp = false;
                lastOk = dateKey(new Date());
                SecureStore.setItemAsync(LAST_SYNC_KEY, lastOk).catch(() => {});
                if (!cancelled) setSync('synced');
            } catch {
                needsCatchUp = true;
                if (!cancelled) setSync('offline');
            } finally {
                running = false;
            }
        };
        
        const refreshTotal = async () => {
            try {
                const steps = await Pedometer.getStepsCountAsync();
                if (!cancelled) setTotal(steps);
            } catch {
                // keep the last number
            }
        };
        
        (async () => {
            try {
                if (!(await Pedometer.isSensorAvailable())) {
                    if (!cancelled) setStatus('unavailable');
                    return;
                }
                
                // The user's last choice (default: on)
                const saved = await SecureStore.getItemAsync(TRACKING_KEY).catch(() => null);
                const wantOn = saved !== 'off';
                const current = await Pedometer.getTrackingStatus();
                if (cancelled) return;
                
                if (wantOn && !current.isEnabled) {
                    const result = await startTracking();
                    if (cancelled) return;
                    setStatus(result);
                } else {
                    setStatus(wantOn ? 'ready' : 'paused');
                }
                setTrackingState(wantOn);
                
                await refreshTotal();
                if (cancelled) return;
                subscription = Pedometer.subscribeToChanges((event) => setTotal(event.steps));
                
                lastOk = await SecureStore.getItemAsync(LAST_SYNC_KEY).catch(() => null);
                runSync(); // catches up every day since the last successful sync
            } catch {
                if (!cancelled) setStatus('unavailable');
            }
        })();
        
        const interval = setInterval(() => {
            refreshTotal(); // also switches to the new day at midnight
            runSync();
        }, 15000);
        
        return () => {
            cancelled = true;
            clearInterval(interval);
            subscription?.remove();
        };
    }, []);
    
    const setTracking = useCallback(async (on: boolean) => {
        SecureStore.setItemAsync(TRACKING_KEY, on ? 'on' : 'off').catch(() => {});
        if (on) {
            const result = await startTracking();
            setStatus(result);
            setTrackingState(result === 'ready');
        } else {
            setTrackingState(false);
            try {
                await Pedometer.stopBackgroundUpdates();
            } catch {
                // already stopped
            }
            setStatus('paused');
        }
    }, []);
    
    return { steps: total, status, sync, tracking, setTracking };
}