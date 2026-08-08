import React from 'react';
import { MapPin, Navigation, Search, CheckCircle2, AlertTriangle, Crosshair } from 'lucide-react';
import { LocationState } from '../types';

interface LocationCardProps {
  location: LocationState;
  onRefreshGPS: () => void;
  onOpenSearch: () => void;
  calcMethodName: string;
}

export const LocationCard: React.FC<LocationCardProps> = ({
  location,
  onRefreshGPS,
  onOpenSearch,
  calcMethodName,
}) => {
  return (
    <div className="bg-[#F8F5F2] rounded-2xl p-5 sm:p-6 border border-[#E5E1DA] text-[#1A1A1A] relative overflow-hidden shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Left Section: Main Location Info */}
        <div className="flex items-start space-x-4">
          <div className="w-12 h-12 rounded-full bg-[#064E3B] text-white flex items-center justify-center shrink-0 border border-emerald-900 shadow-sm mt-0.5">
            <MapPin className="w-5 h-5 text-emerald-200" />
          </div>

          <div>
            <div className="flex items-center flex-wrap gap-2">
              <span className="text-xs font-bold text-[#064E3B] uppercase tracking-[0.2em]">
                Lokasi Pengguna Sesuai GPS
              </span>
              {location.isGPS ? (
                <span className="inline-flex items-center gap-1 text-[10px] bg-[#064E3B] text-white px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                  <CheckCircle2 className="w-3 h-3 text-emerald-300" /> GPS Presisi Aktif
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[10px] bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider border border-amber-300">
                  <AlertTriangle className="w-3 h-3 text-amber-700" /> Lokasi Manual / Pilihan
                </span>
              )}
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1A1A1A] mt-1 tracking-tight">
              {location.city || 'Memuat Lokasi...'}
            </h2>

            <p className="text-xs sm:text-sm text-gray-600 mt-0.5 font-medium">
              {location.formattedAddress}
            </p>

            {/* Coordinates & Accuracy Details */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500 mt-3 pt-2.5 border-t border-[#E5E1DA]">
              <div className="flex items-center gap-1 font-mono text-[11px] text-gray-700 font-semibold">
                <Navigation className="w-3 h-3 text-[#064E3B] rotate-45" />
                <span>Lat: {location.latitude.toFixed(5)}°</span>
                <span className="text-gray-300">•</span>
                <span>Long: {location.longitude.toFixed(5)}°</span>
              </div>

              {location.accuracy && (
                <div className="flex items-center gap-1 text-[11px] text-[#064E3B] font-bold">
                  <Crosshair className="w-3 h-3 text-[#064E3B]" />
                  <span>Akurasi: ± {Math.round(location.accuracy)} m</span>
                </div>
              )}

              <div className="text-[11px] text-gray-600 uppercase font-semibold tracking-wider">
                Metode: <strong className="text-[#064E3B]">{calcMethodName}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Right Section: Location Action Buttons */}
        <div className="flex items-center space-x-2 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-[#E5E1DA]">
          <button
            onClick={onRefreshGPS}
            disabled={location.loading}
            className="flex-1 md:flex-initial flex items-center justify-center space-x-2 bg-white hover:bg-[#F2F0ED] text-[#064E3B] font-bold text-xs uppercase tracking-wider px-4 py-2.5 rounded-xl border border-[#E5E1DA] transition-all active:scale-95 disabled:opacity-60 shadow-sm"
          >
            <Crosshair className={`w-3.5 h-3.5 text-[#064E3B] ${location.loading ? 'animate-spin' : ''}`} />
            <span>Deteksi Ulang GPS</span>
          </button>

          <button
            onClick={onOpenSearch}
            className="flex-1 md:flex-initial flex items-center justify-center space-x-2 bg-[#064E3B] hover:bg-[#04382a] text-white font-bold text-xs uppercase tracking-wider px-4 py-2.5 rounded-xl transition-all shadow-sm active:scale-95"
          >
            <Search className="w-3.5 h-3.5 text-emerald-300" />
            <span>Cari Kota Lain</span>
          </button>
        </div>

      </div>

      {location.error && (
        <div className="mt-3 p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{location.error}</span>
        </div>
      )}
    </div>
  );
};
