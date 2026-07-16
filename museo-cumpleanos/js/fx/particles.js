// particles.js — Sistema de partículas ambientales (pétalos/luces flotantes)

import { CONFIG } from '../config.js';
import { createParticleTexture } from '../utils/textureGenerator.js';
import { randomRange } from '../utils/mathHelpers.js';

const PARTICLE_COUNT = 70;
const SPREAD_X = 14;
const SPREAD_Y_MIN = 0.3;
const SPREAD_Y_MAX = 4.5;
const SPREAD_Z = 14;
const FALL_SPEED_MIN = 0.015;
const FALL_SPEED_MAX = 0.06;
const DRIFT_AMPLITUDE = 0.18;
const DRIFT_FREQ = 0.35;
const GRADIENT_BOTTOM = new THREE.Color(CONFIG.colors.rosaPolvo);
const GRADIENT_TOP = new THREE.Color(CONFIG.colors.lavendaSuave);

export class AmbientParticles {
  constructor(scene) {
    this.scene = scene;
    this.particleSystems = [];
    this.time = 0;
    this.currentRoomIndex = 0;

    this._initParticles();
  }

  _initParticles() {
    // Sistema de partículas global (sigue al jugador en Y, world en XZ)
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const velocities = new Float32Array(PARTICLE_COUNT);
    const phases = new Float32Array(PARTICLE_COUNT);
    const sizes = new Float32Array(PARTICLE_COUNT);
    const colors = new Float32Array(PARTICLE_COUNT * 3);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      positions[i * 3]     = randomRange(-SPREAD_X, SPREAD_X);
      positions[i * 3 + 1] = randomRange(SPREAD_Y_MIN, SPREAD_Y_MAX);
      positions[i * 3 + 2] = randomRange(-SPREAD_Z, SPREAD_Z);
      velocities[i]  = randomRange(FALL_SPEED_MIN, FALL_SPEED_MAX);
      phases[i]      = randomRange(0, Math.PI * 2);
      sizes[i]       = randomRange(8, 22);

      const tint = this._getGradientTint(positions[i * 3 + 1], null);
      colors[i * 3]     = tint.r;
      colors[i * 3 + 1] = tint.g;
      colors[i * 3 + 2] = tint.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const tex = createParticleTexture('#FFD4A8');
    const mat = new THREE.PointsMaterial({
      map: tex,
      size: 0.1,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
    });

    this.points = new THREE.Points(geo, mat);
    this.positions = positions;
    this.velocities = velocities;
    this.phases = phases;
    this.colors = colors;
    this.scene.add(this.points);
  }

  _getGradientTint(height, currentRoomColor) {
    const mix = Math.max(0, Math.min(1, (height - SPREAD_Y_MIN) / (SPREAD_Y_MAX - SPREAD_Y_MIN)));
    const tint = GRADIENT_BOTTOM.clone().lerp(GRADIENT_TOP, mix);

    if (currentRoomColor) {
      tint.lerp(new THREE.Color(currentRoomColor), 0.18);
    }

    return tint;
  }

  _updateColors(currentRoomColor) {
    if (!this.colors) return;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const idx = i * 3;
      const tint = this._getGradientTint(this.positions[idx + 1], currentRoomColor);
      this.colors[idx] = tint.r;
      this.colors[idx + 1] = tint.g;
      this.colors[idx + 2] = tint.b;
    }

    this.points.geometry.attributes.color.needsUpdate = true;
  }

  update(delta, cameraPosition, currentRoomColor) {
    this.time += delta;

    const pos = this.positions;
    const spread = SPREAD_X;
    const spreadZ = SPREAD_Z;

    // Actualizar color de partículas según sala actual
    if (currentRoomColor) {
      const col = new THREE.Color(currentRoomColor);
      const canvas = document.createElement('canvas');
      canvas.width = 1;
      canvas.height = 1;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = `rgb(${Math.floor(col.r*255)},${Math.floor(col.g*255)},${Math.floor(col.b*255)})`;
      ctx.fillRect(0, 0, 1, 1);
    }

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const idx = i * 3;

      // Movimiento sinusoidal en X
      pos[idx]     = cameraPosition.x - spread + ((pos[idx] - cameraPosition.x + spread + spread * 2) % (spread * 2));
      // Caída lenta en Y
      pos[idx + 1] -= this.velocities[i] * delta;
      // Movimiento sinusoidal en Z
      pos[idx + 2]  = cameraPosition.z - spreadZ + ((pos[idx + 2] - cameraPosition.z + spreadZ + spreadZ * 2) % (spreadZ * 2));

      // Deriva sinusoidal suave en X
      const driftX = Math.sin(this.time * DRIFT_FREQ + this.phases[i]) * DRIFT_AMPLITUDE * delta;
      pos[idx] += driftX;

      // Reciclar cuando cae muy abajo
      if (pos[idx + 1] < 0) {
        pos[idx]     = cameraPosition.x + randomRange(-spread, spread);
        pos[idx + 1] = SPREAD_Y_MAX + randomRange(0, 1);
        pos[idx + 2] = cameraPosition.z + randomRange(-spreadZ, spreadZ);
      }
    }

    this.points.geometry.attributes.position.needsUpdate = true;
    this._updateColors(currentRoomColor);
  }
}
