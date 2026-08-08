import React, { useState, useMemo } from 'react';
import { Calendar, X, Printer, ChevronLeft, ChevronRight } from 'lucide-react';
import { NotificationSettings, PrayerTimesData } from '../types';
import { calculatePrayerTimes } from '../utils/prayerCalc';

interface MonthlyScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  lat: number;
  lng: number;
  cityName: string;
  settings: NotificationSettings;
}

export const MonthlyScheduleModal: React.FC<MonthlyScheduleModalProps> = ({
  isOpen,
  onClose,
  lat,
  lng,
  cityName,
  settings,
}) => {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());

  const monthYearStr = useMemo(() => {
    return currentDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  }, [currentDate]);

  // Generate 28-31 days for current selected month
  const monthlyData = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const list: {
      dayNum: number;
      dateStr: string;
      hijriStr: string;
      times: PrayerTimesData;
    }[] = [];

    for (let d = 1; d <= daysInMonth; d++) {
      const dayDate = new Date(year, month, d);
      const times = calculatePrayerTimes(lat, lng, dayDate, settings);

      const dateStr = dayDate.toLocaleDateString('id-ID', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      });

      list.push({
        dayNum: d,
        dateStr,
        hijriStr: `${times.hijriDate.day} ${times.hijriDate.month.id}`,
        times,
      });
    }

    return list;
  }, [currentDate, lat, lng, settings]);

  if (!isOpen) return null;

  const handlePrevMonth = () => {
    const d = new Date(currentDate);
    d.setMonth(d.getMonth() - 1);
    setCurrentDate(d);
  };

  const handleNextMonth = () => {
    const d = new Date(currentDate);
    d.setMonth(d.getMonth() + 1);
    setCurrentDate(d);
  };

  const handlePrint = () => {
    window.print();
  };

  const todayNum = new Date().getDate();
  const isCurrentMonth =
    new Date().getMonth() === currentDate.getMonth() &&
    new Date().getFullYear() === currentDate.getFullYear();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/80 backdrop-blur-sm animate-fadeIn print:p-0 print:bg-white print:static">
      <div className="bg-white rounded-3xl max-w-4xl w-full p-4 sm:p-6 shadow-2xl border border-emerald-100 relative max-h-[90vh] overflow-y-auto print:max-h-none print:shadow-none print:border-none print:w-full">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 print:hidden">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
              <Calendar className="w-5 h-5 text-emerald-700" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-lg">Jadwal Sholat Bulanan</h3>
              <p className="text-xs text-slate-500">
                Wilayah: <strong>{cityName}</strong> ({lat.toFixed(3)}°, {lng.toFixed(3)}°)
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="flex items-center space-x-1.5 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-3 py-2 rounded-xl transition-all"
              title="Cetak Jadwal"
            >
              <Printer className="w-4 h-4 text-slate-600" />
              <span className="hidden sm:inline">Cetak / PDF</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Month Navigation */}
        <div className="flex items-center justify-between my-4 bg-slate-50 p-3 rounded-2xl border border-slate-200">
          <button
            onClick={handlePrevMonth}
            className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-700 transition-all font-medium text-xs flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" /> Bulan Lalu
          </button>

          <span className="font-bold text-slate-900 text-sm sm:text-base capitalize">
            {monthYearStr}
          </span>

          <button
            onClick={handleNextMonth}
            className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-700 transition-all font-medium text-xs flex items-center gap-1"
          >
            Bulan Depan <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Print Header */}
        <div className="hidden print:block mb-4 text-center border-b pb-3">
          <h1 className="text-2xl font-bold">Jadwal Sholat {cityName}</h1>
          <p className="text-sm text-gray-600">Periode: {monthYearStr}</p>
        </div>

        {/* Table Schedule */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-xs text-left">
            <thead className="bg-emerald-900 text-emerald-100 font-bold uppercase text-[11px] tracking-wider">
              <tr>
                <th className="p-3 text-center">Tgl</th>
                <th className="p-3">Hari</th>
                <th className="p-3">Hijriah</th>
                <th className="p-3">Imsak</th>
                <th className="p-3">Subuh</th>
                <th className="p-3">Terbit</th>
                <th className="p-3">Dzuhur</th>
                <th className="p-3">Ashar</th>
                <th className="p-3">Maghrib</th>
                <th className="p-3">Isya</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {monthlyData.map((row) => {
                const isToday = isCurrentMonth && row.dayNum === todayNum;
                return (
                  <tr
                    key={row.dayNum}
                    className={`transition-colors hover:bg-emerald-50/50 ${
                      isToday ? 'bg-emerald-100/80 font-bold text-emerald-950' : 'text-slate-800'
                    }`}
                  >
                    <td className="p-2.5 text-center font-bold font-sans">{row.dayNum}</td>
                    <td className="p-2.5 font-sans font-medium">{row.dateStr}</td>
                    <td className="p-2.5 font-sans text-slate-500 text-[11px]">{row.hijriStr}</td>
                    <td className="p-2.5 text-slate-600">{row.times.imsak}</td>
                    <td className="p-2.5 font-bold text-emerald-900">{row.times.fajr}</td>
                    <td className="p-2.5 text-slate-500">{row.times.sunrise}</td>
                    <td className="p-2.5 font-bold text-emerald-900">{row.times.dhuhr}</td>
                    <td className="p-2.5 font-bold text-emerald-900">{row.times.asr}</td>
                    <td className="p-2.5 font-bold text-emerald-900">{row.times.maghrib}</td>
                    <td className="p-2.5 font-bold text-emerald-900">{row.times.isha}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-4 text-center print:hidden">
          <button
            onClick={onClose}
            className="bg-slate-900 hover:bg-slate-800 text-white font-semibold px-6 py-2.5 rounded-xl text-xs transition-all shadow-md active:scale-95"
          >
            Tutup Jadwal
          </button>
        </div>

      </div>
    </div>
  );
};
