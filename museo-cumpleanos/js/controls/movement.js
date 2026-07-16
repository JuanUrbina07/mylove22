// movement.js — WASD con aceleración/deceleración y camera bobbing

import { CONFIG } from '../config.js';
import { lerp, clamp } from '../utils/mathHelpers.js';

export class PlayerMovement {
  constructor(camera, controls) {
    this.camera = camera;
    this.controls = controls;

    this.velocity = new THREE.Vector3();
    this.direction = new THREE.Vector3();
    this.targetVelocity = new THREE.Vector3();

    // Estado de teclas
    this.keys = {
      forward: false,
      backward: false,
      left: false,
      right: false,
      sprint: false,
    };

    // Camera bobbing
    this.bobTimer = 0;
    this.baseHeight = CONFIG.scene.playerHeight;
    this.isMoving = false;
    this.bobActive = false;
    this.bobSmooth = 0;

    // Aceleración
    this.acceleration = 15.0;
    this.deceleration = 12.0;

    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
  }

  _onKeyDown(e) {
    switch (e.code) {
      case 'KeyW': case 'ArrowUp':    this.keys.forward  = true; break;
      case 'KeyS': case 'ArrowDown':  this.keys.backward = true; break;
      case 'KeyA': case 'ArrowLeft':  this.keys.left     = true; break;
      case 'KeyD': case 'ArrowRight': this.keys.right    = true; break;
      case 'ShiftLeft': case 'ShiftRight': this.keys.sprint = true; break;
    }
  }

  _onKeyUp(e) {
    switch (e.code) {
      case 'KeyW': case 'ArrowUp':    this.keys.forward  = false; break;
      case 'KeyS': case 'ArrowDown':  this.keys.backward = false; break;
      case 'KeyA': case 'ArrowLeft':  this.keys.left     = false; break;
      case 'KeyD': case 'ArrowRight': this.keys.right    = false; break;
      case 'ShiftLeft': case 'ShiftRight': this.keys.sprint = false; break;
    }
  }

  update(delta, isPaused = false) {
    if (isPaused) {
      // Deceleración suave al pausar
      this.velocity.x = lerp(this.velocity.x, 0, delta * this.deceleration);
      this.velocity.z = lerp(this.velocity.z, 0, delta * this.deceleration);
      return new THREE.Vector3();
    }

    const speed = CONFIG.scene.playerSpeed *
      (this.keys.sprint ? CONFIG.scene.playerSprintMultiplier : 1.0);

    // Dirección de movimiento deseada (en espacio de cámara)
    this.direction.set(0, 0, 0);
    if (this.keys.forward)  this.direction.z -= 1;
    if (this.keys.backward) this.direction.z += 1;
    if (this.keys.left)     this.direction.x -= 1;
    if (this.keys.right)    this.direction.x += 1;

    const isMoving = this.direction.lengthSq() > 0;

    if (isMoving) {
      this.direction.normalize();

      // Proyectar dirección en plano XZ según orientación de cámara
      const cameraDir = new THREE.Vector3();
      this.camera.getWorldDirection(cameraDir);
      cameraDir.y = 0;
      cameraDir.normalize();

      const right = new THREE.Vector3();
      right.crossVectors(cameraDir, new THREE.Vector3(0, 1, 0)).normalize();

      const forward = cameraDir.clone().multiplyScalar(-1);

      const targetX = (this.direction.x * right.x + this.direction.z * forward.x) * speed;
      const targetZ = (this.direction.x * right.z + this.direction.z * forward.z) * speed;

      this.velocity.x = lerp(this.velocity.x, targetX, delta * this.acceleration);
      this.velocity.z = lerp(this.velocity.z, targetZ, delta * this.acceleration);
    } else {
      // Frenado suave
      this.velocity.x = lerp(this.velocity.x, 0, delta * this.deceleration);
      this.velocity.z = lerp(this.velocity.z, 0, delta * this.deceleration);
    }

    // Camera bobbing
    this.bobSmooth = lerp(this.bobSmooth, isMoving ? 1 : 0, delta * 6);
    if (this.bobSmooth > 0.01) {
      const freq = CONFIG.scene.bobbingFrequency * (this.keys.sprint ? 1.5 : 1.0);
      this.bobTimer += delta * freq * Math.PI * 2;
      const bobY = Math.sin(this.bobTimer) * CONFIG.scene.bobbingAmplitude * this.bobSmooth;
      const bobX = Math.cos(this.bobTimer * 0.5) * CONFIG.scene.bobbingAmplitude * 0.3 * this.bobSmooth;
      this.camera.position.y = this.baseHeight + bobY;
    } else {
      this.camera.position.y = lerp(this.camera.position.y, this.baseHeight, delta * 8);
    }

    return this.velocity.clone().multiplyScalar(delta);
  }

  dispose() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
  }
}
