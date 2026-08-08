import { Coordinates, CalculationMethod, PrayerTimes, Madhab, HighLatitudeRule } from 'adhan';
import { PrayerId, PrayerTimesData, NotificationSettings, QiblaData } from '../types';

// Kaaba Coordinates in Makkah
const KAABA_LAT = 21.422487;
const KAABA_LNG = 39.826206;

// Indonesian Hijri Month Names
const HIJRI_MONTHS_INDO = [
  'Muharram', 'Safar', 'Rabiul Awal', 'Rabiul Akhir',
  'Jumadil Awal', 'Jumadil Akhir', 'Rajab', 'Sya\'ban',
  'Ramadhan', 'Syawal', 'Dzulqa\'dah', 'Dzulhijjah'
];

/**
 * Formats a Date object to "HH:mm" in 24h format
 */
export function formatTime24(date: Date): string {
  if (isNaN(date.getTime())) return '--:--';
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

/**
 * Get CalculationParameters based on user setting
 */
export function getAdhanParams(method: NotificationSettings['calcMethod'], juristic: NotificationSettings['asrJuristic']) {
  let params;
  switch (method) {
    case 'kemenag':
      // MABIMS / Kemenag RI standard (Fajr: 20°, Isha: 18°)
      params = CalculationMethod.Singapore();
      params.fajrAngle = 20.0;
      params.ishaAngle = 18.0;
      break;
    case 'singapore':
      params = CalculationMethod.Singapore();
      break;
    case 'mwl':
      params = CalculationMethod.MuslimWorldLeague();
      break;
    case 'makkah':
      params = CalculationMethod.UmmAlQura();
      break;
    case 'egypt':
      params = CalculationMethod.Egyptian();
      break;
    case 'karachi':
      params = CalculationMethod.Karachi();
      break;
    case 'isna':
      params = CalculationMethod.NorthAmerica();
      break;
    default:
      params = CalculationMethod.Singapore();
      params.fajrAngle = 20.0;
      params.ishaAngle = 18.0;
      break;
  }

  if (juristic === 'hanafi') {
    params.madhab = Madhab.Hanafi;
  } else {
    params.madhab = Madhab.Shafi;
  }

  params.highLatitudeRule = HighLatitudeRule.TwilightAngle;
  return params;
}

/**
 * Calculates prayer times for exact latitude and longitude
 */
export function calculatePrayerTimes(
  lat: number,
  lng: number,
  date: Date = new Date(),
  settings: NotificationSettings
): PrayerTimesData {
  const coordinates = new Coordinates(lat, lng);
  const params = getAdhanParams(settings.calcMethod, settings.asrJuristic);
  const prayerTimes = new PrayerTimes(coordinates, date, params);

  // Apply minute offsets per prayer
  const offsets: Record<string, number> = settings.prayerOffsets || {};

  const applyOffset = (baseDate: Date, offsetMinutes: number = 0): Date => {
    const d = new Date(baseDate);
    if (offsetMinutes) {
      d.setMinutes(d.getMinutes() + offsetMinutes);
    }
    return d;
  };

  const fajrRaw = applyOffset(prayerTimes.fajr, offsets.fajr || 0);
  
  // Imsak is 10 minutes before Fajr
  const imsakRaw = new Date(fajrRaw);
  imsakRaw.setMinutes(imsakRaw.getMinutes() - 10 + (offsets.imsak || 0));

  const sunriseRaw = applyOffset(prayerTimes.sunrise, offsets.sunrise || 0);
  const dhuhrRaw = applyOffset(prayerTimes.dhuhr, offsets.dhuhr || 0);
  const asrRaw = applyOffset(prayerTimes.asr, offsets.asr || 0);
  const maghribRaw = applyOffset(prayerTimes.maghrib, offsets.maghrib || 0);
  const ishaRaw = applyOffset(prayerTimes.isha, offsets.isha || 0);

  const rawDates: Record<PrayerId, Date> = {
    imsak: imsakRaw,
    fajr: fajrRaw,
    sunrise: sunriseRaw,
    dhuhr: dhuhrRaw,
    asr: asrRaw,
    maghrib: maghribRaw,
    isha: ishaRaw,
  };

  // Find next prayer
  const now = new Date();
  const prayerList: { id: PrayerId; name: string; date: Date }[] = [
    { id: 'imsak', name: 'Imsak', date: imsakRaw },
    { id: 'fajr', name: 'Subuh', date: fajrRaw },
    { id: 'sunrise', name: 'Terbit (Syuruq)', date: sunriseRaw },
    { id: 'dhuhr', name: 'Dzuhur', date: dhuhrRaw },
    { id: 'asr', name: 'Ashar', date: asrRaw },
    { id: 'maghrib', name: 'Maghrib', date: maghribRaw },
    { id: 'isha', name: 'Isya', date: ishaRaw },
  ];

  let nextPrayerInfo: PrayerTimesData['nextPrayer'] = null;

  // Check today's upcoming prayers
  for (const p of prayerList) {
    if (p.date > now) {
      const diffSec = Math.floor((p.date.getTime() - now.getTime()) / 1000);
      nextPrayerInfo = {
        id: p.id,
        name: p.name,
        timeStr: formatTime24(p.date),
        targetDate: p.date,
        timeRemainingSeconds: diffSec,
      };
      break;
    }
  }

  // If all prayers passed today, next is tomorrow's Imsak/Subuh
  if (!nextPrayerInfo) {
    const tomorrow = new Date(date);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowPrayerTimes = new PrayerTimes(coordinates, tomorrow, params);
    const tomFajr = applyOffset(tomorrowPrayerTimes.fajr, offsets.fajr || 0);
    const tomImsak = new Date(tomFajr);
    tomImsak.setMinutes(tomImsak.getMinutes() - 10 + (offsets.imsak || 0));

    const diffSec = Math.floor((tomImsak.getTime() - now.getTime()) / 1000);
    nextPrayerInfo = {
      id: 'imsak',
      name: 'Imsak (Besok)',
      timeStr: formatTime24(tomImsak),
      targetDate: tomImsak,
      timeRemainingSeconds: diffSec > 0 ? diffSec : 0,
    };
  }

  // Calculate Hijri date
  const hijri = getHijriDate(date);

  const options: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  const gregorianDateStr = date.toLocaleDateString('id-ID', options);

  return {
    imsak: formatTime24(imsakRaw),
    fajr: formatTime24(fajrRaw),
    sunrise: formatTime24(sunriseRaw),
    dhuhr: formatTime24(dhuhrRaw),
    asr: formatTime24(asrRaw),
    maghrib: formatTime24(maghribRaw),
    isha: formatTime24(ishaRaw),
    rawDates,
    hijriDate: hijri,
    gregorianDateStr,
    nextPrayer: nextPrayerInfo,
  };
}

/**
 * Calculates Qibla direction and distance to Makkah
 */
export function calculateQibla(lat: number, lng: number): QiblaData {
  const phi1 = (lat * Math.PI) / 180;
  const phi2 = (KAABA_LAT * Math.PI) / 180;
  const deltaLambda = ((KAABA_LNG - lng) * Math.PI) / 180;

  const y = Math.sin(deltaLambda);
  const x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(deltaLambda);
  let qiblaRad = Math.atan2(y, x);
  let qiblaDeg = (qiblaRad * 180) / Math.PI;
  qiblaDeg = (qiblaDeg + 360) % 360;

  // Distance using Haversine formula
  const R = 6371; // Earth radius in km
  const dLat = ((KAABA_LAT - lat) * Math.PI) / 180;
  const dLng = ((KAABA_LNG - lng) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distanceKm = Math.round(R * c);

  return {
    qiblaDegree: Math.round(qiblaDeg * 10) / 10,
    distanceKm,
    compassHeading: null,
  };
}

/**
 * Offline Tabular Hijri Calendar Converter algorithm
 */
function getHijriDate(date: Date) {
  const day = date.getDate();
  const month = date.getMonth();
  const year = date.getFullYear();

  let m = month + 1;
  let y = year;
  if (m < 3) {
    y -= 1;
    m += 12;
  }

  let a = Math.floor(y / 100);
  let b = 2 - a + Math.floor(a / 4);
  if (y < 1583) b = 0;

  let jd = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524.5;

  let z = jd - 1948439.5;
  let cyc = Math.floor(z / 10631);
  z = z - 10631 * cyc;
  let j = Math.floor((z - 0.1) / 354.36667);
  z = Math.floor(z - j * 354.36667 + 0.5);

  let hijriYear = 30 * cyc + j + 1;
  let hijriMonth = Math.floor((z + 28.5) / 29.5);
  if (hijriMonth === 13) hijriMonth = 12;
  let hijriDay = Math.floor(z - Math.floor(29.5001 * (hijriMonth - 1) - 0.5));

  const monthObj = {
    number: hijriMonth,
    en: HIJRI_MONTHS_INDO[hijriMonth - 1] || '',
    ar: '',
    id: HIJRI_MONTHS_INDO[hijriMonth - 1] || '',
  };

  return {
    day: hijriDay,
    month: monthObj,
    year: hijriYear,
    formatted: `${hijriDay} ${monthObj.id} ${hijriYear} H`,
  };
}

/**
 * Returns prayer Indonesian title details
 */
export function getPrayerDetails(id: PrayerId): { name: string; arabic: string; desc: string } {
  switch (id) {
    case 'imsak':
      return { name: 'Imsak', arabic: 'الإمساك', desc: 'Batas menahan diri dari makan & minum sebelum Subuh' };
    case 'fajr':
      return { name: 'Subuh', arabic: 'الفجر', desc: 'Waktu terbit fajar shadiq hingga terbit matahari' };
    case 'sunrise':
      return { name: 'Terbit', arabic: 'الشروق', desc: 'Waktu matahari terbit (Awal Dhuha setelah 15-20 menit)' };
    case 'dhuhr':
      return { name: 'Dzuhur', arabic: 'الظهر', desc: 'Matahari tergelincir ke arah barat hingga bayangan sama panjang' };
    case 'asr':
      return { name: 'Ashar', arabic: 'العصر', desc: 'Panjang bayangan melebihi panjang benda hingga sebelum terbenam' };
    case 'maghrib':
      return { name: 'Maghrib', arabic: 'المغرب', desc: 'Matahari terbenam sempurna di ufuk barat' };
    case 'isha':
      return { name: 'Isya', arabic: 'العشاء', desc: 'Hilangnya syafaq merah hingga fajar terbit' };
  }
}
