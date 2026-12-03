import { GuideItem } from '@/types/server';

export const GUIDES_PART_3: GuideItem[] = [
  {
    id: 'guide-18',
    slug: 'ejderha-tasi-simyasi-rehberi',
    title: 'Ejderha Taşı Simyası Rehberi (İşlenmemiş’ten Mitsi Kusursuz’a)',
    category: 'Sistemler & Geliştirme',
    difficulty: 'Orta',
    readTime: '6 dk okuma',
    updatedLabel: 'Güncel Kılavuz',
    summary:
      'O tuşuyla açılan simya paneli, 30. seviye Cor Draconis görevi, Sınıf/Saflık/Seviye geliştirme tablosu ve altı farklı ejderha taşının bonusları.',
    tags: ['Simya', 'Cor Draconis', 'Mitsi', 'Yakut', 'Simyacı'],
    highlights: [
      '30. seviyede Simyacı görevini açtıktan sonra her 10 Ejderha Taşı Parçası otomatik olarak 1 Cor Draconis’e dönüşür.',
      'Mitsi Yakut simyada Saldırı Değeri + Ortalama Zarar + Savunma kombinasyonu hasarınızı doğrudan %35’e kadar artırır.',
    ],
    sections: [
      {
        heading: 'Simya Başlangıcı ve Cor Draconis Üretimi',
        paragraphs: [
          'Karakteriniz 30. seviyeye ulaştığında Simyacı NPC’den "Ejderha Taşı Parçaları" görevini alın. Görev aktifken canavar ve metinlerden günlük 10 adet Ejderha Taşı Parçası topladığınızda bunlar otomatik olarak Cor Draconis’e dönüşür (günlük maks. 5 Cor Draconis; 110+ seviyede ek 3 Cor Draconis/Daemonis elde edilebilir).',
          'Simya paneli varsayılan olarak "O" tuşuyla açılır. Aynı anda iki farklı simya seti (örneğin 1. set Farm, 2. set PvP) dizip tek tıkla setler arasında geçiş yapabilirsiniz.',
        ],
      },
      {
        heading: 'Sınıf, Saflık, Seviye ve 6 Taşın Bonusları',
        paragraphs: [
          'Bir ejderha taşı üç boyutta geliştirilir: Sınıf (İşlenmemiş → Yontulmuş → Ender → Antika → Efsanevi → Mitsi), Saflık (Mat → Parlak → Tertemiz → Mükemmel → Kusursuz) ve Seviye (+0’dan +6’ya). Antika sınıfından itibaren taşlar ticarete açılır.',
        ],
        table: {
          headers: ['Ejderha Taşı Rengi', 'Ana Statü', 'Aranan İdeal Bonuslar'],
          rows: [
            ['Yakut (Kırmızı)', 'STR / Saldırı', 'Saldırı Değeri, Ortalama Zarar, Savunma / Ort. Direnişi'],
            ['Elmas (Beyaz)', 'INT / Beceri', 'Beceri Hasarı, Beceri Hasarına Karşı Koyma, Büyülü Saldırı'],
            ['Yeşim (Yeşil)', 'Max HP / SP', 'Maksimum HP, HP %, Hasar HP Absorbe / HP Yenileme'],
            ['Safir (Mavi)', 'DEX / PvP', 'Savaşçı / Ninja / Sura / Şaman / Lycan’a Karşı Güç ve Savunma'],
            ['Grena (Mor)', 'SP / Kritik', 'Büyü Savunması, Kritik Direnci, Delici Direnci, Hasar SP Absorbe'],
            ['Oniks (Siyah)', 'VIT / Direnç', 'Yakın Dövüş Bloklama, Ok Savuşturma, Delici & Kritik Direnci'],
          ],
        },
      },
    ],
  },
  {
    id: 'guide-19',
    slug: 'omuz-kusagi-rehberi-ve-emdirme',
    title: 'Omuz Kuşağı Rehberi: Emiş Oranları, Maliyet ve Emdirme Seçimi',
    category: 'Sistemler & Geliştirme',
    difficulty: 'Orta',
    readTime: '5 dk okuma',
    updatedLabel: 'Güncel Kılavuz',
    summary:
      'Teovahdan NPC’den kuşak üretimi, Basit (%1) seviyesinden Kişiye Özel (%11–25) seviyesine kombinasyon kuralları ve kuşağa silah mı zırh mı emdirilmesi gerektiği.',
    tags: ['Omuz Kuşağı', 'Teovahdan', 'Emiş Oranı', 'Zodyak Yay'],
    highlights: [
      'Kuşak kombinasyonu başarısız olduğunda 1. yuvadaki kuşak kalır, 2. yuvadaki kuşak yok olur.',
      '%19–25 emiş oranına ulaşan Kişiye Özel kuşaklar özel parıltı efektine sahip olur.',
      'Hasar için mutlaka yüksek Ortalama Zararlı / Saldırı Değerli bir silah (tercihen Yay) emdirin.',
    ],
    sections: [
      {
        heading: 'Kuşak Kademeleri ve Teovahdan Maliyeti',
        paragraphs: [
          'Herhangi bir seviye veya cinsiyet şartı olmadan tüm sınıfların kullanabildiği Omuz Kuşakları Teovahdan NPC’den üretilir ve yükseltilir:',
        ],
        table: {
          headers: ['Kuşak Kademesi', 'Emiş Oranı', 'Kombinasyon Ücreti', 'Görsel Efekt'],
          rows: [
            ['Basit Kuşak', '%1 (Sabit)', '100.000 Yang', 'Parıltısız'],
            ['Zarif Kuşak', '%5 (Sabit)', '200.000 Yang', 'Parıltısız'],
            ['Asil Kuşak', '%10 (Sabit)', '300.000 Yang', 'Parıltısız'],
            ['Kişiye Özel Kuşak', '%11 – %25 (Değişken)', '1.000.000 Yang', '%19–25 arası özel parlama'],
          ],
        },
      },
      {
        heading: 'Kuşağa Silah mı, Zırh mı Emdirilmeli?',
        paragraphs: [
          'Eşya emdirme işleminde kuşağa aktarılan eşya kalıcı olarak yok olur ve bonuslarının emiş oranı kadarlık kısmı (örneğin %25 kuşakta 4’te 1’i) karaktere geçer. Farm ve PvP’de maksimum hasar için yüksek saldırı değerli, Ortalama Zararlı (+45/+50 Ort) Zodyak Yay veya Havalı Çelik Yay emdirmek en verimli yöntemdir. Yalnızca tam savunma odaklı destek karakterler zırh emdirmeyi tercih edebilir.',
        ],
      },
    ],
  },
  {
    id: 'guide-20',
    slug: 'aura-giysileri-ve-runikler-rehberi',
    title: 'Aura Giysileri ve Ateş / Buz Runikleri Rehberi',
    category: 'Sistemler & Geliştirme',
    difficulty: 'İleri',
    readTime: '5 dk okuma',
    updatedLabel: 'Güncel Kılavuz',
    summary:
      'Genel, Sade, Soylu, Işıltılı, Gösterişli ve Parlak Aura Giysisi seviyeleri; Bilezik, Kolye, Küpe ve Kalkan bonuslarının %25’e kadar emilmesi ve Ateş/Buz Runiği kullanımı.',
    tags: ['Aura Giysisi', 'Parlak Aura', 'Ateş Runiği', 'Buz Runiği'],
    highlights: [
      'Zirve seviye olan Parlak Aura Giysisi, emdirilen kalkan veya takının bonuslarını %25 oranında karaktere aktarır.',
      'Sersemliğe Karşı Bağışıklık içeren bir kalkanı Aura’ya emdirmek zindanlarda kalkan değiştirme zorunluluğunu ortadan kaldırır.',
    ],
    sections: [
      {
        heading: 'Aura Giysisi Kademeleri ve Emdirme Mantığı',
        paragraphs: [
          'Omuz kuşağının aksine Aura Giysisi içine Silah/Zırh değil; Bilezik, Kolye, Küpe veya Kalkan emdirilir. Genel Aura Giysisi ile başlayan gelişim sırasıyla Sade, Soylu, Işıltılı, Gösterişli ve nihai Parlak Aura Giysisi kademelerine yükselir. Parlak aşamada emiş oranı %25’e ulaşır.',
          'Oyuncular arasında en yaygın taktik; içinde Sersemliğe Karşı Bağışıklık, Yarı-İnsan veya Yüksek Bloklama bulunan bir 61 seviye kalkanı ya da yüksek STR/Bloklama veren bir takıyı Aura Giysisi’ne emdirmektir.',
        ],
      },
      {
        heading: 'Auranın Ateş ve Buz Runikleri',
        paragraphs: [
          'Aura Giysisi’nin seviyesini yükseltmek için Auranın Ateş Runiği (10, 50, 100, 250 ve 500 EXP değerlerinde) ve Auranın Buz Runiği kullanılır. Bu runikler yüksek seviye bosslardan, etkinlik sandıklarından ve zindan droplarından elde edilir. Aura giysilerinin bir kısmı ticarete kapalı olduğundan üretim öncesi transfer kurallarını kontrol etmeniz önemlidir.',
        ],
      },
    ],
  },
  {
    id: 'guide-21',
    slug: 'tilsimlar-ve-element-gucu-rehberi',
    title: 'Tılsımlar, Element Gücü ve Kopuş Efsunları Rehberi',
    category: 'Sistemler & Geliştirme',
    difficulty: 'Orta',
    readTime: '5 dk okuma',
    updatedLabel: 'Güncel Kılavuz',
    summary:
      'Ateş, Buz, Şimşek, Rüzgar, Toprak ve Karanlık tılsımları; İrade ve Gizemli tılsımlar; +0 element kuralı, +basma seviyesi ayrımı ve boss/PvP efsunları.',
    tags: ['Tılsım', 'Element Gücü', 'Zodyak', 'İrade Tılsımı', 'Buz Tılsımı'],
    highlights: [
      'Element tılsımları +0 seviyesindeyken kendi element gücünü vermez; +1’e yükseltildiğinde aktifleşir.',
      '+40 gibi yüksek artı basamağı ile karakterin takma seviyesi (20 Lv) birbirine karıştırılmamalıdır.',
    ],
    sections: [
      {
        heading: '6 Element Tılsımı ve Yohara İrade Tılsımları',
        paragraphs: [
          'Tüm sınıfların kullanabildiği Zodyak kaynaklı 6 temel tılsım (Ateş, Buz, Şimşek, Rüzgar, Toprak, Karanlık) zindan ve harita yaratıklarının elementine göre devasa hasar artışı sağlar. İleri oyunda ise Yohara kıtasına özel STR, VIT ve INT İrade Tılsımları ile Gizemli Tılsım devreye girer.',
          'Önemli bir detay olarak tılsımlar +0 aşamasında kendi element gücünü (%1) vermez; mutlaka en az +1 seviyesine çıkarılmalıdır. Örneğin Hidra keserken +4/+10 arası Buz Tılsımı hasarınızı doğrudan katlar.',
        ],
        table: {
          headers: ['Tılsım', 'Öne Çıktığı Başlıca Harita / Boss'],
          rows: [
            ['Buz Tılsımı', 'Sürgün (bazı moblar), Nemere, Hidra'],
            ['Ateş Tılsımı', 'Doyyumhwan, Kırmızı Ejderha Kalesi (Razadör), Meley'],
            ['Şimşek Tılsımı', 'Sürgün Mağarası 1. ve 2. Kat'],
            ['Rüzgar Tılsımı', 'Büyülü Orman, Ochao Tapınağı'],
            ['Toprak Tılsımı', 'Jotun Thrym, Zodyak Tapınağı bazı katlar'],
            ['Karanlık Tılsımı', 'Şeytan Kulesi, Şeytan Katakombu, Azrail'],
          ],
        },
      },
    ],
  },
  {
    id: 'guide-22',
    slug: 'evcil-hayvan-ve-pet-sistemi-rehberi',
    title: 'Evcil Hayvan ve Pet Sistemi Rehberi (Boss & Yağma Petleri)',
    category: 'Sistemler & Geliştirme',
    difficulty: 'Orta',
    readTime: '5 dk okuma',
    updatedLabel: 'Güncel Kılavuz',
    summary:
      'Küçük Maymun’dan Razadör, Nemere, Meley, Nessie, Alastor ve Yavru Aamon’a tüm geliştirilebilir boss petleri; Tip 1–8 mekaniği ve standart/yağma pet farkları.',
    tags: ['Pet Sistemi', 'Razadör', 'Meley', 'Alastor', 'Yağma Peti'],
    highlights: [
      'Geliştirilebilir petlerde Tip (1–8) değeri HP, Savunma ve SP artış oranlarını belirler; Tip 6–8 en yüksek verimi verir.',
      'Aynı isme sahip standart ve "Yağma" petleri (ör. Bonsai vs. Bonsai Yağma) tamamen farklı özellikler sunar.',
    ],
    sections: [
      {
        heading: 'Geliştirilebilir Boss Petleri ve Beceri Seçimi',
        paragraphs: [
          'Kuluçka yumurtasından çıkarılan Küçük Maymun, Küçük Örümcek, Küçük Razadör, Küçük Nemere, Küçük Ejderha, Küçük Meley, Baashido Yavrusu, Tombik Cellatçık, Nessie, Azrailcik, Exedyar Yavrusu, Öfkeli Mini Alastor, Bebek Kumandan ve Yavru Aamon petleri karakterle birlikte seviye atlayarak kalıcı HP, Savunma ve SP kazandırır.',
          'Petiniz 81. seviyeye ve Kahraman aşamasına ulaştığında 3 beceri slotuna kadar kitap okutabilirsiniz. PvE için Canavar Avcısı, Berserker ve Engel (veya Delici); PvP için ise Berserker + Sınıf Savunmaları (Savaşçı/Sura/Ninja/Şaman) tercih edilir.',
        ],
      },
      {
        heading: 'Özel ve Yağma Petlerindeki İsim Farkına Dikkat',
        paragraphs: [
          'Etkinlik ve Nesne Market petlerinde aynı ismi taşıyan farklı sürümler vardır. Örneğin standart Bonsai peti yalnızca EXP bonusu verirken, "Bonsai (Yağma)" versiyonu yerdeki eşyaları otomatik toplar. Ay Feneri gibi petlerde ise renk varyantına göre verilen bonuslar değişir.',
        ],
      },
    ],
  },
  {
    id: 'guide-23',
    slug: 'ruh-kalintisi-canavar-karti-set-ve-gorev-kitaplari',
    title: 'Ruh Kalıntısı, Canavar Kartı (J), Set Bonusları ve Görev Kitapları',
    category: 'Sistemler & Geliştirme',
    difficulty: 'İleri',
    readTime: '6 dk okuma',
    updatedLabel: 'Güncel Kılavuz',
    summary:
      'Karaktere bağlı Ruh Kalıntısı (Ekle vs Yükle), J tuşu Canavar Kart Paneli aktarım kuralları, kademeli set bonusu hesaplaması, Görev Kitapları ve Durum Simgeleri.',
    tags: ['Ruh Kalıntısı', 'Canavar Kartı', 'Set Bonusu', 'Görev Kitabı', 'Üçüncü El'],
    highlights: [
      'Ruh Kalıntısı ekipmana değil doğrudan karaktere bağlanır; "Ekle" yeni bonus yazar, "Yükle" ise mevcut bonusun süresini doldurur.',
      'Canavar Kartı (J) ilerlemesi aynı sunucudaki yan karakterlerle paylaşılır ve sunucu birleşiminde taşınır ama Sunucu Aktarımı’nda aktarılmaz.',
      '2 Kat Yang durum simgesi yerden otomatik toplama yapmaz; otomatik toplama Üçüncü El simgesinin görevidir.',
    ],
    sections: [
      {
        heading: 'Ruh Kalıntısı ve Canavar Kartı (J) Kuralları',
        paragraphs: [
          'Ruh Kalıntısı sisteminde yeni kıtadan Kılıç, Koruyucu, Takı ve Işık ruhları toplanarak Chaegirab’dan alınan sınıfa özel kalıntıyla birleştirilir. Elde edilen bonuslar karaktere kalıcı işlenir; "Ekle" komutu slotlara bonus eklerken, "Yükle" komutu mevcut aktif bonusların çalışma süresini yeniler.',
          'J tuşuyla açılan Canavar Kart Paneli görevlerinden kalıcı statü ve dönüşüm puanı kazanırsınız. İlerleme aynı sunucu içindeki tüm yan karakterlerle seviye sınırı olmadan paylaşılır. Sıfırlama düğmelerini kullanırken mevcut görev ilerlemesinin silinip silinmediğine dikkat edin.',
        ],
      },
      {
        heading: 'Set Bonusları, Görev Kitapları ve Durum Simgeleri',
        paragraphs: [
          'Viking, Kış Hazinesi veya Wukong gibi kostüm/ekipman setlerinde bonuslar aynı sete ait 2 veya 3+ parça kuşandıkça açılır; üst kademeye geçtiğinizde önceki satırın üzerine eklenmez, doğrudan tablodaki yüksek kademenin değeri geçerli olur.',
          'Görev Kitapları’nda hedef yaratık sabit olsa da ödüller (Ruh Taşı, Cor Draconis, EXP, Yang) rastgele havuzdan verilir ve aynı seviye kitabın ödül listesi bölgeye göre (ör. Uzman kitabında Orman ile Doyyumhwan) değişir. Durum simgelerinde ise 2 Kat Yang yalnızca drop şansını artırır, otomatik toplamayı Üçüncü El yapar, Yağma Kartı ise toplanacak eşya türünü filtreler.',
        ],
      },
    ],
  },
  {
    id: 'guide-24',
    slug: 'iksirler-sebnemler-sular-ve-taslar',
    title: 'İksirler, Şebnemler, Sular, Bitkiler ve Zihin/Silah/Zırh Taşları',
    category: 'Sistemler & Geliştirme',
    difficulty: 'Orta',
    readTime: '6 dk okuma',
    updatedLabel: 'Güncel Kılavuz',
    summary:
      '7 şebnem rengi ve üretim suları (Dok, Sim, Bo, Hwal, Mong, Sambo, Zin, Yöng), element özütleri ve PvE/PvP tüm silah ve zırh taşları rehberi.',
    tags: ['Şebnem', 'İksirler', 'Sular', 'Zihin Taşları', 'Büyü Bozma'],
    highlights: [
      'Yeşil İksir saldırı hızını, Mor İksir hareket hızını artırır; şebnemler ise yüksek değer ve süreleriyle savaş belirleyicisidir.',
      'Silahlarda Büyük Canavar, Öldürücü Darbe, Kavrama, Soğutma, Büyü Bozma ve Sınıf Taşları; zırhlarda Hız, Savunma, Yaşam ve Savuşturma kullanılır.',
    ],
    sections: [
      {
        heading: 'Sular, Şebnemler ve Element Özütleri',
        paragraphs: [
          'Şeftali Çiçeği, Çan Çiçeği, Kaki Çiçeği ve Gango Kökü gibi bitkilerden Huahn-So ve Baek-Go aracılığıyla sular ve şebnemler üretilir. Kritik vuruş, delici vuruş, savunma, büyü direnci ve saldırı değeri veren 7 şebnem rengi (Kırmızı, Turuncu, Mavi, Beyaz, Yeşil, Sarı, Siyah) yüksek seviyeli bosslarda ve lonca savaşlarında zorunludur.',
        ],
        table: {
          headers: ['Şebnem / Su', 'Temel Katkı', 'Üretim Kaynağı / Not'],
          rows: [
            ['Kırmızı Şebnem', '+% Kritik Vuruş Şansı', 'Dok Suyu + Boş Şişe (PvE ve PvP için temel)'],
            ['Turuncu Şebnem', '+% Delici Vuruş Şansı', 'Sim Suyu + Boş Şişe (Yüksek savunmalı rakiplere karşı)'],
            ['Mavi Şebnem', '+ Saldırı Değeri', 'Zin Suyu + Boş Şişe (Düz vuruş hasarını artırır)'],
            ['Beyaz Şebnem', '+ Fiziksel Savunma', 'Sambo Suyu + Boş Şişe (Tanklık ve boss dayanımı)'],
            ['Yeşil Şebnem', '+% Büyüye Karşı Dayanıklılık', 'Mong Suyu + Boş Şişe (Sura ve Şaman hasarına karşı)'],
            ['Sarı Şebnem', '+% Saldırı Hızı', 'Bo Suyu + Boş Şişe (Metin kesim hızını artırır)'],
          ],
        },
      },
      {
        heading: 'Silah, Zırh ve İleri Seviye Zihin Taşları',
        paragraphs: [
          'PvE silahlarında Büyük Canavar Taşı, Öldürücü Darbe Taşı ve Kavrama Taşı üçlüsü standarttır. PvP silahlarında rakip yoğunluğuna göre Savaşçıdan, Ninjadan, Suradan, Şamandan ve Lycan’dan Koruyan Taşlar ile Soğutma Taşı ve Büyü Bozma Taşı tercih edilir. Zırhlarda ise Hız, Savunma, Yaşam, Kurnazlık, Savuşturma ve Büyü Bozma Taşı (Zırh) kullanılır; ileri oyunda Elementlerin Taşı, Ay Taşı, Canlılık, Direnç, Tecrübe, Kanama, Zehir ve Şeytanların Güç Taşı eklenir.',
        ],
      },
    ],
  },
  {
    id: 'guide-25',
    slug: 'biyolog-gorevleri-at-ve-sayfa-gorevleri',
    title: 'Biyolog Görevleri Tam Sıralama, Ödüller ve At/Sayfa Görevleri',
    category: 'Zindan & Boss Rehberleri',
    difficulty: 'Orta',
    readTime: '6 dk okuma',
    updatedLabel: 'Güncel Kılavuz',
    summary:
      '30. seviye Ork Dişi’nden 94 Seon-Pyeong seçimine ve Yohara SungMa görevlerine kadar eksiksiz biyolog zinciri, Baek-Go reçetesi, At ve Sayfa görevleri.',
    tags: ['Biyolog', 'Ork Dişi', 'Seon-Pyeong', 'Sayfa Görevi', 'SungMa'],
    highlights: [
      'Biyolog görevlerinden gelen bonuslar silinemez ve kalıcıdır; karakter gücünün yaklaşık %25’ini oluşturur.',
      '92 ve 94 görevlerinde Seon-Pyeong’dan seçeceğiniz HP, Savunma veya Saldırı Değeri buildinize göre belirlenmelidir.',
    ],
    sections: [
      {
        heading: 'Biyolog Chaegirab ve Seon-Pyeong Tam Görev Tablosu',
        paragraphs: [
          'Her görevi tamamladıktan sonra Baek-Go’ya giderek kalıcı ödül iksirini teslim almayı unutmayın:',
        ],
        table: {
          headers: ['Seviye', 'Görev Eşyası & Adedi', 'Düştüğü Yer', 'Kalıcı Ödül'],
          rows: [
            ['30', 'Ork Dişi (10)', 'Seungryong Vadisi (Orklar)', '+%10 Hareket Hızı'],
            ['40', 'Lanet Kitabı (15)', 'Tapınak Çevresi (Mistikler)', '+%5 Saldırı Hızı'],
            ['50', 'Şeytan Hatırası (15)', 'Şeytan Kulesi', '+60 Kalıcı Savunma'],
            ['60', 'Buz Topu (20)', 'Sohan Dağı (Buz Golemleri)', '+50 Kalıcı Saldırı Değeri'],
            ['70', 'Zelkova Dalı (25)', 'Hayalet & Kızıl Orman', '+%11 Hareket Hızı, +%10 Hasar Azaltma'],
            ['80', 'Tugyis Tabelası (30)', 'Devler Diyarı', '+%6 Saldırı Hızı, +%10 Saldırı Değeri'],
            ['85', 'Kırmızı Hayalet Ağaç Dalı (40)', 'Kızıl Orman', '+%10 Tüm Sınıflara Karşı Savunma'],
            ['90', 'Liderin Notları (50)', 'Tüm Alan Bossları', '+%8 Yarı-İnsanlara Karşı Güç'],
            ['92 & 94', 'Kemgöz & Bilgelik Mücevheri', 'Sürgün Mağarası 2. Kat', 'Seçimli: Max HP / Savunma / Saldırı Değeri'],
          ],
        },
      },
      {
        heading: 'Yohara SungMa, At ve Sayfa Görevleri',
        paragraphs: [
          'Şampiyon Seviyesi açıldığında yeni kıtada SungMa İradesi (STR, VIT, RES, INT) biyolog görevleri başlar. Erken oyunda ise Uriel’in Sayfa Görevleri yüksek miktarda EXP kazandırırken, Seyis’in At Görevleri (1–10 Normal, 11 Zırhlı, 21 Askeri At) binek üstü vuruş ve kaçış becerilerini açar.',
        ],
      },
    ],
  },
  {
    id: 'guide-26',
    slug: 'surgun-magarasi-giris-efsun-droplar-general',
    title: 'Sürgün Mağarası: Giriş Şartları, Kasılma Efsunları, Droplar ve 2. Kat General',
    category: 'Zindan & Boss Rehberleri',
    difficulty: 'Orta',
    readTime: '6 dk okuma',
    updatedLabel: 'Güncel Kılavuz',
    summary:
      '75 seviye + Kan Taşı giriş şartı, Zaman Çatlağı (110) farkı, 75–90 en verimli EXP aralığı, Şeytan/Şimşek/Ok efsunları ve Kıvrık Anahtar için 2. Kat General noktaları.',
    tags: ['Sürgün Mağarası', 'Kan Taşı', 'Şimşek Direnci', 'General', 'Kıvrık Anahtar'],
    highlights: [
      'Klasik Sürgün Mağarası giriş sınırı 75 seviye + Kan Taşı’dır (110 seviye sınırı Zaman Çatlağı haritasına aittir).',
      'En verimli EXP aralığı 75–90 arasıdır; 95. seviyeden sonra EXP verimi belirgin biçimde düşer.',
      'Sürgün’de hayatta kalmanın anahtarı Şimşek Direnci, Şeytanlara Karşı Güç ve HP Absorbe üçlüsüdür.',
    ],
    sections: [
      {
        heading: 'Giriş Şartları, Level Verimi ve Droplar',
        paragraphs: [
          'Seungryong Vadisi’nin sol alt köşesindeki Koe-Pung NPC’den Kan Taşı ile girilen Sürgün Mağarası 1. ve 2. Kat, 75 ila 95 seviyeleri arasındaki ana kasılma bölgesidir. Yaratıklardan Buz Parçası, +75 seviye silahları (Zehir Kılıcı, Kin Kılıcı, Orkide Çan, Havalı Çelik Yay), 66 seviye zırhları ve Ruh Taşı elde edilir.',
        ],
      },
      {
        heading: 'Sürgün Efsunları ve 2. Kat General Rehberi',
        paragraphs: [
          'Sürgün Mağarası’nda Setaou okçuları ve komutanları yüksek şimşek ve delici hasar vurur. Rahat otomatik av veya manuel kasılma için toplamda %60+ Şeytanlara Karşı Güç, %50–70 Şimşek Direnci, %20+ HP Absorbe ve Oklardan Korunma Şansı dizin.',
          'Beran-Setaou (Mavi Ejderha) odasına girebilmek için gereken Kıvrık Anahtar ise Sürgün Mağarası 2. Kat’ın belirli koridor ve son oda köşelerinde doğan General ve Komutan bosslarından düşürülür.',
        ],
      },
    ],
  },
  {
    id: 'guide-27',
    slug: 'solo-hidra-ve-meley-boss-optimizasyon-rehberi',
    title: 'Solo Hidra ve Meley Boss Optimizasyon Rehberi (2026)',
    category: 'Zindan & Boss Rehberleri',
    difficulty: 'İleri',
    readTime: '6 dk okuma',
    updatedLabel: '2026 Güncel Meta',
    summary:
      'Biyolog ve temel itemleri tamamladığı hâlde solo Hidra veya Meley’de hasarı yetmeyen oyuncular için 2026 güncel hasar artırma kontrol listesi ve buffer Şaman optimizasyonu.',
    tags: ['Solo Hidra', 'Meley', 'Buz Tılsımı', 'Zodyak Yay', 'STR'],
    highlights: [
      'Hidra’da 18k düz vuruştan 22k+ bandına çıkmak için Buzun Gücü, yüksek artılı Buz Tılsımı ve 50 STR parçaları belirleyicidir.',
      'Meley heykellerinde hasarı katlamak için 8 Metin + STR içeren özel bir Metinli Kolye bulundurun.',
      '6/7. efsunlarda Kahraman setiniz yoksa Canavar yerine Ortalama Zarar veya Delici tercih edin.',
    ],
    sections: [
      {
        heading: 'Hidra’da Hasar Neden Yetmez? 5 Kritik Düzeltme',
        paragraphs: [
          'Biyolog görevlerini bitirmiş, +9 Zodyak Yay emdirilmiş kuşağa ve Sersemlik bağışıklıklı Aura’ya sahip olmanıza rağmen solo Hidra’da 18k hasarda takılı kalıyorsanız, eksik olan genellikle ham STR ve element çarpanlarıdır. Aşağıdaki 5 adımı sırasıyla uygulayın:',
        ],
        bullets: [
          'Nazar Tılsımı + Minidal + Saldırı Markası kombinasyonunu aktif edin ve 35–40 STR veren eşyalarınızı 50 STR parçalarla güncelleyin.',
          'Silahınızda mutlaka en az 22 civarı Buz Elementi bulundurun ve Buzun Gücü bonusunu tamamlayın.',
          '6/7. efsunlarda Kahraman set bonusu taşımıyorsanız Canavar yerine Ortalama Zarar ve Delici Vuruş Şansı seçin (Soylu set Berserker desteği sağlar).',
          'Buz Tılsımı seviyenizi yükseltin; Hidra’daki tek başına en büyük DPS sıçramasını Tılsım ve Kuşak ortalaması sağlar.',
          'Buffer Şamanınızın Ejderha Yardımı becerisini mutlaka Grand/Perfect seviyesine çıkarıp Ayaz Gücü desteğini aktif edin.',
        ],
      },
      {
        heading: 'Meley İni Heykelleri İçin Ekipman Dokunuşu',
        paragraphs: [
          'Meley İni’ndeki ejderha heykelleri metin taşı kategorisinde hasar alır. Bu yüzden standart boss kolyenizin yanına 8 Metin + 50 STR içeren bir Metinli Kolye eklemek heykel kesim sürenizi ciddi ölçüde kısaltır. Tüm optimizasyonlar birleştiğinde hasarınız 18k’dan 22k+ bandına yükselerek ilk solo kesimi almanızı sağlar.',
        ],
      },
    ],
  },
  {
    id: 'guide-28',
    slug: 'zodyak-nemere-razador-yohara-ve-cehennem-kulesi',
    title: 'Zodyak Tapınağı, Nemere, Razadör ve Yohara / Cehennem Kulesi',
    category: 'Zindan & Boss Rehberleri',
    difficulty: 'İleri',
    readTime: '7 dk okuma',
    updatedLabel: '2026 Güncel Meta',
    summary:
      'Zodyak tüccar ve sabit kat zamanlamasıyla kârı %30–50 artırma taktiği, Nemere ve Razadör grup kurgusu, Yohara 1–30 Şampiyon Seviyesi ve 50 katlı Cehennem Kulesi.',
    tags: ['Zodyak', 'Nemere', 'Razadör', 'Yohara', 'Cehennem Kulesi'],
    highlights: [
      'Zodyak Tapınağı’nda sabit kat saatlerini ve tüccar ihtimalini takip etmek bilet/prizma israfını önleyip kârı %30–50 artırır.',
      'Sung Mahi’nin Cehennem Kulesi’nde dışarıdaki normal iksirler çalışmaz; yalnızca Kule İksirleri kullanılabilir.',
    ],
    sections: [
      {
        heading: 'Zodyak Tapınağı Verimlilik Taktiği',
        paragraphs: [
          'Zodyak Tapınağı oyundaki en yüksek getirili zindanlardan biridir ancak rastgele zamanlarda girmek Animasyon Biletleri ve Prizmaların boşa gitmesine yol açar. Sabit kat döngülerini ve tüccar çıkma olasılığı yüksek olan gün/saat aralıklarını takip ederek yalnızca tüccar ve hedef sandık ihtimali yüksek turlara girmek kazancınızı %30 ile %50 arasında artırır.',
        ],
      },
      {
        heading: 'Nemere, Razadör ve Yohara / Sung Mahi Cehennem Kulesi',
        paragraphs: [
          'Buz temalı 9 katlı Nemere’nin Gözetleme Kulesi’nde 1 saatlik süre sınırı vardır ve özel katlar için grupta Ninja ile Şaman bulunması şarttır. Kırmızı Ejderha Kalesi’ndeki 108 seviye Ateş patronu Razadör içinse yüksek Ateş Direnci, Şaman desteği ve güçlü düz vuruşlu Savaşçı/Lycan/Okçu grubu gerekir.',
          '120. seviyeden sonra Hidra’yı kesip Hidra’nın Yüzüğü’nü alan oyuncular Yohara kıtasına geçer ve AlexeiN heykeli üzerinden 1–30 Şampiyon Seviyesi kasarak Eldiven Lisans ile Dongan Ovası görevlerini açar. Buradaki 50 katlı solo zindan Sung Mahi’nin Cehennem Kulesi’ne Kafatası Flaması ile girilir; her katta 3 oda düzeni bulunur ve yalnızca Kule İksirleri aktiftir.',
        ],
      },
    ],
  },
  {
    id: 'guide-29',
    slug: 'ejderha-atesi-jotun-ork-reisi-ve-alan-bosslari',
    title: 'Ejderha Ateşi Burnu, Jotun Thrym, Ork Reisi ve Klasik Alan Bossları',
    category: 'Zindan & Boss Rehberleri',
    difficulty: 'Orta',
    readTime: '6 dk okuma',
    updatedLabel: 'Güncel Kılavuz',
    summary:
      '90+ Ejderha Ateşi Burnu haritası, Jotun Thrym için %20 Orklara Karşı Güçlü kuralı, Ork Reisi, Güçlü Buz Cadısı, Alev Kral, Dokuz Kuyruk ve Sarı Kaplan Hayaleti.',
    tags: ['Jotun Thrym', 'Ork Efsunu', 'Buz Cadısı', 'Ork Reisi', 'Alan Bossları'],
    highlights: [
      'Jotun Thrym patronu Ork ırkından sayılır; Küpe, Kask, Kalkan, Silah ve Bilezikte %20 Orklara Karşı Güçlü şarttır.',
      'Sürgün 1. Kat sonundaki Güçlü Buz Cadısı +4 taşlar, 66 zırhları ve takılar için yüksek rekabetli bir hedeftir.',
    ],
    sections: [
      {
        heading: 'Ejderha Ateşi Burnu ve Jotun Thrym Efsun Sırrı',
        paragraphs: [
          '90. seviyeden itibaren Işınlanma Yüzüğü ile ulaşılan Ejderha Ateşi Burnu, yüksek değerli maden damarları ve dönüşüm malzemesi düşüren bosslarıyla kritik bir geçiş haritasıdır. Efsunlu Orman’daki Jotun Thrym bossunda ise oyuncuların en sık yaptığı hata Şeytan efsunu dizmektir; oysa Jotun Thrym Ork sınıfındadır ve en yüksek hasar için tüm ilgili slotlarda %20 Orklara Karşı Güçlü gerekir.',
        ],
      },
      {
        heading: 'Klasik Alan Bossları Harita Özeti',
        paragraphs: [
          'Erken ve orta oyunda en çok aranan alan bosslarının çıktığı bölgeler ve temel dropları şöyledir:',
        ],
        table: {
          headers: ['Boss Adı', 'Çıktığı Bölge', 'Öne Çıkan Droplar'],
          rows: [
            ['Vahşi Uzman & Yüzbaşı', '2. Köy & Vadi Girişi', 'Dolunay Kılıcı, KDP, Gümüş Bilezik'],
            ['Ork Reisi', 'Seungryong Vadisi Merkez', 'Ork Reisi Sandığı, Ruh Taşı, Dönüşüm Küresi'],
            ['Maymun Lordu', 'Zor Maymun Zindanı Sonu', 'Ruh Taşı, At Bitkileri, Maymun Kanı'],
            ['Kraliçe Örümcek & Çöl Kaplumbağası', 'Örümcek Zindanı 1. Kat / Çöl', 'Patron Sandığı, 61 Zırh/Kalkanlar'],
            ['Alev Kral & Dokuz Kuyruk & Sarı Kaplan', 'Doyyumhwan / Sohan / Tapınak', 'Patron Sandığı, Ruh Taşı, Liderin Notları'],
            ['Güçlü Buz Cadısı', 'Sürgün Mağarası 1. Kat Sonu', '+4 Taşlar, 66 Lv Zırhlar, +7 Takılar, Kan Taşı'],
          ],
        },
      },
    ],
  },
];
