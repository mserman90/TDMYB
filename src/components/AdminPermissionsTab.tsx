import React, { useState } from 'react';
import { ChevronDown, Plus, Save, Shield, Trash2 } from 'lucide-react';
import { MemberUnion } from '../data';
import { CmsAdminUser, UserPermissions } from '../services/cmsService';
import {
  PermissionPresetKey,
  applyPermissionPreset,
  buildDefaultPermissions,
  normalizePermissions,
} from '../utils/permissions';

interface AdminPermissionsTabProps {
  isAdmin: boolean;
  busyAction: boolean;
  adminsDraft: CmsAdminUser[];
  setAdminsDraft: React.Dispatch<React.SetStateAction<CmsAdminUser[]>>;
  allMembers: MemberUnion[];
  onSaveAdmins: () => Promise<void>;
}

const PAGE_LABELS: { key: keyof UserPermissions['pages']; label: string }[] = [
  { key: 'centralHome', label: 'Merkez Ana Sayfası' },
  { key: 'news', label: 'Haber, Duyuru & Medya' },
  { key: 'membersDirectory', label: 'Genel Üye Birlikler Rehberi' },
  { key: 'provincePages', label: 'İl Birliği Alt Sayfaları' },
];

const CENTRAL_FIELD_LABELS: { key: keyof UserPermissions['fields']; label: string }[] = [
  { key: 'brandMedia', label: 'Marka Görselleri & Sosyal Linkler' },
  { key: 'centralHeroTexts', label: 'Ana Sayfa Başlık & İstatistik Sayaçları' },
  { key: 'centralCorporateTexts', label: 'Başkan Mesajı, Kurumsal, Faaliyet, SSS' },
  { key: 'boardMembers', label: 'Merkez Yönetim & Denetim Kurulu' },
];

const NEWS_FIELD_LABELS: { key: keyof UserPermissions['fields']; label: string }[] = [
  { key: 'newsPublish', label: 'Haber / Duyuru Ekle ve Düzenle' },
  { key: 'newsDelete', label: 'Haber / Duyuru Sil' },
];

const PROVINCE_FIELD_LABELS: { key: keyof UserPermissions['fields']; label: string }[] = [
  { key: 'provinceHeroTexts', label: 'İl Başlığı, Tanıtım & Afiş Görseli' },
  { key: 'provincePresidentMsg', label: 'İl Başkanı Mesajı, Fotoğraf & Misyon' },
  { key: 'provinceRegistryInfo', label: 'Üye Sayısı, Künye, Telefon, Adres, Web' },
  { key: 'provinceMediaLinks', label: 'İl Sosyal Medya Linkleri' },
];

