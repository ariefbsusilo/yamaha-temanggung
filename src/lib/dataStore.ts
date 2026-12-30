import type { DealerData, GitHubRepoConfig, Promotion, SavedInquiry } from '../types';

const DRAFT_KEY = 'yamaha_sudirman_draft_data_v4';
const FAVORITES_KEY = 'yamaha_tmg_favorites_v1';
const INQUIRIES_KEY = 'yamaha_tmg_inquiries_v1';
const GH_TOKEN_KEY = 'yamaha_tmg_gh_pat_v1';

const ID_MONTHS: Record<string, number> = {
  januari: 0,
  februari: 1,
  maret: 2,
  april: 3,
  mei: 4,
  juni: 5,
  juli: 6,
  agustus: 7,
  september: 8,
  oktober: 9,
  november: 10,
  desember: 11,
};

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(safe);
}

export function formatShortRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (safe >= 1_000_000) {
    const jt = safe / 1_000_000;
    return `Rp ${jt.toLocaleString('id-ID', { maximumFractionDigits: jt % 1 === 0 ? 0 : 1 })} jt`;
  }
  return `Rp ${Math.round(safe / 1000).toLocaleString('id-ID')} rb`;
}

export function parsePromoExpiry(promo: Promotion): Date | null {
  if (promo.validUntilIso && /^\d{4}-\d{2}-\d{2}$/.test(promo.validUntilIso.trim())) {
    const [y, m, d] = promo.validUntilIso.trim().split('-').map(Number);
    return new Date(y, m - 1, d, 23, 59, 59, 999);
  }
  const text = (promo.validUntil || '').trim().toLowerCase();
  const match = text.match(/(\d{1,2})\s+([a-z]+)\s+(\d{4})/);
  if (match) {
    const day = Number(match[1]);
    const month = ID_MONTHS[match[2]];
    const year = Number(match[3]);
    if (month !== undefined && day >= 1 && day <= 31) {
      return new Date(year, month, day, 23, 59, 59, 999);
    }
  }
  return null;
}

export function isPromoActive(promo: Promotion, now: Date = new Date()): boolean {
  const expiry = parsePromoExpiry(promo);
  if (!expiry) return true;
  return expiry.getTime() >= now.getTime();
}

export function getActivePromotions(promotions: Promotion[], now: Date = new Date()): Promotion[] {
  return promotions.filter((p) => isPromoActive(p, now));
}

function getWibClock(now: Date = new Date()): {
  year: number;
  month: number;
  day: number;
  weekday: number;
  minutes: number;
} {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
  }).formatToParts(now);
  const map: Record<string, string> = {};
  for (const part of parts) {
    map[part.type] = part.value;
  }
  const dayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  const hour = Number(map.hour) % 24;
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    weekday: dayMap[map.weekday] ?? 0,
    minutes: hour * 60 + Number(map.minute),
  };
}

export function getPromoDaysRemaining(promo: Promotion, now: Date = new Date()): number | null {
  const expiry = parsePromoExpiry(promo);
  if (!expiry) return null;
  const wib = getWibClock(now);
  const todayUtc = Date.UTC(wib.year, wib.month - 1, wib.day);
  const expiryUtc = Date.UTC(expiry.getFullYear(), expiry.getMonth(), expiry.getDate());
  const diffDays = Math.round((expiryUtc - todayUtc) / 86_400_000);
  if (diffDays < 0 || diffDays > 30) return null;
  return diffDays;
}

const ID_DAYS: Record<string, number> = {
  minggu: 0,
  senin: 1,
  selasa: 2,
  rabu: 3,
  kamis: 4,
  jumat: 5,
  sabtu: 6,
};

export function getBranchOpenStatus(
  hoursText: string,
  now: Date = new Date()
): { isOpen: boolean; label: string } | null {
  const normalized = (hoursText || '').toLowerCase().replace(/[—–]/g, '-');
  const dayMatch = normalized.match(
    /(minggu|senin|selasa|rabu|kamis|jumat|sabtu)\s*-\s*(minggu|senin|selasa|rabu|kamis|jumat|sabtu)/
  );
  const timeMatch = normalized.match(/(\d{1,2})[.:](\d{2})\s*-\s*(\d{1,2})[.:](\d{2})/);
  if (!dayMatch || !timeMatch) return null;

  const startDay = ID_DAYS[dayMatch[1]];
  const endDay = ID_DAYS[dayMatch[2]];
  const openMin = Number(timeMatch[1]) * 60 + Number(timeMatch[2]);
  const closeMin = Number(timeMatch[3]) * 60 + Number(timeMatch[4]);
  const openStr = `${timeMatch[1].padStart(2, '0')}.${timeMatch[2]}`;
  const closeStr = `${timeMatch[3].padStart(2, '0')}.${timeMatch[4]}`;

  const wib = getWibClock(now);
  const isOpenDay =
    startDay <= endDay
      ? wib.weekday >= startDay && wib.weekday <= endDay
      : wib.weekday >= startDay || wib.weekday <= endDay;

  if (isOpenDay && wib.minutes >= openMin && wib.minutes < closeMin) {
    return { isOpen: true, label: `Buka sekarang · s/d ${closeStr} WIB` };
  }
  if (isOpenDay && wib.minutes < openMin) {
    return { isOpen: false, label: `Tutup · buka ${openStr} WIB` };
  }
  return { isOpen: false, label: `Sedang tutup · buka ${openStr} WIB` };
}

