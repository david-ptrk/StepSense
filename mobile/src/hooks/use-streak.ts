import { useEffect, useState } from "react";

import { fetchStats } from "@/lib/api";

export function useStreak() {
    const [streak, setStreak] = useState<{ current: number; best: number } | null>(null);
    
    useEffect(() => {
        let cancelled = false;
        
        const load = () =>
            fetchStats()
                .then((s) => {
                    if (!cancelled) setStreak(s);
                })
                .catch(() => {}); // offline: the streak line just stays hidden
        
        load();
        const id = setInterval(load, 30000);
        return () => {
            cancelled = true;
            clearInterval(id);
        };
    }, []);
    
    return streak;
}
