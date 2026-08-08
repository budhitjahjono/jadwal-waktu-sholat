import React from 'react';
import { Bell, BellOff, CheckCircle2, Clock, Info } from 'lucide-react';
import { PrayerId, PrayerTimesData, NotificationSettings } from '../types';
import { getPrayerDetails } from '../utils/prayerCalc';

interface PrayerListProps {
  prayerData: PrayerTimesData | null;
  settings: NotificationSettings;
  onTogglePrayerNotification: (prayerId: PrayerId) => void;
}

export const PrayerList: React.FC<PrayerListProps> = ({
  prayerData,
  settings,
  onTogglePrayerNotification,
}) => {
  if (!prayerData) return null;

  const prayersOrder: PrayerId[] = ['imsak', 'fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  const now = new Date();

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xl font-extrabold text-[#1A1A1A] flex items-center gap-2">
            <span>Jadwal Sholat Hari Ini</span>
            <span className="text-xs bg-[#064E3B] text-white px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
              7 Waktu
            </span>
          </h3>
          <p className="text-xs text-gray-500 font-medium mt-0.5">
            Dihitung otomatis sesuai latitude & longitude posisi Anda saat ini
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {prayersOrder.map((id) => {
          const details = getPrayerDetails(id);
          const timeStr = prayerData[id];
          const rawDate = prayerData.rawDates[id];
          
          const isNext = prayerData.nextPrayer?.id === id;
          const isNotificationOn = settings.prayerToggles[id] !== false;

          // Check if passed today
          const isPassed = rawDate < now && !isNext;

          return (
            <div
              key={id}
              className={`relative rounded-2xl p-5 transition-all duration-200 border ${
                isNext
                  ? 'bg-[#064E3B] text-white border-[#04382A] shadow-md ring-2 ring-emerald-600/30'
                  : isPassed
                  ? 'bg-[#F2F0ED] text-gray-600 border-[#E5E1DA] opacity-85'
                  : 'bg-[#F8F5F2] text-[#1A1A1A] border-[#E5E1DA] hover:border-[#064E3B] shadow-sm'
              }`}
            >
              {/* Top Row: Name + Arabic + Notification Toggle */}
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center space-x-2">
                    <h4 className={`font-extrabold text-base sm:text-lg tracking-tight ${isNext ? 'text-white' : 'text-[#1A1A1A]'}`}>
                      {details.name}
                    </h4>
                    <span className={`font-serif text-sm font-semibold ${isNext ? 'text-emerald-200' : 'text-[#064E3B]'}`}>
                      {details.arabic}
                    </span>
                  </div>

                  <p className={`text-[11px] line-clamp-1 mt-0.5 ${isNext ? 'text-emerald-100/80' : 'text-gray-500'}`} title={details.desc}>
                    {details.desc}
                  </p>
                </div>

                {/* Notification Bell Button */}
                {id !== 'sunrise' ? (
                  <button
                    onClick={() => onTogglePrayerNotification(id)}
                    className={`p-2 rounded-xl transition-all active:scale-95 ${
                      isNext
                        ? isNotificationOn
                          ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                          : 'bg-[#04382A] text-emerald-300 border border-emerald-700'
                        : isNotificationOn
                        ? 'bg-[#064E3B] text-white hover:bg-[#04382A]'
                        : 'bg-gray-200 text-gray-400 hover:bg-gray-300'
                    }`}
                    title={isNotificationOn ? `Notifikasi Adzan ${details.name} Aktif` : `Notifikasi Adzan ${details.name} Senyap`}
                  >
                    {isNotificationOn ? (
                      <Bell className="w-4 h-4 fill-current" />
                    ) : (
                      <BellOff className="w-4 h-4 text-gray-400" />
                    )}
                  </button>
                ) : (
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-lg ${isNext ? 'bg-[#04382A] text-emerald-200' : 'bg-[#E5E1DA] text-gray-600'}`}>
                    Syuruq
                  </span>
                )}
              </div>

              {/* Bottom Row: Exact Calculated Time + Status Badge */}
              <div className={`flex items-baseline justify-between mt-4 pt-3 border-t ${isNext ? 'border-emerald-800/80' : 'border-[#E5E1DA]'}`}>
                <span className={`text-2xl sm:text-3xl font-black font-mono tracking-tight ${
                  isNext ? 'text-white' : 'text-[#1A1A1A]'
                }`}>
                  {timeStr}
                </span>

                <div>
                  {isNext ? (
                    <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-400 text-slate-950 px-2.5 py-1 rounded-full font-black uppercase tracking-wider shadow-sm animate-pulse">
                      <Clock className="w-3 h-3 text-slate-950" /> Berikutnya
                    </span>
                  ) : isPassed ? (
                    <span className="inline-flex items-center gap-1 text-[10px] bg-[#E5E1DA] text-gray-600 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                      <CheckCircle2 className="w-3 h-3 text-gray-500" /> Selesai
                    </span>
                  ) : (
                    <span className="text-[10px] bg-emerald-100 text-[#064E3B] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider border border-emerald-300">
                      Mendatang
                    </span>
                  )}
                </div>
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
};
