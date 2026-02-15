import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/* =========================================================
   SCENE SETUP
========================================================= */
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87CEEB);
scene.fog = new THREE.Fog(0x87CEEB, 40, 120);

/* =========================================================
   CAMERA
========================================================= */
const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);
camera.position.set(18, 12, 18);

/* =========================================================
   RENDERER
========================================================= */
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.physicallyCorrectLights = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

/* =========================================================
   CONTROLS
========================================================= */
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.minDistance = 8;
controls.maxDistance = 80;
controls.maxPolarAngle = Math.PI / 2;

/* =========================================================
   LIGHTING
========================================================= */
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
directionalLight.position.set(30, 40, 20);
directionalLight.castShadow = true;
directionalLight.shadow.camera.left = -60;
directionalLight.shadow.camera.right = 60;
directionalLight.shadow.camera.top = 60;
directionalLight.shadow.camera.bottom = -60;
directionalLight.shadow.camera.far = 150;
directionalLight.shadow.mapSize.set(2048, 2048);
scene.add(directionalLight);

const warmLight = new THREE.PointLight(0xffaa77, 0.6, 50);
warmLight.position.set(0, 6, 0);
scene.add(warmLight);

/* =========================================================
   FLOOR (GROUND)
========================================================= */
const groundGeometry = new THREE.PlaneGeometry(120, 120);
const groundMaterial = new THREE.MeshStandardMaterial({
    color: 0x6e8b3d,
    roughness: 0.9,
});
const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

/* =========================================================
   PATIO PLATFORM
========================================================= */
const patio = new THREE.Mesh(
    new THREE.BoxGeometry(20, 0.4, 12),
    new THREE.MeshStandardMaterial({ color: 0xd2b48c })
);
patio.position.set(0, 0.2, 14);
patio.receiveShadow = true;
scene.add(patio);

/* =========================================================
   GLASS MATERIAL (PHYSICAL)
========================================================= */
const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0,
    roughness: 0.05,
    transmission: 1,
    transparent: true,
    opacity: 1,
    ior: 1.5,
    thickness: 0.5
});

/* =========================================================
   GLASS DOOR
========================================================= */
const glassDoor = new THREE.Mesh(
    new THREE.BoxGeometry(3, 5, 0.15),
    glassMaterial
);
glassDoor.position.set(0, 2.5, 6.01);
glassDoor.castShadow = true;
scene.add(glassDoor);

/* =========================================================
   GLASS FRONT WALL
========================================================= */
const glassWall = new THREE.Mesh(
    new THREE.BoxGeometry(12, 5, 0.15),
    glassMaterial
);
glassWall.position.set(0, 2.5, 6.02);
scene.add(glassWall);

/* =========================================================
   PATIO GLASS ROOF
========================================================= */
const glassRoof = new THREE.Mesh(
    new THREE.BoxGeometry(20, 0.25, 12),
    glassMaterial
);
glassRoof.position.set(0, 6, 14);
glassRoof.castShadow = true;
scene.add(glassRoof);

/* Roof Support Beams */
const beamMaterial = new THREE.MeshStandardMaterial({ color: 0x444444 });

for (let x = -8; x <= 8; x += 8) {
    const beam = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 6, 0.4),
        beamMaterial
    );
    beam.position.set(x, 3, 14);
    beam.castShadow = true;
    scene.add(beam);
}

/* =========================================================
   MODEL LOADING
========================================================= */
const loader = new GLTFLoader();
let cafeModel;
const furnitureModels = [];

function loadModel(path, position, rotation, scale) {
    return new Promise((resolve, reject) => {
        loader.load(
            path,
            (gltf) => {
                const model = gltf.scene;

                model.traverse((child) => {
                    if (child.isMesh) {
                        child.castShadow = true;
                        child.receiveShadow = true;
                    }
                });

                model.position.set(position.x, position.y, position.z);
                model.rotation.set(rotation.x, rotation.y, rotation.z);
                model.scale.set(scale.x, scale.y, scale.z);

                scene.add(model);
                resolve(model);
            },
            undefined,
            reject
        );
    });
}

/* =========================================================
   LOAD CAFE MODEL
========================================================= */
loadModel(
    '/models/cafemh2.glb',
    { x: 0, y: 0, z: 0 },
    { x: 0, y: Math.PI, z: 0 },
    { x: 1, y: 1, z: 1 }
).then(model => {
    cafeModel = model;
});

/* =========================================================
   LOAD TREES OUTSIDE
========================================================= */
for (let i = -40; i <= 40; i += 20) {
    loadModel(
        '/models/tree.glb',
        { x: i, y: 0, z: 30 },
        { x: 0, y: Math.random() * Math.PI * 2, z: 0 },
        { x: 3, y: 3, z: 3 }
    );
}

/* =========================================================
   FURNITURE CONFIG
========================================================= */
const furnitureConfig = [
    {
        path: '/models/furniture.glb',
        position: { x: 4, y: 0, z: 12 },
        rotation: { x: 0, y: 0, z: 0 },
        scale: { x: 1, y: 1, z: 1 }
    }
];

async function loadAllFurniture() {
    for (const item of furnitureConfig) {
        const model = await loadModel(
            item.path,
            item.position,
            item.rotation,
            item.scale
        );
        furnitureModels.push(model);
    }
}
loadAllFurniture();

/* =========================================================
   DARK MODE TOGGLE (Press D)
========================================================= */
let isDarkMode = false;

function toggleDarkMode() {
    isDarkMode = !isDarkMode;

    if (isDarkMode) {
        scene.background = new THREE.Color(0x0f0f1a);
        scene.fog.color.set(0x0f0f1a);
        ambientLight.intensity = 0.2;
        directionalLight.intensity = 0.3;
        warmLight.intensity = 1.2;
    } else {
        scene.background = new THREE.Color(0x87CEEB);
        scene.fog.color.set(0x87CEEB);
        ambientLight.intensity = 0.6;
        directionalLight.intensity = 1.2;
        warmLight.intensity = 0.6;
    }
}

window.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'd') {
        toggleDarkMode();
    }
});

/* =========================================================
   RESIZE HANDLER
========================================================= */
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

/* =========================================================
   ANIMATION LOOP
========================================================= */
function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}

animate();
