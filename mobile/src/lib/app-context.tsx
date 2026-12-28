import { createContext, ReactNode, useContext } from 'react';

import { useGoal } from '@/hooks/use-goal';
import { useReminder } from '@/hooks/use-reminder';
import { useStepCounter } from '@/hooks/use-step-counter';

import { Body } from '@/lib/api';
import { useBody } from '@/hooks/user-body';

type AppState = ReturnType<typeof useStepCounter> & {
    goal: number | null;
    updateGoal: (value: number) => Promise<void>;
    reminder: ReturnType<typeof useReminder>;
    body: Body | null;
    updateBody: (heightCm: number, weightKg: number) => Promise<void>;
};

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
    const counter = useStepCounter();
    const { goal, update } = useGoal();
    const { body, update: updateBody } = useBody();
    const reminder = useReminder(goal !== null && counter.steps >= goal);
    
    return (
        <AppContext.Provider value={{ ...counter, goal, updateGoal: update, reminder, body, updateBody }}>
            {children}
        </AppContext.Provider>
    );
}

export function useApp() {
    const ctx = useContext(AppContext);
    if (!ctx) throw new Error('useApp must be used inside AppProvider');
    return ctx;
}
