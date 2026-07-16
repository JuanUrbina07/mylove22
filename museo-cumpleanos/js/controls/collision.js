// collision.js — Colisión AABB jugador-paredes (deslizamiento en X/Z independiente)

import { CONFIG } from '../config.js';
import { clamp } from '../utils/mathHelpers.js';

export class CollisionSystem {
  constructor() {
    this.walls = []; // Array de { minX, maxX, minZ, maxZ }
    this.playerRadius = CONFIG.scene.playerRadius;
  }

  addWall(minX, maxX, minZ, maxZ) {
    this.walls.push({ minX, maxX, minZ, maxZ });
  }

  addRoomWalls(room, isFirstRoom) {
    const hw = room.width / 2;
    const hd = room.depth / 2;
    const cx = room.centerX;
    const cz = room.centerZ;
    const t = 0.5; // grosor de pared
    const dw = 3.5; // DOOR_WIDTH (debe coincidir con roomBuilder.js)

    // Norte (siempre con puerta al centro conectando al pasillo/siguiente sala)
    // Segmento izquierdo
    this.walls.push({ minX: cx - hw, maxX: cx - dw / 2, minZ: cz - hd - t, maxZ: cz - hd + t });
    // Segmento derecho
    this.walls.push({ minX: cx + dw / 2, maxX: cx + hw, minZ: cz - hd - t, maxZ: cz - hd + t });

    // Sur (con puerta si no es la primera sala)
    if (!isFirstRoom) {
      // Segmento izquierdo
      this.walls.push({ minX: cx - hw, maxX: cx - dw / 2, minZ: cz + hd - t, maxZ: cz + hd + t });
      // Segmento derecho
      this.walls.push({ minX: cx + dw / 2, maxX: cx + hw, minZ: cz + hd - t, maxZ: cz + hd + t });
    } else {
      // Sólida (primera sala)
      this.walls.push({ minX: cx - hw, maxX: cx + hw, minZ: cz + hd - t, maxZ: cz + hd + t });
    }

    // Este (sólida)
    this.walls.push({ minX: cx + hw - t, maxX: cx + hw + t, minZ: cz - hd, maxZ: cz + hd });
    // Oeste (sólida)
    this.walls.push({ minX: cx - hw - t, maxX: cx - hw + t, minZ: cz - hd, maxZ: cz + hd });
  }

  addCorridorWalls(corridor) {
    const hw = corridor.width / 2;
    const cx = corridor.centerX;
    const cz = corridor.centerZ;
    const halfLen = corridor.length / 2;
    const t = 0.5;

    // Corredores van en Z (norte-sur)
    this.walls.push({ minX: cx + hw - t, maxX: cx + hw + t, minZ: cz - halfLen, maxZ: cz + halfLen });
    this.walls.push({ minX: cx - hw - t, maxX: cx - hw + t, minZ: cz - halfLen, maxZ: cz + halfLen });
  }

  clear() {
    this.walls = [];
  }

  // Resuelve colisiones en X y Z de forma independiente (permite deslizamiento suave)
  resolve(position, delta) {
    const r = this.playerRadius;

    // Primero aplicar X
    const newX = position.x + delta.x;
    const newZ = position.z;

    let resolvedX = newX;
    for (const wall of this.walls) {
      if (newX - r < wall.maxX && newX + r > wall.minX &&
          newZ - r < wall.maxZ && newZ + r > wall.minZ) {
        // Penetración en X
        const overlapRight = (newX + r) - wall.minX;
        const overlapLeft  = wall.maxX - (newX - r);
        if (Math.abs(overlapRight) < Math.abs(overlapLeft)) {
          resolvedX = wall.minX - r;
        } else {
          resolvedX = wall.maxX + r;
        }
      }
    }

    // Luego aplicar Z
    const newZ2 = newZ + delta.z;
    let resolvedZ = newZ2;

    for (const wall of this.walls) {
      if (resolvedX - r < wall.maxX && resolvedX + r > wall.minX &&
          newZ2 - r < wall.maxZ && newZ2 + r > wall.minZ) {
        // Penetración en Z
        const overlapFront = (newZ2 + r) - wall.minZ;
        const overlapBack  = wall.maxZ - (newZ2 - r);
        if (Math.abs(overlapFront) < Math.abs(overlapBack)) {
          resolvedZ = wall.minZ - r;
        } else {
          resolvedZ = wall.maxZ + r;
        }
      }
    }

    position.x = resolvedX;
    position.z = resolvedZ;

    // Limitar al jugador dentro de la sala final si cruza el umbral
    const fr = CONFIG.finalRoom;
    if (position.z < -100) {
      const dx = position.x - fr.centerX;
      const dz = position.z - fr.centerZ;
      const dist = Math.sqrt(dx * dx + dz * dz);
      const maxDist = fr.radius - r;
      if (dist > maxDist) {
        const angle = Math.atan2(dz, dx);
        position.x = fr.centerX + Math.cos(angle) * maxDist;
        position.z = fr.centerZ + Math.sin(angle) * maxDist;
      }
    }
  }
}
