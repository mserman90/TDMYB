import type { CmsNewsItem } from '../services/cmsService';
import type { ProvincePageOverride } from '../utils/permissions';

export const DEFAULT_PROVINCE_PROFILES: Record<string, ProvincePageOverride> = {
  diyarbakir: {
    logoUrl: 'https://diyarbakirmandabirligi.com.tr/wp-content/uploads/2026/06/logo.webp',
    heroImageUrl:
      'https://diyarbakirmandabirligi.com.tr/wp-content/uploads/2026/06/diyarbakir-manda-yetistiriciligi.webp',
    heroSubtitle:
      'İlimizde manda yetiştiriciliğini bilimsel yöntemlerle geliştiriyor, Anadolu mandamızı ıslah ediyor ve Diyarbakırlı üreticimizi destekliyoruz.',
    presidentName: 'Recep BİRTANE',
    presidentTitle: 'Diyarbakır DMYB Başkanı',
    presidentPhotoUrl:
      'https://diyarbakirmandabirligi.com.tr/wp-content/uploads/2026/06/recep-birtane.jpeg',
    presidentMessage:
      'Şeffaf, katılımcı ve üretici odaklı yönetim anlayışımızla; üyelerimizin haklarını koruyor, yerel manda ırkımızı bilimsel ıslah yöntemleriyle geleceğe taşıyor ve Diyarbakır’ın bereketli topraklarına değer katıyoruz.',
    missionText:
      'Yerel manda popülasyonumuzun genetik kalitesini korumak, verimliliğini artırmak ve kaliteli damızlık ihtiyacını karşılamak; üreticilerimize güncel yetiştiricilik teknikleri, sağlık yönetimi ve modern tesis kurulumları konusunda danışmanlık sunmak; manda sütü ve ürünlerinin katma değerini artırarak sürdürülebilir tarımı desteklemek.',
    visionText:
      'Diyarbakır ilimizde manda yetiştiriciliğini bilimsel ve modern yöntemlerle geliştirerek, bölgemizi Türkiye’nin manda sütü ve hayvancılık üslerinden biri haline getirmek; üreticilerimizin refah düzeyini sürdürülebilir bir çizgide yükseltmek.',
    instagramUrl: 'https://www.instagram.com/diyarbakirdmyb/',
    address: 'Şeyh Şamil Mah. 500/1 Sk. Azel Plaza No: 6/3 İçkapı No: 48 Bağlar/Diyarbakır',
    contact: '0533 035 16 48 - 0535 543 74 90 - 0530 244 95 73',
    kepAddress: 'diyarbakirili@hs06.kep.tr',
    websiteUrl: 'https://diyarbakirmandabirligi.com.tr/',
    boardMembers: [
      { name: 'Recep BİRTANE', role: 'Birlik Başkanı' },
      { name: 'Mehmet Şerif AKBURAK', role: 'Başkan Yardımcısı' },
      { name: 'Zülküf VARLIK', role: 'Muhasip Üye' },
      { name: 'Ramazan BİTKİN', role: 'Yönetim Kurulu Üyesi' },
      { name: 'Mehmet Sait TUNCAY', role: 'Yönetim Kurulu Üyesi' },
    ],
    supervisoryMembers: [
      { name: 'Azat EFE', role: 'Denetim Kurulu Üyesi' },
      { name: 'Yunus ENİYİ', role: 'Denetim Kurulu Üyesi' },
    ],
    activities: [
      {
        title: 'Damızlık Islahı ve Kayıt Sistemi',
        desc: 'Soy kütüğü oluşturma, verim kayıtları tutma ve üstün nitelikli damızlık seçimi.',
      },
      {
        title: 'Teknik Danışmanlık ve Eğitim',
        desc: 'Besleme, sürü yönetimi, ahır hijyeni ve manda sağlığı konularında saha desteği.',
      },
      {
        title: 'Destekleme Süreçlerinin Takibi',
        desc: 'Devlet destekleri ve sübvansiyonlu kredi başvuru süreçlerinde rehberlik.',
      },
      {
        title: 'Pazar ve Ürün Geliştirme',
        desc: 'Manda sütü, yoğurdu ve kaymağının markalaşması ve pazar payının artırılması.',
      },
      {
        title: 'İş Birliği ve Projeler',
        desc: 'Bakanlık, Dicle Üniversitesi, GAPUTAEM ve yerel yönetimlerle kalkınma projeleri.',
      },
      {
        title: 'Manda Irkının Korunması',
        desc: 'Yerel manda gen kaynağının korunması ve sektörün sürdürülebilirliğinin sağlanması.',
      },
    ],
    projects: [
      {
        title: 'Halk Elinde Anadolu Mandası Islahı',
        partner: 'TARIM VE ORMAN BAKANLIĞI',
        desc: 'Günlük/haftalık süt verimi ölçümleri, doğum ağırlığı ve büyüme endeksi takibiyle bilimsel ıslah çalışmaları.',
      },
      {
        title: 'Suni Tohumlama ve Genetik İlerleme',
        partner: 'DİCLE ÜNİV. & GAPUTAEM',
        desc: 'Yüksek süt verimli Anadolu Mandası boğalarının spermaları ile akrabalı yetiştirmenin önlenmesi ve verim artışı.',
      },
      {
        title: 'Bilimsel Islah ve Dijital Veri Kayıt Sistemi',
        partner: 'TAGEM & BİRLİK',
        desc: 'Malak doğum ağırlıkları, büyüme endeksleri ve süt verimlerinin dijital veri tabanına kaydedilmesi.',
      },
      {
        title: 'Düve Manda İstasyonu Projesi',
        partner: 'BAKANLIK & ZİRAAT BANKASI',
        desc: '2018 yılında 153 baş kapasiteyle kurulan ve 300’e yakın manda varlığına ulaşan gebe düve yetiştirme istasyonu.',
      },
    ],
    faqs: [
      {
        q: 'Diyarbakır’ın Türkiye genelindeki manda varlığı sırası nedir?',
        a: 'Diyarbakır, manda varlığı ve popülasyonu bakımından Türkiye’nin önde gelen illerinden biridir; manda yetiştiriciliği ilimizin önemli bir ekonomik simgesi haline gelmiştir.',
      },
      {
        q: 'Manda ürünlerinin (süt, kaymak, et) özellikleri nelerdir?',
        a: 'Manda sütü yüksek yağ oranına ve yoğun bir kıvama sahiptir; bu da manda kaymağını ve yoğurdunu benzersiz kılar. Manda eti ise yüksek protein ve kalsiyum değerlerine sahip besleyici bir protein kaynağıdır.',
      },
      {
        q: 'Manda Islah Projesi nedir ve yetiştiricilere ne fayda sağlar?',
        a: 'Birliğimiz tarafından yürütülen ıslah projesi kapsamında mandaların günlük ve haftalık süt verimleri ile kilo artışları bilimsel olarak kayıt altına alınır; damızlık seçimi verilerle yapılarak süt ve et kalitesi artırılır.',
      },
      {
        q: 'Yetiştiriciler için hangi devlet destekleri ve finansal kolaylıklar mevcuttur?',
        a: 'Tarım ve Orman Bakanlığı tarafından sağlanan dönemsel desteklerin yanı sıra Ziraat Bankası tarafından manda yetiştiricilerine özel düşük faizli ve sübvansiyonlu krediler sunulmaktadır.',
      },
      {
        q: 'Düve Manda İstasyonu projenizin kapasitesi nedir?',
        a: '2018 yılında Tarım Bakanlığı desteğiyle 153 baş kapasiteyle kurulan Düve Manda İstasyonumuz, başarılı çalışmalarla kapasitesini artırarak 300’e yakın manda varlığına ulaşmıştır. İstasyonda küçük malaklar alınıp gebe düve haline getirilerek sektöre kazandırılmaktadır.',
      },
      {
        q: 'Diyarbakır DMYB iletişim ve KEP bilgileri nelerdir?',
        a: 'Adres: Şeyh Şamil Mah. 500/1 Sk. Azel Plaza No: 6/3 İçkapı No: 48 Bağlar/Diyarbakır. Telefon: 0533 035 16 48 - 0535 543 74 90 - 0530 244 95 73 | KEP Adresi: diyarbakirili@hs06.kep.tr',
      },
    ],
    partnerLinks: [
      { name: 'Diyarbakır DMYB Resmi Sitesi', url: 'https://diyarbakirmandabirligi.com.tr/' },
      { name: 'Diyarbakır İl Tarım ve Orman Müd.', url: 'https://diyarbakir.tarimorman.gov.tr/' },
      { name: 'GAPUTAEM', url: 'https://arastirma.tarimorman.gov.tr/gaputaem' },
      { name: 'Tarım ve Orman Bakanlığı', url: 'https://www.tarimorman.gov.tr/' },
      { name: 'TAGEM', url: 'https://arastirma.tarimorman.gov.tr/tagem' },
    ],
  },
  sivas: {
    logoUrl:
      'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjHgbemdi5j0oNDHb3NizFbIPGDPtHTeqNF85MsGVeZzwaih7-WQ_nUCFoMm_0-D3O3y3ekGu5akBLk2MTec355MljT9WwOKgqIZTKu-1i-Z4JCvATJpe1g6UpX9AWeB6Vy3gA-6gzGyKjbnh-kcG_8QTfX1VmUUzErzs1i3bkawC8dL5bYFn7KhQDc3rc/s320/sonlogo.png',
    heroImageUrl:
      'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEg4kVPCpu6S7shyphenhyphenHxxoz9xZmXBicKRhU39D5i2OkEFHLW2KctnNNarA0x2b9v0BoHUh1cMhc8_pN2owhwyDfKxjwl-UZ5ZETG2v1QOdnIaYX4bSIqOmS3aBRqYielyLMOLtGei3Jq10hUgmXuhcl1h-XpYcCvK7IyNoFqg5zVv1O-v6fw/s1600/videosuda.gif',
    heroSubtitle:
      "Anadolu Mandası'nın gen kaynağını koruyor, ıslah ediyor ve Sivaslı üreticimizin değerine değer katıyoruz.",
    presidentName: 'Sabahattin ÇAYLAK',
    presidentTitle: 'Sivas DMYB Başkanı',
    presidentPhotoUrl:
      'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiA4RI8GpRpIOZfMgejleyAdw75IoQ-KiLxz4xNADWIYkqsKBJPwR3q5pVXrz95QxQ1UlCf4mSGotsHfzbcJqA9vF3dsQ2_jQifWa4zHkL5QUYAudCZvNcsjOVjaaeCurGZsjrAdQe7Szd5rgOOowUlysUEC8yUWS3vbuv7tK9PGLAo4JViOgrb6arTli8/s320/WhatsApp%20Image%202026-06-22%20at%2017.28.59.jpeg',
    presidentMessage:
      "İlimiz hayvancılığının sigortası olan Anadolu Mandası'nı korumak, geliştirmek ve Sivaslı yetiştiricimizin refahını artırmak en büyük gayemizdir. Sivas Merkez ve köyleri başta olmak üzere tüm bölgelerimizde sürdürülebilir bir üretim modeli ile geleceğe yürüyoruz.",
    missionText:
      'Sivas ve ilçelerindeki manda gen kaynaklarının korunması, soy kütüğü kayıtlarının yürütülmesi, ıslahı ve üreticimizin kârlılığının artırılması; yetiştiriciler için hibeler ve kalkınma projeleri üretilmesi.',
    visionText:
      'Bölgemizde üstün verimli damızlık mandalar yetiştirmek ve Sivas manda yoğurdu ile kaymağını marka haline getirmek.',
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
      {
        title: 'Halk Elinde Islah - Sivas',
        partner: 'TAGEM',
        desc: 'Sivas bölgesi Anadolu mandası verim artırma projesi.',
      },
      {
        title: 'Sivas Merkez Gen Kontrolü',
        partner: 'İL TARIM ORMAN MÜD.',
        desc: 'Örnek ıslah ve genetik koruma modeli.',
      },
      {
        title: 'Genetik Koruma Destekleri',
        partner: 'BAKANLIK',
        desc: 'Saf ırk özelliklerinin il genelinde korunması.',
      },
      {
        title: 'Süt İşleme Tesisi Vizyonu',
        partner: 'ORAN',
        desc: 'Katma değerli ürün geliştirme ve işleme tesisi çalışmaları.',
      },
    ],
    faqs: [
      {
        q: "Sivas DMYB'ye kimler üye olabilir?",
        a: 'Sivas il sınırları içerisinde ıslah amacı ile yetiştirilen manda türünden hayvana sahip olan, Bakanlıkça belirlenen asgari kapasiteye uygun işletmesi bulunan yetiştiricilerimiz üye olabilir.',
      },
      {
        q: 'Üyelik başvurusu nereye yapılır?',
        a: 'Üyelik başvurusu, Sivas Damızlık Manda Yetiştiricileri Birliği Yönetim Kurulu Başkanlığına (Merkez ofisimize) bizzat yazılı bir dilekçe ile yapılır.',
      },
      {
        q: 'Soy kütüğüne kayıtlı olmanın Sivaslı üreticiye avantajı nedir?',
        a: 'Soy kütüğüne kayıtlı mandalar ve yavruları için devlet desteklemeleri daha yüksek tutarlardan ödenir. Ayrıca örnek projelerimize dahil olma şansı artar.',
      },
      {
        q: 'Genel Kurul toplantıları ne sıklıkla yapılır?',
        a: 'Birliğimizin genel kurulları, seçimli olarak 4 yılda bir, mali genel kurul olarak ise 2 yılda bir Sivas merkezde toplanır.',
      },
    ],
    partnerLinks: [
      { name: 'Sivas İl Tarım ve Orman Müd.', url: 'https://sivas.tarimorman.gov.tr/' },
      { name: 'Tarım ve Orman Bakanlığı', url: 'https://www.tarimorman.gov.tr/' },
      { name: 'TAGEM', url: 'https://arastirma.tarimorman.gov.tr/tagem' },
    ],
  },
  tokat: {
    logoUrl:
      'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjHgbemdi5j0oNDHb3NizFbIPGDPtHTeqNF85MsGVeZzwaih7-WQ_nUCFoMm_0-D3O3y3ekGu5akBLk2MTec355MljT9WwOKgqIZTKu-1i-Z4JCvATJpe1g6UpX9AWeB6Vy3gA-6gzGyKjbnh-kcG_8QTfX1VmUUzErzs1i3bkawC8dL5bYFn7KhQDc3rc/s320/sonlogo.png',
    heroImageUrl:
      'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEg4kVPCpu6S7shyphenhyphenHxxoz9xZmXBicKRhU39D5i2OkEFHLW2KctnNNarA0x2b9v0BoHUh1cMhc8_pN2owhwyDfKxjwl-UZ5ZETG2v1QOdnIaYX4bSIqOmS3aBRqYielyLMOLtGei3Jq10hUgmXuhcl1h-XpYcCvK7IyNoFqg5zVv1O-v6fw/s1600/videosuda.gif',
    heroSubtitle:
      "Anadolu Mandası'nın gen kaynağını koruyor, ıslah ediyor ve Tokatlı üreticimizin değerine değer katıyoruz.",
    presidentName: 'Muzaffer KESER',
    presidentTitle: 'Tokat DMYB Başkanı',
    presidentPhotoUrl:
      'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEizrzG1Ze2uWwh7H3GeviQsRohFxNQtRjnOmytAfZSSo4cof7hamTLhyam9OtWw_CPlLc2ghqepRSNRtGmt3EyHoohxL1EAZ3RWLX2Ymsj5Y0yt4UWcvP0rn7YxOe4tbCrhhJLy3e8l4mpb1mngOHd0GKI10M4FGk6rjTCaAL-3atNCfA/s1600/PhotoshopExtension_Image%20(1).jpeg',
    presidentMessage:
      "İlimiz hayvancılığının sigortası olan Anadolu Mandası'nı korumak, geliştirmek ve Tokatlı yetiştiricimizin refahını artırmak en büyük gayemizdir. Pazar Çiftlik köyü başta olmak üzere tüm bölgelerimizde sürdürülebilir bir üretim modeli ile geleceğe yürüyoruz.",
    missionText:
      'Tokat ve ilçelerindeki manda gen kaynaklarının korunması, soy kütüğü kayıtlarının yürütülmesi, ıslahı ve üreticimizin kârlılığının artırılması; yetiştiriciler için hibeler ve kalkınma projeleri üretilmesi.',
    visionText:
      'Bölgemizde üstün verimli damızlık mandalar yetiştirmek ve Tokat mandasını marka haline getirmek.',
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
      {
        title: 'Halk Elinde Islah - Tokat',
        partner: 'TAGEM',
        desc: 'Tokat bölgesi Anadolu mandası verim artırma projesi.',
      },
      {
        title: 'Pazar Çiftlik Köyü Gen Merkezi',
        partner: 'İL TARIM ORMAN MÜD.',
        desc: 'Örnek köy ıslah ve koruma modeli.',
      },
      {
        title: 'Genetik Koruma Destekleri',
        partner: 'BAKANLIK',
        desc: 'Saf ırk özelliklerinin il genelinde korunması.',
      },
      {
        title: 'Süt İşleme Tesisi Vizyonu',
        partner: 'OKA',
        desc: 'Katma değerli ürün geliştirme çalışmaları.',
      },
    ],
    faqs: [
      {
        q: "Tokat DMYB'ye kimler üye olabilir?",
        a: 'Tokat il sınırları içerisinde ıslah amacı ile yetiştirilen manda türünden hayvana sahip olan, Bakanlıkça belirlenen asgari kapasiteye uygun işletmesi bulunan yetiştiricilerimiz üye olabilir.',
      },
      {
        q: 'Üyelik başvurusu nereye yapılır?',
        a: 'Üyelik başvurusu, Güneşli Mahallesindeki Tokat Damızlık Manda Yetiştiricileri Birliği Yönetim Kurulu Başkanlığına (Merkez ofisimize) bizzat yazılı bir dilekçe ile yapılır.',
      },
      {
        q: 'Soy kütüğüne kayıtlı olmanın Tokatlı üreticiye avantajı nedir?',
        a: 'Soy kütüğüne kayıtlı mandalar ve yavruları için devlet desteklemeleri daha yüksek tutarlardan ödenir. Ayrıca Pazar Çiftlik gibi örnek projelerimize dahil olma şansı artar.',
      },
      {
        q: 'Genel Kurul toplantıları ne sıklıkla yapılır?',
        a: 'Birliğimizin genel kurulları, seçimli olarak 4 yılda bir, mali genel kurul olarak ise 2 yılda bir Tokat merkezde toplanır.',
      },
    ],
    partnerLinks: [
      { name: 'Tokat İl Tarım ve Orman Müd.', url: 'https://tokat.tarimorman.gov.tr/' },
      { name: 'Tarım ve Orman Bakanlığı', url: 'https://www.tarimorman.gov.tr/' },
      { name: 'TAGEM', url: 'https://arastirma.tarimorman.gov.tr/tagem' },
    ],
  },
};

