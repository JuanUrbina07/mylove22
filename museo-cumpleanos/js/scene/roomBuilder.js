// roomBuilder.js — Construye salas a partir de datos de config.js

import { CONFIG } from '../config.js';
import {
  createFloorTexture,
  createRugTexture,
  createFabricTexture,
  createWoodTexture,
  createWallTexture,
  createPhotoPlaceholder,
} from '../utils/textureGenerator.js';

const WALL_THICKNESS = 0.5;
const DOOR_WIDTH = 3.5;
const DOOR_HEIGHT = 3.8;
const FRAME_THICKNESS = 0.08;
const FRAME_BORDER = 0.12;

// Almacena hotspot objects para raycasting
export const hotspotObjects = [];

export function buildAllRooms(scene, collisionSystem, rooms = CONFIG.rooms) {

  rooms.forEach(room => {
    buildRoom(scene, room, collisionSystem);
  });

  buildFinalRoom(scene);
}

function buildRoom(scene, room, collisionSystem) {
  const { centerX: cx, centerZ: cz, width: w, depth: d, height: h } = room;
  const hw = w / 2;
  const hd = d / 2;
  const roomIndex = CONFIG.rooms.findIndex(r => r.id === room.id);

  const wallTex  = createWallTexture(room.wallColor);
  const floorTex = createFloorTexture(room.floorColor);

  // ── Piso ──────────────────────────────────────────────────────────
  const floorGeo  = new THREE.PlaneGeometry(w, d);
  const floorMat  = new THREE.MeshLambertMaterial({ map: floorTex });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.set(cx, 0, cz);
  floorMesh.receiveShadow = true;
  scene.add(floorMesh);

  // ── Techo ─────────────────────────────────────────────────────────
  const ceilGeo  = new THREE.PlaneGeometry(w, d);
  const ceilMat  = new THREE.MeshLambertMaterial({ color: new THREE.Color(room.ceilingColor) });
  const ceilMesh = new THREE.Mesh(ceilGeo, ceilMat);
  ceilMesh.rotation.x = Math.PI / 2;
  ceilMesh.position.set(cx, h, cz);
  scene.add(ceilMesh);

  // ── Paredes ───────────────────────────────────────────────────────
  const wallMat = new THREE.MeshLambertMaterial({
    map: wallTex,
    side: THREE.DoubleSide,
    transparent: false,
    opacity: 1,
  });

  // Norte (z negativo) — con puerta al centro
  buildWallWithDoor(scene, wallMat, cx, cz - hd, w, h, 'north', DOOR_WIDTH, DOOR_HEIGHT);

  // Sur (z positivo) — con puerta solo si hay sala previa
  if (roomIndex > 0) {
    buildWallWithDoor(scene, wallMat, cx, cz + hd, w, h, 'south', DOOR_WIDTH, DOOR_HEIGHT);
  } else {
    buildWallSolid(scene, wallMat, cx, cz + hd, w, h, 'south');
  }

  // Este (x positivo) — sólida
  buildWallSolid(scene, wallMat, cx + hw, cz, d, h, 'east');
  // Oeste (x negativo) — sólida
  buildWallSolid(scene, wallMat, cx - hw, cz, d, h, 'west');

  // ── Luz de punto de la sala ───────────────────────────────────────
  const pointLight = new THREE.PointLight(
    new THREE.Color(room.lightColor),
    room.lightIntensity,
    w * 1.5
  );
  pointLight.position.set(cx, h - 0.5, cz);
  pointLight.castShadow = false;
  scene.add(pointLight);

  // Segunda luz auxiliar baja
  const fillLight = new THREE.PointLight(
    new THREE.Color(room.lightColor),
    room.lightIntensity * 0.4,
    w
  );
  fillLight.position.set(cx, 0.8, cz);
  scene.add(fillLight);

  // ── Título de la sala ─────────────────────────────────────────────
  buildRoomTitle(scene, room, cx, cz + hd - 0.3, h);

  // ── Hotspots (marcos de foto) ─────────────────────────────────────
  room.hotspots.forEach((hotspot, i) => {
    buildHotspot(scene, hotspot, room, i);
  });

  // ── Interior amueblado ───────────────────────────────────────────
  buildRoomDecor(scene, room, roomIndex);

  // ── Colisores ─────────────────────────────────────────────────────
  collisionSystem.addRoomWalls(room, roomIndex === 0);
}

