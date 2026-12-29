import { useCallback, useEffect, useState } from "react";
import { AppState } from "react-native";

import { Achievement, WeekSummary, fetchStats } from "@/lib/api";
import { readCache, writeCache } from "@/lib/cache";

type Core = {
    current: number;
    best: number;
    week: WeekSummary;
    savedAt: number;
};

export function useStats() {
    const [core, setCore] = useState<Core | null>(null);
    const [achievements, setAchievements] = useState<Achievement[]>([]);
    const [offline, setOffline] = useState(false);
    
    const refresh = useCallback(async () => {
        try {
            const s = await fetchStats();
            const next: Core = { current: s.current, best: s.best, week: s.week, savedAt: Date.now() };
            setCore(next);
            setAchievements(s.achievements);
            setOffline(false);
            writeCache("stats", next);
            writeCache("badges", s.achievements);
        } catch {
            setOffline(true);
        }
    }, []);
    
    useEffect(() => {
        let cancelled = false;
        
        // Show the saved copy straight away, then ask the server
        (async () => {
            const [savedCore, savedBadges] = await Promise.all([
                readCache<Core>("stats"),
                readCache<Achievement[]>("badges"),
            ]);
            if (cancelled) return;
            if (savedCore) setCore((current) => current ?? savedCore);
            if (savedBadges) setAchievements((current) => (current.length > 0 ? current : savedBadges));
            refresh();
        })();
        
        const timer = setInterval(refresh, 30000);
        const subscription = AppState.addEventListener("change", (state) => {
            if (state === "active") refresh();
        });
        return () => {
            cancelled = true;
            clearInterval(timer);
            subscription.remove();
        };
    }, [refresh]);
    
    return {
        streak: core ? { current: core.current, best: core.best } : null,
        week: core ? core.week : null,
        achievements,
        savedAt: core ? core.savedAt : null,
        offline,
        refresh,
    };
}
