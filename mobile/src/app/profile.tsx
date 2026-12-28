import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AccountCard } from '@/components/account-card';
import { AchievementsCard } from '@/components/achievements-card';
import { GoalCard } from '@/components/goal-card';
import { KeepAliveCard } from '@/components/keep-alive-card';
import { ReminderCard } from '@/components/reminder-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BodyCard } from '@/components/body-card';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useApp } from '@/lib/app-context';

export default function ProfileScreen() {
    const { goal, updateGoal, pendingProfile } = useApp();
    
    return (
        <ThemedView style={styles.container}>
            <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
                <ScrollView
                    style={styles.scroll}
                    contentContainerStyle={styles.content}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <ThemedText type="subtitle">Profile</ThemedText>
                    {pendingProfile && (
                        <ThemedText type="small" themeColor="textSecondary">
                            Changes are saved on this phone and will sync when you're back online.
                        </ThemedText>
                    )}
                    
                    <GoalCard goal={goal} onSave={updateGoal} />
                    <BodyCard />
                    <ReminderCard />
                    <AchievementsCard />
                    <KeepAliveCard />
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
});
