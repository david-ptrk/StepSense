import { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle} from "react-native-svg";

import { useTheme } from "@/hooks/use-theme";

type Props = {
    progress: number; // 0 to 1, more than 1 counts as full
    size?: number;
    stroke?: number;
    children?: ReactNode;
};

export function StepRing({ progress, size = 240, stroke = 18, children }: Props) {
    const theme = useTheme();
    const radius = (size - stroke) / 2;
    const circumference = 2 * Math.PI * radius;
    const clamped = Math.max(0, Math.min(1, progress));
    const center = size / 2;
    
    return (
        <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
            <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
                <Circle
                    cx={center}
                    cy={center}
                    r={radius}
                    stroke={theme.track}
                    strokeWidth={stroke}
                    fill="none"
                />
                {clamped > 0 && (
                <Circle
                    cx={center}
                    cy={center}
                    r={radius}
                    stroke={clamped >= 1 ? theme.success : theme.primary}
                    strokeWidth={stroke}
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={`${circumference} ${circumference}`}
                    strokeDashoffset={circumference * (1 - clamped)}
                    rotation={-90}
                    origin={`${center}, ${center}`}
                />
            )}
        </Svg>
        {children}
    </View>
    );
}
