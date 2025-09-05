// physics.js
import * as THREE from 'three';
import { MOON_ORBIT_RADIUS, MOON_ORBIT_ECCENTRICITY, G, M_earth, M_moon, SECONDS_IN_DAY, PERIGEE_PRECESSION_RATE, NODAL_PRECESSION_RATE, NUTATION_AMPLITUDE,
     NUTATION_PERIOD, PERIGEE_PRECESSION_ANGLE,
     MOON_ORBIT_INCLINATION_ECLIPTIC } from './orbitalConstants.js';

export const speedControl = {
    moonRotationFactor: 0.1,
    orbitalPrecessionFactor: 0.001, 
    nodalPrecessionFactor: 0.001, 
    orbitalMovementFactor: 0.000001,
    nutationFactor: 1,
    earthRotationFactor: 30000,
    earthRotationSun:0.000001
};

// export function updatePerigeeAngle(delta) {
//     const precessionSpeed = PERIGEE_PRECESSION_RATE * speedControl.orbitalPrecessionFactor;
//     PERIGEE_PRECESSION_ANGLE += precessionSpeed * delta;
// }
export let moonPosition = new THREE.Vector3();
export let moonVelocity = new THREE.Vector3();

// تهيئة الحالة الأولية
export function initializeMoonState() {
   const perigeeRadius = MOON_ORBIT_RADIUS * (1 - MOON_ORBIT_ECCENTRICITY);

    moonPosition.set(perigeeRadius, 0, 0);

    // حساب السرعة عند الحضيض باستخدام صيغة فيزياء المدارات
    // v = sqrt( GM * ( (2 / r) - (1 / a) ) )
    // حيث a هو نصف المحور الرئيسي (MOON_ORBIT_RADIUS)
    const initialSpeed = Math.sqrt(G * M_earth * ((2 / perigeeRadius) - (1 / MOON_ORBIT_RADIUS)));

    moonVelocity.set(0, 0, initialSpeed);
}

// حساب قوة الجاذبية
export function calculateGravitationalForce(position) {
    const distance = position.length();
    if (distance === 0) return new THREE.Vector3();
    const forceMagnitude = (G * M_earth * M_moon) / (distance * distance);
    return position.clone().normalize().multiplyScalar(-forceMagnitude);
}

// حساب التسارع
export function calculateAcceleration(force) {
    return force.clone().divideScalar(M_moon);
}

// دوران الأرض
export function rotateEarthOnItsAxis(earthRotationGroup, delta) {
    if (!earthRotationGroup) {
        console.warn("earthRotationGroup is undefined");
        return;
    }
    const rotationSpeed = (2 * Math.PI / (24 * 60 * 60)) * speedControl.earthRotationFactor;
    earthRotationGroup.rotation.y += rotationSpeed * delta;
}

// دوران القمر المتزامن
export function rotateMoonOnItsAxis(moonMesh, orbitalAngle) {
    if (!moonMesh || isNaN(orbitalAngle)) {
        console.warn("Invalid moonMesh or orbitalAngle:", orbitalAngle);
        return;
    }
    moonMesh.rotation.y = -orbitalAngle /100;
}

// تحديث الحركة المدارية
function calculateOrbitalDistance(orbitalAngle) {
    const numerator = MOON_ORBIT_RADIUS * (1 - MOON_ORBIT_ECCENTRICITY ** 2);
    const denominator = 1 + MOON_ORBIT_ECCENTRICITY * Math.cos(orbitalAngle);
    return numerator / denominator;
}

function calculateOrbitalSpeed(r) {
    return Math.sqrt(G * M_earth * ((2 / r) - (1 / MOON_ORBIT_RADIUS)));
}

function updateOrbitalAngle(v, r, timeStep) {
    const angularVelocity = v / r;
    return angularVelocity * timeStep;
}

export function updateOrbitalMovement(moonGroup, delta, moonOrbitInclination) {
    if (!moonGroup) {
        console.warn("moonGroup is undefined");
        return { orbitalAngle: 0 };
    }
    const timeStep = delta * speedControl.orbitalMovementFactor;

    // **الخطوة الأهم:** إضافة زاوية تقدم الحضيض إلى حساب الزاوية المدارية
    let orbitalAngle = Math.atan2(moonPosition.z, moonPosition.x) + PERIGEE_PRECESSION_ANGLE; 

    if (isNaN(orbitalAngle)) {
        console.warn("Invalid orbitalAngle:", orbitalAngle);
        return { orbitalAngle: 0 };
    }

    const r = calculateOrbitalDistance(orbitalAngle);
    const v = calculateOrbitalSpeed(r);
    orbitalAngle -= updateOrbitalAngle(v, r, timeStep);

    if (isNaN(orbitalAngle) || isNaN(r)) {
        console.warn("Invalid calculations: r =", r, "orbitalAngle =", orbitalAngle);
        return { orbitalAngle: 0 };
    }

    moonPosition.x = r * Math.cos(orbitalAngle - PERIGEE_PRECESSION_ANGLE);
    moonPosition.z = r * Math.sin(orbitalAngle - PERIGEE_PRECESSION_ANGLE);
    moonGroup.position.copy(moonPosition);

    return { orbitalAngle };
}


