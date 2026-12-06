import { Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { GoalCard } from "@/components/goal-card";
import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";
import { useStepCounter } from "@/hooks/use-step-counter";
import { useGoal } from "@/hooks/use-goal";
import { useSession } from "@/lib/session";

const STATUS_MESSAGES = {
  loading: 'Starting step sensor…',
  ready: "Today's steps",
  denied: 'Permission denied. Enable Physical activity for StepSense in your phone settings.',
  unavailable: 'This phone has no step sensor.',
} as const;

export default function HomeScreen() {
  const { steps, status, sync } = useStepCounter();
  const { goal, update } = useGoal();
  const { signOut } = useSession();
  
  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedView style={styles.hero}>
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
          <GoalCard steps={steps} goal={goal} onSave={update} />
          
          <Pressable onPress={signOut}>
            <ThemedText type="small">Log out</ThemedText>
          </Pressable>
        </ThemedView>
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
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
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
});
