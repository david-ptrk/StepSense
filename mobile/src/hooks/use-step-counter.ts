import { useEffect, useState } from "react";
import { Pedometer } from 'expo-sensors';

type Status = 'loading' | 'ready' | 'denied' | 'unavailable';

export function useStepCounter() {
    const [steps, setSteps] = useState(0);
    const [status, setStatus] = useState<Status>('loading');
    
    useEffect(() => {
        let subscription: { remove: () => void } | undefined;
        let cancelled = false;
        
        (async () => {
            const available = await Pedometer.isAvailableAsync();
            if (cancelled) return;
            if (!available) {
                setStatus('unavailable');
                return;
            }
            
            const { granted } = await Pedometer.requestPermissionsAsync();
            if (cancelled) return;
            if (!granted) {
                setStatus('denied');
                return;
            }
            
            setStatus('ready');
            subscription = Pedometer.watchStepCount((result) => {
                setSteps(result.steps);
            });
        })();
        
        return () => {
            cancelled = true;
            subscription?.remove();
        };
    }, []);
    
    return { steps, status };
}