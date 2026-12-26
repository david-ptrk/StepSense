import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';

import type { BarDay } from '@/components/week-bars';
import { fetchHistory } from '@/lib/api';

function keyOf(d: Date) {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function emptyWeek(): BarDay[] {
    const now = new Date();
    return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - i));
        return {
            key: keyOf(d),
            label: d.toLocaleDateString('en-US', { weekday: 'narrow' }),
            steps: 0,
        };
    });
}

export function useWeek() {
    const [days, setDays] = useState<BarDay[]>(emptyWeek);
    
    const load = useCallback(async () => {
        try {
            const rows = await fetchHistory();
            const byDate = new Map(rows.map((r) => [r.date, r.steps]));
            setDays(emptyWeek().map((d) => ({ ...d, steps: byDate.get(d.key) ?? 0 })));
        } catch {
            // offline: keep what we have
        }
    }, []);
    
    // Reload whenever the screen comes into view
    useFocusEffect(
        useCallback(() => {
            load();
        }, [load]),
    );
    
    return { days, reload: load };
}
