// sceneSetup.js — Inicializa renderer, cámara, luces globales, fog

import { CONFIG } from '../config.js';

export function initScene() {
  // ── Renderer ──────────────────────────────────────────────────────
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.82;
  renderer.outputEncoding = THREE.sRGBEncoding;
  document.getElementById('canvas-container').appendChild(renderer.domElement);

  // ── Escena ────────────────────────────────────────────────────────
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(CONFIG.colors.rosaPolvo);

  // Fog atmosférico
  scene.fog = new THREE.Fog(
    new THREE.Color(CONFIG.colors.lavendaSuave),
    CONFIG.scene.fogNear,
    CONFIG.scene.fogFar
  );

  // ── Cámara ────────────────────────────────────────────────────────
  const camera = new THREE.PerspectiveCamera(
    70,
    window.innerWidth / window.innerHeight,
    0.1,
    200
  );
  camera.position.set(
    CONFIG.rooms[0].centerX,
    CONFIG.scene.playerHeight,
    CONFIG.rooms[0].centerZ + CONFIG.rooms[0].depth / 2 - 2
  );

  // ── Luces globales ────────────────────────────────────────────────
  const ambientLight = new THREE.AmbientLight(0xf7d5ec, 0.28);
  scene.add(ambientLight);

  const hemisphereLight = new THREE.HemisphereLight(0xfff4fb, 0xe4c7f2, 0.22);
  scene.add(hemisphereLight);

  // Luz direccional suave (sin sombras duras)
  const dirLight = new THREE.DirectionalLight(0xf3c7e7, 0.14);
  dirLight.position.set(4, 8, 3);
  scene.add(dirLight);

  // ── Clock ─────────────────────────────────────────────────────────
  const clock = new THREE.Clock();

  // ── Resize handler ────────────────────────────────────────────────
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  });

  return { renderer, scene, camera, clock, ambientLight, hemisphereLight };
}
