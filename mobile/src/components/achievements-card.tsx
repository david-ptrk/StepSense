import { useCallback, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useFocusEffect } from "expo-router";

import { Card } from "@/components/card";
import { ThemedText } from "@/components/themed-text";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { Achievement, fetchStats } from "@/lib/api";

export function AchievementsCard() {
    const theme = useTheme();
    const [badges, setBadges] = useState<Achievement[]>([]);
    
    useFocusEffect(
        useCallback(() => {
            fetchStats()
                .then((s) => setBadges(s.achievements))
                .catch(() => {}); // offline: the card stays hidden
        }, []),
    );
    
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
