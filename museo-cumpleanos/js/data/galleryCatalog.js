function createSlotLayout() {
  const walls = ['east', 'west'];
  const positions = [0.1, 0.24, 0.38, 0.62, 0.76, 0.9];
  const rows = [0, 1, 2];
  const slots = [];

  rows.forEach((row) => {
    walls.forEach((wall) => {
      positions.forEach((position) => {
        slots.push({ wall, position, row });
      });
    });
  });

  return slots;
}

const GALLERY_CATEGORIES = [
  {
    id: 'infancia',
    title: 'Infancia',
    subtitle: 'Los primeros años',
    centerX: 0,
    centerZ: 0,
    width: 20,
    depth: 20,
    height: 5,
    wallColor: '#FCE0C8',
    floorColor: '#FFF3E6',
    ceilingColor: '#FFF8F2',
    lightColor: '#FFD4A8',
    lightIntensity: 1.2,
    fogColor: '#FCE0C8',
    particleColor: '#FFD4A8',
    photos: [
      '464704061_10231048112279733_5501659633998490106_n.jpg',
      '464803424_10231086362795972_4325858027821921640_n.jpg',
      '464803910_10231086362595967_670943933484691376_n.jpg',
      '464864006_10231048112159730_8785608069295707314_n.jpg',
      '465433808_10231188612992163_2011737000350594469_n.jpg',
      '465735628_10231224240402826_4131803936060809668_n.jpg',
      '494752576_9397541250357917_64088534144125589_n.jpg',
      '505106286_9689992581112781_6319249980068356583_n.jpg',
      '505233529_9699237210188318_7575833829004975270_n.jpg',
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
    wallColor: '#C4EEDB',
    floorColor: '#E8F8F2',
    ceilingColor: '#F0FBF7',
    lightColor: '#A8E8C8',
    lightIntensity: 1.1,
    fogColor: '#C4EEDB',
    particleColor: '#A8E8C8',
    photos: [
      '467231660_10231575865193226_2853658740568763046_n.jpg',
      '467507119_10231557367530796_2702266700039558730_n.jpg',
      '467655404_10162513756626162_4184830160768439833_n.jpg',
      '9769dc17-383a-42e9-95f4-3f729e79eb6e.jpg',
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
    wallColor: '#D9C4EE',
    floorColor: '#EFE8F8',
    ceilingColor: '#F5F0FC',
    lightColor: '#C4A8E8',
    lightIntensity: 1.0,
    fogColor: '#D9C4EE',
    particleColor: '#C4A8E8',
    photos: [
      '25d4f5e7-28ab-4ae4-b390-74a194db5630.jpg',
      '28950103-52eb-44d3-ac44-93e648f22979.jpg',
      '48e49584-d53f-4a4b-a1f5-39f2ddd9210c.jpg',
      'Gemini_Generated_Image_cc4envcc4envcc4e.png',
      'Imagen de WhatsApp 2025-07-21 a las 22.48.40_9c696775.jpg',
      'IMG_6523.JPG',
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
    wallColor: '#F4C7C3',
    floorColor: '#FBE8E6',
    ceilingColor: '#FDF2F1',
    lightColor: '#E8A5A0',
    lightIntensity: 1.3,
    fogColor: '#F4C7C3',
    particleColor: '#E8A5A0',
    photos: [
      '14f7f259-7f64-4c17-b806-3173ea1de936.jpg',
      '39db3e70-5534-48fc-8f01-6605af56dc5e.jpg',
      '68f4eef2-281c-4158-9681-413bd424248f.jpg',
      '770d64ac-56e6-482e-97e2-0d06a8b82397 - copia.jpg',
      'b2620052-4020-478e-b4ec-c818fff2c097.jpg',
      'bf4f89c1-c574-40b5-9aea-6393d3cec7aa.jpg',
      'df343.jpeg',
      'e4bc4d04-6118-4591-b929-b2b234e136ba.jpg',
      'fd59732a-f45e-4538-a4dd-36efef51e43d.jpg',
      'Imagen de WhatsApp 2025-07-06 a las 00.11.28_a450695b.jpg',
      'r564.jpeg',
      'WhatsApp Image 2026-01-08 at 12.52.31 AM.jpeg',
    ],
  },
];

function defaultPhrase(category, index) {
  const number = String(index + 1).padStart(2, '0');
  return `Recuerdo ${number} de ${category.title.toLowerCase()}.`;
}

function getPhotoPath(categoryId, fileName) {
  return `assets/photos/${categoryId}/${fileName}`;
}

function buildHotspots(category, phrases, startIndex) {
  const slots = createSlotLayout();

  return category.photos.map((fileName, index) => {
    const slot = slots[index] || slots[slots.length - 1];
    const phrase = phrases[startIndex + index] || defaultPhrase(category, index);

    return {
      id: `${category.id}_${String(index + 1).padStart(2, '0')}`,
      title: `${category.title} ${index + 1}`,
      text: phrase,
      photo: getPhotoPath(category.id, fileName),
      wall: slot.wall,
      position: slot.position,
      row: slot.row,
    };
  });
}

export function createGalleryRooms(phrases = []) {
  let phraseIndex = 0;

  return GALLERY_CATEGORIES.map((category) => {
    const hotspots = buildHotspots(category, phrases, phraseIndex);
    phraseIndex += category.photos.length;

    return {
      ...category,
      hotspots,
    };
  });
}
