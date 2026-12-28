import { createContext, ReactNode, useContext } from 'react';

import { useProfile } from '@/hooks/use-profile';
import { useReminder } from '@/hooks/use-reminder';
import { useStepCounter } from '@/hooks/use-step-counter';
import { Body } from '@/lib/api';

type AppState = ReturnType<typeof useStepCounter> & {
    goal: number | null;
    updateGoal: (value: number) => Promise<void>;
    body: Body;
    updateBody: (heightCm: number, weightKg: number) => Promise<void>;
    pendingProfile: boolean;
    reminder: ReturnType<typeof useReminder>;
};

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
    const counter = useStepCounter();
    const profile = useProfile();
    const reminder = useReminder(profile.goal !== null && counter.steps >= profile.goal);
    
    return (
        <AppContext.Provider
            value={{
                ...counter,
                goal: profile.goal,
                updateGoal: (value) => profile.edit({ dailyGoal: value }),
                body: { heightCm: profile.heightCm, weightKg: profile.weightKg },
                updateBody: (heightCm, weightKg) => profile.edit({ heightCm, weightKg }),
                pendingProfile: profile.pending,
                reminder,
            }}
        >
            {children}
        </AppContext.Provider>
    );
}

export function useApp() {
    const ctx = useContext(AppContext);
    if (!ctx) throw new Error('useApp must be used inside AppProvider');
    return ctx;
}
