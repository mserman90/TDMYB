import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  content as defaultContent,
  LOGO_SRC,
  HERO_BG_SRC,
  FB_PAGE_URL,
  YOUTUBE_CHANNEL_URL,
  CSV_DATA,
  parseMembersCsv,
  MemberUnion,
  boardMembers as defaultBoardMembers,
  supervisoryMembers as defaultSupervisoryMembers,
  Lang,
} from '../data';
import {
  CmsBrandOverrides,
  CmsNewsItem,
  CmsOverrides,
  BoardMemberItem,
  fetchPublicCmsData,
} from '../services/cmsService';
import { getCmsConnectionConfig } from '../config/cmsConfig';
import { cityToSlug } from '../utils/unionSlug';
import { DEFAULT_PROVINCE_PROFILES } from '../data/provinceProfiles';
import type { ProvincePageOverride } from '../utils/permissions';

export const DEFAULT_PRESIDENT_PHOTO =
  'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEizrzG1Ze2uWwh7H3GeviQsRohFxNQtRjnOmytAfZSSo4cof7hamTLhyam9OtWw_CPlLc2ghqepRSNRtGmt3EyHoohxL1EAZ3RWLX2Ymsj5Y0yt4UWcvP0rn7YxOe4tbCrhhJLy3e8l4mpb1mngOHd0GKI10M4FGk6rjTCaAL-3atNCfA/w640/PhotoshopExtension_Image%20(1).jpeg';

export const DEFAULT_HERITAGE_BG =
  'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEg4kVPCpu6S7shyphenhyphenHxxoz9xZmXBicKRhU39D5i2OkEFHLW2KctnNNarA0x2b9v0BoHUh1cMhc8_pN2owhwyDfKxjwl-UZ5ZETG2v1QOdnIaYX4bSIqOmS3aBRqYielyLMOLtGei3Jq10hUgmXuhcl1h-XpYcCvK7IyNoFqg5zVv1O-v6fw/s1600/videosuda.gif';

const DEFAULT_BRAND: Required<CmsBrandOverrides> = {
  logoUrl: LOGO_SRC,
  heroBgUrl: HERO_BG_SRC,
  presidentPhotoUrl: DEFAULT_PRESIDENT_PHOTO,
  heritageBgUrl: DEFAULT_HERITAGE_BG,
  facebookUrl: FB_PAGE_URL,
  youtubeUrl: YOUTUBE_CHANNEL_URL,
  educationUrl: 'https://tdmymb-egitim.blogspot.com/',
  kidsUrl: 'https://tdmymbcocuk.blogspot.com/',
  statsBreeders: '5.856+',
  statsBuffalo: '161.7K',
  statsProvinces: '25',
  statsEfficiency: '+%91',
};

function deepMerge<T extends Record<string, any>>(base: T, override?: Record<string, any>): T {
  if (!override || typeof override !== 'object') return base;
  const output: Record<string, any> = { ...base };
  for (const key of Object.keys(override)) {
    const val = override[key];
    if (val === undefined || val === null) continue;
    if (Array.isArray(val)) {
      output[key] = val;
    } else if (
      typeof val === 'object' &&
      typeof output[key] === 'object' &&
      !Array.isArray(output[key])
    ) {
      output[key] = deepMerge(output[key], val);
    } else if (val !== '') {
      output[key] = val;
    }
  }
  return output as T;
}

interface CmsContextValue {
  overrides: CmsOverrides;
  brand: Required<CmsBrandOverrides>;
  getTranslatedContent: (lang: Lang) => any;
  boardMembers: BoardMemberItem[];
  supervisoryMembers: BoardMemberItem[];
  cmsNews: CmsNewsItem[];
  cmsMembers: MemberUnion[] | null;
  formPublicUrl: string;
  isCmsConnected: boolean;
  refreshPublicCms: () => Promise<void>;
  applyLocalPreviewOverrides: (next: CmsOverrides, nextNews?: CmsNewsItem[], nextMembers?: MemberUnion[]) => void;
}

const CmsContext = createContext<CmsContextValue | null>(null);

function formatUnionDate(val: unknown): string {
  const s = String(val ?? '').trim();
  if (!s || s === '-') return s;
  if (/^\d{2}\.\d{2}\.\d{4}$/.test(s)) return s;
  const parsed = new Date(s);
  if (!Number.isNaN(parsed.getTime())) {
    const dd = String(parsed.getDate()).padStart(2, '0');
    const mm = String(parsed.getMonth() + 1).padStart(2, '0');
    const yyyy = parsed.getFullYear();
    return `${dd}.${mm}.${yyyy}`;
  }
  return s;
}

function normalizeMemberDates(m: MemberUnion): MemberUnion {
  return {
    ...m,
    foundedDate: formatUnionDate(m.foundedDate),
    registeredDate: formatUnionDate(m.registeredDate),
    lastGeneralAssembly: formatUnionDate(m.lastGeneralAssembly),
  };
}

