import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
    }),
});

export const registerForPushNotificationsAsync = async (): Promise<boolean> => {
    if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
            name: 'default',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: '#FF231F7C',
        });
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
    }

    return finalStatus === 'granted';
};

export const scheduleReminderNotification = async (startHour: number = 9, endHour: number = 23) => {
    await Notifications.cancelAllScheduledNotificationsAsync();

    const hasPermission = await registerForPushNotificationsAsync();
    if (!hasPermission) return;

    // Smart Reminders: range based, every 2 hours
    let effectiveEnd = endHour;
    if (effectiveEnd === 0 && startHour > 0) {
        effectiveEnd = 24;
    }

    const hours: number[] = [];
    for (let h = startHour; h <= effectiveEnd; h += 2) {
        hours.push(h % 24); // Normalize 24 to 0 if needed
    }

    for (const hour of hours) {
        await Notifications.scheduleNotificationAsync({
            content: {
                title: "Su zamanı 💧",
                body: "Hedefine yaklaşmak için bir bardak su iç!",
            },
            trigger: {
                hour: hour,
                minute: 0,
                type: Notifications.SchedulableTriggerInputTypes.DAILY,
            },
        });
    }
};

export const cancelAllNotifications = async () => {
    await Notifications.cancelAllScheduledNotificationsAsync();
};