function buildWallSolid(scene, mat, x, z, length, height, side) {
  const geo = new THREE.PlaneGeometry(length, height);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, height / 2, z);

  if (side === 'north') { mesh.rotation.y = 0; mesh.position.x = x; }
  else if (side === 'south') { mesh.rotation.y = Math.PI; }
  else if (side === 'east')  { mesh.rotation.y = -Math.PI / 2; mesh.position.z = z; }
  else if (side === 'west')  { mesh.rotation.y =  Math.PI / 2; mesh.position.z = z; }

  mesh.receiveShadow = true;
  scene.add(mesh);
}

function buildWallWithDoor(scene, mat, posX, posZ, wallWidth, wallHeight, side, doorW, doorH) {
  // Pared partida en segmentos alrededor de la puerta
  const sideW = (wallWidth - doorW) / 2;

  // Segmento izquierdo
  buildWallSegment(scene, mat, posX, posZ, sideW, wallHeight, side, -(doorW / 2 + sideW / 2));
  // Segmento derecho
  buildWallSegment(scene, mat, posX, posZ, sideW, wallHeight, side, (doorW / 2 + sideW / 2));
  // Segmento superior (sobre la puerta)
  buildWallSegment(scene, mat, posX, posZ, doorW, wallHeight - doorH, side, 0, doorH + (wallHeight - doorH) / 2);
}

function buildWallSegment(scene, mat, posX, posZ, w, h, side, offsetX = 0, offsetY = 0) {
  if (w <= 0 || h <= 0) return;
  const geo = new THREE.PlaneGeometry(w, h);
  const mesh = new THREE.Mesh(geo, mat);

  const y = offsetY || h / 2;

  if (side === 'north') {
    mesh.position.set(posX + offsetX, y, posZ);
    mesh.rotation.y = 0;
  } else if (side === 'south') {
    mesh.position.set(posX + offsetX, y, posZ);
    mesh.rotation.y = Math.PI;
  } else if (side === 'east') {
    mesh.position.set(posX, y, posZ + offsetX);
    mesh.rotation.y = -Math.PI / 2;
  } else if (side === 'west') {
    mesh.position.set(posX, y, posZ + offsetX);
    mesh.rotation.y = Math.PI / 2;
  }

  mesh.receiveShadow = true;
  scene.add(mesh);
}

