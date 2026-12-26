import * as Pedometer from 'expo-android-pedometer';
import * as SecureStore from 'expo-secure-store';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/card';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const DISMISSED_KEY = 'stepsense_keepalive_dismissed';
const AUTOSTART_FALLBACK = "Couldn't open that screen on this phone. Look for \"Autostart\" or \"Background app management\" in your phone's Settings or its battery manager app, and allow StepSense there.";

export function KeepAliveCard() {
    const theme = useTheme();
    const [visible, setVisible] = useState(false);
    const [canAutostart, setCanAutostart] = useState(false);
    const [note, setNote] = useState<string | null>(null);
    
    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                if ((await SecureStore.getItemAsync(DISMISSED_KEY)) === 'yes') return;
                const exempt = await Pedometer.isBatteryOptimizationExcluded();
                const autostart = await Pedometer.canOpenAutostartSettings();
                if (cancelled) return;
                setCanAutostart(autostart);
                setVisible(!exempt || autostart);
            } catch {
                // can't check: stay hidden
            }
        })();
        return () => {
            cancelled = true;
        };
    }, []);
    
    if (!visible) return null;
    
    const dismiss = () => {
        SecureStore.setItemAsync(DISMISSED_KEY, 'yes').catch(() => {});
        setVisible(false);
    };
    
    const allowBattery = async () => {
        try {
            await Pedometer.requestBatteryOptimizationExemption();
        } catch {
            // prompt not available on this phone
        }
    };
    
    const openAutostart = async () => {
        try {
            const opened = await Pedometer.openAutostartSettings();
            if (!opened) setNote(AUTOSTART_FALLBACK);
        } catch {
            setNote(AUTOSTART_FALLBACK);
        }
    };
    
    return (
        <Card>
            <ThemedText type="smallBold">Keep counting in the background</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
                Some phones stop background apps to save battery. If your count stops while the app
                is closed, allow StepSense below.
            </ThemedText>
            <View style={styles.row}>
                <Pressable
                    style={[styles.button, { backgroundColor: theme.primary }]}
                    onPress={allowBattery}
                >
                    <ThemedText type="small" style={{ color: theme.onPrimary }}>
                        Allow background use
                    </ThemedText>
                </Pressable>
                {canAutostart && (
                    <Pressable
                        style={[styles.button, { backgroundColor: theme.primarySoft }]}
                        onPress={openAutostart}
                    >
                        <ThemedText type="small">Autostart settings</ThemedText>
                    </Pressable>
                )}
            </View>
            {note && (
                <ThemedText type="small" themeColor="textSecondary">
                    {note}
                </ThemedText>
            )}
            <Pressable onPress={dismiss}>
                <ThemedText type="small" themeColor="primary">
                    Got it, hide this
                </ThemedText>
            </Pressable>
        </Card>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.two,
    },
    button: {
        borderRadius: 10,
        paddingVertical: 8,
        paddingHorizontal: 14,
    },
});
