import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Surface, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { Preset } from '../services/storage';

interface WaterControlsProps {
    onAddWater: (amount: number) => void;
    presets: Preset[];
}

export const WaterControls: React.FC<WaterControlsProps> = ({ onAddWater, presets }) => {
    const theme = useTheme();

    return (
        <View style={styles.container}>
            {presets.map((item) => (
                <TouchableOpacity
                    key={item.id}
                    onPress={() => onAddWater(item.amount * (item.hydrationFactor || 1))}
                    activeOpacity={0.7}
                >
                    <Surface style={[styles.button, { backgroundColor: theme.colors.surfaceVariant }]} elevation={2}>
                        <MaterialCommunityIcons
                            name={item.icon as any}
                            size={32}
                            color={theme.colors.primary}
                        />
                        <Text variant="labelLarge" style={{ marginTop: 8, color: theme.colors.primary, fontWeight: 'bold' }}>
                            +{item.amount}
                        </Text>
                    </Surface>
                </TouchableOpacity>
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'space-evenly',
        width: '100%',
        paddingVertical: 20,
        marginTop: 10,
    },
    button: {
        width: 90,
        height: 90,
        borderRadius: 45,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
