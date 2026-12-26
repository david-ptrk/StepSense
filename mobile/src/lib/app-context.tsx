import { createContext, ReactNode, useContext } from 'react';

import { useGoal } from '@/hooks/use-goal';
import { useReminder } from '@/hooks/use-reminder';
import { useStepCounter } from '@/hooks/use-step-counter';

type AppState = ReturnType<typeof useStepCounter> & {
    goal: number | null;
    updateGoal: (value: number) => Promise<void>;
    reminder: ReturnType<typeof useReminder>;
};

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
    const counter = useStepCounter();
    const { goal, update } = useGoal();
    const reminder = useReminder(goal !== null && counter.steps >= goal);
    
    return (
        <AppContext.Provider value={{ ...counter, goal, updateGoal: update, reminder }}>
            {children}
        </AppContext.Provider>
    );
}

export function useApp() {
    const ctx = useContext(AppContext);
    if (!ctx) throw new Error('useApp must be used inside AppProvider');
    return ctx;
}
