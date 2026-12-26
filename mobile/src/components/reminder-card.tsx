import { useState } from "react";
import { StyleSheet, Switch, View } from "react-native";

import { Card } from "@/components/card";
import { ThemedText } from "@/components/themed-text";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useApp } from "@/lib/app-context";

export function ReminderCard() {
    const { reminder } = useApp();
    const theme = useTheme();
    const [message, setMessage] = useState<string | null>(null);
    
    const onChange = async (on: boolean) => {
        try {
            const ok = await reminder.toggle(on);
            setMessage(ok ? null : "Notifications are blocked. Enable them for StepSense in your phone settings.");
        } catch {
            setMessage("Could not change the reminder. Try again.");
        }
    };
    
    return (
        <Card>
            <View style={styles.row}>
                <View style={styles.text}>
                    <ThemedText type="smallBold">Daily reminder</ThemedText>
                    <ThemedText type="small" themeColor="textSecondary">
                        A notification at 8 PM, skipped when you've already reached your goal
                    </ThemedText>
                </View>
                <Switch
                    value={reminder.enabled}
                    onValueChange={onChange}
                    trackColor={{ false: theme.track, true: theme.primarySoft }}
                    thumbColor={reminder.enabled ? theme.primary : theme.textSecondary}
                />
            </View>
            {message && (
                <ThemedText type="small" themeColor="danger">
                    {message}
                </ThemedText>
            )}
        </Card>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: Spacing.two,
    },
    text: {
        flex: 1,
        gap: Spacing.half,
    },
});
