import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { getFresnelMat } from './getFresnelMat';
import { GUI } from 'three/examples/jsm/libs/lil-gui.module.min';

// استيراد الكائنات من الملف الجديد
import { createSolarSystem } from './solarSystemObjects.js';
import * as physics from './physics.js';
const scene = new THREE.Scene();
const gui = new GUI();

// إعداد الكاميرا
const sizes = {
  width: window.innerWidth,
  height: window.innerHeight
};
const camera = new THREE.PerspectiveCamera(70, sizes.width / sizes.height, 0.1, 1000);
camera.position.y = 8;
camera.position.z = 30;
camera.position.x = 10;
// إعداد Renderer
const canvas = document.querySelector("canvas.webgl");
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true
});
renderer.setSize(sizes.width, sizes.height);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// متحكمات المدار (OrbitControls)
const orbitControls = new OrbitControls(camera, renderer.domElement);
orbitControls.enableDamping = true;

// --- الأضواء والخلفية ---
// إعداد خرائط البيئة كخلفية
const cubeTextureLoader = new THREE.CubeTextureLoader();
const enviromentMap3 = cubeTextureLoader.load([
  "./Milk_Way/dark-s_px.jpg",
  "./Milk_Way/dark-s_nx.jpg",
  "./Milk_Way/dark-s_py.jpg",
  "./Milk_Way/dark-s_ny.jpg",
  "./Milk_Way/dark-s_pz.jpg",
  "./Milk_Way/dark-s_nz.jpg"
]);
scene.background = enviromentMap3;
scene.environment = enviromentMap3;

// إضاءة نقطية (PointLight) لتمثيل الشمس
const color = 0xFFFFFF;
const intensity = 500;
const light = new THREE.PointLight(color, intensity);
light.castShadow = true;
light.shadow.mapSize.width = 1024;
light.shadow.mapSize.height = 1024;
light.shadow.camera.near = 0.5;
light.shadow.camera.far = 500;
scene.add(light);


// --- إضافة الكائنات من الملف الجديد ---
const solarSystem = createSolarSystem(scene, gui, getFresnelMat);
const { earthGroup,earthRotationGroup, moonGroup, sun, ringMesh, pivotEM, particles ,moonOrbitPivot,moonOrbitLine,solarOrbitPivot} = solarSystem;

const moonMesh = moonGroup.children.find(obj => obj.name === 'moon');
if (!moonMesh) {
    console.error("Could not find moon mesh inside moonGroup.");
}

const physicsFolder = gui.addFolder('Physics Controls');
physicsFolder.add(physics.speedControl, 'orbitalMovementFactor', 0.000001, 50.0, 0.1).name('Moon Self-Rotation');
physicsFolder.add(physics.speedControl, 'orbitalPrecessionFactor', 0.00001, 1000000000.0, 0.00001).name('Orbital Precession');
physicsFolder.add(physics.speedControl, 'earthRotationFactor', 0.1, 10000.0, 0.1).name('Earth Rotation');
physicsFolder.add(physics.speedControl, 'nutationFactor', 0.00001, 100.0, 0.00001).name('Nutation');
physicsFolder.add(physics.speedControl, 'earthRotationSun', 0.00001, 2.0, 0.00001).name('earth around sun');

physicsFolder.open();
// // إضافة واجهة التحكم بالمحاكاة الشهرية
// const lunarFolder = gui.addFolder('🌙 Lunar Month Simulation');
// lunarFolder.add(physics.speedControl, 'lunarMonthSpeed', 0.001, 1, 0.001).name('Month Speed');
// lunarFolder.add(physics.speedControl, 'simulationPaused').name('Pause Simulation');
// lunarFolder.add(physics.speedControl, 'librationSpeed', 0.1, 5, 0.1).name('Libration Speed');
// lunarFolder.add({reset: physics.resetLunarMonth}, 'reset').name('Reset Month');
// lunarFolder.open();

// // إنشاء عنصر لعرض معلومات الكسوف
// const infoElement = document.createElement('div');
// infoElement.id = 'eclipse-info';
// infoElement.style.position = 'fixed';
// infoElement.style.top = '10px';
// infoElement.style.left = '10px';
// infoElement.style.color = 'white';
// infoElement.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
// infoElement.style.padding = '15px';
// infoElement.style.borderRadius = '10px';
// infoElement.style.fontFamily = 'Arial, sans-serif';
// infoElement.style.fontSize = '12px';
// infoElement.style.lineHeight = '1.4';
// infoElement.style.backdropFilter = 'blur(5px)';
// infoElement.style.border = '1px solid rgba(255, 255, 255, 0.2)';
// infoElement.style.maxWidth = '300px';
// infoElement.style.zIndex = '10000';
// document.body.appendChild(infoElement);

