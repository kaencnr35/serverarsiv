/* eslint-disable @typescript-eslint/no-require-imports */
'use strict';

const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env.local') });

const {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  Client,
  EmbedBuilder,
  Events,
  GatewayIntentBits,
  PermissionsBitField,
} = require('discord.js');

const BOT_TOKEN = process.env.DISCORD_BOT_TOKEN;
const GUILD_ID = process.env.DISCORD_GUILD_ID;

if (!BOT_TOKEN || !GUILD_ID) {
  console.error(
    '❌ Hata: .env.local içinde DISCORD_BOT_TOKEN ve DISCORD_GUILD_ID tanımlı olmalıdır.'
  );
  process.exit(1);
}

const BRAND_COLORS = {
  GOLD: 0xf4c861,
  EMBER: 0xe5391b,
  STEEL: 0x2f323b,
};

const ROLES_CONFIG = [
  {
    name: 'Kurucu',
    color: 0xdc2626, // Kırmızı
    hoist: true,
    permissions: [PermissionsBitField.Flags.Administrator],
  },
  {
    name: 'Moderatör',
    color: 0x2563eb, // Mavi
    hoist: true,
    permissions: [
      PermissionsBitField.Flags.ManageMessages,
      PermissionsBitField.Flags.KickMembers,
      PermissionsBitField.Flags.BanMembers,
      PermissionsBitField.Flags.ModerateMembers,
      PermissionsBitField.Flags.ManageNicknames,
      PermissionsBitField.Flags.ViewChannel,
      PermissionsBitField.Flags.SendMessages,
    ],
  },
  {
    name: 'Sunucu Sahibi',
    color: 0xf4c861, // Altın Sarısı
    hoist: true,
    permissions: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages],
  },
  {
    name: 'Yayıncı',
    color: 0x9333ea, // Mor
    hoist: true,
    permissions: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages],
  },
  {
    name: 'Lonca Lideri',
    color: 0x16a34a, // Yeşil
    hoist: true,
    permissions: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages],
  },
  {
    name: 'Üye',
    color: 0x9ca3af, // Gri
    hoist: false,
    permissions: [
      PermissionsBitField.Flags.ViewChannel,
      PermissionsBitField.Flags.SendMessages,
      PermissionsBitField.Flags.ReadMessageHistory,
      PermissionsBitField.Flags.AddReactions,
    ],
  },
];

async function ensureRoles(guild) {
  console.log('🎭 Roller oluşturuluyor / güncelleniyor...');
  await guild.roles.fetch();
  const roleMap = {};

  for (const cfg of ROLES_CONFIG) {
    try {
      const existing = guild.roles.cache.find((r) => r.name === cfg.name);
      if (existing) {
        const updated = await existing.edit({
          color: cfg.color,
          hoist: cfg.hoist,
          permissions: cfg.permissions,
          reason: 'ServerArşiv otomatik Discord kurulumu',
        });
        roleMap[cfg.name] = updated;
        console.log(`   ↻ Rol güncellendi: ${cfg.name}`);
      } else {
        const created = await guild.roles.create({
          name: cfg.name,
          color: cfg.color,
          hoist: cfg.hoist,
          permissions: cfg.permissions,
          reason: 'ServerArşiv otomatik Discord kurulumu',
        });
        roleMap[cfg.name] = created;
        console.log(`   ✅ Rol oluşturuldu: ${cfg.name}`);
      }
    } catch (err) {
      console.warn(`   ⚠️ Rol işlenemedi (${cfg.name}): ${err.message}`);
    }
  }

  return roleMap;
}