/**
 * دالة لتحديث تقدم الحضيض القمري (Apsidal Precession).
 *
 * @param {THREE.Object3D} moonOrbitPivot - مجموعة الكائنات التي تحتوي على القمر ومداره.
 * @param {number} delta - الفارق الزمني بين الإطارات.
 */
export function updatePerigeePrecession(moonOrbitPivot, delta) {
    if (!moonOrbitPivot) {
        console.error("moonOrbitPivot is undefined in updatePerigeePrecession.");
        return;
    }
    if (isNaN(delta) || delta <= 0) {
        console.error("Invalid delta in updatePerigeePrecession:", delta);
        return;
    }
    
    // حساب سرعة الدوران بناءً على معدل التقدم.
    const precessionSpeed = PERIGEE_PRECESSION_RATE * speedControl.orbitalPrecessionFactor;
    const rotationChange = precessionSpeed * delta;
    
    // تطبيق الدوران على مجموعة المدار.
    moonOrbitPivot.rotation.y += rotationChange;
}

/**
 * دالة لتحديث تقدم العقدتين (Nodal Precession).
 *
 * @param {THREE.Object3D} moonOrbitLine - محور دوران مدار القمر.
 * @param {number} delta - الفارق الزمني بين الإطارات.
 */
export function updateNodalPrecession(moonOrbitLine, delta, totalElapsedTime) {
    if (!moonOrbitLine) {
        console.error("moonOrbitLine is undefined in updateNodalPrecession.");
        return;
    }
    if (isNaN(delta) || delta <= 0) {
        console.error("Invalid delta in updateNodalPrecession:", delta);
        return;
    }
    
    // 1. حساب سرعة الدوران بناءً على معدل التقدم ومتغير التحكم.
    const precessionSpeed = NODAL_PRECESSION_RATE * speedControl.nodalPrecessionFactor;
    const rotationChange = precessionSpeed * delta;
    
    // 2. تطبيق دوران تقدم العقدتين (الدوران الأساسي).
    moonOrbitLine.rotation.y += rotationChange;

    // 3. حساب الترنح (الحركة "الطلعة والنزلة").
    const nutationValue = NUTATION_AMPLITUDE * Math.sin((2 * Math.PI / NUTATION_PERIOD) * totalElapsedTime);

    // 4. تطبيق الترنح على زاوية الميلان (محور X).
    moonOrbitLine.rotation.y = MOON_ORBIT_INCLINATION_ECLIPTIC + nutationValue;
}

let isIncreasing = true;
/**
 * دالة لتحديث الترنح (Nutation)
 *
 * @param {THREE.Object3D} moonOrbitPivot - محور دوران مدار القمر.
 * @param {number} totalElapsedTime - الوقت الكلي المنقضي منذ بداية المحاكاة.
 */
export function updateNutation(moonOrbitPivot, totalElapsedTime) {
    if (!moonOrbitPivot) {
        console.error("moonOrbitPivot is undefined in updateNutation.");
        return;
    }
    // تحديد الحدود القصوى والدنيا بالراديان
    const MAX_INCLINATION = THREE.MathUtils.degToRad(20.304);
    const MIN_INCLINATION = THREE.MathUtils.degToRad(4.981);
    
    // تحديد سرعة الترنح
    const nutationSpeed = (NUTATION_AMPLITUDE * speedControl.nutationFactor) * 0.01;
    
    const currentAngle = moonOrbitPivot.rotation.x;
    // تحديث اتجاه الحركة بناءً على الحدود
    if (currentAngle >= MAX_INCLINATION) {
        // إذا وصلت للحد الأقصى، اجعل الاتجاه يتناقص
        isIncreasing = false;
    } else if (currentAngle <= MIN_INCLINATION) {
        // إذا وصلت للحد الأدنى، اجعل الاتجاه يتزايد
        isIncreasing = true;
    }
    // تطبيق الحركة التدريجية بناءً على المتغير البوليان
    if (isIncreasing) {
        moonOrbitPivot.rotation.x += nutationSpeed;
    } else {
        moonOrbitPivot.rotation.x -= nutationSpeed;
    }
}
// دوران الارض حول الشمس 
export function rotateEarthAroundSun(solarOrbitPivot, delta) {
    if (!solarOrbitPivot) {
        console.error("solarOrbitPivot is undefined, cannot rotate.");
        return;
    }
    const rotationSpeed = speedControl.earthRotationSun;
    solarOrbitPivot.rotation.y += rotationSpeed * delta;
}