// // إنشاء عنصر لعرض معلومات الشهر القمري
// const lunarInfoElement = document.createElement('div');
// lunarInfoElement.id = 'lunar-info';
// lunarInfoElement.style.position = 'fixed';
// lunarInfoElement.style.top = '200px';
// lunarInfoElement.style.left = '10px';
// lunarInfoElement.style.color = 'white';
// lunarInfoElement.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
// lunarInfoElement.style.padding = '15px';
// lunarInfoElement.style.borderRadius = '10px';
// lunarInfoElement.style.fontFamily = 'Arial, sans-serif';
// lunarInfoElement.style.zIndex = '1000';
// document.body.appendChild(lunarInfoElement);

// // إضافة CSS
// const style = document.createElement('style');
// style.textContent = `
//     #eclipse-info h3, #lunar-info h3 {
//         margin: 0 0 10px 0;
//         color: #4fc3f7;
//         border-bottom: 1px solid rgba(255, 255, 255, 0.2);
//         padding-bottom: 5px;
//         font-size: 14px;
//     }
    
//     #eclipse-info p, #lunar-info p {
//         margin: 5px 0;
//         font-size: 11px;
//     }
    
//     #eclipse-info .highlight, #lunar-info .highlight {
//         color: #ffeb3b;
//         font-weight: bold;
//     }
// `;
// document.head.appendChild(style);

// // إضافة مؤشرات بصرية
// function addVisualIndicators() {
//     // مؤشر الحضيض
//     const perigeeIndicator = new THREE.ArrowHelper(
//         new THREE.Vector3(1, 0, 0),
//         new THREE.Vector3(0, 0, 0),
//         1.5,
//         0xff0000,
//         0.5,
//         0.3
//     );
//     if (moonOrbitLine) moonOrbitLine.add(perigeeIndicator);

//     // مؤشر العقدة
//     const nodeIndicator = new THREE.ArrowHelper(
//         new THREE.Vector3(0, 1, 0),
//         new THREE.Vector3(0, 0, 0),
//         1.5,
//         0x00ff00,
//         0.5,
//         0.3
//     );
//     if (moonOrbitPivot) moonOrbitPivot.add(nodeIndicator);
// }

// // استدعاء المؤشرات بعد تأخير بسيط
// setTimeout(addVisualIndicators, 1000);

// const clock = new THREE.Clock();
// let lastEclipseTime = 0;
// let lastTime = performance.now() / 1000;
// let frameCount = 0;
// let deltaSum = 0;

// // دالة لتهيئة المحاكاة
// function initializeSimulation() {
//     console.log("🚀 Initializing simulation with stable parameters...");
//     physics.initializeMoonState();
//     physics.speedControl.orbitalMovementFactor = 0.01;
//     physics.speedControl.earthRotationFactor = 1000;
//     lastTime = performance.now() / 3000;
//     frameCount = 0;
//     deltaSum = 0;
//     lastEclipseTime = 0;
//     console.log("✅ Simulation initialized successfully");
// }

// // دالة لتحديث معلومات الكسوف على الشاشة
// function updateEclipseInfo(eclipseStatus, totalElapsedTime, fps, avgDelta) {
//     const moonWorldPos = new THREE.Vector3();
//     moonGroup.getWorldPosition(moonWorldPos);

//     const distanceToNode = Math.min(
//         moonWorldPos.distanceTo(physics.ascendingNode),
//         moonWorldPos.distanceTo(physics.descendingNode)
//     ).toFixed(2);

//     const statusColor = eclipseStatus !== 'None' ? '#ff5252' : '#4caf50';
//     const statusEmoji = eclipseStatus === 'Solar Eclipse' ? '🌞' : 
//                        eclipseStatus === 'Lunar Eclipse' ? '🌕' : '🌙';

//     infoElement.innerHTML = `
//         <h3>${statusEmoji} Eclipse Tracking System</h3>
//         <p>🔄 Orbits since last eclipse: <span class="highlight">${physics.orbitalCyclesSinceEclipse}</span></p>
//         <p>📊 Total lunar orbits: <span class="highlight">${physics.completedOrbits}</span></p>
//         <p>🌓 Eclipse season: <span class="highlight">${physics.eclipseSeasonActive ? '✅ Active' : '❌ Inactive'}</span></p>
//         <p>📏 Distance to node: <span class="highlight">${distanceToNode}</span></p>
//         <p>🌑 Status: <span style="color: ${statusColor}">${eclipseStatus}</span></p>
//         <p>⏰ Time: <span class="highlight">${Math.floor(totalElapsedTime)}s</span></p>
//         <p>🎮 FPS: <span class="highlight">${Math.round(fps)}</span> | Δ: <span class="highlight">${avgDelta.toFixed(4)}</span></p>
//     `;
// }

