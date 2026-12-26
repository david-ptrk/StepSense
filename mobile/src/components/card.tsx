import { StyleSheet, View, type ViewProps } from "react-native";

import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

export function Card({ style, ...rest }: ViewProps) {
    const theme = useTheme();
    return (
        <View
            style={[
                styles.card,
                { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected },
                style,
            ]}
            {...rest}
        />
    );
}

const styles = StyleSheet.create({
    card: {
        alignSelf: 'stretch',
        borderRadius: 20,
        borderWidth: 1,
        padding: Spacing.three,
        gap: Spacing.two,
    },
});
