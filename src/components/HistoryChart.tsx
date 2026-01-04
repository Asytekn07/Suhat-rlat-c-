import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { Text, Surface, useTheme } from 'react-native-paper';
import { Svg, Rect, Text as SvgText, G } from 'react-native-svg';
import { DailyIntake } from '../services/storage';

interface HistoryChartProps {
    data: DailyIntake[];
    dailyGoal: number;
}

const { width } = Dimensions.get('window');
const CHART_HEIGHT = 180;
const CHART_WIDTH = width - 60; // Padding
const BAR_WIDTH = 20;
const SPACING = (CHART_WIDTH - (BAR_WIDTH * 7)) / 6;

export const HistoryChart: React.FC<HistoryChartProps> = ({ data, dailyGoal }) => {
    const theme = useTheme();

    const getMaxAmount = () => {
        const max = Math.max(...data.map(d => d.amount), dailyGoal);
        return max * 1.1; // Add 10% headroom
    };

    const getBarHeight = (amount: number) => {
        return (amount / getMaxAmount()) * (CHART_HEIGHT - 30); // Leave space for labels
    };

    const average = Math.round(data.reduce((acc, curr) => acc + curr.amount, 0) / 7);

    return (
        <Surface style={[styles.container, { backgroundColor: theme.colors.surface }]} elevation={1}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginBottom: 16, alignItems: 'center' }}>
                <Text variant="titleMedium" style={{ color: theme.colors.primary, fontWeight: 'bold' }}>
                    Son 7 Gün
                </Text>
                <Surface style={{ paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, backgroundColor: theme.colors.secondaryContainer }} elevation={0}>
                    <Text variant="labelMedium" style={{ color: theme.colors.secondary }}>
                        Ort: {average} ml
                    </Text>
                </Surface>
            </View>

            <View style={{ alignItems: 'center' }}>
                <Svg width={CHART_WIDTH} height={CHART_HEIGHT}>
                    {data.map((day, index) => {
                        const x = index * (BAR_WIDTH + SPACING);
                        const barHeight = getBarHeight(day.amount);
                        const y = (CHART_HEIGHT - 30) - barHeight;

                        // Color logic: Primary for goal met, lighter/grey for others
                        const isGoalMet = day.amount >= dailyGoal;
                        const barColor = day.isToday
                            ? theme.colors.primary
                            : (isGoalMet ? theme.colors.tertiary : theme.colors.secondaryContainer);

                        return (
                            <G key={day.date}>
                                {/* Background track */}
                                <Rect
                                    x={x}
                                    y={0}
                                    width={BAR_WIDTH}
                                    height={CHART_HEIGHT - 30}
                                    fill={theme.colors.surfaceVariant}
                                    rx={BAR_WIDTH / 2}
                                />

                                {/* Bar */}
                                <Rect
                                    x={x}
                                    y={y}
                                    width={BAR_WIDTH}
                                    height={barHeight}
                                    fill={barColor}
                                    rx={BAR_WIDTH / 2}
                                />

                                {/* Label */}
                                <SvgText
                                    x={x + BAR_WIDTH / 2}
                                    y={CHART_HEIGHT - 10}
                                    fontSize="12"
                                    fill={day.isToday ? theme.colors.primary : theme.colors.secondary}
                                    textAnchor="middle"
                                    fontWeight={day.isToday ? "bold" : "normal"}
                                >
                                    {day.dayLabel}
                                </SvgText>
                            </G>
                        );
                    })}

                    {/* Goal Line */}
                    {dailyGoal < getMaxAmount() && (
                        <Rect
                            x={0}
                            y={(CHART_HEIGHT - 30) - getBarHeight(dailyGoal)}
                            width={CHART_WIDTH}
                            height={1}
                            fill={theme.colors.outline}
                            opacity={0.3}
                            strokeDasharray="4, 4"
                        />
                    )}
                </Svg>
            </View>
        </Surface>
    );
};

const styles = StyleSheet.create({
    container: {
        marginHorizontal: 20,
        marginTop: 20,
        padding: 20,
        borderRadius: 24,
        alignItems: 'center',
        width: '90%',
    },
});
