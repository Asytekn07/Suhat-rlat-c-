import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
    DAILY_GOAL: 'daily_goal',
    REMINDERS_ENABLED: 'reminders_enabled',
    REMINDER_START: 'reminder_start',
    REMINDER_END: 'reminder_end',
    INTAKE_PREFIX: 'intake_', // intake_YYYY-MM-DD
    CUSTOM_PRESETS: 'custom_presets',
    SELECTED_THEME: 'selected_theme',
};

export const DEFAULT_GOAL = 2000;
export const DEFAULT_START_HOUR = 9;
export const DEFAULT_END_HOUR = 23;

export const saveGoal = async (ml: number): Promise<void> => {
    try {
        await AsyncStorage.setItem(KEYS.DAILY_GOAL, ml.toString());
    } catch (e) {
        console.error('Failed to save goal', e);
    }
};

export const getGoal = async (): Promise<number> => {
    try {
        const value = await AsyncStorage.getItem(KEYS.DAILY_GOAL);
        return value ? parseInt(value, 10) : DEFAULT_GOAL;
    } catch (e) {
        console.error('Failed to get goal', e);
        return DEFAULT_GOAL;
    }
};

export const saveRemindersEnabled = async (enabled: boolean): Promise<void> => {
    try {
        await AsyncStorage.setItem(KEYS.REMINDERS_ENABLED, JSON.stringify(enabled));
    } catch (e) {
        console.error('Failed to save reminders setting', e);
    }
};

export const getRemindersEnabled = async (): Promise<boolean> => {
    try {
        const value = await AsyncStorage.getItem(KEYS.REMINDERS_ENABLED);
        return value ? JSON.parse(value) : false;
    } catch (e) {
        console.error('Failed to get reminders setting', e);
        return false;
    }
};

export const saveNotificationRange = async (start: number, end: number) => {
    try {
        await AsyncStorage.setItem(KEYS.REMINDER_START, start.toString());
        await AsyncStorage.setItem(KEYS.REMINDER_END, end.toString());
    } catch (e) {
        console.error('Failed to save notification range', e);
    }
};

export const getNotificationRange = async () => {
    try {
        const savedStart = await AsyncStorage.getItem(KEYS.REMINDER_START);
        const savedEnd = await AsyncStorage.getItem(KEYS.REMINDER_END);

        return {
            start: savedStart ? parseInt(savedStart, 10) : 9,
            end: savedEnd ? parseInt(savedEnd, 10) : 23
        };
    } catch (e) {
        return { start: 9, end: 23 };
    }
};

export const saveIntake = async (date: string, ml: number): Promise<void> => {
    try {
        await AsyncStorage.setItem(`${KEYS.INTAKE_PREFIX}${date}`, ml.toString());
    } catch (e) {
        console.error('Failed to save intake', e);
    }
};

export const getIntake = async (date: string): Promise<number> => {
    try {
        const value = await AsyncStorage.getItem(`${KEYS.INTAKE_PREFIX}${date}`);
        return value ? parseInt(value, 10) : 0;
    } catch (e) {
        console.error('Failed to get intake', e);
        return 0;
    }
};

export interface DailyIntake {
    date: string;
    dayLabel: string;
    amount: number;
    isToday: boolean;
}

export const getWeeklyIntake = async (): Promise<DailyIntake[]> => {
    const days: DailyIntake[] = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);

        const dateKey = d.toISOString().split('T')[0];
        const amount = await getIntake(dateKey);

        // Turkish day names short
        const dayLabel = d.toLocaleDateString('tr-TR', { weekday: 'short' });

        days.push({
            date: dateKey,
            dayLabel: dayLabel.replace('.', ''), // Remove dot if present
            amount,
            isToday: i === 0
        });
    }
    return days;
};

export interface Preset {
    id: string;
    label: string;
    amount: number;
    icon: string;
    type?: 'water' | 'coffee' | 'tea' | 'soda' | 'juice';
    hydrationFactor?: number;
}

export const DRINK_TYPES = {
    water: { label: 'Su', factor: 1.0, icon: 'water' },
    coffee: { label: 'Kahve', factor: 0.8, icon: 'coffee' },
    tea: { label: 'Çay', factor: 0.9, icon: 'tea' },
    soda: { label: 'Soda', factor: 0.9, icon: 'bottle-soda' },
    juice: { label: 'Meyve Suyu', factor: 0.85, icon: 'cup-outline' },
};

export const savePresets = async (presets: Preset[]): Promise<void> => {
    try {
        await AsyncStorage.setItem(KEYS.CUSTOM_PRESETS, JSON.stringify(presets));
    } catch (e) {
        console.error('Failed to save presets', e);
    }
};

export const getPresets = async (): Promise<Preset[]> => {
    try {
        const value = await AsyncStorage.getItem(KEYS.CUSTOM_PRESETS);
        return value ? JSON.parse(value) : [];
    } catch (e) {
        console.error('Failed to get presets', e);
        return [];
    }
};

export const saveTheme = async (themeName: string): Promise<void> => {
    try {
        await AsyncStorage.setItem(KEYS.SELECTED_THEME, themeName);
    } catch (e) {
        console.error('Failed to save theme', e);
    }
};

export const getSavedTheme = async (): Promise<string> => {
    try {
        return await AsyncStorage.getItem(KEYS.SELECTED_THEME) || 'Ocean';
    } catch (e) {
        return 'Ocean';
    }
};
