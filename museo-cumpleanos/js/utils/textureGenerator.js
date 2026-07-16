// textureGenerator.js — Genera texturas programáticas via Canvas

export function createParticleSprite(color = '#ffffff', size = 64) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const gradient = ctx.createRadialGradient(
    size / 2, size / 2, 0,
    size / 2, size / 2, size / 2
  );
  gradient.addColorStop(0, color);
  gradient.addColorStop(0.4, color.replace(')', ', 0.6)').replace('rgb', 'rgba'));
  gradient.addColorStop(1, 'rgba(0,0,0,0)');

  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  ctx.fill();

  return canvas;
}

export function createParticleTexture(color = '#ffffff', size = 64) {
  const canvas = createParticleSprite(color, size);
  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

export function createPhotoPlaceholder(width = 512, height = 512, roomColor = '#FCE0C8', title = 'Recuerdo', index = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Fondo con color de sala
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, roomColor);
  gradient.addColorStop(1, lightenColor(roomColor, 40));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Borde decorativo
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 8;
  ctx.strokeRect(20, 20, width - 40, height - 40);

  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.lineWidth = 2;
  ctx.strokeRect(30, 30, width - 60, height - 60);

  // Ícono de corazón
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.font = `${width * 0.25}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('♡', width / 2, height * 0.38);

  // Título
  ctx.fillStyle = 'rgba(100,60,60,0.8)';
  ctx.font = `bold ${Math.floor(width * 0.07)}px "Georgia", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Wrap text
  const words = title.split(' ');
  let line = '';
  let lines = [];
  const maxWidth = width - 80;
  const lineHeight = Math.floor(width * 0.09);

  for (let word of words) {
    const testLine = line + word + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line !== '') {
      lines.push(line.trim());
      line = word + ' ';
    } else {
      line = testLine;
    }
  }
  lines.push(line.trim());

  const startY = height * 0.65;
  lines.forEach((l, i) => {
    ctx.fillText(l, width / 2, startY + i * lineHeight);
  });

  // Número
  ctx.fillStyle = 'rgba(100,60,60,0.5)';
  ctx.font = `${Math.floor(width * 0.05)}px "Georgia", serif`;
  ctx.fillText(`#${index}`, width / 2, height * 0.88);

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

export function createFrameTexture(color = '#FCE0C8', width = 64, height = 64) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = lightenColor(color, 20);
  ctx.fillRect(0, 0, width, height);

  // Marco
  ctx.strokeStyle = darkenColor(color, 30);
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, width - 6, height - 6);

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

export function createSkyGradientTexture(colorTop = '#D9C4EE', colorBottom = '#FDF6F0') {
  const canvas = document.createElement('canvas');
  canvas.width = 2;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const gradient = ctx.createLinearGradient(0, 0, 0, 512);
  gradient.addColorStop(0, colorTop);
  gradient.addColorStop(1, colorBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 2, 512);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

export function createFloorTexture(color = '#FDF6F0') {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = color;
  ctx.fillRect(0, 0, size, size);

  // Patrón muy suave para el suelo
  ctx.strokeStyle = lightenColor(color, 14);
  ctx.lineWidth = 1;
  const tile = size / 5;
  for (let x = 0; x <= size; x += tile) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();
  }
  for (let y = 0; y <= size; y += tile) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(6, 6);
  return texture;
}

export function createWallTexture(color = '#FCE0C8') {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const gradient = ctx.createLinearGradient(0, 0, size, size);
  gradient.addColorStop(0, lightenColor(color, 14));
  gradient.addColorStop(0.5, color);
  gradient.addColorStop(1, darkenColor(color, 10));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  // Tapizado acolchado: rombos suaves con botones discretos
  const diamondSize = 42;
  ctx.strokeStyle = 'rgba(255,255,255,0.20)';
  ctx.lineWidth = 1.2;
  for (let y = -diamondSize; y < size + diamondSize; y += diamondSize) {
    for (let x = -diamondSize; x < size + diamondSize; x += diamondSize) {
      ctx.beginPath();
      ctx.moveTo(x, y + diamondSize / 2);
      ctx.lineTo(x + diamondSize / 2, y);
      ctx.lineTo(x + diamondSize, y + diamondSize / 2);
      ctx.lineTo(x + diamondSize / 2, y + diamondSize);
      ctx.closePath();
      ctx.stroke();

      ctx.beginPath();
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.arc(x + diamondSize / 2, y + diamondSize / 2, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Grano fino para que no se vea plano
  ctx.strokeStyle = 'rgba(110,60,90,0.05)';
  ctx.lineWidth = 1;
  for (let y = 0; y <= size; y += 12) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  for (let i = 0; i < 320; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const alpha = Math.random() * 0.03;
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.fillRect(x, y, 1, 1);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 2);
  return texture;
}

export function createFabricTexture(baseColor = '#DCC6B8', accentColor = '#8C6A62') {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(255,255,255,0.10)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= size; x += 8) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(0,0,0,0.06)';
  for (let y = 0; y <= size; y += 8) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  ctx.strokeStyle = accentColor;
  ctx.globalAlpha = 0.16;
  for (let i = 0; i < 12; i++) {
    const y = (i + 1) * (size / 13);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  return texture;
}

export function createWoodTexture(baseColor = '#B7815A') {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const gradient = ctx.createLinearGradient(0, 0, size, 0);
  gradient.addColorStop(0, lightenColor(baseColor, 6));
  gradient.addColorStop(0.5, baseColor);
  gradient.addColorStop(1, darkenColor(baseColor, 10));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(80,45,30,0.12)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= size; x += 10) {
    const wobble = Math.sin(x * 0.12) * 3;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + wobble, size);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  for (let i = 0; i < 100; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    ctx.fillRect(x, y, 2, 1);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  return texture;
}

export function createRugTexture(baseColor = '#EAD9CF', accentColor = '#8C6A62') {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = accentColor;
  ctx.globalAlpha = 0.42;
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, size - 40, size - 40);

  ctx.globalAlpha = 0.25;
  ctx.lineWidth = 2;
  for (let i = 0; i < size; i += 18) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let i = 0; i < 500; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    ctx.fillRect(x, y, 1, 1);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 1);
  return texture;
}

// Helpers de color
function lightenColor(hex, amount) {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, (num >> 16) + amount);
  const g = Math.min(255, ((num >> 8) & 0xff) + amount);
  const b = Math.min(255, (num & 0xff) + amount);
  return `rgb(${r},${g},${b})`;
}

function darkenColor(hex, amount) {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.max(0, (num >> 16) - amount);
  const g = Math.max(0, ((num >> 8) & 0xff) - amount);
  const b = Math.max(0, (num & 0xff) - amount);
  return `rgb(${r},${g},${b})`;
}
