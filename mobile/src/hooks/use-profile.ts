import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";

import { Profile, fetchProfile, pushProfile } from "@/lib/api";
import { readCache, writeCache } from "@/lib/cache";

type Local = {
    dailyGoal: number | null;
    heightCm: number | null;
    weightKg: number | null;
    changedAt: number;
    dirty: boolean; // changed on this phone and not yet accepted by the server
    startDate: string | null;
};

const EMPTY: Local = { dailyGoal: null, heightCm: null, weightKg: null, changedAt: 0, dirty: false, startDate: null };

function fromServer(p: Profile): Local {
    return {
        dailyGoal: p.dailyGoal,
        heightCm: p.heightCm,
        weightKg: p.weightKg,
        changedAt: p.profileChangedAt,
        dirty: false,
        startDate: p.startDate,
    };
}

export function useProfile() {
    const [local, setLocal] = useState<Local>(EMPTY);
    const ref = useRef<Local>(EMPTY); // always the latest value, for use inside async code
    const busy = useRef(false);
    
    const commit = useCallback((next: Local) => {
        ref.current = next;
        setLocal(next);
        writeCache("profile", next);
    }, []);
    
    // Send our pending change if there is one, otherwise just fetch the server's values
    const sync = useCallback(async () => {
        if (busy.current) return;
        busy.current = true;
        let again = false;
        try {
            const before = ref.current;
            let result: Profile;
            if (before.dirty) {
                result = await pushProfile(
                    {
                        ...(before.dailyGoal !== null && { dailyGoal: before.dailyGoal }),
                        ...(before.heightCm !== null && { heightCm: before.heightCm }),
                        ...(before.weightKg !== null && { weightKg: before.weightKg }),
                    },
                    before.changedAt,
                );
            } else {
                result = await fetchProfile();
            }
            if (ref.current === before) commit(fromServer(result));
            else again = true; // edited again while we were talking to the server
        } catch {
            // offline: keep what we have and try again later
        } finally {
            busy.current = false;
        }
        if (again) sync();
    }, [commit]);
    
    // Show the saved copy straight away, then talk to the server
    useEffect(() => {
        readCache<Local>("profile")
            .then((cached) => {
                if (cached && ref.current === EMPTY) {
                    const restored = { ...cached, startDate: cached.startDate ?? null };
                    ref.current = restored;
                    setLocal(restored);
                }
            })
            .finally(() => {
                sync();
            });
    }, [sync]);
    
    // Try again every minute and whenever the app comes back to the foreground
    useEffect(() => {
        const timer = setInterval(sync, 60000);
        const subscription = AppState.addEventListener("change", (state) => {
            if (state === "active") sync();
        });
        return () => {
            clearInterval(timer);
            subscription.remove();
        };
    }, [sync]);
    
    const edit = useCallback(
        async (changes: { dailyGoal?: number; heightCm?: number; weightKg?: number }) => {
            commit({ ...ref.current, ...changes, changedAt: Date.now(), dirty: true });
            await sync();
        },
        [commit, sync],
    );
    
    return {
        goal: local.dailyGoal,
        heightCm: local.heightCm,
        weightKg: local.weightKg,
        pending: local.dirty,
        edit,
        startDate: local.startDate ?? null,
    };
}
