/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { LocationState, NotificationSettings, PrayerTimesData, PrayerId, SearchCity } from './types';
import { getCurrentGPSLocation, reverseGeocode, POPULAR_CITIES } from './utils/geocoding';
import { calculatePrayerTimes } from './utils/prayerCalc';
import { startPrayerMonitor, stopPrayerMonitor, requestNotificationPermission } from './utils/notifications';
import { playAdhanSound, stopAudio } from './utils/audioPlayer';

import { Header } from './components/Header';
import { LocationCard } from './components/LocationCard';
import { NextPrayerBanner } from './components/NextPrayerBanner';
import { PrayerList } from './components/PrayerList';
import { QiblaCompassModal } from './components/QiblaCompassModal';
import { SettingsModal } from './components/SettingsModal';
import { LocationSearchModal } from './components/LocationSearchModal';
import { MonthlyScheduleModal } from './components/MonthlyScheduleModal';
import { AdhanAlertModal } from './components/AdhanAlertModal';

const DEFAULT_SETTINGS: NotificationSettings = {
  enabled: true,
  volume: 0.8,
  soundType: 'makkah',
  preAdhanMinutes: 5,
  prayerToggles: {
    imsak: true,
    fajr: true,
    sunrise: false,
    dhuhr: true,
    asr: true,
    maghrib: true,
    isha: true,
  },
  prayerOffsets: {
    imsak: 0,
    fajr: 0,
    sunrise: 0,
    dhuhr: 0,
    asr: 0,
    maghrib: 0,
    isha: 0,
  },
  calcMethod: 'kemenag',
  asrJuristic: 'shafi',
};

