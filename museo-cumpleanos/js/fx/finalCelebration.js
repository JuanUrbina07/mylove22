// finalCelebration.js — Partículas doradas ascendentes + mensaje final

import { CONFIG } from '../config.js';
import { createParticleTexture } from '../utils/textureGenerator.js';
import { randomRange } from '../utils/mathHelpers.js';

const GOLD_COUNT = 500;

export class FinalCelebration {
  constructor(scene) {
    this.scene = scene;
    this.triggered = false;
    this.active = false;
    this.time = 0;
    this.goldPoints = null;
    this.goldPositions = null;
    this.goldVelocities = null;
    this.messageShown = false;

    this.fr = CONFIG.finalRoom;
  }

  trigger() {
    if (this.triggered) return;
    this.triggered = true;
    this.active = true;
    this._spawnGold();
    this._showFinalMessage();
  }

  _spawnGold() {
    const positions   = new Float32Array(GOLD_COUNT * 3);
    const velocities  = [];
    const cx = this.fr.centerX;
    const cz = this.fr.centerZ;

    for (let i = 0; i < GOLD_COUNT; i++) {
      const angle = randomRange(0, Math.PI * 2);
      const radius = randomRange(0, 8);
      positions[i * 3]     = cx + Math.cos(angle) * radius;
      positions[i * 3 + 1] = randomRange(0.5, 2.5);
      positions[i * 3 + 2] = cz + Math.sin(angle) * radius;
      velocities.push({
        x: randomRange(-0.5, 0.5),
        y: randomRange(0.8, 2.5),
        z: randomRange(-0.5, 0.5),
        drag: randomRange(0.92, 0.97),
        phase: randomRange(0, Math.PI * 2),
      });
    }

    this.goldPositions  = positions;
    this.goldVelocities = velocities;

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const tex = createParticleTexture('#F0D9A8');
    const mat = new THREE.PointsMaterial({
      map: tex,
      size: 0.18,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.goldPoints = new THREE.Points(geo, mat);
    this.scene.add(this.goldPoints);
  }

  _showFinalMessage() {
    const overlay = document.getElementById('final-message-overlay');
    if (!overlay) return;

    // Pequeño delay para que las partículas aparezcan primero
    setTimeout(() => {
      overlay.classList.add('visible');
      this._animateMessageLetterByLetter();
    }, 1200);
  }

  _animateMessageLetterByLetter() {
    const titleEl = document.getElementById('final-title');
    const msgEl   = document.getElementById('final-message-text');

    if (titleEl) {
      const name = CONFIG.nombreNovia;
      titleEl.textContent = '';
      const fullTitle = `Feliz Cumpleaños, ${name} ✨`;
      let i = 0;
      const typeTitle = () => {
        if (i < fullTitle.length) {
          titleEl.textContent += fullTitle[i++];
          setTimeout(typeTitle, 60);
        } else {
          // Después del título, mostrar el mensaje
          setTimeout(() => this._typeMessage(msgEl), 400);
        }
      };
      setTimeout(typeTitle, 500);
    }
  }

  _typeMessage(el) {
    if (!el) return;
    const lines = CONFIG.mensajeFinal.split('\n');
    el.innerHTML = '';
    let lineIndex = 0;

    const typeLine = (line, lineEl, charIdx) => {
      if (charIdx < line.length) {
        lineEl.textContent += line[charIdx];
        setTimeout(() => typeLine(line, lineEl, charIdx + 1), 35);
      } else if (lineIndex < lines.length) {
        // Siguiente línea
        setTimeout(() => {
          const newLine = document.createElement('p');
          el.appendChild(newLine);
          typeLine(lines[lineIndex], newLine, 0);
          lineIndex++;
        }, 200);
      }
    };

    if (lines.length > 0) {
      const firstLine = document.createElement('p');
      el.appendChild(firstLine);
      typeLine(lines[0], firstLine, 0);
      lineIndex = 1;
    }
  }

  update(delta) {
    if (!this.active || !this.goldPoints) return;
    this.time += delta;

    const pos = this.goldPositions;
    const cx = this.fr.centerX;
    const cz = this.fr.centerZ;

    for (let i = 0; i < GOLD_COUNT; i++) {
      const idx = i * 3;
      const vel = this.goldVelocities[i];

      // Física simple con drag
      vel.y  *= vel.drag;
      vel.x  *= vel.drag;
      vel.z  *= vel.drag;

      pos[idx]     += vel.x * delta;
      pos[idx + 1] += vel.y * delta;
      pos[idx + 2] += vel.z * delta;

      // Leve movimiento sinusoidal
      pos[idx] += Math.sin(this.time * 0.8 + vel.phase) * 0.003;

      // Reciclar si sube demasiado o se aleja
      if (pos[idx + 1] > 8 || pos[idx + 1] < 0) {
        const angle  = randomRange(0, Math.PI * 2);
        const radius = randomRange(0, 8);
        pos[idx]     = cx + Math.cos(angle) * radius;
        pos[idx + 1] = 0.3;
        pos[idx + 2] = cz + Math.sin(angle) * radius;
        vel.y = randomRange(0.5, 1.5);
        vel.x = randomRange(-0.3, 0.3);
        vel.z = randomRange(-0.3, 0.3);
        vel.drag = randomRange(0.93, 0.98);
      }
    }

    this.goldPoints.geometry.attributes.position.needsUpdate = true;

    // Fade out gradual después de un rato (mantiene solo un flujo continuo)
    if (this.time > 8) {
      const mat = this.goldPoints.material;
      mat.opacity = Math.max(0.3, mat.opacity - delta * 0.05);
    }
  }
}
