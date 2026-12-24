import { useState } from "react";
import { StyleSheet, Switch, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Spacing } from "@/constants/theme";
import { useReminder } from "@/hooks/use-reminder";
import { useTheme } from "@/hooks/use-theme";

export function ReminderCard({ goalReached }: { goalReached: boolean }) {
    const { enabled, toggle } = useReminder(goalReached);
    const theme = useTheme();
    const [message, setMessage] = useState<string | null>(null);
    
    const onChange = async (on: boolean) => {
        try {
            const ok = await toggle(on);
            setMessage(ok ? null : "Notifications are blocked. Enable them for StepSense in your phone settings.");
        } catch {
            setMessage("Could not change the reminder. Try again.");
        }
    };
    
    return (
        <ThemedView style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
            <View style={styles.row}>
                <ThemedText type="small">Daily reminder at 8 PM</ThemedText>
                <Switch value={enabled} onValueChange={onChange} />
            </View>
            {message && <ThemedText type="small">{message}</ThemedText>}
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    card: {
        alignSelf: "stretch",
        borderRadius: 12,
        padding: Spacing.three,
        gap: Spacing.two,
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
});