function buildHotspot(scene, hotspot, room, index) {
  const frameW = 1.55;
  const frameH = 1.05;
  const { centerX: cx, centerZ: cz, width: rw, depth: rd, height: rh } = room;
  const hw = rw / 2;
  const hd = rd / 2;

  // Posición en la pared
  let px, py, pz, rotY;
  const rowHeights = [rh * 0.28, rh * 0.56, rh * 0.84];
  const wallY = rowHeights[hotspot.row ?? 0] ?? (rh * 0.5 + 0.1);
  const wallInset = 0.05;

  switch (hotspot.wall) {
    case 'north':
      px = cx + (hotspot.position - 0.5) * (rw - frameW * 2);
      py = wallY;
      pz = cz - hd + wallInset;
      rotY = Math.PI;
      break;
    case 'south':
      px = cx + (hotspot.position - 0.5) * (rw - frameW * 2);
      py = wallY;
      pz = cz + hd - wallInset;
      rotY = 0;
      break;
    case 'east':
      px = cx + hw - wallInset;
      py = wallY;
      pz = cz + (hotspot.position - 0.5) * (rd - frameH * 2);
      rotY = -Math.PI / 2;
      break;
    case 'west':
      px = cx - hw + wallInset;
      py = wallY;
      pz = cz + (hotspot.position - 0.5) * (rd - frameH * 2);
      rotY = Math.PI / 2;
      break;
    default:
      px = cx; py = wallY; pz = cz; rotY = 0;
  }

  // Marco exterior
  const frameMat = new THREE.MeshLambertMaterial({
    color: new THREE.Color(room.lightColor).multiplyScalar(0.8),
  });
  const frameGeo = new THREE.BoxGeometry(frameW + FRAME_BORDER * 2, frameH + FRAME_BORDER * 2, FRAME_THICKNESS);
  const frameMesh = new THREE.Mesh(frameGeo, frameMat);
  frameMesh.position.set(px, py, pz);
  frameMesh.rotation.y = rotY;
  scene.add(frameMesh);

  // Foto (placeholder o real)
  const photoTex = createPhotoPlaceholder(1024, 768, room.wallColor, hotspot.title, index + 1);
  const loader = new THREE.TextureLoader();

  const createPhotoCanvasTexture = (sourceImage) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 768;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = room.wallColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const imgWidth = sourceImage.naturalWidth || sourceImage.width || canvas.width;
    const imgHeight = sourceImage.naturalHeight || sourceImage.height || canvas.height;
    const scale = Math.max(canvas.width / imgWidth, canvas.height / imgHeight);
    const drawWidth = imgWidth * scale;
    const drawHeight = imgHeight * scale;
    const offsetX = (canvas.width - drawWidth) / 2;
    const offsetY = (canvas.height - drawHeight) / 2;

    ctx.drawImage(sourceImage, offsetX, offsetY, drawWidth, drawHeight);

    const texture = new THREE.CanvasTexture(canvas);
    texture.encoding = THREE.sRGBEncoding;
    return texture;
  };

  const applyTexture = (textureSource) => {
    const photoMat = new THREE.MeshBasicMaterial({ map: textureSource });
    const photoGeo = new THREE.PlaneGeometry(frameW, frameH);
    const photoMesh = new THREE.Mesh(photoGeo, photoMat);
    photoMesh.position.set(px, py, pz);
    photoMesh.rotation.y = rotY;

    // Pequeño offset para que no z-fight con el marco
    const normalDir = new THREE.Vector3(0, 0, 1).applyEuler(new THREE.Euler(0, rotY, 0));
    photoMesh.position.add(normalDir.multiplyScalar(FRAME_THICKNESS / 2 + 0.01));

    // Metadata para interacción
    photoMesh.userData = {
      isHotspot: true,
      hotspotData: hotspot,
      roomColor: room.wallColor,
    };
    scene.add(photoMesh);
    hotspotObjects.push(photoMesh);
  };

  // Intentar cargar foto real, fallback a placeholder
  if (hotspot.photo) {
    const photoSrc = encodeURI(hotspot.photo);
    loader.load(
      photoSrc,
      (tex) => {
        const sourceImage = tex.image || (tex.source && tex.source.data);
        applyTexture(sourceImage ? createPhotoCanvasTexture(sourceImage) : photoTex);
      },
      undefined,
      () => applyTexture(photoTex) // error fallback
    );
  } else {
    applyTexture(photoTex);
  }

  // ── Spot light en el cuadro ───────────────────────────────────────
  const spotLight = new THREE.SpotLight(
    new THREE.Color(room.lightColor),
    0.8,
    6,
    Math.PI / 6,
    0.5,
    1
  );
  spotLight.position.set(px, py + 1.5, pz);
  const target = new THREE.Object3D();
  target.position.set(px, py, pz);
  scene.add(target);
  spotLight.target = target;
  scene.add(spotLight);
}

