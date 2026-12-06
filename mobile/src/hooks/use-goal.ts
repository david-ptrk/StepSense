import { useCallback, useEffect, useState } from "react";

import { fetchGoal, saveGoal } from "@/lib/api";

export function useGoal() {
    const [goal, setGoal] = useState<number | null>(null);
    
    useEffect(() => {
        fetchGoal()
            .then(setGoal)
            .catch(() => {}); // offline: the goal card just stays hidden
    }, []);
    
    const update = useCallback(async (value: number) => {
        const saved = await saveGoal(value);
        setGoal(saved);
    }, []);
    
    return { goal, update };
}
