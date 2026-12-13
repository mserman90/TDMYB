export interface CmsConnectionConfig {
  appsScriptUrl: string;
  googleClientId: string;
  googleFormUrl: string;
  driveFolderUrl: string;
}

// Varsayılan üretim ayarları:
// Yönetim panelinden (#admin) bağlandıktan sonra "Yapılandırma Kodunu Kopyala" ile
// kalıcı olarak buraya yapıştırabilir veya doğrudan Yönetim Panelinde tarayıcıya kaydedebilirsiniz.
export const DEFAULT_CMS_CONFIG: CmsConnectionConfig = {
  appsScriptUrl: 'https://script.google.com/macros/s/AKfycbxxZPwTzf3wHqCidOTTBafoBsdruwlfJALzKYziLIH6Zd1GRvu00onSlHbYI9Uf-mB0/exec',
  googleClientId: '642018111702-dih36icbnh6di03ob3rqs3jbv88k34na.apps.googleusercontent.com',
  googleFormUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSdhegDG3aoQCwPEKeP0E4YssH-ijj4kN6w9LBa5ftm0jy_cBg/viewform',
  driveFolderUrl: 'https://drive.google.com/drive/folders/1lrGvPPvonNok3pbvtDVeyVYlQXZpTWhi',
};

const STORAGE_KEY = 'tdmymb_cms_connection_v1';

export function getCmsConnectionConfig(): CmsConnectionConfig {
  let saved: Partial<CmsConnectionConfig> = {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) saved = JSON.parse(raw);
  } catch {
    // ignore storage errors
  }

  // URL parametrelerinden (?cmsScript=...&clientId=...) hızlı bağlantı desteği
  let urlParams: Partial<CmsConnectionConfig> = {};
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('cmsScript')) urlParams.appsScriptUrl = params.get('cmsScript') || '';
    if (params.get('clientId')) urlParams.googleClientId = params.get('clientId') || '';
    if (params.get('formUrl')) urlParams.googleFormUrl = params.get('formUrl') || '';
  }

  return {
    appsScriptUrl: (urlParams.appsScriptUrl ?? saved.appsScriptUrl ?? DEFAULT_CMS_CONFIG.appsScriptUrl).trim(),
    googleClientId: (urlParams.googleClientId ?? saved.googleClientId ?? DEFAULT_CMS_CONFIG.googleClientId).trim(),
    googleFormUrl: (urlParams.googleFormUrl ?? saved.googleFormUrl ?? DEFAULT_CMS_CONFIG.googleFormUrl).trim(),
    driveFolderUrl: (saved.driveFolderUrl ?? DEFAULT_CMS_CONFIG.driveFolderUrl).trim(),
  };
}

export function saveCmsConnectionConfig(config: Partial<CmsConnectionConfig>): CmsConnectionConfig {
  const current = getCmsConnectionConfig();
  const next: CmsConnectionConfig = {
    appsScriptUrl: (config.appsScriptUrl ?? current.appsScriptUrl).trim(),
    googleClientId: (config.googleClientId ?? current.googleClientId).trim(),
    googleFormUrl: (config.googleFormUrl ?? current.googleFormUrl).trim(),
    driveFolderUrl: (config.driveFolderUrl ?? current.driveFolderUrl).trim(),
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}