// // دالة لتحديث معلومات الشهر القمري
// function updateLunarMonthInfo(data) {
//     if (!data) return;
    
//     lunarInfoElement.innerHTML = `
//         <h3>🌙 Lunar Month Simulation</h3>
//         <p>📅 Day: ${data.currentLunarDay.toFixed(2)} / 27.3</p>
//         <p>🔄 Progress: ${(data.lunarMonthProgress * 100).toFixed(1)}%</p>
//         <p>🎯 Perigee: ${THREE.MathUtils.radToDeg(data.perigeeAngle).toFixed(3)}°</p>
//         <p>📉 Nodal: ${THREE.MathUtils.radToDeg(data.nodalAngle).toFixed(3)}°</p>
//         <p>🔄 Nutation: ${THREE.MathUtils.radToDeg(data.nutationAngle).toFixed(3)}°</p>
//     `;
// }
// function viewCorrect(eclipseStatus) {
//     if (eclipseStatus !== 'None') {
//         if (eclipseStatus === 'Lunar Eclipse') {
//             if (moonMesh && moonMesh.material) {
//                 moonMesh.material.color.set(0x8B0000);
//                 moonMesh.material.emissive.set(0x330000);
//             }
//         } else if (eclipseStatus === 'Solar Eclipse') {
//             if (sun.children[0] && sun.children[0].material) {
//                 sun.children[0].material.emissiveIntensity = 0.3;
//                 sun.children[0].material.opacity = 0.5;
//             }
//         }
//     } else {
//         if (moonMesh && moonMesh.material) {
//             moonMesh.material.color.set(0xffffff);
//             moonMesh.material.emissive.set(0x000000);
//         }
//         if (sun.children[0] && sun.children[0].material) {
//             sun.children[0].material.emissiveIntensity = 1.0;
//             sun.children[0].material.opacity = 1.0;
//         }
//     }
// }

// // دالة للتحقق الدوري
// function checkfollowing(totalElapsedTime, eclipseStatus) {
//     if (Math.floor(totalElapsedTime) % 10 === 0) {
//         console.log('System status - Eclipse:', eclipseStatus, 'Earth rotation:', earthRotationGroup.rotation.y.toFixed(3));
//     }
// }


physics.initializeMoonState();
const clock = new THREE.Clock();
function animate() {
  // تحديث المتحكمات
  orbitControls.update();
  const delta = clock.getDelta();
  console.log("Delta:", delta); // تتبع قيمة delta
    // التعامل مع delta غير الصالح بقيمة افتراضية
    const safeDelta = isNaN(delta) || delta <= 0 ? 0.016 : delta; // افتراض 60 إطارًا في الثانية
    if (isNaN(delta) || delta <= 0) {
        console.warn("Invalid delta value detected, using safeDelta:", safeDelta);
    }
  const totalElapsedTime = clock.getElapsedTime(); // إضافة الوقت الكلي

    // 1. دوران الأرض حول محورها
    if (earthRotationGroup) {
        physics.rotateEarthOnItsAxis(earthRotationGroup, delta);
    } else {
        console.warn("earthRotationGroup is undefined");
    }

    // 2. حركة القمر حول الأرض
    if (moonGroup) {
      const currentMoonInclination = moonOrbitPivot.rotation.x;
        const movementData = physics.updateOrbitalMovement(moonGroup, delta,currentMoonInclination );
        // 3. دوران القمر المتزامن
        if (moonMesh && movementData && !isNaN(movementData.orbitalAngle)) {
            physics.rotateMoonOnItsAxis(moonMesh, movementData.orbitalAngle);
        }
    } else {
        console.warn("moonGroup is undefined");
    }

  //   if (moonOrbitLine) {
  //   physics.updateNodalPrecession(moonOrbitLine, safeDelta, totalElapsedTime);
  // }
    if (moonOrbitPivot) {
    physics.updateNutation(moonOrbitPivot, totalElapsedTime,moonGroup);
  } else {
    console.error("moonOrbitPivot is undefined, cannot apply nutation.");
  }
    if (moonOrbitPivot) {
        console.log("moonOrbitPivot exists, calling updatePerigeePrecession");
        physics.updatePerigeePrecession(solarSystem.moonOrbitPivot, safeDelta);
    } else {
        console.error("moonOrbitPivot is undefined");
    }
    //دوران الارض حول الشمس 
  physics.rotateEarthAroundSun(solarOrbitPivot, safeDelta);  


  const eclipseStatus = physics.checkEclipse(sun, earthGroup, moonGroup);
  // if (eclipseStatus !== 'None') {
  //     console.log('Eclipse/Occultation:', eclipseStatus);
  //     // يمكنك هنا إضافة تأثيرات بصرية
  //     if (eclipseStatus === 'Lunar Eclipse') {
  //         // مثال: تغيير لون القمر إلى الأحمر
  //         if (moonMesh && moonMesh.material) {
  //           moonMesh.material.color.set(0xff0000);
  //         }
  //     } else if (eclipseStatus === 'Solar Eclipse') {
  //         // مثال: إخفاء الشمس أو تقليل إضاءتها
  //         if (sun.children[0]) {
  //           sun.children[0].visible = false;
  //         }
  //     }
  // } else {
  //     // إعادة الحالة الطبيعية
  //     if (moonMesh && moonMesh.material) {
  //       moonMesh.material.color.set(0xffffff);
  //     }
  //     if (sun.children[0]) {
  //       sun.children[0].visible = true;
  //     }
  // }
  renderer.render(scene, camera);
  requestAnimationFrame(animate); 
}
animate();

