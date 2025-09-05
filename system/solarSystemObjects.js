import * as THREE from 'three';
import { MOON_ORBIT_RADIUS, MOON_ORBIT_ECCENTRICITY, MOON_ORBIT_INCLINATION_ECLIPTIC, EARTH_AXIAL_TILT ,EARTH_ORBIT_RADIUS} from './orbitalConstants.js';

// دالة لإنشاء جميع كائنات النظام الشمسي
export function createSolarSystem(scene, gui, getFresnelMat) {
  // --- تحميل الخامات (Textures) ---
  const loadingManager = new THREE.LoadingManager();
  const colorTexture = new THREE.TextureLoader(loadingManager);
  const earth = colorTexture.load("planet/earth_day_4096.jpg");
  const earthnormal = colorTexture.load("planet/earth_normal_2048.jpg");
  const earthlight = colorTexture.load("planet/earth_lights_2048.png");
  const earthNight = colorTexture.load("planet/earth_night_4096.jpg");
  const earthroughness = colorTexture.load("planet/earth_normal_2048.jpg");
  const earthclouds = colorTexture.load("planet/earth_clouds_1024.png");
  const moon = colorTexture.load("planet/moon_1024.jpg");
  const moonBump = colorTexture.load("planet/moonbump1k.jpg");
  const cloudsTexture = colorTexture.load('./planet/earth_clouds_1024.png');
  cloudsTexture.anisotropy = 8;

  // --- إنشاء الأرض (Earth) ---
  const parameter = {
    color: 0xffffff
  };
  const sphereMaterial = new THREE.MeshStandardMaterial({ color: parameter.color });
  sphereMaterial.map = earth;
  sphereMaterial.displacementScale = 0.05;
  sphereMaterial.displacementMap = earth;
  sphereMaterial.emissiveMap = earthclouds;
  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(2, 512, 512),
    sphereMaterial
  );
  sphere.geometry.setAttribute(
    "uv2",
    new THREE.BufferAttribute(
      sphere.geometry.attributes.uv.array, 2
    )
  );
  sphereMaterial.aoMap = earthroughness;
  sphereMaterial.lightMap = earthlight;
  sphereMaterial.normalMap = earthnormal;
  sphereMaterial.roughnessMap = earthroughness;
  gui.add(sphere, 'visible');
  gui.add(sphere.material, 'wireframe').name("sckeleton");

  // الغيوم
  const cloudMaterial = new THREE.MeshLambertMaterial({
    map: cloudsTexture,
    transparent: true,
    opacity: 1
  });
  const clouds = new THREE.Mesh(
    new THREE.SphereGeometry(2.05, 512, 512),
    cloudMaterial
  );
  
  // إضاءة الليل
  const lightMat = new THREE.MeshBasicMaterial({
    map: earthNight,
    opacity: 0.8,
    blending: THREE.AdditiveBlending
  });
  const lightMesh = new THREE.Mesh(
    new THREE.SphereGeometry(2.003, 512, 512),
    lightMat
  );

  // الوهج
  const fresnelMat = getFresnelMat({
    facingHex: 100,
    rimHex: 100
  });
  const glowMesh = new THREE.Mesh(
    new THREE.SphereGeometry(2.01, 512, 512),
    fresnelMat
  );
  glowMesh.scale.setScalar(1.019999);
  
  // تجميع الأرض ومكوناتها في مجموعة واحدة
  const earthRotationGroup = new THREE.Group();
  earthRotationGroup.add(sphere, clouds, lightMesh, glowMesh);
  
  // --- إضافة المحور إلى الأرض ---
  const points = [];
  points.push( new THREE.Vector3( 0, 3, 0 ) );
  points.push( new THREE.Vector3( 0, -3, 0 ) );
  const axisGeometry = new THREE.BufferGeometry().setFromPoints( points );
  const axisMaterial = new THREE.LineBasicMaterial( { color: 0xff0000, linewidth: 2 } );
  const axis = new THREE.Line( axisGeometry, axisMaterial );
  
  // تجميع الأرض ومحورها في مجموعة واحدة
  const earthGroup = new THREE.Group();
  earthGroup.add(earthRotationGroup, axis);
  
  // تطبيق ميلان محور الأرض (23.44 درجة) على المجموعة الأكبر
  earthGroup.rotation.x = EARTH_AXIAL_TILT;


  // --- إنشاء القمر (Moon) ---
  const moonMat = new THREE.MeshPhongMaterial({ shininess: 10, color: parameter.color });
  moonMat.map = moon;
  moonMat.alphaMap = moon;
  moonMat.displacementScale = 0.02;
  moonMat.displacementMap = moon;
  moonMat.bumpScale = 2;
  moonMat.bumpMap = moonBump;
  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1, 128, 128),
    moonMat
  );
  moonMesh.name = 'moon';
  const moonGroup = new THREE.Group();
  const moonlightMat = new THREE.MeshBasicMaterial({
    map: moonBump,
    opacity: 0.7,
  });
  const moonlightMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 128, 128),
    moonlightMat
  );
  moonGroup.add(moonlightMesh, moonMesh);
  gui.addColor(parameter, 'color').onChange(
    () => {
      moonMat.color.set(parameter.color);
    }
  );

  // --- إضافة المدار الإهليلجي للقمر حول الأرض ---
  const a = MOON_ORBIT_RADIUS;
  const e = MOON_ORBIT_ECCENTRICITY;
  const b = a * Math.sqrt(1 - e * e);
  const ellipseCurve = new THREE.EllipseCurve(
    0, 0,
    a, b,
    0, 2 * Math.PI,
    false,
    0
  );
  const ellipsePoints = ellipseCurve.getPoints( 100 );
  const ellipseGeometry = new THREE.BufferGeometry().setFromPoints( ellipsePoints );
  const ellipseMaterial = new THREE.LineBasicMaterial( { color: 0xcccccc } );
  const moonOrbitLine = new THREE.Line( ellipseGeometry, ellipseMaterial );
  moonOrbitLine.rotation.x = Math.PI / 2;
  
  // محور دوران القمر حول الأرض
  const moonOrbitPivot = new THREE.Object3D();
  moonOrbitPivot.add(moonGroup);
  moonOrbitPivot.add(moonOrbitLine);
  
  // وضع القمر على مسافة المدار من المحور
  moonGroup.position.x = MOON_ORBIT_RADIUS;

  // ميلان مدار القمر
  moonOrbitPivot.rotation.x = MOON_ORBIT_INCLINATION_ECLIPTIC;

  
  // --- إنشاء الشمس (Sun) ---
  const sunTexture = colorTexture.load("./planet/sun.jpg");
  const sunMaterial = new THREE.MeshBasicMaterial({
    map: sunTexture,
    emissiveMap: sunTexture,
    emissive: 0xffdd00,
    emissiveIntensity: 1
  });

  const sunMesh = new THREE.Mesh(
    new THREE.SphereGeometry(4.01, 1024, 1024),
    sunMaterial
  );
  
  const particleCount = 40000;
  const particles = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const sizesP = new Float32Array(particleCount);
  const colorP = new THREE.Color(0xffdd00);

  // --- تعبئة بيانات الجسيمات ---
  for (let i = 0; i < particleCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 2 - 1);
    const radius = 4.01 + Math.random() * 0.5;
    
    const x = radius * Math.sin(phi) * Math.cos(angle);
    const y = radius * Math.sin(phi) * Math.sin(angle);
    const z = radius * Math.cos(phi);
    
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    colorP.setHSL(0.1 + Math.random() * 0.1, 1, 0.5 + Math.random() * 0.5); 
    colors[i * 3] = colorP.r;
    colors[i * 3 + 1] = colorP.g;
    colors[i * 3 + 2] = colorP.b;

    sizesP[i] = Math.random() * 0.5 + 0.1;
  }
  
  particles.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particles.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  particles.setAttribute('size', new THREE.BufferAttribute(sizesP, 1));
  
  const particleMaterial = new THREE.PointsMaterial({
    size: 0.2,
    vertexColors: true,
    blending: THREE.AdditiveBlending,
    transparent: true,
     map: new THREE.TextureLoader().load('./planet/sun.jpg') 
  });
  const particleSystem = new THREE.Points(particles, particleMaterial);
  const sun = new THREE.Group();
  sun.add(particleSystem, sunMesh);

  // --- إضافة الوهج الشمسي (Sprite Glow) ---
  const spriteMaterial = new THREE.SpriteMaterial({
    map: new THREE.TextureLoader().load('./planet/sun_glow.jpej'), 
    color: 0xffa500, 
    transparent: true,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true, 
  });
  const sprite = new THREE.Sprite(spriteMaterial);
  sprite.scale.set(20, 20, 10);
  sun.add(sprite);

  // --- إضافة أشعة الشمس (Lens Flare) ---
  const raysTexture = new THREE.TextureLoader().load('./planet/rx.jpeg');
  const raysMaterial = new THREE.SpriteMaterial({
    map: raysTexture,
    color: 0xffdd00,
    transparent: true,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const raysSprite = new THREE.Sprite(raysMaterial);
  raysSprite.scale.set(20, 20, 10);
  sun.add(raysSprite);
  
  // --- إنشاء الحلقات (Rings) ---
  const ringGeometry = new THREE.RingGeometry(20, 20.05, 516);
  const ringMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    side: THREE.DoubleSide,
  });
  const ringMesh = new THREE.Mesh(ringGeometry, ringMaterial);
  ringMesh.position.set(0, 0, 0);
  ringMesh.rotation.x = Math.PI / 2;

  // --- تجميع الأرض والقمر ومحور دورانها حول الشمس ---
  
  const pivotEM = new THREE.Object3D();
  pivotEM.add(earthGroup);
  pivotEM.add(moonOrbitPivot); 
  
  // **هنا نقوم بتحديد موقع الأرض والقمر بالنسبة للشمس**
  pivotEM.position.x = EARTH_ORBIT_RADIUS;
  pivotEM.position.y = 0;
  pivotEM.position.z = 0;

  // إضافة الكائنات للمشهد
  scene.add(sun, ringMesh, pivotEM);

  const solarOrbitPivot = new THREE.Object3D();
solarOrbitPivot.add(pivotEM);
scene.add(solarOrbitPivot);

  // إرجاع الكائنات الرئيسية لاستخدامها في ملف `drow.js`
  return {
    earthGroup,
    earthRotationGroup,
    moonGroup,
    sun,
    ringMesh,
    pivotEM,
    particles,
    moonOrbitPivot,
    moonOrbitLine,
    solarOrbitPivot
  };
}