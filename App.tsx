import React, { useEffect, useState, useRef } from 'react';
import { View, StyleSheet, ScrollView, Dimensions, useColorScheme, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  PaperProvider,
  Text,
  Snackbar,
  IconButton,
} from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import { LinearGradient } from 'expo-linear-gradient';
import ConfettiCannon from 'react-native-confetti-cannon';

import { theme as defaultTheme, darkTheme as defaultDarkTheme, getTheme } from './src/theme/theme';
import { WaterControls } from './src/components/WaterControls';
import { SettingsDialog } from './src/components/SettingsDialog';
import { WaterProgress } from './src/components/WaterProgress';
import { HistoryChart } from './src/components/HistoryChart';
import { getRandomMessage } from './src/constants/messages';
import {
  getGoal,
  getIntake,
  getWeeklyIntake,
  getRemindersEnabled,
  getNotificationRange,
  saveGoal,
  saveIntake,
  saveRemindersEnabled,
  saveNotificationRange,
  DEFAULT_GOAL,
  DEFAULT_START_HOUR,
  DEFAULT_END_HOUR,
  DailyIntake,
  getPresets,
  savePresets,
  Preset,
  getSavedTheme,
  saveTheme
} from './src/services/storage';
import {
  scheduleReminderNotification,
  cancelAllNotifications,
  registerForPushNotificationsAsync
} from './src/services/notifications';

