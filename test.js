import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import * as dat from "dat.gui" ;

// const canvas = new THREE.canvas() ;
console.log(dat) ;
const scene = new THREE.Scene();

const gui = new dat.GUI() ;
//scene.add(gui) ;
const cubeTextureLoader = new THREE.CubeTextureLoader() ;

const enviromentMap = cubeTextureLoader.load([
  "./cube/table_mountain_px.png" ,
  "./cube/table_mountain_nx.png" ,
  "./cube/table_mountain_py.png" ,
  "./cube/table_mountain_ny.png" ,
  "./cube/table_mountain_pz.png" ,
  "./cube/table_mountain_nz.png" 
]) ;


//const cubeTextureLoader2 = new THREE.CubeTextureLoader() ;

const enviromentMap2 = cubeTextureLoader.load([
  "./cube2/px.jpg" ,
  "./cube2/nx.jpg" ,
  "./cube2/py.jpg" ,
  "./cube2/ny.jpg" ,
  "./cube2/pz.jpg" ,
  "./cube2/nz.jpg" 
]) ;

const enviromentMap3 = cubeTextureLoader.load([
  "./Milk_Way/dark-s_px.jpg" ,
  "./Milk_Way/dark-s_nx.jpg" ,
  "./Milk_Way/dark-s_py.jpg" ,
  "./Milk_Way/dark-s_ny.jpg" ,
  "./Milk_Way/dark-s_pz.jpg" ,
  "./Milk_Way/dark-s_nz.jpg" 
]) ;


scene.background = enviromentMap3 ;
scene.environment = enviromentMap3 ;


// const axesHelper = new THREE.AxesHelper(10) ;
// scene.add(axesHelper) ;

const loadingManager = new THREE.LoadingManager() ;
const colorTexture = new THREE.TextureLoader(loadingManager) ;

const earth = colorTexture.load("planet/earth_day_4096.jpg") ;
const moon = colorTexture.load("planet/moon_1024.jpg") ;
console.log(earth);


const sizes = {
  width : window.innerWidth ,
  height : window.innerHeight  
} ;

const camera = new THREE.PerspectiveCamera(75, sizes.width/ sizes.height, 0.1, 1000);
camera.position.y = 0.5 ;
camera.position.z = 5;

const cursor = {
  x : 0 ,
  y : 0 
} ;

window.addEventListener("mousemove" , (mouseEvent) => {
  cursor.x = mouseEvent.clientX / sizes.width - 0.5 ;
  cursor.y = mouseEvent.clientY / sizes.height - 0.5 ;
}) ;

const canvas = document.querySelector("canvas.webgl") ;
const renderer = new THREE.WebGLRenderer({
  canvas
});

renderer.setSize(sizes.width, sizes.height);
//renderer.setAnimationLoop(animate);
//document.body.appendChild(renderer.domElement);

window.addEventListener("resize" , ()=> {
  sizes.width = window.innerWidth ;
  sizes.height = window.innerHeight ;
  camera.aspect = sizes.width / sizes.height ;
  camera.updateProjectionMatrix() ;
  renderer.setSize(sizes.width, sizes.height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio , 2 )) ;

}) ;

// const geometry1 = new THREE.BoxGeometry(1, 1, 1);
// const material1 = new THREE.MeshPhongMaterial({ color: 0xff0555, shininess: 100 });
// const cube1 = new THREE.Mesh(geometry1, material1);
// cube1.position.x = -2 ;

const geometry2 = new THREE.BoxGeometry(1, 1, 1);
const material2 = new THREE.MeshPhongMaterial({ color: 0xfffff0, shininess: 100 });
const cube2 = new THREE.Mesh(geometry2, material2);
cube2.rotation.z = Math.PI * 0.25 ;
//gui.add(cube2,"visible") ;

// const starsGeometry = new THREE.BufferGeometry() ;
// const starsMaterial = new THREE.PointsMaterial({color : 0xff00ff , size : 1.5}) ;
// const stars = new THREE.Points(starsGeometry , starsMaterial) ;
// stars.position.x = -0.7 ;
// scene.add(stars) ;

// const geometry3 = new THREE.BoxGeometry(1, 1, 1);
// const material3 = new THREE.MeshPhongMaterial({ color: 0xff3455, shininess: 100 });
// const cube3 = new THREE.Mesh(geometry3, material3);
// cube3.position.x = 2 ;

// const group = new THREE.Group();
// scene.add(group) ;

// group.add(cube1 , cube2 ,cube3) ;

const sphereMaterial = new THREE.MeshPhongMaterial({shininess : 10}) ;
sphereMaterial.map = earth ;
sphereMaterial.alphaMap = earth ; 
const sphere = new THREE.Mesh(
new THREE.SphereGeometry(2 , 512 , 512) ,
sphereMaterial 
) ;

// function init () {
// const gui2 = new dat.GUI() ;
// gui2.add(sphere,'visible') ;
// } ;
// init() ;

const sphere2Material = new THREE.MeshPhongMaterial({shininess : 10}) ;
sphere2Material.map = moon ;
sphere2Material.alphaMap = moon ; 
const sphere2 = new THREE.Mesh(
new THREE.SphereGeometry(0.5 , 128 , 128 ) ,
sphere2Material 
) ;
sphere2.position.set(0 , 2 , 2) ;

scene.add( sphere , sphere2) ;

const orbitControls = new OrbitControls(camera,canvas) ;
orbitControls.enableDamping = true ; 

const light = new THREE.DirectionalLight(0xffffff);
const ambientL = new THREE.AmbientLight(0x333333) ;
const specularL = new THREE.SpotLight(0xdddddd) ;
specularL.position.set(0, 1, 1).normalize();
ambientL.position.set(0, 1, 1).normalize();
light.position.set(0, 1, 1).normalize();
scene.add(light , ambientL , specularL);


renderer.render(scene,camera) ;