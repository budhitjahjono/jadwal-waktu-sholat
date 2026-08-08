import { NotificationSettings, PrayerId, PrayerTimesData } from '../types';
import { playAdhanSound } from './audioPlayer';

type AdhanTriggerCallback = (prayerId: PrayerId, prayerName: string, timeStr: string, isPreAlert: boolean) => void;

let activeTimer: number | null = null;
let triggeredKeysSet = new Set<string>(); // Keep track of triggered notifications today to avoid duplicate alerts

/**
 * Request system browser notification permission
 */
export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) {
    console.warn('Browser tidak mendukung System Notifications.');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
}

/**
 * Show system browser notification
 */
export function sendBrowserNotification(title: string, body: string, icon = '/icon.png') {
  if ('Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(title, {
        body,
        icon,
        requireInteraction: true,
      });
    } catch (e) {
      console.error('System Notification Error:', e);
    }
  }
}

/**
 * Start background timer worker to monitor prayer times
 */
export function startPrayerMonitor(
  getPrayerTimesData: () => PrayerTimesData | null,
  getSettings: () => NotificationSettings,
  onAdhanTrigger: AdhanTriggerCallback
) {
  stopPrayerMonitor();

  // Reset triggered set at midnight
  const now = new Date();
  const dateKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;

  const checkTimes = () => {
    const data = getPrayerTimesData();
    const settings = getSettings();

    if (!data || !settings.enabled) return;

    const currentTime = new Date();
    const currentHours = currentTime.getHours();
    const currentMinutes = currentTime.getMinutes();
    const currentFormatted = `${currentHours.toString().padStart(2, '0')}:${currentMinutes
      .toString()
      .padStart(2, '0')}`;

    const prayerEntries: { id: PrayerId; name: string; date: Date }[] = [
      { id: 'imsak', name: 'Imsak', date: data.rawDates.imsak },
      { id: 'fajr', name: 'Subuh', date: data.rawDates.fajr },
      { id: 'dhuhr', name: 'Dzuhur', date: data.rawDates.dhuhr },
      { id: 'asr', name: 'Ashar', date: data.rawDates.asr },
      { id: 'maghrib', name: 'Maghrib', date: data.rawDates.maghrib },
      { id: 'isha', name: 'Isya', date: data.rawDates.isha },
    ];

    prayerEntries.forEach(({ id, name, date }) => {
      // Check if notification is enabled for this specific prayer
      const isPrayerEnabled = settings.prayerToggles[id] !== false;
      if (!isPrayerEnabled) return;

      const prayerHours = date.getHours();
      const prayerMinutes = date.getMinutes();
      const prayerFormatted = `${prayerHours.toString().padStart(2, '0')}:${prayerMinutes
        .toString()
        .padStart(2, '0')}`;

      // 1. Check exact prayer time
      const triggerKeyAdhan = `${dateKey}_${id}_adhan_${prayerFormatted}`;
      if (currentFormatted === prayerFormatted && !triggeredKeysSet.has(triggerKeyAdhan)) {
        triggeredKeysSet.add(triggerKeyAdhan);

        // Send browser notification
        sendBrowserNotification(
          `Waktu Sholat ${name} Telah Tiba!`,
          `Saatnya menunaikan sholat ${name} untuk wilayah setempat (${prayerFormatted}).`
        );

        // Play adhan sound
        playAdhanSound(settings.soundType, settings.volume);

        // Trigger UI modal / callback
        onAdhanTrigger(id, name, prayerFormatted, false);
      }

      // 2. Check pre-adhan alert (e.g., 5, 10, or 15 minutes before)
      if (settings.preAdhanMinutes > 0) {
        const preDate = new Date(date.getTime() - settings.preAdhanMinutes * 60 * 1000);
        const preHours = preDate.getHours();
        const preMinutes = preDate.getMinutes();
        const preFormatted = `${preHours.toString().padStart(2, '0')}:${preMinutes
          .toString()
          .padStart(2, '0')}`;

        const triggerKeyPre = `${dateKey}_${id}_pre_${settings.preAdhanMinutes}m_${preFormatted}`;

        if (currentFormatted === preFormatted && !triggeredKeysSet.has(triggerKeyPre)) {
          triggeredKeysSet.add(triggerKeyPre);

          sendBrowserNotification(
            `Pengingat ${settings.preAdhanMinutes} Menit Sebelum ${name}`,
            `Bersiaplah, waktu sholat ${name} akan tiba pada pukul ${prayerFormatted}.`
          );

          // Play gentle beep for pre-alert
          playAdhanSound('beep', settings.volume);

          onAdhanTrigger(id, name, prayerFormatted, true);
        }
      }
    });
  };

  // Run check immediately, then every 10 seconds
  checkTimes();
  activeTimer = window.setInterval(checkTimes, 10000);
}

/**
 * Stop prayer monitor background worker
 */
export function stopPrayerMonitor() {
  if (activeTimer !== null) {
    clearInterval(activeTimer);
    activeTimer = null;
  }
}
