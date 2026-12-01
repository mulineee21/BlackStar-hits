export interface BandMember {
  id: string;
  name: string;
  alias?: string;
  role: string;
  eraNote: string;
  bio: string;
  gear: string[];
  influences: string;
  image?: string;
  imageAlt?: string;
  accentColor: string;
  visualType: 'photo' | 'guitar-svg' | 'drums-svg';
}

export interface SetlistTrack {
  number: string;
  title: string;
  originalArtist: string;
  year: string;
  tuning: string;
  bpm: number;
  riffFreqs: number[]; // Root & fifth frequencies for Web Audio power-chord preview
}

export interface SetlistChapter {
  id: string;
  index: string;
  decade: string;
  title: string;
  subtitle: string;
  description: string;
  vinylLabel: string;
  tracks: SetlistTrack[];
}

export interface TourDate {
  id: string;
  day: string;
  month: string;
  year: string;
  time: string;
  city: 'Barcelona' | 'Sabadell' | 'Calella' | 'Terrassa';
  venue: string;
  eventTitle: string;
  format: string;
  access: string;
  address: string;
  notes: string;
}

export interface GalleryItem {
  id: string;
  src: string;
  alt: string;
  title: string;
  location: string;
  year: string;
  cameraNote: string;
  spanClass: string;
  aspectClass: string;
}

export const HERO_IMAGE = '/src/assets/images/hero_neon_rock_stage_1796146869787.jpg';

export const BAND_MEMBERS: BandMember[] = [
  {
    id: 'jof',
    name: 'Jof',
    alias: 'El Tigre del Rock & Roll',
    role: 'Voz Principal',
    eraNote: 'Frontman · Presencia Escénica',
    bio: 'La garganta y el nervio de Black Star Hits. Con un registro rasgado heredado del hard rock británico de los setenta, Jof convierte cada sala en un estadio desde el primer acorde.',
    gear: ['Shure 55SH Series II Chrome', 'In-Ear Monitor Analógico', 'Pedal Preamp Vocal a Válvulas'],
    influences: 'Robert Plant · Bon Scott · Klaus Meine',
    image: '/src/assets/images/vocalist_neon_stage_1796146869858.jpg',
    imageAlt: 'Jof cantando con micrófono cromado bajo luces neón rojo y azul en directo',
    accentColor: '#B91C1C',
    visualType: 'photo',
  },
  {
    id: 'vicente',
    name: 'Vicente',
    role: 'Guitarra y Coros',
    eraNote: 'Miembro Fundador · Riffs y Armonías',
    bio: 'Arquitecto fundacional del sonido Black Star Hits. Sus riffs gruesos y afinaciones clásicas sostienen la columna vertebral de la banda con fidelidad absoluta al timbre valvular.',
    gear: ['Gibson Les Paul Standard Black/Sunburst', 'Cabezal Marshall JCM800 100W', 'Overdrive Clásico Analógico'],
    influences: 'Jimmy Page · Tony Iommi · Malcolm Young',
    image: '/src/assets/images/guitars_neon_stage_1796146871944.jpg',
    imageAlt: 'Vicente y Antonio tocando guitarras eléctricas bajo focos rojo neón y azul eléctrico',
    accentColor: '#1D4ED8',
    visualType: 'photo',
  },
  {
    id: 'antonio',
    name: 'Antonio',
    role: 'Guitarra Solista y Coros',
    eraNote: 'Solos · Dobles Voces',
    bio: 'Precisión melódica y ataque incisivo en los solos. Forma junto a Vicente un muro de guitarras dobladas al estilo clásico de los ochenta, sumando potencia en los coros de estadio.',
    gear: ['Fender Stratocaster Vintage Black', 'Amplificador Fender Deluxe Reverb', 'Delay Analógico & Wah CryBaby'],
    influences: 'Ritchie Blackmore · Ace Frehley · Rudolf Schenker',
    accentColor: '#1D4ED8',
    visualType: 'guitar-svg',
  },
  {
    id: 'jose-gual',
    name: 'José Gual',
    role: 'Bajo Eléctrico',
    eraNote: 'Sección Rítmica · Pulso Grave',
    bio: 'El peso específico del directo. Líneas de bajo firmes, pegada con púa y dedos que conectan la batería con el muro de guitarras para hacer vibrar el suelo de cada sala.',
    gear: ['Fender Precision Bass Sunburst', 'Ampeg SVT Classic Stack', 'Compresor Óptico de Estudio'],
    influences: 'John Paul Jones · Geezer Butler · Cliff Williams',
    image: '/src/assets/images/band_rhythm_section_1796084048567.jpg',
    imageAlt: 'José Gual al bajo y Quim a la batería durante un concierto nocturno',
    accentColor: '#B91C1C',
    visualType: 'photo',
  },
  {
    id: 'quim',
    name: 'Quim',
    role: 'Batería y Percusión',
    eraNote: 'Motor Rítmico · Pegada Clásica',
    bio: 'Pulso implacable y dinámica de rock clásico. Cada golpe de caja y platillo marca el compás exacto entre el groove pesado de los setenta y la contundencia del heavy ochentero.',
    gear: ['Batería Ludwig Vintage Maple', 'Platos Zildjian Avedis Series', 'Caja Latón Martillado 14x6.5'],
    influences: 'John Bonham · Phil Rudd · Cozy Powell',
    accentColor: '#00D2FF',
    visualType: 'drums-svg',
  },
];

