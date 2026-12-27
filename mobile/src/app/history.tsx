import { useCallback, useMemo, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "expo-router";

import { Card } from "@/components/card";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { WeekBars } from "@/components/week-bars";
import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useWeek } from "@/hooks/use-week";
import { WeekSummary, fetchStats } from "@/lib/api";
import { useApp } from "@/lib/app-context";

function formatDate(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText style={styles.statValue}>{value}</ThemedText>
    </View>
  );
}

export default function HistoryScreen() {
  const { goal, steps } = useApp();
  const theme = useTheme();
  const { days, reload } = useWeek();
  const [summary, setSummary] = useState<WeekSummary | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  
  // Today uses the live count from the sensor
  const bars = useMemo(
    () =>
      days.map((d, i) => (i === days.length - 1 ? { ...d, steps: Math.max(d.steps, steps) } : d)),
    [days, steps],
  );
  
  const loadSummary = useCallback(async () => {
    try {
      const stats = await fetchStats();
      setSummary(stats.week);
    } catch {
      // offline: the summary stays hidden
    }
  }, []);
  
  useFocusEffect(
    useCallback(() => {
      loadSummary();
    }, [loadSummary]),
  );
  
  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([reload(), loadSummary()]);
    setRefreshing(false);
  };
  
  const change = summary?.changePercent;
  
  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          <ThemedText type="subtitle">History</ThemedText>
          
          <Card>
            <ThemedText type="smallBold">Last 7 days</ThemedText>
            <WeekBars days={bars} goal={goal} height={140} />
            {summary && (
              <View style={styles.stats}>
                <Stat label="Total" value={summary.total.toLocaleString()} />
                <Stat label="Average" value={summary.average.toLocaleString()} />
                <Stat label="Goal hit" value={`${summary.daysHit}/7`} />
              </View>
            )}
            {change !== null && change !== undefined && (
              <ThemedText type="small" themeColor="textSecondary">
                {change > 0 ? "+" : ""}
                {change}% vs the 7 days before
              </ThemedText>
            )}
          </Card>
          
          <Card>
            <ThemedText type="smallBold">Daily steps</ThemedText>
            {[...bars].reverse().map((d) => (
              <View key={d.key} style={styles.row}>
                <ThemedText type="small">{formatDate(d.key)}</ThemedText>
                <View style={styles.rowEnd}>
                  <ThemedText type="small">{d.steps.toLocaleString()}</ThemedText>
                  <View
                    style={[
                      styles.dot,
                      {
                        backgroundColor:
                          goal !== null && d.steps >= goal ? theme.success : theme.track,
                      },
                    ]}
                  />
                </View>
              </View>
            ))}
          </Card>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    flexDirection: "row",
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.three,
    maxWidth: MaxContentWidth,
  },
  scroll: {
    alignSelf: "stretch",
  },
  content: {
    gap: Spacing.three,
    paddingVertical: Spacing.three,
  },
  stats: {
    flexDirection: "row",
    gap: Spacing.three,
  },
  stat: {
    flex: 1,
  },
  statValue: {
    fontSize: 18,
    lineHeight: 26,
    fontWeight: 700,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.one,
  },
  rowEnd: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});