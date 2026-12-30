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
  source?: string;
}

export interface CertificationItem {
  id: string;
  code?: string;
  title: string;
  issuer?: string;
  year?: string;
  image?: string;
}

export interface FleetContactInfo {
  title?: string;
  description?: string;
  contactName?: string;
  whatsapp?: string;
  email?: string;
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
  heroPortraitImage?: string;
  workshopImage: string;
  buildingImage?: string;
  yacsCode?: string;
  dealerStoryTitle?: string;
  dealerStoryBody?: string;
  foundedYear?: string;
  dealerHistory?: string;
  vision?: string;
  mission?: string;
  googleReviewsUrl?: string;
  verifiedStats?: DealerStat[];
  certifications?: CertificationItem[];
  fleetContact?: FleetContactInfo;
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
  validUntilIso?: string;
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
  whatsapp?: string;
  hours: string;
  services: string[];
  mapsQuery: string;
  mapNode?: { x: number; y: number };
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

export type PartCategory =
  | 'Oli Yamalube'
  | 'Fast Moving'
  | 'CVT & Transmisi'
  | 'Rem & Rantai'
  | 'Ban & Aki'
  | 'Aksesoris Resmi';

export interface SparePartItem {
  id: string;
  category: PartCategory;
  name: string;
  compatibility: string;
  note: string;
}

export interface ServiceConfig {
  serviceTypes: string[];
  timeSlots: string[];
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
  spareParts?: SparePartItem[];
  serviceConfig?: ServiceConfig;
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
  { label: 'TMAX', path: './images/motors/tmax.webp' },
  { label: 'XMAX 250', path: './images/motors/xmax-250.webp' },
  { label: 'NMAX Turbo', path: './images/motors/nmax-turbo.webp' },
  { label: 'Aerox Alpha', path: './images/motors/aerox-alpha.webp' },
  { label: 'LEXi LX 155', path: './images/motors/lexi-lx-155.webp' },
  { label: 'Grand Filano', path: './images/motors/grand-filano.webp' },
  { label: 'Fazzio', path: './images/motors/fazzio.webp' },
  { label: 'Gear Ultima', path: './images/motors/gear-ultima.webp' },
  { label: 'XSR 155', path: './images/motors/xsr-155.webp' },
  { label: 'R15', path: './images/motors/r15.webp' },
  { label: 'WR155R', path: './images/motors/wr155r.webp' },
  { label: 'MX King 150', path: './images/motors/mx-king-150.webp' },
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

export const PART_CATEGORIES: PartCategory[] = [
  'Oli Yamalube',
  'Fast Moving',
  'CVT & Transmisi',
  'Rem & Rantai',
  'Ban & Aki',
  'Aksesoris Resmi',
];

export const DEFAULT_SPARE_PARTS: SparePartItem[] = [
  {
    id: 'oil-super-matic',
    category: 'Oli Yamalube',
    name: 'Yamalube Super Matic',
    compatibility: 'MAXi Series (NMAX, Aerox, Lexi, XMAX)',
    note: 'Oli sintetik penuh 10W-40 untuk performa mesin matic premium.',
  },
  {
    id: 'oil-power-matic',
    category: 'Oli Yamalube',
    name: 'Yamalube Power Matic / Matic',
    compatibility: 'Grand Filano, Fazzio, Gear, Mio M3, FreeGo',
    note: 'Pelumas harian resmi untuk menjaga efisiensi Blue Core.',
  },
  {
    id: 'oil-sport',
    category: 'Oli Yamalube',
    name: 'Yamalube Super Sport & Sport',
    compatibility: 'R15, MT-15, XSR 155, Vixion, R25, MT-25',
    note: 'Formulasi khusus kopling basah dan putaran mesin tinggi.',
  },
  {
    id: 'oil-gear',
    category: 'Oli Yamalube',
    name: 'Yamalube Gear Motor Oil',
    compatibility: 'Seluruh Matic & MAXi Yamaha',
    note: 'Pelindung rasio gardan halus untuk penggantian berkala.',
  },
  {
    id: 'fm-busi',
    category: 'Fast Moving',
    name: 'Busi Original NGK / Denso YGP',
    compatibility: 'Semua lini matic, moped & sport Yamaha',
    note: 'Pengapian stabil dan irit bahan bakar sesuai standar pabrikan.',
  },
  {
    id: 'fm-filter-udara',
    category: 'Fast Moving',
    name: 'Filter Udara & Saringan Oli',
    compatibility: 'Tersedia sesuai kode rangka / tipe unit',
    note: 'Menjaga ruang bakar bersih dari debu jalanan.',
  },
  {
    id: 'cvt-vbelt',
    category: 'CVT & Transmisi',
    name: 'V-Belt & Roller Set Original',
    compatibility: 'NMAX, Aerox, Lexi, Filano, Fazzio, Mio, Gear',
    note: 'Paket tarikan halus dan usia pakai lebih tahan lama.',
  },
  {
    id: 'cvt-kampas-ganda',
    category: 'CVT & Transmisi',
    name: 'Kampas Ganda & Mangkok Kopling',
    compatibility: 'Seluruh lini matic Yamaha',
    note: 'Mengurangi getaran awal dan menjaga akselerasi responsif.',
  },
  {
    id: 'br-kampas-rem',
    category: 'Rem & Rantai',
    name: 'Kampas Rem Depan & Belakang YGP',
    compatibility: 'Cakram (dispad) & tromol semua model',
    note: 'Daya cengkeram presisi tanpa merusak piringan cakram.',
  },
  {
    id: 'br-rantai-gir',
    category: 'Rem & Rantai',
    name: 'Kit Rantai & Gir Set Original',
    compatibility: 'MX King, R15, Vixion, XSR 155, WR 155 R, Vega, Jupiter',
    note: 'Presisi baja pabrikan untuk berkendara harian maupun touring.',
  },
  {
    id: 'ba-ban',
    category: 'Ban & Aki',
    name: 'Ban Tubeless Standar Pabrikan',
    compatibility: 'Ring 12, 13, 14 & 17 sesuai tipe Yamaha',
    note: 'Pilihan profil resmi dengan pemasangan di bengkel.',
  },
  {
    id: 'ba-aki',
    category: 'Ban & Aki',
    name: 'Aki Kering (MF) Original',
    compatibility: 'Tipe GTZ4V, GTZ6V, YTZ7V & lainnya',
    note: 'Arus stabil untuk fitur Y-Connect, keyless, dan starter.',
  },
  {
    id: 'acc-aksesoris',
    category: 'Aksesoris Resmi',
    name: 'Aksesoris Resmi & Body Panel',
    compatibility: 'Windshield, rack, cover bodi original YGP',
    note: 'Tersedia pemesanan warna asli sesuai kode cat motor.',
  },
  {
    id: 'acc-helm',
    category: 'Aksesoris Resmi',
    name: 'Apparel & Helm Standar SNI Yamaha',
    compatibility: 'Berbagai ukuran M, L & XL',
    note: 'Stok mengikuti ketersediaan showroom pusat Temanggung.',
  },
];

export const DEFAULT_SERVICE_CONFIG: ServiceConfig = {
  serviceTypes: [
    'Servis Berkala / KSG',
    'Klaim Garansi Resmi (YACS 09059)',
    'Ganti Oli Yamalube & CVT',
    'SKY — Service Kunjung Yamaha (Home Service)',
    'Cek Kelistrikan & Injeksi',
    'Suku Cadang & Aksesoris Asli',
  ],
  timeSlots: ['08.30 WIB', '10.00 WIB', '11.30 WIB', '13.30 WIB', '15.00 WIB'],
};
