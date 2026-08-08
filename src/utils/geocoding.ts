import { LocationState, SearchCity } from '../types';

// Preset popular Indonesian cities with accurate coordinates
export const POPULAR_CITIES: SearchCity[] = [
  { name: 'Jakarta Pusat', province: 'DKI Jakarta', lat: -6.1805, lng: 106.8284 },
  { name: 'Surabaya', province: 'Jawa Timur', lat: -7.2575, lng: 112.7521 },
  { name: 'Bandung', province: 'Jawa Barat', lat: -6.9175, lng: 107.6191 },
  { name: 'Medan', province: 'Sumatera Utara', lat: 3.5952, lng: 98.6722 },
  { name: 'Semarang', province: 'Jawa Tengah', lat: -6.9667, lng: 110.4167 },
  { name: 'Makassar', province: 'Sulawesi Selatan', lat: -5.1477, lng: 119.4327 },
  { name: 'Yogyakarta', province: 'D.I. Yogyakarta', lat: -7.7956, lng: 110.3695 },
  { name: 'Palembang', province: 'Sumatera Selatan', lat: -2.9761, lng: 104.7754 },
  { name: 'Denpasar', province: 'Bali', lat: -8.6705, lng: 115.2126 },
  { name: 'Banda Aceh', province: 'Aceh', lat: 5.5483, lng: 95.3238 },
  { name: 'Malang', province: 'Jawa Timur', lat: -7.9666, lng: 112.6326 },
  { name: 'Balikpapan', province: 'Kalimantan Timur', lat: -1.2379, lng: 116.8529 },
  { name: 'Pontianak', province: 'Kalimantan Barat', lat: -0.0263, lng: 109.3425 },
  { name: 'Manado', province: 'Sulawesi Utara', lat: 1.4748, lng: 124.8428 },
  { name: 'Pekanbaru', province: 'Riau', lat: 0.5071, lng: 101.4478 },
  { name: 'Jayapura', province: 'Papua', lat: -2.5489, lng: 140.7183 },
  { name: 'Mataram', province: 'Nusa Tenggara Barat', lat: -8.5833, lng: 116.1167 },
  { name: 'Batam', province: 'Kepulauan Riau', lat: 1.1301, lng: 104.0529 },
];

/**
 * Reverse geocode latitude/longitude to detailed location name using Nominatim & Aladhan fallback
 */
export async function reverseGeocode(lat: number, lng: number): Promise<{
  city: string;
  subdistrict?: string;
  province?: string;
  country: string;
  formattedAddress: string;
}> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=14&addressdetails=1`,
      {
        headers: {
          'Accept-Language': 'id-ID,id;q=0.9,en;q=0.8',
          'User-Agent': 'JadwalSholatApp/1.0',
        },
      }
    );

    if (response.ok) {
      const data = await response.json();
      const addr = data.address || {};

      const city =
        addr.city ||
        addr.regency ||
        addr.town ||
        addr.city_district ||
        addr.municipality ||
        addr.county ||
        'Lokasi Saya';

      const subdistrict = addr.suburb || addr.village || addr.neighbourhood || addr.district || '';
      const province = addr.state || addr.region || '';
      const country = addr.country || 'Indonesia';

      const parts = [subdistrict, city, province].filter(Boolean);
      const formattedAddress = parts.join(', ') || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;

      return {
        city,
        subdistrict,
        province,
        country,
        formattedAddress,
      };
    }
  } catch (err) {
    console.warn('Nominatim reverse geocode error, using fallback:', err);
  }

  // Fallback if network/cors error
  return {
    city: 'Lokasi Presisi GPS',
    country: 'Indonesia',
    formattedAddress: `Kordinat: ${lat.toFixed(4)}, ${lng.toFixed(4)}`,
  };
}

/**
 * Get current browser GPS location with high accuracy
 */
export function getCurrentGPSLocation(): Promise<{
  lat: number;
  lng: number;
  accuracy: number;
}> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Fitur Geolocation tidak didukung oleh peramban ini.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });
      },
      (error) => {
        let msg = 'Gagal mengambil lokasi GPS.';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            msg = 'Izin lokasi ditolak oleh pengguna. Silakan izinkan lokasi atau pilih kota secara manual.';
            break;
          case error.POSITION_UNAVAILABLE:
            msg = 'Sinyal lokasi/GPS tidak tersedia.';
            break;
          case error.TIMEOUT:
            msg = 'Waktu permintaan lokasi habis.';
            break;
        }
        reject(new Error(msg));
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 10000,
      }
    );
  });
}

/**
 * Search locations by query string using Nominatim API
 */
export async function searchLocations(query: string): Promise<SearchCity[]> {
  if (!query || query.trim().length < 2) return [];

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
      query + ', Indonesia'
    )}&limit=8&addressdetails=1`;

    const res = await fetch(url, {
      headers: {
        'Accept-Language': 'id-ID,id;q=0.9',
        'User-Agent': 'JadwalSholatApp/1.0',
      },
    });

    if (res.ok) {
      const data = await res.json();
      return data.map((item: any) => {
        const addr = item.address || {};
        const name =
          addr.city ||
          addr.regency ||
          addr.town ||
          addr.municipality ||
          item.display_name.split(',')[0];
        const province = addr.state || addr.region || '';
        const district = addr.suburb || addr.district || addr.county || '';

        return {
          name,
          district,
          province,
          lat: parseFloat(item.lat),
          lng: parseFloat(item.lon),
        };
      });
    }
  } catch (e) {
    console.error('Search location error:', e);
  }

  // Filter local popular cities as fallback
  return POPULAR_CITIES.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.province.toLowerCase().includes(query.toLowerCase())
  );
}
