import { useCallback, useEffect, useState } from "react";
import * as Notifications from "expo-notifications";
import * as SecureStore from "expo-secure-store";

const KEY = "stepsense_reminder_id";
const CHANNEL = "reminders";
const PREFIX = "stepsense-reminder-";
const HOUR = 20; // 8 PM, phone's local time
const DAYS_AHEAD = 14;

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
    }),
});

function keyOf(d: Date) {
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// One reminder per day, with a predictable id, so a day can be cancelled or replaced
async function fillSchedule(skipToday: boolean) {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
        name: "Daily reminder",
        importance: Notifications.AndroidImportance.DEFAULT,
    });
    
    const now = new Date();
    for (let i = 0; i < DAYS_AHEAD; i++) {
        const when = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, HOUR, 0, 0);
        const identifier = PREFIX + keyOf(when);
        
        if (when <= now || (i === 0 && skipToday)) {
            await Notifications.cancelScheduledNotificationAsync(identifier);
            continue;
        }
        
        await Notifications.scheduleNotificationAsync({
            identifier,
            content: {
                title: "StepSense",
                body: "Check your steps and keep your streak going.",
            },
            trigger: {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date: when,
                channelId: CHANNEL,
            },
        });
    }
}

async function cancelAll() {
    const all = await Notifications.getAllScheduledNotificationsAsync();
    for (const n of all) {
        if (n.identifier.startsWith(PREFIX)) {
            await Notifications.cancelScheduledNotificationAsync(n.identifier);
        }
    }
}

export function useReminder(goalReached: boolean) {
    const [enabled, setEnabled] = useState(false);
    
    useEffect(() => {
        SecureStore.getItemAsync(KEY)
            .then((id) => setEnabled(id !== null))
            .catch(() => {});
    }, []);
    
    // Runs when the app opens and whenever the goal status changes
    useEffect(() => {
        if (!enabled) return;
        fillSchedule(goalReached).catch(() => {});
    }, [enabled, goalReached]);
    
    // Returns false if the user refused the notification permission
    const toggle = useCallback(async (on: boolean) => {
        if (on) {
            const permission = await Notifications.requestPermissionsAsync();
            if (!permission.granted) return false;
            await SecureStore.setItemAsync(KEY, "on");
        } else {
            await cancelAll();
            await SecureStore.deleteItemAsync(KEY);
        }
        setEnabled(on);
        return true;
    }, []);
    
    return { enabled, toggle };
}
