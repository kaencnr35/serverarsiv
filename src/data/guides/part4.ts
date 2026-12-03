import { GuideItem } from '@/types/server';

export const GUIDES_PART_4: GuideItem[] = [
  {
    id: 'guide-30',
    slug: 'silahlar-ve-zirhlar-gelisim-rehberi',
    title: 'Silahlar ve Zırhlar Gelişim Rehberi (Dolunay’dan Kyanit ve Yılan Serisine)',
    category: 'Ekipman & İtem Rehberi',
    difficulty: 'Orta',
    readTime: '6 dk okuma',
    updatedLabel: 'Güncel Kılavuz',
    summary:
      'Kılıç, Çift El, Bıçak, Çan ve Pençe silah ağaçları ile Savaşçı, Ninja, Sura, Şaman ve Lycan zırhlarının 1. seviyeden Kyanit ve Yılan serisine kadar tam dönüşüm haritası.',
    tags: ['Silahlar', 'Zırhlar', 'Kyanit', 'Zodyak', 'Yılan Serisi'],
    highlights: [
      '30 seviye Ortalama Zararlı silahlar (Dolunay, KDP, SYH, Antik Çan) düşük seviye farmda 65 silahlarından daha etkilidir.',
      'Beta sonrası Zodyak, Kyanit ve Yohara Yılan serileri oyunun en üst seviye hasar ve savunma katmanını oluşturur.',
    ],
    sections: [
      {
        heading: 'Sınıflara Göre Silah Gelişim Çizgisi',
        paragraphs: [
          'Kasılma döneminde yüksek Ortalama Zararlı 30 ve 75 seviye silahlar tercih edilirken, PvP ve son aşama içeriklerde 65 → 90/105 dönüşümler ile Zodyak, Kyanit ve Yılan silahlarına geçilir:',
        ],
        table: {
          headers: ['Kategori', 'Erken Farm (30–75 Lv)', 'PvP / Orta Dönüşüm (65–105 Lv)', 'İleri Seviye (105–120+ Lv)'],
          rows: [
            ['Tek El Kılıç', 'Dolunay Kılıcı → Zehir / Aslan Kılıcı', 'Muharebe / Hortlak → Triton / Kutsal / Runik', 'Zodyak Kılıcı → Kyanit → Yılan Kılıcı'],
            ['Çift El Pala', 'Kırmızı Demir Pala (KDP) → Kin Kılıcı', 'Partizan / Yarı İnsan → Sarı Ejderha Katleden / Güneş', 'Zodyak Orağı → Kyanit Pala → Yılan Büyük Kılıcı'],
            ['Bıçak & Yay', 'Siyah Yaprak Hançer → Şeytan Kanadı Çakram / Havalı Yay', 'Ejderha Bıçağı → Ruhsuz / Beş Element Kılıcı', 'Zodyak Hançer/Yay → Kyanit → Yılan Hançer/Yay'],
            ['Çan & Yelpaze', 'Antik Çan → Orkide Çan', 'Cennet ve Dünya Çanı → Ejder Çenesi / İblis', 'Zodyak Çan/Yelpaze → Kyanit → Yılan Serisi'],
            ['Lycan Pençesi', 'Anka Kuşu Şişi → Çelik Pençe', 'Diken Pençesi → Griffon / Ejderha Hükümdarı', 'Zodyak Pençesi → Kyanit Pençe → Yılan Pençesi'],
          ],
        },
      },
      {
        heading: 'Sınıf Zırhları Dönüşüm Aşamaları',
        paragraphs: [
          '66–70 seviye klasik çelik zırhlar (Siyah Çelik, Siyah Rüzgar Takımı, Kara Büyü Plaka, Siyah Elbise) sırasıyla 80–90 seviye Mavi Çelik / Aura Taş / Ejder Süvari zırhlarına, ardından 105 seviye Şeytan Boynuzu / Kutup Işığı / Kül Yağmuru aşamasına ve nihai olarak Zodyak, Kyanit ile Yohara’daki Yılan Mantosu / Oniks / Akik zırhlarına yükselir.',
        ],
      },
    ],
  },
  {
    id: 'guide-31',
    slug: 'takilar-kalkanlar-kasklar-kemerler-ve-ayakkabilar',
    title: 'Takılar, Kalkanlar, Kasklar, Kemerler, Ayakkabılar ve Eldivenler Rehberi',
    category: 'Ekipman & İtem Rehberi',
    difficulty: 'Orta',
    readTime: '6 dk okuma',
    updatedLabel: 'Güncel Kılavuz',
    summary:
      'Abanoz ve Cennetin Gözü’nden Yakut/Safir ve Jediti serisine takılar; 61 sınıf kalkanları ve Titan; 100 Dragon/Zodyak/Yılan kasklar; Ateş/Okyanus ayakkabıları ve Yohara eldivenleri.',
    tags: ['Takılar', 'Kalkanlar', 'Kasklar', 'Kemerler', 'Ayakkabılar', 'Eldivenler'],
    highlights: [
      'Cennetin Gözü Bilezik ve Kolye sundukları Kritik/Delici oranıyla oyunun neredeyse her aşamasında değerini korur.',
      'PvE için Ateş Ayakkabısı (Canavar), PvP için Okyanus Ayakkabısı (Beceri Savunması) standart tercihtir.',
    ],
    sections: [
      {
        heading: 'Takı, Kask, Kalkan, Kemer ve Ayakkabı Özeti',
        paragraphs: [
          'Doğru aksesuar seçimi yalnızca ham savunmayı değil, Canavarlara Karşı Güç ve Beceri Savunması gibi gizli çarpanları da belirler:',
        ],
        table: {
          headers: ['Ekipman Türü', 'Erken – Orta Oyun', 'İleri Seviye / End-Game'],
          rows: [
            ['Küpe', 'Abanoz Küpe (STR+HP), Cennetin Gözü (INT+Kritik)', 'Yakut / Zümrüt / Safir Küpe → Güneş/Sis/Gece/Duman Jediti'],
            ['Kolye & Bilezik', 'Gümüş/Beyaz Altın → Cennetin Gözü Kolye & Bilezik', 'Ruh Kristali, Yakut, Grena, Turmalin, Safir, Jediti Serisi'],
            ['Kalkan', 'Beşgen / Siyah Yuvarlak → 61 Lv (Şahin, Aslan Ağzı, Kaplan, Ejderha)', 'Titan Kalkanı (Beceri Direnci) → Üç İmparator / Lanetlenme Kalkanı'],
            ['Kask & Başlık', 'Demir Kask / Kale Kask → 60 Lv Korku Maskesi / Kardinal', '100 Lv Dragon/Ejderha Kasklar → Zodyak & Yılan Başlığı'],
            ['Ayakkabı', 'Deri Çizme → Anka / Mest Eden → Kirin / Yalıçapkını', 'Ateş Ayakkabısı (PvE), Okyanus Ayakkabısı (PvP), Ay Işığı Çizmesi'],
            ['Kemer & Eldiven', 'Keten / Deri Kemer → Ruh / Bilgeliğin Kemeri', 'Sınıf Kemerleri, Titan Kemer + Yohara Güç/Zırh/Yılan Eldivenleri'],
          ],
        },
      },
    ],
  },
  {
    id: 'guide-32',
    slug: 'temel-meslekler-ve-yan-beceriler-rehberi',
    title: 'Temel Meslekler ve Yan Beceriler: Madencilik, Dönüşüm, Binicilik, Liderlik, Lisan',
    category: 'Meslek & Yan Beceriler',
    difficulty: 'Başlangıç',
    readTime: '6 dk okuma',
    updatedLabel: 'Güncel Kılavuz',
    summary:
      'Deokbae’den kazma alıp cevher işleme, Dönüşüm becerisini 5 saniyeden 35 dakikaya çıkarma, At seviyeleri (Normal/Zırhlı/Askeri), Liderlik P rolleri ve Krallık Lisanları.',
    tags: ['Madencilik', 'Dönüşüm', 'Binicilik', 'Liderlik', 'Lisanlar'],
    highlights: [
      'Dönüşüm becerisi Perfect (P) seviyesine ulaştığında canavar formunda kalma süresi 5 saniyeden 35 dakikaya çıkar.',
      'Lisan kitapları yalnızca karşı krallığın yazdıklarını anlamanızı sağlar; iki yönlü iletişim için Lisan Yüzüğü gerekir.',
    ],
    sections: [
      {
        heading: 'Madencilik (Deokbae) ve Cevher İşleme',
        paragraphs: [
          '30. seviyeye ulaştığınızda 2. Köydeki Deokbae NPC’den 80.000 Yang karşılığında Kazma satın alabilirsiniz. Haritalardaki maden damarlarından çıkardığınız ham cevherleri lonca arazisindeki Cevher İşleyicisi’nde işleyip elmas ile açılan takı soketlerinize yerleştirebilirsiniz. Kazma ustalık puanı doldukça Deokbae’de yükseltilerek damar başına düşen cevher miktarı artırılır.',
        ],
      },
      {
        heading: 'Dönüşüm, Binicilik, Liderlik ve Lisanlar',
        paragraphs: [
          'Yan beceriler özellikle boss kesimlerinde ve grup savaşlarında gizli bir güç kaynağıdır:',
        ],
        bullets: [
          'Dönüşüm: Dönüşüm Küresi kullanarak güçlü yaratıklara dönüşüp düz vuruş hasarınızı katlarsınız. Başlangıçta 5 saniye olan süre, Dönüşüm kitapları okuyup P yaptığınızda 35 dakikaya ulaşır.',
          'Binicilik: 25. seviyede At Madalyonu ile Seyis görevlerinden başlayan at sistemi Normal At (1–10), Zırhlı At (11–20, at üstü saldırı) ve Askeri At (21+, at becerileri) olarak ilerler.',
          'Liderlik: Aynı bayrakla kurulan gruplarda mesafe şartı içinde grup üyelerine Saldırı Değeri, Max HP, Beceri Süresi veya Savunma rolü dağıtır; P seviyesinde maksimum verime ulaşır.',
          'Lisanlar: Shinsoo, Chunjo ve Jinno lisan kitapları karşı krallığın mesajlarını okumanızı sağlar; kendi mesajlarınızın da anlaşılması için Lisan Yüzüğü takılmalıdır.',
        ],
      },
    ],
  },
  {
    id: 'guide-33',
    slug: 'metin2-acilmiyor-atiyor-ch-3-nokta-hatasi-cozumu',
    title: 'Metin2 Açılmıyor, Atıyor, CH 3 Nokta ve Donma Hataları Çözüm Rehberi',
    category: 'Teknik Yardım & Hata Çözümleri',
    difficulty: 'Başlangıç',
    readTime: '6 dk okuma',
    updatedLabel: '2025–2026 Güncel',
    summary:
      'Metin2 açılmama, karakter ekranında donma, CH’lerin 3 nokta (...) görünmesi, "Bir hata oluştu" ve antivirüs/uyumluluk kaynaklı kapanma sorunları için kesin çözüm adımları.',
    tags: ['Teknik Yardım', 'CH 3 Nokta', 'Açılmıyor', 'DirectX 9', 'Antivirüs'],
    highlights: [
      'Antivirüs programlarında yalnızca .exe dosyasını değil, tüm Metin2 klasörünü istisnalara (beyaz liste) ekleyin.',
      'Visual C++ All-in-One (x86 + x64) ve DirectX 9.0c paketleri olmadan güncel istemciler hata verir.',
    ],
    sections: [
      {
        heading: 'Açılmıyor, Atıyor ve Karakter Ekranında Donma Çözümleri',
        paragraphs: [
          'Windows 10/11 güncellemeleri ve güvenlik yazılımları eski DirectX 9 tabanlı istemci dosyalarını engelleyebilir. Aşağıdaki 5 adımı sırasıyla uyguladığınızda bağlantı ve açılış sorunlarının büyük bölümü çözülür:',
        ],
        bullets: [
          'Yönetici & Uyumluluk: Oyun başlatıcısına sağ tıklayıp Özellikler > Uyumluluk sekmesinden "Yönetici olarak çalıştır"ı işaretleyin ve uyumluluk modunu Windows 7 veya Windows XP SP3 olarak deneyin.',
          'Klasör İstisnası ve Güvenlik Duvarı: Windows Defender, ESET veya Avast üzerinde yalnızca launcher’ı değil tüm Metin2 oyun klasörünü istisnalara ekleyin; Windows Güvenlik Duvarı’nda hem Özel hem Ortak ağ izni verin.',
          'Gerekli Sistem Paketleri: DirectX 9.0c End-User Runtime, Microsoft Visual C++ Redistributable All-in-One (hem x86 hem x64 sürümleri) ve güncel .NET Framework paketlerini kurup bilgisayarı yeniden başlatın.',
          'CH’ler 3 Nokta (...) Görünüyor: Sunucu bakımda değilse modeminizi kapatıp 15 saniye bekleyerek yeniden başlatın veya DNS önbelleğini temizleyin.',
          'Karakter Ekranında Donma: Gerçek zamanlı antivirüs taramasını geçici olarak duraklatıp oyuna yeniden giriş yapın; pack dosyalarının bozulmadığından emin olmak için patcher/oto-pack kontrolü çalıştırın.',
        ],
      },
      {
        heading: '"Bir Hata Oluştu / Oyun Senin İçin Mevcut Değil" Çözümü',
        paragraphs: [
          'İstemci ve başlatıcı tarafında kalıcı hesap/oturum hatası alıyorsanız öncelikle başlatıcıyı ve oyun dosyalarını Revo Uninstaller tarzı bir araçla kalıntısız kaldırın, modeminizi sıfırlayıp temiz kurulum yapın ve başka hesaplardan üst üste hatalı giriş denemesi yapmaktan kaçının.',
        ],
      },
    ],
  },
  {
    id: 'guide-34',
    slug: 'pvp-server-acmadan-once-10-altin-kural',
    title: 'PvP Sunucu Açmadan Önce 10 Altın Kural ve Altyapı Planlaması',
    category: 'Sunucu Kurulum & Geliştirme',
    difficulty: 'Geliştirici',
    readTime: '7 dk okuma',
    updatedLabel: '2025–2026 Güncel',
    summary:
      'Files ve veritabanı seçimi, minimum 8 vCore / 16 GB RAM NVMe donanım ve DDoS koruması, beta test disiplini, haftalık etkinlik takvimi ve sürdürülebilir PvP server yönetimi.',
    tags: ['Server Kurulumu', 'Files', 'VDS', 'DDoS', 'Beta Test', 'Yönetim'],
    highlights: [
      'Sorunsuz bir açılış için OpenSSL, MySQL 5.7+ / MariaDB 10.6+ ve GCC 9+ uyumlu, syserr temizliği yapılmış source+client+db files kullanın.',
      'İstanbul veya Frankfurt lokasyonlu, minimum 8 vCore / 16 GB RAM / NVMe SSD ve OVH/Hetzner DDoS korumalı sunucu seçin.',
      'Açılış öncesi en az 3 günlük kapalı ve açık beta testi düzenleyip bug bildirenlere kostüm/rozet ödülü verin.',
    ],
    sections: [
      {
        heading: 'Teknik Altyapı, Donanım ve Güvenlik Standartları',
        paragraphs: [
          'Başarılı bir PvP projesinin temeli hatasız çalışan bir files ve kesintisiz bir donanım altyapısıdır. Sunucu dosyalarınızın syserr loglarının temizlenmiş, sunucu taraflı hasar/beceri/eşya doğrulamalarının açık ve anti-cheat entegrasyonunun tamamlanmış olması gerekir.',
        ],
        table: {
          headers: ['Katman', 'Önerilen Minimum Standart'],
          rows: [
            ['Files & Derleyici', 'Source + Client + DB tam paket, OpenSSL, MySQL 5.7+ / MariaDB 10.6+, GCC 9+'],
            ['Sunucu Donanımı', 'İstanbul / Frankfurt lokasyon, min. 8 vCore, 16 GB RAM, NVMe SSD, 1 Gbps+ hat'],
            ['Koruma & Yedekleme', 'OVH / Hetzner DDoS koruması + otomatik günlük bulut cron yedekleri'],
            ['Veritabanı Sağlığı', 'İndekslenmemiş ağır longtext sorgularından kaçınma ve düzenli .patch versiyonlama'],
          ],
        },
      },
      {
        heading: 'Topluluk, Beta Test ve Ekonomi Yönetimi İlkeleri',
        paragraphs: [
          'Teknik kurulum kadar oyuncu iletişimi ve ekonomi dengesi de sunucunun ömrünü belirler:',
        ],
        bullets: [
          'Discord Yapısı: Ticket Tool, moderasyon botları (Mee6/Carl Bot), çekiliş sistemi ve 1 saatin altında ticket yanıt hedefi kurun.',
          'Beta Testi: En az 3 gün süren test sürecinde hasar dengelerini, boss droplarını ve zindan soğuma sürelerini gerçek oyuncularla ölçün.',
          'Haftalık Etkinlik Takvimi: Pazartesi Boss, Çarşamba PvP Turnuvası, Cuma OX Yarışması ve Pazar Sandık Yağmuru gibi öngörülebilir bir takvim yayınlayın.',
          'Adil Ekonomi & Şeffaf GM: Nesne market eşyalarını oyun içi ticarete açık tutun, tüm oyunculara eşit mesafede duran şeffaf bir yönetim ekibiyle iki haftada bir topluluk anketli yamalar yayınlayın.',
        ],
      },
    ],
  },
  {
    id: 'guide-35',
    slug: 'metin2-gelistiricilige-giris-python-lua-sql-cpp',
    title: 'Metin2 Geliştiriciliğe Giriş: Python, Lua Quest, SQL ve C++ Öğrenme Sırası',
    category: 'Sunucu Kurulum & Geliştirme',
    difficulty: 'Geliştirici',
    readTime: '6 dk okuma',
    updatedLabel: '2026 Güncel Kılavuz',
    summary:
      'Metin2 server geliştirmeye sıfırdan başlayanlar için 4 aşamalı öğrenme yolu (Python → Lua Quest → SQL → C++ Source), GM drop komutları ve performans ipuçları.',
    tags: ['Python', 'Lua Quest', 'SQL', 'C++ Source', 'GM Kodları'],
    highlights: [
      'Doğrudan C++ kaynak koduna atlamak yerine önce Python (Client UI), ardından Lua Quest, SQL ve son olarak C++ sırasını izleyin.',
      'GM komutlarıyla krallık bazlı anlık drop açabilir, client tarafında DirectX 9 ve GPU aktarımıyla FPS artırabilirsiniz.',
    ],
    sections: [
      {
        heading: 'Geliştiriciler İçin 4 Aşamalı Öğrenme Sırası',
        paragraphs: [
          'Bir Metin2 projesinde sistem eklemek ve hataları çözebilmek için dört temel teknoloji katmanını doğru sırayla öğrenmek gerekir:',
        ],
        table: {
          headers: ['Aşama', 'Teknoloji', 'Ne İçin Kullanılır?'],
          rows: [
            ['1. Adım', 'Python', 'Client arayüz pencereleri (root/uiscript), envanter, hızlı menü ve buton mantığı'],
            ['2. Adım', 'Lua Quest', 'NPC diyalogları ve görev akışları: say(), pc.give_item2(), pc.get_level(), notice()'],
            ['3. Adım', 'SQL (Navicat / MariaDB)', 'item_proto, mob_proto ve oyuncu tablolarında SELECT, UPDATE, INSERT, DELETE sorguları'],
            ['4. Adım', 'C++ Source', 'Sınıflar, pointer mantığı; önce mevcut oyun/db sistemlerini okuyup sonra yeni sistem ekleme'],
          ],
        },
      },
      {
        heading: 'GM Drop Komutları ve Performans Optimizasyonu',
        paragraphs: [
          'Oyun içi etkinliklerde GM olarak krallık bazlı Item, Yang veya EXP droplarını açmak için "/priv_empire 0 1:item 1000 24" benzeri komutlar kullanılır; kalıcı etkinlikler ise sunucu taraflı event.start yapılandırmasıyla yönetilir. Performans tarafında ise client’ı DirectX 9 seviyesine yükseltip CPU yükünü GPU’ya aktarmak ve MySQL/MariaDB sorgularında gereksiz paket döngülerini temizlemek lag ve FPS sorunlarını ortadan kaldırır.',
        ],
      },
    ],
  },
  {
    id: 'guide-36',
    slug: 'photoshop-dds-kaydetme-ve-alpha-yansima-rehberi',
    title: 'Metin2 Photoshop DDS Kaydetme ve Alpha Parlama/Yansıma Ayarlama Rehberi',
    category: 'Sunucu Kurulum & Geliştirme',
    difficulty: 'Geliştirici',
    readTime: '5 dk okuma',
    updatedLabel: '2026 Güncel Kılavuz',
    summary:
      'NVIDIA Texture Tools DDS eklentisi kurulumu, DXT3 yerine keskin HD dokular için 8.8.8.8 ARGB 32 bpp kaydı, MIP map kuralı ve Alpha 1 kanalıyla parlama/matlık ayarı.',
    tags: ['Photoshop', 'DDS', 'Alpha Kanalı', '3D Modelleme', 'Texture'],
    highlights: [
      'Zırh ve silah dokularında netliği kaybetmemek için DXT3 (8 bpp) yerine "8.8.8.8 ARGB 32 bpp" formatında kaydedin.',
      'Zırh/model dokularında MIP map oluşturma açık olmalı, arayüz (UI) dokularında ise kapalı tutulmalıdır.',
      'Alpha 1 kanalında Beyaz alanlar metalik/parlak yansıma verirken, Siyah alanlar tamamen mat görünür.',
    ],
    sections: [
      {
        heading: 'NVIDIA DDS Eklentisi ve Doğru Kaydetme Ayarları',
        paragraphs: [
          'Özel kostüm, zırh veya silah tasarımlarının oyun içinde bulanık ya da bozuk görünmemesi için Adobe Photoshop’a NVIDIA Texture Tools (DDS Plugin) kurulmalıdır. Dosyayı "Farklı Kaydet > D3D/DDS" üzerinden dışa aktarırken sıkıştırılmış DXT3 (8 bpp) yerine kayıpsız keskinlik sunan "8.8.8.8 ARGB 32 bpp" seçeneğini tercih edin.',
          'Dokunun kullanım alanına göre MIP map ayarını doğru seçin: 3D zırh, silah ve çevre modellerinde uzaklık bozulmalarını önlemek için "Generate MIP maps" açık olmalıdır; oyun içi UI (pencere/ikon) dosyalarında ise keskin kenarlar için MIP map kapalı bırakılır.',
        ],
      },
      {
        heading: 'Alpha 1 Kanalı ile Metalik Parlama ve Yansıma Ayarı',
        paragraphs: [
          'Metin2 grafik motoru zırh ve silahlardaki parlak/metalik yansımayı dokunun Alpha kanalından okur:',
        ],
        bullets: [
          'Channels (Kanallar) panelinden Green kanalını çoğaltıp adını "Alpha 1" olarak belirleyin.',
          'Parlamasını istediğiniz metal veya kristal bölgeleri Beyaz (veya parlaklık oranına göre açık gri) tonlara boyayın.',
          'Kumaş, deri gibi hiç parlamaması gereken mat bölgeleri tamamen Siyah bırakın; ardından dosyayı 8.8.8.8 ARGB 32 bpp olarak kaydedip pack içine aktarın.',
        ],
      },
    ],
  },
];
