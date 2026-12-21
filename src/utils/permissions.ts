import { cityToSlug } from './unionSlug';

export type AdminScope = 'central' | 'province';

export interface UserPermissions {
  scope: AdminScope;
  provinces: string[]; // ['*'] for all provinces, or exact city names like ['Samsun', 'Tokat']
  pages: {
    centralHome: boolean;
    news: boolean;
    membersDirectory: boolean;
    provincePages: boolean;
  };
  fields: {
    brandMedia: boolean;
    centralHeroTexts: boolean;
    centralCorporateTexts: boolean;
    boardMembers: boolean;
    newsPublish: boolean;
    newsDelete: boolean;
    provinceHeroTexts: boolean;
    provincePresidentMsg: boolean;
    provinceRegistryInfo: boolean;
    provinceMediaLinks: boolean;
  };
}

export interface ProvincePageOverride {
  heroTitle?: string;
  heroSubtitle?: string;
  heroImageUrl?: string;
  logoUrl?: string;
  presidentName?: string;
  presidentTitle?: string;
  presidentPhotoUrl?: string;
  presidentMessage?: string;
  missionText?: string;
  visionText?: string;
  facebookUrl?: string;
  youtubeUrl?: string;
  instagramUrl?: string;
  address?: string;
  contact?: string;
  kepAddress?: string;
  websiteUrl?: string;
  boardMembers?: { name: string; role: string }[];
  supervisoryMembers?: { name: string; role: string }[];
  activities?: { title: string; desc: string }[];
  projects?: { title: string; partner: string; desc: string }[];
  faqs?: { q: string; a: string }[];
  partnerLinks?: { name: string; url: string }[];
  updatedAt?: string;
  updatedBy?: string;
}

export function buildDefaultPermissions(
  role: 'admin' | 'editor',
  scope: AdminScope = role === 'admin' ? 'central' : 'central',
  provinces: string[] = scope === 'central' ? ['*'] : []
): UserPermissions {
  if (role === 'admin') {
    return {
      scope: 'central',
      provinces: ['*'],
      pages: {
        centralHome: true,
        news: true,
        membersDirectory: true,
        provincePages: true,
      },
      fields: {
        brandMedia: true,
        centralHeroTexts: true,
        centralCorporateTexts: true,
        boardMembers: true,
        newsPublish: true,
        newsDelete: true,
        provinceHeroTexts: true,
        provincePresidentMsg: true,
        provinceRegistryInfo: true,
        provinceMediaLinks: true,
      },
    };
  }

  if (scope === 'province') {
    return {
      scope: 'province',
      provinces,
      pages: {
        centralHome: false,
        news: true,
        membersDirectory: false,
        provincePages: true,
      },
      fields: {
        brandMedia: false,
        centralHeroTexts: false,
        centralCorporateTexts: false,
        boardMembers: false,
        newsPublish: true,
        newsDelete: true,
        provinceHeroTexts: true,
        provincePresidentMsg: true,
        provinceRegistryInfo: true,
        provinceMediaLinks: true,
      },
    };
  }

  // Default central editor
  return {
    scope: 'central',
    provinces: provinces.length > 0 ? provinces : ['*'],
    pages: {
      centralHome: true,
      news: true,
      membersDirectory: true,
      provincePages: true,
    },
    fields: {
      brandMedia: true,
      centralHeroTexts: true,
      centralCorporateTexts: true,
      boardMembers: true,
      newsPublish: true,
      newsDelete: true,
      provinceHeroTexts: true,
      provincePresidentMsg: true,
      provinceRegistryInfo: true,
      provinceMediaLinks: true,
    },
  };
}