// معالجة تغيير حجم النافذة
window.addEventListener("resize", () => {
  sizes.width = window.innerWidth;
  sizes.height = window.innerHeight;
  camera.aspect = sizes.width / sizes.height;
  camera.updateProjectionMatrix();
  renderer.setSize(sizes.width, sizes.height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});


// function animate() {
//     const currentTime = performance.now() / 1000;
//     let delta = currentTime - lastTime;
//     lastTime = currentTime;
    
//     if (isNaN(delta) || delta <= 0 || delta > 0.5) {
//         delta = 0.016;
//     }
    
//     deltaSum += delta;
//     frameCount++;
    
//     const totalElapsedTime = clock.getElapsedTime();
    
//     orbitControls.update();

//     // 1. تحديث العقد المدارية ومواسم الكسوف
//     physics.updateOrbitalNodes(delta, totalElapsedTime);

//     // 2. استخدام المحاكاة الشهرية الجديدة
//     const monthData = physics.simulateLunarMonth(
//         moonGroup, 
//         moonOrbitPivot, 
//         moonOrbitLine, 
//         moonMesh, 
//         delta
//     );
//     updateLunarMonthInfo(monthData);

//     // 3. دوران الأرض حول محورها
//     if (earthRotationGroup) {
//         physics.rotateEarthOnItsAxis(earthRotationGroup, delta);
//     }

//     // 4. تحديث تقدم العقدة
//     if (moonOrbitPivot) {
//         physics.updateNodalPrecession(moonOrbitPivot, delta, totalElapsedTime);
//     }

//     // 5. تحديث الترنح
//     if (moonOrbitPivot) {
//         physics.updateNutation(moonOrbitPivot, totalElapsedTime);
//     }

//     // 6. تحديث تقدم الحضيض
//     if (moonOrbitLine) {
//         physics.updatePerigeePrecession(moonOrbitLine, delta);
//     }

//     // 7. تحديث الترنح العرضي
//     physics.updateLibration(moonMesh, totalElapsedTime);

//     // 8. التحقق من الكسوف والخسوف
//     const eclipseStatus = physics.checkEclipseRealistic(sun, earthGroup, moonGroup);

//     // 9. تطبيق تأثيرات الكسوف
//     viewCorrect(eclipseStatus);

//     // 10. تحديث المعلومات كل ثانية
//     if (deltaSum >= 1.0) {
//         const avgDelta = deltaSum / frameCount;
//         const fps = 1.0 / avgDelta;
//         updateEclipseInfo(eclipseStatus, totalElapsedTime, fps, avgDelta);
//         deltaSum = 0;
//         frameCount = 0;
//     }

//     // 11. تسجيل وقت آخر كسوف
//     if (eclipseStatus !== 'None' && totalElapsedTime - lastEclipseTime > 10) {
//         console.log(`🌑 Eclipse occurred after ${physics.orbitalCyclesSinceEclipse} lunar orbits`);
//         lastEclipseTime = totalElapsedTime;
//         physics.orbitalCyclesSinceEclipse = 0;
//     }

//     // 12. التحقق الدوري
//     checkfollowing(totalElapsedTime, eclipseStatus);

//     renderer.render(scene, camera);
//     requestAnimationFrame(animate);
// }

// بدء المحاكاة
// initializeSimulation();
// animate();

// console.log("🌍 Solar System Simulation Started");
// console.log("📊 Tracking eclipse cycles and lunar orbits");