import React from 'react';
import { Compass, Calendar, Settings, MapPin, RefreshCw, Volume2, Bell } from 'lucide-react';
import { LocationState, PrayerTimesData } from '../types';

interface HeaderProps {
  location: LocationState;
  prayerData: PrayerTimesData | null;
  onRefreshLocation: () => void;
  onOpenSearch: () => void;
  onOpenQibla: () => void;
  onOpenMonthly: () => void;
  onOpenSettings: () => void;
  isNotificationEnabled: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  location,
  prayerData,
  onRefreshLocation,
  onOpenSearch,
  onOpenQibla,
  onOpenMonthly,
  onOpenSettings,
  isNotificationEnabled,
}) => {
  return (
    <header className="bg-[#064E3B] text-white border-b border-[#04392b] sticky top-0 z-30 shadow-sm backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 py-3 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          
          {/* Logo & Brand Name */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-white text-[#064E3B] flex items-center justify-center font-bold text-xl shadow-sm border border-[#E5E1DA]">
              🕌
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="font-extrabold text-lg sm:text-xl tracking-tight text-white uppercase font-sans">
                  Jadwal Sholat
                </h1>
                <span className="text-[10px] bg-[#04382A] text-emerald-200 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider border border-emerald-800">
                  GPS Otomatis
                </span>
              </div>
              <p className="text-xs text-emerald-100/90 flex items-center gap-1.5 mt-0.5 font-medium">
                <span>{prayerData?.hijriDate.formatted || 'Mendapatkan tanggal Hijriah...'}</span>
                <span>•</span>
                <span>{prayerData?.gregorianDateStr || ''}</span>
              </p>
            </div>
          </div>

          {/* Quick Action Navigation Bar */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-1 sm:pb-0">
            {/* Qibla Compass */}
            <button
              onClick={onOpenQibla}
              className="flex items-center space-x-1.5 text-xs font-bold uppercase tracking-wider bg-[#04382A] hover:bg-[#032d22] text-emerald-100 px-3.5 py-2 rounded-lg border border-emerald-700/60 transition-all shadow-sm active:scale-95 shrink-0"
              title="Kompas Kiblat"
            >
              <Compass className="w-4 h-4 text-emerald-400" />
              <span>Kiblat</span>
            </button>

            {/* Monthly Calendar */}
            <button
              onClick={onOpenMonthly}
              className="flex items-center space-x-1.5 text-xs font-bold uppercase tracking-wider bg-[#04382A] hover:bg-[#032d22] text-emerald-100 px-3.5 py-2 rounded-lg border border-emerald-700/60 transition-all shadow-sm active:scale-95 shrink-0"
              title="Jadwal Sholat Bulanan"
            >
              <Calendar className="w-4 h-4 text-emerald-400" />
              <span>Jadwal Bulanan</span>
            </button>

            {/* Notification & Audio Settings */}
            <button
              onClick={onOpenSettings}
              className={`flex items-center space-x-1.5 text-xs font-bold uppercase tracking-wider px-3.5 py-2 rounded-lg border transition-all shadow-sm active:scale-95 shrink-0 ${
                isNotificationEnabled
                  ? 'bg-emerald-500 text-slate-950 border-emerald-300 hover:bg-emerald-400'
                  : 'bg-[#04382A] text-emerald-300 border-emerald-700/60 hover:bg-[#032d22]'
              }`}
              title="Pengaturan Adhan & Notifikasi"
            >
              {isNotificationEnabled ? (
                <Volume2 className="w-4 h-4 text-slate-950 animate-pulse" />
              ) : (
                <Bell className="w-4 h-4 text-emerald-400" />
              )}
              <span>Pengaturan Adzan</span>
            </button>

            {/* Refresh GPS Location */}
            <button
              onClick={onRefreshLocation}
              disabled={location.loading}
              className="p-2 text-emerald-200 hover:text-white bg-[#04382A] hover:bg-[#032d22] rounded-lg border border-emerald-700/60 transition-all active:scale-95 disabled:opacity-50 shrink-0"
              title="Perbarui Lokasi GPS"
            >
              <RefreshCw className={`w-4 h-4 ${location.loading ? 'animate-spin text-emerald-400' : ''}`} />
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
