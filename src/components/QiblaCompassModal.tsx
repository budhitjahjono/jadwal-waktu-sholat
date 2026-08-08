import React, { useState, useEffect } from 'react';
import { Compass, X, Navigation, AlertCircle, RefreshCw } from 'lucide-react';
import { calculateQibla } from '../utils/prayerCalc';

interface QiblaCompassModalProps {
  isOpen: boolean;
  onClose: () => void;
  lat: number;
  lng: number;
  cityName: string;
}

export const QiblaCompassModal: React.FC<QiblaCompassModalProps> = ({
  isOpen,
  onClose,
  lat,
  lng,
  cityName,
}) => {
  const [heading, setHeading] = useState<number | null>(null);
  const [isSensorAvailable, setIsSensorAvailable] = useState<boolean>(true);
  const [manualHeading, setManualHeading] = useState<number>(0);

  const qiblaData = calculateQibla(lat, lng);

  useEffect(() => {
    if (!isOpen) return;

    const handleOrientation = (e: any) => {
      let compassHeading: number | null = null;

      if (e.webkitCompassHeading !== undefined) {
        // iOS WebKit compass heading
        compassHeading = e.webkitCompassHeading;
      } else if (e.alpha !== null) {
        // Android / standard orientation
        compassHeading = 360 - e.alpha;
      }

      if (compassHeading !== null) {
        setHeading(Math.round(compassHeading));
      }
    };

    if (window.DeviceOrientationEvent) {
      window.addEventListener('deviceorientation', handleOrientation, true);
    } else {
      setIsSensorAvailable(false);
    }

    return () => {
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const currentCompass = heading !== null ? heading : manualHeading;
  // Calculate relative angle to Kaaba
  const relativeDegree = (qiblaData.qiblaDegree - currentCompass + 360) % 360;
  const isFacingQibla = Math.abs(relativeDegree) < 5 || Math.abs(relativeDegree - 360) < 5;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-emerald-100 relative overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
              <Compass className="w-5 h-5 text-emerald-700" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-lg">Arah Kompas Kiblat</h3>
              <p className="text-xs text-slate-500">
                Dari {cityName} ({lat.toFixed(3)}°, {lng.toFixed(3)}°)
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Qibla Direction Summary */}
        <div className="my-5 p-4 rounded-2xl bg-emerald-950 text-white text-center relative overflow-hidden">
          <div className="text-xs text-emerald-300 uppercase tracking-widest font-semibold">
            Derajat Arah Kaabah Makkah
          </div>
          <div className="text-4xl font-extrabold font-mono text-emerald-400 mt-1">
            {qiblaData.qiblaDegree}° <span className="text-xl font-sans text-emerald-200">Barat Laut (NW)</span>
          </div>
          <div className="text-xs text-emerald-200/80 mt-1">
            Jarak ke Masjidil Haram: <strong>{qiblaData.distanceKm.toLocaleString('id-ID')} KM</strong>
          </div>
        </div>

        {/* Compass Visual Dial */}
        <div className="flex flex-col items-center justify-center py-4">
          <div className="relative w-64 h-64 rounded-full border-4 border-slate-200 shadow-inner flex items-center justify-center bg-slate-50">
            
            {/* Compass Rose Ring */}
            <div
              className="absolute inset-0 rounded-full flex items-center justify-center transition-transform duration-300 ease-out"
              style={{ transform: `rotate(${-currentCompass}deg)` }}
            >
              {/* North Marker */}
              <span className="absolute top-2 font-bold text-rose-600 text-sm font-mono">U</span>
              {/* East Marker */}
              <span className="absolute right-3 font-bold text-slate-400 text-sm font-mono">T</span>
              {/* South Marker */}
              <span className="absolute bottom-2 font-bold text-slate-400 text-sm font-mono">S</span>
              {/* West Marker */}
              <span className="absolute left-3 font-bold text-slate-400 text-sm font-mono">B</span>

              {/* Kaaba Target Needle */}
              <div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-28 origin-center pointer-events-none"
                style={{ transform: `rotate(${qiblaData.qiblaDegree}deg)` }}
              >
                <div className="w-8 h-8 bg-emerald-700 border-2 border-amber-300 rounded-lg flex items-center justify-center text-white text-xs font-bold shadow-md mx-auto -mt-4">
                  🕋
                </div>
              </div>
            </div>

            {/* Center Pointer */}
            <div className={`w-16 h-16 rounded-full border-2 flex items-center justify-center transition-all z-10 shadow-md ${
              isFacingQibla
                ? 'bg-emerald-600 border-emerald-400 text-white animate-pulse'
                : 'bg-white border-slate-300 text-slate-700'
            }`}>
              <Navigation
                className="w-8 h-8 transition-transform duration-300"
                style={{ transform: `rotate(${relativeDegree}deg)` }}
              />
            </div>

          </div>

          {/* Facing Qibla Status Badge */}
          <div className="mt-4">
            {isFacingQibla ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-emerald-100 text-emerald-800 px-4 py-2 rounded-full border border-emerald-300 shadow-sm animate-bounce">
                ✅ Perangkat Tepat Mengarah ke Kiblat!
              </span>
            ) : (
              <span className="text-xs text-slate-600 bg-slate-100 px-3 py-1.5 rounded-full">
                Putar perangkat hingga panah mengarah ke ikon Kaabah 🕋
              </span>
            )}
          </div>
        </div>

        {/* Manual Dial Fallback if orientation sensor unavailable */}
        {heading === null && (
          <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-800">
            <div className="flex items-center gap-1.5 font-bold mb-1">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              <span>Sensor Gyro Perangkat Tidak Terdeteksi</span>
            </div>
            <p className="text-[11px] text-amber-700">
              Gunakan kompas fisik / HP dan arahkan ke sudut <strong>{qiblaData.qiblaDegree}°</strong> dari Utara Sejati. Anda juga dapat memutar dial di bawah ini secara manual:
            </p>
            <input
              type="range"
              min="0"
              max="359"
              value={manualHeading}
              onChange={(e) => setManualHeading(Number(e.target.value))}
              className="w-full mt-2 accent-emerald-600"
            />
          </div>
        )}

        <div className="mt-5 text-center">
          <button
            onClick={onClose}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-3 rounded-xl transition-all shadow-md active:scale-95"
          >
            Tutup Kompas Kiblat
          </button>
        </div>

      </div>
    </div>
  );
};
