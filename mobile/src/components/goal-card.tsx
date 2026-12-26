import { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { Card } from "@/components/card";
import { ThemedText } from "@/components/themed-text";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

type Props = {
    goal: number | null;
    onSave: (goal: number) => Promise<void>;
};

export function GoalCard({ goal, onSave }: Props) {
    const theme = useTheme();
    const [text, setText] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    
    if (goal === null) return null;
    
    const save = async () => {
        const value = Number(text);
        if (!Number.isInteger(value) || value < 1000 || value > 100000) {
            setError('Enter a whole number from 1,000 to 100,000');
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
        <Card>
            <ThemedText type="smallBold">Daily goal</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
                {goal.toLocaleString()} steps a day
            </ThemedText>
            <View style={styles.row}>
                <TextInput
                    style={[
                        styles.input,
                        {
                            color: theme.text,
                            backgroundColor: theme.background,
                            borderColor: theme.backgroundSelected,
                        },
                    ]}
                    placeholder="New goal"
                    placeholderTextColor={theme.textSecondary}
                    keyboardType="number-pad"
                    value={text}
                    onChangeText={setText}
                />
                <Pressable
                    style={[styles.button, { backgroundColor: theme.primary }]}
                    onPress={save}
                    disabled={saving}
                >
                    <ThemedText style={{ color: theme.onPrimary }}>{saving ? '…' : 'Save'}</ThemedText>
                </Pressable>
            </View>
            {error && (
                <ThemedText type="small" themeColor="danger">
                    {error}
                </ThemedText>
            )}
        </Card>
    );
}

const styles = StyleSheet.create({
    row: { 
        flexDirection: 'row', 
        gap: Spacing.two,
    },
    input: {
        flex: 1,
        borderWidth: 1,
        borderRadius: 12,
        padding: 12,
        fontSize: 16,
    },
    button: {
        borderRadius: 12,
        paddingHorizontal: 18,
        justifyContent: 'center',
    },
});
