import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useSession } from '@/lib/session';
import { useTheme } from '@/hooks/use-theme';

export function LoginScreen() {
    const { signIn } = useSession();
    const theme = useTheme();
    const [mode, setMode] = useState<'login' | 'signup'>('login');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    
    const submit = async () => {
        setBusy(true);
        setError(null);
        try {
            await signIn(mode, email, password);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Something went wrong');
        } finally {
            setBusy(false);
        }
    };
    
    return (
        <ThemedView style={styles.container}>
            <SafeAreaView style={styles.safeArea}>
                <ThemedText type="title">StepSense</ThemedText>
                <ThemedText type="small">
                    {mode === 'login' ? 'Log in to your account' : 'Create an account'}
                </ThemedText>
                
                <TextInput
                    style={[
                        styles.input,
                        {
                            color: theme.text,
                            backgroundColor: theme.backgroundElement,
                            borderColor: theme.backgroundSelected,
                        },
                    ]}
                    placeholder='Email'
                    placeholderTextColor={theme.textSecondary}
                    autoCapitalize='none'
                    autoCorrect={false}
                    keyboardType='email-address'
                    value={email}
                    onChangeText={setEmail}
                />
                <TextInput
                    style={[
                        styles.input,
                        {
                            color: theme.text,
                            backgroundColor: theme.backgroundElement,
                            borderColor: theme.backgroundSelected,
                        },
                    ]}
                    placeholder='Password (8+ characters)'
                    placeholderTextColor={theme.textSecondary}
                    secureTextEntry
                    autoCapitalize='none'
                    value={password}
                    onChangeText={setPassword}
                />
                
                {error && <ThemedText type="small" themeColor='danger'>{error}</ThemedText>}
                
                <Pressable style={[styles.button, { backgroundColor: theme.primary }]} onPress={submit} disabled={busy}>
                    {busy ? (
                        <ActivityIndicator color={theme.onPrimary} />
                    ) : (
                        <ThemedText style={{ color: theme.onPrimary }}>
                            {mode === 'login' ? 'Log in' : 'Sign up'}
                        </ThemedText>
                    )}
                </Pressable>
                
                <Pressable onPress={() => setMode(mode === 'login' ? 'signup' : 'login')}>
                    <ThemedText type="small" themeColor='primary'>
                        {mode === 'login' ? 'No account? Sign up' : 'Have an account? Log in'}
                    </ThemedText>
                </Pressable>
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
        justifyContent: 'center',
        paddingHorizontal: Spacing.four,
        gap: Spacing.three,
    },
    input: {
        borderWidth: 1,
        borderRadius: 12,
        padding: 14,
        fontSize: 16,
    },
    button: {
        borderRadius: 12,
        padding: 14,
        alignItems: 'center',
    },
});
