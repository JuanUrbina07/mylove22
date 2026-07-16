// main.js — Punto de entrada: inicializa la escena y el game loop

import { CONFIG } from './config.js';
import { initScene } from './scene/sceneSetup.js';
import { buildAllRooms } from './scene/roomBuilder.js';
import { buildCorridors } from './scene/corridors.js';
import { SkyFinalRoom } from './scene/skyFinalRoom.js';
import { PointerLockControls } from './controls/pointerLock.js';
import { PlayerMovement } from './controls/movement.js';
import { CollisionSystem } from './controls/collision.js';
import { AmbientParticles } from './fx/particles.js';
import { RoomAtmosphere } from './fx/roomAtmosphere.js';
import { FinalCelebration } from './fx/finalCelebration.js';
import { HotspotDetector } from './interaction/raycasterHotspots.js';
import { MemoryModal } from './interaction/memoryModal.js';
import { createGalleryRooms } from './data/galleryCatalog.js';

// ── Estado global del juego ────────────────────────────────────────────
window.gameState = {
  started: false,
  paused: false,
  modalOpen: false,
  finalRoomReached: false,
};

// ── Inicialización ─────────────────────────────────────────────────────
let renderer, scene, camera, clock, ambientLight, hemisphereLight;
let controls, movement, collision;
let particles, atmosphere, finalCelebration, skyFinal;
let hotspotDetector, memoryModal;
let ambientAudio;

async function init() {
  // ── Pantalla de carga ─────────────────────────────────────────────
  showLoadingScreen();

  ambientAudio = document.getElementById('ambient-audio');

  // ── Escena base ───────────────────────────────────────────────────
  ({ renderer, scene, camera, clock, ambientLight, hemisphereLight } = initScene());

  // ── Colisiones ────────────────────────────────────────────────────
  collision = new CollisionSystem();

  // ── Construcción del mundo ────────────────────────────────────────
  const phrases = await loadPhrases();
  const galleryRooms = createGalleryRooms(phrases);
  buildAllRooms(scene, collision, galleryRooms);
  buildCorridors(scene, collision);

  // ── Controles ─────────────────────────────────────────────────────
  controls = new PointerLockControls(camera, renderer.domElement);
  movement = new PlayerMovement(camera, controls);

  // ── Efectos ───────────────────────────────────────────────────────
  particles = new AmbientParticles(scene);
  atmosphere = new RoomAtmosphere(scene, ambientLight);
  finalCelebration = new FinalCelebration(scene);
  skyFinal = new SkyFinalRoom(scene);

  // ── Interacción ───────────────────────────────────────────────────
  hotspotDetector = new HotspotDetector(camera, scene);
  memoryModal = new MemoryModal();

  // Conectar interacción con modal y progreso
  hotspotDetector.onInteract = (hotspotData) => {
    if (window.gameState.modalOpen) return;
    window.gameState.modalOpen = true;
    window.gameState.paused = true;
    controls.unlock();
    memoryModal.open(hotspotData);
  };

  memoryModal.onClose = () => {
    window.gameState.modalOpen = false;
    window.gameState.paused = false;
    // Pequeño delay para reactivar el pointer lock
    setTimeout(() => {
      if (window.gameState.started) controls.lock();
    }, 200);
  };

  // ── UI Events ─────────────────────────────────────────────────────
  setupUI();

  // ── Simular carga ─────────────────────────────────────────────────
  setTimeout(() => {
    hideLoadingScreen();
    showWelcomeScreen();
  }, 1200);
}

