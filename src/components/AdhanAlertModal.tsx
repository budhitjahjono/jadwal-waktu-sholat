import React from 'react';
import { Volume2, VolumeX, Sparkles } from 'lucide-react';
import { stopAudio } from '../utils/audioPlayer';

interface AdhanAlertModalProps {
  isOpen: boolean;
  prayerName: string;
  timeStr: string;
  isPreAlert: boolean;
  onClose: () => void;
}

export const AdhanAlertModal: React.FC<AdhanAlertModalProps> = ({
  isOpen,
  prayerName,
  timeStr,
  isPreAlert,
  onClose,
}) => {
  if (!isOpen) return null;

  const handleStopAndClose = () => {
    stopAudio();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/85 backdrop-blur-md animate-fadeIn">
      <div className="bg-gradient-to-b from-emerald-900 to-slate-950 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-emerald-500/50 text-white text-center relative overflow-hidden">
        
        {/* Glow Effects */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none"></div>

        {/* Top Badge */}
        <div className="inline-flex items-center gap-2 bg-emerald-800/80 text-emerald-200 px-4 py-1.5 rounded-full text-xs font-semibold border border-emerald-600/50 mb-4">
          <Sparkles className="w-4 h-4 text-amber-400 animate-spin" />
          <span>{isPreAlert ? 'Pengingat Persiapan Sholat' : 'Panggilan Sholat (Adzan)'}</span>
        </div>

        {/* Animated Mosque Icon */}
        <div className="w-20 h-20 mx-auto rounded-3xl bg-emerald-800/60 border border-emerald-500/60 flex items-center justify-center text-4xl shadow-inner my-2 animate-bounce">
          🕌
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-3 tracking-tight">
          {isPreAlert
            ? `${prayerName} Dalam Beberapa Menit`
            : `Waktu Sholat ${prayerName} Telah Tiba!`}
        </h2>

        <div className="text-3xl sm:text-4xl font-extrabold font-mono text-emerald-400 my-2">
          {timeStr}
        </div>

        <p className="text-xs sm:text-sm text-emerald-200/80 max-w-sm mx-auto">
          {isPreAlert
            ? `Bersiaplah untuk menunaikan sholat ${prayerName}. Ambil wudhu dan persiapkan diri.`
            : `Hentikan sejenak aktivitas Anda dan tunaikan sholat ${prayerName} secara berjamaah.`}
        </p>

        {/* Audio Sound Wave Animation */}
        <div className="flex items-center justify-center space-x-1.5 my-6">
          <Volume2 className="w-5 h-5 text-emerald-400 animate-pulse" />
          <div className="flex items-center space-x-1">
            <span className="w-1.5 h-6 bg-emerald-400 rounded-full animate-pulse"></span>
            <span className="w-1.5 h-10 bg-emerald-300 rounded-full animate-pulse delay-75"></span>
            <span className="w-1.5 h-8 bg-amber-400 rounded-full animate-pulse delay-150"></span>
            <span className="w-1.5 h-12 bg-emerald-400 rounded-full animate-pulse delay-100"></span>
            <span className="w-1.5 h-6 bg-emerald-300 rounded-full animate-pulse"></span>
          </div>
        </div>

        {/* Doa Setelah Adzan Card */}
        {!isPreAlert && (
          <div className="bg-emerald-950/80 border border-emerald-800/80 rounded-2xl p-4 text-left my-4 max-h-44 overflow-y-auto text-xs space-y-1.5">
            <span className="font-bold text-amber-300 uppercase tracking-wider block text-[10px]">
              Doa Setelah Adzan:
            </span>
            <p className="font-serif text-right text-sm text-emerald-100 leading-relaxed">
              اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلاَةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ
            </p>
            <p className="italic text-emerald-300/80 text-[11px]">
              "Allahumma Rabba hadhihid-da'watit-tammati was-salatil-qa'imati, ati Muhammadanil-wasilata wal-fadhilata, wab'ath-hu maqaman mahmudanilladhi wa'adtah."
            </p>
            <p className="text-emerald-200/90 text-[11px]">
              Ya Allah, Tuhan pemilik panggilan yang sempurna ini dan sholat yang didirikan, berikanlah kepada Nabi Muhammad wasilah dan keutamaan, serta bangkitkanlah beliau di tempat yang terpuji yang telah Engkau janjikan.
            </p>
          </div>
        )}

        {/* Stop Button */}
        <button
          onClick={handleStopAndClose}
          className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3.5 px-6 rounded-2xl transition-all shadow-lg active:scale-95 flex items-center justify-center space-x-2 text-sm"
        >
          <VolumeX className="w-5 h-5" />
          <span>Matikan Suara Adzan & Tutup</span>
        </button>

      </div>
    </div>
  );
};
