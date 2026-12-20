/**
 * TDMYMB - Google Altyapılı İçerik Yönetim Sistemi (CMS)
 * Google Sheets + Google Drive + Google Forms + Google OAuth Kimlik Doğrulama
 *
 * KURULUM:
 * 1. Yeni bir Google E-Tablo (Google Sheets) oluşturun.
 * 2. Menüden "Uzantılar > Apps Komut Dosyası" (Extensions > Apps Script) yolunu izleyin.
 * 3. Bu dosyanın tüm içeriğini yapıştırın ve kaydedin.
 * 4. Üstten "setupTDMYMBCMS" fonksiyonunu seçip "Çalıştır" butonuna tıklayın (izinleri onaylayın).
 * 5. Sağ üstten "Dağıt > Yeni dağıtım" (Deploy > New deployment) seçin:
 *    - Tür: Web uygulaması (Web app)
 *    - Yürütme şekli: Ben (Execute as: Me)
 *    - Erişimi olanlar: Herkes (Who has access: Anyone)
 * 6. Çıkan Web Uygulaması URL'sini site yönetim paneline (#admin) yapıştırın.
 */

// Google Cloud Console'dan alınan OAuth Client ID — token doğrulaması yalnızca bu uygulamadan gelen oturumları kabul eder.
var EXPECTED_GOOGLE_CLIENT_ID = '642018111702-dih36icbnh6di03ob3rqs3jbv88k34na.apps.googleusercontent.com';

var SHEET_NAMES = {
  CONTENT: 'Site_Icerik',
  NEWS: 'Haberler_Duyurular',
  MEMBERS: 'Uye_Birlikler',
  ADMINS: 'Yetkili_Kullanicilar',
  SETTINGS: 'Ayarlar',
};

/**
 * Tek tıkla veritabanını (Sheets), Medya Klasörünü (Drive) ve Hızlı Haber Formunu (Google Forms) kurar.
 */
function setupTDMYMBCMS() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error('Bu script bir Google E-Tablosu (Google Sheets) içerisinden çalıştırılmalıdır.');
  }

  var ownerEmail = Session.getEffectiveUser().getEmail();

  // 1. Sekmeleri oluştur
  var contentSheet = ensureSheet_(ss, SHEET_NAMES.CONTENT, ['key', 'jsonValue', 'updatedAt', 'updatedBy']);
  var newsSheet = ensureSheet_(ss, SHEET_NAMES.NEWS, [
    'id',
    'title',
    'summary',
    'content',
    'category',
    'imageUrl',
    'videoUrl',
    'externalLink',
    'featured',
    'status',
    'publishedAt',
    'authorEmail',
    'targetProvince',
  ]);
  var membersSheet = ensureSheet_(ss, SHEET_NAMES.MEMBERS, [
    'İl',
    'Kuruluş Tarihi',
    'Tescil Tarihi',
    'Üye Sayısı',
    'Son Genel Kurul',
    'Başkan',
    'Adres',
    'Telefon',
    'E-posta',
    'Web Sitesi',
  ]);
  var adminsSheet = ensureSheet_(ss, SHEET_NAMES.ADMINS, ['email', 'name', 'role', 'active', 'addedAt', 'permissionsJson']);
  var settingsSheet = ensureSheet_(ss, SHEET_NAMES.SETTINGS, ['key', 'value']);

  // 2. Kurucu kullanıcıyı otomatik yetkili yap
  if (adminsSheet.getLastRow() <= 1 && ownerEmail) {
    adminsSheet.appendRow([
      ownerEmail.toLowerCase(),
      'Sistem Yöneticisi',
      'admin',
      true,
      new Date().toISOString(),
      JSON.stringify(buildDefaultPermissions_('admin')),
    ]);
  }

  // 3. Google Drive Medya Klasörü oluştur veya mevcut olanı oku
  var driveFolderId = getSetting_(settingsSheet, 'driveFolderId');
  var driveFolderUrl = getSetting_(settingsSheet, 'driveFolderUrl');
  if (!driveFolderId) {
    var folder = DriveApp.createFolder('TDMYMB_Medya_Arsivi');
    folder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    driveFolderId = folder.getId();
    driveFolderUrl = folder.getUrl();
    setSetting_(settingsSheet, 'driveFolderId', driveFolderId);
    setSetting_(settingsSheet, 'driveFolderUrl', driveFolderUrl);
  }

  // 4. Google Form (Hızlı Haber & Duyuru Giriş Formu) oluştur ve E-Tabloya bağla
  var formId = getSetting_(settingsSheet, 'formId');
  var formPublicUrl = getSetting_(settingsSheet, 'formPublicUrl');
  var formEditUrl = getSetting_(settingsSheet, 'formEditUrl');
  if (!formId) {
    var form = FormApp.create('TDMYMB Hızlı Haber ve Duyuru Giriş Formu');
    form.setDescription(
      'Yetkili editörlerin web sitesine kodlama bilmeden haber, duyuru, fotoğraf ve video eklemesi için resmi form.'
    );
    form.setCollectEmail(true);
    form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());

    form.addTextItem().setTitle('Haber / Duyuru Başlığı').setRequired(true);
    form.addParagraphTextItem().setTitle('Kısa Özet (1-2 cümle)');
    form.addParagraphTextItem().setTitle('Detaylı Haber Metni').setRequired(true);
    form
      .addMultipleChoiceItem()
      .setTitle('Kategori')
      .setChoiceValues(['Haber', 'Duyuru', 'Etkinlik', 'Eğitim', 'Mevzuat'])
      .setRequired(true);
    form.addTextItem().setTitle('Görsel URL (Google Drive veya web bağlantısı)');
    form.addTextItem().setTitle('Video URL (YouTube veya Google Drive video bağlantısı)');
    form.addTextItem().setTitle('Harici Bağlantı URL (Varsa)');
    form
      .addMultipleChoiceItem()
      .setTitle('Ana Sayfa Üst Slaytta Gösterilsin mi?')
      .setChoiceValues(['Evet', 'Hayır'])
      .setRequired(true);

    formId = form.getId();
    formPublicUrl = form.getPublishedUrl();
    formEditUrl = form.getEditUrl();

    setSetting_(settingsSheet, 'formId', formId);
    setSetting_(settingsSheet, 'formPublicUrl', formPublicUrl);
    setSetting_(settingsSheet, 'formEditUrl', formEditUrl);

    // Form gönderim tetikleyicisi kur
    ensureFormTrigger_(ss.getId());
  }

  // Varsayılan hoş geldin haberi yoksa örnek ekle
  if (newsSheet.getLastRow() <= 1) {
    newsSheet.appendRow([
      'cms-welcome-1',
      'TDMYMB Dijital İçerik Yönetim Sistemi Aktif',
      'Yetkili kullanıcılar Google hesaplarıyla giriş yaparak haber, video, görsel ve tüm site metinlerini kolayca güncelleyebilir.',
      'Türkiye Damızlık Manda Yetiştiricileri Merkez Birliği web sitesi artık Google E-Tablolar, Google Drive ve Google Formlar altyapısıyla dinamik olarak yönetilmektedir.',
      'Duyuru',
      'https://images.unsplash.com/photo-1700164805522-83b6f272a8cb?auto=format&fit=crop&q=80&w=1200',
      '',
      '#activities',
      true,
      'published',
      new Date().toISOString(),
      ownerEmail || 'admin@tdmymb.org.tr',
    ]);
  }

  // Content tabı için başlangıç satırı kontrolü
  if (contentSheet.getLastRow() <= 1) {
    contentSheet.appendRow(['cms_payload', '{}', new Date().toISOString(), ownerEmail || 'system']);
  }

  Logger.log('TDMYMB CMS Kurulumu Tamamlandı!');
  Logger.log('Drive Medya Klasörü: ' + driveFolderUrl);
  Logger.log('Google Form Linki: ' + formPublicUrl);
}

/**
 * Google Form üzerinden gönderilen yeni haber/duyuruları otomatik olarak Haberler_Duyurular sekmesine aktarır.
 */
function onFormSubmitHandler(e) {
  if (!e || !e.namedValues) return;
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var newsSheet = ss.getSheetByName(SHEET_NAMES.NEWS);
  if (!newsSheet) return;

  var nv = e.namedValues;
  var submitterEmail = ((nv['Email Address'] || nv['E-posta Adresi'] || [''])[0] || '')
    .toString()
    .trim()
    .toLowerCase();

  // Yalnızca Yetkili_Kullanicilar listesinde yer alan doğrulanmış e-postalar otomatik yayınlanır
  var authUser = submitterEmail ? getAuthorizedUser_(ss, submitterEmail) : null;
  var status = authUser ? 'published' : 'draft';
  var formTargetProvince = '';
  if (authUser && authUser.permissions && authUser.permissions.provinces && authUser.permissions.provinces.indexOf('*') === -1 && authUser.permissions.provinces.length > 0) {
    formTargetProvince = authUser.permissions.provinces[0];
  }

  var title = ((nv['Haber / Duyuru Başlığı'] || [''])[0] || '').toString().trim();
  if (!title) return;

  var summary = ((nv['Kısa Özet (1-2 cümle)'] || [''])[0] || '').toString().trim();
  var contentText = ((nv['Detaylı Haber Metni'] || [''])[0] || '').toString().trim();
  var category = ((nv['Kategori'] || ['Haber'])[0] || 'Haber').toString().trim();
  var imageUrl = normalizeDriveImageUrl_(((nv['Görsel URL (Google Drive veya web bağlantısı)'] || [''])[0] || '').toString().trim());
  var videoUrl = ((nv['Video URL (YouTube veya Google Drive video bağlantısı)'] || [''])[0] || '').toString().trim();
  var externalLink = ((nv['Harici Bağlantı URL (Varsa)'] || [''])[0] || '').toString().trim();
  var featuredChoice = ((nv['Ana Sayfa Üst Slaytta Gösterilsin mi?'] || ['Evet'])[0] || 'Evet').toString().trim();
  var featured = featuredChoice.toLowerCase() === 'evet';

  if (!summary && contentText) {
    summary = contentText.length > 160 ? contentText.slice(0, 157) + '...' : contentText;
  }

  newsSheet.appendRow([
    'form-' + new Date().getTime(),
    title,
    summary,
    contentText,
    category,
    imageUrl,
    videoUrl,
    externalLink,
    featured,
    status,
    new Date().toISOString(),
    submitterEmail || 'google-form',
    formTargetProvince,
  ]);
}