function setupUI() {
  // Botón de inicio
  const startBtn = document.getElementById('start-btn');
  if (startBtn) {
    startBtn.addEventListener('click', startGame);
  }

  // Click en canvas para retomar pointer lock
  renderer.domElement.addEventListener('click', () => {
    if (window.gameState.started && !window.gameState.modalOpen) {
      controls.lock();
    }
  });

  // Pointer lock overlay — click para retomar
  const plOverlay = document.getElementById('pointer-lock-overlay');
  if (plOverlay) {
    plOverlay.addEventListener('click', () => {
      if (window.gameState.started && !window.gameState.modalOpen) {
        controls.lock();
      }
    });
  }

  // Botón cerrar modal final
  const closeFinalBtn = document.getElementById('close-final-btn');
  if (closeFinalBtn) {
    closeFinalBtn.addEventListener('click', () => {
      document.getElementById('final-message-overlay')?.classList.remove('visible');
      window.gameState.started = false;
      window.gameState.paused = true;
      window.gameState.modalOpen = false;
      controls.unlock();

      // Intentar cerrar la pestaña; si el navegador lo bloquea, salir de la app igual
      window.close();
      window.location.replace('about:blank');
    });
  }

  const restartFinalBtn = document.getElementById('restart-final-btn');
  if (restartFinalBtn) {
    restartFinalBtn.addEventListener('click', () => {
      window.location.reload();
    });
  }
}

function startGame() {
  const welcomeScreen = document.getElementById('welcome-screen');
  if (welcomeScreen) {
    welcomeScreen.classList.add('fade-out');
    setTimeout(() => {
      welcomeScreen.style.display = 'none';
    }, 800);
  }

  window.gameState.started = true;
  playAmbientAudio();
  controls.lock();
  clock.start();
  requestAnimationFrame(gameLoop);
}

async function loadPhrases() {
  try {
    const response = await fetch(new URL('../assets/phrases.txt', import.meta.url));
    if (!response.ok) return [];

    const content = await response.text();
    return content
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

function playAmbientAudio() {
  if (!ambientAudio) return;

  ambientAudio.loop = false;
  ambientAudio.currentTime = 0;
  const playback = ambientAudio.play();
  if (playback?.catch) {
    playback.catch(() => {});
  }
}

// ── Game Loop ──────────────────────────────────────────────────────────
function gameLoop() {
  requestAnimationFrame(gameLoop);

  const delta = Math.min(clock.getDelta(), 0.05); // cap delta a 50ms

  if (!window.gameState.started) return;

  // ── Movimiento ───────────────────────────────────────────────────
  const isPaused = window.gameState.paused || !controls.isLocked;
  const displacement = movement.update(delta, isPaused);

  // ── Colisión ─────────────────────────────────────────────────────
  if (!isPaused) {
    collision.resolve(camera.position, displacement);
  }

  // ── Atmósfera ────────────────────────────────────────────────────
  const currentRoom = atmosphere.update(delta, camera.position);

  // ── Partículas ───────────────────────────────────────────────────
  const particleColor = atmosphere.getCurrentParticleColor(camera.position);
  particles.update(delta, camera.position, particleColor);

  // ── Sky final ────────────────────────────────────────────────────
  skyFinal.update(delta);

  // ── Detección sala final ─────────────────────────────────────────
  const distToFinal = Math.abs(camera.position.z - CONFIG.finalRoom.centerZ);
  if (distToFinal < CONFIG.finalRoom.radius && !window.gameState.finalRoomReached) {
    window.gameState.finalRoomReached = true;
    finalCelebration.trigger();
  }

  // ── Celebración dorada ───────────────────────────────────────────
  finalCelebration.update(delta);

  // ── Hotspots ─────────────────────────────────────────────────────
  if (!window.gameState.paused) {
    hotspotDetector.update(delta);
  }

  // ── Render ───────────────────────────────────────────────────────
  renderer.render(scene, camera);
}

// ── Pantallas UI ───────────────────────────────────────────────────────
function showLoadingScreen() {
  const loading = document.getElementById('loading-screen');
  if (loading) loading.style.display = 'flex';
}

function hideLoadingScreen() {
  const loading = document.getElementById('loading-screen');
  if (loading) {
    loading.classList.add('fade-out');
    setTimeout(() => { loading.style.display = 'none'; }, 600);
  }
}

function showWelcomeScreen() {
  const welcome = document.getElementById('welcome-screen');
  if (welcome) {
    welcome.style.display = 'flex';
    setTimeout(() => welcome.classList.add('visible'), 50);
  }
}

// ── Arrancar ───────────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', init);