export function calculateMonthlyInstallment(
  otrPrice: number,
  dpAmount: number,
  tenorMonths: number,
  flatRateMonthly: number
): number {
  const principal = Math.max(0, otrPrice - dpAmount);
  if (principal === 0 || tenorMonths <= 0) return 0;
  const totalInterest = principal * flatRateMonthly * tenorMonths;
  const raw = (principal + totalInterest) / tenorMonths;
  // Round up cleanly to nearest 1.000
  return Math.ceil(raw / 1000) * 1000;
}

export function generateRefCode(prefix: 'KRD' | 'SRV' | 'TRD' | 'PRT'): string {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `YSM-${prefix}-${y}${m}${d}-${rand}`;
}

export function normalizeWaPhone(phone: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('62')) return digits;
  return `62${digits}`;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const cleanPhone = normalizeWaPhone(phone);
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export function loadLocalDraft(): DealerData | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as DealerData;
  } catch {
    return null;
  }
}

export function saveLocalDraft(data: DealerData): void {
  localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
}

export function clearLocalDraft(): void {
  localStorage.removeItem(DRAFT_KEY);
}

export function loadFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveFavorites(ids: string[]): void {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
}

export function loadInquiries(): SavedInquiry[] {
  try {
    const raw = localStorage.getItem(INQUIRIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addInquiry(inquiry: SavedInquiry): SavedInquiry[] {
  const next = [inquiry, ...loadInquiries()].slice(0, 30);
  localStorage.setItem(INQUIRIES_KEY, JSON.stringify(next));
  return next;
}

export function clearInquiries(): void {
  localStorage.removeItem(INQUIRIES_KEY);
}

export function loadSavedGhToken(): string {
  try {
    return localStorage.getItem(GH_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function saveGhToken(token: string, remember: boolean): void {
  if (remember && token.trim()) {
    localStorage.setItem(GH_TOKEN_KEY, token.trim());
  } else {
    localStorage.removeItem(GH_TOKEN_KEY);
  }
}

export async function fetchLiveDealerData(): Promise<DealerData> {
  const res = await fetch(`./data/dealer-data.json?t=${Date.now()}`, {
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`Gagal memuat data dealer (HTTP ${res.status}).`);
  }
  return (await res.json()) as DealerData;
}

export function exportDealerDataJson(data: DealerData): void {
  const blob = new Blob([JSON.stringify(data, null, 2) + '\n'], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'dealer-data.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function utf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function commitSingleFile(
  token: string,
  owner: string,
  repo: string,
  branch: string,
  filePath: string,
  content: string,
  message: string
): Promise<{ commitUrl: string }> {
  const endpoint = `https://api.github.com/repos/${encodeURIComponent(
    owner
  )}/${encodeURIComponent(repo)}/contents/${filePath}`;

  const headers: Record<string, string> = {
    Authorization: `Bearer ${token.trim()}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  let existingSha: string | undefined;
  const getRes = await fetch(`${endpoint}?ref=${encodeURIComponent(branch)}`, {
    method: 'GET',
    headers,
    cache: 'no-store',
  });

  if (getRes.ok) {
    const json = (await getRes.json()) as { sha?: string };
    existingSha = json.sha;
  } else if (getRes.status !== 404) {
    const errText = await getRes.text();
    throw new Error(
      `Gagal membaca ${filePath} (HTTP ${getRes.status}): ${errText.slice(0, 180)}`
    );
  }

  const putBody: Record<string, string> = {
    message,
    content: utf8ToBase64(content),
    branch,
  };
  if (existingSha) putBody.sha = existingSha;

  const putRes = await fetch(endpoint, {
    method: 'PUT',
    headers,
    body: JSON.stringify(putBody),
  });

  if (!putRes.ok) {
    const errJson = (await putRes.json().catch(() => ({}))) as {
      message?: string;
    };
    throw new Error(
      `Gagal menyimpan ${filePath} (HTTP ${putRes.status}): ${
        errJson.message || 'Periksa izin Contents Read & Write pada token GitHub.'
      }`
    );
  }

  const result = (await putRes.json()) as { commit?: { html_url?: string } };
  return {
    commitUrl:
      result.commit?.html_url ||
      `https://github.com/${owner}/${repo}/commits/${branch}`,
  };
}

export async function publishToGitHub(
  token: string,
  repoCfg: GitHubRepoConfig,
  data: DealerData,
  commitMessage?: string
): Promise<{ commitUrl: string; updatedPaths: string[] }> {
  const cleanToken = token.trim();
  if (!cleanToken) {
    throw new Error('Masukkan GitHub Personal Access Token terlebih dahulu.');
  }

  const content = JSON.stringify(data, null, 2) + '\n';
  const msg =
    commitMessage?.trim() ||
    `Update data dealer Yamaha Temanggung via Admin (${new Date().toLocaleString(
      'id-ID'
    )})`;

  const paths = Array.from(
    new Set([repoCfg.dataPath, repoCfg.sourcePath].filter(Boolean))
  );

  let lastCommitUrl = `https://github.com/${repoCfg.owner}/${repoCfg.repo}`;
  for (const path of paths) {
    const res = await commitSingleFile(
      cleanToken,
      repoCfg.owner,
      repoCfg.repo,
      repoCfg.branch,
      path,
      content,
      msg
    );
    lastCommitUrl = res.commitUrl;
  }

  return { commitUrl: lastCommitUrl, updatedPaths: paths };
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}
