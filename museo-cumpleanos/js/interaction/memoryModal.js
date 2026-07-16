// memoryModal.js — Overlay HTML para mostrar recuerdos

import { CONFIG } from '../config.js';

export class MemoryModal {
  constructor() {
    this.modal      = document.getElementById('memory-modal');
    this.closeBtn   = document.getElementById('modal-close-btn');
    this.photoEl    = document.getElementById('modal-photo');
    this.titleEl    = document.getElementById('modal-title');
    this.textEl     = document.getElementById('modal-text');
    this.overlayEl  = document.getElementById('modal-overlay');

    this.isOpen = false;
    this.onClose = null; // callback

    this._setupEvents();
  }

  _setupEvents() {
    this.closeBtn?.addEventListener('click', () => this.close());
    this.overlayEl?.addEventListener('click', () => this.close());

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && this.isOpen) this.close();
    });
  }

  open(hotspotData) {
    if (!this.modal) return;
    this.isOpen = true;

    // Poblar contenido
    if (this.titleEl) this.titleEl.textContent = hotspotData.title || '';
    if (this.textEl)  this.textEl.textContent  = hotspotData.text  || '';

    if (this.photoEl) {
      this.photoEl.src = '';
      this.photoEl.style.opacity = '0';

      const img = new Image();
      img.onload = () => {
        this.photoEl.src = img.src;
        setTimeout(() => {
          this.photoEl.style.opacity = '1';
          this.photoEl.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) scale(1)';
        }, 50);
      };
      img.onerror = () => {
        // Usar placeholder canvas
        const canvas = document.createElement('canvas');
        canvas.width = 400;
        canvas.height = 300;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = hotspotData.roomColor || '#FCE0C8';
        ctx.fillRect(0, 0, 400, 300);
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.font = 'bold 80px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('♡', 200, 150);
        this.photoEl.src = canvas.toDataURL();
        setTimeout(() => {
          this.photoEl.style.opacity = '1';
          this.photoEl.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) scale(1)';
        }, 50);
      };
      // Efecto tilt inicial
      this.photoEl.style.transform = 'perspective(800px) rotateX(4deg) rotateY(-4deg) scale(0.95)';
      this.photoEl.style.transition = 'opacity 0.5s ease, transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)';
      img.src = hotspotData.photo ? encodeURI(hotspotData.photo) : '';
    }

    // Mostrar modal con animación
    this.modal.classList.add('visible');
    document.body.classList.add('modal-open');
  }

  close() {
    if (!this.modal || !this.isOpen) return;
    this.isOpen = false;

    this.modal.classList.remove('visible');
    document.body.classList.remove('modal-open');

    if (this.onClose) this.onClose();
  }
}
