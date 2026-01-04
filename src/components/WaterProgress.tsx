import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import Svg, { Circle, Defs, LinearGradient, Stop, ClipPath, Rect, Path, G } from 'react-native-svg';
import { Accelerometer } from 'expo-sensors';

interface WaterProgressProps {
    current: number;
    goal: number;
}

const { width } = Dimensions.get('window');
const SIZE = width * 0.7; // 70% of screen width
const STROKE_WIDTH = 15;
const RADIUS = (SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export const WaterProgress: React.FC<WaterProgressProps> = ({ current, goal }) => {
    const theme = useTheme();
    const [tilt, setTilt] = useState(0);

    useEffect(() => {
        let subscription: any;
        const subscribe = () => {
            Accelerometer.setUpdateInterval(100);
            subscription = Accelerometer.addListener(data => {
                // Calculate tilt angle from data.x (and maybe data.y)
                // Start simple: rotate based on X axis
                // x ranges from -1 to 1 mostly when portrait
                // Rotation angle = x * 90 degrees roughly
                const angle = data.x * 90;
                setTilt(angle);
            });
        };

        subscribe();
        return () => subscription && subscription.remove();
    }, []);


    // Cap progress at 1 for the circle
    const progress = Math.min(current / goal, 1);
    const percentage = Math.round((current / goal) * 100);
    const strokeDashoffset = CIRCUMFERENCE * (1 - progress);

    // Calculate water height for the fill effect
    // 0% -> SIZE + ? (Bottom)
    // 100% -> 0 (Top)
    // Map progress (0-1) to height (SIZE - 0)
    // Actually, y position.
    // If progress is 0, y is SIZE. If 1, y is 0.
    // But we need to account for the circle shape if we want "true" volume, but linear height is fine for UI.
    const waterHeight = SIZE * progress;
    const waterY = SIZE - waterHeight;


    return (
        <View style={[styles.container, { width: SIZE, height: SIZE }]}>
            <Svg width={SIZE} height={SIZE}>
                <Defs>
                    <LinearGradient id="grad" x1="0" y1="1" x2="1" y2="0">
                        <Stop offset="0" stopColor={theme.colors.primary} stopOpacity="1" />
                        <Stop offset="1" stopColor={theme.colors.tertiary} stopOpacity="1" />
                    </LinearGradient>
                    <ClipPath id="clip">
                        <Circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS - STROKE_WIDTH / 2} />
                    </ClipPath>
                </Defs>

                {/* Inner Liquid Fill with Gyro Tilt */}
                {/* Visual debug: Show a faint background to prove the component is there */}
                <Circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS - STROKE_WIDTH / 2} fill={theme.colors.surfaceVariant} opacity={0.3} />

                <G clipPath="url(#clip)">
                    <G origin={`${SIZE / 2}, ${SIZE / 2}`} rotation={tilt}>
                        {/* Water Rect - Blue Liquid */}
                        <Rect
                            x={-SIZE / 2}
                            y={waterY}
                            width={SIZE * 2}
                            height={SIZE * 2}
                            fill={theme.colors.primaryContainer}
                            opacity={0.8}
                        />
                    </G>
                </G>


                {/* Background Circle Ring */}
                <Circle
                    cx={SIZE / 2}
                    cy={SIZE / 2}
                    r={RADIUS}
                    stroke={theme.colors.surfaceVariant}
                    strokeWidth={STROKE_WIDTH}
                    fill="none"
                />

                {/* Progress Circle Ring (Foreground) */}
                <Circle
                    cx={SIZE / 2}
                    cy={SIZE / 2}
                    r={RADIUS}
                    stroke="url(#grad)"
                    strokeWidth={STROKE_WIDTH}
                    fill="none"
                    strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    rotation="-90"
                    origin={`${SIZE / 2}, ${SIZE / 2}`}
                />
            </Svg>

            <View style={[styles.textContainer, { width: SIZE, height: SIZE }]}>
                <Text variant="displayMedium" style={{ color: theme.colors.primary, fontWeight: 'bold' }}>
                    {percentage}%
                </Text>
                <Text variant="titleMedium" style={{ color: theme.colors.secondary, marginTop: 4 }}>
                    {current} / {goal} ml
                </Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: 40,
    },
    textContainer: {
        position: 'absolute',
        alignItems: 'center',
        justifyContent: 'center',
        // Add shadow to text to make it pop over the liquid
        textShadowColor: 'rgba(255, 255, 255, 0.5)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2
    },
});