export const DEFAULT_PROVINCE_NEWS: CmsNewsItem[] = [
  {
    id: 'diyarbakir-news-1',
    title: '2. Diyarbakır Manda Yetiştiriciliği Sempozyumu Gerçekleştirildi',
    summary:
      'Diyarbakır İli Damızlık Manda Yetiştiricileri Birliği, Diyarbakır İl Tarım ve Orman Müdürlüğü, Dicle Üniversitesi Veteriner Fakültesi ve GAPUTAEM iş birliğiyle düzenlenen sempozyum yoğun katılımla tamamlandı.',
    content:
      'Diyarbakır İli Damızlık Manda Yetiştiricileri Birliği, Diyarbakır İl Tarım ve Orman Müdürlüğü, Dicle Üniversitesi Veteriner Fakültesi ve GAPUTAEM iş birliğiyle düzenlenen 2. Diyarbakır Manda Yetiştiriciliği Sempozyumu, 15 Nisan 2026 tarihinde GAP Uluslararası Tarımsal Araştırma ve Eğitim Merkezi Toplantı Salonu’nda (GAPUTAEM) yoğun bir katılımla gerçekleştirildi.\n\nSempozyum Başkanı ve Birlik Başkanımız Recep BİRTANE, İl Tarım ve Orman Müdürü Adil ALAN ile Dicle Üniversitesi Veteriner Fakültesi Dekanı Prof. Dr. Sadık YAYLA’nın açılış konuşmalarıyla başlayan etkinlikte; mandalarda suni tohumlama, gebelik ve doğum yönetimi, enfeksiyöz hastalıklar, güncel desteklemeler ve Halk Elinde Anadolu Mandası Islahı Projesi ele alındı.',
    category: 'Haber',
    imageUrl: 'https://diyarbakirmandabirligi.com.tr/wp-content/uploads/2026/06/sempozyum-3.webp',
    videoUrl: '',
    externalLink: 'https://diyarbakirmandabirligi.com.tr/manda-yetistiriciligi-sempozyumu/',
    featured: false,
    status: 'published',
    publishedAt: '2026-06-22T11:58:03+03:00',
    authorEmail: 'diyarbakirmanda.21@gmail.com',
    targetProvince: 'Diyarbakır',
  },
  {
    id: 'diyarbakir-news-2',
    title: '2026 Yılı Halk Elinde Manda Islahı Projesi Veri Girişleri ve İşletme Ziyaretleri Hakkında',
    summary:
      'Diyarbakır DMYB ve Tarım ve Orman Bakanlığı iş birliğiyle yürütülen Halk Elinde Manda Islahı Projesi kapsamında 2026 yılı saha çalışma takvimi, veri kayıtları ve küpe bildirim esasları paylaşıldı.',
    content:
      'Diyarbakır İli Damızlık Manda Yetiştiricileri Birliği ve Tarım ve Orman Bakanlığı iş birliğiyle yürütülmekte olan “Halk Elinde Manda Islahı Projesi” kapsamında 2026 yılı saha çalışma takvimi belirlenmiştir.\n\nProje teknik personeli tarafından gerçekleştirilecek işletme ziyaretlerinde yeni doğan malakların doğum ağırlıkları, büyüme endeksleri ve anaç mandaların günlük/haftalık süt verim ölçümleri dijital sisteme aktarılacak; yeni doğan malakların kulak küpesi bildirimlerinin yasal süresi içinde birliğe iletilmesi desteklemelerden tam yararlanmak için önem taşımaktadır.',
    category: 'Duyuru',
    imageUrl: 'https://diyarbakirmandabirligi.com.tr/wp-content/uploads/2026/06/malak-islah.webp',
    videoUrl: '',
    externalLink:
      'https://diyarbakirmandabirligi.com.tr/%f0%9f%93%a2-2026-yili-halk-elinde-manda-islahi-projesi-veri-girisleri-ve-isletme-ziyaretleri-hakkinda/',
    featured: false,
    status: 'published',
    publishedAt: '2026-06-22T14:49:22+03:00',
    authorEmail: 'diyarbakirmanda.21@gmail.com',
    targetProvince: 'Diyarbakır',
  },
  {
    id: 'diyarbakir-news-3',
    title: 'Suni Tohumlama ve Genetik İlerleme Projesi',
    summary:
      'Yüksek süt verimine sahip Anadolu Mandası ırkı boğaların spermaları ile suni tohumlama yaygınlaştırılarak akrabalı yetiştirmenin önüne geçilmesi ve sürü verimliliğinin artırılması hedefleniyor.',
    content:
      'Yüksek süt verimine sahip Anadolu Mandası ırkı boğaların spermaları ile suni tohumlama yaygınlaştırılır. Proje ile akrabalı yetiştirmenin önüne geçilmesi ve sürü verimliliğinin %25 oranında artırılması hedeflenmektedir.',
    category: 'Haber',
    imageUrl: 'https://diyarbakirmandabirligi.com.tr/wp-content/uploads/2026/06/malaklar.webp',
    videoUrl: '',
    externalLink: 'https://diyarbakirmandabirligi.com.tr/suni-tohumlama-ve-genetik-ilerleme/',
    featured: false,
    status: 'published',
    publishedAt: '2026-06-22T14:46:40+03:00',
    authorEmail: 'diyarbakirmanda.21@gmail.com',
    targetProvince: 'Diyarbakır',
  },
  {
    id: 'diyarbakir-news-4',
    title: 'Bilimsel Islah ve Dijital Veri Kayıt Sistemi Projesi',
    summary:
      'Birliğe bağlı işletmelerde günlük/haftalık süt ölçümleri ile malak doğum ağırlıkları ve büyüme endeksleri dijital veri tabanına kaydedilerek yüksek verimli damızlık hatlar belirleniyor.',
    content:
      'Geleneksel gözleme dayalı damızlık seçimi yerine, birliğe bağlı işletmelerde günlük ve haftalık süt ölçümleri yapılır. Malakların doğum ağırlıkları ve büyüme endeksleri dijital veri tabanına kaydedilerek yüksek verimli soy hatları (damızlıklar) belirlenir.',
    category: 'Haber',
    imageUrl: 'https://diyarbakirmandabirligi.com.tr/wp-content/uploads/2026/06/malak-islah.webp',
    videoUrl: '',
    externalLink:
      'https://diyarbakirmandabirligi.com.tr/bilimsel-islah-ve-dijital-veri-kayit-sistemi-projesi/',
    featured: false,
    status: 'published',
    publishedAt: '2026-06-22T14:38:45+03:00',
    authorEmail: 'diyarbakirmanda.21@gmail.com',
    targetProvince: 'Diyarbakır',
  },
  {
    id: 'sivas-news-1',
    title: 'Islah Çalışmaları Süt ve Canlı Ağırlıkta Önemli Artış Sağladı',
    summary:
      '“Halk Elinde Anadolu Mandası Islahı Projesi” ve Birliğimizin sahadaki çalışmaları sayesinde Sivas’ta Anadolu mandasının süt verimi ile doğum ve canlı ağırlık artışında kayda değer iyileşmeler yakalandı.',
    content:
      'Sivas’ta uzun süredir devam eden “Halk Elinde Anadolu Mandası Islahı Projesi”, Anadolu mandasının genetik özelliklerinin korunması ve verimin artırılması açısından somut sonuçlar üretmeye devam ediyor. Proje yürütücüleri süt veriminde yaklaşık yüzde 40 artış sağlandığını, doğum ağırlığında ise yaklaşık yüzde 50’lik bir artışa ulaşıldığını belirtiyor. Yıllık tartımlarla takip edilen canlı ağırlık artışında da yaklaşık yüzde 40 seviyesinde iyileşme tespit edildi.\n\nSivas İli Damızlık Manda Yetiştiricileri Birliği, il genelinde yürüttüğü kayıt ve küpeleme, verim kontrolleri ve damızlık temini faaliyetleriyle ıslah programının sahadaki etkisini artırıyor.',
    category: 'Haber',
    imageUrl:
      'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjYJrZV4Vvbcv0QoZ06OE0WnGXThSD8DEBESuv9c5J-R3uc3hXbV7Hv8EEIT2ijS75CbvDqFYDx42FplyRV2kGjGaaCQMhaASFYRsUIS6G6cPf-AWAJ1MGYUbPnqclrzQhi9Ec5L3oLj12Vfym2aPEfmSsusb9egdmAiUBrraUGmi8N6yQfqiA0tCyp57U/s320/manda-islah-yeni1-3dfVg4cBLU.jpg',
    videoUrl: '',
    externalLink:
      'https://www.sivasmandabirligi.org.tr/2026/06/islah-calsmalar-sut-ve-canl-agrlkta.html',
    featured: false,
    status: 'published',
    publishedAt: '2026-06-17T23:04:56.613+03:00',
    authorEmail: 'sivasmanda5858@gmail.com',
    targetProvince: 'Sivas',
  },
  {
    id: 'sivas-news-2',
    title: 'Anadolu Mandaları Birliğimiz Ortaklığında Yetiştiricilerimize Teslim Edildi',
    summary:
      'Sivas İli Damızlık Manda Yetiştiricileri Birliği ortaklığında yürütülen proje kapsamında 7 ilçedeki 160 işletmede toplam 1146 baş Anadolu mandasıyla ıslah ve verim artışı çalışmaları sürüyor.',
    content:
      'Sivas İl Tarım ve Orman Müdürlüğü koordinasyonunda, Sivas İli Damızlık Manda Yetiştiricileri Birliği ortaklığında yürütülen proje kapsamında Anadolu mandalarının yetiştiricilere teslimi tamamlandı.\n\nProje ile Akıncılar, Suşehri, Zara, Yıldızeli, Altınyayla, Gemerek ve diğer ilçelerimizde manda yetiştiriciliği yapan 160 işletmede toplam 1146 baş Anadolu mandası ile ıslah, soy kütüğü kayıtları, saha ziyaretleri ve eğitim çalışmaları sürdürülüyor.',
    category: 'Haber',
    imageUrl:
      'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEg9dtVOVTb-FSBEDdlErRn83KG2qsXffGHLezMHj-8dHpcjQRgLFPWUKi82Enlq6tdHYrc1czHRNmHxH9fTnFaB7abfntiNfm808mM_U2TTtqneS5xRoap6YEkZwQJRcCKDiaXH7K0pArixp4mw-kgH0Y0Q-EYZ6n-JFGzEukVu3_Zj6Ohj72CWo-LfalQ/s320/IMG_7387.jpg',
    videoUrl: '',
    externalLink:
      'https://www.sivasmandabirligi.org.tr/2026/06/anadolu-mandalar-birligimiz-ortaklgnda.html',
    featured: false,
    status: 'published',
    publishedAt: '2026-06-17T22:59:37.269+03:00',
    authorEmail: 'sivasmanda5858@gmail.com',
    targetProvince: 'Sivas',
  },
  {
    id: 'sivas-news-3',
    title: 'Sivas’ta Anadolu Mandası Varlığı 9 Yılda 4 Kat Arttı',
    summary:
      'Sivas’ta yürütülen “Halk Elinde Anadolu Mandası Islahı Projesi” ile manda sayısı 9 yılda yaklaşık 1500 baştan 6000 başa yükselirken, süt ve canlı ağırlık veriminde de kayda değer artışlar sağlandı.',
    content:
      'Sivas İli Damızlık Manda Yetiştiricileri Birliği’nin paydaşı olduğu “Halk Elinde Anadolu Mandası Islahı Projesi” ile ilimizdeki manda yetiştiriciliği güçlenmeye devam ediyor. Tarım ve Orman Bakanlığı birimleri, TAGEM ve üniversite iş birliğiyle yürütülen proje kapsamında Sivas’ta manda varlığı 9 yıllık dönemde yaklaşık 1500 baştan 6000 başa çıkarak 4 kat artış gösterdi.',
    category: 'Haber',
    imageUrl:
      'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEi1ZHuwlMDS0Yy08YVoamza9RDJ9wPwYUtqLgGXC0C6LhU9x_WuER4s7iAYxYuVtpiQFdmYTp71-ybAq9KvB5eArQBLwu-xIixjVw8n0ZgdC_F8kXbIdz8q1OTl8MuvcvB2SlGv_dkj2fwdbdhspTUoUCDVOe6EZd_xpQu_oVeAu8fx0j8Gq-zhlsHCG0c/s320/IMG_7442.jpg',
    videoUrl: '',
    externalLink:
      'https://www.sivasmandabirligi.org.tr/2026/06/sivasta-anadolu-mandas-varlg-9-ylda-4.html',
    featured: false,
    status: 'published',
    publishedAt: '2026-06-17T22:58:25.191+03:00',
    authorEmail: 'sivasmanda5858@gmail.com',
    targetProvince: 'Sivas',
  },
  {
    id: 'tokat-news-1',
    title: 'Tokat’ta Manda Yetiştiriciliği: Birlikten ne bekliyorsunuz?',
    summary:
      'Tokat’ta manda bakan 75 üreticiyle yüz yüze yapılan saha araştırması; işletme profili, süt verimi, pazarlama ve birlikten beklentileri ortaya koyuyor.',
    content:
      'Tokat, manda yetiştiriciliği açısından Türkiye’nin öne çıkan illerinden biri; manda sayısında Samsun, İstanbul ve Diyarbakır’dan sonra dördüncü sırada. Tokat Damızlık Manda Yetiştiricileri Birliği’ne kayıtlı üreticiler arasında yapılan saha çalışması; veterinerlik ve sağlık hizmetleri, pazarlama desteği, genetik ıslah, eğitim ve finansman konularında güçlü beklentiyi ortaya koyuyor.',
    category: 'Haber',
    imageUrl:
      'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiro-t46W-N8nSlJIjBCywaZ3cqz902BDuze1U7loOS-bVie1ynW0bg_dDtT4PApzZGAjzdi1ZsM1HxfDGwqTdODc7Hj5VPTk-ayE0V8D6tIhBjragIqGdvuixbjoaKN0YqZiQGqydfeHKPKBHXJfY4gXgtwBI6QuiwqmU2AeAbVPFVWpC-5hdd4a67Qz8i/s320/1%20(6).jpg',
    videoUrl: '',
    externalLink:
      'https://www.tokatmandabirligi.org.tr/2026/06/tokatta-manda-yetistiriciligi-birlikten.html',
    featured: false,
    status: 'published',
    publishedAt: '2026-06-15T23:46:38.577+03:00',
    authorEmail: 'tokatmandabirlik@outlook.com',
    targetProvince: 'Tokat',
  },
  {
    id: 'tokat-news-2',
    title: 'Tokat için mandacılıkta sürdürülebilirlik yol haritası',
    summary:
      '2026–2035 perspektifiyle Tokat’ta kayıt tutma, sigorta, genetik ıslah, süt toplama merkezi ve markalaşma adımlarını kapsayan stratejik yol haritası.',
    content:
      'Tokat için mandacılıkta sürdürülebilirlik yol haritası; küçük aile işletmelerinin kayıtlı, sigortalı ve pazara entegre bir modele taşınmasını, manda başı süt veriminin artırılmasını, Kazova ve Pazar çevresinde süt toplama ile soğuk zincir altyapısının güçlendirilmesini hedefliyor.',
    category: 'Haber',
    imageUrl:
      'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEinB0PM8DUJ4pTSVgOtcvUSToCjgIh4lJ1UGgIf2proEciR-kEY6e33fasTLg6kGcbDrcFNKuozieDqos4XpIeNL-6eZYD3Up_KladXvt9CGJeVKs9r8hEpqydGXxlhUS8YkiCKhrqzwa2U8L-MooksoTqVIEs_iA0QohyQWPghgK1Qt0wpyJ17-aCyahUu/s320/800X1-Kosgeb638004813922390856.jpg',
    videoUrl: '',
    externalLink:
      'https://www.tokatmandabirligi.org.tr/2026/06/tokat-icin-mandaclkta-surdurulebilirlik.html',
    featured: false,
    status: 'published',
    publishedAt: '2026-06-15T23:34:12.610+03:00',
    authorEmail: 'tokatmandabirlik@outlook.com',
    targetProvince: 'Tokat',
  },
  {
    id: 'tokat-news-3',
    title: 'Neden Birliğe Üye Olmalıyım?',
    summary:
      'Tokat’ta mandacılığın gücü: Pazarlama desteği, veterinerlik hizmetleri, genetik ıslah, eğitim ve finansal imkanlar için birlik çatısı altında örgütlenme.',
    content:
      'Tokat Damızlık Manda Yetiştiricileri Birliği; Anadolu mandasını korumak, geliştirmek ve yetiştiricimizin refahını artırmak için kurulmuş resmi bir üretici örgütüdür. Üyelerimize toplu pazarlama, sürü sağlığı, ıslah projeleri ve devlet destekleri rehberliği alanlarında destek sunuyoruz.',
    category: 'Duyuru',
    imageUrl:
      'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiuPr2xo_kZuclAuf79vq0ihVXy8krAMpyCBlLOUycbH_x0joZ7SL-32cxXQEGE2lulXFRImBEGEiniho1V3ymGzqrl2BPlT2sx41gBWl41v27oqw0DeoUIJY7A0SwG87OofDKaCdQzqMSvhdRcsS8-LQPJb6HKpe1nhBjxO6KrUTxR-nyLhANUeyB1TiZ0/s320/1%20i%C3%A7erik).jpg',
    videoUrl: '',
    externalLink:
      'https://www.tokatmandabirligi.org.tr/2026/06/neden-birlige-uye-olmalym.html',
    featured: false,
    status: 'published',
    publishedAt: '2026-06-15T23:15:06.156+03:00',
    authorEmail: 'tokatmandabirlik@outlook.com',
    targetProvince: 'Tokat',
  },
  {
    id: 'tokat-news-4',
    title: 'Tokat’tan Dubai’ye Uzanan Bir Lezzet Yolculuğu: Manda Yoğurduyla Gelen Bir Başarı Öyküsü',
    summary:
      'Tokat’ın Pazar ilçesi Çiftlik köyünden doğan Kazova manda yoğurdu, KOSGEB destekleri ve soğuk zincir yatırımlarıyla ihracat başarısına dönüştü.',
    content:
      'Tokat’ın Kazova ovasında ve Pazar ilçesi Çiftlik köyünde üretilen manda yoğurdu; yüksek yağ ve kuru madde oranı, standart hijyen ve soğuk zincir altyapısıyla yurt dışı pazarlara ve Dubai raflarına uzanan bir başarı öyküsüne dönüştü.',
    category: 'Haber',
    imageUrl:
      'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjNLV2zUpvC0OvmaVqTIV2nKqmkNQdNnCceQhDZvnyOg8YHjCuov-nDlEqRV1IEnlytydwpzlAzHnFNeCPORrf2QdtKBj6QahLaR4Fo0bWHtBPlHBI8CKG4bRpHE10fwrjJJt6ha6oXKSblmPzw85GsTrjUcvlzs5UwTu_dl1xONefu4SEaaHSGbhYNXHul/s320/arkaplan.jpg',
    videoUrl: '',
    externalLink:
      'https://www.tokatmandabirligi.org.tr/2026/06/tokattan-dubaiye-uzanan-bir-lezzet.html',
    featured: false,
    status: 'published',
    publishedAt: '2026-06-12T23:07:18.672+03:00',
    authorEmail: 'tokatmandabirlik@outlook.com',
    targetProvince: 'Tokat',
  },
];
