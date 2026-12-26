import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

export type BarDay = { key: string; label: string; steps: number };

type Props = {
    days: BarDay[];
    goal: number | null;
    height?: number;
};

export function WeekBars({ days, goal, height = 120 }: Props) {
    const theme = useTheme();
    const max = Math.max(goal ?? 0, ...days.map((d) => d.steps), 1);
    
    return (
        <View style={{ gap: Spacing.two }}>
            <View style={[styles.plot, { height }]}>
                {goal !== null && (
                    <View
                        style={[
                            styles.goalLine,
                            { bottom: `${(goal / max) * 100}%`, borderColor: theme.success },
                        ]}
                    />
                )}
                {days.map((d) => {
                    const hit = goal !== null && d.steps >= goal;
                    return (
                        <View key={d.key} style={styles.column}>
                            <View
                                style={{
                                    height: `${(d.steps / max) * 100}%`,
                                    minHeight: d.steps > 0 ? 4 : 0,
                                    borderRadius: 6,
                                    backgroundColor: hit ? theme.success : theme.primary,
                                }}
                            />
                        </View>
                    );
                })}
            </View>
            <View style={styles.labels}>
                {days.map((d) => (
                    <ThemedText key={d.key} type="small" themeColor="textSecondary" style={styles.label}>
                        {d.label}
                    </ThemedText>
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    plot: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: Spacing.two,
    },
    column: {
        flex: 1,
        height: '100%',
        justifyContent: 'flex-end',
    },
    goalLine: {
        position: 'absolute',
        left: 0,
        right: 0,
        borderTopWidth: 1,
        borderStyle: 'dashed',
    },
    labels: {
        flexDirection: 'row',
        gap: Spacing.two,
    },
    label: {
        flex: 1,
        textAlign: 'center',
    },
});
