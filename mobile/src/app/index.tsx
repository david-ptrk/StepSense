import { Pressable, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { GoalCard } from "@/components/goal-card";
import { KeepAliveCard } from "@/components/keep-alive-card";
import { ReminderCard } from "@/components/reminder-card";
import { AccountCard } from "@/components/account-card";

import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";
import { useStepCounter } from "@/hooks/use-step-counter";
import { useGoal } from "@/hooks/use-goal";
import { useStreak } from "@/hooks/use-streak";

const STATUS_MESSAGES = {
  loading: 'Starting step sensor…',
  ready: "Today's steps",
  denied: 'Permission denied. Enable Physical activity for StepSense in your phone settings.',
  unavailable: 'This phone has no step sensor.',
  paused: 'Counting is paused. Steps are not being recorded.',
} as const;

export default function HomeScreen() {
  const { steps, status, sync, tracking, setTracking } = useStepCounter();
  const { goal, update } = useGoal();
  const streak = useStreak();
  
  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.hero}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <ThemedText type="code" style={styles.label}>
            StepSense
          </ThemedText>
          <ThemedText type="title" style={styles.count}>
            {steps}
          </ThemedText>
          <ThemedText type="small" style={styles.message}>
            {STATUS_MESSAGES[status]}
          </ThemedText>
          <ThemedText type="small">
            Sync: {sync}
          </ThemedText>
          <Pressable
            style={[styles.toggle, tracking ? styles.stop : styles.start]}
            onPress={() => setTracking(!tracking)}
          >
            <ThemedText style={styles.toggleText}>
              {tracking ? 'Stop counting' : 'Start counting'}
            </ThemedText>
          </Pressable>
          
          <GoalCard steps={steps} goal={goal} onSave={update} />
          {streak && (
            <ThemedText type="small">
              🔥 {streak.current}-day streak (best {streak.best})
            </ThemedText>
          )}
          <KeepAliveCard />
          <ReminderCard goalReached={goal !== null && steps >= goal} />
          
          <AccountCard />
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
    paddingHorizontal: Spacing.four,
    alignItems: 'center',
    paddingBottom: BottomTabInset + Spacing.three,
    maxWidth: MaxContentWidth,
  },
  scroll: {
    alignSelf: 'stretch',
  },
  hero: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.four,
  },
  label: {
    textTransform: 'uppercase',
  },
  count: {
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
  },
  toggle: {
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  stop: { backgroundColor: '#ef4444' },
  start: { backgroundColor: '#22c55e' },
  toggleText: { color: '#fff' },
});
