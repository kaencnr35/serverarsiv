import { GuideItem } from '@/types/server';

export const GUIDES_PART_1: GuideItem[] = [
  {
    id: 'guide-1',
    slug: '1-99-emek-hizli-baslangic-rotasi',
    title: '1-99 Emek Serverda Hızlı Başlangıç ve 5 Aşamalı Kasılma Rotası',
    category: 'Başlangıç & Kasılma',
    difficulty: 'Başlangıç',
    readTime: '6 dk okuma',
    updatedLabel: 'Güncel Kılavuz',
    summary:
      '1-99 oldschool emek sunucularda açılış günü pot ve zaman kaybı yaşamadan hızlı seviye atlama, sürdürülebilir metin farmı ve 1. seviyeden 99. seviyeye 5 aşamalı kasılma yol haritası.',
    tags: ['1-99', 'Emek', 'İlk Gün', 'Dolunay', 'KDP', 'Kasılma'],
    highlights: [
      'Açılışta yüksek haritaya erken geçmek yerine pot masrafını çıkaran metin döngüsünde kalın.',
      '30–55 seviye aralığında Dolunay Kılıcı, KDP ve At Madalyonu farmı ilk gün ekonomisini belirler.',
      'Ork Dişi biyolog görevini açılış gününden itibaren aksatmadan teslim etmeye başlayın.',
    ],
    sections: [
      {
        heading: 'İlk Gün Yapılan En Büyük Hata: Erken Harita Değiştirmek',
        paragraphs: [
          '1-99 emek sunucularda oyuncuların çoğu bir an önce seviye atlamak için rahatça kestiği metinleri ve odaları erken terk eder. Oysa yeterli savunma ve saldırı değeri olmadan üst haritaya geçmek yalnızca pot masrafınızı artırır, metin kesim sürenizi uzatır ve saatlik kazancınızı düşürür.',
          'Karakterinizi oluşturduğunuz ilk dakikalarda sunucunun başlangıç özelliklerini (başlangıç silahı süresi, NPC efsunları, şebnem/iksir erişimi ve kanal kalabalığı) kontrol edin. CH2 ve CH3 kanallarında 1. Köy görevlerini tamamlayıp kendi masrafını karşılayan istikrarlı bir farm düzeni kurduktan sonra ilerleyin.',
        ],
        tip: 'İlk gece pazarında Beceri Kitabı (BK), Dolunay Kılıcı, Kırmızı Demir Pala ve At Madalyonu talebi zirvededir; seviye yarışı kadar bu eşyaları stoklamaya da odaklanın.',
      },
      {
        heading: '5 Aşamalı 1-99 Kasılma ve Farm Yol Haritası',
        paragraphs: [
          'Aşağıdaki rota hem klasik emek hem de modern 1-99 PvP sunucularında en dengeli EXP ve Yang verimini sunar:',
        ],
        table: {
          headers: ['Seviye Aralığı', 'Önerilen Bölge', 'Öncelikli Hedef', 'Kritik İpucu'],
          rows: [
            ['1 – 15', '1. Köy & Çevresi', 'Başlangıç görevleri ve 5–15 Lv Metinler', '5. seviyede beceri öğretmeninizden eğitiminizi mutlaka alın.'],
            ['15 – 30', '2. Köy & Seungryong Vadisi Girişi', '25–35 Lv Metinler, ilk BK ve +4 Taşlar', 'Kıskançlık ve Siyah Metinlerden ilk beceri kitaplarını biriktirin.'],
            ['30 – 55', 'Vadi, Vahşi Uzman & Maymun Zindanı', 'Dolunay, KDP, At Madalyonu ve Ork Dişi', 'Silahınızda en az %30+ Ortalama Zarar yakalamaya çalışın.'],
            ['55 – 80', 'Örümcek Zindanı 2. Kat & Şeytan Kulesi', 'Hızlı EXP, Ruh Taşı ve 61 Lv Kalkanlar', 'Ok savunması ve Bloklama ile kule önü/kat farmında dayanın.'],
            ['80 – 99', 'Kızıl Orman & Sürgün Mağarası', '66 Lv Zırhlar, +75 Silahlar ve 99 Cap', 'Şeytanlara Karşı Güç ve Şimşek Direnci setini tamamlayın.'],
          ],
        },
      },
    ],
  },
  {
    id: 'guide-2',
    slug: 'metin2-yeni-baslayanlar-kapsamli-rehber',
    title: 'Metin2’ye Yeni Başlayanlar İçin Kapsamlı Başlangıç Kılavuzu',
    category: 'Başlangıç & Kasılma',
    difficulty: 'Başlangıç',
    readTime: '6 dk okuma',
    updatedLabel: 'Güncel Kılavuz',
    summary:
      'Üç krallık (Jinno, Shinsoo, Chunjo) seçimi, temel karakter sınıfları, 5. seviye beceri eğitimi, görev yönetimi, lonca sistemi ve hesap güvenliği temelleri.',
    tags: ['Yeni Başlayanlar', 'Krallıklar', 'Sınıflar', 'Beceri', 'Güvenlik'],
    highlights: [
      'Jinno askeri güç, Shinsoo ticaret, Chunjo ise büyü ve inanç temalı üç büyük krallıktır.',
      'Karakteriniz 5. seviyeye ulaştığında köydeki öğretmenlerden alt sınıf uzmanlığınızı seçmelisiniz.',
      'Pazara koşmadan önce kendi ekipmanınızı geliştirip temel biyolog ve görev zincirini başlatın.',
    ],
    sections: [
      {
        heading: 'Krallık ve Sınıf Seçimi Nasıl Yapılır?',
        paragraphs: [
          'Oyuna başlarken üç büyük imparatorluktan birini seçersiniz: Mavi Bayrak (Jinno) askeri disiplin ve kalabalık savaşçı topluluklarıyla, Kırmızı Bayrak (Shinsoo) yoğun pazar ekonomisiyle, Sarı Bayrak (Chunjo) ise büyü ve organize lonca dayanışmasıyla bilinir.',
          'Sınıf tarafında Savaşçı (Bedensel / Zihinsel) yeni başlayanlar için en dayanıklı ve hızlı farm yapan seçenektir. Sura (Büyülü Silah / Kara Büyü) hem solo kasılma hem büyü düellosunda güçlüdür. Ninja (Yakın / Uzak Dövüş) yüksek çeviklik ve patlayıcı hasar sunar; Şaman (Ejderha Gücü / İyileştirme) kritik ve kutsama desteğiyle her grubun vazgeçilmezidir. Lycan ise yüksek kanama ve tekli düello gücüyle öne çıkar.',
        ],
      },
      {
        heading: 'İlk Saatlerde Altın Kurallar',
        paragraphs: [
          'Yeni bir karaktere başladığınızda hemen yüksek fiyatlı pazar eşyalarının peşine düşmek yerine karakterinizin temel mekaniklerini oturtmanız gerekir:',
        ],
        bullets: [
          '5. seviyeye ulaştığınız anda haritanızda beliren öğretmenlere gidip iki uzmanlık dalından birini seçin.',
          'Beceri kitaplarını tek bir beceriyi Master (M1 → M10 → Grand Master → Perfect) yapacak şekilde düzenli okuyun.',
          'Aynı seviyedeki oyuncularla grup kurarak hem EXP bonusundan faydalanın hem de boss kesimlerini hızlandırın.',
          'Güçlü şifre, depo şifresi ve sunucuya özel iki adımlı doğrulama kullanarak hesap güvenliğinizi koruyun.',
        ],
      },
    ],
  },
  {
    id: 'guide-3',
    slug: 'hizli-level-kasma-ve-exp-bolgeleri',
    title: 'Hızlı Level Kasma Yöntemleri ve Seviyelere Göre EXP Bölgeleri',
    category: 'Başlangıç & Kasılma',
    difficulty: 'Başlangıç',
    readTime: '5 dk okuma',
    updatedLabel: 'Güncel Kılavuz',
    summary:
      'Seviye aralıklarına göre en verimli EXP kasma haritaları, grup ve ekipman EXP bonuslarının birleştirilmesi ve kesintisiz seviye atlama taktikleri.',
    tags: ['EXP', 'Level Kasma', 'Bilgelik İksiri', 'EXP Yüzüğü', 'Haritalar'],
    highlights: [
      'Tek veya iki vuruşta devrilen yoğun slot odaları, zor kesilen yüksek seviye yaratıklardan daha fazla saatlik EXP verir.',
      'EXP Yüzüğü, Bilgelik İksiri, Evcil Hayvan bonusu ve kalkan/kolye/ayakkabı %20 EXP efsunları birleşebilir.',
    ],
    sections: [
      {
        heading: 'Saatlik EXP Verimini Maksimuma Çıkarma',
        paragraphs: [
          'Hızlı seviye atlamanın sırrı yalnızca yüksek seviyeli haritaya gitmek değildir; saniye başına temizlediğiniz yaratık sayısı belirleyicidir. Ölümsüz, Şeytan veya Hayvan bonuslarıyla slotları tek komboyla temizleyebildiğiniz odalar her zaman daha kazançlıdır.',
          'Ekipmanlarınızda Kalkan, Kolye ve Ayakkabıya gelen "%20 EXP Bonus Şansı" efsununu tamamladığınızda, üzerine Tecrübe Yüzüğü ve Bilgelik İksiri ekleyerek kasılma sürenizi yarı yarıya kısaltabilirsiniz.',
        ],
        table: {
          headers: ['Seviye', 'Önerilen Harita', 'Gerekli Efsun / Direnç'],
          rows: [
            ['1 – 25', '1. Köy ve 2. Köy', 'Temel HP ve başlangıç silahı'],
            ['25 – 45', 'Seungryong Vadisi (Orklar) & Çöl', 'Orklara Karşı Güç, Sersemlik Bağışıklık'],
            ['45 – 75', 'Örümcek Zindanı 2. Kat & 3. Kat', 'Bloklama, HP Absorbe, Zehirleme'],
            ['75 – 95', 'Sürgün Mağarası 1. ve 2. Kat', 'Şeytanlara Karşı Güç, Şimşek Direnci'],
            ['95 – 120', 'Büyülü Orman & Ochao Tapınağı', 'Şeytanlara Karşı Güç, Rüzgar Direnci, Büyü Direnci'],
          ],
        },
      },
    ],
  },
  {
    id: 'guide-4',
    slug: 'pvp-sunucu-turleri-ve-secim-kriterleri',
    title: 'Metin2 PvP Sunucu Türleri ve Uzun Ömürlü Server Seçim Kriterleri',
    category: 'Başlangıç & Kasılma',
    difficulty: 'Başlangıç',
    readTime: '5 dk okuma',
    updatedLabel: 'Güncel Kılavuz',
    summary:
      '1-99 Emek, 1-105 Orta Emek, 55-120 Farm, 1-120 Resmi Tarz ve WS’lik sunucuların temel farkları; güvenilir ve uzun ömürlü sunucu seçme rehberi.',
    tags: ['PvP Rehber', 'Emek', 'Farm', "WS'lik", 'Sunucu Seçimi'],
    highlights: [
      'Oyun sürenize ve zevkinize göre doğru seviye yapısını seçmek sunucudan alacağınız keyfi belirler.',
      'Nesne market eşyalarının oyun içi farm ve ticaretle elde edilebildiği sunucular daha uzun ömürlüdür.',
    ],
    sections: [
      {
        heading: 'Size En Uygun PvP Sunucu Yapısını Seçin',
        paragraphs: [
          'Her Metin2 PvP sunucusu farklı bir tempo ve rekabet kültürü sunar. Kısıtlı akşam saatleriniz varsa hızlı gelişimli yapıları, uzun soluklu piyasa ve lonca rekabeti arıyorsanız emek yapıları tercih etmelisiniz.',
        ],
        table: {
          headers: ['Sunucu Yapısı', 'Oyun Tarzı', 'Öne Çıkan Özellikler', 'Kimler İçin Uygun?'],
          rows: [
            ['1-99 Emek', 'Oldschool / Zor-Orta', 'Simyasız, kuşaksız, BK ve Ruh Taşı düşürmeli', '2008 nostaljisini ve sabırlı rekabeti sevenler'],
            ['1-105 Orta Emek', 'Dengeli Emek', 'Beta dönüşümler, Kuşak/Kemer, Ronark savaşları', 'Hem farm hem lonca savaşı dengesi arayanlar'],
            ['55-120 Farm', 'Yüksek Hasar / Hızlı Farm', 'Oto av, 15+ tek kat zindan, Mitsi Simya', 'Sürekli gelişim ve yüksek hasar rakamları sevenler'],
            ['1-120 Resmi Tarz', 'Kapsamlı PvM & PvP', 'Zodyak, Hidra, Meley, Tılsım ve Yohara', 'Resmi oyun derinliğini daha akıcı isteyenler'],
            ["WS'lik", 'Doğrudan Aksiyon', 'Hazır efsun NPC, hızlı biyolog, günlük turnuva', 'Farm yapmadan saf düello ve lonca savaşı isteyenler'],
          ],
        },
      },
      {
        heading: 'Güvenilir ve Kalıcı Sunucu Nasıl Anlaşılır?',
        paragraphs: [
          'Bir sunucuya zaman ayırmadan önce teknik altyapı ve yönetim şeffaflığını mutlaka kontrol edin:',
        ],
        bullets: [
          'Açılış öncesi kapalı/açık beta testi düzenleyip hasar dengelerini oyuncularla test eden yönetimler daha güvenilirdir.',
          'Kostüm, binek, yüzük ve yardımcı eşyalar nesne market dışında bosslardan veya etkinlik sandıklarından da düşebilmelidir.',
          'Açık ve net drop tabloları, aktif hile koruması ve düzenli haftalık etkinlik takvimi kalıcılığın en güçlü işaretidir.',
        ],
      },
    ],
  },
  {
    id: 'guide-5',
    slug: 'metin2-evreni-tarihce-ve-gorev-hikayeleri',
    title: 'Metin2 Evreni: Tarihçe, Görev Hikâyeleri ve Unutulmaz Klasikler',
    category: 'Başlangıç & Kasılma',
    difficulty: 'Başlangıç',
    readTime: '6 dk okuma',
    updatedLabel: 'Kültür & Hikâye',
    summary:
      '2005’ten bugüne Metin2’nin gelişim öyküsü; Kayıp Ruhlar, Dokuz Kuyruklu Tilki, Şeytan Kulesi, Karanlık Tapınak ve Ork Dişleri görevlerinin ardındaki mitolojik hikâyeler.',
    tags: ['Tarihçe', 'Lore', 'Görev Hikâyeleri', 'Nostalji', 'Krallıklar'],
    highlights: [
      'Metin taşlarının düşüşüyle tek kıta üç düşman krallığa bölünmüş ve kadim yaratıklar vahşileşmiştir.',
      'Klasik görevlerin arkasındaki hikâyeler, bölge bosslarının ve zindanların neden var olduğunu anlatır.',
    ],
    sections: [
      {
        heading: 'Tek İmparatorluktan Üç Krallığa',
        paragraphs: [
          'Ymir Entertainment tarafından geliştirilip Mart 2005’te çıkış yapan Metin2, Doğu Asya mitolojisinden beslenen karanlık bir fantezi evreninde geçer. Gökyüzünden düşen gizemli Metin taşları yalnızca toprağı zehirlemekle kalmamış, hayvanları ve kadim ruhları da kontrol edilemez canavarlara dönüştürerek tek imparatorluğu Jinno, Shinsoo ve Chunjo olarak üçe bölmüştür.',
        ],
      },
      {
        heading: 'Görevlerde Anlatılmayan 5 Klasik Hikâye',
        paragraphs: [
          'Oyun sırasında hızla geçilen görev diyaloglarının arkasında derin bir evren kurgusu yatar:',
        ],
        bullets: [
          'Kayıp Ruhlar (Seungryong Vadisi): Metin taşlarının yaydığı karanlık enerji yüzünden huzura eremeyen eski savaşçıların ruhlarını özgürleştirmeyi amaçlar.',
          'Dokuz Kuyruklu Tilki: Sohan Dağı’nın dondurucu zirvelerinde yaşayan kadim tilki ruhunun doğa dengesini korumaya çalışırken lanetlenmesini anlatır.',
          'Şeytan Kulesi: Azrail’in ölümsüzlük uğruna mühürlediği karanlık katlarda yükseldikçe büyüyen laneti konu alır.',
          'Karanlık Tapınak (Hwang Tapınağı): Yasak büyü deneyleri yapan tarikatların tapınağı nasıl bir karanlık güç merkezine çevirdiğini gösterir.',
          'Ork Dişleri (Biyolog Chaegirab): Basit bir toplama görevi gibi görünse de Ork ırkının Metin taşlarından nasıl mutasyona uğradığını araştıran bilimsel bir incelemedir.',
        ],
      },
    ],
  },
  {
    id: 'guide-6',
    slug: 'metin2-farm-rehberi-yang-haritalari',
    title: 'Metin2 Farm Rehberi: Seviyelere Göre En Kârlı Yang Haritaları',
    category: 'Farm, Balıkçılık & Ekonomi',
    difficulty: 'Orta',
    readTime: '5 dk okuma',
    updatedLabel: 'Güncel Kılavuz',
    summary:
      '1. seviyeden 120+ seviyeye kadar en çok Yang, artı basma, BK ve sandık kazandıran farm haritaları; saatlik kazancı artıran efsun ve eşya düşürme taktikleri.',
    tags: ['Farm', 'Yang', 'Metin Taşları', 'Hırsız Eldiveni', 'Haritalar'],
    highlights: [
      'Hırsız Eldiveni + eşyalarda %20 Eşya Düşürme Şansı + Üçüncü El kombinasyonu farm gelirini ikiye katlar.',
      'Her haritada pazar talebi yüksek olan spesifik +basma ve biyolog malzemelerini hedefleyin.',
    ],
    sections: [
      {
        heading: 'Seviyeye Göre En Verimli Farm Rotaları',
        paragraphs: [
          'İyi bir farmcı yalnızca çok yaratık kesen değil, sunucuda en hızlı nakde dönen eşyayı çıkaran oyuncudur. Aşağıdaki haritalarda özellikle kalabalık olmayan saatlerde metin ve slot döngüsü kurabilirsiniz:',
        ],
        table: {
          headers: ['Seviye Dilimi', 'Ana Farm Bölgesi', 'Başlıca Değerli Droplar'],
          rows: [
            ['15 – 45', '2. Köy & Seungryong Vadisi', 'Beceri Kitapları, Dolunay/KDP, Ork Dişi, +4 Taşlar'],
            ['45 – 75', 'Yongbi Çölü, Tapınak & Şeytan Kulesi', 'Lanet Kitabı, Şeytan Hatırası, Yılan Kuyruğu+, Ruh Taşı'],
            ['75 – 90', 'Sürgün Mağarası & Kızıl Orman', '+75 Silahlar, Buz Parçası, Tecrübe Yüzüğü, 66 Lv Zırhlar'],
            ['90 – 105', 'Ejderha Ateşi Burnu & Nefrit Körfezi', '105 Lv Dönüşüm +basmaları, Patron Sandıkları, Maden Damarları'],
            ['105 – 120+', 'Büyülü Orman, Zodyak & Yohara', 'Mitsi Simya Corları, Tılsım/Zodyak Malzemeleri, Yılan Eşyaları'],
          ],
        },
      },
    ],
  },
  {
    id: 'guide-7',
    slug: 'yang-won-ep-ve-pazar-ticareti',
    title: 'Yang, Won, EP ve Etkili Pazar Ticareti Stratejileri',
    category: 'Farm, Balıkçılık & Ekonomi',
    difficulty: 'Orta',
    readTime: '5 dk okuma',
    updatedLabel: 'Ekonomi Rehberi',
    summary:
      'Açılışın ilk 48 saatinden geç oyun ekonomisine kadar Yang ve EP kuponu döngüsü, Ticaret Camı ile fırsat yakalama ve güvenli ticaret kuralları.',
    tags: ['Ekonomi', 'Ticaret', 'Won', 'EP Kuponu', 'Pazar'],
    highlights: [
      'Açılışın ilk 48 saatinde BK, +basma ve Ork Dişi hızla nakde döner; 1. haftadan sonra simya ve dönüşüm malzemeleri değerlenir.',
      'Ticaret Camı ile taban fiyatları düzenli takip ederek düşükten alıp toplu talep saatlerinde satabilirsiniz.',
    ],
    sections: [
      {
        heading: 'Sunucu Ömrüne Göre Pazar Döngüsü',
        paragraphs: [
          'Her sunucunun ekonomisi üç aşamadan geçer: İlk 2 gün herkes seviye ve temel eşya peşinde olduğu için +basma, Beceri Kitabı, At Madalyonu ve Biyolog eşyaları altın değerindedir. Bu dönemde elinizdeki ham malzemeyi tutmak yerine nakde çevirip EP kuponu veya temel efsunlu parçalara yatırım yapmak enflasyondan korur.',
          'Birinci haftadan itibaren oyuncular boss ve zindanlara yönelir; Cor Draconis, Ruh Taşı, artı basma sandıkları, kuşak ve element tılsımı malzemeleri ana ticaret kalemlerine dönüşür.',
        ],
        tip: 'Yüksek tutarlı alışverişlerde Won ve Yang basamaklarını onaylamadan önce mutlaka iki kez kontrol edin; yalnızca oyun içi resmi ticaret penceresini ve çevrimdışı pazar sistemini kullanın.',
      },
    ],
  },
  {
    id: 'guide-8',
    slug: 'balik-tutma-taktigi-sureler-ve-olta-yukseltme',
    title: 'Balık Tutma Taktiği: Balık Süreleri, Izgara Bonusları ve Olta Yükseltme',
    category: 'Farm, Balıkçılık & Ekonomi',
    difficulty: 'Başlangıç',
    readTime: '7 dk okuma',
    updatedLabel: 'Güncel Kılavuz',
    summary:
      'Seviye 30+ balıkçılık başlangıcı, Hamur ve Solucan yem farkları, balık türüne göre saniye bazlı çekme süreleri, ızgara balık buffları, olta yükseltme oranları ve nadir droplar.',
    tags: ['Balıkçılık', 'Balık Süreleri', 'Olta', 'İstiridye', 'Izgara Balık'],
    highlights: [
      'Hamur yemi Solucan ile aynı performansı verir ancak maliyeti çok daha düşüktür.',
      'Balıkları öldürmek yerine canlı veya ızgara olarak pazara koymak genellikle daha kârlıdır.',
      'Olta +20 seviyesine ulaştığında bilinmeyen vuruş hatası olmadan tüm balık türlerini yakalayabilir.',
    ],
    sections: [
      {
        heading: 'Gereksinimler ve Temel Teknik',
        paragraphs: [
          'Balık tutmaya başlayabilmek için karakterinizin en az 30. seviyede olması gerekir. Balıkçı NPC’den bir Balıkçılık Oltası ve yem (Hamur veya Solucan) satın alın. Hamur çok daha ucuz olduğu için uzun süreli balıkçılıkta bütçe dostudur; isteğe bağlı olarak Balıkçılık Küresi takarak hangi balığın vurduğunu önceden görebilirsiniz.',
          'Klasik balıkçılık sisteminde balık işareti kafanızın üzerinde belirdikten sonra balığın türüne göre belirli saniye bekleyip çekmek yakalama oranını artırır. Modern mini oyun sisteminde ise daire içine giren balığa 3 kez sakin ve ritmik tıklamanız gerekir.',
        ],
      },
      {
        heading: 'Balık Türleri, Çekme Süreleri ve Izgara Bonusları',
        paragraphs: [
          'Tuttuğunuz balıkları kamp ateşinde pişirerek ızgara hâline getirebilir ve savaş/farm sırasında anlık buff kazanabilirsiniz:',
        ],
        table: {
          headers: ['Balık Türü', 'Klasik Bekleme Süresi', 'Izgara Etkisi / Özelliği'],
          rows: [
            ['Sudak Balığı', '3 saniye', 'Anında +180 HP yeniler'],
            ['Sazan Balığı', '3 saniye', 'Geçici %20 Hareket Hızı artışı'],
            ['Ringa Balığı', '4 saniye', 'Anında +180 SP yeniler'],
            ['Ot Sazanı', '3 saniye', 'Geçici %20 Saldırı Hızı artışı (PvP ve Farm için değerli)'],
            ['Büyük Sudak Balığı', '5 saniye', 'Anında +350 HP yeniler'],
            ['Somon Balığı', '3 saniye', 'Anında +350 SP yeniler'],
            ['Gökkuşağı Alabalık', '3 saniye', 'Anında +600 SP yeniler'],
            ['Levrek', '3 saniye', 'Kısa süreli görünmezlik etkisi verir'],
            ['Yayın Balığı', '3 saniye', 'Anında +500 SP yeniler'],
          ],
        },
      },
      {
        heading: 'Olta Yükseltme Oranları ve Nadir Droplar',
        paragraphs: [
          'Her başarılı yakalama oltanıza puan kazandırır. Puan dolduğunda oltayı Balıkçı NPC’ye sürükleyerek yükseltebilirsiniz. +1 seviyesinde geçiş şansı %100 (10 puan), +5’te %55 (120 puan), +10’da %10 (220 puan) ve +20’de %10 (420 puan) civarındadır; +20 olta ile hiçbir balık türünü kaçırmazsınız.',
          'Oltanıza balık dışında İstiridye (inci kaynağı), Altın Yüzük (10.000 Yang değerinde), çeşitli Saç Boyaları, Kaçağın Pelerini, Lucy’nin Yüzüğü ve Bilge Kralın Eldiveni de takılabilir. İki yan karakterle günde 300’ün üzerinde balık tutmak ciddi pasif gelir sağlar; Ot Sazanı ve buff balıkları pazarda yüksek fiyata satılır.',
        ],
      },
    ],
  },
  {
    id: 'guide-9',
    slug: 'yabbie-yengeci-taktigi-karbon-olta',
    title: 'Yabbie Yengeci Taktiği: Karbon Olta ve Yüksek Verimli Balıkçılık',
    category: 'Farm, Balıkçılık & Ekonomi',
    difficulty: 'İleri',
    readTime: '5 dk okuma',
    updatedLabel: 'Güncel Meta',
    summary:
      '30 dakika +%100 EXP bonusu veren Yabbie Yengeci için Karbon Olta, Balıkçılık Kılavuzu, Tatlı Su Karidesi ve Altın Sudak bonuslarının nasıl istifleneceği.',
    tags: ['Yabbie Yengeci', 'Karbon Olta', 'Balıkçılık Kılavuzu', 'EXP Bonus'],
    highlights: [
      'Yabbie Yengeci 30 dakika boyunca +%100 EXP bonusu sağlar ve yüksek piyasa değerine sahiptir.',
      'Balıkçılık Kılavuzu + Karbon Olta + Tatlı Su Karidesi kombinasyonu nadir yakalama şansını zirveye taşır.',
    ],
    sections: [
      {
        heading: 'Neden Yabbie Yengeci?',
        paragraphs: [
          'Yabbie Yengeci, oyunculara 30 dakika boyunca +%100 EXP bonusu sunan nadir bir deniz ürünüdür. Hem hızlı seviye kasan oyuncuların hem de Şampiyon Seviyesi kasanların sürekli satın aldığı bu ürün, sunucu piyasasına bağlı olarak saatte 10 ila 20 Won arası gelir getirebilir.',
        ],
      },
      {
        heading: 'Maksimum Verim İçin Ekipman ve Bonus İstifleme',
        paragraphs: [
          'Nadir balık ve yengeç oranını en üst düzeye çıkarmak için yalnızca standart olta yeterli değildir. Aşağıdaki ekipman setini tamamladığınızda saatlik yakalama sayınız katlanır:',
        ],
        bullets: [
          'Karbon Olta: Standart oltaya kıyasla nadir balık ve yengeç yakalama oranını ciddi ölçüde artırır.',
          'Balıkçılık Kılavuzu: Yakalama şansını iki katına çıkarır (Safir sunucularda 600 EP’lik METİN2+ paketi içinden çıkan 12 saatlik kılavuz ile birleştirilebilir).',
          'Tatlı Su Karidesi & Altın Sudak: Nadir türlerin oltaya vurma sıklığını destekler.',
          'Çoklu Karakter Disiplini: 30+ seviye 4 karakteri aynı bölgede konumlandırıp mini oyunda 3 tıklamayı sakin ve zamanında yaparak saatte 25–30 Yabbie seviyesine ulaşabilirsiniz.',
        ],
      },
    ],
  },
  {
    id: 'guide-10',
    slug: 'metin2-etkinlikleri-ve-sandik-rehberi',
    title: 'Metin2 Etkinlikleri ve Sandık / Kutu Rehberi',
    category: 'Farm, Balıkçılık & Ekonomi',
    difficulty: 'Orta',
    readTime: '6 dk okuma',
    updatedLabel: 'Güncel Kılavuz',
    summary:
      'PvP Turnuvaları, Ronark, Okey, Yutnori, Ayışığı gibi 14 etkinlik türü; patron sandıkları, isim benzerliği tuzakları ve TS: önekli sandıkların farkı.',
    tags: ['Etkinlikler', 'Sandıklar', 'PvP Turnuvası', 'Okey', 'Patron Sandığı'],
    highlights: [
      'Bazı patron sandıkları birebir aynı isimli patronlardan düşmez; isim benzerliği tuzaklarına dikkat edin.',
      'Normal sandıklar ile TS: (Ticaret/Takas) önekli veya etkinlik versiyonlu sandıkların içerikleri farklı olabilir.',
    ],
    sections: [
      {
        heading: 'Öne Çıkan 14 Metin2 Etkinlik Türü',
        paragraphs: [
          'Resmi ve PvP sunucularında yıl boyunca dönen başlıca etkinlikler şunlardır: Yıldönümü, Yılbaşı (Noel Baba ve Kartopu), Sevgililer Günü (Gül ve Çikolata), Cadılar Bayramı, Boss Etkinlikleri, Metin Yağmuru, Etkinlik Görevleri, Şans Kutusu/Rulet, Lonca Etkinlikleri (Ronark ve [KRAL] unvanı), Yang Kasma Yarışmaları, Özel Kostüm Etkinlikleri, Yeni Başlayanlar Etkinliği ve PvP Turnuvaları.',
          'PvP Turnuvalarında NPC üzerinden kayıt yapılır; yasaklı iksir, pet veya beceriler baştan duyurulur, eleme usulü maçlar hakem ve anti-cheat gözetiminde oynanarak kazananlara efsunlu ekipman, nadir pet, TAG ve EP/Yang kuponu verilir.',
        ],
      },
      {
        heading: 'Patron Sandıkları ve İsim Benzerliği Tuzakları',
        paragraphs: [
          'Ork Reisi, Kraliçe Örümcek, Alev Kral, Dokuz Kuyruk, Azrail, Beran Setaou, Razadör, Nemere, Bagjanamu, Jotun, Meley, Hidra, Altın Zodyak, Balathor ve SungMa sandıkları oyundaki en değerli eşyaları barındırır. Sezonluk etkinliklerde ise Altın/Gümüş/Bronz Okey (Yaz) ve Yutnori paketleri, Altın Balık Sandığı, Bronz Kahin Sandığı, Kar Tanesi, Büyülü Yumurta ile Çiçek Kutuları (Zambak, Nergis, İnci Çiçeği, Kasımpatı) toplanır.',
        ],
        tip: 'İsim tuzağına düşmeyin: Gnoll Usta Sandığı "Gnoll Yüzbaşı"ndan, Şeytan Kral Sandığı ise "Kibirli Şeytan Kralı"ndan düşer. Ayrıca pazarlarda TS: önekli sandıkları normal sandıklarla karıştırmayın.',
      },
    ],
  },
];
