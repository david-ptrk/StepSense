import * as SecureStore from 'expo-secure-store';
import { useCallback, useEffect, useRef, useState } from "react";
import { Pedometer } from 'expo-sensors';

import { fetchStepsFor, saveSteps, todayKey } from "@/lib/api";

type Status = 'loading' | 'ready' | 'denied' | 'unavailable' | 'paused';
type Sync = 'syncing' | 'synced' | 'offline';

const TRACKING_KEY = 'stepsense_tracking';

export function useStepCounter() {
    const [total, setTotal] = useState(0);
    const [status, setStatus] = useState<Status>('loading');
    const [sync, setSync] = useState<Sync>('syncing');
    const [tracking, setTrackingState] = useState(true);
    
    const day = useRef(todayKey());
    const base = useRef<number | null>(null);
    const carried = useRef(0);
    const session = useRef(0);
    const offset = useRef(0);
    const lastSaved = useRef<number | null>(null);
    const controls = useRef<{ start: () => void; stop: () => void } | null>(null);
    
    useEffect(() => {
        let cancelled = false;
        let wanted = false
        let starting = false;
        let retryTimer: ReturnType<typeof setTimeout> | undefined;
        let subscription: { remove: () => void } | undefined;
        
        const dayTotal = () => (base.current ?? 0) + carried.current + session.current - offset.current;
        
        // Load the server's saved total for the current day (retry until it answers)
        const loadBase = async () => {
            const forDay = day.current;
            try {
                const saved = await fetchStepsFor(forDay);
                if (cancelled || forDay !== day.current) return; // the day changed while loading
                base.current = saved;
                lastSaved.current = saved;
                setTotal(dayTotal());
                setSync('synced');
            } catch {
                if (cancelled) return;
                setSync('offline');
                retryTimer = setTimeout(loadBase, 5000);
            }
        };
        
        // If the date changed, close out the old day and start the new one
        const rollOverIfNeeded = () => {
            const now = todayKey();
            if (now === day.current) return;
            
            // 1. Save the finished day's final total under its own date
            const finishedDay = day.current;
            const finishedTotal = dayTotal();
            if (base.current !== null && finishedTotal !== lastSaved.current) {
                saveSteps(finishedDay, finishedTotal).catch(() => {});
            }
            
            // 2. Start the new day at zero
            offset.current = session.current;
            carried.current = 0;
            base.current = null;
            lastSaved.current = null;
            day.current = now;
            setTotal(0);
            clearTimeout(retryTimer);
            loadBase();
        };
        
        // Every 10 seconds: check the date, then save the total if it changed
        const interval = setInterval(async () => {
            rollOverIfNeeded();
            if (base.current == null) return; // never save before we know the server's value
            
            const value = dayTotal();
            if (value === lastSaved.current) return;
            
            const forDay = day.current;
            try {
                await saveSteps(forDay, value);
                if (forDay === day.current) lastSaved.current = value;
                setSync('synced');
            } catch {
                setSync('offline');
            }
        }, 10000);
        
        const startSensor = async () => {
            if (subscription || starting) return;
            starting = true;
            try {
                const available = await Pedometer.isAvailableAsync();
                if (cancelled || !wanted) return;
                if (!available) return setStatus('unavailable');
                
                const { granted } = await Pedometer.requestPermissionsAsync();
                if (cancelled || !wanted) return;
                if (!granted) return setStatus('denied');
                
                // A new subscription counts from zero again
                session.current = 0;
                offset.current = 0;
                subscription = Pedometer.watchStepCount((result) => {
                    rollOverIfNeeded();
                    session.current = result.steps;
                    setTotal(dayTotal());
                });
                setStatus('ready');
            } finally {
                starting = false;
            }
        };
        
        const stopSensor = () => {
            if (subscription) {
                subscription.remove();
                subscription = undefined;
                // Keep what this subscription counted, then reset it
                carried.current += session.current - offset.current;
                session.current = 0;
                offset.current = 0;
            }
            setStatus('paused');
        };
        
        controls.current = {
            start: () => {
                wanted = true;
                startSensor();
            },
            stop: () => {
                wanted = false;
                stopSensor();
            },
        };
        
        // Remember the user's last choice (default: on)
        SecureStore.getItemAsync(TRACKING_KEY)
            .then((saved) => {
                if (cancelled) return;
                const on = saved !== 'off';
                setTrackingState(on);
                if (on) controls.current?.start();
                else setStatus('paused');
            })
            .catch(() => controls.current?.start());
        
        loadBase();
        
        return () => {
            cancelled = true;
            controls.current = null;
            clearTimeout(retryTimer);
            clearInterval(interval);
            subscription?.remove();
        };
    }, []);
    
    const setTracking = useCallback((on: boolean) => {
        setTrackingState(on);
        SecureStore.setItemAsync(TRACKING_KEY, on ? 'on' : 'off').catch(() => {});
        if (on) controls.current?.start();
        else controls.current?.stop();
    }, []);
    
    return { steps: total, status, sync, tracking, setTracking };
}