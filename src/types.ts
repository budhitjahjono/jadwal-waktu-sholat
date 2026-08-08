export type PrayerId = 'imsak' | 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export interface LocationState {
  latitude: number;
  longitude: number;
  city: string;
  subdistrict?: string;
  province?: string;
  country: string;
  formattedAddress: string;
  accuracy?: number; // meters
  isGPS: boolean;
  loading: boolean;
  error?: string | null;
}

export interface PrayerTimeItem {
  id: PrayerId;
  name: string; // Indonesian name e.g. "Subuh"
  arabicName: string; // "الفجر"
  timeStr: string; // "04:32"
  timeDate: Date;
  isCurrent: boolean;
  isNext: boolean;
  isPassed: boolean;
  isNotificationEnabled: boolean;
  description?: string;
}

export interface PrayerTimesData {
  imsak: string;
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
  rawDates: Record<PrayerId, Date>;
  hijriDate: {
    day: number;
    month: { number: number; en: string; ar: string; id: string };
    year: number;
    formatted: string;
  };
  gregorianDateStr: string;
  nextPrayer: {
    id: PrayerId;
    name: string;
    timeStr: string;
    targetDate: Date;
    timeRemainingSeconds: number;
  } | null;
}

export type AdhanSoundType = 'makkah' | 'madinah' | 'merdu' | 'soft_takbir' | 'synth_chime' | 'beep';

export interface NotificationSettings {
  enabled: boolean;
  volume: number; // 0.0 to 1.0
  soundType: AdhanSoundType;
  preAdhanMinutes: number; // 0, 5, 10, 15
  prayerToggles: Record<PrayerId, boolean>;
  prayerOffsets: Record<PrayerId, number>; // in minutes, e.g. -2, 0, +3
  calcMethod: 'kemenag' | 'singapore' | 'mwl' | 'makkah' | 'egypt' | 'karachi' | 'isna';
  asrJuristic: 'shafi' | 'hanafi';
}

export interface QiblaData {
  qiblaDegree: number; // angle from True North to Kaaba (0-360)
  distanceKm: number; // distance to Makkah in KM
  compassHeading: number | null; // device compass heading in degrees
}

export interface SearchCity {
  name: string;
  district?: string;
  province: string;
  lat: number;
  lng: number;
}
