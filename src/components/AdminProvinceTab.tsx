import React, { useState, useEffect, useMemo } from 'react';
import {
  Building2,
  ExternalLink,
  Image as ImageIcon,
  Lock,
  Save,
  Share2,
  Upload,
  User,
} from 'lucide-react';
import { MemberUnion } from '../data';
import {
  CmsOverrides,
  ProvincePageOverride,
  UserPermissions,
  normalizeDriveImageUrl,
  saveCmsProvinceProfile,
} from '../services/cmsService';
import { cityToSlug } from '../utils/unionSlug';
import { canEditProvince } from '../utils/permissions';

interface AdminProvinceTabProps {
  idToken: string;
  perms: UserPermissions;
  isAdmin: boolean;
  membersDraft: MemberUnion[];
  draftOverrides: CmsOverrides;
  uploadingTarget: string | null;
  onDriveUpload: (
    file: File,
    onUrlReady: (url: string, isVideo: boolean) => void,
    targetKey: string
  ) => Promise<void>;
  onSaved: (
    slug: string,
    nextOverride: ProvincePageOverride | undefined,
    updatedMember: MemberUnion | undefined
  ) => void;
  onToast: (type: 'ok' | 'err', text: string) => void;
}

export function AdminProvinceTab({
  idToken,
  perms,
  isAdmin,
  membersDraft,
  draftOverrides,
  uploadingTarget,
  onDriveUpload,
  onSaved,
  onToast,
}: AdminProvinceTabProps) {
  const allowedMembers = useMemo(() => {
    if (isAdmin || perms.provinces.includes('*')) return membersDraft;
    return membersDraft.filter((m) => canEditProvince(perms, m.city));
  }, [isAdmin, perms, membersDraft]);

  const [selectedCity, setSelectedCity] = useState<string>(() => allowedMembers[0]?.city || '');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (
      allowedMembers.length > 0 &&
      !allowedMembers.some((m) => cityToSlug(m.city) === cityToSlug(selectedCity))
    ) {
      setSelectedCity(allowedMembers[0].city);
    }
  }, [allowedMembers, selectedCity]);

  const activeMember = useMemo(
    () =>
      allowedMembers.find((m) => cityToSlug(m.city) === cityToSlug(selectedCity)) ||
      allowedMembers[0],
    [allowedMembers, selectedCity]
  );

  const activeSlug = activeMember ? cityToSlug(activeMember.city) : '';

  const [provForm, setProvForm] = useState<ProvincePageOverride>({});
  const [memberForm, setMemberForm] = useState<Partial<MemberUnion>>({});

  useEffect(() => {
    if (!activeMember) return;
    const savedOverride = (draftOverrides.provinces || {})[activeSlug] || {};
    setProvForm({
      heroTitle: savedOverride.heroTitle || '',
      heroSubtitle: savedOverride.heroSubtitle || '',
      heroImageUrl: savedOverride.heroImageUrl || '',
      logoUrl: savedOverride.logoUrl || '',
      presidentName: savedOverride.presidentName || activeMember.president || '',
      presidentTitle: savedOverride.presidentTitle || '',
      presidentPhotoUrl: savedOverride.presidentPhotoUrl || '',
      presidentMessage: savedOverride.presidentMessage || '',
      missionText: savedOverride.missionText || '',
      visionText: savedOverride.visionText || '',
      facebookUrl: savedOverride.facebookUrl || '',
      youtubeUrl: savedOverride.youtubeUrl || '',
      instagramUrl: savedOverride.instagramUrl || '',
    });
    setMemberForm({
      foundedDate: activeMember.foundedDate || '',
      registeredDate: activeMember.registeredDate || '',
      membersCount: activeMember.membersCount || '0',
      lastGeneralAssembly: activeMember.lastGeneralAssembly || '',
      president: activeMember.president || '',
      address: activeMember.address || '',
      contact: activeMember.contact || '',
      email: activeMember.email || '',
      website: activeMember.website || '',
    });
  }, [activeMember, activeSlug, draftOverrides.provinces]);

  if (allowedMembers.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-amber-200 p-8 text-center">
        <Lock size={28} className="text-amber-600 mx-auto mb-3" />
        <h3 className="font-bold text-gray-900 mb-1">Yetkili İl Ataması Bulunmuyor</h3>
        <p className="text-xs text-gray-600">
          Hesabınıza atanmış düzenlenebilir bir il birliği bulunmuyor. Sistem yöneticisinden il ataması isteyiniz.
        </p>
      </div>
    );
  }

  const canHero = isAdmin || perms.fields.provinceHeroTexts;
  const canPres = isAdmin || perms.fields.provincePresidentMsg;
  const canReg = isAdmin || perms.fields.provinceRegistryInfo;
  const canSocial = isAdmin || perms.fields.provinceMediaLinks;
  const canSaveAnything = canHero || canPres || canReg || canSocial;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMember || !canSaveAnything) return;
    setBusy(true);
    try {
      const payload: {
        provinceSlug: string;
        city: string;
        provinceOverride?: ProvincePageOverride;
        memberUpdates?: Partial<MemberUnion>;
      } = {
        provinceSlug: activeSlug,
        city: activeMember.city,
      };

      if (canHero || canPres || canSocial) {
        const cleanedOverride: ProvincePageOverride = {};
        if (canHero) {
          cleanedOverride.heroTitle = provForm.heroTitle || '';
          cleanedOverride.heroSubtitle = provForm.heroSubtitle || '';
          cleanedOverride.heroImageUrl = normalizeDriveImageUrl(provForm.heroImageUrl || '');
          cleanedOverride.logoUrl = normalizeDriveImageUrl(provForm.logoUrl || '');
        }
        if (canPres) {
          cleanedOverride.presidentName = provForm.presidentName || '';
          cleanedOverride.presidentTitle = provForm.presidentTitle || '';
          cleanedOverride.presidentPhotoUrl = normalizeDriveImageUrl(
            provForm.presidentPhotoUrl || ''
          );
          cleanedOverride.presidentMessage = provForm.presidentMessage || '';
          cleanedOverride.missionText = provForm.missionText || '';
          cleanedOverride.visionText = provForm.visionText || '';
        }
        if (canSocial) {
          cleanedOverride.facebookUrl = provForm.facebookUrl || '';
          cleanedOverride.youtubeUrl = provForm.youtubeUrl || '';
          cleanedOverride.instagramUrl = provForm.instagramUrl || '';
        }
        payload.provinceOverride = cleanedOverride;
      }

      if (canReg) {
        payload.memberUpdates = {
          ...memberForm,
          president: (memberForm.president || provForm.presidentName || activeMember.president).trim(),
        };
      }

      const res = await saveCmsProvinceProfile(idToken, payload);
      onSaved(activeSlug, res.provinceOverride, res.member);
      onToast('ok', `${activeMember.city} İl Birliği sayfası kaydedildi ve canlıya alındı.`);
    } catch (err: any) {
      onToast('err', err?.message || 'İl birliği bilgileri kaydedilemedi.');
    } finally {
      setBusy(false);
    }
  };

  const LockedBadge = ({ allowed }: { allowed: boolean }) =>
    allowed ? null : (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
        <Lock size={10} /> Yetki Kısıtlı
      </span>
    );

  return (
    <form onSubmit={handleSave} role="tabpanel" className="space-y-6">
      {/* Top Province Selector & Save Bar */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 shadow-sm flex flex-wrap items-center justify-between gap-4 sticky top-16 z-30">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <div className="min-w-[210px]">
            <label className="block text-[11px] font-bold uppercase text-emerald-700 mb-1">
              Düzenlenen İl Birliği ({allowedMembers.length})
            </label>
            <select
              value={activeMember?.city || ''}
              disabled={allowedMembers.length === 1}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-sm font-bold text-gray-900 focus:ring-2 focus:ring-emerald-500 outline-none"
            >
              {allowedMembers.map((m) => (
                <option key={m.city} value={m.city}>
                  {m.city} ({m.membersCount} Üye)
                </option>
              ))}
            </select>
          </div>
          {activeSlug && (
            <a
              href={`#birlik/${activeSlug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition-colors"
            >
              Canlı İl Sayfasını Aç
              <ExternalLink size={13} />
            </a>
          )}
        </div>

        <button
          type="submit"
          disabled={busy || !canSaveAnything}
          className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md inline-flex items-center gap-2 cursor-pointer"
        >
          <Save size={16} />
          {busy ? 'Kaydediliyor...' : `${activeMember?.city} Sayfasını Kaydet`}
        </button>
      </div>

      {/* Section 1: Hero & Banner */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-gray-100 pb-2.5">
          <h3 className="font-bold text-base sm:text-lg text-gray-900 flex items-center gap-2">
            <ImageIcon size={18} className="text-emerald-600" />
            1. İl Sayfası Başlık, Tanıtım Metni & Afiş Görseli
          </h3>
          <LockedBadge allowed={canHero} />
        </div>

        <fieldset disabled={!canHero} className="space-y-4 disabled:opacity-60">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Özel İl Başlığı (Boş bırakılırsa standart başlık kullanılır)
              </label>
              <input
                type="text"
                value={provForm.heroTitle || ''}
                onChange={(e) => setProvForm((p) => ({ ...p, heroTitle: e.target.value }))}
                placeholder={`${activeMember?.city} İli Damızlık Manda Yetiştiricileri Birliği`}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-gray-700">İl Arka Plan / Banner Görseli URL</label>
                {canHero && (
                  <label className="text-[11px] font-bold text-blue-700 hover:underline cursor-pointer inline-flex items-center gap-1">
                    <Upload size={12} />
                    {uploadingTarget === 'prov-hero' ? 'Yükleniyor...' : "Drive'a Yükle"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          onDriveUpload(
                            file,
                            (url) => setProvForm((p) => ({ ...p, heroImageUrl: url })),
                            'prov-hero'
                          );
                        }
                      }}
                    />
                  </label>
                )}
              </div>
              <input
                type="url"
                value={provForm.heroImageUrl || ''}
                onChange={(e) => setProvForm((p) => ({ ...p, heroImageUrl: e.target.value }))}
                placeholder="https://lh3.googleusercontent.com/d/..."
                className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                İl Tanıtım Açıklaması (Üst Bölüm Alt Metni)
              </label>
              <textarea
                rows={2}
                value={provForm.heroSubtitle || ''}
                onChange={(e) => setProvForm((p) => ({ ...p, heroSubtitle: e.target.value }))}
                placeholder={`${activeMember?.city} il genelindeki damızlık manda işletmelerine yönelik ıslah ve destek portalı...`}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-gray-700">İl Birliği Özel Logosu URL</label>
                {canHero && (
                  <label className="text-[11px] font-bold text-blue-700 hover:underline cursor-pointer inline-flex items-center gap-1">
                    <Upload size={12} />
                    {uploadingTarget === 'prov-logo' ? 'Yükleniyor...' : "Drive'a Yükle"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          onDriveUpload(
                            file,
                            (url) => setProvForm((p) => ({ ...p, logoUrl: url })),
                            'prov-logo'
                          );
                        }
                      }}
                    />
                  </label>
                )}
              </div>
              <input
                type="url"
                value={provForm.logoUrl || ''}
                onChange={(e) => setProvForm((p) => ({ ...p, logoUrl: e.target.value }))}
                placeholder="https://lh3.googleusercontent.com/d/..."
                className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs"
              />
            </div>
          </div>
        </fieldset>
      </div>

      {/* Section 2: President Message & Mission */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-gray-100 pb-2.5">
          <h3 className="font-bold text-base sm:text-lg text-gray-900 flex items-center gap-2">
            <User size={18} className="text-emerald-600" />
            2. İl Başkanı Mesajı, Fotoğrafı & Birlik Misyonu
          </h3>
          <LockedBadge allowed={canPres} />
        </div>

        <fieldset disabled={!canPres} className="space-y-4 disabled:opacity-60">
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Başkan Adı Soyadı (Görünüm)
              </label>
              <input
                type="text"
                value={provForm.presidentName || ''}
                onChange={(e) => setProvForm((p) => ({ ...p, presidentName: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Unvan (Opsiyonel)
              </label>
              <input
                type="text"
                value={provForm.presidentTitle || ''}
                onChange={(e) => setProvForm((p) => ({ ...p, presidentTitle: e.target.value }))}
                placeholder={`${activeMember?.city} Birlik Başkanı`}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
              />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-gray-700">Başkan Fotoğrafı URL</label>
                {canPres && (
                  <label className="text-[11px] font-bold text-blue-700 hover:underline cursor-pointer inline-flex items-center gap-1">
                    <Upload size={12} />
                    {uploadingTarget === 'prov-pres' ? 'Yükleniyor...' : "+ Drive'a Yükle"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          onDriveUpload(
                            file,
                            (url) => setProvForm((p) => ({ ...p, presidentPhotoUrl: url })),
                            'prov-pres'
                          );
                        }
                      }}
                    />
                  </label>
                )}
              </div>
              <input
                type="url"
                value={provForm.presidentPhotoUrl || ''}
                onChange={(e) =>
                  setProvForm((p) => ({ ...p, presidentPhotoUrl: e.target.value }))
                }
                placeholder="https://lh3.googleusercontent.com/d/..."
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                İl Başkanının Yetiştiricilere Mesajı
              </label>
              <textarea
                rows={4}
                value={provForm.presidentMessage || ''}
                onChange={(e) => setProvForm((p) => ({ ...p, presidentMessage: e.target.value }))}
                placeholder="İl birliğimizin yetiştiricilere mesajını buraya yazabilirsiniz..."
                className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                İl Birliği Görev ve Faaliyet Metni (Misyon)
              </label>
              <textarea
                rows={4}
                value={provForm.missionText || ''}
                onChange={(e) => setProvForm((p) => ({ ...p, missionText: e.target.value }))}
                placeholder="İl genelindeki soy kütüğü, küpeleme ve saha çalışmaları hakkında özel açıklama..."
                className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                İl Birliği Vizyonu
              </label>
              <textarea
                rows={4}
                value={provForm.visionText || ''}
                onChange={(e) => setProvForm((p) => ({ ...p, visionText: e.target.value }))}
                placeholder="Bölgemizde damızlık manda yetiştiriciliği vizyonumuz..."
                className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm"
              />
            </div>
          </div>
        </fieldset>
      </div>

      {/* Section 3: Registry & Contact Details */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-gray-100 pb-2.5">
          <h3 className="font-bold text-base sm:text-lg text-gray-900 flex items-center gap-2">
            <Building2 size={18} className="text-emerald-600" />
            3. Künye, Üye Sayısı & Resmi İletişim Bilgileri (Ana Rehberle Senkron)
          </h3>
          <LockedBadge allowed={canReg} />
        </div>

        <fieldset disabled={!canReg} className="space-y-4 disabled:opacity-60">
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Kayıtlı Üye Sayısı</label>
              <input
                type="text"
                value={memberForm.membersCount || ''}
                onChange={(e) => setMemberForm((p) => ({ ...p, membersCount: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Resmi Birlik Başkanı</label>
              <input
                type="text"
                value={memberForm.president || ''}
                onChange={(e) => setMemberForm((p) => ({ ...p, president: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Kuruluş Tarihi</label>
              <input
                type="text"
                value={memberForm.foundedDate || ''}
                onChange={(e) => setMemberForm((p) => ({ ...p, foundedDate: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Son Genel Kurul</label>
              <input
                type="text"
                value={memberForm.lastGeneralAssembly || ''}
                onChange={(e) =>
                  setMemberForm((p) => ({ ...p, lastGeneralAssembly: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Telefon</label>
              <input
                type="text"
                value={memberForm.contact || ''}
                onChange={(e) => setMemberForm((p) => ({ ...p, contact: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">E-posta</label>
              <input
                type="email"
                value={memberForm.email || ''}
                onChange={(e) => setMemberForm((p) => ({ ...p, email: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Derneğin Özel Web Sitesi</label>
              <input
                type="text"
                value={memberForm.website || ''}
                onChange={(e) => setMemberForm((p) => ({ ...p, website: e.target.value }))}
                placeholder="ornekbirlik.org.tr"
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Açık Adres</label>
            <input
              type="text"
              value={memberForm.address || ''}
              onChange={(e) => setMemberForm((p) => ({ ...p, address: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs"
            />
          </div>
        </fieldset>
      </div>

      {/* Section 4: Social Media Links */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-gray-100 pb-2.5">
          <h3 className="font-bold text-base sm:text-lg text-gray-900 flex items-center gap-2">
            <Share2 size={18} className="text-emerald-600" />
            4. İl Birliği Sosyal Medya Bağlantıları
          </h3>
          <LockedBadge allowed={canSocial} />
        </div>

        <fieldset disabled={!canSocial} className="grid md:grid-cols-3 gap-4 disabled:opacity-60">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">İl Facebook Sayfası URL</label>
            <input
              type="url"
              value={provForm.facebookUrl || ''}
              onChange={(e) => setProvForm((p) => ({ ...p, facebookUrl: e.target.value }))}
              placeholder="https://www.facebook.com/..."
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">İl YouTube Kanalı URL</label>
            <input
              type="url"
              value={provForm.youtubeUrl || ''}
              onChange={(e) => setProvForm((p) => ({ ...p, youtubeUrl: e.target.value }))}
              placeholder="https://www.youtube.com/..."
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">İl Instagram Profili URL</label>
            <input
              type="url"
              value={provForm.instagramUrl || ''}
              onChange={(e) => setProvForm((p) => ({ ...p, instagramUrl: e.target.value }))}
              placeholder="https://www.instagram.com/..."
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs"
            />
          </div>
        </fieldset>
      </div>
    </form>
  );
}
