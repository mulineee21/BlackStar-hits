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
