import { useMemo } from "react";
import { ScrollView, StyleSheet, Switch, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Card } from "@/components/card";
import { StepRing } from "@/components/step-ring";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { WeekBars } from "@/components/week-bars";
import { StaleNote } from "@/components/stale-note";

import { MaxContentWidth, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useWeek } from "@/hooks/use-week";
import { useApp } from "@/lib/app-context";
import { estimate } from "@/lib/estimates";

const STATUS_MESSAGES = {
  loading: "Starting step sensor…",
  ready: "",
  denied: "Permission denied. Enable Physical activity for StepSense in your phone settings.",
  unavailable: "This phone has no step sensor.",
  paused: "Counting is paused. Steps are not being recorded.",
} as const;

export default function HomeScreen() {
  const { steps, status, sync, tracking, setTracking, goal, body, stats } = useApp();
  const streak = stats.streak;
  const { days } = useWeek();
  const theme = useTheme();
  
  // Today's bar uses the live count from the sensor, not the last saved number
  const week = useMemo(
    () => 
      days.map((d, i) => (i === days.length - 1 ? { ...d, steps: Math.max(d.steps, steps) } : d)),
    [days, steps],
  );
  
  const progress = goal ? steps / goal : 0;
  const est = estimate(steps, body?.heightCm ?? null, body?.weightKg ?? null);
  const remaining = goal ? Math.max(goal - steps, 0) : null;
  const dateText = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  
  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View>
            <ThemedText type="subtitle">Today</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {dateText}
            </ThemedText>
          </View>
          
          <Card style={styles.ringCard}>
            <StepRing progress={progress}>
              <ThemedText style={styles.count}>{steps.toLocaleString()}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {goal ? `of ${goal.toLocaleString()} steps` : "steps"}
              </ThemedText>
            </StepRing>
            {STATUS_MESSAGES[status] !== "" && (
              <ThemedText type="small" themeColor="textSecondary" style={styles.centered}>
                {STATUS_MESSAGES[status]}
              </ThemedText>
            )}
            <ThemedText type="small" themeColor="textSecondary">
              Sync: {sync}
            </ThemedText>
          </Card>
          
          <Card style={styles.switchRow}>
            <View style={styles.switchText}>
              <ThemedText type="smallBold">Step counting</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {tracking ? "On, also when the app is closed" : "Paused, steps are not recorded"}
              </ThemedText>
            </View>
            <Switch
              value={tracking}
              onValueChange={setTracking}
              trackColor={{ false: theme.track, true: theme.primarySoft }}
              thumbColor={tracking ? theme.primary : theme.textSecondary}
            />
          </Card>
          
          <View style={styles.row}>
            <Card style={styles.half}>
              <ThemedText type="small" themeColor="textSecondary">
                Streak
              </ThemedText>
              <ThemedText style={styles.stat}>{streak ? `${streak.current} days` : "–"}</ThemedText>
              {streak && (
                <ThemedText type="small" themeColor="textSecondary">
                  Best {streak.best}
                </ThemedText>
              )}
            </Card>
            <Card style={styles.half}>
              <ThemedText type="small" themeColor="textSecondary">
                To go
              </ThemedText>
              <ThemedText style={styles.stat}>
                {remaining === null ? "–" : remaining === 0 ? "Goal reached" : remaining.toLocaleString()}
              </ThemedText>
              {remaining !== null && remaining > 0 && (
                <ThemedText type="small" themeColor="textSecondary">
                  steps
                </ThemedText>
              )}
            </Card>
          </View>
          <StaleNote />
          
          <View style={styles.row}>
            <Card style={styles.half}>
              <ThemedText type="small" themeColor="textSecondary">
                Distance (est.)
              </ThemedText>
              <ThemedText style={styles.stat}>{est.km.toFixed(2)} km</ThemedText>
            </Card>
            <Card style={styles.half}>
              <ThemedText type="small" themeColor="textSecondary">
                Calories (est.)
              </ThemedText>
              <ThemedText style={styles.stat}>{Math.round(est.kcal)} kcal</ThemedText>
            </Card>
          </View>
          
          <Card>
            <ThemedText type="smallBold">Last 7 days</ThemedText>
            <WeekBars days={week} goal={goal} />
          </Card>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    flexDirection: 'row',
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.two,
    maxWidth: MaxContentWidth,
  },
  scroll: {
    alignSelf: 'stretch',
  },
  content: {
    gap: Spacing.three,
    paddingVertical: Spacing.three,
  },
  ringCard: {
    alignItems: "center",
    paddingVertical: Spacing.four,
  },
  count: {
    fontSize: 44,
    lineHeight: 52,
    fontWeight: 700,
  },
  centered: {
    textAlign: "center",
  },
  row: {
    flexDirection: "row",
    gap: Spacing.three,
  },
  half: {
    flex: 1,
  },
  stat: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: 700,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  switchText: {
    flex: 1,
    gap: Spacing.half,
  },
});
