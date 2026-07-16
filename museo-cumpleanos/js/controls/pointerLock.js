// pointerLock.js — Control de cámara con mouse via Pointer Lock API

import { CONFIG } from '../config.js';

export class PointerLockControls {
  constructor(camera, domElement) {
    this.camera = camera;
    this.domElement = domElement;
    this.isLocked = false;

    // Euler para rotación (sin gimbal lock)
    this.euler = new THREE.Euler(0, 0, 0, 'YXZ');
    this.minPolarAngle = 0;
    this.maxPolarAngle = Math.PI;
    this.sensitivity = 0.002;

    this._onMouseMove = this._onMouseMove.bind(this);
    this._onPointerlockChange = this._onPointerlockChange.bind(this);
    this._onPointerlockError = this._onPointerlockError.bind(this);

    this._connect();
  }

  _connect() {
    document.addEventListener('pointerlockchange', this._onPointerlockChange);
    document.addEventListener('pointerlockerror', this._onPointerlockError);
  }

  _onMouseMove(event) {
    if (!this.isLocked) return;

    const movementX = event.movementX || event.mozMovementX || event.webkitMovementX || 0;
    const movementY = event.movementY || event.mozMovementY || event.webkitMovementY || 0;

    this.euler.setFromQuaternion(this.camera.quaternion);
    this.euler.y -= movementX * this.sensitivity;
    this.euler.x -= movementY * this.sensitivity;
    this.euler.x = Math.max(
      Math.PI / 2 - this.maxPolarAngle,
      Math.min(Math.PI / 2 - this.minPolarAngle, this.euler.x)
    );
    this.euler.x = Math.max(-Math.PI / 2.5, Math.min(Math.PI / 2.5, this.euler.x));

    this.camera.quaternion.setFromEuler(this.euler);
  }

  _onPointerlockChange() {
    if (document.pointerLockElement === this.domElement) {
      this.isLocked = true;
      document.addEventListener('mousemove', this._onMouseMove);
      document.getElementById('pointer-lock-overlay')?.classList.add('hidden');
    } else {
      this.isLocked = false;
      document.removeEventListener('mousemove', this._onMouseMove);
      // Solo muestra overlay si el juego está activo y no hay modal
      const modal = document.getElementById('memory-modal');
      if (!modal?.classList.contains('visible') && window.gameState?.started) {
        document.getElementById('pointer-lock-overlay')?.classList.remove('hidden');
      }
    }
  }

  _onPointerlockError() {
    console.warn('PointerLock error');
  }

  lock() {
    this.domElement.requestPointerLock();
  }

  unlock() {
    document.exitPointerLock();
  }

  dispose() {
    document.removeEventListener('pointerlockchange', this._onPointerlockChange);
    document.removeEventListener('pointerlockerror', this._onPointerlockError);
    document.removeEventListener('mousemove', this._onMouseMove);
  }

  getDirection(v) {
    const direction = new THREE.Vector3(0, 0, -1);
    v.copy(direction).applyQuaternion(this.camera.quaternion);
    return v;
  }
}
