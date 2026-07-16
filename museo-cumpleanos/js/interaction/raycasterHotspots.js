// raycasterHotspots.js — Detección de objetos interactivos cercanos

import { CONFIG } from '../config.js';
import { hotspotObjects } from '../scene/roomBuilder.js';

const INTERACTION_DISTANCE = 4.0;
const PULSE_SPEED = 2.5;

export class HotspotDetector {
  constructor(camera, scene) {
    this.camera = camera;
    this.scene = scene;
    this.raycaster = new THREE.Raycaster();
    this.raycaster.far = INTERACTION_DISTANCE;

    this.activeHotspot = null;
    this.pulseTime = 0;

    this.promptEl = document.getElementById('interact-prompt');
    this.promptLabelEl = document.getElementById('interact-hotspot-name');

    this._onKeyDown = this._onKeyDown.bind(this);
    window.addEventListener('keydown', this._onKeyDown);

    this.onInteract = null; // callback(hotspotData)
  }

  _onKeyDown(e) {
    if (e.code === 'KeyE' && this.activeHotspot) {
      if (this.onInteract) {
        this.onInteract(this.activeHotspot.userData.hotspotData);
      }
    }
  }

  update(delta) {
    this.pulseTime += delta;

    // Raycaster desde centro de cámara hacia adelante
    this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);
    const intersects = this.raycaster.intersectObjects(hotspotObjects, false);

    if (intersects.length > 0 && intersects[0].distance < INTERACTION_DISTANCE) {
      const hit = intersects[0].object;
      this.activeHotspot = hit;

      // Mostrar prompt con animación pulsante
      if (this.promptEl) {
        this.promptEl.classList.add('visible');
        const scale = 1 + Math.sin(this.pulseTime * PULSE_SPEED) * 0.08;
        this.promptEl.style.transform = `translateX(-50%) scale(${scale})`;
      }
      if (this.promptLabelEl && hit.userData.hotspotData) {
        this.promptLabelEl.textContent = hit.userData.hotspotData.title;
      }
    } else {
      this.activeHotspot = null;
      if (this.promptEl) {
        this.promptEl.classList.remove('visible');
        this.promptEl.style.transform = 'translateX(-50%) scale(1)';
      }
    }
  }

  dispose() {
    window.removeEventListener('keydown', this._onKeyDown);
  }
}
