// skyFinalRoom.js — Sala final especial (domo + animaciones)
// La geometría ya se construye en roomBuilder.js
// Este módulo maneja la animación continua del domo

import { CONFIG } from '../config.js';

export class SkyFinalRoom {
  constructor(scene) {
    this.scene = scene;
    this.domeMesh = null;
    this.rotationSpeed = 0.0003;
    this.time = 0;

    this._findDome();
  }

  _findDome() {
    this.scene.traverse(obj => {
      if (obj.isMesh && obj.geometry && obj.geometry.type === 'SphereGeometry') {
        this.domeMesh = obj;
      }
    });
  }

  update(delta) {
    this.time += delta;

    if (this.domeMesh) {
      // Rotación lentísima del domo
      this.domeMesh.rotation.y += this.rotationSpeed;
    }
  }
}