export const SETLIST_CHAPTERS: SetlistChapter[] = [
  {
    id: 'roots-70s',
    index: '01',
    decade: '1970 — 1978',
    title: 'Raíces y Riffs de Hierro',
    subtitle: 'El nacimiento del hard rock pesado',
    description:
      'Válvulas saturadas al límite, afinaciones graves y blues eléctrico llevado a la máxima potencia. La base histórica sobre la que nace el repertorio de Black Star Hits.',
    vinylLabel: 'CARA A · RAÍCES 70s',
    tracks: [
      {
        number: 'A1',
        title: 'Whole Lotta Love',
        originalArtist: 'Led Zeppelin',
        year: '1969',
        tuning: 'E Standard',
        bpm: 89,
        riffFreqs: [82.41, 123.47, 164.81],
      },
      {
        number: 'A2',
        title: 'Paranoid',
        originalArtist: 'Black Sabbath',
        year: '1970',
        tuning: 'E Standard',
        bpm: 163,
        riffFreqs: [82.41, 110.0, 146.83],
      },
      {
        number: 'A3',
        title: 'Smoke on the Water',
        originalArtist: 'Deep Purple',
        year: '1972',
        tuning: 'G Minor Riff',
        bpm: 112,
        riffFreqs: [98.0, 116.54, 130.81],
      },
    ],
  },
  {
    id: 'arena-80s',
    index: '02',
    decade: '1979 — 1988',
    title: 'Alto Voltaje y Estadios',
    subtitle: 'Guitarras dobladas y estribillos inmortales',
    description:
      'Cuando el rock llenó recintos enteros. Coros coreables desde la primera fila, baterías sólidas como un reloj y riffs que no entienden de modas.',
    vinylLabel: 'CARA B · ESTADIOS 80s',
    tracks: [
      {
        number: 'B1',
        title: 'Highway to Hell',
        originalArtist: 'AC/DC',
        year: '1979',
        tuning: 'Eb / A5',
        bpm: 116,
        riffFreqs: [110.0, 164.81, 220.0],
      },
      {
        number: 'B2',
        title: 'Rock You Like a Hurricane',
        originalArtist: 'Scorpions',
        year: '1984',
        tuning: 'E Minor',
        bpm: 125,
        riffFreqs: [82.41, 98.0, 110.0],
      },
      {
        number: 'B3',
        title: 'Detroit Rock City',
        originalArtist: 'Kiss',
        year: '1976',
        tuning: 'Eb Standard',
        bpm: 130,
        riffFreqs: [92.5, 138.59, 185.0],
      },
    ],
  },
  {
    id: 'groove-encores',
    index: '03',
    decade: '1989 — SIEMPRE',
    title: 'Groove y Bises de Medianoche',
    subtitle: 'El cierre eléctrico en cada sala',
    description:
      'El tramo final del concierto donde la pista arde: guitarras funk-rock afiladas, solos compartidos entre Vicente y Antonio y el último rugido de Jof con el público.',
    vinylLabel: 'CARA C · BISES EN VIVO',
    tracks: [
      {
        number: 'C1',
        title: 'Are You Gonna Go My Way',
        originalArtist: 'Lenny Kravitz',
        year: '1993',
        tuning: 'E Riff',
        bpm: 129,
        riffFreqs: [82.41, 146.83, 164.81],
      },
      {
        number: 'C2',
        title: 'Back in Black',
        originalArtist: 'AC/DC',
        year: '1980',
        tuning: 'E · D · A',
        bpm: 94,
        riffFreqs: [82.41, 73.42, 110.0],
      },
      {
        number: 'C3',
        title: 'Iron Man',
        originalArtist: 'Black Sabbath',
        year: '1970',
        tuning: 'B5 · D5 · E5',
        bpm: 78,
        riffFreqs: [61.74, 73.42, 82.41],
      },
    ],
  },
];

