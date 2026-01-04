import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { Button, Dialog, Portal, TextInput, Switch, Text, HelperText, useTheme, Divider, Modal, TouchableRipple, IconButton, Surface, Chip } from 'react-native-paper';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Platform } from 'react-native';
import { Preset, DRINK_TYPES } from '../services/storage';
import { THEMES, getTheme } from '../theme/theme';
import { ScrollView, TouchableOpacity } from 'react-native';


interface SettingsDialogProps {
    visible: boolean;
    onDismiss: () => void;
    currentGoal: number;
    remindersEnabled: boolean;
    initialStartHour: number;
    initialEndHour: number;
    presets: Preset[];
    onSave: (goal: number, reminders: boolean, start: number, end: number) => void;
    onReset: () => void;
    onAddPreset: (label: string, amount: number, type: string, factor: number, icon: string) => void;
    onDeletePreset: (id: string) => void;
    currentThemeName: string;
    onThemeChange: (name: string) => void;
}

export const SettingsDialog: React.FC<SettingsDialogProps> = ({
    visible,
    onDismiss,
    currentGoal,
    remindersEnabled,
    initialStartHour,
    initialEndHour,
    presets,
    onSave,
    onReset,
    onAddPreset,
    onDeletePreset,
    currentThemeName,
    onThemeChange,
}) => {
    const theme = useTheme();
    const [goal, setGoal] = useState(currentGoal.toString());
    const [reminders, setReminders] = useState(remindersEnabled);
    const [startHour, setStartHour] = useState(initialStartHour.toString());
    const [endHour, setEndHour] = useState(initialEndHour.toString());

    // New Preset State
    const [newPresetLabel, setNewPresetLabel] = useState('');
    const [newPresetAmount, setNewPresetAmount] = useState('');
    const [newPresetType, setNewPresetType] = useState('water');
    const [showAddPreset, setShowAddPreset] = useState(false);

    const handleAddPresetClick = () => {
        const amount = parseInt(newPresetAmount, 10);
        if (newPresetLabel && !isNaN(amount) && amount > 0) {
            const drinkType = DRINK_TYPES[newPresetType as keyof typeof DRINK_TYPES];
            onAddPreset(newPresetLabel, amount, newPresetType, drinkType.factor, drinkType.icon);
            setNewPresetLabel('');
            setNewPresetAmount('');
            setNewPresetType('water');
            setShowAddPreset(false);
        }
    };

    useEffect(() => {
        if (visible) {
            setGoal(currentGoal.toString());
            setReminders(remindersEnabled);
            setStartHour(initialStartHour.toString());
            setEndHour(initialEndHour.toString());
        }
    }, [visible, currentGoal, remindersEnabled, initialStartHour, initialEndHour]);

    const handleSave = () => {
        const goalNum = parseInt(goal, 10);
        const start = parseInt(startHour, 10);
        const end = parseInt(endHour, 10);

        if (!hasError() && !hasTimeError()) {
            onSave(goalNum, reminders, start, end);
            onDismiss();
        }
    };

    const hasError = () => {
        const goalNum = parseInt(goal, 10);
        return isNaN(goalNum) || goalNum < 500 || goalNum > 6000;
    };

    const hasTimeError = () => {
        if (!reminders) return false;
        const start = parseInt(startHour, 10);
        let end = parseInt(endHour, 10);

        // Treat 0 as 24 for validation if start is not 0
        if (end === 0 && start > 0) end = 24;

        return isNaN(start) || isNaN(end) ||
            start < 0 || start > 23 ||
            end < 0 || end > 24 ||
            start >= end;
    };


    const [visibleStartPicker, setVisibleStartPicker] = useState(false);
    const [visibleEndPicker, setVisibleEndPicker] = useState(false);

    // Helper to create a date object from an hour string (e.g. "9")
    const createDateFromHour = (h: string) => {
        const d = new Date();
        d.setHours(parseInt(h, 10));
        d.setMinutes(0);
        d.setSeconds(0);
        d.setMilliseconds(0);
        return d;
    };

    const handleTimeChange = (
        event: any,
        selectedDate: Date | undefined,
        setPickerVisible: (v: boolean) => void,
        setHour: (h: string) => void
    ) => {
        if (Platform.OS === 'android') {
            setPickerVisible(false);
        }

        if (selectedDate) {
            setHour(selectedDate.getHours().toString());
        }
    };

    const renderTimePicker = (
        visible: boolean,
        setVisible: (v: boolean) => void,
        currentHour: string,
        setHour: (h: string) => void
    ) => {
        if (!visible) return null;

        const dateValue = createDateFromHour(currentHour);

        if (Platform.OS === 'ios') {
            return (
                <Portal>
                    <Modal visible={visible} onDismiss={() => setVisible(false)} contentContainerStyle={[styles.modalContent, { backgroundColor: theme.colors.surface }]}>
                        <Text variant="titleMedium" style={{ textAlign: 'center', marginBottom: 15 }}>Saat Seçiniz ⏰</Text>
                        <View style={{ alignItems: 'center' }}>
                            <DateTimePicker
                                value={dateValue}
                                mode="time"
                                display="spinner"
                                onChange={(e, d) => handleTimeChange(e, d, setVisible, setHour)}
                                locale="tr-TR"
                                minuteInterval={undefined}
                            />
                        </View>
                        <Button onPress={() => setVisible(false)} style={{ marginTop: 10 }}>Tamam</Button>
                    </Modal>
                </Portal>
            );
        }

        return (
            <DateTimePicker
                value={dateValue}
                mode="time"
                display="default"
                is24Hour={true}
                onChange={(e, d) => handleTimeChange(e, d, setVisible, setHour)}
            />
        );
    };

    return (
        <Portal>
            <Dialog visible={visible} onDismiss={onDismiss}>
                <Dialog.Title style={{ textAlign: 'center', fontWeight: 'bold' }}>Ayarlar ⚙️</Dialog.Title>
                <Dialog.Content style={{ maxHeight: '80%' }}>
                    <ScrollView showsVerticalScrollIndicator={false}>
                        {/* Goal Section */}
                        <View style={styles.section}>
                            <Text variant="titleMedium" style={{ marginBottom: 10, color: theme.colors.primary }}>💧 Günlük Hedef</Text>
                            <TextInput
                                label="Hedef (ml)"
                                value={goal}
                                onChangeText={setGoal}
                                keyboardType="numeric"
                                mode="outlined"
                                error={hasError()}
                                style={{ backgroundColor: 'transparent' }}
                            />
                            <HelperText type="error" visible={hasError()}>
                                500 - 6000 ml arası olmalı
                            </HelperText>
                        </View>

                        <Divider style={{ marginVertical: 10 }} />

                        {/* Notifications Section */}
                        <View style={styles.section}>
                            <TouchableOpacity
                                style={styles.switchContainer}
                                onPress={() => setReminders(!reminders)}
                                activeOpacity={0.7}
                            >
                                <Text variant="titleMedium" style={{ color: theme.colors.primary }}>🔔 Bildirimler</Text>
                                {/* pointerEvents="none" allows the press to pass through to the row handler, 
                                    or prevents conflict. Native Switch might need direct touch. 
                                    Actually, standard practice is to let Switch take touch if hit, row if not.
                                    But often Switch is hard to hit. 
                                    Let's keep Switch interactive but also allow row press. 
                                */}
                                <Switch value={reminders} onValueChange={setReminders} />
                            </TouchableOpacity>

                            {reminders && (
                                <View style={styles.timeContainer}>
                                    <View style={styles.halfInput}>
                                        <Text style={{ marginBottom: 5 }}>Başlangıç</Text>
                                        <Button
                                            mode="outlined"
                                            onPress={() => setVisibleStartPicker(true)}
                                            textColor={theme.colors.onSurface}
                                            style={{ borderColor: theme.colors.outline }}
                                        >
                                            {startHour}:00
                                        </Button>
                                        {renderTimePicker(visibleStartPicker, setVisibleStartPicker, startHour, setStartHour)}
                                    </View>

                                    <Text style={{ alignSelf: 'center', marginTop: 25 }}>-</Text>

                                    <View style={styles.halfInput}>
                                        <Text style={{ marginBottom: 5 }}>Bitiş</Text>
                                        <Button
                                            mode="outlined"
                                            onPress={() => setVisibleEndPicker(true)}
                                            textColor={theme.colors.onSurface}
                                            style={{ borderColor: theme.colors.outline }}
                                        >
                                            {endHour}:00
                                        </Button>
                                        {renderTimePicker(visibleEndPicker, setVisibleEndPicker, endHour, setEndHour)}
                                    </View>
                                </View>
                            )}
                            {reminders && <HelperText type="info">Her 2 saatte bir hatırlatır</HelperText>}
                        </View>

                        <Divider style={{ marginVertical: 10 }} />

                        <Divider style={{ marginVertical: 10 }} />

                        {/* Presets Section */}
                        <View style={styles.section}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                                <Text variant="titleMedium" style={{ color: theme.colors.tertiary }}>⚡ Hızlı Ekleme Butonları</Text>
                                <Button compact onPress={() => setShowAddPreset(!showAddPreset)}>
                                    {showAddPreset ? 'İptal' : 'Yeni Ekle'}
                                </Button>
                            </View>

                            {showAddPreset && (
                                <View>
                                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
                                        {Object.entries(DRINK_TYPES).map(([key, value]) => (
                                            <Chip
                                                key={key}
                                                selected={newPresetType === key}
                                                onPress={() => {
                                                    setNewPresetType(key);
                                                    if (!newPresetLabel) setNewPresetLabel(value.label);
                                                }}
                                                style={{ marginRight: 8, backgroundColor: newPresetType === key ? theme.colors.primaryContainer : undefined }}
                                                showSelectedOverlay
                                            >
                                                {value.label}
                                            </Chip>
                                        ))}
                                    </ScrollView>
                                    <View style={styles.addPresetContainer}>
                                        <TextInput
                                            label="İsim"
                                            value={newPresetLabel}
                                            onChangeText={setNewPresetLabel}
                                            style={{ flex: 1, marginRight: 5, backgroundColor: 'transparent' }}
                                            mode="outlined"
                                            dense
                                        />
                                        <TextInput
                                            label="ml"
                                            value={newPresetAmount}
                                            onChangeText={setNewPresetAmount}
                                            keyboardType="numeric"
                                            style={{ width: 80, marginRight: 5, backgroundColor: 'transparent' }}
                                            mode="outlined"
                                            dense
                                        />
                                        <IconButton
                                            icon="check"
                                            mode="contained"
                                            containerColor={theme.colors.primary}
                                            iconColor={theme.colors.onPrimary}
                                            size={20}
                                            onPress={handleAddPresetClick}
                                            disabled={!newPresetLabel || !newPresetAmount}
                                        />
                                    </View>
                                </View>
                            )}

                            <View style={styles.presetList}>
                                {presets.map((preset) => (
                                    <Surface key={preset.id} style={[styles.presetItem, { backgroundColor: theme.colors.surface }]} elevation={2}>
                                        <View>
                                            <Text variant="titleMedium" style={{ fontWeight: 'bold', color: theme.colors.primary }}>{preset.label}</Text>
                                            <Text variant="bodyMedium" style={{ color: theme.colors.secondary, marginTop: 4 }}>+{preset.amount} ml</Text>
                                        </View>
                                        <View style={{ backgroundColor: theme.colors.errorContainer, borderRadius: 20 }}>
                                            <IconButton
                                                icon="delete-outline"
                                                size={18}
                                                iconColor={theme.colors.error}
                                                onPress={() => onDeletePreset(preset.id)}
                                                style={{ margin: 0 }}
                                            />
                                        </View>
                                    </Surface>
                                ))}
                            </View>
                        </View>

                        <Divider style={{ marginVertical: 10 }} />

                        {/* Theme Section */}
                        <View style={styles.section}>
                            <Text variant="titleMedium" style={{ marginBottom: 15, color: theme.colors.secondary }}>🎨 Tema Seç</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.themeList}>
                                {THEMES.map((themeName) => {
                                    const themePreview = getTheme(themeName, false);
                                    const isSelected = currentThemeName === themeName;
                                    return (
                                        <View key={themeName} style={{ alignItems: 'center', marginRight: 15 }}>
                                            <TouchableOpacity
                                                onPress={() => onThemeChange(themeName)}
                                                style={[
                                                    styles.themeItem,
                                                    {
                                                        backgroundColor: themePreview.colors.primary,
                                                        borderWidth: isSelected ? 4 : 2,
                                                        borderColor: isSelected ? theme.colors.primary : 'transparent',
                                                        elevation: isSelected ? 8 : 4
                                                    }
                                                ]}
                                            >
                                                {isSelected && <Text style={{ fontSize: 24 }}>✨</Text>}
                                            </TouchableOpacity>
                                            <Text style={{ marginTop: 8, fontWeight: 'bold', color: theme.colors.onSurface }}>
                                                {themeName === 'Ocean' ? 'Okyanus' : themeName === 'Forest' ? 'Orman' : themeName === 'Space' ? 'Uzay' : 'Volkan'}
                                            </Text>
                                        </View>
                                    );
                                })}
                            </ScrollView>
                        </View>

                        <Divider style={{ marginVertical: 10 }} />

                        {/* Other Section */}
                        <View style={styles.section}>
                            <Text variant="titleMedium" style={{ marginBottom: 10, color: theme.colors.error }}>⚠️ Diğer İşlemler</Text>
                            <Button
                                mode="contained-tonal"
                                textColor={theme.colors.error}
                                buttonColor={theme.colors.errorContainer}
                                icon="delete-clock"
                                onPress={onReset}
                            >
                                Günü Sıfırla
                            </Button>
                        </View>
                    </ScrollView>
                </Dialog.Content>
                <Dialog.Actions>
                    <Button onPress={onDismiss}>Kapat</Button>
                    <Button mode="contained" onPress={handleSave} disabled={hasError() || hasTimeError()}>Kaydet</Button>
                </Dialog.Actions>
            </Dialog>
        </Portal >
    );
};


