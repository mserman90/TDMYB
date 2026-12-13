# TDMYMB Google Altyapılı İçerik Yönetim Sistemi (CMS) Kurulum Rehberi

Bu sistem, **hiçbir ücretli sunucu veya kodlama bilgisi gerektirmeden** tamamen ücretsiz Google altyapısı üzerinde çalışır:

- **Google Hesabı ile Giriş (Google Identity Services):** Yalnızca yetkili listesinde bulunan Google hesapları yönetim paneline (`#admin`) giriş yapabilir.
- **Google E-Tablolar (Google Sheets):** Tüm site metinleri, haber/duyurular, üye il birlikleri ve yetkili kullanıcı listesi burada tutulur.
- **Google Drive (`TDMYMB_Medya_Arsivi`):** Yönetim panelinden seçilen fotoğraf ve videolar otomatik olarak bu klasöre yüklenir ve siteye bağlanır.
- **Google Formlar (`TDMYMB Hızlı Haber ve Duyuru Giriş Formu`):** Yetkililer bilgisayardan veya telefondan Google Form doldurarak doğrudan siteye haber, görsel ve video ekleyebilir.

---

## Adım 1: Google E-Tablo ve Apps Script Arka Ucunu Kurma (2 Dakika)

1. Google Drive’da yeni bir **Google E-Tablo** oluşturun (ör. `TDMYMB_CMS_Veritabani`).
2. Üst menüden **Uzantılar > Apps Komut Dosyası** (`Extensions > Apps Script`) menüsüne tıklayın.
3. Açılan kod editöründeki mevcut satırları silin ve bu depodaki [`google-apps-script/Code.gs`](../google-apps-script/Code.gs) dosyasının tüm içeriğini yapıştırıp **Kaydet** (`Ctrl+S`) simgesine tıklayın.
4. Üst araç çubuğundaki fonksiyon seçicisinden **`setupTDMYMBCMS`** fonksiyonunu seçip **Çalıştır** (`Run`) butonuna basın.
   - İlk çalıştırmada Google sizden E-Tablo, Drive ve Form oluşturma izni isteyecektir: **İzinleri incele > Gelişmiş > ... (güvenli değil) sayfasına git > İzin ver** adımlarını onaylayın.
   - Bu işlem otomatik olarak:
     - 5 veritabanı sekmesini (`Site_Icerik`, `Haberler_Duyurular`, `Uye_Birlikler`, `Yetkili_Kullanicilar`, `Ayarlar`),
     - Herkese görüntüleme izinli **`TDMYMB_Medya_Arsivi`** Google Drive klasörünü,
     - Otomatik tetikleyicili **`TDMYMB Hızlı Haber ve Duyuru Giriş Formu`**nu oluşturur ve sizin Google e-posta adresinizi ilk tam yönetici (`admin`) olarak ekler.
5. Sağ üstten **Dağıt > Yeni dağıtım** (`Deploy > New deployment`) seçeneğine tıklayın:
   - Tür seçimi (dişli ikonu): **Web uygulaması** (`Web app`)
   - Yürütme şekli (`Execute as`): **Ben** (`Me`)
   - Erişimi olanlar (`Who has access`): **Herkes** (`Anyone`) *(Yetkili işlemleri token ile ayrıca doğrulanır)*
   - **Dağıt** butonuna basın ve üretilen **Web uygulaması URL’sini** (`https://script.google.com/macros/s/.../exec`) kopyalayın.

---

## Adım 2: Google Hesabı ile Giriş İçin OAuth Client ID Alma (2 Dakika)

1. [Google Cloud Console](https://console.cloud.google.com/) adresine gidin ve yeni bir proje oluşturun (ör. `TDMYMB-CMS`).
2. **APIs & Services > OAuth consent screen** bölümünden:
   - User Type: **External** seçin, uygulama adını `TDMYMB CMS` yazıp kaydedin.
3. **APIs & Services > Credentials > + CREATE CREDENTIALS > OAuth client ID** yolunu izleyin:
   - Application type: **Web application**
   - **Authorized JavaScript origins** kısmına sitenizin adresini ekleyin:
     - `https://mserman90.github.io`
     - (Yerel test için: `http://localhost:3000`)
   - Oluşturulan **Client ID** (`...apps.googleusercontent.com`) değerini kopyalayın.

---

## Adım 3: Siteye Bağlama ve Yayınlama

1. Sitenizin altındaki **Yetkili Girişi (Google CMS)** butonuna tıklayın (veya adresin sonuna `#admin` ekleyin: `https://mserman90.github.io/TDMYB/#admin`).
2. **Google Altyapı Bağlantı Ayarları** kutusuna:
   - Apps Script Web Uygulaması URL’sini,
   - Google OAuth 2.0 Client ID’yi yapıştırıp **Bağlantı Ayarlarını Kaydet** butonuna basın.
3. Sol kutuda beliren **Google ile Oturum Aç** butonuna basarak giriş yapın.
4. Tüm ziyaretçilerin canlı verileri görebilmesi için yönetim panelindeki **Bağlantı & Dışa Aktar** sekmesinden hazır verilen `DEFAULT_CMS_CONFIG` kodunu kopyalayıp [`src/config/cmsConfig.ts`](../src/config/cmsConfig.ts) dosyasına yapıştırarak GitHub’a gönderin.

---

## Günlük Kullanım (Kodlama Gerektirmeyen Yönetim)

- **Haber, Duyuru, Fotoğraf ve Video Ekleme:**
  - Yönetim panelindeki **Haber, Duyuru & Medya** sekmesinden doğrudan fotoğraf/video seçerek Google Drive’a yükleyebilir veya YouTube/Drive video bağlantısı ekleyebilirsiniz.
  - Alternatif olarak panelin üstündeki **Google Form Hızlı Giriş** linkini editörlerle paylaşarak telefondan Google Form doldurur gibi haber girilmesini sağlayabilirsiniz.
- **Tüm Site Metinlerini ve Görselleri Değiştirme:**
  - **Tüm Site İçerikleri** sekmesinden logo, arka plan, genel başkan mesajı/fotoğrafı, kurumsal yazılar, faaliyetler, yönetim kurulu, SSS ve iletişim bilgilerini Türkçe ve İngilizce olarak düzenleyip tek tıkla yayınlayabilirsiniz.
- **Yeni Yetkili Ekleme:**
  - **Yetkili Kullanıcılar** sekmesinden kurum çalışanlarının `@gmail.com` veya Google Workspace e-posta adreslerini `Editör` veya `Tam Yönetici` olarak ekleyip kaldırabilirsiniz.
