// config.js — Fuente única de verdad para todos los datos del museo
// Editá aquí los textos, fotos y colores sin tocar la lógica de Three.js

export const CONFIG = {
  // ────────────────────────────────────────────
  // PERSONALIZACIÓN PRINCIPAL
  // ────────────────────────────────────────────
  nombreNovia: 'Mi Amor',          // ← Cambiá por su nombre
  tuNombre: 'Juan',                // ← Tu nombre
  mensajeFinal: `Cada paso que diste en la vida me llevó hasta ti.\nGracias por existir, por reír, por soñar.\nHoy celebro todo lo que eres, y todo lo que seremos.\n\n¡Feliz Cumpleaños Mi Princesa Hermosa `,

  // ────────────────────────────────────────────
  // PALETA DE COLORES
  // ────────────────────────────────────────────
  colors: {
    cremaBase:    '#F9EEF7',
    rosaPolvo:    '#F0BFD2',
    lavendaSuave: '#DCC7F2',
    menta:        '#F2D8EE',
    durazno:      '#F4D6E8',
    acentoCaldo:  '#D88CB5',
    doradoSuave:  '#E4C6F4',
    blanco:       '#FFFFFF',
  },

  // ────────────────────────────────────────────
  // CONFIGURACIÓN DE ESCENA
  // ────────────────────────────────────────────
  scene: {
    fogNear: 120,
    fogFar: 360,
    playerHeight: 1.7,
    playerSpeed: 5.0,
    playerSprintMultiplier: 1.8,
    playerRadius: 0.4,
    bobbingFrequency: 2.0,
    bobbingAmplitude: 0.05,
  },

  // ────────────────────────────────────────────
  // SALAS
  // ────────────────────────────────────────────
  rooms: [
    {
      id: 'infancia',
      title: 'Infancia',
      subtitle: 'Los primeros años',
      centerX: 0,
      centerZ: 0,
      width: 20,
      depth: 20,
      height: 5,
      wallColor: '#F6D3E7',
      floorColor: '#FBEAF4',
      ceilingColor: '#FFF6FC',
      lightColor: '#F1B9D7',
      lightIntensity: 1.2,
      fogColor: '#F5DCEB',
      particleColor: '#E8A5C9',
      hotspots: [
        {
          id: 'infancia_01',
          title: 'Primeros pasos',
          text: 'Cada viaje comienza con el primer paso. El tuyo fue el más importante de todos, porque fue el que te trajo al mundo — y eventualmente a mi vida.',
          photo: 'assets/photos/infancia/01.jpg',
          wall: 'north',
          position: 0.25, // fracción del ancho de la pared (0=izq, 1=der)
        },
        {
          id: 'infancia_02',
          title: 'La primera risa',
          text: 'Dicen que la risa de un niño es la música más pura que existe. Me imagino que la tuya iluminaba cada habitación en la que estabas.',
          photo: 'assets/photos/infancia/02.jpg',
          wall: 'east',
          position: 0.5,
        },
        {
          id: 'infancia_03',
          title: 'Los juguetes favoritos',
          text: 'Esas pequeñas cosas que amabas con todo tu corazón — los juguetes que te acompañaron, los mundos que inventaste, las historias que viviste sola.',
          photo: 'assets/photos/infancia/03.jpg',
          wall: 'west',
          position: 0.5,
        },
      ],
    },
    {
      id: 'adolescencia',
      title: 'Adolescencia y Amistades',
      subtitle: 'Los años que te formaron',
      centerX: 0,
      centerZ: -30,
      width: 22,
      depth: 22,
      height: 5,
      wallColor: '#E4CFF5',
      floorColor: '#F4E7FB',
      ceilingColor: '#FBF5FE',
      lightColor: '#D3B0F0',
      lightIntensity: 1.1,
      fogColor: '#E8D8F7',
      particleColor: '#D9A8E8',
      hotspots: [
        {
          id: 'adolescencia_01',
          title: 'Las mejores amigas',
          text: 'Las amistades que se forjan en la adolescencia son las que duran para siempre. Las risas compartidas, los secretos guardados, los momentos que solo ustedes entienden.',
          photo: 'assets/photos/adolescencia/01.jpg',
          wall: 'north',
          position: 0.3,
        },
        {
          id: 'adolescencia_02',
          title: 'Descubriendo el mundo',
          text: 'La adolescencia es ese momento mágico en que el mundo se vuelve enorme y lleno de posibilidades. Y vos lo enfrentaste con una valentía que todavía me asombra.',
          photo: 'assets/photos/adolescencia/02.jpg',
          wall: 'east',
          position: 0.5,
        },
        {
          id: 'adolescencia_03',
          title: 'Momentos de luz',
          text: 'Hubo días difíciles, como para todos. Pero también hubo momentos de pura felicidad, de esas que te quedaban grabadas en la memoria y te hacían sonreír semanas después.',
          photo: 'assets/photos/adolescencia/03.jpg',
          wall: 'west',
          position: 0.5,
        },
      ],
    },
    {
      id: 'logros',
      title: 'Logros y Sueños',
      subtitle: 'Todo lo que alcanzaste',
      centerX: 0,
      centerZ: -60,
      width: 22,
      depth: 22,
      height: 5,
      wallColor: '#F3C8E0',
      floorColor: '#FBE8F2',
      ceilingColor: '#FFF4FA',
      lightColor: '#E3A9D0',
      lightIntensity: 1.0,
      fogColor: '#F0D6EC',
      particleColor: '#E0A3CC',
      hotspots: [
        {
          id: 'logros_01',
          title: 'El gran logro',
          text: 'Cada meta que te propusiste, la alcanzaste. No por suerte — sino porque sos de las personas que se levantan, trabajan duro y nunca se rinden cuando algo vale la pena.',
          photo: 'assets/photos/logros/01.jpg',
          wall: 'north',
          position: 0.3,
        },
        {
          id: 'logros_02',
          title: 'Los sueños que perseguiste',
          text: 'Hay personas que sueñan, y hay personas que hacen. Vos sos de las segundas. Cada sueño que tuviste, encontraste la forma de convertirlo en algo real.',
          photo: 'assets/photos/logros/02.jpg',
          wall: 'east',
          position: 0.5,
        },
        {
          id: 'logros_03',
          title: 'La fuerza que te hace única',
          text: 'Lo que más admiro de vos no son los logros en sí — es la determinación con la que los buscaste. Esa fuerza tranquila que tenés es una de las cosas que más amo en vos.',
          photo: 'assets/photos/logros/03.jpg',
          wall: 'west',
          position: 0.5,
        },
      ],
    },
    {
      id: 'nosotros',
      title: 'Nosotros',
      subtitle: 'La historia que escribimos juntos',
      centerX: 0,
      centerZ: -90,
      width: 22,
      depth: 22,
      height: 5,
      wallColor: '#F6D8EE',
      floorColor: '#FCECF7',
      ceilingColor: '#FFF7FC',
      lightColor: '#E7B1D9',
      lightIntensity: 1.3,
      fogColor: '#F4DFF0',
      particleColor: '#E4A8D0',
      hotspots: [
        {
          id: 'nosotros_01',
          title: 'El principio de todo',
          text: 'Hubo un momento — un día, una conversación, una mirada — en que todo cambió. Ese instante en que me di cuenta de que vos eras diferente a todo lo demás.',
          photo: 'assets/photos/nosotros/01.jpg',
          wall: 'north',
          position: 0.25,
        },
        {
          id: 'nosotros_02',
          title: 'Los momentos que atesoro',
          text: 'No son los grandes viajes ni las ocasiones especiales. Son las tardes tranquilas, las charlas hasta tarde, los momentos cotidianos que se convirtieron en mis favoritos.',
          photo: 'assets/photos/nosotros/02.jpg',
          wall: 'north',
          position: 0.75,
        },
        {
          id: 'nosotros_03',
          title: 'Lo que me enseñaste',
          text: 'Desde que te conocí, aprendí a ver el mundo de una manera diferente. Más suave, más atenta a los detalles, más llena de gratitud. Eso es un regalo tuyo.',
          photo: 'assets/photos/nosotros/03.jpg',
          wall: 'east',
          position: 0.5,
        },
      ],
    },
  ],

  // ────────────────────────────────────────────
  // SALA FINAL (sin paredes, domo de cielo)
  // ────────────────────────────────────────────
  finalRoom: {
    id: 'final',
    title: '✨ Hoy',
    centerX: 0,
    centerZ: -120,
    radius: 20,
    skyColorTop: '#D9C4EE',
    skyColorBottom: '#F4C7C3',
    groundColor: '#FFF3E6',
    lightColor: '#F0D9A8',
    lightIntensity: 1.5,
    fogColor: '#F4C7C3',
    particleColor: '#F0D9A8',
  },

  // ────────────────────────────────────────────
  // CORREDORES
  // ────────────────────────────────────────────
  corridorWidth: 5,
  corridorHeight: 4,
};
