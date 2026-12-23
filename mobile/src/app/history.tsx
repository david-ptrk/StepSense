import { useCallback, useState } from "react";
import { FlatList, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "expo-router";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { BottomTabInset, Spacing } from "@/constants/theme";
import { DayRecord, WeekSummary, fetchHistory, fetchStats } from "@/lib/api";
import { useTheme } from "@/hooks/use-theme";

function formatDate(key: string) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export default function HistoryScreen() {
  const [days, setDays] = useState<DayRecord[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [week, setWeek] = useState<WeekSummary | null>(null);
  const theme = useTheme();
  
  const load = useCallback(async () => {
    try {
      const rows = await fetchHistory();
      setDays(rows.slice(0, 7));
      setError(null);
    } catch {
      setError('Could not load history');
    }
    
    fetchStats()
      .then((s) => setWeek(s.week))
      .catch(() => {}); // offline: the summary card just stays hidden
  }, []);
  
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  
  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };
  
  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedText type="title">History</ThemedText>
        {error && <ThemedText type="small">{error}</ThemedText>}
        <FlatList
          data={days}
          keyExtractor={(item) => item.date}
          refreshing={refreshing}
          onRefresh={onRefresh}
          ListHeaderComponent={
            week ? (
              <ThemedView style={[styles.summary, { backgroundColor: theme.backgroundElement }]}>
                <ThemedText type="small">Last 7 days</ThemedText>
                <ThemedText type="code">{week.total.toLocaleString()} steps</ThemedText>
                <ThemedText type="small">
                  Average {week.average.toLocaleString()} per day · Goal hit {week.daysHit} of 7 days
                </ThemedText>
                {week.changePercent !== null && (
                  <ThemedText type="small">
                    {week.changePercent > 0 ? '+' : ''}
                    {week.changePercent}% vs previous 7 days
                  </ThemedText>
                )}
              </ThemedView>
            ) : undefined
          }
          renderItem={({ item }) => (
            <ThemedView style={styles.row}>
              <ThemedText>{formatDate(item.date)}</ThemedText>
              <ThemedText type="code">{item.steps}</ThemedText>
            </ThemedView>
          )}
        />
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    paddingBottom: BottomTabInset + Spacing.three,
    gap: Spacing.three,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.two,
  },
  summary: {
    borderRadius: 12,
    padding: Spacing.three,
    gap: Spacing.one,
    marginBottom: Spacing.two,
  },
});