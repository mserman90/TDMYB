import type { CmsNewsItem } from '../services/cmsService';
import type { ProvincePageOverride } from '../utils/permissions';

export const DEFAULT_PROVINCE_PROFILES: Record<string, ProvincePageOverride> = {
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
};

export const DEFAULT_PROVINCE_NEWS: CmsNewsItem[] = [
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
];