/**
* دالة للتحقق من حدوث الكسوف أو الخسوف.
* @param {THREE.Group} sun - مجسم الشمس.
* @param {THREE.Group} earth - مجسم الأرض.
* @param {THREE.Group} moon - مجسم القمر.
* @returns {string} - نوع الظاهرة أو 'None'.
*/
export function checkEclipse(sun, earth, moon) {
    const sunPos = new THREE.Vector3();
    const earthPos = new THREE.Vector3();
    const moonPos = new THREE.Vector3();
    
    sun.getWorldPosition(sunPos);
    earth.getWorldPosition(earthPos);
    moon.getWorldPosition(moonPos);

    // إنشاء Raycaster للتحقق من الظلال
    const raycaster = new THREE.Raycaster();
    
    // التحقق من الكسوف الشمسي (ظل القمر على الأرض)
    raycaster.set(sunPos, new THREE.Vector3().subVectors(earthPos, sunPos).normalize());
    const solarIntersects = raycaster.intersectObject(moon, true);
    
    if (solarIntersects.length > 0) {
        // إذا اصطدم الشعاع بالقمر قبل الأرض، فهناك كسوف
        const distanceToMoon = solarIntersects[0].distance;
        const distanceToEarth = sunPos.distanceTo(earthPos);
        
        if (distanceToMoon < distanceToEarth) {
            return 'Solar Eclipse';
        }
    }
    
    // التحقق من الخسوف القمري (ظل الأرض على القمر)
    raycaster.set(sunPos, new THREE.Vector3().subVectors(moonPos, sunPos).normalize());
    const lunarIntersects = raycaster.intersectObject(earth, true);
    
    if (lunarIntersects.length > 0) {
        // إذا اصطدم الشعاع بالأرض قبل القمر، فهناك خسوف
        const distanceToEarth = lunarIntersects[0].distance;
        const distanceToMoon = sunPos.distanceTo(moonPos);
        
        if (distanceToEarth < distanceToMoon) {
            return 'Lunar Eclipse';
        }
    }

    return 'None';
}

export function simulateLunarMonth(moonGroup, moonOrbitPivot, moonOrbitLine, moonMesh, delta) {
    if (speedControl.simulationPaused) return null;
    
    const timeStep = delta * speedControl.lunarMonthSpeed;
    lunarMonthProgress = (lunarMonthProgress + timeStep) % 1;
    currentLunarDay = lunarMonthProgress * 27.3;
    
    const progressRadians = lunarMonthProgress * 2 * Math.PI;
    
    // 1. تقدم الحضيض (يدور بكامل الدورة خلال 8.85 سنة)
    const perigeeProgress = progressRadians / (8.85 * 12);
    if (moonOrbitLine) moonOrbitLine.rotation.z = perigeeProgress;
    
    // 2. تراجع العقد (يدور بكامل الدورة خلال 18.61 سنة)
    const nodalProgress = -progressRadians / (18.61 * 12);
    if (moonOrbitPivot) moonOrbitPivot.rotation.y = nodalProgress;
    
    // 3. الترنح (يكمل دورة خلال 18.6 سنة)
    const nutationProgress = Math.sin(progressRadians / (18.61 * 12)) * NUTATION_AMPLITUDE;
    if (moonOrbitPivot) moonOrbitPivot.rotation.x = MOON_ORBIT_INCLINATION_ECLIPTIC + nutationProgress;
    
    // 4. حركة القمر في المدار
    if (moonGroup) {
        const moonDistance = calculateOrbitalDistance(progressRadians);
        moonGroup.position.x = moonDistance * Math.cos(progressRadians);
        moonGroup.position.z = moonDistance * Math.sin(progressRadians);
    }
    
    // 5. دوران القمر المتزامن
    if (moonMesh) {
        moonMesh.rotation.y = progressRadians;
    }
    
    return {
        lunarMonthProgress,
        currentLunarDay,
        perigeeAngle: perigeeProgress,
        nodalAngle: nodalProgress,
        nutationAngle: nutationProgress
    };
}

// تحديث الترنح العرضي
export function updateLibration(moonMesh, totalElapsedTime) {
    if (!moonMesh) return;
    
    const librationX = librationAmplitude * Math.sin((2 * Math.PI / (27.3 * 24 * 60 * 60)) * totalElapsedTime * speedControl.librationSpeed);
    const librationZ = librationAmplitude * 0.5 * Math.sin((2 * Math.PI / (27.3 * 12 * 60 * 60)) * totalElapsedTime * speedControl.librationSpeed);
    
    moonMesh.rotation.x = librationX;
    moonMesh.rotation.z = librationZ;
}