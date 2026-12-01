import heroImage from '../../img/WELCOME.webp';
import antonioImage from '../../img/Antonio.webp';
import bateriaImage from '../../img/bateria.webp';
import gualImage from '../../img/gual.webp';
import jofImage from '../../img/jof.webp';
import vicenteImage from '../../img/Vicente.webp';
export type { TourDate } from './tourTypes';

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

const legacyGalleryImages = import.meta.glob<string>(
  [
    '../../img/[2-9].webp',
    '../../img/1[0-9].webp',
    '../../img/2[0-9].webp',
    '../../img/3[0-8].webp',
    '../../img/4[5-9].webp',
    '../../img/5[0-5].webp',
  ],
  {
    eager: true,
    query: '?url',
    import: 'default',
  }
);

const legacyGalleryPhotoNumbers = [
  ...Array.from({ length: 37 }, (_, index) => index + 2),
  ...Array.from({ length: 11 }, (_, index) => index + 45),
];

const galleryTitles: Record<number, string> = {
  2: 'Guitarra bajo el sol',
  3: 'Bajo y batería, mismo pulso',
  4: 'La voz que abre el concierto',
  5: 'Bajo con actitud',
  6: 'El riff en blanco y negro',
  7: 'Mirada de rock',
  8: 'Antes del siguiente acorde',
  9: 'El bajo toma el primer plano',
  10: 'Entre humo y púrpura',
  11: 'Bàdia Rock XXIV',
  12: 'Cantar hasta el último acorde',
  13: 'Howler Toad: noche de rock',
  14: 'Verde eléctrico',
  15: 'Acordes a todo volumen',
  16: 'La estrella en la guitarra',
  17: 'El bajo no se queda quieto',
  18: 'Inferno Rock en Terrassa',
  19: 'La camiseta de la banda',
  20: 'Rock Live en Ceferino',
  21: 'Verde eléctrico al bajo',
  22: 'El público también toca',
  23: 'Motores, amigos y rock',
  24: 'Un escenario, cinco historias',
  25: 'Retratos tras la estrella',
  26: 'Dos guitarras, una descarga',
  27: 'La base de todo',
  28: 'Manos sobre las cuerdas',
  29: 'Cerca del riff',
  30: 'Jof al micrófono',
  31: 'En plena descarga',
  32: 'Guitarra al aire libre',
  33: 'El riff sigue sonando',
  34: 'La voz se apodera del escenario',
  35: 'José Gual marca el ritmo',
  36: 'Bajo la luz azul',
  37: 'Rock clásico, guitarra al frente',
  38: 'Últimos acordes de la noche',
  45: 'La noche se enciende',
  46: 'Rock entre luces rojas',
  47: 'Primera fila y volumen a tope',
  48: 'Un directo en rojo y azul',
  49: 'La banda en plena faena',
  50: 'Entre amigos y amplificadores',
  51: 'Guitarras frente a frente',
  52: 'Duelo de cuerdas',
  53: 'Cara a cara sobre el escenario',
  54: 'La banda y su público',
  55: 'El último acorde',
};

const galleryDescriptions: Record<number, string> = {
  2: 'Guitarrista de Black Star Hits tocando en directo',
  3: 'José Gual al bajo y Quim a la batería durante una actuación',
  4: 'Jof cantando en directo con Black Star Hits',
  5: 'José Gual tocando el bajo durante una actuación',
};

export const HERO_IMAGE = heroImage;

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
    image: jofImage,
    imageAlt: 'Retrato de Jof, cantante de Black Star Hits',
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
    image: vicenteImage,
    imageAlt: 'Retrato de Vicente, guitarrista de Black Star Hits',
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
    image: antonioImage,
    imageAlt: 'Retrato de Antonio, guitarrista de Black Star Hits',
    accentColor: '#1D4ED8',
    visualType: 'photo',
  },
  {
    id: 'jose-gual',
    name: 'José Gual',
    role: 'Bajo Eléctrico',
    eraNote: 'Sección Rítmica · Pulso Grave',
    bio: 'El peso específico del directo. Líneas de bajo firmes, pegada con púa y dedos que conectan la batería con el muro de guitarras para hacer vibrar el suelo de cada sala.',
    gear: ['Fender Precision Bass Sunburst', 'Ampeg SVT Classic Stack', 'Compresor Óptico de Estudio'],
    influences: 'John Paul Jones · Geezer Butler · Cliff Williams',
    image: gualImage,
    imageAlt: 'Retrato de José Gual, bajista de Black Star Hits',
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
    image: bateriaImage,
    imageAlt: 'Retrato de Quim, baterista de Black Star Hits',
    accentColor: '#00D2FF',
    visualType: 'photo',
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

export const GALLERY_PHOTOS: GalleryItem[] = legacyGalleryPhotoNumbers.map((imageNumber, index) => {
  const src = legacyGalleryImages[`../../img/${imageNumber}.webp`];
  if (!src) {
    throw new Error(`Missing legacy gallery image: ${imageNumber}.webp`);
  }

  const title = galleryTitles[imageNumber];
  if (!title) {
    throw new Error(`Missing gallery title for image ${imageNumber}.webp`);
  }

  return {
    id: `legacy-${imageNumber}`,
    src,
    alt: galleryDescriptions[imageNumber] ?? 'Imagen del archivo de Black Star Hits',
    title,
    location: 'Black Star Hits',
    year: 'Archivo',
    cameraNote: 'Imagen del archivo de la banda',
    spanClass:
      index === 0
        ? 'md:col-span-2 md:row-span-2'
        : index % 8 === 0
          ? 'md:col-span-2'
          : 'md:col-span-1',
    aspectClass:
      index === 0
        ? 'aspect-[16/10]'
        : index % 5 === 0
          ? 'aspect-[16/9]'
          : index % 5 === 1
            ? 'aspect-[4/5]'
            : 'aspect-[4/3]',
  };
});
