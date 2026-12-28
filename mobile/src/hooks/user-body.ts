import { useCallback, useEffect, useState } from "react";

import { Body, fetchBody, saveBody } from "@/lib/api";

export function useBody() {
    const [body, setBody] = useState<Body | null>(null);
    
    useEffect(() => {
        fetchBody()
            .then(setBody)
            .catch(() => {}); // offline: the estimates use the defaults
    }, []);
    
    const update = useCallback(async (heightCm: number, weightKg: number) => {
        setBody(await saveBody(heightCm, weightKg));
    }, []);
    
    return { body, update };
}
