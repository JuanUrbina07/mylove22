// corridors.js — Conectores entre salas

import { CONFIG } from '../config.js';
import { createWallTexture, createFloorTexture } from '../utils/textureGenerator.js';

export function buildCorridors(scene, collisionSystem) {
  const rooms = CONFIG.rooms;
  const cw = CONFIG.corridorWidth;
  const ch = CONFIG.corridorHeight;

  for (let i = 0; i < rooms.length - 1; i++) {
    const roomA = rooms[i];
    const roomB = rooms[i + 1];

    // Punto de inicio y fin del corredor (en Z)
    const startZ = roomA.centerZ - roomA.depth / 2;
    const endZ   = roomB.centerZ + roomB.depth / 2;
    const length = Math.abs(endZ - startZ);
    const midZ   = (startZ + endZ) / 2;
    const midX   = (roomA.centerX + roomB.centerX) / 2;

    if (length <= 0) continue;

    // Colores interpolados entre las dos salas
    const colorA = new THREE.Color(roomA.wallColor);
    const colorB = new THREE.Color(roomB.wallColor);
    const blendedColor = colorA.clone().lerp(colorB, 0.5);
    const hexBlend = '#' + blendedColor.getHexString();

    const wallTex  = createWallTexture(hexBlend);
    const floorTex = createFloorTexture(roomA.floorColor);
    const wallMat  = new THREE.MeshLambertMaterial({ map: wallTex });
    const floorMat = new THREE.MeshLambertMaterial({ map: floorTex });
    const ceilMat  = new THREE.MeshLambertMaterial({ color: blendedColor.clone().lerp(new THREE.Color('#e8d8cb'), 0.2) });

    // Piso
    const floorGeo  = new THREE.PlaneGeometry(cw, length);
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.set(midX, 0, midZ);
    scene.add(floorMesh);

    // Techo
    const ceilGeo  = new THREE.PlaneGeometry(cw, length);
    const ceilMesh = new THREE.Mesh(ceilGeo, ceilMat);
    ceilMesh.rotation.x = Math.PI / 2;
    ceilMesh.position.set(midX, ch, midZ);
    scene.add(ceilMesh);

    // Pared este del corredor
    const wallGeo = new THREE.PlaneGeometry(length, ch);
    const wallEast = new THREE.Mesh(wallGeo, wallMat);
    wallEast.rotation.y = -Math.PI / 2;
    wallEast.position.set(midX + cw / 2, ch / 2, midZ);
    scene.add(wallEast);

    // Pared oeste del corredor
    const wallWest = new THREE.Mesh(wallGeo, wallMat);
    wallWest.rotation.y = Math.PI / 2;
    wallWest.position.set(midX - cw / 2, ch / 2, midZ);
    scene.add(wallWest);

    // Luz en el corredor (punto medio)
    const corridorLight = new THREE.PointLight(blendedColor, 0.8, length * 0.8);
    corridorLight.position.set(midX, ch - 0.3, midZ);
    scene.add(corridorLight);

    // Colisores
    collisionSystem.addCorridorWalls({
      centerX: midX,
      centerZ: midZ,
      width: cw,
      length,
    });
  }

  // Corredor hacia sala final
  const lastRoom = rooms[rooms.length - 1];
  const finalRoom = CONFIG.finalRoom;
  const startZ2 = lastRoom.centerZ - lastRoom.depth / 2;
  const endZ2   = finalRoom.centerZ + finalRoom.radius;
  const length2 = Math.abs(endZ2 - startZ2);
  const midZ2   = (startZ2 + endZ2) / 2;

  if (length2 > 0) {
    const colorLast  = new THREE.Color(lastRoom.wallColor);
    const colorFinal = new THREE.Color(finalRoom.skyColorBottom);
    const blended2   = colorLast.clone().lerp(colorFinal, 0.5);
    const hex2       = '#' + blended2.getHexString();

    const wt2 = createWallTexture(hex2);
    const ft2 = createFloorTexture(lastRoom.floorColor);
    const wm2 = new THREE.MeshLambertMaterial({ map: wt2 });
    const fm2 = new THREE.MeshLambertMaterial({ map: ft2 });

    const fg = new THREE.PlaneGeometry(cw, length2);
    const fm = new THREE.Mesh(fg, fm2);
    fm.rotation.x = -Math.PI / 2;
    fm.position.set(lastRoom.centerX, 0, midZ2);
    scene.add(fm);

    const cg = new THREE.PlaneGeometry(cw, length2);
    const cm = new THREE.Mesh(cg, new THREE.MeshLambertMaterial({ color: blended2.clone().lerp(new THREE.Color('#e8d8cb'), 0.2) }));
    cm.rotation.x = Math.PI / 2;
    cm.position.set(lastRoom.centerX, ch, midZ2);
    scene.add(cm);

    const wg = new THREE.PlaneGeometry(length2, ch);
    const we = new THREE.Mesh(wg, wm2);
    we.rotation.y = -Math.PI / 2;
    we.position.set(lastRoom.centerX + cw / 2, ch / 2, midZ2);
    scene.add(we);

    const ww = new THREE.Mesh(wg, wm2);
    ww.rotation.y = Math.PI / 2;
    ww.position.set(lastRoom.centerX - cw / 2, ch / 2, midZ2);
    scene.add(ww);

    collisionSystem.addCorridorWalls({
      centerX: lastRoom.centerX,
      centerZ: midZ2,
      width: cw,
      length: length2,
    });
  }
}
