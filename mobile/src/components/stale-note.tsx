import { ThemedText } from "@/components/themed-text";
import { useApp } from "@/lib/app-context";

export function StaleNote() {
    const { stats } = useApp();
    if (!stats.offline || stats.savedAt === null) return null;
    
    const when = new Date(stats.savedAt).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
    return (
        <ThemedText type="small" themeColor="textSecondary">
            Can't reach the server. Showing your last saved numbers from {when}.
        </ThemedText>
    );
}
