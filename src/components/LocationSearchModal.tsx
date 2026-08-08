import React, { useState } from 'react';
import { Search, X, MapPin, Navigation, Crosshair } from 'lucide-react';
import { SearchCity } from '../types';
import { POPULAR_CITIES, searchLocations } from '../utils/geocoding';

interface LocationSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCity: (city: SearchCity) => void;
  onUseGPS: () => void;
}

export const LocationSearchModal: React.FC<LocationSearchModalProps> = ({
  isOpen,
  onClose,
  onSelectCity,
  onUseGPS,
}) => {
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchCity[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  if (!isOpen) return null;

  const handleSearch = async (val: string) => {
    setQuery(val);
    if (val.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    const results = await searchLocations(val);
    setSearchResults(results);
    setIsSearching(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-emerald-100 relative max-h-[85vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
              <MapPin className="w-5 h-5 text-emerald-700" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-lg">Pilih atau Cari Lokasi</h3>
              <p className="text-xs text-slate-500">Cari nama kota, kabupaten, atau kecamatan</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* GPS Auto Button */}
        <div className="my-4">
          <button
            onClick={() => {
              onUseGPS();
              onClose();
            }}
            className="w-full flex items-center justify-center space-x-2 bg-emerald-700 hover:bg-emerald-600 text-white font-bold py-3 px-4 rounded-xl transition-all shadow-sm active:scale-95 text-xs"
          >
            <Crosshair className="w-4 h-4 text-emerald-200" />
            <span>Gunakan Otomatis Lokasi Saya (GPS Presisi)</span>
          </button>
        </div>

        {/* Input Field */}
        <div className="relative mb-4">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="Ketik nama kota (misal: Surabaya, Bandung, Makassar)..."
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
            autoFocus
          />
          {isSearching && (
            <div className="absolute right-3.5 top-3.5 text-xs text-slate-400 animate-spin">
              ⌛
            </div>
          )}
        </div>

        {/* Search Results */}
        {searchResults.length > 0 && (
          <div className="mb-5">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Hasil Pencarian
            </h4>
            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {searchResults.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    onSelectCity(item);
                    onClose();
                  }}
                  className="w-full text-left p-3 rounded-xl hover:bg-emerald-50 border border-slate-100 hover:border-emerald-200 transition-all flex items-center justify-between group"
                >
                  <div>
                    <span className="font-bold text-slate-900 text-xs block group-hover:text-emerald-900">
                      {item.name}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {[item.district, item.province].filter(Boolean).join(', ')}
                    </span>
                  </div>
                  <Navigation className="w-3.5 h-3.5 text-slate-300 group-hover:text-emerald-600 rotate-45" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Popular Cities Quick Chips */}
        <div>
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            Kota Populer Indonesia
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {POPULAR_CITIES.map((city, idx) => (
              <button
                key={idx}
                onClick={() => {
                  onSelectCity(city);
                  onClose();
                }}
                className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 hover:bg-emerald-50 hover:border-emerald-300 text-left transition-all group"
              >
                <span className="font-bold text-slate-800 text-xs block group-hover:text-emerald-900">
                  {city.name}
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">
                  {city.province}
                </span>
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