function buildRoomTitle(scene, room, cx, frontZ, height) {
  // Placa de título en la pared sur (entrada)
  // Implementado como sprite de canvas
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, 512, 128);
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.roundRect(10, 10, 492, 108, 20);
  ctx.fill();

  ctx.fillStyle = 'rgba(100,60,60,0.9)';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(room.title, 256, 52);

  ctx.fillStyle = 'rgba(100,60,60,0.6)';
  ctx.font = '22px Georgia, serif';
  ctx.fillText(room.subtitle || '', 256, 95);

  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true });
  const geo = new THREE.PlaneGeometry(4, 1);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(cx, height * 0.85, frontZ);
  mesh.rotation.y = 0;
  scene.add(mesh);
}

function buildRoomDecor(scene, room, roomIndex) {
  const { centerX: cx, centerZ: cz, width: w, depth: d, height: h } = room;
  const palette = [
    '#EAD9CF',
    '#DCC6B8',
    '#CFAEA0',
    '#BFA58C',
  ];
  const accent = palette[roomIndex % palette.length];

  buildBaseboards(scene, room);
  buildCrownMolding(scene, room);

  const rug = buildRug(accent, room);
  rug.position.set(cx, 0.02, cz + 0.2);
  scene.add(rug);

  const sofa = buildSofa(accent, room);
  sofa.position.set(cx - w * 0.23, 0.45, cz + d * 0.07);
  sofa.rotation.y = Math.PI / 2;
  scene.add(sofa);

  const table = buildCoffeeTable(room);
  table.position.set(cx + 0.15, 0.25, cz + 0.15);
  scene.add(table);

  const lamp = buildFloorLamp(room);
  lamp.position.set(cx + w * 0.28, 0, cz - d * 0.18);
  scene.add(lamp);

  const plant = buildPlant(room);
  plant.position.set(cx + w * 0.27, 0, cz + d * 0.23);
  scene.add(plant);

  const sideboard = buildSideboard(room);
  sideboard.position.set(cx - w * 0.27, 0, cz - d * 0.22);
  scene.add(sideboard);
}

function buildBaseboards(scene, room) {
  const { centerX: cx, centerZ: cz, width: w, depth: d } = room;
  const baseColor = new THREE.Color(room.ceilingColor).lerp(new THREE.Color(room.floorColor), 0.4);
  const baseMat = new THREE.MeshLambertMaterial({ color: baseColor });
  const thickness = 0.08;
  const height = 0.28;
  const inset = 0.06;

  const north = new THREE.Mesh(new THREE.BoxGeometry(w - 0.4, height, thickness), baseMat);
  north.position.set(cx, height / 2, cz - d / 2 + inset);
  scene.add(north);

  const south = new THREE.Mesh(new THREE.BoxGeometry(w - 0.4, height, thickness), baseMat);
  south.position.set(cx, height / 2, cz + d / 2 - inset);
  scene.add(south);

  const east = new THREE.Mesh(new THREE.BoxGeometry(thickness, height, d - 0.4), baseMat);
  east.position.set(cx + w / 2 - inset, height / 2, cz);
  scene.add(east);

  const west = new THREE.Mesh(new THREE.BoxGeometry(thickness, height, d - 0.4), baseMat);
  west.position.set(cx - w / 2 + inset, height / 2, cz);
  scene.add(west);
}

function buildCrownMolding(scene, room) {
  const { centerX: cx, centerZ: cz, width: w, depth: d, height: h } = room;
  const moldColor = new THREE.Color(room.wallColor).lerp(new THREE.Color('#E6D3C4'), 0.18);
  const moldMat = new THREE.MeshLambertMaterial({ color: moldColor });
  const thickness = 0.06;
  const heightM = 0.12;
  const inset = 0.05;

  const north = new THREE.Mesh(new THREE.BoxGeometry(w - 0.3, heightM, thickness), moldMat);
  north.position.set(cx, h - heightM / 2, cz - d / 2 + inset);
  scene.add(north);

  const south = new THREE.Mesh(new THREE.BoxGeometry(w - 0.3, heightM, thickness), moldMat);
  south.position.set(cx, h - heightM / 2, cz + d / 2 - inset);
  scene.add(south);

  const east = new THREE.Mesh(new THREE.BoxGeometry(thickness, heightM, d - 0.3), moldMat);
  east.position.set(cx + w / 2 - inset, h - heightM / 2, cz);
  scene.add(east);

  const west = new THREE.Mesh(new THREE.BoxGeometry(thickness, heightM, d - 0.3), moldMat);
  west.position.set(cx - w / 2 + inset, h - heightM / 2, cz);
  scene.add(west);
}

