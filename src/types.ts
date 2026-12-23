export type MotorcycleCategory =
  | 'MAXI'
  | 'CLASSY'
  | 'MATIC'
  | 'SPORT'
  | 'OFF-ROAD & MOPED';

export interface DealerStat {
  value: string;
  label: string;
}

export interface LeasingPartner {
  id: string;
  name: string;
  flatRateMonthly: number;
}

export interface GitHubRepoConfig {
  owner: string;
  repo: string;
  branch: string;
  dataPath: string;
  sourcePath: string;
}

export interface DealerSettings {
  dealerName: string;
  dealerSubtitle: string;
  heroTitle: string;
  heroDescription: string;
  heroImage: string;
  workshopImage: string;
  whatsappSales: string;
  whatsappService: string;
  phoneDisplay: string;
  email: string;
  operatingHours: string;
  headquartersAddress: string;
  stats: DealerStat[];
  leasingPartners: LeasingPartner[];
  githubRepo: GitHubRepoConfig;
}

export interface MotorcycleVariant {
  name: string;
  price: number;
}

export interface MotorcycleColor {
  name: string;
  hex: string;
}

export interface Motorcycle {
  id: string;
  slug: string;
  name: string;
  category: MotorcycleCategory;
  tagline: string;
  otrPrice: number;
  minDp: number;
  featured: boolean;
  badge?: string;
  image: string;
  engineCc: string;
  power: string;
  torque: string;
  transmission: string;
  fuelCapacity: string;
  weight: string;
  highlights: string[];
  variants: MotorcycleVariant[];
  colors: MotorcycleColor[];
  sortOrder: number;
}

export interface Promotion {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  discountLabel: string;
  promoCode: string;
  validUntil: string;
  terms: string;
  linkedSlug: string;
}

export interface Branch {
  id: string;
  name: string;
  role: string;
  address: string;
  district: string;
  phone: string;
  hours: string;
  services: string[];
  mapsQuery: string;
}

export interface Review {
  id: string;
  authorName: string;
  district: string;
  motorcycleModel: string;
  rating: number;
  comment: string;
  verified: boolean;
  dateLabel: string;
}

export interface DealerData {
  settings: DealerSettings;
  motorcycles: Motorcycle[];
  promotions: Promotion[];
  branches: Branch[];
  reviews: Review[];
}

export interface SavedInquiry {
  id: string;
  type: 'Kredit' | 'Servis' | 'Test Ride';
  referenceCode: string;
  summary: string;
  detail: string;
  createdAt: string;
}

export const STUDIO_IMAGE_PRESETS = [
  { label: 'NMAX "TURBO"', path: './images/nmax_turbo.jpg' },
  { label: 'AEROX ALPHA', path: './images/aerox_alpha.jpg' },
  { label: 'XMAX 250', path: './images/xmax_250.jpg' },
  { label: 'LEXi LX 155', path: './images/lexi_lx155.jpg' },
  { label: 'Grand Filano Hybrid', path: './images/grand_filano.jpg' },
  { label: 'Fazzio Hybrid', path: './images/fazzio_hybrid.jpg' },
  { label: 'Gear Ultima 125', path: './images/gear_ultima.jpg' },
  { label: 'All New R15 / R15M', path: './images/r15m_abs.jpg' },
  { label: 'XSR 155', path: './images/xsr_155.jpg' },
  { label: 'WR 155 R', path: './images/wr155r.jpg' },
  { label: 'MX King 150', path: './images/mx_king_150.jpg' },
];

export const TENOR_OPTIONS = [11, 17, 23, 29, 35] as const;
export const CATEGORY_OPTIONS: MotorcycleCategory[] = [
  'MAXI',
  'CLASSY',
  'MATIC',
  'SPORT',
  'OFF-ROAD & MOPED',
];

export const TEMANGGUNG_DISTRICTS = [
  'Temanggung Kota',
  'Parakan',
  'Kranggan',
  'Ngadirejo',
  'Bulu',
  'Candiroto',
  'Kandangan',
  'Kedu',
  'Kaloran',
  'Pringsurat',
  'Bejen',
  'Wonoboyo',
  'Jumo',
  'Gemawang',
  'Tretep',
  'Selopampang',
  'Tlogomulyo',
  'Kledung',
  'Bansari',
  'Tembarak',
];
