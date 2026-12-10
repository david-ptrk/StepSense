import * as Pedometer from 'expo-android-pedometer';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';

export function BackgroundSpike() {
    const [today, setToday] = useState<number | null>(null);
    const [info, setInfo] = useState('');
    
    const refresh = useCallback(async () => {
        try {
            const [steps, status] = await Promise.all([
                Pedometer.getStepsCountAsync(),
                Pedometer.getTrackingStatus(),
            ]);
            setToday(steps);
            setInfo(
                `enabled=${status.isEnabled} running=${status.isRunning} batteryExempt=${status.isBatteryOptimizationExempt}`,
            );
        } catch (e) {
            setInfo(`refresh failed: ${String(e)}`);
        }
    }, []);
    
    useEffect(() => {
        refresh();
        const sub = Pedometer.subscribeToChanges((event) => setToday(event.steps));
        return () => sub.remove();
    }, [refresh]);
    
    const start = async () => {
        try {
            if (!(await Pedometer.isSensorAvailable())) return setInfo('no step sensor');
            const activity = await Pedometer.requestActivityPermissions();
            if (!activity.granted) return setInfo('activity permission denied');
            await Pedometer.requestNotificationPermissions();
            await Pedometer.setupBackgroundUpdates({
                title: 'StepSense',
                contentTemplate: 'Counting steps. %d today',
            });
            await refresh();
        } catch (e) {
            setInfo(`start failed: ${String(e)}`);
        }
    };
    
    const stop = async () => {
        try {
            await Pedometer.stopBackgroundUpdates();
            await refresh();
        } catch (e) {
            setInfo(`stop failed: ${String(e)}`);
        }
    };
    
    const battery = async () => {
        try {
            setInfo(`battery prompt: ${await Pedometer.requestBatteryOptimizationExemption()}`);
        } catch (e) {
            setInfo(`battery failed: ${String(e)}`);
        }
    };
    
    const autostart = async () => {
        try {
            setInfo(`autostart screen opened: ${await Pedometer.openAutostartSettings()}`);
        } catch (e) {
            setInfo(`autostart failed: ${String(e)}`);
        }
    };
    
    return (
        <View style={styles.box}>
            <ThemedText type="small">Background count today: {today ?? '…'}</ThemedText>
            <ThemedText type="small">{info}</ThemedText>
            <View style={styles.row}>
                <Button label="Start" onPress={start} />
                <Button label="Stop" onPress={stop} />
                <Button label="Refresh" onPress={refresh} />
            </View>
            <View style={styles.row}>
                <Button label="Battery" onPress={battery} />
                <Button label="Autostart" onPress={autostart} />
            </View>
        </View>
    );
}

function Button({ label, onPress }: { label: string; onPress: () => void }) {
    return (
        <Pressable style={styles.button} onPress={onPress}>
            <ThemedText style={styles.buttonText}>{label}</ThemedText>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    box: { alignSelf: 'stretch', gap: 8, padding: 12, borderWidth: 1, borderColor: '#999', borderRadius: 12 },
    row: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
    button: { backgroundColor: '#208AEF', borderRadius: 10, paddingVertical: 8, paddingHorizontal: 14 },
    buttonText: { color: '#fff' },
});
