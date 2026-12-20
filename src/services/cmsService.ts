import { getCmsConnectionConfig } from '../config/cmsConfig';
import { MemberUnion } from '../data';
import {
  ProvincePageOverride,
  UserPermissions,
  normalizePermissions,
} from '../utils/permissions';

export type { ProvincePageOverride, UserPermissions };

export type NewsWorkflowStatus = 'published' | 'draft' | 'pending_approval' | 'rejected';

export interface CmsNewsItem {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: string;
  imageUrl: string;
  videoUrl: string;
  externalLink: string;
  featured: boolean;
  status: NewsWorkflowStatus;
  publishedAt: string;
  authorEmail?: string;
  targetProvince?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNote?: string;
}

export interface CmsAuditLogEntry {
  id: string;
  timestamp: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  target: string;
  summary: string;
}

export interface CmsAdminUser {
  email: string;
  name: string;
  role: 'admin' | 'editor';
  active: boolean;
  addedAt?: string;
  permissions?: UserPermissions;
}

export interface CmsBrandOverrides {
  logoUrl?: string;
  heroBgUrl?: string;
  presidentPhotoUrl?: string;
  heritageBgUrl?: string;
  facebookUrl?: string;
  youtubeUrl?: string;
  educationUrl?: string;
  kidsUrl?: string;
  statsBreeders?: string;
  statsBuffalo?: string;
  statsProvinces?: string;
  statsEfficiency?: string;
}

export interface BoardMemberItem {
  name: string;
  roleKey: string;
  img: string;
  province?: string;
}

export interface CmsOverrides {
  brand?: CmsBrandOverrides;
  tr?: Record<string, any>;
  en?: Record<string, any>;
  boardMembers?: BoardMemberItem[];
  supervisoryMembers?: BoardMemberItem[];
  provinces?: Record<string, ProvincePageOverride>;
}

export interface CmsAuthSession {
  idToken: string;
  email: string;
  name: string;
  picture?: string;
  role: 'admin' | 'editor';
  permissions?: UserPermissions;
  resources: {
    spreadsheetUrl?: string;
    driveFolderUrl?: string;
    formPublicUrl?: string;
    formEditUrl?: string;
  };
}

export interface PublicCmsPayload {
  ok: boolean;
  contentOverrides: CmsOverrides;
  news: CmsNewsItem[];
  members: MemberUnion[];
  formPublicUrl?: string;
}

const SESSION_KEY = 'tdmymb_google_cms_session_v1';
const PUBLIC_CACHE_KEY = 'tdmymb_public_cms_cache_v1';
const ADMIN_RECOGNIZED_KEY = 'tdmymb_verified_owner_v1';

export function isRecognizedAdminBrowser(): boolean {
  try {
    return localStorage.getItem(ADMIN_RECOGNIZED_KEY) === '1';
  } catch {
    return false;
  }
}

export function setRecognizedAdminBrowser(recognized: boolean): void {
  try {
    if (recognized) {
      localStorage.setItem(ADMIN_RECOGNIZED_KEY, '1');
    } else {
      localStorage.removeItem(ADMIN_RECOGNIZED_KEY);
    }
  } catch {
    // ignore
  }
}

let gsiScriptPromise: Promise<void> | null = null;

export function loadGoogleIdentityScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if ((window as any).google?.accounts?.id) return Promise.resolve();
  if (gsiScriptPromise) return gsiScriptPromise;

  gsiScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error('Google Giriş kütüphanesi yüklenemedi.')));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Google Giriş kütüphanesi yüklenemedi.'));
    document.head.appendChild(script);
  });

  return gsiScriptPromise;
}

export function getStoredSession(): CmsAuthSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function storeSession(session: CmsAuthSession | null): void {
  try {
    if (session) {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      sessionStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // ignore
  }
}

export function normalizeDriveImageUrl(url: string): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (trimmed.includes('drive.google.com')) {
    const match =
      trimmed.match(/drive\.google\.com\/file\/d\/([^/]+)/i) ||
      trimmed.match(/[?&]id=([^&]+)/i);
    if (match && match[1]) {
      return `https://lh3.googleusercontent.com/d/${match[1]}`;
    }
  }
  return trimmed;
}

export async function fetchPublicCmsData(): Promise<PublicCmsPayload | null> {
  const { appsScriptUrl } = getCmsConnectionConfig();
  if (!appsScriptUrl) return null;

  try {
    const sep = appsScriptUrl.includes('?') ? '&' : '?';
    const response = await fetch(`${appsScriptUrl}${sep}action=publicData&_t=${Date.now()}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (data && data.ok) {
      try {
        sessionStorage.setItem(PUBLIC_CACHE_KEY, JSON.stringify({ ts: Date.now(), data }));
      } catch {
        // ignore
      }
      return data as PublicCmsPayload;
    }
  } catch (err) {
    console.warn('CMS publicData fetch failed, checking cache:', err);
    try {
      const cached = sessionStorage.getItem(PUBLIC_CACHE_KEY);
      if (cached) {
        return JSON.parse(cached).data as PublicCmsPayload;
      }
    } catch {
      // ignore
    }
  }
  return null;
}

async function callAppsScriptPost<T = any>(
  body: Record<string, any>,
  overrideUrl?: string
): Promise<T> {
  const { appsScriptUrl } = getCmsConnectionConfig();
  const targetUrl = (overrideUrl || appsScriptUrl).trim();
  if (!targetUrl) {
    throw new Error('Google Apps Script Web Uygulaması URL adresi tanımlı değil.');
  }

  // text/plain avoids CORS preflight OPTIONS failure on Google Apps Script web apps
  const response = await fetch(targetUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Sunucu yanıt hatası: HTTP ${response.status}`);
  }
  const json = await response.json();
  if (!json.ok) {
    throw new Error(json.error || 'İşlem başarısız oldu.');
  }
  return json as T;
}

