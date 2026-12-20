import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Shield,
  LogOut,
  Plus,
  Trash2,
  Save,
  Upload,
  FileSpreadsheet,
  FolderOpen,
  FileText,
  Newspaper,
  LayoutTemplate,
  Users,
  Settings,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Video,
  Image as ImageIcon,
  ArrowLeft,
  Edit3,
  Copy,
  Check,
  MapPin,
  Lock,
  History,
  XCircle,
} from 'lucide-react';
import {
  CmsAdminUser,
  CmsAuthSession,
  CmsNewsItem,
  CmsOverrides,
  appendLocalAuditLog,
  deleteCmsNews,
  fetchAdminDashboardData,
  getStoredSession,
  loadGoogleIdentityScript,
  normalizeDriveImageUrl,
  reviewCmsNews,
  saveCmsAdmins,
  saveCmsMembers,
  saveCmsSiteContent,
  setRecognizedAdminBrowser,
  storeSession,
  uploadMediaToGoogleDrive,
  upsertCmsNews,
  verifyGoogleSignInWithCms,
} from '../services/cmsService';
import {
  getCmsConnectionConfig,
  saveCmsConnectionConfig,
} from '../config/cmsConfig';
import { useCms } from '../context/CmsContext';
import { content as defaultContent, Lang, MemberUnion } from '../data';
import { MediaEmbed } from './MediaEmbed';
import { AdminProvinceTab } from './AdminProvinceTab';
import { AdminPermissionsTab } from './AdminPermissionsTab';
import { AdminAuditTab } from './AdminAuditTab';
import {
  canAccessProvinceNews,
  getEffectivePermissions,
} from '../utils/permissions';
import { cityToSlug } from '../utils/unionSlug';

type AdminTab = 'news' | 'province' | 'content' | 'members' | 'admins' | 'audit' | 'setup';

interface AdminPortalProps {
  onClosePortal: () => void;
}

const EMPTY_NEWS: Omit<CmsNewsItem, 'id' | 'publishedAt'> = {
  title: '',
  summary: '',
  content: '',
  category: 'Haber',
  imageUrl: '',
  videoUrl: '',
  externalLink: '',
  featured: true,
  status: 'published',
  targetProvince: '',
};