function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) || 'publicData';
  if (action === 'publicData') {
    return jsonResponse_(getPublicPayload_());
  }
  return jsonResponse_({ ok: true, message: 'TDMYMB Google CMS API aktif.' });
}

function doPost(e) {
  try {
    var bodyText = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var payload = JSON.parse(bodyText);
    var action = payload.action;
    var token = payload.idToken || payload.accessToken || '';

    var user = verifyGoogleToken_(payload.idToken, payload.accessToken);
    if (!user || !user.email) {
      return jsonResponse_({ ok: false, error: 'Geçersiz veya süresi dolmuş Google oturumu.' });
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var adminRecord = getAuthorizedUser_(ss, user.email);
    if (!adminRecord) {
      return jsonResponse_({
        ok: false,
        authorized: false,
        email: user.email,
        error: 'Bu Google hesabı (' + user.email + ') yetkili editör listesinde bulunmuyor.',
      });
    }

    if (action === 'verifyAuth') {
      return jsonResponse_({
        ok: true,
        authorized: true,
        user: {
          email: user.email,
          name: user.name || adminRecord.name,
          picture: user.picture || '',
          role: adminRecord.role,
          permissions: adminRecord.permissions,
        },
        resources: getResourceLinks_(ss),
      });
    }

    if (action === 'getAdminData') {
      return jsonResponse_({
        ok: true,
        user: {
          email: user.email,
          name: user.name || adminRecord.name,
          role: adminRecord.role,
          permissions: adminRecord.permissions,
        },
        resources: getResourceLinks_(ss),
        contentOverrides: readSiteContentJson_(ss),
        news: readNewsRows_(ss, true),
        members: readMembersRows_(ss),
        admins: readAdminsRows_(ss),
      });
    }

    if (action === 'saveSiteContent') {
      saveScopedSiteContentJson_(ss, adminRecord, payload.contentOverrides || {}, user.email);
      appendAuditLog_(ss, user.email, adminRecord.role, 'saveContent', 'Merkez Sayfa İçerikleri', 'Merkez içerik alanları güncellendi');
      return jsonResponse_({ ok: true, message: 'Yetkili olduğunuz site içerikleri kaydedildi.' });
    }

    if (action === 'saveProvinceProfile') {
      var provResult = saveProvinceProfile_(ss, adminRecord, payload, user.email);
      appendAuditLog_(ss, user.email, adminRecord.role, 'saveProvinceProfile', payload.city || payload.provinceSlug || 'İl', 'İl sayfası profili güncellendi');
      return jsonResponse_({
        ok: true,
        message: (payload.city || payload.provinceSlug) + ' il birliği sayfası güncellendi.',
        provinceOverride: provResult.provinceOverride,
        member: provResult.member,
      });
    }

    if (action === 'upsertNews') {
      var incomingItem = payload.item || {};
      var requiresApproval = adminRecord.role !== 'admin' && adminRecord.permissions.scope !== 'central';
      if (requiresApproval && incomingItem.status === 'published') {
        incomingItem.status = 'pending_approval';
      }
      var savedItem = upsertNewsRow_(ss, incomingItem, user.email, adminRecord);
      appendAuditLog_(ss, user.email, adminRecord.role, 'saveNews', savedItem.targetProvince || 'Merkez', '"' + savedItem.title + '" (' + savedItem.status + ')');
      return jsonResponse_({ ok: true, item: savedItem });
    }

    if (action === 'reviewNews') {
      if (adminRecord.role !== 'admin') {
        return jsonResponse_({ ok: false, error: 'Haber onaylama/reddetme yetkisi yalnızca Merkez Birliği yöneticisine aittir.' });
      }
      var reviewed = reviewNewsRow_(ss, payload.id, payload.status || 'published', user.email);
      appendAuditLog_(ss, user.email, adminRecord.role, 'reviewNews', reviewed.targetProvince || 'Merkez', '"' + reviewed.title + '" -> ' + reviewed.status);
      return jsonResponse_({ ok: true, id: reviewed.id, status: reviewed.status });
    }

    if (action === 'getAuditLogs') {
      if (adminRecord.role !== 'admin') {
        return jsonResponse_({ ok: false, error: 'Denetim günlüğünü yalnızca tam yönetici (admin) görüntüleyebilir.' });
      }
      return jsonResponse_({ ok: true, logs: getAuditLogs_(ss) });
    }

    if (action === 'deleteNews') {
      deleteNewsRow_(ss, payload.id, adminRecord);
      appendAuditLog_(ss, user.email, adminRecord.role, 'deleteNews', 'Haberler', 'Haber silindi (ID: ' + payload.id + ')');
      return jsonResponse_({ ok: true });
    }

    if (action === 'saveMembers') {
      if (adminRecord.role !== 'admin' && !(adminRecord.permissions.scope === 'central' && adminRecord.permissions.pages.membersDirectory)) {
        return jsonResponse_({ ok: false, error: 'Genel üye birlikler listesini değiştirme yetkiniz bulunmuyor.' });
      }
      saveMembersRows_(ss, payload.members || []);
      appendAuditLog_(ss, user.email, adminRecord.role, 'saveMembers', 'Üye İl Birlikleri', (payload.members || []).length + ' üye birliği güncellendi');
      return jsonResponse_({ ok: true, message: 'Üye birlikler listesi güncellendi.' });
    }

    if (action === 'saveAdmins') {
      if (adminRecord.role !== 'admin') {
        return jsonResponse_({ ok: false, error: 'Yetkili listesini yalnızca tam yönetici (admin) değiştirebilir.' });
      }
      saveAdminsRows_(ss, payload.admins || [], user.email);
      appendAuditLog_(ss, user.email, adminRecord.role, 'saveAdminUsers', 'Yetkili & İzin Yönetimi', (payload.admins || []).length + ' yetkili izinleri güncellendi');
      return jsonResponse_({ ok: true, message: 'Yetkili kullanıcı listesi ve izin seviyeleri güncellendi.' });
    }

    if (action === 'uploadMedia') {
      var p = adminRecord.permissions;
      var canUpload = adminRecord.role === 'admin' ||
        p.pages.news ||
        p.fields.brandMedia ||
        p.fields.provinceHeroTexts ||
        p.fields.provincePresidentMsg ||
        p.fields.provinceMediaLinks;
      if (!canUpload) {
        return jsonResponse_({ ok: false, error: 'Medya yükleme yetkiniz bulunmuyor.' });
      }
      var mediaResult = saveMediaToDrive_(ss, payload.fileName, payload.mimeType, payload.base64Data);
      return jsonResponse_({ ok: true, media: mediaResult });
    }

    return jsonResponse_({ ok: false, error: 'Bilinmeyen işlem: ' + action });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err && err.message ? err.message : String(err) });
  }
}

/* ---------------- Yardımcı Fonksiyonlar ---------------- */

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function ensureSheet_(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  } else if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  }
  return sheet;
}

function getSetting_(sheet, key) {
  var values = sheet.getDataRange().getValues();
  for (var i = 1; i < values.length; i++) {
    if (values[i][0] === key) return values[i][1];
  }
  return '';
}

function setSetting_(sheet, key, value) {
  var values = sheet.getDataRange().getValues();
  for (var i = 1; i < values.length; i++) {
    if (values[i][0] === key) {
      sheet.getRange(i + 1, 2).setValue(value);
      return;
    }
  }
  sheet.appendRow([key, value]);
}

function ensureFormTrigger_(ssId) {
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === 'onFormSubmitHandler') return;
  }
  ScriptApp.newTrigger('onFormSubmitHandler').forSpreadsheet(ssId).onFormSubmit().create();
}

function verifyGoogleToken_(idToken, accessToken) {
  var url = '';
  if (idToken) {
    url = 'https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken);
  } else if (accessToken) {
    url = 'https://oauth2.googleapis.com/tokeninfo?access_token=' + encodeURIComponent(accessToken);
  } else {
    return null;
  }

  var resp = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  if (resp.getResponseCode() !== 200) return null;

  var data = JSON.parse(resp.getContentText());
  if (!data || !data.email || String(data.email_verified) !== 'true') return null;

  if (EXPECTED_GOOGLE_CLIENT_ID && data.aud && data.aud !== EXPECTED_GOOGLE_CLIENT_ID) {
    return null;
  }

  return {
    email: String(data.email).toLowerCase(),
    name: data.name || data.email,
    picture: data.picture || '',
  };
}