async function clearExistingChannels(guild) {
  console.log('🧹 Eski kanallar ve kategoriler temizleniyor...');
  const channels = await guild.channels.fetch();

  const nonCategories = channels.filter(
    (ch) => ch && ch.type !== ChannelType.GuildCategory
  );
  const categories = channels.filter(
    (ch) => ch && ch.type === ChannelType.GuildCategory
  );

  for (const ch of nonCategories.values()) {
    try {
      await ch.delete('ServerArşiv temiz kurulum');
      console.log(`   🗑️ Kanal silindi: #${ch.name}`);
    } catch (err) {
      console.warn(`   ⚠️ Kanal silinemedi (#${ch.name}): ${err.message}`);
    }
  }

  for (const cat of categories.values()) {
    try {
      await cat.delete('ServerArşiv temiz kurulum');
      console.log(`   🗑️ Kategori silindi: ${cat.name}`);
    } catch (err) {
      console.warn(`   ⚠️ Kategori silinemedi (${cat.name}): ${err.message}`);
    }
  }
}

function buildAdminOnlyOverwrites(guild, roleMap, allowReactions = false) {
  const overwrites = [
    {
      id: guild.roles.everyone.id,
      allow: [
        PermissionsBitField.Flags.ViewChannel,
        PermissionsBitField.Flags.ReadMessageHistory,
        ...(allowReactions ? [PermissionsBitField.Flags.AddReactions] : []),
      ],
      deny: [
        PermissionsBitField.Flags.SendMessages,
        PermissionsBitField.Flags.SendMessagesInThreads,
        PermissionsBitField.Flags.CreatePublicThreads,
      ],
    },
  ];

  if (roleMap['Kurucu']) {
    overwrites.push({
      id: roleMap['Kurucu'].id,
      allow: [
        PermissionsBitField.Flags.ViewChannel,
        PermissionsBitField.Flags.SendMessages,
        PermissionsBitField.Flags.ManageMessages,
      ],
    });
  }

  if (roleMap['Moderatör']) {
    overwrites.push({
      id: roleMap['Moderatör'].id,
      allow: [
        PermissionsBitField.Flags.ViewChannel,
        PermissionsBitField.Flags.SendMessages,
        PermissionsBitField.Flags.ManageMessages,
      ],
    });
  }

  return overwrites;
}

function buildPublicOverwrites(guild) {
  return [
    {
      id: guild.roles.everyone.id,
      allow: [
        PermissionsBitField.Flags.ViewChannel,
        PermissionsBitField.Flags.SendMessages,
        PermissionsBitField.Flags.ReadMessageHistory,
        PermissionsBitField.Flags.AddReactions,
        PermissionsBitField.Flags.AttachFiles,
        PermissionsBitField.Flags.EmbedLinks,
      ],
    },
  ];
}