export function AdminPermissionsTab({
  isAdmin,
  busyAction,
  adminsDraft,
  setAdminsDraft,
  allMembers,
  onSaveAdmins,
}: AdminPermissionsTabProps) {
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);
  const allCities = allMembers.map((m) => m.city).filter(Boolean);

  const updateUserPerms = (idx: number, updater: (cur: UserPermissions) => UserPermissions) => {
    setAdminsDraft((prev) => {
      const next = [...prev];
      const user = next[idx];
      const current = normalizePermissions(user.permissions, user.role);
      next[idx] = { ...user, permissions: updater(current) };
      return next;
    });
  };

  return (
    <div role="tabpanel" className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 shadow-sm space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-3 border-b border-gray-100 pb-4">
        <div>
          <h2 className="font-bold text-lg text-gray-900">
            Yetkili Kullanıcılar ve Sayfa/Alan İzinleri ({adminsDraft.length})
          </h2>
          <p className="text-xs text-gray-500">
            Merkez ve il birliği yetkililerinin hangi sayfalarda hangi alanları düzenleyebileceğini belirleyin.
          </p>
        </div>
        {isAdmin && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setAdminsDraft((p) => [
                  ...p,
                  {
                    email: '',
                    name: '',
                    role: 'editor',
                    active: true,
                    permissions: buildDefaultPermissions('editor', 'province', []),
                  },
                ]);
                setExpandedIdx(adminsDraft.length);
              }}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus size={14} /> Yetkili Ekle
            </button>
            <button
              type="button"
              disabled={busyAction}
              onClick={onSaveAdmins}
              className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Save size={14} />
              {busyAction ? 'Kaydediliyor...' : 'Yetkili & İzin Listesini Kaydet'}
            </button>
          </div>
        )}
      </div>

      <div className="space-y-3">
        {adminsDraft.map((adm, idx) => {
          const perms = normalizePermissions(adm.permissions, adm.role);
          const isExpanded = expandedIdx === idx;
          const provinceSummary = perms.provinces.includes('*')
            ? 'Tüm İller'
            : perms.provinces.length > 0
              ? perms.provinces.join(', ')
              : 'İl seçilmedi';

          return (
            <div key={idx} className="rounded-xl bg-slate-50 border border-slate-200 overflow-hidden">
              <div className="p-4 grid md:grid-cols-12 gap-3 items-center">
                <input
                  type="email"
                  value={adm.email}
                  disabled={!isAdmin}
                  onChange={(e) => {
                    const next = [...adminsDraft];
                    next[idx] = { ...next[idx], email: e.target.value };
                    setAdminsDraft(next);
                  }}
                  placeholder="ornek@gmail.com"
                  className="md:col-span-3 px-3 py-2 rounded-lg border border-gray-200 text-xs font-semibold bg-white"
                />
                <input
                  type="text"
                  value={adm.name}
                  disabled={!isAdmin}
                  onChange={(e) => {
                    const next = [...adminsDraft];
                    next[idx] = { ...next[idx], name: e.target.value };
                    setAdminsDraft(next);
                  }}
                  placeholder="Adı Soyadı"
                  className="md:col-span-3 px-3 py-2 rounded-lg border border-gray-200 text-xs bg-white"
                />
                <select
                  value={adm.role}
                  disabled={!isAdmin}
                  onChange={(e) => {
                    const role = e.target.value as 'admin' | 'editor';
                    const next = [...adminsDraft];
                    next[idx] = {
                      ...next[idx],
                      role,
                      permissions: buildDefaultPermissions(
                        role,
                        role === 'admin' ? 'central' : perms.scope,
                        perms.provinces
                      ),
                    };
                    setAdminsDraft(next);
                  }}
                  className="md:col-span-2 px-2.5 py-2 rounded-lg border border-gray-200 text-xs bg-white font-semibold"
                >
                  <option value="editor">Yetkili Editör</option>
                  <option value="admin">Tam Yönetici</option>
                </select>
                <label className="md:col-span-1 flex items-center gap-1.5 text-xs font-semibold text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={adm.active}
                    disabled={!isAdmin}
                    onChange={(e) => {
                      const next = [...adminsDraft];
                      next[idx] = { ...next[idx], active: e.target.checked };
                      setAdminsDraft(next);
                    }}
                    className="w-4 h-4 accent-emerald-600"
                  />
                  Aktif
                </label>

                <div className="md:col-span-3 flex items-center justify-between md:justify-end gap-2">
                  {adm.role === 'admin' ? (
                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold inline-flex items-center gap-1">
                      <Shield size={11} /> Tam Yetkili (Tüm Alanlar)
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setExpandedIdx(isExpanded ? null : idx)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-emerald-200 hover:bg-emerald-50 text-emerald-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      Yetki Ayarları
                      <ChevronDown
                        size={14}
                        className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                      />
                    </button>
                  )}

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => setAdminsDraft((p) => p.filter((_, i) => i !== idx))}
                      aria-label="Yetkiliyi sil"
                      className="p-1.5 text-red-500 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </div>

              {/* Compact Summary Line */}
              {adm.role === 'editor' && (
                <div className="px-4 pb-3 text-[11px] text-gray-600 flex flex-wrap gap-2">
                  <span className="font-bold text-slate-800">
                    Kapsam: {perms.scope === 'province' ? 'İl Birliği Yetkilisi' : 'Merkez Editörü'}
                  </span>
                  <span>&bull;</span>
                  <span>
                    <strong>İller:</strong> {provinceSummary}
                  </span>
                  <span>&bull;</span>
                  <span>
                    <strong>Sayfalar:</strong>{' '}
                    {PAGE_LABELS.filter((p) => perms.pages[p.key])
                      .map((p) => p.label)
                      .join(', ') || 'Yok'}
                  </span>
                </div>
              )}

              {/* Expanded Granular Permission Matrix */}
              {isExpanded && adm.role === 'editor' && isAdmin && (
                <div className="p-4 bg-white border-t border-slate-200 space-y-5">
                  {/* Presets & Scope */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-100">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold uppercase text-gray-500">
                        Hızlı Rol Şablonu:
                      </span>
                      {(
                        [
                          { id: 'province_full', label: 'İl Yetkilisi (Tam İl Yetkisi)' },
                          { id: 'province_news_contact', label: 'İl Sadece Haber & İletişim' },
                          { id: 'central_full', label: 'Merkez Editörü (Tam)' },
                          { id: 'central_news_only', label: 'Sadece Merkez Haber' },
                        ] as { id: PermissionPresetKey; label: string }[]
                      ).map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() =>
                            updateUserPerms(idx, (cur) =>
                              applyPermissionPreset(preset.id, cur.provinces)
                            )
                          }
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-100 text-slate-700 hover:text-emerald-900 text-[11px] font-bold transition-colors cursor-pointer"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold text-gray-600">Yetki Kapsamı:</span>
                      <select
                        value={perms.scope}
                        onChange={(e) =>
                          updateUserPerms(idx, (cur) => ({
                            ...cur,
                            scope: e.target.value as 'central' | 'province',
                          }))
                        }
                        className="px-2.5 py-1 rounded-lg border border-gray-200 text-xs font-bold bg-gray-50"
                      >
                        <option value="province">İl Birliği Yetkilisi</option>
                        <option value="central">Merkez Birliği Editörü</option>
                      </select>
                    </div>
                  </div>

                  {/* Province Selection */}
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-bold text-gray-800">
                        Yetkili Olduğu İl Sayfaları ve İl Haberleri
                      </span>
                      <label className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={perms.provinces.includes('*')}
                          onChange={(e) =>
                            updateUserPerms(idx, (cur) => ({
                              ...cur,
                              provinces: e.target.checked ? ['*'] : [],
                            }))
                          }
                          className="w-4 h-4 accent-emerald-600"
                        />
                        Tüm İller (* — Sınırsız)
                      </label>
                    </div>

                    {!perms.provinces.includes('*') && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-1.5 p-3 rounded-xl bg-slate-50 border border-slate-200 max-h-48 overflow-y-auto">
                        {allCities.map((city) => {
                          const checked = perms.provinces.includes(city);
                          return (
                            <label
                              key={city}
                              className={`flex items-center gap-1.5 px-2 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                                checked ? 'bg-emerald-100 text-emerald-900' : 'text-gray-700 hover:bg-white'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(e) =>
                                  updateUserPerms(idx, (cur) => {
                                    const filtered = cur.provinces.filter((p) => p !== '*');
                                    return {
                                      ...cur,
                                      provinces: e.target.checked
                                        ? [...filtered, city]
                                        : filtered.filter((p) => p !== city),
                                    };
                                  })
                                }
                                className="w-3.5 h-3.5 accent-emerald-600 shrink-0"
                              />
                              <span className="truncate">{city}</span>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Page & Field Checkboxes */}
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="text-xs font-extrabold text-gray-900 border-b border-slate-200 pb-1.5">
                        Erişilebilir Sayfalar / Sekmeler
                      </div>
                      {PAGE_LABELS.map((item) => (
                        <label
                          key={item.key}
                          className="flex items-start gap-2 text-xs text-gray-700 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={perms.pages[item.key]}
                            onChange={(e) =>
                              updateUserPerms(idx, (cur) => ({
                                ...cur,
                                pages: { ...cur.pages, [item.key]: e.target.checked },
                              }))
                            }
                            className="mt-0.5 w-3.5 h-3.5 accent-emerald-600 shrink-0"
                          />
                          <span>{item.label}</span>
                        </label>
                      ))}
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="text-xs font-extrabold text-gray-900 border-b border-slate-200 pb-1.5">
                        Merkez Ana Sayfa Alanları
                      </div>
                      {CENTRAL_FIELD_LABELS.map((item) => (
                        <label
                          key={item.key}
                          className="flex items-start gap-2 text-xs text-gray-700 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={perms.fields[item.key]}
                            onChange={(e) =>
                              updateUserPerms(idx, (cur) => ({
                                ...cur,
                                fields: { ...cur.fields, [item.key]: e.target.checked },
                              }))
                            }
                            className="mt-0.5 w-3.5 h-3.5 accent-emerald-600 shrink-0"
                          />
                          <span>{item.label}</span>
                        </label>
                      ))}
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="text-xs font-extrabold text-gray-900 border-b border-slate-200 pb-1.5">
                        İl Sayfası Alanları
                      </div>
                      {PROVINCE_FIELD_LABELS.map((item) => (
                        <label
                          key={item.key}
                          className="flex items-start gap-2 text-xs text-gray-700 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={perms.fields[item.key]}
                            onChange={(e) =>
                              updateUserPerms(idx, (cur) => ({
                                ...cur,
                                fields: { ...cur.fields, [item.key]: e.target.checked },
                              }))
                            }
                            className="mt-0.5 w-3.5 h-3.5 accent-emerald-600 shrink-0"
                          />
                          <span>{item.label}</span>
                        </label>
                      ))}
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="text-xs font-extrabold text-gray-900 border-b border-slate-200 pb-1.5">
                        Haber / Duyuru Yetkileri
                      </div>
                      {NEWS_FIELD_LABELS.map((item) => (
                        <label
                          key={item.key}
                          className="flex items-start gap-2 text-xs text-gray-700 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={perms.fields[item.key]}
                            onChange={(e) =>
                              updateUserPerms(idx, (cur) => ({
                                ...cur,
                                fields: { ...cur.fields, [item.key]: e.target.checked },
                              }))
                            }
                            className="mt-0.5 w-3.5 h-3.5 accent-emerald-600 shrink-0"
                          />
                          <span>{item.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