function toCitySlug_(city) {
  return String(city || '')
    .trim()
    .replace(/İ/g, 'i')
    .replace(/I/g, 'i')
    .replace(/ı/g, 'i')
    .replace(/Ğ/g, 'g')
    .replace(/ğ/g, 'g')
    .replace(/Ü/g, 'u')
    .replace(/ü/g, 'u')
    .replace(/Ş/g, 's')
    .replace(/ş/g, 's')
    .replace(/Ö/g, 'o')
    .replace(/ö/g, 'o')
    .replace(/Ç/g, 'c')
    .replace(/ç/g, 'c')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function buildDefaultPermissions_(role, scope, provinces) {
  if (role === 'admin') {
    return {
      scope: 'central',
      provinces: ['*'],
      pages: { centralHome: true, news: true, membersDirectory: true, provincePages: true },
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
  var sc = scope === 'province' ? 'province' : 'central';
  var provs = Array.isArray(provinces) ? provinces : sc === 'central' ? ['*'] : [];
  if (sc === 'province') {
    return {
      scope: 'province',
      provinces: provs,
      pages: { centralHome: false, news: true, membersDirectory: false, provincePages: true },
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
  return {
    scope: 'central',
    provinces: provs.length > 0 ? provs : ['*'],
    pages: { centralHome: true, news: true, membersDirectory: true, provincePages: true },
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

function normalizePermissions_(raw, role) {
  if (role === 'admin') return buildDefaultPermissions_('admin');
  var parsed = raw;
  if (typeof raw === 'string' && raw) {
    try { parsed = JSON.parse(raw); } catch (e) { parsed = null; }
  }
  var sc = parsed && parsed.scope === 'province' ? 'province' : 'central';
  var provs = parsed && Array.isArray(parsed.provinces)
    ? parsed.provinces.map(function (p) { return String(p || '').trim(); }).filter(function (p) { return Boolean(p); })
    : (sc === 'central' ? ['*'] : []);
  var def = buildDefaultPermissions_('editor', sc, provs);
  var pg = (parsed && parsed.pages) || {};
  var fl = (parsed && parsed.fields) || {};
  return {
    scope: sc,
    provinces: provs,
    pages: {
      centralHome: pg.centralHome !== undefined ? Boolean(pg.centralHome) : def.pages.centralHome,
      news: pg.news !== undefined ? Boolean(pg.news) : def.pages.news,
      membersDirectory: pg.membersDirectory !== undefined ? Boolean(pg.membersDirectory) : def.pages.membersDirectory,
      provincePages: pg.provincePages !== undefined ? Boolean(pg.provincePages) : def.pages.provincePages,
    },
    fields: {
      brandMedia: fl.brandMedia !== undefined ? Boolean(fl.brandMedia) : def.fields.brandMedia,
      centralHeroTexts: fl.centralHeroTexts !== undefined ? Boolean(fl.centralHeroTexts) : def.fields.centralHeroTexts,
      centralCorporateTexts: fl.centralCorporateTexts !== undefined ? Boolean(fl.centralCorporateTexts) : def.fields.centralCorporateTexts,
      boardMembers: fl.boardMembers !== undefined ? Boolean(fl.boardMembers) : def.fields.boardMembers,
      newsPublish: fl.newsPublish !== undefined ? Boolean(fl.newsPublish) : def.fields.newsPublish,
      newsDelete: fl.newsDelete !== undefined ? Boolean(fl.newsDelete) : def.fields.newsDelete,
      provinceHeroTexts: fl.provinceHeroTexts !== undefined ? Boolean(fl.provinceHeroTexts) : def.fields.provinceHeroTexts,
      provincePresidentMsg: fl.provincePresidentMsg !== undefined ? Boolean(fl.provincePresidentMsg) : def.fields.provincePresidentMsg,
      provinceRegistryInfo: fl.provinceRegistryInfo !== undefined ? Boolean(fl.provinceRegistryInfo) : def.fields.provinceRegistryInfo,
      provinceMediaLinks: fl.provinceMediaLinks !== undefined ? Boolean(fl.provinceMediaLinks) : def.fields.provinceMediaLinks,
    },
  };
}

function canEditProvinceSlug_(perms, cityOrSlug) {
  if (!perms || !perms.pages || !perms.pages.provincePages) return false;
  if (!perms.provinces || perms.provinces.length === 0) return false;
  if (perms.provinces.indexOf('*') !== -1) return true;
  var target = toCitySlug_(cityOrSlug);
  for (var i = 0; i < perms.provinces.length; i++) {
    if (toCitySlug_(perms.provinces[i]) === target) return true;
  }
  return false;
}

function canAccessProvinceNews_(perms, targetProvince) {
  if (!perms || !perms.pages || !perms.pages.news) return false;
  if (perms.provinces && perms.provinces.indexOf('*') !== -1) return true;
  if (!targetProvince) return false;
  var target = toCitySlug_(targetProvince);
  for (var i = 0; i < (perms.provinces || []).length; i++) {
    if (toCitySlug_(perms.provinces[i]) === target) return true;
  }
  return false;
}

function getAuthorizedUser_(ss, email) {
  var sheet = ss.getSheetByName(SHEET_NAMES.ADMINS);
  if (!sheet) return null;
  var rows = sheet.getDataRange().getValues();
  var target = String(email).trim().toLowerCase();

  for (var i = 1; i < rows.length; i++) {
    var rowEmail = String(rows[i][0] || '').trim().toLowerCase();
    var active = rows[i][3] === true || String(rows[i][3]).toLowerCase() === 'true';
    if (rowEmail === target && active) {
      var role = String(rows[i][2] || 'editor') === 'admin' ? 'admin' : 'editor';
      return {
        email: rowEmail,
        name: String(rows[i][1] || ''),
        role: role,
        permissions: normalizePermissions_(rows[i][5], role),
      };
    }
  }
  return null;
}

function isAuthorizedEmail_(ss, email) {
  return Boolean(getAuthorizedUser_(ss, email));
}

function getResourceLinks_(ss) {
  var settingsSheet = ss.getSheetByName(SHEET_NAMES.SETTINGS);
  return {
    spreadsheetUrl: ss.getUrl(),
    driveFolderUrl: settingsSheet ? getSetting_(settingsSheet, 'driveFolderUrl') : '',
    formPublicUrl: settingsSheet ? getSetting_(settingsSheet, 'formPublicUrl') : '',
    formEditUrl: settingsSheet ? getSetting_(settingsSheet, 'formEditUrl') : '',
  };
}

function getPublicPayload_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  return {
    ok: true,
    updatedAt: new Date().toISOString(),
    contentOverrides: readSiteContentJson_(ss),
    news: readNewsRows_(ss, false),
    members: readMembersRows_(ss),
  };
}

function readSiteContentJson_(ss) {
  var sheet = ss.getSheetByName(SHEET_NAMES.CONTENT);
  if (!sheet || sheet.getLastRow() <= 1) return {};
  var rows = sheet.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (rows[i][0] === 'cms_payload' && rows[i][1]) {
      try {
        return JSON.parse(rows[i][1]);
      } catch (e) {
        return {};
      }
    }
  }
  return {};
}

function mergeProvinceFields_(existingProv, incomingProv, perms, editorEmail) {
  var next = Object.assign({}, existingProv || {});
  var inc = incomingProv || {};
  if (perms.fields.provinceHeroTexts) {
    if (inc.heroTitle !== undefined) next.heroTitle = String(inc.heroTitle || '');
    if (inc.heroSubtitle !== undefined) next.heroSubtitle = String(inc.heroSubtitle || '');
    if (inc.heroImageUrl !== undefined) next.heroImageUrl = normalizeDriveImageUrl_(String(inc.heroImageUrl || ''));
    if (inc.logoUrl !== undefined) next.logoUrl = normalizeDriveImageUrl_(String(inc.logoUrl || ''));
  }
  if (perms.fields.provincePresidentMsg) {
    if (inc.presidentName !== undefined) next.presidentName = String(inc.presidentName || '');
    if (inc.presidentTitle !== undefined) next.presidentTitle = String(inc.presidentTitle || '');
    if (inc.presidentPhotoUrl !== undefined) next.presidentPhotoUrl = normalizeDriveImageUrl_(String(inc.presidentPhotoUrl || ''));
    if (inc.presidentMessage !== undefined) next.presidentMessage = String(inc.presidentMessage || '');
    if (inc.missionText !== undefined) next.missionText = String(inc.missionText || '');
    if (inc.visionText !== undefined) next.visionText = String(inc.visionText || '');
    if (Array.isArray(inc.boardMembers)) next.boardMembers = inc.boardMembers;
    if (Array.isArray(inc.supervisoryMembers)) next.supervisoryMembers = inc.supervisoryMembers;
    if (Array.isArray(inc.activities)) next.activities = inc.activities;
    if (Array.isArray(inc.projects)) next.projects = inc.projects;
    if (Array.isArray(inc.faqs)) next.faqs = inc.faqs;
  }
  if (perms.fields.provinceMediaLinks) {
    if (inc.facebookUrl !== undefined) next.facebookUrl = String(inc.facebookUrl || '');
    if (inc.youtubeUrl !== undefined) next.youtubeUrl = String(inc.youtubeUrl || '');
    if (inc.instagramUrl !== undefined) next.instagramUrl = String(inc.instagramUrl || '');
    if (Array.isArray(inc.partnerLinks)) next.partnerLinks = inc.partnerLinks;
  }
  next.updatedAt = new Date().toISOString();
  next.updatedBy = editorEmail;
  return next;
}

function saveScopedSiteContentJson_(ss, adminRecord, incoming, editorEmail) {
  if (adminRecord.role === 'admin') {
    saveSiteContentJson_(ss, incoming, editorEmail);
    return;
  }
  var perms = adminRecord.permissions;
  if (!perms.pages.centralHome && !perms.pages.provincePages) {
    throw new Error('Site veya il sayfası içeriklerini değiştirme yetkiniz bulunmuyor.');
  }

  var existing = readSiteContentJson_(ss);
  var next = Object.assign({}, existing);

  if (perms.pages.centralHome) {
    if (incoming.brand) {
      var exBrand = Object.assign({}, existing.brand || {});
      var inBrand = incoming.brand || {};
      if (perms.fields.brandMedia) {
        ['logoUrl', 'heroBgUrl', 'presidentPhotoUrl', 'heritageBgUrl', 'facebookUrl', 'youtubeUrl', 'educationUrl', 'kidsUrl'].forEach(function (k) {
          if (inBrand[k] !== undefined) exBrand[k] = inBrand[k];
        });
      }
      if (perms.fields.centralHeroTexts) {
        ['statsBreeders', 'statsBuffalo', 'statsProvinces', 'statsEfficiency'].forEach(function (k) {
          if (inBrand[k] !== undefined) exBrand[k] = inBrand[k];
        });
      }
      next.brand = exBrand;
    }

    ['tr', 'en'].forEach(function (langKey) {
      if (!incoming[langKey]) return;
      var exLang = Object.assign({}, existing[langKey] || {});
      var inLang = incoming[langKey] || {};
      if (perms.fields.centralHeroTexts) {
        if (inLang.hero !== undefined) exLang.hero = inLang.hero;
        if (inLang.stats !== undefined) exLang.stats = inLang.stats;
      }
      if (perms.fields.centralCorporateTexts) {
        ['brand_sub', 'for_kids', 'president_msg', 'heritage_quote', 'corporate', 'activities', 'collaborations', 'legislation', 'faq', 'social', 'footer', 'contact'].forEach(function (k) {
          if (inLang[k] !== undefined) exLang[k] = inLang[k];
        });
      }
      next[langKey] = exLang;
    });

    if (perms.fields.boardMembers) {
      if (incoming.boardMembers !== undefined) next.boardMembers = incoming.boardMembers;
      if (incoming.supervisoryMembers !== undefined) next.supervisoryMembers = incoming.supervisoryMembers;
    }
  }

  if (perms.pages.provincePages && incoming.provinces) {
    var nextProvinces = Object.assign({}, existing.provinces || {});
    Object.keys(incoming.provinces).forEach(function (slug) {
      if (canEditProvinceSlug_(perms, slug)) {
        nextProvinces[slug] = mergeProvinceFields_(nextProvinces[slug], incoming.provinces[slug], perms, editorEmail);
      }
    });
    next.provinces = nextProvinces;
  }

  saveSiteContentJson_(ss, next, editorEmail);
}

function saveProvinceProfile_(ss, adminRecord, payload, editorEmail) {
  var city = String(payload.city || '').trim();
  var slug = toCitySlug_(payload.provinceSlug || city);
  if (!slug) throw new Error('İl bilgisi eksik.');

  var perms = adminRecord.permissions;
  if (adminRecord.role !== 'admin' && !canEditProvinceSlug_(perms, slug)) {
    throw new Error('Bu il birliği sayfasını düzenleme yetkiniz bulunmuyor.');
  }

  var savedOverride = null;
  if (payload.provinceOverride) {
    var hasContentPerm = adminRecord.role === 'admin' ||
      perms.fields.provinceHeroTexts ||
      perms.fields.provincePresidentMsg ||
      perms.fields.provinceMediaLinks;
    if (hasContentPerm) {
      var existing = readSiteContentJson_(ss);
      var provincesMap = Object.assign({}, existing.provinces || {});
      savedOverride = mergeProvinceFields_(provincesMap[slug], payload.provinceOverride, perms, editorEmail);
      provincesMap[slug] = savedOverride;
      existing.provinces = provincesMap;
      saveSiteContentJson_(ss, existing, editorEmail);
    }
  }

  var updatedMember = null;
  if (payload.memberUpdates) {
    if (adminRecord.role !== 'admin' && !perms.fields.provinceRegistryInfo) {
      if (!savedOverride) {
        throw new Error('İl birliği künye ve iletişim bilgilerini değiştirme yetkiniz bulunmuyor.');
      }
    } else {
      var members = readMembersRows_(ss);
      var foundIdx = -1;
      for (var i = 0; i < members.length; i++) {
        if (toCitySlug_(members[i].city) === slug) {
          foundIdx = i;
          break;
        }
      }
      var mu = payload.memberUpdates;
      var cur = foundIdx >= 0 ? members[foundIdx] : {
        city: city || slug,
        foundedDate: '',
        registeredDate: '',
        membersCount: '0',
        lastGeneralAssembly: '',
        president: '-',
        address: '',
        contact: '-',
        email: '',
        website: '',
      };
      updatedMember = {
        city: cur.city,
        foundedDate: mu.foundedDate !== undefined ? String(mu.foundedDate || '') : cur.foundedDate,
        registeredDate: mu.registeredDate !== undefined ? String(mu.registeredDate || '') : cur.registeredDate,
        membersCount: mu.membersCount !== undefined ? String(mu.membersCount || '0') : cur.membersCount,
        lastGeneralAssembly: mu.lastGeneralAssembly !== undefined ? String(mu.lastGeneralAssembly || '') : cur.lastGeneralAssembly,
        president: mu.president !== undefined ? String(mu.president || '-') : cur.president,
        address: mu.address !== undefined ? String(mu.address || '') : cur.address,
        contact: mu.contact !== undefined ? String(mu.contact || '-') : cur.contact,
        email: mu.email !== undefined ? String(mu.email || '') : cur.email,
        website: mu.website !== undefined ? String(mu.website || '') : cur.website,
      };
      if (foundIdx >= 0) {
        members[foundIdx] = updatedMember;
      } else {
        members.push(updatedMember);
      }
      saveMembersRows_(ss, members);
    }
  }

  return { provinceOverride: savedOverride, member: updatedMember };
}

function saveSiteContentJson_(ss, overrides, editorEmail) {
  var sheet = ensureSheet_(ss, SHEET_NAMES.CONTENT, ['key', 'jsonValue', 'updatedAt', 'updatedBy']);
  var rows = sheet.getDataRange().getValues();
  var jsonStr = JSON.stringify(overrides);
  for (var i = 1; i < rows.length; i++) {
    if (rows[i][0] === 'cms_payload') {
      sheet.getRange(i + 1, 2, 1, 3).setValues([[jsonStr, new Date().toISOString(), editorEmail]]);
      return;
    }
  }
  sheet.appendRow(['cms_payload', jsonStr, new Date().toISOString(), editorEmail]);
}

function readNewsRows_(ss, includeDrafts) {
  var sheet = ss.getSheetByName(SHEET_NAMES.NEWS);
  if (!sheet || sheet.getLastRow() <= 1) return [];
  var rows = sheet.getDataRange().getValues();
  var result = [];

  for (var i = 1; i < rows.length; i++) {
    var r = rows[i];
    if (!r[1]) continue;
    var status = String(r[9] || 'published').toLowerCase();
    if (!includeDrafts && status !== 'published') continue;

    result.push({
      id: String(r[0] || 'news-' + i),
      title: String(r[1] || ''),
      summary: String(r[2] || ''),
      content: String(r[3] || ''),
      category: String(r[4] || 'Haber'),
      imageUrl: normalizeDriveImageUrl_(String(r[5] || '')),
      videoUrl: String(r[6] || ''),
      externalLink: String(r[7] || ''),
      featured: r[8] === true || String(r[8]).toLowerCase() === 'true',
      status: status,
      publishedAt: String(r[10] || new Date().toISOString()),
      authorEmail: String(r[11] || ''),
      targetProvince: String(r[12] || ''),
    });
  }

  result.sort(function (a, b) {
    return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
  });
  return result;
}

function upsertNewsRow_(ss, item, editorEmail, adminRecord) {
  if (adminRecord && adminRecord.role !== 'admin') {
    var perms = adminRecord.permissions;
    if (!perms.pages.news || !perms.fields.newsPublish) {
      throw new Error('Haber / duyuru ekleme veya düzenleme yetkiniz bulunmuyor.');
    }
  }

  var sheet = ensureSheet_(ss, SHEET_NAMES.NEWS, [
    'id',
    'title',
    'summary',
    'content',
    'category',
    'imageUrl',
    'videoUrl',
    'externalLink',
    'featured',
    'status',
    'publishedAt',
    'authorEmail',
    'targetProvince',
  ]);

  var targetProvince = String(item.targetProvince || '').trim();
  if (adminRecord && adminRecord.role !== 'admin') {
    var userPerms = adminRecord.permissions;
    if (userPerms.provinces.indexOf('*') === -1) {
      if (!targetProvince && userPerms.provinces.length > 0) {
        targetProvince = userPerms.provinces[0];
      }
      if (!canAccessProvinceNews_(userPerms, targetProvince)) {
        throw new Error('Yalnızca yetkili olduğunuz il(ler) adına haber yayımlayabilirsiniz.');
      }
    }
  }

  var id = item.id || 'news-' + new Date().getTime();
  var publishedAt = item.publishedAt || new Date().toISOString();
  var rowValues = [
    id,
    item.title || '',
    item.summary || '',
    item.content || '',
    item.category || 'Haber',
    normalizeDriveImageUrl_(item.imageUrl || ''),
    item.videoUrl || '',
    item.externalLink || '',
    Boolean(item.featured),
    item.status || 'published',
    publishedAt,
    editorEmail,
    targetProvince,
  ];

  var rows = sheet.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(id)) {
      if (adminRecord && adminRecord.role !== 'admin' && adminRecord.permissions.provinces.indexOf('*') === -1) {
        var existingProv = String(rows[i][12] || '').trim();
        if (!canAccessProvinceNews_(adminRecord.permissions, existingProv)) {
          throw new Error('Başka bir ile veya Merkez Birliğine ait haberi düzenleme yetkiniz yok.');
        }
      }
      sheet.getRange(i + 1, 1, 1, rowValues.length).setValues([rowValues]);
      return Object.assign({}, item, {
        id: id,
        publishedAt: publishedAt,
        authorEmail: editorEmail,
        targetProvince: targetProvince,
      });
    }
  }

  sheet.appendRow(rowValues);
  return Object.assign({}, item, {
    id: id,
    publishedAt: publishedAt,
    authorEmail: editorEmail,
    targetProvince: targetProvince,
  });
}

function deleteNewsRow_(ss, id, adminRecord) {
  if (adminRecord && adminRecord.role !== 'admin') {
    var perms = adminRecord.permissions;
    if (!perms.pages.news || !perms.fields.newsDelete) {
      throw new Error('Haber / duyuru silme yetkiniz bulunmuyor.');
    }
  }
  var sheet = ss.getSheetByName(SHEET_NAMES.NEWS);
  if (!sheet || !id) return;
  var rows = sheet.getDataRange().getValues();
  for (var i = rows.length - 1; i >= 1; i--) {
    if (String(rows[i][0]) === String(id)) {
      if (adminRecord && adminRecord.role !== 'admin' && adminRecord.permissions.provinces.indexOf('*') === -1) {
        var existingProv = String(rows[i][12] || '').trim();
        if (!canAccessProvinceNews_(adminRecord.permissions, existingProv)) {
          throw new Error('Başka bir ile veya Merkez Birliğine ait haberi silme yetkiniz yok.');
        }
      }
      sheet.deleteRow(i + 1);
      return;
    }
  }
}

function readMembersRows_(ss) {
  var sheet = ss.getSheetByName(SHEET_NAMES.MEMBERS);
  if (!sheet || sheet.getLastRow() <= 1) return [];
  var rows = sheet.getDataRange().getValues();
  var list = [];
  for (var i = 1; i < rows.length; i++) {
    var r = rows[i];
    if (!r[0]) continue;
    list.push({
      city: String(r[0] || ''),
      foundedDate: String(r[1] || ''),
      registeredDate: String(r[2] || ''),
      membersCount: String(r[3] || '0'),
      lastGeneralAssembly: String(r[4] || ''),
      president: String(r[5] || '-'),
      address: String(r[6] || ''),
      contact: String(r[7] || '-'),
      email: String(r[8] || ''),
      website: String(r[9] || ''),
    });
  }
  return list;
}

function saveMembersRows_(ss, members) {
  var headers = [
    'İl',
    'Kuruluş Tarihi',
    'Tescil Tarihi',
    'Üye Sayısı',
    'Son Genel Kurul',
    'Başkan',
    'Adres',
    'Telefon',
    'E-posta',
    'Web Sitesi',
  ];
  var sheet = ensureSheet_(ss, SHEET_NAMES.MEMBERS, headers);
  sheet.clearContents();
  var rows = [headers];
  for (var i = 0; i < members.length; i++) {
    var m = members[i];
    if (!m.city) continue;
    rows.push([
      m.city || '',
      m.foundedDate || '',
      m.registeredDate || '',
      m.membersCount || '0',
      m.lastGeneralAssembly || '',
      m.president || '-',
      m.address || '',
      m.contact || '-',
      m.email || '',
      m.website || '',
    ]);
  }
  sheet.getRange(1, 1, rows.length, headers.length).setValues(rows);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
}

function readAdminsRows_(ss) {
  var sheet = ss.getSheetByName(SHEET_NAMES.ADMINS);
  if (!sheet || sheet.getLastRow() <= 1) return [];
  var rows = sheet.getDataRange().getValues();
  var list = [];
  for (var i = 1; i < rows.length; i++) {
    if (!rows[i][0]) continue;
    var role = String(rows[i][2] || 'editor') === 'admin' ? 'admin' : 'editor';
    list.push({
      email: String(rows[i][0] || '').toLowerCase(),
      name: String(rows[i][1] || ''),
      role: role,
      active: rows[i][3] === true || String(rows[i][3]).toLowerCase() === 'true',
      addedAt: String(rows[i][4] || ''),
      permissions: normalizePermissions_(rows[i][5], role),
    });
  }
  return list;
}

function saveAdminsRows_(ss, admins, currentAdminEmail) {
  var headers = ['email', 'name', 'role', 'active', 'addedAt', 'permissionsJson'];
  var sheet = ensureSheet_(ss, SHEET_NAMES.ADMINS, headers);
  sheet.clearContents();
  var rows = [headers];
  var hasCurrentAdmin = false;

  for (var i = 0; i < admins.length; i++) {
    var a = admins[i];
    var email = String(a.email || '').trim().toLowerCase();
    if (!email) continue;
    if (email === currentAdminEmail) hasCurrentAdmin = true;
    var role = a.role === 'admin' ? 'admin' : 'editor';
    var normalizedPerms = normalizePermissions_(a.permissions, role);
    rows.push([
      email,
      a.name || '',
      role,
      Boolean(a.active),
      a.addedAt || new Date().toISOString(),
      JSON.stringify(normalizedPerms),
    ]);
  }

  // Kendini kilitlemeyi önle
  if (!hasCurrentAdmin && currentAdminEmail) {
    rows.push([
      currentAdminEmail,
      'Yönetici',
      'admin',
      true,
      new Date().toISOString(),
      JSON.stringify(buildDefaultPermissions_('admin')),
    ]);
  }

  sheet.getRange(1, 1, rows.length, headers.length).setValues(rows);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
}

function saveMediaToDrive_(ss, fileName, mimeType, base64Data) {
  var settingsSheet = ensureSheet_(ss, SHEET_NAMES.SETTINGS, ['key', 'value']);
  var folderId = getSetting_(settingsSheet, 'driveFolderId');
  var folder;
  if (folderId) {
    folder = DriveApp.getFolderById(folderId);
  } else {
    folder = DriveApp.createFolder('TDMYMB_Medya_Arsivi');
    folder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    setSetting_(settingsSheet, 'driveFolderId', folder.getId());
    setSetting_(settingsSheet, 'driveFolderUrl', folder.getUrl());
  }

  var cleanBase64 = String(base64Data || '').replace(/^data:[^;]+;base64,/, '');
  var decoded = Utilities.base64Decode(cleanBase64);
  var blob = Utilities.newBlob(decoded, mimeType || 'application/octet-stream', fileName || 'medya-' + new Date().getTime());
  var file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  var fileId = file.getId();
  var isVideo = (mimeType || '').indexOf('video/') === 0;

  return {
    id: fileId,
    name: file.getName(),
    mimeType: mimeType,
    isVideo: isVideo,
    viewUrl: file.getUrl(),
    imageUrl: 'https://lh3.googleusercontent.com/d/' + fileId,
    videoEmbedUrl: 'https://drive.google.com/file/d/' + fileId + '/preview',
  };
}

function normalizeDriveImageUrl_(url) {
  if (!url) return '';
  var match = url.match(/drive\.google\.com\/file\/d\/([^/]+)/i) || url.match(/[?&]id=([^&]+)/i);
  if (match && match[1] && url.indexOf('drive.google.com') !== -1) {
    return 'https://lh3.googleusercontent.com/d/' + match[1];
  }
  return url;
}

/**
 * Tek tıkla Sivas İli Damızlık Manda Yetiştiricileri Birliği (sivasmandabirligi.org.tr)
 * resmi künye, il sayfası içerikleri ve 3 resmi haberini idempotent olarak Google Sheets veritabanına işler.
 * Mevcut diğer il ve haber satırlarını bozmaz.
 */
function seedSivasUnionData() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Bu fonksiyon Google E-Tablosu içinden çalıştırılmalıdır.');

  var adminEmail = (Session.getEffectiveUser().getEmail() || 'system').toLowerCase();
  var sivasProfile = {
    logoUrl: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjHgbemdi5j0oNDHb3NizFbIPGDPtHTeqNF85MsGVeZzwaih7-WQ_nUCFoMm_0-D3O3y3ekGu5akBLk2MTec355MljT9WwOKgqIZTKu-1i-Z4JCvATJpe1g6UpX9AWeB6Vy3gA-6gzGyKjbnh-kcG_8QTfX1VmUUzErzs1i3bkawC8dL5bYFn7KhQDc3rc/s320/sonlogo.png',
    heroImageUrl: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEg4kVPCpu6S7shyphenhyphenHxxoz9xZmXBicKRhU39D5i2OkEFHLW2KctnNNarA0x2b9v0BoHUh1cMhc8_pN2owhwyDfKxjwl-UZ5ZETG2v1QOdnIaYX4bSIqOmS3aBRqYielyLMOLtGei3Jq10hUgmXuhcl1h-XpYcCvK7IyNoFqg5zVv1O-v6fw/s1600/videosuda.gif',
    heroSubtitle: "Anadolu Mandası'nın gen kaynağını koruyor, ıslah ediyor ve Sivaslı üreticimizin değerine değer katıyoruz.",
    presidentName: 'Sabahattin ÇAYLAK',
    presidentTitle: 'Sivas DMYB Başkanı',
    presidentPhotoUrl: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiA4RI8GpRpIOZfMgejleyAdw75IoQ-KiLxz4xNADWIYkqsKBJPwR3q5pVXrz95QxQ1UlCf4mSGotsHfzbcJqA9vF3dsQ2_jQifWa4zHkL5QUYAudCZvNcsjOVjaaeCurGZsjrAdQe7Szd5rgOOowUlysUEC8yUWS3vbuv7tK9PGLAo4JViOgrb6arTli8/s320/WhatsApp%20Image%202026-06-22%20at%2017.28.59.jpeg',
    presidentMessage: "İlimiz hayvancılığının sigortası olan Anadolu Mandası'nı korumak, geliştirmek ve Sivaslı yetiştiricimizin refahını artırmak en büyük gayemizdir. Sivas Merkez ve köyleri başta olmak üzere tüm bölgelerimizde sürdürülebilir bir üretim modeli ile geleceğe yürüyoruz.",
    missionText: 'Sivas ve ilçelerindeki manda gen kaynaklarının korunması, soy kütüğü kayıtlarının yürütülmesi, ıslahı ve üreticimizin kârlılığının artırılması; yetiştiriciler için hibeler ve kalkınma projeleri üretilmesi.',
    visionText: 'Bölgemizde üstün verimli damızlık mandalar yetiştirmek ve Sivas manda yoğurdu ile kaymağını marka haline getirmek.',
    facebookUrl: 'https://www.facebook.com/SivasIliDamizlikMandaYetistiricileriBirligi',
    youtubeUrl: 'https://www.youtube.com/@SivasMandaBirli%C4%9Fi',
    instagramUrl: 'https://www.instagram.com/sivasmanda/',
    boardMembers: [
      { name: 'Sabahattin ÇAYLAK', role: 'Birlik Başkanı' },
      { name: 'Yaşar GÜLEÇ', role: 'Başkan Yardımcısı' },
      { name: 'Mustafa KARABULUT', role: 'Muhasip Üye' },
      { name: 'Alparslan MUYAN', role: 'Yönetim Kurulu Üyesi' },
      { name: 'Sinan IŞIK', role: 'Yönetim Kurulu Üyesi' },
    ],
    supervisoryMembers: [
      { name: 'Bahattin ÇAYLAK', role: 'Denetim Kurulu Üyesi' },
      { name: 'Hikmet UZUN', role: 'Denetim Kurulu Üyesi' },
      { name: 'Hasan ABANUS', role: 'Denetim Kurulu Üyesi' },
    ],
    activities: [
      { title: 'Kayıt ve Küpeleme', desc: 'İl genelinde soy kütüğü ve ön soy kütüğü yönetimi.' },
      { title: 'Verim Kontrolleri', desc: 'Süt ve döl verimi saha ölçümleri ve takibi.' },
      { title: 'Damızlık Temini', desc: 'Üreticilere yüksek vasıflı damızlık hayvan sağlama.' },
      { title: 'Pazarlama', desc: 'Sivas manda yoğurdu ve kaymağı için pazarlama ağları.' },
      { title: 'Eğitim', desc: 'Bölge yetiştiricilerine özel saha ve sürü sağlığı eğitimleri.' },
      { title: 'Proje Geliştirme', desc: 'Bakanlık, ORAN ve yerel kalkınma projeleri.' },
    ],
    projects: [
      { title: 'Halk Elinde Islah - Sivas', partner: 'TAGEM', desc: 'Sivas bölgesi Anadolu mandası verim artırma projesi.' },
      { title: 'Sivas Merkez Gen Kontrolü', partner: 'İL TARIM ORMAN MÜD.', desc: 'Örnek ıslah ve genetik koruma modeli.' },
      { title: 'Genetik Koruma Destekleri', partner: 'BAKANLIK', desc: 'Saf ırk özelliklerinin il genelinde korunması.' },
      { title: 'Süt İşleme Tesisi Vizyonu', partner: 'ORAN', desc: 'Katma değerli ürün geliştirme ve işleme tesisi çalışmaları.' },
    ],
    faqs: [
      { q: "Sivas DMYB'ye kimler üye olabilir?", a: 'Sivas il sınırları içerisinde ıslah amacı ile yetiştirilen manda türünden hayvana sahip olan, Bakanlıkça belirlenen asgari kapasiteye uygun işletmesi bulunan yetiştiricilerimiz üye olabilir.' },
      { q: 'Üyelik başvurusu nereye yapılır?', a: 'Üyelik başvurusu, Sivas Damızlık Manda Yetiştiricileri Birliği Yönetim Kurulu Başkanlığına (Merkez ofisimize) bizzat yazılı bir dilekçe ile yapılır.' },
      { q: 'Soy kütüğüne kayıtlı olmanın Sivaslı üreticiye avantajı nedir?', a: 'Soy kütüğüne kayıtlı mandalar ve yavruları için devlet desteklemeleri daha yüksek tutarlardan ödenir. Ayrıca örnek projelerimize dahil olma şansı artar.' },
      { q: 'Genel Kurul toplantıları ne sıklıkla yapılır?', a: 'Birliğimizin genel kurulları, seçimli olarak 4 yılda bir, mali genel kurul olarak ise 2 yılda bir Sivas merkezde toplanır.' },
    ],
    partnerLinks: [
      { name: 'Sivas İl Tarım ve Orman Müd.', url: 'https://sivas.tarimorman.gov.tr/' },
      { name: 'Tarım ve Orman Bakanlığı', url: 'https://www.tarimorman.gov.tr/' },
      { name: 'TAGEM', url: 'https://arastirma.tarimorman.gov.tr/tagem' },
    ],
  };

  var existingOverrides = readSiteContentJson_(ss);
  var provincesMap = Object.assign({}, existingOverrides.provinces || {});
  provincesMap.sivas = Object.assign({}, sivasProfile, {
    updatedAt: new Date().toISOString(),
    updatedBy: adminEmail,
  });
  existingOverrides.provinces = provincesMap;
  saveSiteContentJson_(ss, existingOverrides, adminEmail);

  var members = readMembersRows_(ss);
  var sivasMember = {
    city: 'Sivas',
    foundedDate: '30.04.2012',
    registeredDate: '27.06.2012',
    membersCount: '169',
    lastGeneralAssembly: '16.05.2025',
    president: 'Sabahattin ÇAYLAK',
    address: 'Mehmet Akif Ersoy Mah. 5. Sok. Ziraat Odası Binası, Merkez/Sivas',
    contact: '(346) 215 20 21',
    email: 'sivasmanda5858@gmail.com',
    website: 'sivasmandabirligi.org.tr',
  };
  var foundSivas = false;
  for (var i = 0; i < members.length; i++) {
    if (toCitySlug_(members[i].city) === 'sivas') {
      members[i] = sivasMember;
      foundSivas = true;
      break;
    }
  }
  if (!foundSivas) members.push(sivasMember);
  saveMembersRows_(ss, members);

  var sivasNews = [
    {
      id: 'sivas-news-1',
      title: 'Islah Çalışmaları Süt ve Canlı Ağırlıkta Önemli Artış Sağladı',
      summary: '“Halk Elinde Anadolu Mandası Islahı Projesi” ve Birliğimizin sahadaki çalışmaları sayesinde Sivas’ta Anadolu mandasının süt verimi ile doğum ve canlı ağırlık artışında kayda değer iyileşmeler yakalandı.',
      content: 'Sivas’ta uzun süredir devam eden “Halk Elinde Anadolu Mandası Islahı Projesi” kapsamında süt veriminde yaklaşık yüzde 40, doğum ağırlığında yaklaşık yüzde 50 ve canlı ağırlık artışında yüzde 40 iyileşme tespit edildi.',
      category: 'Haber',
      imageUrl: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjYJrZV4Vvbcv0QoZ06OE0WnGXThSD8DEBESuv9c5J-R3uc3hXbV7Hv8EEIT2ijS75CbvDqFYDx42FplyRV2kGjGaaCQMhaASFYRsUIS6G6cPf-AWAJ1MGYUbPnqclrzQhi9Ec5L3oLj12Vfym2aPEfmSsusb9egdmAiUBrraUGmi8N6yQfqiA0tCyp57U/s320/manda-islah-yeni1-3dfVg4cBLU.jpg',
      videoUrl: '',
      externalLink: 'https://www.sivasmandabirligi.org.tr/2026/06/islah-calsmalar-sut-ve-canl-agrlkta.html',
      featured: false,
      status: 'published',
      publishedAt: '2026-06-17T23:04:56.613+03:00',
      targetProvince: 'Sivas',
    },
    {
      id: 'sivas-news-2',
      title: 'Anadolu Mandaları Birliğimiz Ortaklığında Yetiştiricilerimize Teslim Edildi',
      summary: 'Sivas İli Damızlık Manda Yetiştiricileri Birliği ortaklığında yürütülen proje kapsamında 7 ilçedeki 160 işletmede toplam 1146 baş Anadolu mandasıyla ıslah ve verim artışı çalışmaları sürüyor.',
      content: 'Sivas İl Tarım ve Orman Müdürlüğü koordinasyonunda, Sivas İli Damızlık Manda Yetiştiricileri Birliği ortaklığında yürütülen proje kapsamında Akıncılar, Suşehri, Zara, Yıldızeli, Altınyayla ve Gemerek dahil 7 ilçede 160 işletmede 1146 baş Anadolu mandasıyla çalışmalar sürüyor.',
      category: 'Haber',
      imageUrl: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEg9dtVOVTb-FSBEDdlErRn83KG2qsXffGHLezMHj-8dHpcjQRgLFPWUKi82Enlq6tdHYrc1czHRNmHxH9fTnFaB7abfntiNfm808mM_U2TTtqneS5xRoap6YEkZwQJRcCKDiaXH7K0pArixp4mw-kgH0Y0Q-EYZ6n-JFGzEukVu3_Zj6Ohj72CWo-LfalQ/s320/IMG_7387.jpg',
      videoUrl: '',
      externalLink: 'https://www.sivasmandabirligi.org.tr/2026/06/anadolu-mandalar-birligimiz-ortaklgnda.html',
      featured: false,
      status: 'published',
      publishedAt: '2026-06-17T22:59:37.269+03:00',
      targetProvince: 'Sivas',
    },
    {
      id: 'sivas-news-3',
      title: 'Sivas’ta Anadolu Mandası Varlığı 9 Yılda 4 Kat Arttı',
      summary: 'Sivas’ta yürütülen “Halk Elinde Anadolu Mandası Islahı Projesi” ile manda sayısı 9 yılda yaklaşık 1500 baştan 6000 başa yükselirken, süt ve canlı ağırlık veriminde de kayda değer artışlar sağlandı.',
      content: 'Tarım ve Orman Bakanlığı birimleri, TAGEM ve üniversite iş birliğiyle yürütülen “Halk Elinde Anadolu Mandası Islahı Projesi” kapsamında Sivas’ta manda varlığı 9 yıllık dönemde yaklaşık 1500 baştan 6000 başa çıkarak 4 kat artış gösterdi.',
      category: 'Haber',
      imageUrl: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEi1ZHuwlMDS0Yy08YVoamza9RDJ9wPwYUtqLgGXC0C6LhU9x_WuER4s7iAYxYuVtpiQFdmYTp71-ybAq9KvB5eArQBLwu-xIixjVw8n0ZgdC_F8kXbIdz8q1OTl8MuvcvB2SlGv_dkj2fwdbdhspTUoUCDVOe6EZd_xpQu_oVeAu8fx0j8Gq-zhlsHCG0c/s320/IMG_7442.jpg',
      videoUrl: '',
      externalLink: 'https://www.sivasmandabirligi.org.tr/2026/06/sivasta-anadolu-mandas-varlg-9-ylda-4.html',
      featured: false,
      status: 'published',
      publishedAt: '2026-06-17T22:58:25.191+03:00',
      targetProvince: 'Sivas',
    },
  ];
  var adminRec = { role: 'admin', permissions: buildDefaultPermissions_('admin') };
  for (var n = 0; n < sivasNews.length; n++) {
    upsertNewsRow_(ss, sivasNews[n], adminEmail, adminRec);
  }
  Logger.log('Sivas DMYB verileri Google Sheets veritabanına işlendi.');
}

/**
 * Tek tıkla Tokat İli Damızlık Manda Yetiştiricileri Birliği (tokatmandabirligi.org.tr)
 * resmi künye, il sayfası içerikleri ve 4 resmi haberini idempotent olarak Google Sheets veritabanına işler.
 */
function seedTokatUnionData() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Bu fonksiyon Google E-Tablosu içinden çalıştırılmalıdır.');

  var adminEmail = (Session.getEffectiveUser().getEmail() || 'system').toLowerCase();
  var tokatProfile = {
    logoUrl: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjHgbemdi5j0oNDHb3NizFbIPGDPtHTeqNF85MsGVeZzwaih7-WQ_nUCFoMm_0-D3O3y3ekGu5akBLk2MTec355MljT9WwOKgqIZTKu-1i-Z4JCvATJpe1g6UpX9AWeB6Vy3gA-6gzGyKjbnh-kcG_8QTfX1VmUUzErzs1i3bkawC8dL5bYFn7KhQDc3rc/s320/sonlogo.png',
    heroImageUrl: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEg4kVPCpu6S7shyphenhyphenHxxoz9xZmXBicKRhU39D5i2OkEFHLW2KctnNNarA0x2b9v0BoHUh1cMhc8_pN2owhwyDfKxjwl-UZ5ZETG2v1QOdnIaYX4bSIqOmS3aBRqYielyLMOLtGei3Jq10hUgmXuhcl1h-XpYcCvK7IyNoFqg5zVv1O-v6fw/s1600/videosuda.gif',
    heroSubtitle: "Anadolu Mandası'nın gen kaynağını koruyor, ıslah ediyor ve Tokatlı üreticimizin değerine değer katıyoruz.",
    presidentName: 'Muzaffer KESER',
    presidentTitle: 'Tokat DMYB Başkanı',
    presidentPhotoUrl: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEizrzG1Ze2uWwh7H3GeviQsRohFxNQtRjnOmytAfZSSo4cof7hamTLhyam9OtWw_CPlLc2ghqepRSNRtGmt3EyHoohxL1EAZ3RWLX2Ymsj5Y0yt4UWcvP0rn7YxOe4tbCrhhJLy3e8l4mpb1mngOHd0GKI10M4FGk6rjTCaAL-3atNCfA/s1600/PhotoshopExtension_Image%20(1).jpeg',
    presidentMessage: "İlimiz hayvancılığının sigortası olan Anadolu Mandası'nı korumak, geliştirmek ve Tokatlı yetiştiricimizin refahını artırmak en büyük gayemizdir. Pazar Çiftlik köyü başta olmak üzere tüm bölgelerimizde sürdürülebilir bir üretim modeli ile geleceğe yürüyoruz.",
    missionText: 'Tokat ve ilçelerindeki manda gen kaynaklarının korunması, soy kütüğü kayıtlarının yürütülmesi, ıslahı ve üreticimizin kârlılığının artırılması; yetiştiriciler için hibeler ve kalkınma projeleri üretilmesi.',
    visionText: 'Bölgemizde üstün verimli damızlık mandalar yetiştirmek ve Tokat mandasını marka haline getirmek.',
    facebookUrl: 'https://www.facebook.com/emre.keser.96930',
    boardMembers: [
      { name: 'Muzaffer KESER', role: 'Birlik Başkanı' },
      { name: 'Hacı ERYİĞİT', role: 'Başkan Yardımcısı' },
      { name: 'Cemal ERGİN', role: 'Muhasip Üye' },
      { name: 'Tahir VAR', role: 'Yönetim Kurulu Üyesi' },
      { name: 'Ahmet KARAKOYUN', role: 'Yönetim Kurulu Üyesi' },
      { name: 'Seyfullah SEÇKİN', role: 'Yönetim Kurulu Üyesi' },
    ],
    supervisoryMembers: [
      { name: 'İbrahim YANAR', role: 'Denetim Kurulu Üyesi' },
      { name: 'Sadettin GÖK', role: 'Denetim Kurulu Üyesi' },
      { name: 'Ahmet ASAN', role: 'Denetim Kurulu Üyesi' },
    ],
    activities: [
      { title: 'Kayıt ve Küpeleme', desc: 'İl genelinde soy kütüğü yönetimi.' },
      { title: 'Verim Kontrolleri', desc: 'Süt ve döl verimi takibi.' },
      { title: 'Damızlık Temini', desc: 'Üreticilere damızlık hayvan sağlama.' },
      { title: 'Pazarlama', desc: 'Manda yoğurdu ve kaymağı pazarlama ağları.' },
      { title: 'Eğitim', desc: 'Bölge yetiştiricilerine özel saha eğitimleri.' },
      { title: 'Proje Geliştirme', desc: 'Bakanlık ve yerel kalkınma projeleri.' },
    ],
    projects: [
      { title: 'Halk Elinde Islah - Tokat', partner: 'TAGEM', desc: 'Tokat bölgesi Anadolu mandası verim artırma projesi.' },
      { title: 'Pazar Çiftlik Köyü Gen Merkezi', partner: 'İL TARIM ORMAN MÜD.', desc: 'Örnek köy ıslah ve koruma modeli.' },
      { title: 'Genetik Koruma Destekleri', partner: 'BAKANLIK', desc: 'Saf ırk özelliklerinin il genelinde korunması.' },
      { title: 'Süt İşleme Tesisi Vizyonu', partner: 'OKA', desc: 'Katma değerli ürün geliştirme çalışmaları.' },
    ],
    faqs: [
      { q: "Tokat DMYB'ye kimler üye olabilir?", a: 'Tokat il sınırları içerisinde ıslah amacı ile yetiştirilen manda türünden hayvana sahip olan, Bakanlıkça belirlenen asgari kapasiteye uygun işletmesi bulunan yetiştiricilerimiz üye olabilir.' },
      { q: 'Üyelik başvurusu nereye yapılır?', a: 'Üyelik başvurusu, Güneşli Mahallesindeki Tokat Damızlık Manda Yetiştiricileri Birliği Yönetim Kurulu Başkanlığına (Merkez ofisimize) bizzat yazılı bir dilekçe ile yapılır.' },
      { q: 'Soy kütüğüne kayıtlı olmanın Tokatlı üreticiye avantajı nedir?', a: 'Soy kütüğüne kayıtlı mandalar ve yavruları için devlet desteklemeleri daha yüksek tutarlardan ödenir. Ayrıca Pazar Çiftlik gibi örnek projelerimize dahil olma şansı artar.' },
      { q: 'Genel Kurul toplantıları ne sıklıkla yapılır?', a: 'Birliğimizin genel kurulları, seçimli olarak 4 yılda bir, mali genel kurul olarak ise 2 yılda bir Tokat merkezde toplanır.' },
    ],
    partnerLinks: [
      { name: 'Tokat İl Tarım ve Orman Müd.', url: 'https://tokat.tarimorman.gov.tr/' },
      { name: 'Tarım ve Orman Bakanlığı', url: 'https://www.tarimorman.gov.tr/' },
      { name: 'TAGEM', url: 'https://arastirma.tarimorman.gov.tr/tagem' },
    ],
  };

  var existingOverrides = readSiteContentJson_(ss);
  var provincesMap = Object.assign({}, existingOverrides.provinces || {});
  provincesMap.tokat = Object.assign({}, tokatProfile, {
    updatedAt: new Date().toISOString(),
    updatedBy: adminEmail,
  });
  existingOverrides.provinces = provincesMap;
  saveSiteContentJson_(ss, existingOverrides, adminEmail);

  var members = readMembersRows_(ss);
  var tokatMember = {
    city: 'Tokat',
    foundedDate: '20.07.2011',
    registeredDate: '10.08.2011',
    membersCount: '227',
    lastGeneralAssembly: '16.05.2025',
    president: 'Muzaffer KESER',
    address: 'Güneşli Mahallesi, İmamlık Caddesi No:33/4, Merkez/Tokat',
    contact: '(356) 201 00 05',
    email: 'tokatmandabirlik@outlook.com',
    website: 'tokatmandabirligi.org.tr',
  };
  var foundTokat = false;
  for (var i = 0; i < members.length; i++) {
    if (toCitySlug_(members[i].city) === 'tokat') {
      members[i] = tokatMember;
      foundTokat = true;
      break;
    }
  }
  if (!foundTokat) members.push(tokatMember);
  saveMembersRows_(ss, members);

  var tokatNews = [
    {
      id: 'tokat-news-1',
      title: 'Tokat’ta Manda Yetiştiriciliği: Birlikten ne bekliyorsunuz?',
      summary: 'Tokat’ta manda bakan 75 üreticiyle yüz yüze yapılan saha araştırması; işletme profili, süt verimi, pazarlama ve birlikten beklentileri ortaya koyuyor.',
      content: 'Tokat Damızlık Manda Yetiştiricileri Birliği’ne kayıtlı üreticiler arasında yapılan saha çalışması; veterinerlik ve sağlık hizmetleri, pazarlama desteği, genetik ıslah, eğitim ve finansman konularında güçlü beklentiyi ortaya koyuyor.',
      category: 'Haber',
      imageUrl: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiro-t46W-N8nSlJIjBCywaZ3cqz902BDuze1U7loOS-bVie1ynW0bg_dDtT4PApzZGAjzdi1ZsM1HxfDGwqTdODc7Hj5VPTk-ayE0V8D6tIhBjragIqGdvuixbjoaKN0YqZiQGqydfeHKPKBHXJfY4gXgtwBI6QuiwqmU2AeAbVPFVWpC-5hdd4a67Qz8i/s320/1%20(6).jpg',
      videoUrl: '',
      externalLink: 'https://www.tokatmandabirligi.org.tr/2026/06/tokatta-manda-yetistiriciligi-birlikten.html',
      featured: false,
      status: 'published',
      publishedAt: '2026-06-15T23:46:38.577+03:00',
      targetProvince: 'Tokat',
    },
    {
      id: 'tokat-news-2',
      title: 'Tokat için mandacılıkta sürdürülebilirlik yol haritası',
      summary: '2026–2035 perspektifiyle Tokat’ta kayıt tutma, sigorta, genetik ıslah, süt toplama merkezi ve markalaşma adımlarını kapsayan stratejik yol haritası.',
      content: 'Tokat için mandacılıkta sürdürülebilirlik yol haritası; küçük aile işletmelerinin kayıtlı, sigortalı ve pazara entegre bir modele taşınmasını ve Kazova ile Pazar çevresinde süt toplama altyapısının güçlendirilmesini hedefliyor.',
      category: 'Haber',
      imageUrl: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEinB0PM8DUJ4pTSVgOtcvUSToCjgIh4lJ1UGgIf2proEciR-kEY6e33fasTLg6kGcbDrcFNKuozieDqos4XpIeNL-6eZYD3Up_KladXvt9CGJeVKs9r8hEpqydGXxlhUS8YkiCKhrqzwa2U8L-MooksoTqVIEs_iA0QohyQWPghgK1Qt0wpyJ17-aCyahUu/s320/800X1-Kosgeb638004813922390856.jpg',
      videoUrl: '',
      externalLink: 'https://www.tokatmandabirligi.org.tr/2026/06/tokat-icin-mandaclkta-surdurulebilirlik.html',
      featured: false,
      status: 'published',
      publishedAt: '2026-06-15T23:34:12.610+03:00',
      targetProvince: 'Tokat',
    },
    {
      id: 'tokat-news-3',
      title: 'Neden Birliğe Üye Olmalıyım?',
      summary: 'Tokat’ta mandacılığın gücü: Pazarlama desteği, veterinerlik hizmetleri, genetik ıslah, eğitim ve finansal imkanlar için birlik çatısı altında örgütlenme.',
      content: 'Tokat Damızlık Manda Yetiştiricileri Birliği; Anadolu mandasını korumak, geliştirmek ve yetiştiricimizin refahını artırmak için kurulmuş resmi bir üretici örgütüdür.',
      category: 'Duyuru',
      imageUrl: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiuPr2xo_kZuclAuf79vq0ihVXy8krAMpyCBlLOUycbH_x0joZ7SL-32cxXQEGE2lulXFRImBEGEiniho1V3ymGzqrl2BPlT2sx41gBWl41v27oqw0DeoUIJY7A0SwG87OofDKaCdQzqMSvhdRcsS8-LQPJb6HKpe1nhBjxO6KrUTxR-nyLhANUeyB1TiZ0/s320/1%20i%C3%A7erik).jpg',
      videoUrl: '',
      externalLink: 'https://www.tokatmandabirligi.org.tr/2026/06/neden-birlige-uye-olmalym.html',
      featured: false,
      status: 'published',
      publishedAt: '2026-06-15T23:15:06.156+03:00',
      targetProvince: 'Tokat',
    },
    {
      id: 'tokat-news-4',
      title: 'Tokat’tan Dubai’ye Uzanan Bir Lezzet Yolculuğu: Manda Yoğurduyla Gelen Bir Başarı Öyküsü',
      summary: 'Tokat’ın Pazar ilçesi Çiftlik köyünden doğan Kazova manda yoğurdu, KOSGEB destekleri ve soğuk zincir yatırımlarıyla ihracat başarısına dönüştü.',
      content: 'Tokat’ın Kazova ovasında ve Pazar ilçesi Çiftlik köyünde üretilen manda yoğurdu; yüksek yağ ve kuru madde oranı, standart hijyen ve soğuk zincir altyapısıyla yurt dışı pazarlara ve Dubai raflarına uzanan bir başarı öyküsüne dönüştü.',
      category: 'Haber',
      imageUrl: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjNLV2zUpvC0OvmaVqTIV2nKqmkNQdNnCceQhDZvnyOg8YHjCuov-nDlEqRV1IEnlytydwpzlAzHnFNeCPORrf2QdtKBj6QahLaR4Fo0bWHtBPlHBI8CKG4bRpHE10fwrjJJt6ha6oXKSblmPzw85GsTrjUcvlzs5UwTu_dl1xONefu4SEaaHSGbhYNXHul/s320/arkaplan.jpg',
      videoUrl: '',
      externalLink: 'https://www.tokatmandabirligi.org.tr/2026/06/tokattan-dubaiye-uzanan-bir-lezzet.html',
      featured: false,
      status: 'published',
      publishedAt: '2026-06-12T23:07:18.672+03:00',
      targetProvince: 'Tokat',
    },
  ];
  for (var t = 0; t < tokatNews.length; t++) {
    upsertNewsRow_(ss, tokatNews[t], adminEmail, adminRec);
  }
  Logger.log('Tokat DMYB verileri Google Sheets veritabanına işlendi.');
}

