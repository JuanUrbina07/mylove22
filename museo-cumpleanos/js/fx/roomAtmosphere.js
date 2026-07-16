// roomAtmosphere.js — Lerp de colores de fog y luces según sala actual

import { CONFIG } from '../config.js';
import { lerp, smoothstep } from '../utils/mathHelpers.js';

export class RoomAtmosphere {
  constructor(scene, ambientLight) {
    this.scene = scene;
    this.ambientLight = ambientLight;

    // Estado actual interpolado
    this.currentFogColor  = new THREE.Color(CONFIG.rooms[0].fogColor);
    this.targetFogColor   = new THREE.Color(CONFIG.rooms[0].fogColor);
    this.currentLightColor = new THREE.Color(CONFIG.rooms[0].lightColor);
    this.targetLightColor  = new THREE.Color(CONFIG.rooms[0].lightColor);

    this.lerpSpeed = 1.5; // unidades/segundo para las transiciones

    // Todas las salas incluyendo la final
    this.allRooms = [
      ...CONFIG.rooms,
      { ...CONFIG.finalRoom, fogColor: CONFIG.finalRoom.skyColorBottom, lightColor: CONFIG.finalRoom.lightColor }
    ];
  }

  // Determina en qué sala está el jugador y cuán cerca está de la siguiente
  getCurrentRoomData(playerPosition) {
    const pz = playerPosition.z;

    // Buscar sala más cercana
    let closestRoom = this.allRooms[0];
    let closestDist = Infinity;

    for (const room of this.allRooms) {
      const dz = Math.abs(pz - room.centerZ);
      if (dz < closestDist) {
        closestDist = dz;
        closestRoom = room;
      }
    }

    // Blend suave entre sala actual y la siguiente
    const idx = this.allRooms.indexOf(closestRoom);
    const nextRoom = this.allRooms[idx + 1] || closestRoom;
    const prevRoom = this.allRooms[idx - 1] || closestRoom;

    const distToNext = Math.abs(pz - nextRoom.centerZ);
    const distToPrev = Math.abs(pz - prevRoom.centerZ);

    // Factor de mezcla: 0 = en sala actual, 1 = en sala siguiente
    const blendToNext = Math.max(0, 1 - distToNext / (nextRoom.depth || 30));

    return { room: closestRoom, nextRoom, blendFactor: blendToNext };
  }

  update(delta, playerPosition) {
    const { room, nextRoom, blendFactor } = this.getCurrentRoomData(playerPosition);

    const baseBackground = new THREE.Color(CONFIG.colors.cremaBase);
    const fogA = new THREE.Color(room.fogColor).lerp(baseBackground, 0.88);
    const fogB = new THREE.Color(nextRoom.fogColor).lerp(baseBackground, 0.88);
    this.targetFogColor.copy(fogA).lerp(fogB, blendFactor * 0.12);

    const lightA = new THREE.Color(room.lightColor);
    const lightB = new THREE.Color(nextRoom.lightColor);
    this.targetLightColor.copy(lightA).lerp(lightB, blendFactor);

    // Lerp suave hacia el target
    const t = Math.min(1, delta * this.lerpSpeed * 0.25);
    this.currentFogColor.lerp(this.targetFogColor, t);
    this.currentLightColor.lerp(this.targetLightColor, t);

    // Aplicar a la escena
    if (this.scene.fog) {
      this.scene.fog.color.copy(this.currentFogColor);
    }

    this.scene.background = baseBackground;

    this.ambientLight.color.copy(this.currentLightColor);

    return room;
  }

  getCurrentParticleColor(playerPosition) {
    const { room } = this.getCurrentRoomData(playerPosition);
    return room.particleColor || room.lightColor;
  }
}
