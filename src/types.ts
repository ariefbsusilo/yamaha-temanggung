export type MotorcycleCategory =
  | 'MAXi'
  | 'Classy'
  | 'Matic'
  | 'Sport'
  | 'Off-Road'
  | 'Moped';

export type GalleryCategory =
  | 'Showroom'
  | 'Ruang Tunggu'
  | 'Bengkel & Spare Part'
  | 'Layanan Counter';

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
  buildingImage?: string;
  yacsCode?: string;
  dealerStoryTitle?: string;
  dealerStoryBody?: string;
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
  image?: string;
  variantName?: string;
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
  priceLabel?: string;
  image: string;
  officialUrl?: string;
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

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  image: string;
  whatsapp?: string;
  branchNote?: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  category: GalleryCategory;
  image: string;
}

export interface HeritageItem {
  id: string;
  year: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  alt: string;
}

export interface DealerData {
  settings: DealerSettings;
  motorcycles: Motorcycle[];
  promotions: Promotion[];
  branches: Branch[];
  reviews: Review[];
  team?: TeamMember[];
  gallery?: GalleryItem[];
  heritage?: HeritageItem[];
}

export interface SavedInquiry {
  id: string;
  type: 'Kredit' | 'Servis' | 'Test Ride' | 'Spare Part';
  referenceCode: string;
  summary: string;
  detail: string;
  createdAt: string;
}

export const TENOR_OPTIONS = [11, 17, 23, 29, 35] as const;

export const CATEGORY_OPTIONS: MotorcycleCategory[] = [
  'MAXi',
  'Classy',
  'Matic',
  'Sport',
  'Off-Road',
  'Moped',
];

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  'Showroom',
  'Ruang Tunggu',
  'Bengkel & Spare Part',
  'Layanan Counter',
];

export const OFFICIAL_IMAGE_PRESETS = [
  { label: 'TMAX', path: 'https://www.yamaha-motor.co.id/uploads/products/featured_image/2026012112000740123E5134.png' },
  { label: 'XMAX 250', path: 'https://www.yamaha-motor.co.id/uploads/products/featured_image/2025092412293259576G76761.png' },
  { label: 'NMAX Turbo', path: 'https://www.yamaha-motor.co.id/uploads/products/featured_image/2025111019384188604L75511.png' },
  { label: 'Aerox Alpha', path: 'https://www.yamaha-motor.co.id/uploads/products/featured_image/2026020516255618687C33585.png' },
  { label: 'LEXi LX 155', path: 'https://www.yamaha-motor.co.id/uploads/products/featured_image/202601210138425928P94164.png' },
  { label: 'Grand Filano', path: 'https://www.yamaha-motor.co.id/uploads/products/featured_image/2026012314263490145D59534.png' },
  { label: 'Fazzio', path: 'https://www.yamaha-motor.co.id/uploads/products/featured_image/2026012315293027645K32651.png' },
  { label: 'Gear Ultima', path: 'https://www.yamaha-motor.co.id/uploads/products/featured_image/202604021124218894J.png' },
  { label: 'XSR 155', path: 'https://www.yamaha-motor.co.id/uploads/products/featured_image/2025012015110954865E18335.png' },
  { label: 'R15', path: 'https://www.yamaha-motor.co.id/uploads/products/featured_image/2024072510414155568H76580.png' },
  { label: 'WR155R', path: 'https://www.yamaha-motor.co.id/uploads/products/featured_image/2026012216283431324H51389.png' },
  { label: 'MX King 150', path: 'https://www.yamaha-motor.co.id/uploads/products/featured_image/2025120815512769463M45846.png' },
];

export const TEMANGGUNG_DISTRICTS = [
  'Temanggung Kota',
  'Ngadirejo',
  'Kandangan',
  'Parakan',
  'Kranggan',
  'Bulu',
  'Candiroto',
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
