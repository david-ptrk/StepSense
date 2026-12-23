import { useCallback, useEffect, useState } from "react";
import * as Notifications from "expo-notifications";
import * as SecureStore from "expo-secure-store";

const KEY = "stepsense_reminder_id";
const CHANNEL = "reminders";
const HOUR = 20; // 8 PM, phone's local time

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
    }),
});

async function schedule(): Promise<string> {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
        name: "Daily reminder",
        importance: Notifications.AndroidImportance.DEFAULT,
    });
    return Notifications.scheduleNotificationAsync({
        content: {
            title: "StepSense",
            body: "Check your steps and keep your streak going.",
        },
        trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DAILY,
            hour: HOUR,
            minute: 0,
            channelId: CHANNEL,
        },
    });
}

export function useReminder() {
    const [enabled, setEnabled] = useState(false);
    
    useEffect(() => {
        SecureStore.getItemAsync(KEY)
            .then((id) => setEnabled(id !== null))
            .catch(() => {});
    }, []);
    
    // Returns false if the user refused the notification permission
    const toggle = useCallback(async (on: boolean) => {
        if (on) {
            const permission = await Notifications.requestPermissionsAsync();
            if (!permission.granted) return false;
            const id = await schedule();
            await SecureStore.setItemAsync(KEY, id);
        } else {
            const id = await SecureStore.getItemAsync(KEY);
            if (id) await Notifications.cancelScheduledNotificationAsync(id);
            await SecureStore.deleteItemAsync(KEY);
        }
        setEnabled(on);
        return true;
    }, []);
    
    return { enabled, toggle };
}
