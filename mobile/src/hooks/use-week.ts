import * as Pedometer from 'expo-android-pedometer';
import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';

import type { BarDay } from '@/components/week-bars';
import { fetchHistory } from '@/lib/api';
import { useApp } from '@/lib/app-context';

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

async function localWeek(startDate: string | null) {
    const byDate = new Map<string, number>();
    if (!startDate) return byDate; // account start unknown: show nothing rather than guess
    for (let i = 0; i < 7; i++) {
        const day = new Date();
        day.setDate(day.getDate() - i); // same way the sync reads a day
        const key = keyOf(day);
        if (key < startDate) continue; // before the account existed
        try {
            byDate.set(key, await Pedometer.getStepsCountAsync(day.toISOString()));
        } catch {
            // no record for that day
        }
    }
    return byDate;
}

export function useWeek() {
    const [days, setDays] = useState<BarDay[]>(emptyWeek);
    const { startDate } = useApp();
    
    const load = useCallback(async () => {
        let byDate: Map<string, number>;
        try {
            const rows = await fetchHistory();
            byDate = new Map(rows.map((r) => [r.date, r.steps]));
        } catch {
            byDate = await localWeek(startDate);
        }
        setDays(emptyWeek().map((d) => ({ ...d, steps: byDate.get(d.key) ?? 0 })));
    }, [startDate]);
    
    // Reload whenever the screen comes into view
    useFocusEffect(
        useCallback(() => {
            load();
        }, [load]),
    );
    
    return { days, reload: load };
}