export function AdminPortal({ onClosePortal }: AdminPortalProps) {
  const {
    brand,
    boardMembers,
    supervisoryMembers,
    cmsMembers,
    overrides,
    refreshPublicCms,
    applyLocalPreviewOverrides,
  } = useCms();

  const [connConfig, setConnConfig] = useState(() => getCmsConnectionConfig());
  const [session, setSession] = useState<CmsAuthSession | null>(() => getStoredSession());
  const [authVerified, setAuthVerified] = useState(false);
  const [showAdvancedConn, setShowAdvancedConn] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('news');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busyAction, setBusyAction] = useState(false);

  // Admin datasets
  const [newsList, setNewsList] = useState<CmsNewsItem[]>([]);
  const [draftOverrides, setDraftOverrides] = useState<CmsOverrides>(() => ({
    brand: { ...brand },
    tr: JSON.parse(JSON.stringify(defaultContent.tr)),
    en: JSON.parse(JSON.stringify(defaultContent.en)),
    boardMembers: [...boardMembers],
    supervisoryMembers: [...supervisoryMembers],
    ...overrides,
  }));
  const [editLang, setEditLang] = useState<Lang>('tr');
  const [membersDraft, setMembersDraft] = useState<MemberUnion[]>(() => cmsMembers || []);
  const [adminsDraft, setAdminsDraft] = useState<CmsAdminUser[]>([]);

  // News form state
  const [editingNewsId, setEditingNewsId] = useState<string | null>(null);
  const [newsForm, setNewsForm] = useState(EMPTY_NEWS);
  const [uploadingTarget, setUploadingTarget] = useState<string | null>(null);
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  const googleBtnRef = useRef<HTMLDivElement>(null);

  const showToast = (type: 'ok' | 'err', text: string) => {
    setStatusMessage({ type, text });
    window.setTimeout(() => {
      setStatusMessage((cur) => (cur?.text === text ? null : cur));
    }, 6000);
  };

  const loadDashboard = useCallback(
    async (activeSession: CmsAuthSession) => {
      setAuthLoading(true);
      setAuthError('');
      try {
        const data = await fetchAdminDashboardData(activeSession.idToken);
        setNewsList(data.news || []);

        const mergedOverrides: CmsOverrides = {
          brand: { ...brand, ...(data.contentOverrides?.brand || {}) },
          tr: { ...defaultContent.tr, ...(data.contentOverrides?.tr || {}) },
          en: { ...defaultContent.en, ...(data.contentOverrides?.en || {}) },
          boardMembers:
            data.contentOverrides?.boardMembers?.length
              ? data.contentOverrides.boardMembers
              : boardMembers,
          supervisoryMembers:
            data.contentOverrides?.supervisoryMembers?.length
              ? data.contentOverrides.supervisoryMembers
              : supervisoryMembers,
          provinces: data.contentOverrides?.provinces || {},
        };
        setDraftOverrides(mergedOverrides);
        if (data.members && data.members.length > 0) {
          if (data.members.length >= 15) {
            setMembersDraft(data.members);
          } else {
            setMembersDraft((prev) => {
              const merged = [...prev];
              data.members.forEach((cm) => {
                const idx = merged.findIndex((b) => cityToSlug(b.city) === cityToSlug(cm.city));
                if (idx >= 0) merged[idx] = cm;
                else merged.push(cm);
              });
              return merged;
            });
          }
        }
        setAdminsDraft(data.admins || []);

        const nextSession: CmsAuthSession = {
          ...activeSession,
          role: data.user?.role || activeSession.role,
          permissions: data.user?.permissions || activeSession.permissions,
          resources: data.resources || activeSession.resources,
        };
        setSession(nextSession);
        storeSession(nextSession);
        if (data.resources) {
          saveCmsConnectionConfig({
            googleFormUrl: data.resources.formPublicUrl || '',
            driveFolderUrl: data.resources.driveFolderUrl || '',
          });
          refreshPublicCms();
        }
        setRecognizedAdminBrowser(true);
        setAuthVerified(true);
      } catch (err: any) {
        const msg = err?.message || 'Yönetim verileri yüklenemedi.';
        setAuthError(msg);
        if (!authVerified || /oturum|token|yetkili|bulunmuyor|geçersiz/i.test(msg)) {
          storeSession(null);
          setSession(null);
          setAuthVerified(false);
        }
      } finally {
        setAuthLoading(false);
      }
    },
    [authVerified, brand, boardMembers, supervisoryMembers, refreshPublicCms]
  );

  useEffect(() => {
    if (session) {
      loadDashboard(session);
    }
  }, [session?.email]); // eslint-disable-line react-hooks/exhaustive-deps

  // Initialize Google Sign-In button when not signed in and client ID exists
  useEffect(() => {
    if (session || !connConfig.googleClientId || !connConfig.appsScriptUrl) return;
    let cancelled = false;

    loadGoogleIdentityScript()
      .then(() => {
        if (cancelled) return;
        const google = (window as any).google;
        if (!google?.accounts?.id || !googleBtnRef.current) return;

        google.accounts.id.initialize({
          client_id: connConfig.googleClientId,
          callback: async (response: { credential?: string }) => {
            if (!response.credential) return;
            setAuthLoading(true);
            setAuthError('');
            try {
              const verified = await verifyGoogleSignInWithCms(
                response.credential,
                connConfig.appsScriptUrl
              );
              setRecognizedAdminBrowser(true);
              if (verified.resources) {
                saveCmsConnectionConfig({
                  googleFormUrl: verified.resources.formPublicUrl || '',
                  driveFolderUrl: verified.resources.driveFolderUrl || '',
                });
                refreshPublicCms();
              }
              setAuthVerified(true);
              setSession(verified);
            } catch (err: any) {
              setAuthVerified(false);
              setAuthError(err?.message || 'Google oturumu doğrulanamadı.');
            } finally {
              setAuthLoading(false);
            }
          },
        });

        googleBtnRef.current.innerHTML = '';
        google.accounts.id.renderButton(googleBtnRef.current, {
          theme: 'filled_blue',
          size: 'large',
          text: 'signin_with',
          shape: 'pill',
          locale: 'tr',
          width: 300,
        });
      })
      .catch((err) => {
        if (!cancelled) setAuthError(err.message);
      });

    return () => {
      cancelled = true;
    };
  }, [session, connConfig.googleClientId, connConfig.appsScriptUrl]);

  const handleLogout = () => {
    storeSession(null);
    setSession(null);
    setAuthVerified(false);
    (window as any).google?.accounts?.id?.disableAutoSelect();
  };

  const handleSaveConnectionSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const saved = saveCmsConnectionConfig(connConfig);
    setConnConfig(saved);
    refreshPublicCms();
    showToast('ok', 'Google CMS bağlantı ayarları kaydedildi.');
  };

  const handleDriveUpload = async (
    file: File,
    onUrlReady: (url: string, isVideo: boolean) => void,
    targetKey: string
  ) => {
    if (!session) return;
    setUploadingTarget(targetKey);
    try {
      const res = await uploadMediaToGoogleDrive(session.idToken, file);
      const url = res.media.isVideo ? res.media.videoEmbedUrl : res.media.imageUrl;
      onUrlReady(url, res.media.isVideo);
      showToast('ok', `"${res.media.name}" Google Drive'a yüklendi ve eklendi.`);
    } catch (err: any) {
      showToast('err', err?.message || 'Google Drive yüklemesi başarısız.');
    } finally {
      setUploadingTarget(null);
    }
  };

  const handleSaveNews = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    if (!newsForm.title.trim()) {
      showToast('err', 'Haber / duyuru başlığı zorunludur.');
      return;
    }

    setBusyAction(true);
    try {
      const requiresCentralApproval = !isAdmin && perms.scope !== 'central';
      const effectiveStatus =
        requiresCentralApproval && newsForm.status === 'published'
          ? 'pending_approval'
          : newsForm.status;

      const payload: Partial<CmsNewsItem> = {
        ...newsForm,
        status: effectiveStatus,
        id: editingNewsId || undefined,
        imageUrl: normalizeDriveImageUrl(newsForm.imageUrl),
      };
      const res = await upsertCmsNews(session.idToken, payload);
      setNewsList((prev) => {
        const idx = prev.findIndex((n) => n.id === res.item.id);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = res.item;
          return copy;
        }
        return [res.item, ...prev];
      });
      appendLocalAuditLog({
        actorEmail: session.email,
        actorRole: session.role,
        action: 'saveNews',
        target: res.item.targetProvince || 'Merkez',
        summary: `"${res.item.title}" (${res.item.status})`,
      });
      setEditingNewsId(null);
      setNewsForm(EMPTY_NEWS);
      await refreshPublicCms();
      showToast(
        'ok',
        effectiveStatus === 'pending_approval'
          ? 'Haberiniz Merkez Birliği onayına gönderildi. Onaylandığında canlı sitede yayınlanacaktır.'
          : 'Haber / duyuru Google Sheets veritabanına kaydedildi ve yayına alındı.'
      );
    } catch (err: any) {
      showToast('err', err?.message || 'Haber kaydedilemedi.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleReviewNews = async (
    item: CmsNewsItem,
    nextStatus: 'published' | 'rejected' | 'draft'
  ) => {
    if (!session || !isAdmin) return;
    setBusyAction(true);
    try {
      try {
        await reviewCmsNews(session.idToken, { id: item.id, status: nextStatus });
      } catch {
        await upsertCmsNews(session.idToken, { ...item, status: nextStatus });
      }
      setNewsList((prev) =>
        prev.map((n) =>
          n.id === item.id
            ? {
                ...n,
                status: nextStatus,
                reviewedBy: session.email,
                reviewedAt: new Date().toISOString(),
              }
            : n
        )
      );
      appendLocalAuditLog({
        actorEmail: session.email,
        actorRole: session.role,
        action: 'reviewNews',
        target: item.targetProvince || 'Merkez',
        summary: `"${item.title}" -> ${nextStatus === 'published' ? 'Onaylandı ve Yayınlandı' : nextStatus === 'rejected' ? 'Reddedildi' : 'Taslağa Alındı'}`,
      });
      await refreshPublicCms();
      showToast(
        'ok',
        nextStatus === 'published'
          ? 'Haber onaylandı ve canlı sitede yayınlandı.'
          : 'Haber durumu güncellendi.'
      );
    } catch (err: any) {
      showToast('err', err?.message || 'Onay işlemi başarısız.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleDeleteNews = async (id: string) => {
    if (!session) return;
    if (!window.confirm('Bu haberi/duyuruyu kalıcı olarak silmek istiyor musunuz?')) return;
    setBusyAction(true);
    try {
      await deleteCmsNews(session.idToken, id);
      setNewsList((prev) => prev.filter((n) => n.id !== id));
      appendLocalAuditLog({
        actorEmail: session.email,
        actorRole: session.role,
        action: 'deleteNews',
        target: 'Haberler',
        summary: `Haber silindi (ID: ${id})`,
      });
      await refreshPublicCms();
      showToast('ok', 'Kayıt silindi.');
    } catch (err: any) {
      showToast('err', err?.message || 'Silme işlemi başarısız.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveAllSiteContent = async () => {
    if (!session) return;
    setBusyAction(true);
    try {
      await saveCmsSiteContent(session.idToken, draftOverrides);
      appendLocalAuditLog({
        actorEmail: session.email,
        actorRole: session.role,
        action: 'saveContent',
        target: 'Merkez Sayfa İçerikleri',
        summary: `Merkez içerik alanları güncellendi (${editLang.toUpperCase()})`,
      });
      applyLocalPreviewOverrides(draftOverrides);
      await refreshPublicCms();
      showToast('ok', 'Tüm site içerik alanları kaydedildi ve canlı sitede güncellendi!');
    } catch (err: any) {
      showToast('err', err?.message || 'Site içerikleri kaydedilemedi.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveMembersList = async () => {
    if (!session) return;
    setBusyAction(true);
    try {
      await saveCmsMembers(session.idToken, membersDraft);
      appendLocalAuditLog({
        actorEmail: session.email,
        actorRole: session.role,
        action: 'saveMembers',
        target: 'Üye İl Birlikleri',
        summary: `${membersDraft.length} üye il birliği kaydı güncellendi`,
      });
      applyLocalPreviewOverrides(draftOverrides, undefined, membersDraft);
      await refreshPublicCms();
      showToast('ok', 'Üye il birlikleri Google E-Tablosu güncellendi.');
    } catch (err: any) {
      showToast('err', err?.message || 'Üye listesi kaydedilemedi.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveAdminsList = async () => {
    if (!session) return;
    setBusyAction(true);
    try {
      await saveCmsAdmins(session.idToken, adminsDraft);
      appendLocalAuditLog({
        actorEmail: session.email,
        actorRole: session.role,
        action: 'saveAdminUsers',
        target: 'Yetkili & İzin Yönetimi',
        summary: `${adminsDraft.length} yetkili kullanıcı izinleri güncellendi`,
      });
      showToast('ok', 'Yetkili Google kullanıcıları listesi güncellendi.');
    } catch (err: any) {
      showToast('err', err?.message || 'Yetkili listesi güncellenemedi.');
    } finally {
      setBusyAction(false);
    }
  };

  const updateLangField = (section: string, field: string, value: any) => {
    setDraftOverrides((prev) => {
      const langObj = { ...(prev[editLang] || defaultContent[editLang]) };
      if (!section) {
        langObj[field] = value;
      } else {
        langObj[section] = {
          ...(langObj[section] || {}),
          [field]: value,
        };
      }
      return { ...prev, [editLang]: langObj };
    });
  };

  const updateBrandField = (field: string, value: string) => {
    setDraftOverrides((prev) => ({
      ...prev,
      brand: {
        ...(prev.brand || {}),
        [field]: value,
      },
    }));
  };

  const currentLangObj = (draftOverrides[editLang] || defaultContent[editLang]) as any;
  const currentBrand = { ...brand, ...(draftOverrides.brand || {}) };
  const isAdmin = session?.role === 'admin';
  const perms = getEffectivePermissions(session);

  const visibleTabs = (
    [
      { id: 'news' as const, label: 'Haber, Duyuru & Medya', icon: Newspaper, allowed: isAdmin || perms.pages.news },
      { id: 'province' as const, label: 'İl Sayfaları CMS', icon: MapPin, allowed: isAdmin || perms.pages.provincePages },
      { id: 'content' as const, label: 'Merkez Sayfa İçerikleri', icon: LayoutTemplate, allowed: isAdmin || perms.pages.centralHome },
      { id: 'members' as const, label: 'Üye İl Birlikleri', icon: Users, allowed: isAdmin || (perms.scope === 'central' && perms.pages.membersDirectory) },
      { id: 'admins' as const, label: 'Yetkili & İzin Yönetimi', icon: Shield, allowed: isAdmin },
      { id: 'audit' as const, label: 'Denetim Günlüğü', icon: History, allowed: isAdmin },
      { id: 'setup' as const, label: 'Bağlantı & Dışa Aktar', icon: Settings, allowed: true },
    ]
  ).filter((t) => t.allowed);

  useEffect(() => {
    if (!authVerified || visibleTabs.length === 0) return;
    if (!visibleTabs.some((t) => t.id === activeTab)) {
      const preferred = visibleTabs.find((t) => t.id === 'province') || visibleTabs[0];
      setActiveTab(preferred.id);
    }
  }, [authVerified, activeTab, visibleTabs.length]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!isAdmin && !perms.provinces.includes('*') && perms.provinces.length > 0 && !newsForm.targetProvince) {
      setNewsForm((p) => ({ ...p, targetProvince: perms.provinces[0] }));
    }
  }, [isAdmin, perms.provinces, newsForm.targetProvince]);

  const visibleNewsList =
    isAdmin || perms.provinces.includes('*')
      ? newsList
      : newsList.filter((item) => canAccessProvinceNews(perms, item.targetProvince));

  const permanentConfigSnippet = `export const DEFAULT_CMS_CONFIG: CmsConnectionConfig = {
  appsScriptUrl: '${connConfig.appsScriptUrl}',
  googleClientId: '${connConfig.googleClientId}',
  googleFormUrl: '${connConfig.googleFormUrl || session?.resources?.formPublicUrl || ''}',
  driveFolderUrl: '${connConfig.driveFolderUrl || session?.resources?.driveFolderUrl || ''}',
};`;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 pb-16">
      {/* Top Admin Header */}
      <header className="bg-slate-900 text-white border-b border-emerald-800 sticky top-0 z-50 shadow-lg">
        <div className="container mx-auto px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={onClosePortal}
              className="min-h-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft size={15} />
              Siteye Dön
            </button>
            <div className="min-w-0">
              <h1 className="font-bold text-sm sm:text-lg flex items-center gap-2 leading-tight">
                <Shield size={18} className="text-emerald-400 shrink-0" />
                <span className="truncate">TDMYMB Google İçerik Yönetim Sistemi</span>
              </h1>
              <p className="text-[11px] text-slate-400 truncate">
                Google Hesabı + Google Sheets + Google Drive + Google Forms Altyapısı
              </p>
            </div>
          </div>

          {session && (
            <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-3 min-w-0">
              <div className="flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-full border border-slate-700 min-w-0">
                {session.picture && (
                  <img
                    src={session.picture}
                    alt={session.name}
                    className="w-6 h-6 rounded-full shrink-0"
                    referrerPolicy="no-referrer"
                  />
                )}
                <div className="text-left leading-tight min-w-0">
                  <div className="text-xs font-bold text-white truncate">{session.name}</div>
                  <div className="text-[10px] text-emerald-400 truncate max-w-[180px] sm:max-w-none">
                    {session.email} ({session.role === 'admin' ? 'Yönetici' : 'Editör'})
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="min-h-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600/20 hover:bg-red-600/35 text-red-200 border border-red-500/30 text-xs font-bold cursor-pointer shrink-0"
              >
                <LogOut size={14} />
                Çıkış
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Toast Notification */}
      {statusMessage && (
        <div className="container mx-auto px-4 mt-4 max-w-6xl">
          <div
            role="status"
            className={`p-4 rounded-xl border flex items-center gap-3 shadow-sm ${
              statusMessage.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            {statusMessage.type === 'ok' ? (
              <CheckCircle2 size={20} className="text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle size={20} className="text-red-600 shrink-0" />
            )}
            <span className="text-sm font-medium">{statusMessage.text}</span>
          </div>
        </div>
      )}

      {/* Unauthenticated Login & Connection Setup View */}
      {!session || !authVerified ? (
        <div className="container mx-auto px-4 py-10 max-w-4xl">
          <div className="grid md:grid-cols-12 gap-6 justify-center">
            {/* Google Sign-In Card */}
            <div
              className={`${
                !connConfig.appsScriptUrl || !connConfig.googleClientId || showAdvancedConn
                  ? 'md:col-span-6'
                  : 'md:col-span-8 md:col-start-3'
              } bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8 flex flex-col justify-between`}
            >
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold uppercase mb-3">
                  Yetkili Girişi
                </span>
                <h2 className="text-2xl font-extrabold text-gray-900 mb-6">
                  Google Hesabı ile Oturum Açın
                </h2>

                {authError && (
                  <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2">
                    <AlertCircle size={16} className="shrink-0 mt-0.5 text-red-600" />
                    <span>{authError}</span>
                  </div>
                )}

                {connConfig.appsScriptUrl && connConfig.googleClientId ? (
                  <div className="flex flex-col items-center justify-center py-6 bg-slate-50 rounded-xl border border-slate-200">
                    {authLoading || (session && !authVerified) ? (
                      <div className="text-sm font-semibold text-emerald-700">
                        Google oturumu doğrulanıyor...
                      </div>
                    ) : (
                      <div ref={googleBtnRef} />
                    )}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
                    <strong>İlk Kurulum Gerekli:</strong> Sağdaki formdan Google Apps Script Web
                    Uygulaması URL’si ve Google OAuth Client ID bilgilerinizi kaydedin.
                  </div>
                )}
              </div>

              {connConfig.appsScriptUrl && connConfig.googleClientId && (
                <div className="mt-6 pt-4 border-t border-gray-100 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowAdvancedConn((p) => !p)}
                    className="text-xs text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
                  >
                    {showAdvancedConn ? 'Bağlantı ayarlarını gizle' : 'Gelişmiş bağlantı ayarları'}
                  </button>
                </div>
              )}
            </div>

            {/* Connection Settings Card */}
            {(!connConfig.appsScriptUrl || !connConfig.googleClientId || showAdvancedConn) && (
              <div className="md:col-span-6 bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8">
                <h3 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <Settings size={18} className="text-emerald-600" />
                  Google Altyapı Bağlantı Ayarları
                </h3>
                <p className="text-xs text-gray-500 mb-5 leading-relaxed">
                  Depodaki <code>google-apps-script/Code.gs</code> kodunu Google E-Tablonuza ekleyip{' '}
                  <code>setupTDMYMBCMS()</code> çalıştırdıktan sonra aldığınız bilgileri buraya girin.
                </p>

                <form onSubmit={handleSaveConnectionSettings} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Google Apps Script Web Uygulaması URL
                    </label>
                    <input
                      type="url"
                      required
                      placeholder="https://script.google.com/macros/s/.../exec"
                      value={connConfig.appsScriptUrl}
                      onChange={(e) =>
                        setConnConfig((p) => ({ ...p, appsScriptUrl: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs bg-gray-50 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Google OAuth 2.0 Client ID
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="1234567890-xxxx.apps.googleusercontent.com"
                      value={connConfig.googleClientId}
                      onChange={(e) =>
                        setConnConfig((p) => ({ ...p, googleClientId: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs bg-gray-50 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-sm transition-colors cursor-pointer"
                  >
                    Bağlantı Ayarlarını Kaydet
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Authenticated CMS Dashboard */
        <div className="container mx-auto px-4 py-6 max-w-6xl">
          {/* Quick Google Workspace Links */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
            {session.resources?.spreadsheetUrl && (
              <a
                href={session.resources.spreadsheetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white p-4 rounded-xl border border-emerald-100 hover:border-emerald-400 shadow-sm flex items-center gap-3 transition-all"
              >
                <div className="bg-emerald-50 p-2.5 rounded-lg text-emerald-700">
                  <FileSpreadsheet size={20} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-sm text-gray-900">Google E-Tablo Veritabanı</div>
                  <div className="text-xs text-gray-500 truncate">Tüm kayıtları tabloda gör</div>
                </div>
                <ExternalLink size={15} className="text-gray-400" />
              </a>
            )}
            {session.resources?.driveFolderUrl && (
              <a
                href={session.resources.driveFolderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white p-4 rounded-xl border border-blue-100 hover:border-blue-400 shadow-sm flex items-center gap-3 transition-all"
              >
                <div className="bg-blue-50 p-2.5 rounded-lg text-blue-700">
                  <FolderOpen size={20} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-sm text-gray-900">Google Drive Medya Arşivi</div>
                  <div className="text-xs text-gray-500 truncate">Yüklenen görsel ve videolar</div>
                </div>
                <ExternalLink size={15} className="text-gray-400" />
              </a>
            )}
            {session.resources?.formPublicUrl && (
              <a
                href={session.resources.formPublicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white p-4 rounded-xl border border-purple-100 hover:border-purple-400 shadow-sm flex items-center gap-3 transition-all"
              >
                <div className="bg-purple-50 p-2.5 rounded-lg text-purple-700">
                  <FileText size={20} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-sm text-gray-900">Google Form Hızlı Giriş</div>
                  <div className="text-xs text-gray-500 truncate">Telefondan tek tıkla haber gir</div>
                </div>
                <ExternalLink size={15} className="text-gray-400" />
              </a>
            )}
          </div>

          {/* Non-Admin Permission Scope Summary */}
          {!isAdmin && (
            <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex flex-wrap items-center justify-between gap-2">
              <div>
                <strong>Yetki Seviyeniz:</strong>{' '}
                {perms.scope === 'province' ? 'İl Birliği Yetkilisi' : 'Merkez Editörü'} &bull;{' '}
                <strong>Yetkili İller:</strong>{' '}
                {perms.provinces.includes('*')
                  ? 'Tüm İller'
                  : perms.provinces.length > 0
                    ? perms.provinces.join(', ')
                    : 'Tanımlanmamış'}
              </div>
              <span className="text-[11px] text-emerald-700 font-semibold">
                Yalnızca sistem yöneticisinin açtığı sayfa ve alanları düzenleyebilirsiniz.
              </span>
            </div>
          )}

          {/* Accessible Tabs Navigation */}
          <div
            role="tablist"
            aria-label="Yönetim Paneli Sekmeleri"
            className="flex overflow-x-auto gap-1 bg-white p-1.5 rounded-2xl border border-gray-200 shadow-sm mb-6"
          >
            {visibleTabs.map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-none min-h-11 inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer relative ${
                    selected
                      ? 'bg-emerald-700 text-white shadow-sm'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <Icon size={16} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* TAB 1: NEWS & MEDIA */}
          {activeTab === 'news' && (
            <div role="tabpanel" className="grid lg:grid-cols-12 gap-6 items-start">
              {/* Editor Form */}
              <form
                onSubmit={handleSaveNews}
                className="lg:col-span-6 bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4"
              >
                <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                  <h2 className="font-bold text-lg text-gray-900">
                    {editingNewsId ? 'Haberi / Duyuruyu Düzenle' : 'Yeni Haber / Duyuru Ekle'}
                  </h2>
                  {!isAdmin && !perms.fields.newsPublish && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                      <Lock size={10} /> Salt Okunur
                    </span>
                  )}
                  {editingNewsId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNewsId(null);
                        setNewsForm({
                          ...EMPTY_NEWS,
                          targetProvince:
                            !isAdmin && !perms.provinces.includes('*') && perms.provinces[0]
                              ? perms.provinces[0]
                              : '',
                        });
                      }}
                      className="text-xs font-bold text-gray-500 hover:text-gray-800 cursor-pointer"
                    >
                      Yeni Girişe Dön
                    </button>
                  )}
                </div>

                <fieldset disabled={!isAdmin && !perms.fields.newsPublish} className="space-y-4 disabled:opacity-60">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Hedef Sayfa / İl Birliği
                    </label>
                    <select
                      value={newsForm.targetProvince || ''}
                      onChange={(e) => setNewsForm((p) => ({ ...p, targetProvince: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                    >
                      {(isAdmin || perms.provinces.includes('*')) && (
                        <option value="">Merkez Birliği (Genel / Tüm Site)</option>
                      )}
                      {membersDraft
                        .filter(
                          (m) =>
                            isAdmin ||
                            perms.provinces.includes('*') ||
                            perms.provinces.some((p) => cityToSlug(p) === cityToSlug(m.city))
                        )
                        .map((m) => (
                          <option key={m.city} value={m.city}>
                            {m.city} İl Birliği Sayfası
                          </option>
                        ))}
                    </select>
                  </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Başlık *
                  </label>
                  <input
                    type="text"
                    required
                    value={newsForm.title}
                    onChange={(e) => setNewsForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="Örn: 2026 Yılı Anaç Manda Destekleme Başvuruları Başladı"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Kategori</label>
                    <select
                      value={newsForm.category}
                      onChange={(e) => setNewsForm((p) => ({ ...p, category: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                    >
                      <option value="Haber">Haber</option>
                      <option value="Duyuru">Duyuru</option>
                      <option value="Etkinlik">Etkinlik</option>
                      <option value="Eğitim">Eğitim</option>
                      <option value="Mevzuat">Mevzuat</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Yayın Durumu</label>
                    <select
                      value={newsForm.status}
                      onChange={(e) =>
                        setNewsForm((p) => ({
                          ...p,
                          status: e.target.value as 'published' | 'draft',
                        }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                    >
                      <option value="published">Yayında (Herkes Görür)</option>
                      <option value="draft">Taslak (Gizli)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Kısa Özet
                  </label>
                  <input
                    type="text"
                    value={newsForm.summary}
                    onChange={(e) => setNewsForm((p) => ({ ...p, summary: e.target.value }))}
                    placeholder="Kartlarda ve alt haber bandında görünecek özet..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Detaylı Haber / Duyuru Metni
                  </label>
                  <textarea
                    rows={5}
                    value={newsForm.content}
                    onChange={(e) => setNewsForm((p) => ({ ...p, content: e.target.value }))}
                    placeholder="Haberin veya duyurunun tam metnini buraya yazın..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                {/* Image URL + Direct Google Drive Upload */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                      <ImageIcon size={15} className="text-emerald-600" />
                      Haber Görseli (Google Drive'a Yükle veya URL Gir)
                    </label>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer transition-colors">
                      <Upload size={13} />
                      {uploadingTarget === 'news-img' ? 'Yükleniyor...' : "Drive'a Yükle"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploadingTarget === 'news-img'}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            handleDriveUpload(
                              file,
                              (url) => setNewsForm((p) => ({ ...p, imageUrl: url })),
                              'news-img'
                            );
                          }
                        }}
                      />
                    </label>
                  </div>
                  <input
                    type="url"
                    value={newsForm.imageUrl}
                    onChange={(e) => setNewsForm((p) => ({ ...p, imageUrl: e.target.value }))}
                    placeholder="https://lh3.googleusercontent.com/d/... veya Drive linki"
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 text-xs bg-white"
                  />
                  {newsForm.imageUrl && (
                    <img
                      src={normalizeDriveImageUrl(newsForm.imageUrl)}
                      alt="Önizleme"
                      referrerPolicy="no-referrer"
                      className="w-full h-36 object-cover rounded-lg border border-gray-200"
                    />
                  )}
                </div>

                {/* Video URL + Direct Google Drive Video Upload */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                      <Video size={15} className="text-red-600" />
                      Video (YouTube, Google Drive Linki veya Yükle)
                    </label>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold cursor-pointer transition-colors">
                      <Upload size={13} />
                      {uploadingTarget === 'news-vid' ? 'Yükleniyor...' : "Video Yükle (≤15MB)"}
                      <input
                        type="file"
                        accept="video/*"
                        className="hidden"
                        disabled={uploadingTarget === 'news-vid'}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            handleDriveUpload(
                              file,
                              (url) => setNewsForm((p) => ({ ...p, videoUrl: url })),
                              'news-vid'
                            );
                          }
                        }}
                      />
                    </label>
                  </div>
                  <input
                    type="url"
                    value={newsForm.videoUrl}
                    onChange={(e) => setNewsForm((p) => ({ ...p, videoUrl: e.target.value }))}
                    placeholder="https://www.youtube.com/watch?v=... veya https://drive.google.com/file/d/.../view"
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 text-xs bg-white"
                  />
                  {newsForm.videoUrl && (
                    <MediaEmbed videoUrl={newsForm.videoUrl} title={newsForm.title || 'Video Önizleme'} />
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Harici Bağlantı (Opsiyonel)
                  </label>
                  <input
                    type="text"
                    value={newsForm.externalLink}
                    onChange={(e) => setNewsForm((p) => ({ ...p, externalLink: e.target.value }))}
                    placeholder="https://... veya #calculator"
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs"
                  />
                </div>

                <label className="flex items-center gap-2.5 text-sm font-semibold text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newsForm.featured}
                    onChange={(e) => setNewsForm((p) => ({ ...p, featured: e.target.checked }))}
                    className="w-4 h-4 accent-emerald-600"
                  />
                  Ana sayfa üst slaytta (Öne Çıkan Haberler) göster
                </label>

                <button
                  type="submit"
                  disabled={busyAction || (!isAdmin && !perms.fields.newsPublish)}
                  className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-bold text-sm rounded-xl shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Save size={17} />
                  {busyAction
                    ? 'Kaydediliyor...'
                    : editingNewsId
                    ? 'Değişiklikleri Kaydet'
                    : 'Haberi Yayınla'}
                </button>
                </fieldset>
              </form>

              {/* Existing News List */}
              <div className="lg:col-span-6 bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                <h2 className="font-bold text-lg text-gray-900 mb-4">
                  Kayıtlı Haberler ve Duyurular ({visibleNewsList.length})
                </h2>
                {visibleNewsList.length === 0 ? (
                  <p className="text-sm text-gray-500 py-8 text-center">
                    Henüz yetkili alanınız için eklenmiş haber yok.
                  </p>
                ) : (
                  <div className="space-y-3 max-h-[750px] overflow-y-auto pr-1">
                    {visibleNewsList.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 rounded-xl border border-gray-100 bg-slate-50/70 flex gap-3 items-start"
                      >
                        {item.imageUrl && (
                          <img
                            src={normalizeDriveImageUrl(item.imageUrl)}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="w-20 h-16 object-cover rounded-lg shrink-0 bg-gray-200"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 mb-1">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                              {item.category}
                            </span>
                            {item.targetProvince && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-800">
                                {item.targetProvince}
                              </span>
                            )}
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                                item.status === 'published'
                                  ? 'bg-blue-100 text-blue-800'
                                  : item.status === 'pending_approval'
                                    ? 'bg-orange-100 text-orange-800'
                                    : item.status === 'rejected'
                                      ? 'bg-red-100 text-red-800'
                                      : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {item.status === 'published'
                                ? 'Yayında'
                                : item.status === 'pending_approval'
                                  ? 'Onay Bekliyor'
                                  : item.status === 'rejected'
                                    ? 'Reddedildi'
                                    : 'Taslak'}
                            </span>
                            {item.videoUrl && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-100 text-red-700 inline-flex items-center gap-1">
                                <Video size={10} /> Video
                              </span>
                            )}
                          </div>
                          <h3 className="font-bold text-sm text-gray-900 truncate">{item.title}</h3>
                          <p className="text-xs text-gray-500 line-clamp-2 mt-0.5">
                            {item.summary || item.content}
                          </p>
                          <div className="flex flex-wrap gap-3 mt-2.5">
                            {isAdmin && item.status !== 'published' && (
                              <button
                                type="button"
                                disabled={busyAction}
                                onClick={() => handleReviewNews(item, 'published')}
                                className="text-xs font-bold text-emerald-700 hover:text-emerald-900 inline-flex items-center gap-1 cursor-pointer"
                              >
                                <CheckCircle2 size={13} /> Onayla & Yayınla
                              </button>
                            )}
                            {isAdmin && item.status === 'pending_approval' && (
                              <button
                                type="button"
                                disabled={busyAction}
                                onClick={() => handleReviewNews(item, 'rejected')}
                                className="text-xs font-bold text-red-600 hover:text-red-800 inline-flex items-center gap-1 cursor-pointer"
                              >
                                <XCircle size={13} /> Reddet
                              </button>
                            )}
                            {(isAdmin || perms.fields.newsPublish) && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingNewsId(item.id);
                                  setNewsForm({
                                    title: item.title,
                                    summary: item.summary,
                                    content: item.content,
                                    category: item.category,
                                    imageUrl: item.imageUrl,
                                    videoUrl: item.videoUrl,
                                    externalLink: item.externalLink,
                                    featured: item.featured,
                                    status: item.status,
                                    targetProvince: item.targetProvince || '',
                                  });
                                }}
                                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
                              >
                                <Edit3 size={12} /> Düzenle
                              </button>
                            )}
                            {(isAdmin || perms.fields.newsDelete) && (
                              <button
                                type="button"
                                onClick={() => handleDeleteNews(item.id)}
                                className="inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:underline cursor-pointer"
                              >
                                <Trash2 size={12} /> Sil
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 1B: PROVINCIAL UNION SUBPAGES CMS */}
          {activeTab === 'province' && (
            <AdminProvinceTab
              idToken={session.idToken}
              perms={perms}
              isAdmin={Boolean(isAdmin)}
              membersDraft={membersDraft}
              draftOverrides={draftOverrides}
              uploadingTarget={uploadingTarget}
              onDriveUpload={handleDriveUpload}
              onSaved={(slug, nextOverride, updatedMember) => {
                const nextOverrides: CmsOverrides = nextOverride
                  ? {
                      ...draftOverrides,
                      provinces: {
                        ...(draftOverrides.provinces || {}),
                        [slug]: nextOverride,
                      },
                    }
                  : draftOverrides;
                const nextMembers = updatedMember
                  ? membersDraft.map((m) =>
                      cityToSlug(m.city) === slug ? updatedMember : m
                    )
                  : membersDraft;
                setDraftOverrides(nextOverrides);
                setMembersDraft(nextMembers);
                applyLocalPreviewOverrides(nextOverrides, undefined, nextMembers);
                refreshPublicCms();
              }}
              onToast={showToast}
            />
          )}

          {/* TAB 2: ALL SITE CONTENT FIELDS */}
          {activeTab === 'content' && (
            <div role="tabpanel" className="space-y-6">
              <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm flex flex-wrap items-center justify-between gap-4 sticky top-16 z-30">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase text-gray-500 mr-1">
                    Düzenlenen Dil:
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditLang('tr')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      editLang === 'tr'
                        ? 'bg-emerald-700 text-white'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    Türkçe (TR)
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditLang('en')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      editLang === 'en'
                        ? 'bg-emerald-700 text-white'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    English (EN)
                  </button>
                </div>

                <button
                  type="button"
                  disabled={busyAction}
                  onClick={handleSaveAllSiteContent}
                  className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-bold text-sm rounded-xl shadow-md inline-flex items-center gap-2 cursor-pointer"
                >
                  <Save size={16} />
                  {busyAction ? 'Kaydediliyor...' : 'Tüm Site İçeriklerini Kaydet ve Yayınla'}
                </button>
              </div>

              {/* 1. Brand, Images & Hero Counters */}
              <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between gap-2 border-b border-gray-100 pb-2">
                  <h3 className="font-bold text-lg text-gray-900">
                    1. Marka Görselleri, Linkler ve Ana Sayfa Sayaçları (Ortak)
                  </h3>
                  {!isAdmin && !perms.fields.brandMedia && !perms.fields.centralHeroTexts && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                      <Lock size={10} /> Yetki Kısıtlı
                    </span>
                  )}
                </div>
                <fieldset disabled={!isAdmin && !perms.fields.brandMedia} className="grid md:grid-cols-2 gap-4 disabled:opacity-60">
                  {[
                    { key: 'logoUrl', label: 'Kurumsal Logo URL' },
                    { key: 'heroBgUrl', label: 'Ana Sayfa Arka Plan Görseli URL' },
                    { key: 'presidentPhotoUrl', label: 'Genel Başkan Fotoğrafı URL' },
                    { key: 'heritageBgUrl', label: 'Miras Bandı Arka Plan Görseli/GIF URL' },
                    { key: 'facebookUrl', label: 'Facebook Sayfa Linki' },
                    { key: 'youtubeUrl', label: 'YouTube Kanal Linki' },
                    { key: 'educationUrl', label: 'Eğitim Portalı Linki' },
                    { key: 'kidsUrl', label: 'Çocuklar İçin Portal Linki' },
                  ].map((item) => (
                    <div key={item.key}>
                      <div className="flex justify-between items-center mb-1">
                        <label className="text-xs font-bold text-gray-700">{item.label}</label>
                        {item.key.includes('Url') && item.key.match(/logo|Bg|Photo/i) && (
                          <label className="text-[11px] font-bold text-blue-700 hover:underline cursor-pointer">
                            {uploadingTarget === item.key ? 'Yükleniyor...' : "+ Drive'dan Yükle"}
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  handleDriveUpload(
                                    file,
                                    (url) => updateBrandField(item.key, url),
                                    item.key
                                  );
                                }
                              }}
                            />
                          </label>
                        )}
                      </div>
                      <input
                        type="url"
                        value={(currentBrand as any)[item.key] || ''}
                        onChange={(e) => updateBrandField(item.key, e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-gray-200 text-xs"
                      />
                    </div>
                  ))}
                </fieldset>

                <fieldset disabled={!isAdmin && !perms.fields.centralHeroTexts} className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 disabled:opacity-60">
                  {[
                    { key: 'statsBreeders', label: 'Yetiştirici Sayısı' },
                    { key: 'statsBuffalo', label: 'Manda Varlığı' },
                    { key: 'statsProvinces', label: 'İl Birliği Sayısı' },
                    { key: 'statsEfficiency', label: 'Verim Artışı' },
                  ].map((s) => (
                    <div key={s.key}>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        {s.label}
                      </label>
                      <input
                        type="text"
                        value={(currentBrand as any)[s.key] || ''}
                        onChange={(e) => updateBrandField(s.key, e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm font-bold"
                      />
                    </div>
                  ))}
                </fieldset>
              </div>

              {/* 2. Hero, President Message & Heritage Quote */}
              <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between gap-2 border-b border-gray-100 pb-2">
                  <h3 className="font-bold text-lg text-gray-900">
                    2. Üst Manşet, Genel Başkanın Mesajı ve Miras Sözü ({editLang.toUpperCase()})
                  </h3>
                  {!isAdmin && !perms.fields.centralHeroTexts && !perms.fields.centralCorporateTexts && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                      <Lock size={10} /> Yetki Kısıtlı
                    </span>
                  )}
                </div>
                <fieldset disabled={!isAdmin && !perms.fields.centralHeroTexts} className="grid md:grid-cols-2 gap-4 disabled:opacity-60">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Ana Başlık (Üst Satır)
                    </label>
                    <input
                      type="text"
                      value={currentLangObj.hero?.title_top || ''}
                      onChange={(e) => updateLangField('hero', 'title_top', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Ana Başlık (Vurgulu Yeşil Satır)
                    </label>
                    <input
                      type="text"
                      value={currentLangObj.hero?.title_accent || ''}
                      onChange={(e) => updateLangField('hero', 'title_accent', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                    />
                  </div>
                </fieldset>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Üst Açıklama Metni (Hero Alt Başlık)
                  </label>
                  <textarea
                    rows={2}
                    disabled={!isAdmin && !perms.fields.centralHeroTexts}
                    value={currentLangObj.hero?.subtitle || ''}
                    onChange={(e) => updateLangField('hero', 'subtitle', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm disabled:opacity-60"
                  />
                </div>

                <fieldset disabled={!isAdmin && !perms.fields.centralCorporateTexts} className="space-y-4 disabled:opacity-60">
                <div className="grid md:grid-cols-3 gap-4 pt-2 border-t border-gray-100">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Başkan Adı Soyadı
                    </label>
                    <input
                      type="text"
                      value={currentLangObj.president_msg?.name || ''}
                      onChange={(e) => updateLangField('president_msg', 'name', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Başkan Unvanı
                    </label>
                    <input
                      type="text"
                      value={currentLangObj.president_msg?.role || ''}
                      onChange={(e) => updateLangField('president_msg', 'role', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Miras Bandı Sözü
                    </label>
                    <input
                      type="text"
                      value={currentLangObj.heritage_quote || ''}
                      onChange={(e) => updateLangField('', 'heritage_quote', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Genel Başkanın Mesajı Metni
                  </label>
                  <textarea
                    rows={3}
                    value={currentLangObj.president_msg?.text || ''}
                    onChange={(e) => updateLangField('president_msg', 'text', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                  />
                </div>
                </fieldset>
              </div>

              {/* 3. Corporate, Activities & Collaborations */}
              <fieldset disabled={!isAdmin && !perms.fields.centralCorporateTexts} className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4 disabled:opacity-60">
                <h3 className="font-bold text-lg text-gray-900 border-b border-gray-100 pb-2">
                  3. Kurumsal Yapı, Faaliyetler ve Bakanlık İşbirlikleri ({editLang.toUpperCase()})
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Amacımız (Misyon)
                    </label>
                    <textarea
                      rows={2}
                      value={currentLangObj.corporate?.mission_text || ''}
                      onChange={(e) => updateLangField('corporate', 'mission_text', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Vizyonumuz
                    </label>
                    <textarea
                      rows={2}
                      value={currentLangObj.corporate?.vision_text || ''}
                      onChange={(e) => updateLangField('corporate', 'vision_text', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold text-gray-700">Faaliyet Konuları</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateLangField('activities', 'items', [
                          ...(currentLangObj.activities?.items || []),
                          { title: 'Yeni Faaliyet', desc: 'Açıklama' },
                        ])
                      }
                      className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus size={13} /> Faaliyet Ekle
                    </button>
                  </div>
                  <div className="grid md:grid-cols-2 gap-3">
                    {(currentLangObj.activities?.items || []).map((act: any, idx: number) => (
                      <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={act.title}
                            onChange={(e) => {
                              const next = [...currentLangObj.activities.items];
                              next[idx] = { ...next[idx], title: e.target.value };
                              updateLangField('activities', 'items', next);
                            }}
                            className="flex-1 px-2.5 py-1.5 rounded border border-gray-200 text-xs font-bold bg-white"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const next = currentLangObj.activities.items.filter(
                                (_: any, i: number) => i !== idx
                              );
                              updateLangField('activities', 'items', next);
                            }}
                            className="text-red-500 hover:text-red-700 px-1 cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={act.desc}
                          onChange={(e) => {
                            const next = [...currentLangObj.activities.items];
                            next[idx] = { ...next[idx], desc: e.target.value };
                            updateLangField('activities', 'items', next);
                          }}
                          className="w-full px-2.5 py-1.5 rounded border border-gray-200 text-xs bg-white"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </fieldset>

              {/* 4. Board & Supervisory Members */}
              <fieldset disabled={!isAdmin && !perms.fields.boardMembers} className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4 disabled:opacity-60">
                <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                  <h3 className="font-bold text-lg text-gray-900">
                    4. Yönetim Kurulu ve Denetleme Kurulu Üyeleri
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraftOverrides((prev) => ({
                        ...prev,
                        boardMembers: [
                          ...(prev.boardMembers || []),
                          { name: 'Yeni Üye', roleKey: 'member', img: 'YÜ', province: '' },
                        ],
                      }))
                    }
                    className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus size={14} /> Yönetim Üyesi Ekle
                  </button>
                </div>

                <div className="grid md:grid-cols-2 gap-3">
                  {(draftOverrides.boardMembers || []).map((m, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={m.name}
                        onChange={(e) => {
                          const next = [...(draftOverrides.boardMembers || [])];
                          next[idx] = { ...next[idx], name: e.target.value };
                          setDraftOverrides((p) => ({ ...p, boardMembers: next }));
                        }}
                        placeholder="Ad Soyad"
                        className="col-span-5 px-2.5 py-1.5 rounded border border-gray-200 text-xs font-bold bg-white"
                      />
                      <select
                        value={m.roleKey}
                        onChange={(e) => {
                          const next = [...(draftOverrides.boardMembers || [])];
                          next[idx] = { ...next[idx], roleKey: e.target.value };
                          setDraftOverrides((p) => ({ ...p, boardMembers: next }));
                        }}
                        className="col-span-4 px-2 py-1.5 rounded border border-gray-200 text-xs bg-white"
                      >
                        <option value="president">Genel Başkan</option>
                        <option value="vp">Bşk. Yrd.</option>
                        <option value="accountant">Muhasip</option>
                        <option value="member">Üye</option>
                      </select>
                      <input
                        type="text"
                        value={m.province || ''}
                        onChange={(e) => {
                          const next = [...(draftOverrides.boardMembers || [])];
                          next[idx] = { ...next[idx], province: e.target.value };
                          setDraftOverrides((p) => ({ ...p, boardMembers: next }));
                        }}
                        placeholder="İl"
                        className="col-span-2 px-2 py-1.5 rounded border border-gray-200 text-xs bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = (draftOverrides.boardMembers || []).filter(
                            (_, i) => i !== idx
                          );
                          setDraftOverrides((p) => ({ ...p, boardMembers: next }));
                        }}
                        className="col-span-1 text-red-500 hover:text-red-700 flex justify-center cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </fieldset>

              {/* 5. Legislation Docs & FAQ */}
              <fieldset disabled={!isAdmin && !perms.fields.centralCorporateTexts} className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4 disabled:opacity-60">
                <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                  <h3 className="font-bold text-lg text-gray-900">
                    5. Sık Sorulan Sorular ({editLang.toUpperCase()})
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateLangField('faq', 'items', [
                        ...(currentLangObj.faq?.items || []),
                        { q: 'Yeni Soru?', a: 'Cevap metni...' },
                      ])
                    }
                    className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus size={14} /> Soru Ekle
                  </button>
                </div>

                <div className="space-y-3">
                  {(currentLangObj.faq?.items || []).map((faq: any, idx: number) => (
                    <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={faq.q}
                          onChange={(e) => {
                            const next = [...currentLangObj.faq.items];
                            next[idx] = { ...next[idx], q: e.target.value };
                            updateLangField('faq', 'items', next);
                          }}
                          className="flex-1 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-bold bg-white"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = currentLangObj.faq.items.filter(
                              (_: any, i: number) => i !== idx
                            );
                            updateLangField('faq', 'items', next);
                          }}
                          className="text-red-500 hover:text-red-700 px-2 cursor-pointer"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={faq.a}
                        onChange={(e) => {
                          const next = [...currentLangObj.faq.items];
                          next[idx] = { ...next[idx], a: e.target.value };
                          updateLangField('faq', 'items', next);
                        }}
                        className="w-full px-3 py-1.5 rounded-lg border border-gray-200 text-xs bg-white"
                      />
                    </div>
                  ))}
                </div>
              </fieldset>

              {/* 6. Contact & Footer */}
              <fieldset disabled={!isAdmin && !perms.fields.centralCorporateTexts} className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4 disabled:opacity-60">
                <h3 className="font-bold text-lg text-gray-900 border-b border-gray-100 pb-2">
                  6. İletişim Bilgileri ve Alt Bilgi ({editLang.toUpperCase()})
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Adres</label>
                    <input
                      type="text"
                      value={currentLangObj.contact?.address || ''}
                      onChange={(e) => updateLangField('contact', 'address', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Telefon</label>
                    <input
                      type="text"
                      value={currentLangObj.contact?.phone || ''}
                      onChange={(e) => updateLangField('contact', 'phone', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      KEP / E-posta Adresi
                    </label>
                    <input
                      type="text"
                      value={currentLangObj.contact?.email || ''}
                      onChange={(e) => updateLangField('contact', 'email', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Alt Bilgi Sloganı
                    </label>
                    <input
                      type="text"
                      value={currentLangObj.footer?.slogan || ''}
                      onChange={(e) => updateLangField('footer', 'slogan', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                    />
                  </div>
                </div>
              </fieldset>
            </div>
          )}

          {/* TAB 3: MEMBER UNIONS */}
          {activeTab === 'members' && (
            <div role="tabpanel" className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-3 border-b border-gray-100 pb-4">
                <div>
                  <h2 className="font-bold text-lg text-gray-900">
                    Üye İl Birlikleri ({membersDraft.length})
                  </h2>
                  <p className="text-xs text-gray-500">
                    Değişiklikler Google E-Tablo içindeki Uye_Birlikler sekmesine kaydedilir.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setMembersDraft((p) => [
                        {
                          city: 'Yeni İl',
                          foundedDate: '',
                          registeredDate: '',
                          membersCount: '0',
                          lastGeneralAssembly: '',
                          president: '',
                          address: '',
                          contact: '',
                          email: '',
                          website: '',
                        },
                        ...p,
                      ])
                    }
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus size={14} /> İl Birliği Ekle
                  </button>
                  <button
                    type="button"
                    disabled={busyAction}
                    onClick={handleSaveMembersList}
                    className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save size={14} />
                    {busyAction ? 'Kaydediliyor...' : "Google Sheets'e Kaydet"}
                  </button>
                </div>
              </div>

              <div className="space-y-3 max-h-[650px] overflow-y-auto pr-1">
                {membersDraft.map((m, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid md:grid-cols-12 gap-2.5 items-center"
                  >
                    <input
                      type="text"
                      value={m.city}
                      onChange={(e) => {
                        const next = [...membersDraft];
                        next[idx] = { ...next[idx], city: e.target.value };
                        setMembersDraft(next);
                      }}
                      placeholder="İl"
                      className="md:col-span-2 px-2.5 py-1.5 rounded border border-gray-200 text-xs font-bold bg-white"
                    />
                    <input
                      type="text"
                      value={m.president}
                      onChange={(e) => {
                        const next = [...membersDraft];
                        next[idx] = { ...next[idx], president: e.target.value };
                        setMembersDraft(next);
                      }}
                      placeholder="Başkan"
                      className="md:col-span-2 px-2.5 py-1.5 rounded border border-gray-200 text-xs bg-white"
                    />
                    <input
                      type="text"
                      value={m.membersCount}
                      onChange={(e) => {
                        const next = [...membersDraft];
                        next[idx] = { ...next[idx], membersCount: e.target.value };
                        setMembersDraft(next);
                      }}
                      placeholder="Üye"
                      className="md:col-span-1 px-2.5 py-1.5 rounded border border-gray-200 text-xs bg-white"
                    />
                    <input
                      type="text"
                      value={m.contact}
                      onChange={(e) => {
                        const next = [...membersDraft];
                        next[idx] = { ...next[idx], contact: e.target.value };
                        setMembersDraft(next);
                      }}
                      placeholder="Telefon"
                      className="md:col-span-2 px-2.5 py-1.5 rounded border border-gray-200 text-xs bg-white"
                    />
                    <input
                      type="text"
                      value={m.email}
                      onChange={(e) => {
                        const next = [...membersDraft];
                        next[idx] = { ...next[idx], email: e.target.value };
                        setMembersDraft(next);
                      }}
                      placeholder="E-posta"
                      className="md:col-span-2 px-2.5 py-1.5 rounded border border-gray-200 text-xs bg-white"
                    />
                    <input
                      type="text"
                      value={m.address}
                      onChange={(e) => {
                        const next = [...membersDraft];
                        next[idx] = { ...next[idx], address: e.target.value };
                        setMembersDraft(next);
                      }}
                      placeholder="Adres"
                      className="md:col-span-2 px-2.5 py-1.5 rounded border border-gray-200 text-xs bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => setMembersDraft((p) => p.filter((_, i) => i !== idx))}
                      className="md:col-span-1 text-red-500 hover:text-red-700 flex justify-center cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: AUTHORIZED GOOGLE USERS & PERMISSIONS */}
          {activeTab === 'audit' && isAdmin && session && (
            <AdminAuditTab idToken={session.idToken} />
          )}

          {activeTab === 'admins' && isAdmin && (
            <AdminPermissionsTab
              isAdmin={Boolean(isAdmin)}
              busyAction={busyAction}
              adminsDraft={adminsDraft}
              setAdminsDraft={setAdminsDraft}
              allMembers={membersDraft}
              onSaveAdmins={handleSaveAdminsList}
            />
          )}

          {/* TAB 5: CONNECTION & PERMANENT CONFIG EXPORT */}
          {activeTab === 'setup' && (
            <div role="tabpanel" className="grid md:grid-cols-2 gap-6">
              <form
                onSubmit={handleSaveConnectionSettings}
                className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4"
              >
                <h2 className="font-bold text-lg text-gray-900">Bağlantı Ayarlarını Güncelle</h2>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Apps Script Web App URL
                  </label>
                  <input
                    type="url"
                    required
                    value={connConfig.appsScriptUrl}
                    onChange={(e) =>
                      setConnConfig((p) => ({ ...p, appsScriptUrl: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Google OAuth Client ID
                  </label>
                  <input
                    type="text"
                    required
                    value={connConfig.googleClientId}
                    onChange={(e) =>
                      setConnConfig((p) => ({ ...p, googleClientId: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-700 text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  Ayarları Kaydet
                </button>
              </form>

              <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-3">
                <h2 className="font-bold text-lg text-gray-900">
                  Tüm Ziyaretçiler İçin Kalıcı Yayın Kodu
                </h2>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Tüm ziyaretçilerin sitenizi açtığında otomatik olarak Google Sheets’teki canlı
                  içerikleri görmesi için aşağıdaki bloğu <code>src/config/cmsConfig.ts</code>{' '}
                  dosyasındaki <code>DEFAULT_CMS_CONFIG</code> kısmına yapıştırıp yayınlayın:
                </p>
                <pre className="bg-slate-900 text-emerald-300 p-4 rounded-xl text-[11px] overflow-x-auto">
                  {permanentConfigSnippet}
                </pre>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(permanentConfigSnippet);
                    setCopiedSnippet(true);
                    setTimeout(() => setCopiedSnippet(false), 2500);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800 text-white text-xs font-bold rounded-lg cursor-pointer"
                >
                  {copiedSnippet ? <Check size={14} /> : <Copy size={14} />}
                  {copiedSnippet ? 'Kopyalandı!' : 'Yapılandırma Kodunu Kopyala'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
