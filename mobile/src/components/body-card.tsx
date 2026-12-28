import { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { Card } from "@/components/card";
import { ThemedText } from "@/components/themed-text";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useApp } from "@/lib/app-context";

export function BodyCard() {
    const { body, updateBody } = useApp();
    const theme = useTheme();
    const [heightText, setHeightText] = useState('');
    const [weightText, setWeightText] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    
    const inputStyle = [
        styles.input,
        { color: theme.text, backgroundColor: theme.background, borderColor: theme.backgroundSelected },
    ];
    
    const save = async () => {
        // A field left empty keeps the saved value
        const height = heightText === '' ? body?.heightCm ?? null : Number(heightText);
        const weight = weightText === '' ? body?.weightKg ?? null : Number(weightText);
        
        if (height === null || weight === null) {
            setError('Enter both your height and your weight');
            return;
        }
        if (!Number.isInteger(height) || height < 100 || height > 250) {
            setError('Height must be a whole number from 100 to 250 cm');
            return;
        }
        if (!Number.isInteger(weight) || weight < 30 || weight > 300) {
            setError('Weight must be a whole number from 30 to 300 kg');
            return;
        }
        
        setSaving(true);
        setError(null);
        try {
            await updateBody(height, weight);
            setHeightText('');
            setWeightText('');
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Could not save');
        } finally {
            setSaving(false);
        }
    };
    
    return (
        <Card>
            <ThemedText type="smallBold">Body</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
                Height {body?.heightCm ? `${body.heightCm} cm` : 'not set'} · Weight{' '}
                {body?.weightKg ? `${body.weightKg} kg` : 'not set'}. Used for the distance and calorie
                estimates. Until you set them, 170 cm and 70 kg are assumed.
            </ThemedText>
            <View style={styles.row}>
                <TextInput
                    style={inputStyle}
                    placeholder="Height (cm)"
                    placeholderTextColor={theme.textSecondary}
                    keyboardType="number-pad"
                    value={heightText}
                    onChangeText={setHeightText}
                />
                <TextInput
                    style={inputStyle}
                    placeholder="Weight (kg)"
                    placeholderTextColor={theme.textSecondary}
                    keyboardType="number-pad"
                    value={weightText}
                    onChangeText={setWeightText}
                />
            </View>
            {error && (
                <ThemedText type="small" themeColor="danger">
                    {error}
                </ThemedText>
            )}
            <Pressable
                style={[styles.button, { backgroundColor: theme.primary }]}
                onPress={save}
                disabled={saving}
            >
                <ThemedText style={{ color: theme.onPrimary }}>{saving ? '…' : 'Save'}</ThemedText>
            </Pressable>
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
        padding: 12,
        alignItems: 'center',
    },
});