export function CmsProvider({ children }: { children: React.ReactNode }) {
  const [overrides, setOverrides] = useState<CmsOverrides>({});
  const [cmsNews, setCmsNews] = useState<CmsNewsItem[]>([]);
  const [cmsMembers, setCmsMembers] = useState<MemberUnion[] | null>(null);
  const [formPublicUrl, setFormPublicUrl] = useState<string>(
    () => getCmsConnectionConfig().googleFormUrl
  );
  const [isCmsConnected, setIsCmsConnected] = useState<boolean>(
    () => Boolean(getCmsConnectionConfig().appsScriptUrl)
  );

  const refreshPublicCms = useCallback(async () => {
    const cfg = getCmsConnectionConfig();
    setIsCmsConnected(Boolean(cfg.appsScriptUrl));
    setFormPublicUrl(cfg.googleFormUrl || '');

    if (!cfg.appsScriptUrl) return;
    const payload = await fetchPublicCmsData();
    if (payload) {
      setOverrides(payload.contentOverrides || {});
      setCmsNews(Array.isArray(payload.news) ? payload.news : []);
      if (Array.isArray(payload.members) && payload.members.length > 0) {
        const normalizedIncoming = payload.members.map(normalizeMemberDates);
        if (normalizedIncoming.length >= 15) {
          setCmsMembers(normalizedIncoming);
        } else {
          const base = parseMembersCsv(CSV_DATA);
          const merged = [...base];
          normalizedIncoming.forEach((cm) => {
            const idx = merged.findIndex((b) => cityToSlug(b.city) === cityToSlug(cm.city));
            if (idx >= 0) merged[idx] = cm;
            else merged.push(cm);
          });
          setCmsMembers(merged);
        }
      }
      if (payload.formPublicUrl) {
        setFormPublicUrl(payload.formPublicUrl);
      }
    }
  }, []);

  useEffect(() => {
    refreshPublicCms();
  }, [refreshPublicCms]);

  const applyLocalPreviewOverrides = useCallback(
    (next: CmsOverrides, nextNews?: CmsNewsItem[], nextMembers?: MemberUnion[]) => {
      setOverrides(next);
      if (nextNews) setCmsNews(nextNews);
      if (nextMembers) setCmsMembers(nextMembers);
    },
    []
  );

  const brand = useMemo(
    () => ({
      ...DEFAULT_BRAND,
      ...(overrides.brand || {}),
    }),
    [overrides.brand]
  );

  const getTranslatedContent = useCallback(
    (lang: Lang) => deepMerge(defaultContent[lang], overrides[lang]),
    [overrides]
  );

  const boardMembers = useMemo(
    () =>
      overrides.boardMembers && overrides.boardMembers.length > 0
        ? overrides.boardMembers
        : defaultBoardMembers,
    [overrides.boardMembers]
  );

  const supervisoryMembers = useMemo(
    () =>
      overrides.supervisoryMembers && overrides.supervisoryMembers.length > 0
        ? overrides.supervisoryMembers
        : defaultSupervisoryMembers,
    [overrides.supervisoryMembers]
  );

  const mergedProvinces = useMemo(() => {
    const out: Record<string, ProvincePageOverride> = {};
    const slugs = new Set([
      ...Object.keys(DEFAULT_PROVINCE_PROFILES),
      ...Object.keys(overrides.provinces || {}),
    ]);
    slugs.forEach((slug) => {
      const def = DEFAULT_PROVINCE_PROFILES[slug] || {};
      const ov = overrides.provinces?.[slug];
      if (!ov) {
        out[slug] = def;
        return;
      }
      const next: Record<string, any> = { ...def };
      Object.entries(ov).forEach(([k, v]) => {
        if (v === undefined || v === null || v === '') return;
        if (Array.isArray(v) && v.length === 0) return;
        next[k] = v;
      });
      out[slug] = next as ProvincePageOverride;
    });
    return out;
  }, [overrides.provinces]);

  const mergedOverrides = useMemo<CmsOverrides>(
    () => ({ ...overrides, provinces: mergedProvinces }),
    [overrides, mergedProvinces]
  );

  const effectiveMembers = useMemo<MemberUnion[]>(() => {
    const base = (cmsMembers || parseMembersCsv(CSV_DATA)).map((m) => {
      const ov = mergedProvinces[cityToSlug(m.city)] as any;
      if (!ov) return m;
      return {
        ...m,
        address: ov.address || m.address,
        contact: ov.contact || ov.phone || m.contact,
        website: ov.websiteUrl || m.website,
      };
    });
    const existingSlugs = new Set(base.map((m) => cityToSlug(m.city)));
    const extra: MemberUnion[] = [];

    Object.entries(mergedProvinces).forEach(([slug, ov]) => {
      if (!slug || existingSlugs.has(slug) || !ov) return;
      const rawOv = ov as any;
      const cityLabel =
        rawOv.city ||
        slug
          .split('-')
          .map((w) => (w ? w.charAt(0).toLocaleUpperCase('tr-TR') + w.slice(1) : ''))
          .join(' ');
      extra.push({
        city: cityLabel,
        foundedDate: formatUnionDate(rawOv.foundedDate || '-'),
        registeredDate: formatUnionDate(rawOv.registeredDate || '-'),
        membersCount: rawOv.membersCount || '-',
        lastGeneralAssembly: formatUnionDate(rawOv.lastGeneralAssembly || '-'),
        address: rawOv.address || '',
        president: rawOv.presidentName || '',
        contact: rawOv.contact || rawOv.phone || '',
        email: rawOv.email || '',
        website: rawOv.websiteUrl || '',
      });
    });

    const combined = extra.length > 0 ? [...base, ...extra] : [...base];
    return combined.sort((a, b) => a.city.localeCompare(b.city, 'tr-TR'));
  }, [cmsMembers, mergedProvinces]);

  const value: CmsContextValue = {
    overrides: mergedOverrides,
    brand,
    getTranslatedContent,
    boardMembers,
    supervisoryMembers,
    cmsNews,
    cmsMembers: effectiveMembers,
    formPublicUrl,
    isCmsConnected,
    refreshPublicCms,
    applyLocalPreviewOverrides,
  };

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
}

export function useCms() {
  const ctx = useContext(CmsContext);
  if (!ctx) throw new Error('useCms must be used inside CmsProvider');
  return ctx;
}