export default function App() {
  // 1. Settings state with localStorage persistence
  const [settings, setSettings] = useState<NotificationSettings>(() => {
    try {
      const saved = localStorage.getItem('sholat_settings_v1');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return DEFAULT_SETTINGS;
  });

  // 2. Location state (defaults to Jakarta if GPS loading/pending)
  const [location, setLocation] = useState<LocationState>({
    latitude: -6.1805,
    longitude: 106.8284,
    city: 'Jakarta Pusat',
    province: 'DKI Jakarta',
    country: 'Indonesia',
    formattedAddress: 'Jakarta Pusat, DKI Jakarta',
    accuracy: undefined,
    isGPS: false,
    loading: true,
    error: null,
  });

  // 3. Modals state
  const [isQiblaOpen, setIsQiblaOpen] = useState(false);
  const [isMonthlyOpen, setIsMonthlyOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // 4. Active Adhan Alert Modal state
  const [adhanAlert, setAdhanAlert] = useState<{
    isOpen: boolean;
    prayerName: string;
    timeStr: string;
    isPreAlert: boolean;
  }>({
    isOpen: false,
    prayerName: '',
    timeStr: '',
    isPreAlert: false,
  });

  // Save settings to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('sholat_settings_v1', JSON.stringify(settings));
    } catch (e) {}
  }, [settings]);

  // Load exact GPS location on app mount
  const handleFetchGPSLocation = useCallback(async () => {
    setLocation((prev) => ({ ...prev, loading: true, error: null }));

    try {
      const gps = await getCurrentGPSLocation();
      const geo = await reverseGeocode(gps.lat, gps.lng);

      setLocation({
        latitude: gps.lat,
        longitude: gps.lng,
        city: geo.city,
        subdistrict: geo.subdistrict,
        province: geo.province,
        country: geo.country,
        formattedAddress: geo.formattedAddress,
        accuracy: gps.accuracy,
        isGPS: true,
        loading: false,
        error: null,
      });
    } catch (err: any) {
      console.warn('GPS location fetch warning:', err);
      setLocation((prev) => ({
        ...prev,
        loading: false,
        isGPS: false,
        error: err.message || 'Gagal mengambil GPS otomatis. Anda dapat mencari lokasi secara manual.',
      }));
    }
  }, []);

  useEffect(() => {
    handleFetchGPSLocation();
  }, [handleFetchGPSLocation]);

  // Calculate current prayer times based on location & settings
  const [prayerData, setPrayerData] = useState<PrayerTimesData | null>(null);

  const updatePrayerTimes = useCallback(() => {
    if (!location.latitude || !location.longitude) return;
    const times = calculatePrayerTimes(location.latitude, location.longitude, new Date(), settings);
    setPrayerData(times);
  }, [location.latitude, location.longitude, settings]);

  useEffect(() => {
    updatePrayerTimes();
    const interval = setInterval(updatePrayerTimes, 15000); // refresh every 15 sec for smooth ticker
    return () => clearInterval(interval);
  }, [updatePrayerTimes]);

  // Setup prayer notification background worker
  useEffect(() => {
    startPrayerMonitor(
      () => prayerData,
      () => settings,
      (prayerId, prayerName, timeStr, isPreAlert) => {
        setAdhanAlert({
          isOpen: true,
          prayerName,
          timeStr,
          isPreAlert,
        });
      }
    );

    return () => {
      stopPrayerMonitor();
    };
  }, [prayerData, settings]);

  // Select city manually
  const handleSelectCity = (city: SearchCity) => {
    setLocation({
      latitude: city.lat,
      longitude: city.lng,
      city: city.name,
      subdistrict: city.district,
      province: city.province,
      country: 'Indonesia',
      formattedAddress: [city.district, city.name, city.province].filter(Boolean).join(', '),
      accuracy: undefined,
      isGPS: false,
      loading: false,
      error: null,
    });
  };

  // Toggle specific prayer notification
  const handleTogglePrayerNotification = (prayerId: PrayerId) => {
    setSettings((prev) => ({
      ...prev,
      prayerToggles: {
        ...prev.prayerToggles,
        [prayerId]: !prev.prayerToggles[prayerId],
      },
    }));
  };

  // Toggle global adhan notification
  const handleToggleGlobalSound = () => {
    setSettings((prev) => {
      const next = !prev.enabled;
      if (next) requestNotificationPermission();
      return { ...prev, enabled: next };
    });
  };

  // Quick test sound trigger
  const handleTestSound = () => {
    playAdhanSound(settings.soundType, settings.volume);
  };

  const getCalcMethodLabel = (method: string) => {
    switch (method) {
      case 'kemenag':
        return 'Kemenag RI (20°/18°)';
      case 'singapore':
        return 'MABIMS / Singapura';
      case 'mwl':
        return 'Muslim World League';
      case 'makkah':
        return 'Umm Al-Qura Makkah';
      case 'egypt':
        return 'Mesir General Survey';
      case 'karachi':
        return 'Karachi Islamic Univ';
      default:
        return 'Kemenag RI';
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFCFB] text-[#1A1A1A] font-sans antialiased pb-16">
      
      {/* Header Navigation */}
      <Header
        location={location}
        prayerData={prayerData}
        onRefreshLocation={handleFetchGPSLocation}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenQibla={() => setIsQiblaOpen(true)}
        onOpenMonthly={() => setIsMonthlyOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        isNotificationEnabled={settings.enabled}
      />

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        
        {/* Exact Location Card */}
        <LocationCard
          location={location}
          onRefreshGPS={handleFetchGPSLocation}
          onOpenSearch={() => setIsSearchOpen(true)}
          calcMethodName={getCalcMethodLabel(settings.calcMethod)}
        />

        {/* Hero Banner: Next Prayer & Countdown Ticker */}
        <NextPrayerBanner
          prayerData={prayerData}
          soundType={settings.soundType}
          isNotificationEnabled={settings.enabled}
          onToggleSound={handleToggleGlobalSound}
          onTestSound={handleTestSound}
        />

        {/* Daily Prayer List Cards */}
        <PrayerList
          prayerData={prayerData}
          settings={settings}
          onTogglePrayerNotification={handleTogglePrayerNotification}
        />

        {/* Informational Islamic Quote / Footer Note */}
        <div className="bg-[#064E3B] text-white rounded-2xl p-6 border border-[#04382A] text-center relative overflow-hidden shadow-sm">
          <div className="text-xl mb-1">📖</div>
          <p className="font-serif italic text-sm sm:text-base text-emerald-100">
            "Sesungguhnya sholat itu adalah fardhu yang ditentukan waktunya atas orang-orang yang beriman."
          </p>
          <span className="text-xs text-amber-300 font-bold uppercase tracking-widest mt-2 block">
            (QS. An-Nisa: 103)
          </span>
        </div>

      </main>

      {/* Footer */}
      <footer className="mt-16 text-center text-xs text-gray-500 border-t border-[#E5E1DA] pt-8 max-w-6xl mx-auto px-4">
        <p className="font-bold text-[#064E3B] uppercase tracking-wider">
          Aplikasi Jadwal Waktu Sholat & Adzan Presisi GPS Indonesia
        </p>
        <p className="mt-1 text-gray-400">
          Perhitungan akurat sesuai standar Kementerian Agama Republik Indonesia (Kemenag RI) & posisi GPS latitude/longitude terkini.
        </p>
      </footer>

      {/* Modals */}
      <QiblaCompassModal
        isOpen={isQiblaOpen}
        onClose={() => setIsQiblaOpen(false)}
        lat={location.latitude}
        lng={location.longitude}
        cityName={location.city}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={(newPartial) => setSettings((prev) => ({ ...prev, ...newPartial }))}
        onRequestBrowserNotification={requestNotificationPermission}
      />

      <LocationSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectCity={handleSelectCity}
        onUseGPS={handleFetchGPSLocation}
      />

      <MonthlyScheduleModal
        isOpen={isMonthlyOpen}
        onClose={() => setIsMonthlyOpen(false)}
        lat={location.latitude}
        lng={location.longitude}
        cityName={location.city}
        settings={settings}
      />

      <AdhanAlertModal
        isOpen={adhanAlert.isOpen}
        prayerName={adhanAlert.prayerName}
        timeStr={adhanAlert.timeStr}
        isPreAlert={adhanAlert.isPreAlert}
        onClose={() => setAdhanAlert((prev) => ({ ...prev, isOpen: false }))}
      />

    </div>
  );
}
