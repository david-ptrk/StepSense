import { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { Spacing } from "@/constants/theme";

type Props = {
    steps: number;
    goal: number | null;
    onSave: (goal: number) => Promise<void>;
};

export function GoalCard({ steps, goal, onSave }: Props) {
    const [text, setText] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    
    if (goal === null) return null;
    
    const progress = Math.min(100, Math.round((steps / goal) * 100));
    
    const save = async () => {
        const value = Number(text);
        if (!Number.isInteger(value) || value < 1000 || value > 100000) {
            setError('Enter a whole number from 1000 to 100000');
            return;
        }
        setSaving(true);
        setError(null);
        try {
            await onSave(value);
            setText('');
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Could not save');
        } finally {
            setSaving(false);
        }
    };
    
    return (
        <View style={styles.card}>
            <View style={styles.track}>
                <View style={[styles.fill, { width: `${progress}%` }]} />
            </View>
            <ThemedText type="small" style={styles.centered}>
                {progress}% of {goal.toLocaleString()} step goal
            </ThemedText>
            
            <View style={styles.row}>
                <TextInput
                    style={styles.input}
                    placeholder={`Change goal (now ${goal})`}
                    placeholderTextColor="#888"
                    keyboardType="number-pad"
                    value={text}
                    onChangeText={setText}
                />
                <Pressable style={styles.button} onPress={save} disabled={saving}>
                    <ThemedText style={styles.buttonText}>{saving ? '...' : 'Save'}</ThemedText>
                </Pressable>
            </View>
            {error && (
                <ThemedText type="small" style={styles.centered}>
                    {error}
                </ThemedText>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    card: { alignSelf: 'stretch', gap: Spacing.two },
    track: {
        height: 10,
        borderRadius: 5,
        backgroundColor: '#8884',
        overflow: 'hidden',
    },
    fill: { height: '100%', backgroundColor: '#22c55e' },
    centered: { textAlign: 'center' },
    row: { flexDirection: 'row', gap: Spacing.two },
    input: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#999',
        borderRadius: 12,
        padding: 12,
        fontSize: 16,
        color: '#000',
        backgroundColor: '#fff',
    },
    button: {
        backgroundColor: '#208aef',
        borderRadius: 12,
        paddingHorizontal: 18,
        justifyContent: 'center',
    },
    buttonText: { color: '#fff' },
});