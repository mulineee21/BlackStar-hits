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
