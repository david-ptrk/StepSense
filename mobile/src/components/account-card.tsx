import { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { changePasswordRequest, deleteAccountRequest } from "@/lib/api";
import { useSession } from "@/lib/session";

export function AccountCard() {
    const theme = useTheme();
    const { signOut } = useSession();
    const [open, setOpen] = useState(false);
    const [panel, setPanel] = useState<"password" | "delete" | null>(null);
    
    const [current, setCurrent] = useState("");
    const [next, setNext] = useState("");
    const [repeat, setRepeat] = useState("");
    const [deletePassword, setDeletePassword] = useState("");
    
    const [message, setMessage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    
    const inputStyle = [
        styles.input,
        { color: theme.text, backgroundColor: theme.background, borderColor: theme.backgroundSelected },
    ];
    
    const show = (which: "password" | "delete") => {
        setPanel(panel === which ? null : which);
        setError(null);
        setMessage(null);
    };
    
    const changePassword = async () => {
        if (next !== repeat) {
            setError("The new passwords do not match");
            return;
        }
        setBusy(true);
        setError(null);
        setMessage(null);
        try {
            await changePasswordRequest(current, next);
            setCurrent("");
            setNext("");
            setRepeat("");
            setPanel(null);
            setMessage("Password changed. Your other devices were signed out.");
        } catch (e) {
            setError(e instanceof Error ? e.message : "Something went wrong");
        } finally {
            setBusy(false);
        }
    };
    
    const removeAccount = async () => {
        setBusy(true);
        setError(null);
        try {
            await deleteAccountRequest(deletePassword);
            await signOut(); // the account is gone; this clears the phone and shows the login screen
        } catch (e) {
            setError(e instanceof Error ? e.message : "Something went wrong");
            setBusy(false);
        }
    };
    
    return (
        <ThemedView style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
            <Pressable style={styles.header} onPress={() => setOpen(!open)}>
                <ThemedText type="small">Account</ThemedText>
                <ThemedText type="small">{open ? "▲" : "▼"}</ThemedText>
            </Pressable>
            
            {message && <ThemedText type="small">{message}</ThemedText>}
            
            {open && (
                <View style={styles.body}>
                    <Pressable onPress={() => show("password")}>
                        <ThemedText type="small">Change password</ThemedText>
                    </Pressable>
                    
                    {panel === "password" && (
                        <View style={styles.form}>
                            <TextInput
                                style={inputStyle}
                                placeholder="Current password"
                                placeholderTextColor={theme.textSecondary}
                                secureTextEntry
                                autoCapitalize="none"
                                value={current}
                                onChangeText={setCurrent}
                            />
                            <TextInput
                                style={inputStyle}
                                placeholder="New password (8+ characters)"
                                placeholderTextColor={theme.textSecondary}
                                secureTextEntry
                                autoCapitalize="none"
                                value={next}
                                onChangeText={setNext}
                            />
                            <TextInput
                                style={inputStyle}
                                placeholder="Repeat new password"
                                placeholderTextColor={theme.textSecondary}
                                secureTextEntry
                                autoCapitalize="none"
                                value={repeat}
                                onChangeText={setRepeat}
                            />
                            {error && <ThemedText type="small">{error}</ThemedText>}
                            <Pressable
                                style={[styles.button, styles.primary]}
                                onPress={changePassword}
                                disabled={busy}
                            >
                                <ThemedText style={styles.buttonText}>
                                    {busy ? "Saving…" : "Change password"}
                                </ThemedText>
                            </Pressable>
                        </View>
                    )}
                    
                    <Pressable onPress={() => show("delete")}>
                        <ThemedText type="small">Delete account</ThemedText>
                    </Pressable>
                    
                    {panel === "delete" && (
                        <View style={styles.form}>
                            <ThemedText type="small">
                                This permanently deletes your account, steps and badges from the server. Enter
                                your password to confirm.
                            </ThemedText>
                            <TextInput
                                style={inputStyle}
                                placeholder="Password"
                                placeholderTextColor={theme.textSecondary}
                                secureTextEntry
                                autoCapitalize="none"
                                value={deletePassword}
                                onChangeText={setDeletePassword}
                            />
                            {error && <ThemedText type="small">{error}</ThemedText>}
                            <Pressable
                                style={[styles.button, styles.danger]}
                                onPress={removeAccount}
                                disabled={busy}
                            >
                                <ThemedText style={styles.buttonText}>
                                    {busy ? "Deleting…" : "Yes, delete everything"}
                                </ThemedText>
                            </Pressable>
                        </View>
                    )}
                    
                    <Pressable onPress={signOut}>
                        <ThemedText type="small">Log out</ThemedText>
                    </Pressable>
                </View>
            )}
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    card: {
        alignSelf: "stretch",
        borderRadius: 12,
        padding: Spacing.three,
        gap: Spacing.two,
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    body: { gap: Spacing.three },
    form: { gap: Spacing.two },
    input: {
        borderWidth: 1,
        borderRadius: 12,
        padding: 12,
        fontSize: 16,
    },
    button: {
        borderRadius: 12,
        padding: 12,
        alignItems: "center",
    },
    primary: { backgroundColor: "#208AEF" },
    danger: { backgroundColor: "#ef4444" },
    buttonText: { color: "#fff" },
});