export function normalizePermissions(raw: any, role: 'admin' | 'editor'): UserPermissions {
  if (role === 'admin') {
    return buildDefaultPermissions('admin');
  }
  const scope: AdminScope = raw?.scope === 'province' ? 'province' : 'central';
  const provinces = Array.isArray(raw?.provinces)
    ? raw.provinces.map((p: any) => String(p || '').trim()).filter(Boolean)
    : scope === 'central'
      ? ['*']
      : [];
  const defaults = buildDefaultPermissions('editor', scope, provinces);

  return {
    scope,
    provinces,
    pages: {
      centralHome: raw?.pages?.centralHome ?? defaults.pages.centralHome,
      news: raw?.pages?.news ?? defaults.pages.news,
      membersDirectory: raw?.pages?.membersDirectory ?? defaults.pages.membersDirectory,
      provincePages: raw?.pages?.provincePages ?? defaults.pages.provincePages,
    },
    fields: {
      brandMedia: raw?.fields?.brandMedia ?? defaults.fields.brandMedia,
      centralHeroTexts: raw?.fields?.centralHeroTexts ?? defaults.fields.centralHeroTexts,
      centralCorporateTexts:
        raw?.fields?.centralCorporateTexts ?? defaults.fields.centralCorporateTexts,
      boardMembers: raw?.fields?.boardMembers ?? defaults.fields.boardMembers,
      newsPublish: raw?.fields?.newsPublish ?? defaults.fields.newsPublish,
      newsDelete: raw?.fields?.newsDelete ?? defaults.fields.newsDelete,
      provinceHeroTexts: raw?.fields?.provinceHeroTexts ?? defaults.fields.provinceHeroTexts,
      provincePresidentMsg:
        raw?.fields?.provincePresidentMsg ?? defaults.fields.provincePresidentMsg,
      provinceRegistryInfo:
        raw?.fields?.provinceRegistryInfo ?? defaults.fields.provinceRegistryInfo,
      provinceMediaLinks: raw?.fields?.provinceMediaLinks ?? defaults.fields.provinceMediaLinks,
    },
  };
}

export function getEffectivePermissions(user?: {
  role?: 'admin' | 'editor';
  permissions?: UserPermissions;
} | null): UserPermissions {
  if (!user || user.role === 'admin') {
    return buildDefaultPermissions('admin');
  }
  return normalizePermissions(user.permissions, 'editor');
}

export function canEditProvince(perms: UserPermissions, cityOrSlug: string): boolean {
  if (!perms.pages.provincePages) return false;
  if (perms.provinces.includes('*')) return true;
  const targetSlug = cityToSlug(cityOrSlug);
  return perms.provinces.some((p) => cityToSlug(p) === targetSlug);
}

export function canAccessProvinceNews(perms: UserPermissions, targetProvince?: string): boolean {
  if (!perms.pages.news) return false;
  if (perms.provinces.includes('*')) return true;
  if (!targetProvince) return false;
  const targetSlug = cityToSlug(targetProvince);
  return perms.provinces.some((p) => cityToSlug(p) === targetSlug);
}

export type PermissionPresetKey =
  | 'central_full'
  | 'province_full'
  | 'province_news_contact'
  | 'central_news_only';

export function applyPermissionPreset(
  preset: PermissionPresetKey,
  currentProvinces: string[]
): UserPermissions {
  const nonWildcardProvinces = currentProvinces.filter((p) => p !== '*');
  switch (preset) {
    case 'central_full':
      return buildDefaultPermissions('editor', 'central', ['*']);
    case 'province_full':
      return buildDefaultPermissions('editor', 'province', nonWildcardProvinces);
    case 'province_news_contact':
      return {
        scope: 'province',
        provinces: nonWildcardProvinces,
        pages: {
          centralHome: false,
          news: true,
          membersDirectory: false,
          provincePages: true,
        },
        fields: {
          brandMedia: false,
          centralHeroTexts: false,
          centralCorporateTexts: false,
          boardMembers: false,
          newsPublish: true,
          newsDelete: false,
          provinceHeroTexts: false,
          provincePresidentMsg: false,
          provinceRegistryInfo: true,
          provinceMediaLinks: true,
        },
      };
    case 'central_news_only':
      return {
        scope: 'central',
        provinces: ['*'],
        pages: {
          centralHome: false,
          news: true,
          membersDirectory: false,
          provincePages: false,
        },
        fields: {
          brandMedia: false,
          centralHeroTexts: false,
          centralCorporateTexts: false,
          boardMembers: false,
          newsPublish: true,
          newsDelete: false,
          provinceHeroTexts: false,
          provincePresidentMsg: false,
          provinceRegistryInfo: false,
          provinceMediaLinks: false,
        },
      };
  }
}
