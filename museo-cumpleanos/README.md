# Museo de Recuerdos 🌸

Un museo virtual navegable en primera persona, construido con Three.js, como regalo de cumpleaños.

---

## ▶️ Cómo abrir el proyecto

> ⚠️ **Importante:** el proyecto requiere un servidor local (por restricciones CORS del navegador al cargar texturas). **No funciona abriendo `index.html` directo**.

### Opción 1 — VS Code (recomendada)
1. Abrí la carpeta `museo-cumpleanos/` en VS Code
2. Instalá la extensión **Live Server**
3. Click derecho en `index.html` → **"Open with Live Server"**

### Opción 2 — Python (si tenés Python instalado)
```bash
cd museo-cumpleanos
python -m http.server 8080
```
Luego abrí `http://localhost:8080` en el navegador.

### Opción 3 — Node.js
```bash
cd museo-cumpleanos
npx serve .
```

---

## 🎮 Controles

| Tecla | Acción |
|---|---|
| W A S D | Caminar |
| Mouse | Mirar alrededor (requiere click para activar) |
| E | Interactuar con un recuerdo al acercarte |
| Shift | Caminar más rápido |
| Esc | Liberar el mouse / pausar |

---

## ✏️ Cómo personalizar

### Cambiar nombre, textos y mensaje final
Abrí `js/config.js` y editá la sección superior:

```js
nombreNovia: 'Mi Amor',    // ← Nombre de tu novia
tuNombre: 'Juan',          // ← Tu nombre
mensajeFinal: `...`,       // ← Mensaje para la sala final
```

### Agregar fotos reales
Reemplazá o sumá archivos en las carpetas de `assets/photos/`:

```
assets/photos/infancia/         ← 01.jpg, 02.jpg, 03.jpg
assets/photos/adolescencia/     ← 01.jpg, 02.jpg, 03.jpg
assets/photos/logros/           ← 01.jpg, 02.jpg, 03.jpg
assets/photos/nosotros/         ← 01.jpg, 02.jpg, 03.jpg
```

Las fotos se muestran automáticamente en los marcos de cada sala, agrupadas por carpeta. Podés usar `.jpg`, `.png`, `.jpeg` o `.webp`.

### Cambiar textos de recuerdos
Editá `assets/phrases.txt`: cada línea se usa como texto al abrir un cuadro.

```js
Cada frase en una línea distinta.
```

### Agregar música
El audio de entrada ya apunta a `assets/audio/audio22.mp4` y se reproduce una sola vez al iniciar la experiencia.
Si querés cambiarlo, reemplazá ese archivo por otro con el mismo nombre o ajustá `index.html`.

---

## 🌐 Subir a internet (gratis)

### Netlify (recomendado)
1. Abrí [netlify.com](https://netlify.com)
2. Arrastrá la carpeta `museo-cumpleanos/` al área de deploy
3. ¡Listo! Te da un link para compartir

### GitHub Pages
1. Subí la carpeta a un repositorio de GitHub
2. Settings → Pages → Source: `main branch / root`

---

## 📁 Estructura del proyecto

```
museo-cumpleanos/
├── index.html              # Punto de entrada
├── css/
│   ├── main.css            # Variables, reset, tipografía
│   ├── screens.css         # Pantallas de carga/bienvenida/final
│   └── hud.css             # HUD, crosshair, modal
├── js/
│   ├── config.js           # ← EDITAR AQUÍ: textos, fotos, colores
│   ├── main.js             # Loop del juego
│   ├── scene/              # Construcción 3D
│   ├── controls/           # WASD + mouse + colisión
│   ├── interaction/        # Hotspots + modal + progreso
│   ├── fx/                 # Partículas + atmósfera + celebración
│   └── utils/              # Helpers matemáticos + texturas
└── assets/
    ├── photos/             # ← AGREGAR FOTOS AQUÍ
    └── audio/              # ← AGREGAR MÚSICA AQUÍ
```

---

*Construido con ❤️ usando Three.js*