function buildRug(accent, room) {
  const rugTex = createRugTexture(room.floorColor, accent);
  const rugMat = new THREE.MeshLambertMaterial({ map: rugTex });
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(room.width * 0.52, room.depth * 0.34), rugMat);
  rug.rotation.x = -Math.PI / 2;
  rug.receiveShadow = true;
  return rug;
}

function buildSofa(accent, room) {
  const sofa = new THREE.Group();
  const fabric = createFabricTexture(accent, '#6A5148');
  const bodyMat = new THREE.MeshLambertMaterial({ map: fabric });
  const baseMat = new THREE.MeshLambertMaterial({ color: new THREE.Color('#6B5248') });

  const base = new THREE.Mesh(new THREE.BoxGeometry(room.width * 0.48, 0.52, 1.15), bodyMat);
  base.position.y = 0.26;
  sofa.add(base);

  const back = new THREE.Mesh(new THREE.BoxGeometry(room.width * 0.48, 0.9, 0.28), bodyMat);
  back.position.set(0, 0.86, -0.43);
  sofa.add(back);

  const armLeft = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.62, 1.12), bodyMat);
  armLeft.position.set(-room.width * 0.24 + 0.16, 0.31, 0);
  sofa.add(armLeft);

  const armRight = armLeft.clone();
  armRight.position.x *= -1;
  sofa.add(armRight);

  for (let i = -1; i <= 1; i++) {
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(room.width * 0.13, 0.18, 0.9), bodyMat);
    cushion.position.set(i * room.width * 0.14, 0.58, -0.02);
    sofa.add(cushion);
  }

  const legs = [
    [-room.width * 0.22, 0, 0.46],
    [ room.width * 0.22, 0, 0.46],
    [-room.width * 0.22, 0, -0.46],
    [ room.width * 0.22, 0, -0.46],
  ];
  legs.forEach(([x, y, z]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.08), baseMat);
    leg.position.set(x, y + 0.07, z);
    sofa.add(leg);
  });

  sofa.traverse((child) => {
    if (child.isMesh) child.castShadow = true;
  });

  return sofa;
}

function buildCoffeeTable(room) {
  const table = new THREE.Group();
  const woodTex = createWoodTexture(room.floorColor);
  const topMat = new THREE.MeshLambertMaterial({ map: woodTex });
  const legMat = new THREE.MeshLambertMaterial({ color: new THREE.Color('#8A6A58') });

  const top = new THREE.Mesh(new THREE.BoxGeometry(room.width * 0.22, 0.12, room.depth * 0.14), topMat);
  top.position.y = 0.42;
  table.add(top);

  const legs = [
    [-0.09, 0, -0.055],
    [ 0.09, 0, -0.055],
    [-0.09, 0,  0.055],
    [ 0.09, 0,  0.055],
  ];
  legs.forEach(([x, y, z]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.4, 0.06), legMat);
    leg.position.set(x, y + 0.2, z);
    table.add(leg);
  });

  table.traverse((child) => {
    if (child.isMesh) child.castShadow = true;
  });

  return table;
}

function buildFloorLamp(room) {
  const lamp = new THREE.Group();
  const poleMat = new THREE.MeshLambertMaterial({ color: new THREE.Color('#C9B7A9') });
  const shadeMat = new THREE.MeshLambertMaterial({ color: new THREE.Color('#EAD9C7') });

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.6, 10), poleMat);
  pole.position.y = 0.8;
  lamp.add(pole);

  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.65, 16, 1, true), shadeMat);
  shade.position.y = 1.65;
  shade.rotation.x = Math.PI;
  lamp.add(shade);

  const bulb = new THREE.PointLight(new THREE.Color(room.lightColor), 0.7, 6);
  bulb.position.y = 1.6;
  lamp.add(bulb);

  lamp.traverse((child) => {
    if (child.isMesh) child.castShadow = true;
  });

  return lamp;
}

