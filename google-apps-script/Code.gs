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

// İsteğe bağlı güvenlik: Google Cloud Console'dan aldığınız OAuth Client ID'yi buraya yazarsanız
// token doğrulaması yalnızca sizin uygulamanızdan gelen oturumları kabul eder.
var EXPECTED_GOOGLE_CLIENT_ID = '';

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
  var adminsSheet = ensureSheet_(ss, SHEET_NAMES.ADMINS, ['email', 'name', 'role', 'active', 'addedAt']);
  var settingsSheet = ensureSheet_(ss, SHEET_NAMES.SETTINGS, ['key', 'value']);

  // 2. Kurucu kullanıcıyı otomatik yetkili yap
  if (adminsSheet.getLastRow() <= 1 && ownerEmail) {
    adminsSheet.appendRow([
      ownerEmail.toLowerCase(),
      'Sistem Yöneticisi',
      'admin',
      true,
      new Date().toISOString(),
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

  // E-posta toplanıyorsa yetkili listesinde olup olmadığını kontrol et
  var status = 'published';
  if (submitterEmail && !isAuthorizedEmail_(ss, submitterEmail)) {
    status = 'draft'; // Yetkisiz gönderimler güvenlik gereği taslak olarak bekler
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
        },
        resources: getResourceLinks_(ss),
      });
    }

    if (action === 'getAdminData') {
      return jsonResponse_({
        ok: true,
        user: { email: user.email, name: user.name || adminRecord.name, role: adminRecord.role },
        resources: getResourceLinks_(ss),
        contentOverrides: readSiteContentJson_(ss),
        news: readNewsRows_(ss, true),
        members: readMembersRows_(ss),
        admins: readAdminsRows_(ss),
      });
    }

    if (action === 'saveSiteContent') {
      saveSiteContentJson_(ss, payload.contentOverrides || {}, user.email);
      return jsonResponse_({ ok: true, message: 'Site içerikleri kaydedildi.' });
    }

    if (action === 'upsertNews') {
      var savedItem = upsertNewsRow_(ss, payload.item || {}, user.email);
      return jsonResponse_({ ok: true, item: savedItem });
    }

    if (action === 'deleteNews') {
      deleteNewsRow_(ss, payload.id);
      return jsonResponse_({ ok: true });
    }

    if (action === 'saveMembers') {
      saveMembersRows_(ss, payload.members || []);
      return jsonResponse_({ ok: true, message: 'Üye birlikler listesi güncellendi.' });
    }

    if (action === 'saveAdmins') {
      if (adminRecord.role !== 'admin') {
        return jsonResponse_({ ok: false, error: 'Yetkili listesini yalnızca tam yönetici (admin) değiştirebilir.' });
      }
      saveAdminsRows_(ss, payload.admins || [], user.email);
      return jsonResponse_({ ok: true, message: 'Yetkili kullanıcı listesi güncellendi.' });
    }

    if (action === 'uploadMedia') {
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

function getAuthorizedUser_(ss, email) {
  var sheet = ss.getSheetByName(SHEET_NAMES.ADMINS);
  if (!sheet) return null;
  var rows = sheet.getDataRange().getValues();
  var target = String(email).trim().toLowerCase();

  for (var i = 1; i < rows.length; i++) {
    var rowEmail = String(rows[i][0] || '').trim().toLowerCase();
    var active = rows[i][3] === true || String(rows[i][3]).toLowerCase() === 'true';
    if (rowEmail === target && active) {
      return {
        email: rowEmail,
        name: String(rows[i][1] || ''),
        role: String(rows[i][2] || 'editor'),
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
  var settingsSheet = ss.getSheetByName(SHEET_NAMES.SETTINGS);
  return {
    ok: true,
    updatedAt: new Date().toISOString(),
    contentOverrides: readSiteContentJson_(ss),
    news: readNewsRows_(ss, false),
    members: readMembersRows_(ss),
    formPublicUrl: settingsSheet ? getSetting_(settingsSheet, 'formPublicUrl') : '',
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
    });
  }

  result.sort(function (a, b) {
    return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
  });
  return result;
}

function upsertNewsRow_(ss, item, editorEmail) {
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
  ]);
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
  ];

  var rows = sheet.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(id)) {
      sheet.getRange(i + 1, 1, 1, rowValues.length).setValues([rowValues]);
      return Object.assign({}, item, { id: id, publishedAt: publishedAt, authorEmail: editorEmail });
    }
  }

  sheet.appendRow(rowValues);
  return Object.assign({}, item, { id: id, publishedAt: publishedAt, authorEmail: editorEmail });
}

function deleteNewsRow_(ss, id) {
  var sheet = ss.getSheetByName(SHEET_NAMES.NEWS);
  if (!sheet || !id) return;
  var rows = sheet.getDataRange().getValues();
  for (var i = rows.length - 1; i >= 1; i--) {
    if (String(rows[i][0]) === String(id)) {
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
    list.push({
      email: String(rows[i][0] || '').toLowerCase(),
      name: String(rows[i][1] || ''),
      role: String(rows[i][2] || 'editor'),
      active: rows[i][3] === true || String(rows[i][3]).toLowerCase() === 'true',
      addedAt: String(rows[i][4] || ''),
    });
  }
  return list;
}

function saveAdminsRows_(ss, admins, currentAdminEmail) {
  var headers = ['email', 'name', 'role', 'active', 'addedAt'];
  var sheet = ensureSheet_(ss, SHEET_NAMES.ADMINS, headers);
  sheet.clearContents();
  var rows = [headers];
  var hasCurrentAdmin = false;

  for (var i = 0; i < admins.length; i++) {
    var a = admins[i];
    var email = String(a.email || '').trim().toLowerCase();
    if (!email) continue;
    if (email === currentAdminEmail) hasCurrentAdmin = true;
    rows.push([
      email,
      a.name || '',
      a.role === 'admin' ? 'admin' : 'editor',
      Boolean(a.active),
      a.addedAt || new Date().toISOString(),
    ]);
  }

  // Kendini kilitlemeyi önle
  if (!hasCurrentAdmin && currentAdminEmail) {
    rows.push([currentAdminEmail, 'Yönetici', 'admin', true, new Date().toISOString()]);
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
