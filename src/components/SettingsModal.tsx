import React, { useState } from 'react';
import { X, Volume2, Bell, Clock, Sliders, Check, Play, Square, RefreshCcw } from 'lucide-react';
import { NotificationSettings, AdhanSoundType, PrayerId } from '../types';
import { playAdhanSound, stopAudio, isAudioPlaying } from '../utils/audioPlayer';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: NotificationSettings;
  onUpdateSettings: (newSettings: Partial<NotificationSettings>) => void;
  onRequestBrowserNotification: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onRequestBrowserNotification,
}) => {
  const [isPlayingTest, setIsPlayingTest] = useState(false);

  if (!isOpen) return null;

  const handleTestAudio = () => {
    if (isPlayingTest || isAudioPlaying()) {
      stopAudio();
      setIsPlayingTest(false);
    } else {
      setIsPlayingTest(true);
      playAdhanSound(settings.soundType, settings.volume, () => {
        setIsPlayingTest(false);
      });
    }
  };

  const handleOffsetChange = (prayerId: PrayerId, delta: number) => {
    const current = settings.prayerOffsets[prayerId] || 0;
    const updated = current + delta;
    onUpdateSettings({
      prayerOffsets: {
        ...settings.prayerOffsets,
        [prayerId]: updated,
      },
    });
  };

  const prayerNames: { id: PrayerId; name: string }[] = [
    { id: 'imsak', name: 'Imsak' },
    { id: 'fajr', name: 'Subuh' },
    { id: 'dhuhr', name: 'Dzuhur' },
    { id: 'asr', name: 'Ashar' },
    { id: 'maghrib', name: 'Maghrib' },
    { id: 'isha', name: 'Isya' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-emerald-100 relative max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 sticky top-0 bg-white z-10 pt-1">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
              <Sliders className="w-5 h-5 text-emerald-700" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-lg">Pengaturan Adzan & Jadwal</h3>
              <p className="text-xs text-slate-500">
                Sesuaikan suara adzan, notifikasi, offset menit, dan metode perhitungan
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              stopAudio();
              setIsPlayingTest(false);
              onClose();
            }}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6 mt-5">

          {/* 1. Main Adhan Notification Switch */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className={`p-2.5 rounded-xl ${settings.enabled ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Notifikasi Adzan Otomatis</h4>
                <p className="text-xs text-slate-500">Bunyikan pengingat adzan saat masuk waktu sholat</p>
              </div>
            </div>

            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.enabled}
                onChange={(e) => {
                  onUpdateSettings({ enabled: e.target.checked });
                  if (e.target.checked) onRequestBrowserNotification();
                }}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
            </label>
          </div>

          {/* 2. Audio Voice Selection & Test Player */}
          <div>
            <h4 className="font-bold text-slate-900 text-sm mb-2 flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-emerald-600" />
              <span>Pilihan Suara Adzan</span>
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {[
                { id: 'makkah', label: 'Adzan Makkah' },
                { id: 'madinah', label: 'Adzan Madinah' },
                { id: 'merdu', label: 'Adzan Merdu' },
                { id: 'soft_takbir', label: 'Takbir Singkat' },
                { id: 'synth_chime', label: 'Nada Islamik (Synth)' },
                { id: 'beep', label: 'Bip Sederhana' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => {
                    onUpdateSettings({ soundType: opt.id as AdhanSoundType });
                    stopAudio();
                    setIsPlayingTest(false);
                  }}
                  className={`p-3 rounded-xl border text-xs font-semibold text-left transition-all ${
                    settings.soundType === opt.id
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900 ring-1 ring-emerald-500'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span>{opt.label}</span>
                    {settings.soundType === opt.id && (
                      <Check className="w-4 h-4 text-emerald-600" />
                    )}
                  </div>
                </button>
              ))}
            </div>

            {/* Test Audio & Volume Control */}
            <div className="mt-3 p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <button
                onClick={handleTestAudio}
                className={`flex items-center space-x-2 text-xs font-bold px-4 py-2.5 rounded-xl transition-all shadow-sm active:scale-95 ${
                  isPlayingTest
                    ? 'bg-rose-600 text-white hover:bg-rose-500'
                    : 'bg-emerald-700 text-white hover:bg-emerald-600'
                }`}
              >
                {isPlayingTest ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-white" />
                    <span>Hentikan Tes Audio</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>Tes Putar Suara ({settings.soundType})</span>
                  </>
                )}
              </button>

              <div className="flex items-center space-x-3 text-xs text-slate-600">
                <span>Volume:</span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={settings.volume}
                  onChange={(e) => onUpdateSettings({ volume: parseFloat(e.target.value) })}
                  className="w-24 accent-emerald-600"
                />
                <span className="font-mono font-bold w-8">{Math.round(settings.volume * 100)}%</span>
              </div>
            </div>
          </div>

          {/* 3. Pre-Adhan Reminder */}
          <div>
            <h4 className="font-bold text-slate-900 text-sm mb-2 flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-600" />
              <span>Pengingat Sebelum Adzan</span>
            </h4>

            <div className="grid grid-cols-4 gap-2">
              {[
                { min: 0, label: 'Matikan' },
                { min: 5, label: '5 Menit' },
                { min: 10, label: '10 Menit' },
                { min: 15, label: '15 Menit' },
              ].map((p) => (
                <button
                  key={p.min}
                  onClick={() => onUpdateSettings({ preAdhanMinutes: p.min })}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold text-center transition-all ${
                    settings.preAdhanMinutes === p.min
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* 4. Minute Corrections (Offsets) */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-bold text-slate-900 text-sm">
                Koreksi Menit Sholat (Offset Pas)
              </h4>
              <button
                onClick={() => onUpdateSettings({ prayerOffsets: { imsak: 0, fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 } })}
                className="text-[11px] text-emerald-700 hover:underline flex items-center gap-1 font-medium"
              >
                <RefreshCcw className="w-3 h-3" /> Reset
              </button>
            </div>

            <p className="text-xs text-slate-500 mb-2">
              Sesuaikan menit jika ingin menyelaraskan jadwal dengan jam masjid lokal Anda (+/- 5 menit)
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {prayerNames.map((p) => {
                const offset = settings.prayerOffsets[p.id] || 0;
                return (
                  <div key={p.id} className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">{p.name}</span>
                    <div className="flex items-center space-x-1 font-mono">
                      <button
                        onClick={() => handleOffsetChange(p.id, -1)}
                        className="w-6 h-6 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold flex items-center justify-center active:scale-95"
                      >
                        -
                      </button>
                      <span className="text-xs font-bold w-8 text-center">
                        {offset > 0 ? `+${offset}` : offset}m
                      </span>
                      <button
                        onClick={() => handleOffsetChange(p.id, 1)}
                        className="w-6 h-6 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold flex items-center justify-center active:scale-95"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 5. Calculation Method */}
          <div>
            <h4 className="font-bold text-slate-900 text-sm mb-2">Metode Perhitungan</h4>
            <select
              value={settings.calcMethod}
              onChange={(e) => onUpdateSettings({ calcMethod: e.target.value as any })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="kemenag">Kemenag RI (Kementerian Agama RI - Subuh 20°, Isya 18°)</option>
              <option value="singapore">MABIMS / Singapore / Malaysia (Subuh 20°, Isya 18°)</option>
              <option value="mwl">Muslim World League (MWL - Subuh 18°, Isya 17°)</option>
              <option value="makkah">Umm Al-Qura University, Makkah</option>
              <option value="egypt">Egyptian General Authority of Survey</option>
              <option value="karachi">University of Islamic Sciences, Karachi</option>
              <option value="isna">ISNA (Islamic Society of North America)</option>
            </select>
          </div>

        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
          <button
            onClick={() => {
              stopAudio();
              setIsPlayingTest(false);
              onClose();
            }}
            className="bg-emerald-800 hover:bg-emerald-700 text-white font-bold px-6 py-2.5 rounded-xl text-xs transition-all shadow-md active:scale-95"
          >
            Simpan & Tutup
          </button>
        </div>

      </div>
    </div>
  );
};