export const TOUR_DATES: TourDate[] = [
  {
    id: 'sabadell-sam',
    day: '14',
    month: 'MAR',
    year: '2026',
    time: '22:00',
    city: 'Sabadell',
    venue: 'Escenario SAM Fest · Parc Catalunya',
    eventTitle: 'Noche de Rock & Heavy Clásico',
    format: 'Concierto Completo · 110 min',
    access: 'Acceso Libre',
    address: 'Parc de Catalunya, 08206 Sabadell, Barcelona',
    notes: 'Presentación especial junto al colectivo Sabadell Acció Musical con repertorio íntegro de clásicos 70s y 80s.',
  },
  {
    id: 'calella-ingeni',
    day: '04',
    month: 'ABR',
    year: '2026',
    time: '23:00',
    city: 'Calella',
    venue: 'Bar Ingeni · Sala de Directos',
    eventTitle: 'Sesión Eléctrica en El Maresme',
    format: 'Club Show · Aforo Íntimo',
    access: 'Taquilla en Sala',
    address: 'Carrer de l’Església, Calella, Barcelona',
    notes: 'Regreso a uno de nuestros escenarios habituales en la costa. Apertura de puertas a las 22:15 h.',
  },
  {
    id: 'barcelona-club',
    day: '23',
    month: 'MAY',
    year: '2026',
    time: '21:30',
    city: 'Barcelona',
    venue: 'Circuito Rock · Poblenou',
    eventTitle: 'Black Star Hits: Tributo 70s–80s',
    format: 'Sala Principal · Dos Pases',
    access: 'Reserva Anticipada',
    address: 'Distrito de Sant Martí, Poblenou, Barcelona',
    notes: 'Set extendido con invitados especiales y estreno de nuevos clásicos de Scorpions y Deep Purple en el repertorio.',
  },
  {
    id: 'terrassa-valles',
    day: '19',
    month: 'JUN',
    year: '2026',
    time: '22:30',
    city: 'Terrassa',
    venue: 'Espai Musical del Vallès',
    eventTitle: 'Especial Solsticio Hard Rock',
    format: 'Directo al Aire Libre',
    access: 'Entrada Gratuita',
    address: 'Parc de Vallparadís, Terrassa, Barcelona',
    notes: 'Sonido clásico de gran formato al aire libre celebrando el inicio de la gira de verano por Cataluña.',
  },
];

export const GALLERY_PHOTOS: GalleryItem[] = [
  {
    id: 'crowd-bcn',
    src: '/src/assets/images/crowd_neon_arena_1796146871426.jpg',
    alt: 'Vista desde el escenario hacia el público bajo focos rojo neón y azul eléctrico en Barcelona',
    title: 'Desde el escenario hacia la pista',
    location: 'Barcelona',
    year: '2025',
    cameraNote: '35mm · f/2.0 · Trusses neón rojo y azul',
    spanClass: 'md:col-span-2 md:row-span-2',
    aspectClass: 'aspect-[16/10]',
  },
  {
    id: 'guitar-duel',
    src: '/src/assets/images/guitars_neon_stage_1796146871944.jpg',
    alt: 'Vicente y Antonio en duelo de guitarras frente a pantallas Marshall bajo luz roja y azul neón',
    title: 'Duelo de guitarras dobladas',
    location: 'Sabadell · SAM Fest',
    year: '2025',
    cameraNote: '35mm · ISO 1600 · En directo',
    spanClass: 'md:col-span-1',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'gear-amp',
    src: '/src/assets/images/gallery_gear_closeup_1796084048506.jpg',
    alt: 'Guitarra eléctrica Les Paul Sunburst apoyada en amplificador valvular y pedales',
    title: 'Válvulas calientes antes de salir',
    location: 'Calella · Prueba de sonido',
    year: '2025',
    cameraNote: '50mm · Tungsteno y pedales',
    spanClass: 'md:col-span-1',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'jof-vocals',
    src: '/src/assets/images/vocalist_neon_stage_1796146869858.jpg',
    alt: 'Jof El Tigre del Rock & Roll cantando en directo bajo luz neón roja y azul',
    title: 'Jof · El Tigre del Rock & Roll',
    location: 'Barcelona',
    year: '2025',
    cameraNote: '50mm · Contraluz rojo y cian',
    spanClass: 'md:col-span-1',
    aspectClass: 'aspect-[4/5]',
  },
  {
    id: 'rhythm-lock',
    src: '/src/assets/images/band_rhythm_section_1796084048567.jpg',
    alt: 'José Gual al bajo y Quim en la batería marcando el pulso del concierto',
    title: 'La base rítmica sin fisuras',
    location: 'Vallès Occidental',
    year: '2025',
    cameraNote: '35mm · Humo y platillos',
    spanClass: 'md:col-span-2',
    aspectClass: 'aspect-[16/9]',
  },
];
