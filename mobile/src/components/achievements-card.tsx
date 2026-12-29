import { StyleSheet, View } from "react-native";

import { Card } from "@/components/card";
import { StaleNote } from "@/components/stale-note";
import { ThemedText } from "@/components/themed-text";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useApp } from "@/lib/app-context";

export function AchievementsCard() {
    const theme = useTheme();
    const badges = useApp().stats.achievements;
    
    if (badges.length === 0) return null;
    const earned = badges.filter((b) => b.earned).length;
    
    return (
        <Card>
            <ThemedText type="smallBold">
                Achievements ({earned} / {badges.length})
            </ThemedText>
            {badges.map((b) => (
                <View key={b.key} style={[styles.row, { opacity: b.earned ? 1 : 0.45 }]}>
                    <View
                        style={[styles.dot, { backgroundColor: b.earned ? theme.success : theme.track }]}
                    />
                    <View style={styles.text}>
                        <ThemedText type="small">{b.name}</ThemedText>
                        <ThemedText type="small" themeColor="textSecondary">
                            {b.earned ? `Earned ${b.date}` : b.description}
                        </ThemedText>
                    </View>
                </View>
            ))}
            <StaleNote />
        </Card>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: "row",
        alignItems: "center",
        gap: Spacing.two,
    },
    dot: {
        width: 12,
        height: 12,
        borderRadius: 6,
    },
    text: {
        flex: 1,
    },
});