export default function App() {
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === 'dark';

  const [themeName, setThemeName] = useState('Ocean');
  const currentTheme = getTheme(themeName, isDarkMode);

  const [dailyGoal, setDailyGoal] = useState(DEFAULT_GOAL);
  const [currentIntake, setCurrentIntake] = useState(0);
  const [weeklyData, setWeeklyData] = useState<DailyIntake[]>([]);
  const [reminders, setReminders] = useState(false);
  const [startHour, setStartHour] = useState(DEFAULT_START_HOUR);
  const [endHour, setEndHour] = useState(DEFAULT_END_HOUR);
  const [presets, setPresets] = useState<Preset[]>([]);
  const [isSettingsVisible, setIsSettingsVisible] = useState(false);

  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [motivationMessage, setMotivationMessage] = useState(getRandomMessage());

  // Confetti ref
  const confettiRef = useRef<ConfettiCannon>(null);

  // Daily reset key
  const getTodayKey = () => new Date().toISOString().split('T')[0];
  const [todayKey, setTodayKey] = useState(getTodayKey());

  useEffect(() => {
    loadData();
    checkPermissions();
  }, []);

  const loadData = async () => {
    const goal = await getGoal();
    const savedReminders = await getRemindersEnabled();
    const range = await getNotificationRange();
    const today = getTodayKey();
    const intake = await getIntake(today);
    const history = await getWeeklyIntake();
    let savedPresets = await getPresets();
    const savedTheme = await getSavedTheme();

    if (savedPresets.length === 0) {
      savedPresets = [
        { id: '1', label: 'Bardak', amount: 200, icon: 'cup-water' },
        { id: '2', label: 'Büyük', amount: 250, icon: 'cup' },
        { id: '3', label: 'Şişe', amount: 500, icon: 'bottle-tonic' },
      ];
      await savePresets(savedPresets);
    }

    setDailyGoal(goal);
    setReminders(savedReminders);
    setStartHour(range.start);
    setEndHour(range.end);
    setTodayKey(today);
    setCurrentIntake(intake);
    setWeeklyData(history);
    setPresets(savedPresets);
    setThemeName(savedTheme);
  };

  const checkPermissions = async () => {
    const settings = await Notifications.getPermissionsAsync();
    if (settings.granted && reminders) {
      scheduleReminderNotification();
    }
  };

  const handleAddWater = async (amount: number) => {
    const newIntake = currentIntake + amount;
    setCurrentIntake(newIntake);
    await saveIntake(todayKey, newIntake);

    // Motivation Change
    setMotivationMessage(getRandomMessage());

    // Update history immediately
    const updatedHistory = await getWeeklyIntake();
    setWeeklyData(updatedHistory);

    // Confetti Logic
    if (newIntake >= dailyGoal && currentIntake < dailyGoal) {
      showSnackbar("Tebrikler! Günlük hedefine ulaştın 🎉");
      // Big explosion for goal
      confettiRef.current?.start();
    }
  };

  const handleSaveSettings = async (goal: number, remindersEnabled: boolean) => {
    setDailyGoal(goal);
    setReminders(remindersEnabled);
    await saveGoal(goal);
    await saveRemindersEnabled(remindersEnabled);

    if (remindersEnabled) {
      const granted = await registerForPushNotificationsAsync();
      if (granted) {
        await scheduleReminderNotification();
        showSnackbar("Ayarlar kaydedildi ve hatırlatıcı açıldı");
      } else {
        showSnackbar("Ayarlar kaydedildi ancak bildirim izni yok");
        setReminders(false);
        await saveRemindersEnabled(false);
      }
    } else {
      await cancelAllNotifications();
      showSnackbar("Ayarlar kaydedildi ve hatırlatıcı kapatıldı");
    }
  };



  const handleAddPreset = async (label: string, amount: number, type: string, factor: number, icon: string) => {
    const newPreset: Preset = {
      id: Date.now().toString(),
      label,
      amount,
      icon: icon || 'water-plus',
      type: type as any,
      hydrationFactor: factor
    };
    const newPresets = [...presets, newPreset];
    setPresets(newPresets);
    await savePresets(newPresets);
    showSnackbar("Yeni buton eklendi ✨");
  };

  const handleDeletePreset = async (id: string) => {
    const newPresets = presets.filter(p => p.id !== id);
    setPresets(newPresets);
    await savePresets(newPresets);
    showSnackbar("Buton silindi");
  };

  const handleReset = async () => {
    Alert.alert(
      "Günü Sıfırla",
      "Bugünkü su tüketimin sıfırlanacak. Emin misin?",
      [
        { text: "İptal", style: "cancel" },
        {
          text: "Sıfırla",
          style: "destructive",
          onPress: async () => {
            setCurrentIntake(0);
            await saveIntake(todayKey, 0);
            const updatedHistory = await getWeeklyIntake();
            setWeeklyData(updatedHistory);
            setIsSettingsVisible(false);
            showSnackbar("Bugün sıfırlandı 🔄");
          }
        }
      ]
    );
  };

  const handleThemeChange = async (name: string) => {
    setThemeName(name);
    await saveTheme(name);
  };

  const showSnackbar = (message: string) => {
    setSnackbarMessage(message);
    setSnackbarVisible(true);
  };

  // Gradient based on mode
  const gradientColors = [
    (currentTheme.colors as any).customBackground || currentTheme.colors.background,
    (currentTheme.colors as any).customBackgroundEnd || currentTheme.colors.surfaceVariant,
    (currentTheme.colors as any).customBackground || currentTheme.colors.background
  ];

  return (
    <SafeAreaProvider>
      <PaperProvider theme={currentTheme}>
        <StatusBar style={isDarkMode ? "light" : "dark"} />
        <LinearGradient
          colors={gradientColors as any}
          style={styles.gradient}
        />

        <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
          {/* Transparent Header */}
          <View style={styles.header}>
            <Text variant="headlineSmall" style={[styles.headerTitle, { color: currentTheme.colors.primary }]}>SultanSu 💧</Text>
            <IconButton
              icon="cog"
              onPress={() => setIsSettingsVisible(true)}
              iconColor={currentTheme.colors.secondary}
            />
          </View>

          <ScrollView contentContainerStyle={styles.content}>

            <WaterProgress current={currentIntake} goal={dailyGoal} />

            {/* Motivation Message */}
            <View style={styles.motivationContainer}>
              <Text variant="titleMedium" style={{
                color: currentTheme.colors.secondary,
                fontStyle: 'italic',
                textAlign: 'center'
              }}>
                {motivationMessage}
              </Text>
            </View>

            <TouchableOpacity onPress={() => setIsSettingsVisible(true)}>
              <View style={[styles.reminderStatus, { backgroundColor: isDarkMode ? 'rgba(0,0,0,0.3)' : 'rgba(255,255,255,0.6)' }]}>
                <IconButton
                  icon={reminders ? "bell-ring" : "bell-off"}
                  size={20}
                  iconColor={reminders ? currentTheme.colors.tertiary : currentTheme.colors.outline}
                  style={{ margin: 0 }}
                />
                <Text style={{
                  color: reminders ? currentTheme.colors.tertiary : currentTheme.colors.outline,
                  fontWeight: '500'
                }}>
                  {reminders ? `Akıllı hatırlatma aktif (${startHour}-${endHour})` : "Hatırlatma kapalı"}
                </Text>
              </View>
            </TouchableOpacity>

            <View style={styles.controlsSection}>
              <Text variant="titleMedium" style={{ color: currentTheme.colors.secondary, marginBottom: 10 }}>
                Bugün ne kadar su içtin?
              </Text>
              <WaterControls onAddWater={handleAddWater} presets={presets} />
            </View>

            <HistoryChart data={weeklyData} dailyGoal={dailyGoal} />

          </ScrollView>

          <SettingsDialog
            visible={isSettingsVisible}
            onDismiss={() => setIsSettingsVisible(false)}
            currentGoal={dailyGoal}
            remindersEnabled={reminders}
            initialStartHour={startHour}
            initialEndHour={endHour}
            onSave={handleSaveSettings}
            onReset={handleReset}
            presets={presets}
            onAddPreset={handleAddPreset}
            onDeletePreset={handleDeletePreset}
            currentThemeName={themeName}
            onThemeChange={handleThemeChange}
          />

          <Snackbar
            visible={snackbarVisible}
            onDismiss={() => setSnackbarVisible(false)}
            duration={3000}
            action={{
              label: 'Tamam',
              onPress: () => setSnackbarVisible(false),
            }}
            elevation={4}
            style={{ backgroundColor: currentTheme.colors.secondary }}
          >
            {snackbarMessage}
          </Snackbar>

          <ConfettiCannon count={200} origin={{ x: -10, y: 0 }} autoStart={false} ref={confettiRef} fadeOut={true} />

        </SafeAreaView>
      </PaperProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  gradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 0,
  },
  headerTitle: {
    fontWeight: 'bold',
  },
  content: {
    alignItems: 'center',
    paddingBottom: 40,
  },
  motivationContainer: {
    paddingHorizontal: 20,
    marginTop: -10,
    marginBottom: 20,
    height: 30, // Fixed height to prevent jumps
    justifyContent: 'center'
  },
  reminderStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: 20,
  },
  controlsSection: {
    width: '100%',
    paddingHorizontal: 20,
    alignItems: 'center',
  },
});