function ensureAuditSheet_(ss) {
  var sheet = ss.getSheetByName('Denetim_Gunlugu');
  if (!sheet) {
    sheet = ss.insertSheet('Denetim_Gunlugu');
    sheet.appendRow(['ID', 'Tarih_Saat', 'Kullanici_Email', 'Rol', 'Islem', 'Hedef_Alan', 'Ozet']);
  }
  return sheet;
}

function appendAuditLog_(ss, email, role, action, target, summary) {
  try {
    var sheet = ensureAuditSheet_(ss);
    var id = 'log-' + new Date().getTime() + '-' + Math.floor(Math.random() * 10000);
    sheet.appendRow([
      id,
      new Date().toISOString(),
      String(email || ''),
      String(role || ''),
      String(action || ''),
      String(target || ''),
      String(summary || ''),
    ]);
  } catch (err) {
    Logger.log('Denetim günlüğü yazma hatası: ' + err);
  }
}

function getAuditLogs_(ss) {
  var sheet = ensureAuditSheet_(ss);
  var values = sheet.getDataRange().getValues();
  if (values.length <= 1) return [];
  var logs = [];
  for (var i = values.length - 1; i >= 1 && logs.length < 200; i--) {
    var row = values[i];
    if (!row[1]) continue;
    logs.push({
      id: String(row[0] || 'log-' + i),
      timestamp: row[1] instanceof Date ? row[1].toISOString() : String(row[1]),
      actorEmail: String(row[2] || ''),
      actorRole: String(row[3] || ''),
      action: String(row[4] || ''),
      target: String(row[5] || ''),
      summary: String(row[6] || ''),
    });
  }
  return logs;
}

function reviewNewsRow_(ss, id, nextStatus, reviewerEmail) {
  var sheet = ss.getSheetByName('Haberler');
  if (!sheet) throw new Error('Haberler sekmesi bulunamadı.');
  var values = sheet.getDataRange().getValues();
  for (var i = 1; i < values.length; i++) {
    if (String(values[i][0]) === String(id)) {
      sheet.getRange(i + 1, 10).setValue(String(nextStatus));
      return {
        id: String(values[i][0]),
        title: String(values[i][1] || ''),
        status: String(nextStatus),
        targetProvince: String(values[i][12] || ''),
        reviewedBy: reviewerEmail,
      };
    }
  }
  throw new Error('İlgili haber kaydı bulunamadı.');
}