function buildPlant(room) {
  const plant = new THREE.Group();
  const potMat = new THREE.MeshLambertMaterial({ color: new THREE.Color('#B7815A') });
  const leafMat = new THREE.MeshLambertMaterial({ color: new THREE.Color(room.lightColor).lerp(new THREE.Color('#2F5B45'), 0.75) });

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.36, 8), potMat);
  pot.position.y = 0.18;
  plant.add(pot);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.6, 8), leafMat);
  stem.position.y = 0.6;
  plant.add(stem);

  for (let i = 0; i < 5; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), leafMat);
    leaf.position.set(
      Math.sin(i * 1.4) * 0.18,
      0.9 + i * 0.08,
      Math.cos(i * 1.4) * 0.16,
    );
    plant.add(leaf);
  }

  return plant;
}

function buildSideboard(room) {
  const sideboard = new THREE.Group();
  const woodTex = createWoodTexture(room.wallColor);
  const woodMat = new THREE.MeshLambertMaterial({ map: woodTex });
  const topMat = new THREE.MeshLambertMaterial({ color: new THREE.Color('#E6D5C9') });

  const body = new THREE.Mesh(new THREE.BoxGeometry(room.width * 0.26, 0.72, 0.34), woodMat);
  body.position.y = 0.36;
  sideboard.add(body);

  const top = new THREE.Mesh(new THREE.BoxGeometry(room.width * 0.28, 0.08, 0.4), topMat);
  top.position.y = 0.79;
  sideboard.add(top);

  for (let i = -1; i <= 1; i++) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.03), new THREE.MeshLambertMaterial({ color: new THREE.Color(room.floorColor).lerp(new THREE.Color('#E6D3C4'), 0.18) }));
    frame.position.set(i * 0.22, 1.04, 0.18);
    sideboard.add(frame);
  }

  return sideboard;
}

function buildFinalRoom(scene) {
  const fr = CONFIG.finalRoom;

  // Domo de cielo
  const domeGeo = new THREE.SphereGeometry(fr.radius, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
  const domeMat = new THREE.MeshBasicMaterial({
    side: THREE.BackSide,
    vertexColors: false,
    color: new THREE.Color(fr.skyColorTop),
  });

  // Gradiente via vertex colors
  const positions = domeGeo.attributes.position;
  const colors = [];
  const topColor = new THREE.Color(fr.skyColorTop);
  const botColor = new THREE.Color(fr.skyColorBottom);

  for (let i = 0; i < positions.count; i++) {
    const y = positions.getY(i);
    const t = Math.max(0, y / fr.radius);
    colors.push(
      topColor.r * t + botColor.r * (1 - t),
      topColor.g * t + botColor.g * (1 - t),
      topColor.b * t + botColor.b * (1 - t),
    );
  }
  domeGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  domeMat.vertexColors = true;

  const dome = new THREE.Mesh(domeGeo, domeMat);
  dome.position.set(fr.centerX, 0, fr.centerZ);
  scene.add(dome);

  // Piso
  const groundGeo = new THREE.CircleGeometry(fr.radius, 32);
  const groundMat = new THREE.MeshLambertMaterial({ color: new THREE.Color(fr.groundColor) });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(fr.centerX, 0.01, fr.centerZ);
  ground.receiveShadow = true;
  scene.add(ground);

  // Luz de la sala final
  const finalLight = new THREE.PointLight(
    new THREE.Color(fr.lightColor),
    fr.lightIntensity * 1.5,
    fr.radius * 2
  );
  finalLight.position.set(fr.centerX, 4, fr.centerZ);
  scene.add(finalLight);
}
