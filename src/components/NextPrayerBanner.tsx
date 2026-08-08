import React, { useState, useEffect } from 'react';
import { Clock, Bell, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { PrayerTimesData } from '../types';

interface NextPrayerBannerProps {
  prayerData: PrayerTimesData | null;
  soundType: string;
  isNotificationEnabled: boolean;
  onToggleSound: () => void;
  onTestSound: () => void;
}

export const NextPrayerBanner: React.FC<NextPrayerBannerProps> = ({
  prayerData,
  soundType,
  isNotificationEnabled,
  onToggleSound,
  onTestSound,
}) => {
  const [timeLeft, setTimeLeft] = useState<{ hours: number; minutes: number; seconds: number }>({
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  const nextPrayer = prayerData?.nextPrayer;

  useEffect(() => {
    if (!nextPrayer?.targetDate) return;

    const updateTimer = () => {
      const now = new Date().getTime();
      const target = new Date(nextPrayer.targetDate).getTime();
      const diff = Math.max(0, Math.floor((target - now) / 1000));

      const hours = Math.floor(diff / 3600);
      const minutes = Math.floor((diff % 3600) / 60);
      const seconds = diff % 60;

      setTimeLeft({ hours, minutes, seconds });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [nextPrayer?.targetDate]);

  if (!nextPrayer) {
    return null;
  }

  const formatDigit = (num: number) => num.toString().padStart(2, '0');

  return (
    <div className="relative overflow-hidden rounded-2xl bg-[#064E3B] text-white p-6 sm:p-8 shadow-md border border-[#04382A]">
      
      {/* Background Decorative Mosque / Pattern overlay */}
      <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none select-none text-9xl">
        🕌
      </div>

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        
        {/* Left Side: Prayer Name & Target Time */}
        <div>
          <div className="flex items-center space-x-2 text-emerald-300 font-bold text-xs uppercase tracking-[0.2em]">
            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
            <span>Waktu Sholat Berikutnya</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-black text-white mt-2 tracking-tight flex items-center gap-3">
            <span>{nextPrayer.name}</span>
            <span className="text-white font-mono text-2xl sm:text-3xl font-extrabold bg-[#04382A] px-3.5 py-1 rounded-xl border border-emerald-800">
              {nextPrayer.timeStr}
            </span>
          </h2>

          <p className="text-xs sm:text-sm text-emerald-100/90 mt-2 flex items-center gap-2 font-medium">
            <Clock className="w-4 h-4 text-emerald-300 shrink-0" />
            <span>Pengingat Adzan otomatis dikirim saat masuk waktu</span>
          </p>
        </div>

        {/* Center/Right Side: Countdown Ticker */}
        <div className="flex flex-col items-start md:items-end">
          <span className="text-xs text-emerald-200 font-bold mb-2 uppercase tracking-[0.2em]">
            Hitung Mundur Adzan
          </span>

          <div className="flex items-center space-x-2 font-mono">
            {/* Hours */}
            <div className="bg-[#04382A] border border-emerald-800 rounded-xl px-4 py-2.5 text-center min-w-[66px] shadow-sm">
              <span className="block text-2xl sm:text-3xl font-extrabold text-white">
                {formatDigit(timeLeft.hours)}
              </span>
              <span className="text-[10px] uppercase font-sans tracking-[0.15em] text-emerald-300 font-bold">
                Jam
              </span>
            </div>

            <span className="text-2xl font-bold text-emerald-300 animate-pulse">:</span>

            {/* Minutes */}
            <div className="bg-[#04382A] border border-emerald-800 rounded-xl px-4 py-2.5 text-center min-w-[66px] shadow-sm">
              <span className="block text-2xl sm:text-3xl font-extrabold text-white">
                {formatDigit(timeLeft.minutes)}
              </span>
              <span className="text-[10px] uppercase font-sans tracking-[0.15em] text-emerald-300 font-bold">
                Menit
              </span>
            </div>

            <span className="text-2xl font-bold text-emerald-300 animate-pulse">:</span>

            {/* Seconds */}
            <div className="bg-[#04382A] border border-emerald-800 rounded-xl px-4 py-2.5 text-center min-w-[66px] shadow-sm">
              <span className="block text-2xl sm:text-3xl font-extrabold text-amber-300">
                {formatDigit(timeLeft.seconds)}
              </span>
              <span className="text-[10px] uppercase font-sans tracking-[0.15em] text-amber-200 font-bold">
                Detik
              </span>
            </div>
          </div>

          {/* Audio Quick Test Controls */}
          <div className="flex items-center space-x-3 mt-4">
            <button
              onClick={onToggleSound}
              className={`flex items-center space-x-1.5 text-xs px-3.5 py-1.5 rounded-lg border font-bold uppercase tracking-wider transition-all ${
                isNotificationEnabled
                  ? 'bg-emerald-500 text-slate-950 border-emerald-300 hover:bg-emerald-400'
                  : 'bg-rose-950/90 text-rose-200 border-rose-800 hover:bg-rose-900'
              }`}
            >
              {isNotificationEnabled ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-slate-950" />
                  <span>Notifikasi Adzan Aktif</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-rose-400" />
                  <span>Suara Adzan Senyap</span>
                </>
              )}
            </button>

            <button
              onClick={onTestSound}
              className="text-xs bg-amber-400 text-slate-950 hover:bg-amber-300 px-3.5 py-1.5 rounded-lg font-bold uppercase tracking-wider transition-all active:scale-95 shadow-sm"
            >
              Tes Suara
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
