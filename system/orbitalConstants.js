import * as THREE from 'three';

// --- ثوابت ومدارات القمر ---
// نصف المحور الرئيسي للقمر (متوسط المسافة)
// قيمة افتراضية في المشهد، يمكنك ضبطها
export const MOON_ORBIT_RADIUS = 7; 

// الانحراف المداري للقمر (المدار الإهليلجي)
export const MOON_ORBIT_ECCENTRICITY = 0.0549;

// ميلان مدار القمر بالنسبة للمستوى الكسوفي (Ecliptic)
// الميلان الحقيقي حوالي 5.145 درجة
export const MOON_ORBIT_INCLINATION_ECLIPTIC = THREE.MathUtils.degToRad(5.145);
export const moonOrbitInclination = { value: MOON_ORBIT_INCLINATION_ECLIPTIC };
// ميلان محور الأرض (الميل المحوري)
export const EARTH_AXIAL_TILT = THREE.MathUtils.degToRad(23.44);

// --- ثوابت فيزيائية أخرى ---
export const G = 6.67430e-11; // ثابت الجاذبية الكونية (N * m^2 / kg^2)
export const M_earth = 5.9724e24; // كتلة الأرض (kg)
export const M_moon = 7.346e22; // كتلة القمر (kg)
export const SECONDS_IN_DAY = 24 * 60 * 60;
export const SECONDS_IN_YEAR = 365.25 * SECONDS_IN_DAY;

// معدلات التطور على المدى الطويل (تم تسريعها للمحاكاة)
// Perigee Precession Rate (rad/sec, prograde)
export const PERIGEE_PRECESSION_RATE = (2 * Math.PI) / (8.85 * 365.25 * SECONDS_IN_DAY); 
export let PERIGEE_PRECESSION_ANGLE = 0; // زاوية تقدم الحضيض (تبدأ من 0)

// Nodal Precession Rate (rad/sec, retrograde - negative)
export const NODAL_PRECESSION_RATE = - (2 * Math.PI) / (18.61 * 365.25 * SECONDS_IN_DAY);

// Nutation (Inclination Variation) Amplitude and Period
export const NUTATION_AMPLITUDE = THREE.MathUtils.degToRad(0.15); // ±0.15 درجة تقريبياً
export const NUTATION_PERIOD = 18.6 * 365.25 * SECONDS_IN_DAY; // seconds for 18.6-year cycle

// --- ثوابت أخرى ---
export const EARTH_SLOWING_RATE = 0.000000001; 
export const MOON_RECESSION_RATE = 0.0000001;

export const EARTH_ORBIT_RADIUS = 20;

export const LUNAR_NODAL_PERIOD = 18.6 * 365.25 * 86400; // 18.6 سنة بالثواني
export const ECLIPSE_SEASON_DURATION = 34 * 86400; // 34 يوم بالثواني
export const LUNAR_CYCLE_DAYS = 29.53; // الشهر القمري
export const DRACONIC_MONTH = 27.21; // الشهر القمري بالنسبة للعقد