const styles = StyleSheet.create({
    section: {
        marginBottom: 25,
    },
    inputContainer: {
        marginBottom: 16,
    },
    switchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 15,
        backgroundColor: 'rgba(0,0,0,0.03)',
        padding: 15,
        borderRadius: 12,
    },
    timeContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 5,
        paddingHorizontal: 5,
    },
    halfInput: {
        width: '47%',
    },
    modalContent: {
        borderRadius: 20,
        padding: 20,
        margin: 20,
    },
    addPresetContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
        backgroundColor: 'rgba(0,0,0,0.03)',
        padding: 10,
        borderRadius: 12,
    },
    presetList: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginTop: 5,
    },
    presetItem: {
        width: '48%',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 15, // Increased padding
        borderRadius: 16, // More rounded
        marginBottom: 12, // Increased gap
        elevation: 2, // Add shadow
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    themeList: {
        paddingVertical: 10,
        paddingHorizontal: 5,
    },
    themeItem: {
        width: 60, // Larger touch target
        height: 60,
        borderRadius: 30,
        marginRight: 20, // More spacing
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
    },
    themeName: {
        fontSize: 12, // Smaller, cleaner text
        color: '#000', // Default color, will be overridden or contextual
        fontWeight: '600',
        position: 'absolute',
        bottom: -25, // Move further down
        width: 80,
        textAlign: 'center',
    }
});