export async function verifyGoogleSignInWithCms(
  idToken: string,
  appsScriptUrlOverride?: string
): Promise<CmsAuthSession> {
  const res = await callAppsScriptPost(
    { action: 'verifyAuth', idToken },
    appsScriptUrlOverride
  );
  const session: CmsAuthSession = {
    idToken,
    email: res.user.email,
    name: res.user.name,
    picture: res.user.picture,
    role: res.user.role,
    permissions: normalizePermissions(res.user.permissions, res.user.role),
    resources: res.resources || {},
  };
  storeSession(session);
  return session;
}

export async function fetchAdminDashboardData(idToken: string) {
  return callAppsScriptPost<{
    ok: boolean;
    user: {
      email: string;
      name: string;
      role: 'admin' | 'editor';
      permissions?: UserPermissions;
    };
    resources: CmsAuthSession['resources'];
    contentOverrides: CmsOverrides;
    news: CmsNewsItem[];
    members: MemberUnion[];
    admins: CmsAdminUser[];
  }>({ action: 'getAdminData', idToken });
}

export async function saveCmsSiteContent(idToken: string, contentOverrides: CmsOverrides) {
  return callAppsScriptPost({ action: 'saveSiteContent', idToken, contentOverrides });
}

export async function upsertCmsNews(idToken: string, item: Partial<CmsNewsItem>) {
  return callAppsScriptPost<{ ok: boolean; item: CmsNewsItem }>({
    action: 'upsertNews',
    idToken,
    item,
  });
}

export async function deleteCmsNews(idToken: string, id: string) {
  return callAppsScriptPost({ action: 'deleteNews', idToken, id });
}

export async function saveCmsMembers(idToken: string, members: MemberUnion[]) {
  return callAppsScriptPost({ action: 'saveMembers', idToken, members });
}

export async function saveCmsAdmins(idToken: string, admins: CmsAdminUser[]) {
  return callAppsScriptPost({ action: 'saveAdmins', idToken, admins });
}

export async function saveCmsProvinceProfile(
  idToken: string,
  payload: {
    provinceSlug: string;
    city: string;
    provinceOverride?: ProvincePageOverride;
    memberUpdates?: Partial<MemberUnion>;
  }
) {
  return callAppsScriptPost<{
    ok: boolean;
    message?: string;
    provinceOverride?: ProvincePageOverride;
    member?: MemberUnion;
  }>({
    action: 'saveProvinceProfile',
    idToken,
    ...payload,
  });
}

export async function uploadMediaToGoogleDrive(idToken: string, file: File) {
  // Apps Script handles POST payloads cleanly up to ~15-20MB
  if (file.size > 15 * 1024 * 1024) {
    throw new Error(
      'Doğrudan yükleme limiti 15 MB’tır. Büyük videoları önce Google Drive veya YouTube’a yükleyip bağlantısını yapıştırabilirsiniz.'
    );
  }

  const base64Data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Dosya okunamadı.'));
    reader.readAsDataURL(file);
  });

  return callAppsScriptPost<{
    ok: boolean;
    media: {
      id: string;
      name: string;
      mimeType: string;
      isVideo: boolean;
      viewUrl: string;
      imageUrl: string;
      videoEmbedUrl: string;
    };
  }>({
    action: 'uploadMedia',
    idToken,
    fileName: file.name,
    mimeType: file.type,
    base64Data,
  });
}

const LOCAL_AUDIT_KEY = 'tdmymb_cms_audit_log_v1';

export function appendLocalAuditLog(entry: Omit<CmsAuditLogEntry, 'id' | 'timestamp'>) {
  try {
    const existing = getLocalAuditLogs();
    const next: CmsAuditLogEntry = {
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toISOString(),
      ...entry,
    };
    localStorage.setItem(LOCAL_AUDIT_KEY, JSON.stringify([next, ...existing].slice(0, 150)));
  } catch {
    // ignore storage errors
  }
}

export function getLocalAuditLogs(): CmsAuditLogEntry[] {
  try {
    const raw = localStorage.getItem(LOCAL_AUDIT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function reviewCmsNews(
  idToken: string,
  payload: { id: string; status: 'published' | 'rejected' | 'draft'; reviewNote?: string }
) {
  return callAppsScriptPost<{ ok: boolean; id: string; status: NewsWorkflowStatus }>({
    action: 'reviewNews',
    idToken,
    ...payload,
  });
}

export async function fetchCmsAuditLogs(idToken: string): Promise<CmsAuditLogEntry[]> {
  try {
    const res = await callAppsScriptPost<{ ok: boolean; logs?: CmsAuditLogEntry[] }>({
      action: 'getAuditLogs',
      idToken,
    });
    const remote = Array.isArray(res?.logs) ? res.logs : [];
    const local = getLocalAuditLogs();
    const seen = new Set<string>();
    return [...remote, ...local]
      .filter((item) => {
        const key = `${item.timestamp.slice(0, 16)}|${item.actorEmail}|${item.action}|${item.target}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 200);
  } catch {
    return getLocalAuditLogs();
  }
}
