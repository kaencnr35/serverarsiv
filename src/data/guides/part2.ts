import { GuideItem } from '@/types/server';

export const GUIDES_PART_2: GuideItem[] = [
  {
    id: 'guide-11',
    slug: 'tum-karakterler-adan-zye-efsun-rehberi',
    title: 'Tüm Karakterler İçin A’dan Z’ye PvE ve PvP Efsun Rehberi',
    category: 'Sınıf & Efsun Rehberleri',
    difficulty: 'Orta',
    readTime: '7 dk okuma',
    updatedLabel: '2025–2026 Güncel',
    summary:
      'PvE (kasılmalık) ve PvP (düello/lonca) efsun felsefesinin temel ayrımı, ekipman slotlarına göre öncelikli bonuslar ve tüm rakip sınıflara karşı savunma tablosu.',
    tags: ['Efsun', 'PvE', 'PvP', 'Yarı-İnsan', 'Savunma'],
    highlights: [
      'Yarı-İnsanlara Karşı Güçlü efsunu yalnızca oyunculara (PvP) işler; canavarlara karşı kesinlikle çalışmaz.',
      'PvE silahlarında Ortalama Zarar (%35+ ve üzeri), PvP setlerinde Yarı-İnsan ve silah savunmaları birincildir.',
    ],
    sections: [
      {
        heading: 'PvE (Kasılmalık) ve PvP (WS’lik) Temel Ayrımı',
        paragraphs: [
          'Metin2’de tek bir setle hem boss kesip hem düello kazanmak mümkün değildir. PvE (Kasılmalık) sette ana hedefiniz yaratıkları daha hızlı eritip daha az pot harcamaktır; PvP sette ise rakiplerinizin kullandığı silah türüne ve büyü hasarına göre maksimum direnç kurmaktır.',
          'En sık yapılan hata kasılmalık eşyalara Yarı-İnsanlara Karşı Güçlü getirmektir. Unutmayın: Yarı-İnsan bonusu canavarlara ve metinlere etki etmez; PvE için haritaya göre Şeytan, Ölümsüz, Ork, Hayvan veya Canavar bonusları gerekir.',
        ],
        table: {
          headers: ['Ekipman Grubu', 'PvE (Kasılmalık) Önceliği', 'PvP (WS’lik) Önceliği'],
          rows: [
            ['Silah', 'Ortalama Zarar (%35+), Kritik, Delici, Mob Bonusu', 'Yarı-İnsan, Ana Statü (STR/INT/DEX), Kritik, Delici, Büyü Hızı'],
            ['Zırh', 'Max HP, Saldırı Değeri, HP Absorbe, Element Direnci (Şimşek/Rüzgar)', 'Max HP, Kılıç / Çift-El / Bıçak / Ok / Çan / Yelpaze / Pençe, Büyü Hızı'],
            ['Kask', 'Saldırı Hızı, HP Üretimi, Harita Mob Bonusu, Element', 'Yarı-İnsan, Büyüye Karşı Dayanıklılık, Zehirleme, HP Üretimi'],
            ['Kalkan', 'Sersemliğe Karşı Bağışıklık, Ana Statü, Bloklama, Mob Bonusu', 'Sersemliğe Karşı Bağışıklık, Yarı-İnsan, Beden Bloklama, Statü'],
            ['Bilezik', 'Max HP, Hasarı HP’den Emme, Delici, Mob Bonusu', 'Yarı-İnsan, Büyüye Karşı Dayanıklılık, Max HP, Delici, HP Absorbe'],
            ['Kolye & Ayakkabı', 'Max HP, Kritik, Sersemletme, EXP Bonus, Ok Direnci', 'Max HP, 3–4 Silah Savunması, Kritik, Sersemletme, Büyü Hızı'],
          ],
        },
      },
      {
        heading: 'Hangi Sınıfa Karşı Hangi Savunma Yapılır?',
        paragraphs: [
          'Lonca savaşlarında ve 1v1 arenada rakip sınıfa göre savunma dizmek zaferin anahtarıdır:',
        ],
        table: {
          headers: ['Rakip Sınıf / Dal', 'Zorunlu Savunma Efsunları'],
          rows: [
            ['Bedensel Savaşçı', 'Kılıç Savunması + Yakın Dövüş Bloklama + Kritik Direnci'],
            ['Zihinsel Savaşçı', 'Çift-El Savunması + Kılıç Savunması + Sersemliğe Bağışıklık'],
            ['Büyülü Silah Sura', 'Kılıç Savunması + Büyüye Karşı Dayanıklılık + Beden Bloklama'],
            ['Kara Büyü Sura', 'Büyüye Karşı Dayanıklılık + Aslan Ağzı Kalkanı + Büyü Bozma Direnci'],
            ['Yakın Dövüş Ninja', 'Bıçak Savunması + Zehre Karşı Koyma + Bloklama'],
            ['Uzak Dövüş Ninja', 'Oka Karşı Dayanıklılık + Okları Savuşturma Şansı'],
            ['Ejderha Gücü / İyileştirme Şaman', 'Büyüye Karşı Dayanıklılık + Çan Savunması + Yelpaze Savunması'],
          ],
        },
      },
    ],
  },
  {
    id: 'guide-12',
    slug: 'bedensel-savasci-kasilmalik-efsun-rehberi',
    title: 'Bedensel Savaşçı Kasılmalık (PvE) Tam Efsun ve Taş Rehberi',
    category: 'Sınıf & Efsun Rehberleri',
    difficulty: 'Orta',
    readTime: '6 dk okuma',
    updatedLabel: '2025–2026 Güncel',
    summary:
      'Hava Kılıcı ve Öfke ile yüksek düz vuruş hızına ulaşan Bedensel Savaşçı için minimum %45 Ortalama Zararlı silah, %30–40 HP Absorbe hedefi ve 8 slotluk kasılmalık efsun tablosu.',
    tags: ['Bedensel Savaşçı', 'PvE Efsun', 'Ortalama Zarar', 'HP Absorbe', 'Zehir Kılıcı'],
    highlights: [
      'Dolunay veya Zehir Kılıcında minimum %45 Ortalama Zarar ve Canavar +4 / Öldürücü Darbe +4 / Kavrama +4 taşları hedefleyin.',
      'Tüm setinizde toplam %30–40 HP Absorbe oranına ulaşmak pot tüketimini neredeyse sıfırlar.',
      'Çift kat eşya düşürme ve EXP bonuslarını küpe, bilezik, kolye ve kalkanda birleştirin.',
    ],
    sections: [
      {
        heading: 'Bedensel Savaşçı Kasılmalık Tam Ekipman Tablosu',
        paragraphs: [
          'Bedensel Savaşçı düz vuruş hızına dayalı bir farm makinesidir. Silahınızın yüksek ortalama zararı, zırh ve bileziğinizdeki HP emilimiyle birleştiğinde kalabalık odaları kesintisiz temizleyebilirsiniz. Toplam HP hedefinizi ekipmanlarla 20.000–25.000 (pet desteğiyle 30.000) bandında tutmanız önerilir.',
        ],
        table: {
          headers: ['Slot', 'İdeal 5 Efsun Dizilimi', 'Taşlar / Notlar'],
          rows: [
            ['Silah (Dolunay / Zehir)', 'Ortalama Zarar (%45+), +12 Güç, %10 Kritik, Mob Bonusu (Şeytan/Ork/Ölümsüz), Sersemletme veya Delici', 'Canavar Taşı +4, Öldürücü Darbe +4, Kavrama Taşı +4'],
            ['Zırh', 'Max HP, +50 Saldırı Değeri, %10 HP Absorbe, Harita Elementi (Şimşek/Rüzgar), Ok Dayanıklılığı', 'Savunma +4, Korunma +4, Hız +4 (Yaşam Taşı yerine Savunma)'],
            ['Kask', 'Saldırı Hızı, HP Üretimi, Oklardan Korunma Şansı, Harita Mob Bonusu, Zehirleme', 'Element direnci haritaya göre (Şimşek/Rüzgar) eklenir'],
            ['Kalkan', 'Sersemliğe Bağışıklık, +12 Güç, +12 Çeviklik, %20 EXP Bonus, Mob Bonusu / Bloklama', 'Sersemliğe karşı bağışıklık farmda vazgeçilmezdir'],
            ['Küpe (Abanoz)', 'Oka Karşı Dayanıklılık, %20 Hareket Hızı, Zehire Karşı Koyma, %20 İki Kat Eşya Düşürme, Mob Bonusu', 'Abanoz Küpe STR + HP verdiği için PvE’de birincildir'],
            ['Bilezik', 'Max HP, %10 Delici, %10 HP Absorbe, %20 Eşya Düşürme, Harita Element/Mob Bonusu', 'Toplam %30–40 HP Absorbe için kilit slottur'],
            ['Kolye', 'Max HP, %8 Sersemletme, %10 Kritik, %20 EXP Bonus, Ok Dayanıklılığı veya %20 Yang', 'Cennetin Gözü Kolye Delici bonusuyla hasarı artırır'],
            ['Ayakkabı', 'Max HP, %20 EXP Bonus, %10 Kritik, %8 Sersemletme, %8 Saldırı Hızı', 'Anka (Bloklama) veya Ateş Ayakkabısı (Canavar) önerilir'],
          ],
        },
      },
    ],
  },
  {
    id: 'guide-13',
    slug: 'zihinsel-savasci-wslik-5-5-efsun-rehberi',
    title: 'Zihinsel Savaşçı 5/5 WS’lik (PvP) Efsun ve Ekipman Dizilimi',
    category: 'Sınıf & Efsun Rehberleri',
    difficulty: 'İleri',
    readTime: '6 dk okuma',
    updatedLabel: '2025–2026 Güncel',
    summary:
      'Ruh Vuruşu, Şiddetli Vuruş ve Güçlü Beden ile patlayıcı beceri hasarı çıkaran Zihinsel Savaşçı için eksiksiz 5/5 WS’lik efsun şablonu ve resmi/PvP sunucu oran farkları.',
    tags: ['Zihinsel Savaşçı', "WS'lik", '5/5 Efsun', 'Ruh Vuruşu', 'PvP'],
    highlights: [
      'Zihinsel Savaşçı beceri odaklı olduğu için Büyü Hızı (+%20) ve Güç (+12) birincil önceliktir.',
      'Resmi (TR) tabanlı sunucularda Max HP tavanı +2000, klasik WS’lik PvP sunucularda +3000 HP olarak gelir.',
    ],
    sections: [
      {
        heading: 'Zihinsel Savaşçı 5/5 PvP Eşya Şablonu',
        paragraphs: [
          'Güçlü Beden sayesinde doğal fiziksel savunması çok yüksek olan Zihinsel Savaşçı, rakibi tek komboyla düşürmek için Yarı İnsan, Kritik, Güç ve Büyü Hızı’nı aynı anda toplamalıdır. Aşağıdaki 5/5 dizilim WS’lik PvP sunucu maksimum oranlarıyla verilmiştir (TR tabanlı sunucularda +3000 HP yerine +2000 HP, %15 yerine %10–15 oranları hedeflenir):',
        ],
        table: {
          headers: ['Eşya (+9)', '5/5 İdeal Efsunlar (WS’lik Oranlar)'],
          rows: [
            ['Korku Maskesi', '%15 Büyü Dayanıklılığı • %15 Yarı İnsan • +%30 HP Üretimi • +%10 Saldırı Hızı • %8 Zehirleme'],
            ['Şahin Kalkanı', '%15 Yarı İnsan • Sersemliğe Karşı Bağışıklık • %15 Yakın Dövüş Bloklama • +12 Güç • +12 Canlılık'],
            ['Abanoz Küpe', '%15 Yarı İnsan • %15 Kılıç • %15 Çiftel • %8 Zehre Karşı Koyma • %20 Hareket Hızı'],
            ['Cennetin Gözü Bilezik', '%15 Yarı İnsan • %15 Büyü Dayanıklılığı • %10 HP Absorbe • %10 Delici • +3000 Max HP'],
            ['Cennetin Gözü Kolye', '+3000 Max HP • %15 Kılıç • +%10 Kritik • +%30 HP Üretimi • +%30 SP Üretimi'],
            ['Anka Ayakkabı', '+3000 Max HP • %15 Kılıç • +%10 Kritik • +%10 Saldırı Hızı • %8 Yavaşlama'],
            ['Muharebe Kılıcı', '%15 Yarı İnsan • +12 Güç • +%20 Büyü Hızı • %8 Zehirleme • +%10 Kritik'],
            ['Siyah Çelik Zırh', '+3000 Max HP • %15 Kılıç • %10 HP Absorbe • +%20 Büyü Hızı • +50 Saldırı Değeri'],
          ],
        },
        tip: 'Lonca savaşlarında Kolye, Küpe, Ayakkabı ve Zırhtaki tekli Kılıç savunmasını Kılıç + Çiftel + Bıçak + Ok (veya Çan) olacak şekilde 4’lü savunma kombinasyonuna dönüştürün.',
      },
    ],
  },
  {
    id: 'guide-14',
    slug: 'iyilestirme-saman-duz-vurus-pvp-efsun-rehberi',
    title: 'İyileştirme Şaman Düz Vuruş WS’lik (PvP) 5/5 Efsun ve İtem Rehberi',
    category: 'Sınıf & Efsun Rehberleri',
    difficulty: 'İleri',
    readTime: '6 dk okuma',
    updatedLabel: '2025–2026 Güncel',
    summary:
      'Güncel item güncellemeleriyle düz vuruş (auto-attack) meta hâline gelen İyileştirme Şaman için statü sıralaması, Matkap ile 4 taşlı Orkide Çan ve tam 5/5 savunma dizilimi.',
    tags: ['İyileştirme Şaman', 'Düz Vuruş', 'Orkide Çan', 'Matkap', 'PvP'],
    highlights: [
      'Güncel ekipman ve simya bonuslarıyla Kritik Vuruş zaten %100 sınırını aştığı için ekstra kritik efsununa yer harcamayın.',
      'Orkide Çan’da Matkap ile açılan 4. yuvaya Savaşçı, Sura, Ninja ve Şaman taşlarının dördünü birden takın.',
      'Biyolog 92 ve 94 görevlerinde çift STR (Saldırı Değeri) seçimi düz vuruş hasarını maksimize eder.',
    ],
    sections: [
      {
        heading: 'Statü Dağılımı, Biyolog ve Meta Mantığı',
        paragraphs: [
          'Yeni dönem PvP dengesinde İyileştirme Şaman yalnızca uzaktan büyü atan bir sınıf değil, Yüksek Hız (Büyü/Saldırı Hızı) ve İyileştirme desteğiyle rakiplerini düz vuruşla eriten çok tehlikeli bir düellocudur. Biyolog 92–94 ödüllerinde mutlaka Saldırı Değeri + Saldırı Değeri seçilmelidir.',
          'Statü dağılımını HP > SP > STR sırasıyla tamamlayıp bu üçü dolduktan sonra DEX’e yönlendirin. Yüksek ortalama zararlı bir Çan ile donatılmış İyileştirme Şaman, kritik eşiği zaten diğer sistemlerden %100’ü bulduğu için eşyalarda kritik yerine savunma ve statüye yer açar.',
        ],
      },
      {
        heading: '5/5 İyileştirme Şaman Düz Vuruş Ekipman Tablosu',
        paragraphs: [
          'Özellikle okçu ninjaların vuruşlarını boşa çıkarmak için Kardinal Şapkası’nda Saldırı Hızı yerine "Okları Savuşturma Şansı" tercih edilir:',
        ],
        table: {
          headers: ['Slot & Önerilen İtem', '5/5 Efsunlar', 'Taşlar / Özel Not'],
          rows: [
            ['Silah (Orkide Çan)', '+55 Ortalama Zarar, Yarı-İnsanlara Karşı Güç (ekstra STR/Delici)', 'Matkap ile 4. slot: Savaşçı, Sura, Ninja, Şaman Taşı'],
            ['Zırh (Siyah Elbise)', 'Max HP, Kılıç, Bıçak, Ok, +50 Saldırı Değeri', 'Savuşturma, Ok, Hız, Yaşam (Savunma Taşı takılmaz)'],
            ['Kask (Kardinal Şapkası)', 'Yarı-İnsan, Büyü Dayanıklılığı, Zehirleme, HP Üretimi, Okları Savuşturma', 'Okçu rakibe karşı yüksek ıskalama oranı sağlar'],
            ['Ayakkabı (Anka Ayakkabı)', 'Max HP, Kılıç, Çift-El, Bıçak, Ok', 'Dahili Yakın Dövüş Bloklama için Anka seçilir'],
            ['Kolye (Cennetin Gözü)', 'Max HP, Kılıç, Çift-El, Bıçak, Ok', 'Delici desteğiyle düz vuruş hasarını artırır'],
            ['Küpe (Abanoz Küpe)', 'Yarı-İnsan, Kılıç, Çift-El, Bıçak, Ok', 'Düz vuruşta STR + HP için Cennetin Gözü Küpe yerine seçilir'],
            ['Bilezik (Cennetin Gözü)', 'Yarı-İnsan, Max HP, Büyü Dayanıklılığı, Delici, HP Absorbe', 'Sürdürülebilir düello dayanıklılığı sağlar'],
            ['Kalkanlar (4 Sınıf Kalkanı)', 'Yarı-İnsan, +12 Güç, +12 Zeka, Sersemlik Bağışıklık, Bloklama', 'Şahin, Aslan Ağzı, Kaplan, Ejderha Pulu ayrı hazırlanır'],
          ],
        },
      },
    ],
  },
  {
    id: 'guide-15',
    slug: 'ejderha-gucu-saman-lycan-ve-bicakci-ninja-pvp',
    title: 'Ejderha Gücü Şaman, Lycan ve Bıçakçı Ninja PvP Yapılandırma Rehberi',
    category: 'Sınıf & Efsun Rehberleri',
    difficulty: 'İleri',
    readTime: '7 dk okuma',
    updatedLabel: '2025–2026 Güncel',
    summary:
      'Ejderha Gücü Şaman ve Lycan için adım adım statü dağıtım formülleri, beceri ölçeklemeleri, Bıçakçı Ninja patlayıcı kombo düzeni, sınıf kemerleri ve Tılsım Kopuş efsunları.',
    tags: ['Ejderha Gücü Şaman', 'Lycan', 'Bıçakçı Ninja', 'Statü', 'Kopuş'],
    highlights: [
      'Ejderha Gücü Şaman 2 INT + 1 DEX + 1 VIT döngüsüyle 90 INT, 90 VIT, 90 DEX hedefine gider.',
      'Lycan, Kırmızı Kurt Ruhu’nun INT ile güçlenmesi nedeniyle VIT 45’te durup 90 INT, 90 DEX, 90 STR tamamlar.',
      'Tılsımlarda bulunan "Savunmasından Kopuş" efsunları rakibin yüksek silah savunmasını kırar.',
    ],
    sections: [
      {
        heading: 'Sınıflara Göre Statü Dağıtım Formülleri',
        paragraphs: [
          'Her sınıfın becerileri farklı temel statülerden güç alır. Yanlış statü sırası hem PvE hızınızı düşürür hem de PvP’de hasar kaybına yol açar:',
        ],
        table: {
          headers: ['Sınıf / Dal', 'Gelişim Rotasyonu', 'Nihai Statü Hedefi & Beceri Notu'],
          rows: [
            ['Ejderha Gücü Şaman', 'INT 90 olana kadar 2 INT + 1 DEX + 1 VIT; sonra 1 DEX + 1 VIT', 'VIT 90 / INT 90 / DEX 90. Kükreme, Kutsama, Ejderha Yardımı ve Atış INT+DEX ile güçlenir.'],
            ['Lycan', 'VIT 45 olana kadar 3 VIT + 2 DEX + 1 INT + 1 STR; sonra 2 INT + 1 STR + 1 DEX', 'VIT 45 / INT 90 / DEX 90 / STR 90. Kırmızı ve Çivit Kurt Ruhu doğrudan INT ile ölçeklenir; Yırtma %20 kritik ve kanama vurur.'],
            ['Bıçakçı Ninja', 'DEX 90 → STR 90 → VIT 90 (veya erken oyunda 2 DEX + 1 VIT)', 'Suikast Kamuflaj ile güçlenir; Bıçak Çevirme 3x vuruş + zehir uygular; Hızlı Saldırı kaçış ve yaklaşma aracıdır.'],
          ],
        },
      },
      {
        heading: 'İleri PvP Ekipmanı: Tılsım Kopuşları ve Sınıf Kemerleri',
        paragraphs: [
          'Üst seviye PvP’de 100. seviye Dragon kasklar, Okyanus Ayakkabısı (PvP Beceri Savunması), Safir/Yakut/Grena/Zümrüt/Turmalin takılar ve sınıfa özel kemerler kullanılır: Ruh Kemeri (Canavar/PvE), Kral Kemeri (Savaşçı), Gölge Kemeri (Ninja), Runik Kemer (Sura), Büyükayı Kemeri (Şaman) ve Turmalin Kemer (Lycan).',
          'Tılsımlarda ise Yarı İnsan ve element dirençlerinin yanında rakibinizin silah savunmasını delmek için Kılıç, Çiftel, Bıçak, Ok, Pençe, Çan veya Yelpaze Savunmasından Kopuş efsunları aranır.',
        ],
      },
    ],
  },
  {
    id: 'guide-16',
    slug: 'canlilik-vit-statusu-hesaplama-ve-dex',
    title: 'Canlılık (VIT) Statüsü Ne İşe Yarar? Hesaplama ve DEX Karşılaştırması',
    category: 'Sınıf & Efsun Rehberleri',
    difficulty: 'Orta',
    readTime: '4 dk okuma',
    updatedLabel: '2025–2026 Güncel',
    summary:
      'Her 1 VIT puanının karaktere +40 HP ve her 5 VIT puanının +4 savunma kazandırması, VIT bonusu alan ekipman slotları ve VIT ile DEX arasındaki stratejik farklar.',
    tags: ['Canlılık', 'VIT', 'DEX', 'Statü Hesaplama', 'Savunma'],
    highlights: [
      '1 puan Canlılık (VIT) = +40 Maksimum HP; 5 puan Canlılık = +4 Fiziksel Savunma (0.8 savunma/VIT).',
      'Canlılık efsunu ekipmanlarda yalnızca Silahlara ve Kalkanlara gelebilir.',
    ],
    sections: [
      {
        heading: 'Canlılık (VIT) Matematiği ve Etkilenen Beceriler',
        paragraphs: [
          'Canlılık (VIT), karakterinizin hayatta kalma kapasitesini belirleyen ana dayanıklılık statüsüdür. Verdiğiniz her 1 VIT puanı karakterinize kalıcı olarak +40 Maksimum HP ekler; her 5 VIT puanı ise +4 Savunma kazandırır. Ayrıca doğal HP yenilenme hızını ve düşük oranda büyü savunmasını da destekler.',
          'Ekipmanlarda Canlılık (+12 Canlılık vb.) efsunu yalnızca Silahlar ve Kalkanlar üzerinden elde edilebilir. Savaşçı tarafında Kılıç Çevirme, Hamle, Güçlü Vuruş, Şiddetli Vuruş, Ruh Vuruşu, Kılıç Darbesi ve Güçlü Beden dayanıklılık ve VIT sinerjisiyle güçlenirken; yüksek hayatta kalma gerektiren PvP eşleşmelerinde kalkan üzerindeki +12 Canlılık kritik HP farkı yaratır.',
        ],
      },
      {
        heading: 'VIT mi, DEX (Çeviklik) mi Önce Verilmeli?',
        paragraphs: [
          'VIT görünür HP ve savunmayı artırarak ani patlama hasarlarına karşı koruma sağlar. DEX ise savuşturma (evasion) değerini yükselterek gelen vuruşların hasarını azaltır ve özellikle Ninja, Şaman ve Savaşçı saldırı becerilerinin gizli saldırı değerini artırır. Bu nedenle farm odaklı karakterlerde önce hasar/savuşturma statüsüyle birlikte VIT dengelenir; WS’lik karakterlerde ise zırh delme ve kritik baskısına dayanmak için VIT 90 tamamlanır.',
        ],
      },
    ],
  },
  {
    id: 'guide-17',
    slug: 'siniflarin-pvp-analizi-ve-lonca-yonetimi',
    title: 'Savaşçı, Sura, Ninja ve Şaman PvP Analizi + Lonca Yönetimi Rehberi',
    category: 'Sınıf & Efsun Rehberleri',
    difficulty: 'Orta',
    readTime: '6 dk okuma',
    updatedLabel: '2025–2026 Güncel',
    summary:
      'Dört ana sınıfın PvP arenadaki güçlü ve zayıf yönleri; 40. seviyede lonca kurulumu, 3 gün bekleme kuralı, Yer Değiştirme Yüzüğü ve lonca arazisi binaları.',
    tags: ['PvP Analizi', 'Lonca', 'Lonca Arazisi', 'Sura', 'Savaşçı'],
    highlights: [
      '40. seviyede Köy Gardiyanı’ndan 200.000 Yang karşılığında en fazla 12 karakterli isimle lonca kurulur.',
      'Bir loncadan çıkan oyuncu başka bir loncaya katılmak veya kurmak için 3 gün beklemek zorundadır.',
    ],
    sections: [
      {
        heading: 'Sınıfların PvP Güçlü ve Zayıf Yönleri',
        paragraphs: [
          'Lonca savaşlarında başarılı bir kadro kurabilmek için her sınıfın güçlü alanlarını ve kırılganlıklarını bilmek gerekir:',
        ],
        table: {
          headers: ['Sınıf', 'Güçlü Yanları', 'Zayıf Yanları'],
          rows: [
            ['Savaşçı', 'Yüksek HP ve savunma, güçlü yakın dövüş DPS ve alan kontrolü', 'Düşük hareket hızı, menzilli saldırı yok, büyü hasarına (Sura) kırılgan'],
            ['Sura', 'Fiziksel + büyü hibrit hasar, güçlü alan becerileri ve Büyü Çözme üstünlüğü', 'Yoğun SP tüketimi, beceri bekleme sürelerine bağımlılık'],
            ['Ninja', 'En yüksek kritik/ani patlama hasarı, hızlı kaçış/kiting, Kamuflaj baskını', 'Düşük zırh savunması, kalabalık savaşta dar alan etkisi'],
            ['Şaman', 'Takım kutsama/iyileştirme desteği, yüksek büyü hasarı ve dürtme gücü', 'Tekli hedefe anlık bitirici kombo düşüklüğü, yüksek SP ihtiyacı'],
          ],
        },
      },
      {
        heading: 'Lonca Kurulumu, Kurallar ve Lonca Arazisi',
        paragraphs: [
          'Karakteriniz 40. seviyeye ulaştığında Köy Gardiyanı üzerinden 200.000 Yang ödeyerek en fazla 12 karakterden oluşan bir lonca kurabilirsiniz. Bir loncadan ayrılan üyenin yeni bir loncaya girebilmesi için 3 gün bekleme süresi uygulanır. Lonca liderliğini devretmek için Nesne Market’te bulunan 95 EP değerindeki Yer Değiştirme Yüzüğü kullanılır.',
          'Lonca seviyesi yükseldikçe lonca logosu yüklenebilir, lonca savaşları açılabilir ve lonca arazisi satın alınarak üzerine Lonca Demircisi, Cevher İşleyicisi ve Güç Sunağı inşa edilebilir.',
        ],
      },
    ],
  },
];