async function setupServer(guild) {
  const roleMap = await ensureRoles(guild);
  await clearExistingChannels(guild);

  console.log('🏗️ Kategoriler ve kanallar oluşturuluyor...');

  // 1. 📢 BİLGİLENDİRME
  const catInfo = await guild.channels.create({
    name: '📢 BİLGİLENDİRME',
    type: ChannelType.GuildCategory,
  });

  const chKurallar = await guild.channels.create({
    name: 'kurallar',
    type: ChannelType.GuildText,
    parent: catInfo.id,
    topic: 'ServerArşiv topluluk kuralları ve hoş geldiniz rehberi.',
    permissionOverwrites: buildAdminOnlyOverwrites(guild, roleMap, true),
  });

  const kurallarEmbed = new EmbedBuilder()
    .setColor(BRAND_COLORS.GOLD)
    .setTitle('⚔️ ServerArşiv Topluluğuna Hoş Geldiniz!')
    .setDescription(
      'Türkiye’nin en güncel Metin2 PvP sunucu arşivi, lonca tanıtım ve oyuncu rehberi topluluğuna katıldınız. Düzenli ve keyifli bir ortam için lütfen aşağıdaki kurallara uyun:'
    )
    .addFields(
      {
        name: '1️⃣ Saygı ve İletişim',
        value: 'Üyelere, yayıncılara ve sunucu sahiplerine karşı hakaret, küfür ve kışkırtıcı dil yasaktır.',
      },
      {
        name: '2️⃣ İzinsiz Reklam Yasaktır',
        value: 'Onaysız sunucu reklamı, Discord davet linki ve referans bağlantısı paylaşımı yasaktır. Reklam için **#reklam-ve-isbirligi** kanalını inceleyin.',
      },
      {
        name: '3️⃣ Dolandırıcılık & Hesap Güvenliği',
        value: 'Yasal olmayan item/hesap ticareti, kimlik taklidi ve sahte link paylaşımı kalıcı uzaklaştırma sebebidir.',
      },
      {
        name: '4️⃣ Kanal Amacına Uygun Paylaşım',
        value: 'Lonca ilanlarınızı **#lonca-tanitim** kanalında, sohbetinizi **#genel-sohbet** kanalında paylaşın.',
      }
    )
    .setFooter({ text: 'ServerArşiv • Metin2 PvP Arşivi & Topluluk Merkezi' })
    .setTimestamp();

  const rulesMsg = await chKurallar.send({ embeds: [kurallarEmbed] });
  await rulesMsg.pin().catch(() => {});

  const chDuyurular = await guild.channels.create({
    name: 'duyurular',
    type: ChannelType.GuildText,
    parent: catInfo.id,
    topic: 'Resmi ServerArşiv duyuruları, güncellemeler ve etkinlik haberleri.',
    permissionOverwrites: buildAdminOnlyOverwrites(guild, roleMap, true),
  });

  const duyuruEmbed = new EmbedBuilder()
    .setColor(BRAND_COLORS.EMBER)
    .setTitle('📢 ServerArşiv Resmi Duyuru Kanalı')
    .setDescription(
      'Web sitemizdeki yeni sezon açılışları, büyük ödüllü turnuva haberleri, Discord çekilişleri ve platform güncellemeleri anlık olarak buradan paylaşılacaktır.\n\n🔔 Bildirimleri açık tutmayı unutmayın!'
    )
    .setFooter({ text: 'ServerArşiv Yönetim Ekibi' });
  await chDuyurular.send({ embeds: [duyuruEmbed] });

  const chReklam = await guild.channels.create({
    name: 'reklam-ve-isbirligi',
    type: ChannelType.GuildText,
    parent: catInfo.id,
    topic: 'Sunucu tanıtımı, VIP vitrin paketleri ve yayıncı işbirlikleri.',
    permissionOverwrites: buildAdminOnlyOverwrites(guild, roleMap, false),
  });

  const reklamEmbed = new EmbedBuilder()
    .setColor(BRAND_COLORS.GOLD)
    .setTitle('👑 ServerArşiv Reklam ve VIP İşbirliği Paketleri')
    .setDescription(
      'Yeni açılacak Metin2 PvP sunucunuzu binlerce aktif oyuncuya ulaştırmak için VIP vitrin ve Discord sabit reklam paketlerimizi inceleyin:'
    )
    .addFields(
      {
        name: '🔥 EFSANE VIP Paketi (En Popüler)',
        value:
          '• Web sitesi en üst VIP vitrin (Altın Çerçeve + Canlı Sayaç)\n• Discord `#vip-sunucular` sabit iğneli tanıtım + `@everyone` duyuru\n• Haftalık bülten ve yayıncı paylaşım önceliği\n**Ücret:** Teklif / Sezonluk Anlaşma',
      },
      {
        name: '🏆 ALTIN VIP Paketi',
        value:
          '• Web sitesi Sponsorlu / VIP vitrin alanı\n• `#vip-sunucular` kanalında zengin kartlı paylaşım\n• Açılış günü geri sayım hatırlatması\n**Ücret:** Teklif / Haftalık Paket',
      },
      {
        name: '📩 İletişim & Başvuru',
        value: 'Detaylı fiyatlandırma ve müsait tarihler için **#reklam-ticket** kanalından talep oluşturabilirsiniz.',
      }
    )
    .setFooter({ text: 'ServerArşiv Reklam Departmanı' });
  await chReklam.send({ embeds: [reklamEmbed] });

  // 2. 🔥 SUNUCU TAKVİMİ
  const catTakvim = await guild.channels.create({
    name: '🔥 SUNUCU TAKVİMİ',
    type: ChannelType.GuildCategory,
  });

  const chVip = await guild.channels.create({
    name: 'vip-sunucular',
    type: ChannelType.GuildText,
    parent: catTakvim.id,
    topic: 'Sponsorlu ve VIP Metin2 PvP sunucu vitrini.',
    permissionOverwrites: buildAdminOnlyOverwrites(guild, roleMap, true),
  });

  const vipSampleEmbed = new EmbedBuilder()
    .setColor(BRAND_COLORS.GOLD)
    .setTitle('👑 [VIP VİTRİN] AresMT2 • 1-99 Oldschool Emek')
    .setDescription(
      'Gerçek 2008 ruhu, sıfır pay-to-win ve her hafta sonu yüksek rekabetli Lonca Arena Turnuvaları!'
    )
    .addFields(
      { name: '⚔️ Level Aralığı', value: '`1-99`', inline: true },
      { name: '🔥 Sunucu Türü', value: '`Emek`', inline: true },
      { name: '🏆 Ödül Havuzu', value: '`250.000 TL`', inline: true },
      {
        name: '✨ Öne Çıkan Özellikler',
        value: '• Dolunay & KDP Düşürmeli\n• Simyasız & Kuşaksız Sade Yapı\n• Offline Pazar & Gelişmiş Hile Koruması',
      }
    )
    .setFooter({ text: 'ServerArşiv VIP Sunucu Vitrini • İğnelenmiş Tanıtım' });
  const vipMsg = await chVip.send({ embeds: [vipSampleEmbed] });
  await vipMsg.pin().catch(() => {});

  const chBuHafta = await guild.channels.create({
    name: 'bu-hafta-acilanlar',
    type: ChannelType.GuildText,
    parent: catTakvim.id,
    topic: 'Bu hafta açılışı gerçekleşecek tüm Metin2 PvP sunucuları.',
    permissionOverwrites: buildAdminOnlyOverwrites(guild, roleMap, true),
  });

  const haftaEmbed = new EmbedBuilder()
    .setColor(BRAND_COLORS.EMBER)
    .setTitle('📅 Bu Hafta Açılacak Metin2 PvP Sunucuları')
    .setDescription(
      'Önümüzdeki 7 gün içinde açılacak 1-99, 1-105, 55-120 ve 1-120 sunucularının güncel açılış saatleri burada paylaşılır. Tüm canlı geri sayımlar için **ServerArşiv** web sitemizi ziyaret edin!'
    );
  await chBuHafta.send({ embeds: [haftaEmbed] });

  // 3. ⚔️ TOPLULUK
  const catTopluluk = await guild.channels.create({
    name: '⚔️ TOPLULUK',
    type: ChannelType.GuildCategory,
  });

  const chSohbet = await guild.channels.create({
    name: 'genel-sohbet',
    type: ChannelType.GuildText,
    parent: catTopluluk.id,
    topic: 'Metin2 PvP oyuncuları için serbest sohbet, efsun ve sunucu tartışma kanalı.',
    permissionOverwrites: buildPublicOverwrites(guild),
  });
  await chSohbet.send(
    '👋 **ServerArşiv Genel Sohbet** kanalına hoş geldiniz! Hangi sunucuda veya krallıkta başladığınızı paylaşabilirsiniz.'
  );

  const chLonca = await guild.channels.create({
    name: 'lonca-tanitim',
    type: ChannelType.GuildText,
    parent: catTopluluk.id,
    topic: 'Lonca tanıtımları, üye alım ilanları ve ekip arama kanalı.',
    permissionOverwrites: buildPublicOverwrites(guild),
  });

  const loncaTemplateEmbed = new EmbedBuilder()
    .setColor(0x16a34a)
    .setTitle('🛡️ Lonca Tanıtım Şablonu')
    .setDescription(
      'Ekibinizi tanıtırken aşağıdaki şablonu kullanmanız oyuncuların sizi bulmasını kolaylaştırır:\n\n' +
        '**• Lonca Adı & Tag:**\n' +
        '**• Krallık:** (Shinsoo / Chunjo / Jinno)\n' +
        '**• Hedef Sunucu & Yapı:** (Örn: 1-99 Emek)\n' +
        '**• Alım Şartları:** (Discord / Savaş Katılımı)\n' +
        '**• İletişim:**'
    );
  const loncaMsg = await chLonca.send({ embeds: [loncaTemplateEmbed] });
  await loncaMsg.pin().catch(() => {});

  const chCekilis = await guild.channels.create({
    name: 'cekilisler',
    type: ChannelType.GuildText,
    parent: catTopluluk.id,
    topic: 'EP kuponu, kostüm ve sunucu açılış destek çekilişleri.',
    permissionOverwrites: buildAdminOnlyOverwrites(guild, roleMap, true),
  });

  const cekilisEmbed = new EmbedBuilder()
    .setColor(BRAND_COLORS.GOLD)
    .setTitle('🎁 ServerArşiv Çekilişler Kanalı')
    .setDescription(
      'Her yeni VIP sunucu açılışında EP kuponu, başlangıç destek paketi ve özel Discord rolleri için çekilişler burada düzenlenir.'
    );
  await chCekilis.send({ embeds: [cekilisEmbed] });

  // 4. 🎫 DESTEK & İLETİŞİM
  const catDestek = await guild.channels.create({
    name: '🎫 DESTEK & İLETİŞİM',
    type: ChannelType.GuildCategory,
  });

  const chTicket = await guild.channels.create({
    name: 'reklam-ticket',
    type: ChannelType.GuildText,
    parent: catDestek.id,
    topic: 'VIP sunucu reklamı ve işbirliği talepleri için destek kanalı.',
    permissionOverwrites: buildAdminOnlyOverwrites(guild, roleMap, false),
  });

  const ticketEmbed = new EmbedBuilder()
    .setColor(BRAND_COLORS.EMBER)
    .setTitle('🎫 ServerArşiv Reklam & Destek Merkezi')
    .setDescription(
      'Sunucunuzu **ServerArşiv** web sitesinde ve **#vip-sunucular** vitrininde öne çıkarmak, fiyat teklifi almak veya yayıncı/yetkili başvurusu yapmak için aşağıdaki butonlardan talep oluşturabilirsiniz.\n\n' +
        '⏱️ **Ortalama Yanıt Süresi:** 15 – 30 dakika'
    )
    .setFooter({ text: 'ServerArşiv Destek Sistemi' });

  const ticketButtons = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('ticket_reklam_vip')
      .setLabel('📩 Reklam & VIP Talebi Aç')
      .setStyle(ButtonStyle.Danger),
    new ButtonBuilder()
      .setCustomId('ticket_genel_destek')
      .setLabel('🛡️ Genel Destek Talebi')
      .setStyle(ButtonStyle.Secondary)
  );

  await chTicket.send({ embeds: [ticketEmbed], components: [ticketButtons] });

  console.log('\n✅ Tüm kategoriler, kanallar, izinler ve başlangıç mesajları başarıyla kuruldu!');
}

async function main() {
  const client = new Client({
    intents: [GatewayIntentBits.Guilds],
  });

  client.once(Events.ClientReady, async (readyClient) => {
    console.log(`🤖 Bot bağlandı: ${readyClient.user.tag}`);
    try {
      const guild = await readyClient.guilds.fetch(GUILD_ID);
      console.log(`🏰 Hedef sunucu bulundu: ${guild.name} (${guild.id})`);
      await setupServer(guild);
    } catch (err) {
      console.error('❌ Kurulum sırasında hata oluştu:', err);
      process.exitCode = 1;
    } finally {
      await readyClient.destroy();
    }
  });

  await client.login(BOT_TOKEN);
}

main().catch((err) => {
  console.error('❌ Bot giriş hatası:', err);
  process.exit(1);
});
