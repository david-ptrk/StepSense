import { useCallback, useState } from "react";
import { FlatList, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "expo-router";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { BottomTabInset, Spacing } from "@/constants/theme";
import { DayRecord, fetchHistory } from "@/lib/api";

export default function HistoryScreen() {
  const [days, setDays] = useState<DayRecord[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  useFocusEffect(
    useCallback(() => {
      fetchHistory()
        .then((rows) => {
          setDays(rows.slice(0, 7));
          setError(null);
        })
        .catch(() => setError('Could not load history'));
    }, []),
  );
  
  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedText type="title">History</ThemedText>
        {error && <ThemedText type="small">{error}</ThemedText>}
        <FlatList
          data={days}
          keyExtractor={(item) => item.date}
          renderItem={({ item }) => (
            <ThemedView style={styles.row}>
              <ThemedText>{item.date}</ThemedText>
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
});