const { Client, GatewayIntentBits, EmbedBuilder, PermissionsBitField, Partials } = require('discord.js');
const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers, GatewayIntentBits.DirectMessages],
  partials: [Partials.Channel]
});

const ID_CANAL_ANUNCIO = '1585263061915279451';
const ID_CANAL_REGRAS = '1585303964025487484';
const ID_CANAL_BOAS_VINDAS = null; // COLOCA_O_ID_AQUI - quando tu pegar o ID, bota entre aspas
const ID_CANAL_TOTAL = null; // COLOCA_ID_DO_CANAL_MEMBROS
const ID_CANAL_HUMANOS = null; // COLOCA_ID_DO_CANAL_HUMANOS
// TROCA ESSES 2 LINKS PELA TUA LOGO DE VERDADE DEPOIS, MAS DEIXA UM LINK VALIDO, NÃO DEIXA O TEXTO COLA_LINK...
const LOGO_HATEVIL = 'https://cdn.discordapp.com/embed/avatars/0.png';
const GIF_HATEVIL = 'https://media.tenor.com/On7kvXhzml4AAAAj/loading.gif';
const ID_CARGO_OFICIAL = '1585266066542829618';

let moedas = {};
let xp = {};

client.once('ready', () => {
  console.log(`HATEVIL Online como ${client.user.tag}`);
});

async function atualizarContador(guild) {
  try {
    await guild.members.fetch();
    const total = guild.memberCount;
    const bots = guild.members.cache.filter(m => m.user.bot).size;
    const humanos = total - bots;
    if (ID_CANAL_TOTAL) {
      const canalTotal = guild.channels.cache.get(ID_CANAL_TOTAL);
      if (canalTotal) await canalTotal.setName(`👥・membros: ${total}`).catch(()=>{});
    }
    if (ID_CANAL_HUMANOS) {
      const canalHumanos = guild.channels.cache.get(ID_CANAL_HUMANOS);
      if (canalHumanos) await canalHumanos.setName(`👤・humanos: ${humanos}`).catch(()=>{});
    }
  } catch(e) {}
}

client.on('guildMemberAdd', async member => {
  await atualizarContador(member.guild);
  const canal = (ID_CANAL_BOAS_VINDAS ? member.guild.channels.cache.get(ID_CANAL_BOAS_VINDAS) : null) || member.guild.channels.cache.find(c => c.name === 'boas-vindas' || c.name === 'geral');
  if (!canal) return;
  const embed = new EmbedBuilder()
    .setColor('#5A0000')
    .setAuthor({ name: 'FACÇÃO DO 𓆩 HATEVIL 𓆪', iconURL: LOGO_HATEVIL })
    .setTitle('🔥 SEJA BEM-VINDO À FACÇÃO 𓆩 HATEVIL 𓆪!')
    .setDescription(`Salve ${member}! 🔥\n\nTu acabou de entrar na facção mais braba do **EB DO CAXIAS**!\n\n📜 Lê as regras em <#${ID_CANAL_REGRAS}>\n💬 Se apresenta no chat\n⚔️ Se prepara pra guerra!`)
    .setThumbnail(member.user.displayAvatarURL({ size: 512 }))
    .setImage(LOGO_HATEVIL)
    .addFields(
      { name: '👤 Novo membro', value: `**${member.user.username}**`, inline: true },
      { name: '👥 Agora somos', value: `**${member.guild.memberCount} membros**`, inline: true }
    )
    .setFooter({ text: 'FACÇÃO DO 𓆩 HATEVIL 𓆪 • EB DO CAXIAS', iconURL: LOGO_HATEVIL })
    .setTimestamp();
  canal.send({ content: `${member} chegou!`, embeds: [embed] });
  const cargo = member.guild.roles.cache.find(r => r.name === 'Membro');
  if (cargo) member.roles.add(cargo).catch(()=>{});
});

client.on('guildMemberRemove', async member => {
  await atualizarContador(member.guild);
});

client.on('messageCreate', async message => {
  if (message.author.bot) return;
  const texto = message.content.toLowerCase().trim();

  function fazerEmbedRegras() {
    return new EmbedBuilder()
      .setColor('#5A0000')
      .setTitle('📜 REGRAS DA FACÇÃO DO 𓆩 HATEVIL 𓆪')
      .setThumbnail(LOGO_HATEVIL)
      .setImage(LOGO_HATEVIL)
      .setDescription('Lê tudo antes de jogar, quem quebrar toma punição!')
      .addFields(
        { name: '1️⃣ NÃO MATAR DA FACÇÃO', value: 'Proibido matar o próprio cara da HATEVIL! Se matar sem querer, pede desculpa na hora.', inline: false },
        { name: '2️⃣ RESPEITA TODO MUNDO', value: 'Sem xingar, sem humilhar, sem briga no chat.', inline: false },
        { name: '3️⃣ SEM VAZAR PRINT', value: 'Proibido vazar print, conversa ou plano da facção.', inline: false },
        { name: '4️⃣ OBEDECER A CALL', value: 'Na hora da guerra, quem manda é o líder. Fica na call e segue a ordem.', inline: false },
        { name: '5️⃣ VEM PRA GUERRA', value: 'EB DO CAXIAS é nossa quebrada. Quando chamar pra guerra, vem!', inline: false }
      )
      .setFooter({ text: 'FACÇÃO DO 𓆩 HATEVIL 𓆪 • EB DO CAXIAS', iconURL: LOGO_HATEVIL });
  }

  async function fazerEmbedMembros(guild) {
    await guild.members.fetch();
    const total = guild.memberCount;
    const bots = guild.members.cache.filter(m => m.user.bot).size;
    const humanos = total - bots;
    return new EmbedBuilder()
      .setColor('#5A0000')
      .setAuthor({ name: 'FACÇÃO DO 𓆩 HATEVIL 𓆪', iconURL: LOGO_HATEVIL })
      .setTitle('👥 MEMBROS DA HATEVIL')
      .setDescription(`A facção mais braba do **EB DO CAXIAS** tá crescendo! 🔥\n\n**${total} membros** fazendo parte da família!`)
      .setThumbnail(guild.iconURL({ size: 512 }) || LOGO_HATEVIL)
      .setImage(LOGO_HATEVIL)
      .addFields(
        { name: '👤 Humanos', value: `**${humanos}**`, inline: true },
        { name: '🤖 Bots', value: `**${bots}**`, inline: true },
        { name: '🔥 Total', value: `**${total}**`, inline: true }
      )
      .setFooter({ text: 'FACÇÃO DO 𓆩 HATEVIL 𓆪 • EB DO CAXIAS', iconURL: LOGO_HATEVIL })
      .setTimestamp();
  }

  function fazerEmbedAjuda() {
    return new EmbedBuilder()
      .setColor('#5A0000')
      .setAuthor({ name: 'FACÇÃO DO 𓆩 HATEVIL 𓆪', iconURL: LOGO_HATEVIL })
      .setTitle('🩸 Ajuda da HATEVIL')
      .setDescription(`Olá ${message.author}, meu nome é **HATEVIL**!\nSou o bot da **FACÇÃO DO 𓆩 HATEVIL 𓆪** do **EB DO CAXIAS**! 🔥`)
      .setThumbnail(LOGO_HATEVIL)
      .setImage(LOGO_HATEVIL)
      .addFields(
        { name: '📜 Comandos', value: '`!hatevil`\n`!gif`\n`!hatevilgif`\n`!daily`\n`!saldo`\n`!perfil`\n`!regras`\n`!membros`\n`!atualizar`\n`!avatar`\n`!id`\n`!apagar 10`\n`!anuncio texto`\n`!postarregras`\n`!addemoji nome`\n`!addfigurinha nome`', inline: false }
      )
      .setFooter({ text: 'FACÇÃO DO 𓆩 HATEVIL 𓆪 • EB DO CAXIAS', iconURL: LOGO_HATEVIL })
      .setTimestamp();
  }

  // ===== TRAVA SÓ OFICIAL OU MAIOR - CORRIGIDA =====
  if (message.guild) {
    try {
      const membro = message.member;
      const cargoOficial = message.guild.roles.cache.get(ID_CARGO_OFICIAL);
      const posOficial = cargoOficial ? cargoOficial.position : 0;
      const temOficial = membro.roles.cache.has(ID_CARGO_OFICIAL) || membro.roles.cache.some(r => r.name.toLowerCase() === 'oficial');
      const temCargoMaior = membro.roles.highest.position >= posOficial;
      const ehAdm = membro.permissions.has('Administrator') || message.author.id === message.guild.ownerId;
      if (!temOficial && !temCargoMaior && !ehAdm) {
        if (texto.startsWith('!')) {
          return message.channel.send('❌ Só quem tem o cargo **Oficial** ou maior pode usar o bot!');
        }
      }
    } catch(e) { console.log('Erro na trava:', e); }
  }

  if (!message.guild) {
    if (texto === '!membros') {
      const guild = client.guilds.cache.first();
      if (!guild) return message.channel.send('Não achei nenhum servidor!');
      const embed = await fazerEmbedMembros(guild);
      return message.channel.send({ embeds: [embed] });
    }
    if (texto === '!regras' || texto === '!postarregras') {
      const guild = client.guilds.cache.first();
      const canalRegras = guild.channels.cache.get(ID_CANAL_REGRAS);
      if (!canalRegras) return message.channel.send('ID do canal de regras tá errado!');
      canalRegras.send({ embeds: [fazerEmbedRegras()] });
      return message.channel.send('✅ Regras postadas lá no canal #regras!');
    }
    if (texto === '!ajuda' || texto === '!help') {
      return message.channel.send({ embeds: [fazerEmbedAjuda()] });
    }
    if (texto === '!gif' || texto === '!hatevilgif') {
      const embed = new EmbedBuilder().setColor('#5A0000').setTitle('🔥 É OS MLK DA HATEVIL NO COMPLEXO CARALHO!').setImage(GIF_HATEVIL).setFooter({ text: 'FACÇÃO DO 𓆩 HATEVIL 𓆪 • EB DO CAXIAS' });
      return message.channel.send({ embeds: [embed] });
    }
    if (texto.startsWith('!anuncio')) {
      const textoAnuncio = message.content.slice(8).trim();
      if (!textoAnuncio) return message.channel.send('Usa assim no PV: `!anuncio Opa galera!`');
      const guild = client.guilds.cache.first();
      const canal = guild.channels.cache.get(ID_CANAL_ANUNCIO);
      if (!canal) return message.channel.send('ID do canal de anúncio tá errado!');
      const embed = new EmbedBuilder().setColor('#5A0000').setTitle('📢 ANÚNCIO HATEVIL').setDescription(textoAnuncio).setThumbnail(LOGO_HATEVIL).setImage(LOGO_HATEVIL).setFooter({ text: `Anunciado por ${message.author.username} • FACÇÃO DO 𓆩 HATEVIL 𓆪` });
      canal.send({ embeds: [embed] });
      return message.channel.send('✅ Anúncio enviado lá no servidor!');
    }
    return message.channel.send('Fala no PV assim:\n`!anuncio sua mensagem`\n`!gif`\n`!regras`\n`!membros`\n`!ajuda`');
  }

  const id = message.author.id;
  if (!xp[id]) xp[id] = 0;
  xp[id] += 1;
  const args = message.content.split(' ');

  if (message.attachments.size > 0 && !texto.startsWith('!addemoji') && !texto.startsWith('!addfigurinha')) {
    const foto = message.attachments.first();
    if (foto && foto.contentType && foto.contentType.startsWith('image')) {
      const frasesFeias = [
        `😂 QUE PRINT FEIA, ${message.author}! Tá toda borrada, tira de novo!`,
        `🤢 ${message.author} QUE PRINT HORRÍVEL! Nem dá pra ver nada, tá muito borrado!`,
        `📸 ${message.author} tira o print de novo, esse aí tá muito feio e borrado!`,
        `😭 ${message.author} meu olho doeu de ver esse print tão feio!`,
        `👀 ${message.author} que print é esse? Tá muito muito muito borrado!`
      ];
      const ehPequena = (foto.width && foto.width < 500) || (foto.height && foto.height < 300);
      const falouFeia = texto.includes('feia') || texto.includes('borrada') || texto.includes('borrado');
      if (ehPequena || falouFeia) {
        const frase = frasesFeias[Math.floor(Math.random() * frasesFeias.length)];
        const embedFeia = new EmbedBuilder()
          .setColor('#5A0000')
          .setAuthor({ name: 'HATEVIL • DETECTOR DE PRINT FEIA', iconURL: LOGO_HATEVIL })
          .setTitle('📸 Print Feia Detectada!')
          .setDescription(frase)
          .setImage(foto.url)
          .addFields(
            { name: '👤 Quem mandou', value: `${message.author}`, inline: true },
            { name: '📐 Qualidade', value: `**${foto.width}x${foto.height}** - Muito baixa!`, inline: true }
          )
          .setFooter({ text: 'FACÇÃO DO 𓆩 HATEVIL 𓆪 • Tira de novo que essa ficou feia!', iconURL: LOGO_HATEVIL })
          .setTimestamp();
        message.channel.send({ embeds: [embedFeia] });
      }
    }
  }

  if (texto === '!meucargo') {
    const cargos = message.member.roles.cache.map(r => r.name).join(', ');
    return message.channel.send(`Teus cargos: ${cargos}`);
  }

  if (texto === '!gif' || texto === '!hatevilgif') {
    const embed = new EmbedBuilder()
      .setColor('#5A0000')
      .setAuthor({ name: 'FACÇÃO DO 𓆩 HATEVIL 𓆪', iconURL: LOGO_HATEVIL })
      .setTitle('🔥 É OS MLK DA HATEVIL NO COMPLEXO CARALHO!')
      .setDescription('FACÇÃO MAIS BRABA DO EB DO CAXIAS!')
      .setImage(GIF_HATEVIL)
      .setFooter({ text: 'FACÇÃO DO 𓆩 HATEVIL 𓆪 • EB DO CAXIAS', iconURL: LOGO_HATEVIL })
      .setTimestamp();
    message.channel.send({ embeds: [embed] });
    return;
  }

  if (texto === '!id' || texto === '!meuid') {
    const embed = new EmbedBuilder()
      .setColor('#5A0000')
      .setAuthor({ name: 'FACÇÃO DO 𓆩 HATEVIL 𓆪', iconURL: LOGO_HATEVIL })
      .setTitle('🆔 Teu ID')
      .setDescription(`Teu ID é esse aqui, copia:`)
      .addFields(
        { name: '👤 Tu', value: `${message.author}`, inline: true },
        { name: '🆔 ID', value: `\`${message.author.id}\``, inline: true }
      )
      .setThumbnail(message.author.displayAvatarURL())
      .setFooter({ text: 'FACÇÃO DO 𓆩 HATEVIL 𓆪 • EB DO CAXIAS', iconURL: LOGO_HATEVIL })
      .setTimestamp();
    message.channel.send({ embeds: [embed] });
    return;
  }

  if (texto.startsWith('!addemoji')) {
    if (!message.member.permissions.has(PermissionsBitField.Flags.ManageEmojisAndStickers)) return message.channel.send('❌ Só ADM pode adicionar emoji!');
    const nome = args[1];
    if (!nome) return message.channel.send('Usa assim: anexa a foto e escreve `!addemoji hatevil`');
    const anexo = message.attachments.first();
    if (!anexo) return message.channel.send('❌ Cadê a foto? Anexa a imagem e escreve `!addemoji hatevil` junto!');
    try {
      const emoji = await message.guild.emojis.create({ attachment: anexo.url, name: nome.replace(/[^a-zA-Z0-9_]/g, '').toLowerCase() });
      const embed = new EmbedBuilder()
        .setColor('#5A0000')
        .setAuthor({ name: 'FACÇÃO DO 𓆩 HATEVIL 𓆪 • NOVO EMOJI', iconURL: LOGO_HATEVIL })
        .setTitle('😀 Emoji Adicionado com Sucesso!')
        .setDescription(`A facção ganhou um emoji novo! 🔥`)
        .setThumbnail(emoji.url)
        .setImage(emoji.url)
        .addFields(
          { name: '😀 Emoji', value: `${emoji}`, inline: true },
          { name: '📝 Nome', value: `**${emoji.name}**`, inline: true },
          { name: '👮 Adicionado por', value: `${message.author}`, inline: true },
          { name: '💬 Como usar', value: `\`:${emoji.name}:\``, inline: false }
        )
        .setFooter({ text: 'FACÇÃO DO 𓆩 HATEVIL 𓆪 • EB DO CAXIAS', iconURL: LOGO_HATEVIL })
        .setTimestamp();
      return message.channel.send({ embeds: [embed] });
    } catch(e) {
      return message.channel.send('❌ Não consegui! A foto tá muito grande ou o servidor já tá cheio de emoji.');
    }
  }

  if (texto.startsWith('!addfigurinha') || texto.startsWith('!addsticker')) {
    if (!message.member.permissions.has(PermissionsBitField.Flags.ManageEmojisAndStickers)) return message.channel.send('❌ Só ADM pode adicionar figurinha!');
    const nome = args[1];
    if (!nome) return message.channel.send('Usa assim: anexa a foto e escreve `!addfigurinha brabo`');
    const anexo = message.attachments.first();
    if (!anexo) return message.channel.send('❌ Cadê a foto? Anexa a imagem e escreve `!addfigurinha brabo` junto!');
    try {
      const res = await fetch(anexo.url);
      const buffer = Buffer.from(await res.arrayBuffer());
      const sticker = await message.guild.stickers.create({ file: buffer, name: nome.replace(/[^a-zA-Z0-9_]/g, ''), tags: nome });
      const embed = new EmbedBuilder()
        .setColor('#5A0000')
        .setAuthor({ name: 'FACÇÃO DO 𓆩 HATEVIL 𓆪 • NOVA FIGURINHA', iconURL: LOGO_HATEVIL })
        .setTitle('🏷️ Figurinha Adicionada!')
        .setDescription(`A facção ganhou uma figurinha nova! 🔥`)
        .setThumbnail(anexo.url)
        .setImage(anexo.url)
        .addFields(
          { name: '🏷️ Nome', value: `**${sticker.name}**`, inline: true },
          { name: '👮 Adicionado por', value: `${message.author}`, inline: true }
        )
        .setFooter({ text: 'FACÇÃO DO 𓆩 HATEVIL 𓆪 • EB DO CAXIAS', iconURL: LOGO_HATEVIL })
        .setTimestamp();
      return message.channel.send({ embeds: [embed] });
    } catch(e) {
      return message.channel.send('❌ Não consegui criar a figurinha! Precisa de Boost no servidor pra figurinha.');
    }
  }

  if (texto === '!membros') {
    const embed = await fazerEmbedMembros(message.guild);
    message.channel.send({ embeds: [embed] });
    return;
  }

  if (texto === '!atualizar') {
    await atualizarContador(message.guild);
    return message.channel.send('✅ Contador atualizado!');
  }

  if (texto === '!postarregras') {
    if (!message.member.permissions.has(PermissionsBitField.Flags.ManageMessages)) return message.channel.send('❌ Só ADM pode postar as regras!');
    const canalRegras = message.guild.channels.cache.get(ID_CANAL_REGRAS);
    if (!canalRegras) return message.channel.send('ID do canal de regras tá errado!');
    canalRegras.send({ embeds: [fazerEmbedRegras()] });
    message.channel.send('✅ Regras postadas lá no canal de regras!');
    return;
  }

  if (texto.startsWith('!anuncio')) {
    if (!message.member.permissions.has(PermissionsBitField.Flags.ManageMessages)) return message.channel.send('❌ Só ADM pode mandar anúncio!');
    const textoAnuncio = message.content.slice(8).trim();
    if (!textoAnuncio) return message.channel.send('Usa assim: `!anuncio Opa galera!`');
    const embed = new EmbedBuilder().setColor('#5A0000').setTitle('📢 ANÚNCIO HATEVIL').setDescription(textoAnuncio).setThumbnail(LOGO_HATEVIL).setImage(LOGO_HATEVIL);
    message.channel.send({ embeds: [embed] });
    message.delete().catch(()=>{});
    return;
  }

  if (texto === '!apagar' || texto.startsWith('!apagar ') || texto === 'apagar' || texto.startsWith('apagar ')) {
    if (!message.member.permissions.has(PermissionsBitField.Flags.ManageMessages)) {
      return message.channel.send('❌ Tu não tem permissão pra apagar, só ADM!');
    }
    let qtd = 0;
    for (let a of args) { let n = parseInt(a); if (!isNaN(n)) qtd = n; }
    if (!qtd) qtd = 10;
    if (qtd < 1) qtd = 1;
    if (qtd > 100) qtd = 100;
    let alvo = message.mentions.users.first();
    if (!alvo) {
      let nomeBusca = args.filter(a => a.toLowerCase() !== '!apagar' && a.toLowerCase() !== 'apagar' && isNaN(parseInt(a)) && !a.startsWith('<@')).join(' ').toLowerCase();
      if (nomeBusca) {
        const achado = message.guild.members.cache.find(m => m.user.username.toLowerCase().includes(nomeBusca) || (m.nickname && m.nickname.toLowerCase().includes(nomeBusca)));
        if (achado) alvo = achado.user;
      }
    }
    if (alvo) {
      const buscadas = await message.channel.messages.fetch({ limit: 100 });
      const doAlvo = buscadas.filter(m => m.author.id === alvo.id).first(qtd);
      if (doAlvo.length === 0) return message.channel.send(`Não achei nenhuma mensagem de **${alvo.username}** aqui!`);
      await message.channel.bulkDelete(doAlvo, true).catch(() => {});
      const embed = new EmbedBuilder()
        .setColor('#5A0000')
        .setAuthor({ name: 'FACÇÃO DO 𓆩 HATEVIL 𓆪 • MODERAÇÃO', iconURL: LOGO_HATEVIL })
        .setTitle('🧹 Mensagens Apagadas')
        .setDescription(`O chat foi limpo com sucesso!`)
        .setThumbnail(message.author.displayAvatarURL())
        .addFields(
          { name: '👮 Apagado por', value: `**${message.author.username}**`, inline: true },
          { name: '🎯 De quem', value: `${alvo}`, inline: true },
          { name: '💬 Quantidade', value: `**${doAlvo.length} mensagens**`, inline: true },
          { name: '📍 Canal', value: `${message.channel}`, inline: true }
        )
        .setFooter({ text: 'FACÇÃO DO 𓆩 HATEVIL 𓆪 • EB DO CAXIAS', iconURL: LOGO_HATEVIL })
        .setTimestamp();
      message.channel.send({ embeds: [embed] }).then(m => setTimeout(() => m.delete().catch(()=>{}), 8000));
      return;
    }
    await message.channel.bulkDelete(qtd + 1, true).catch(() => {});
    const embedGeral = new EmbedBuilder()
      .setColor('#5A0000')
      .setAuthor({ name: 'FACÇÃO DO 𓆩 HATEVIL 𓆪 • MODERAÇÃO', iconURL: LOGO_HATEVIL })
      .setTitle('🧹 Mensagens Apagadas')
      .setDescription(`O chat foi limpo com sucesso!`)
      .setThumbnail(message.author.displayAvatarURL())
      .addFields(
        { name: '👮 Apagado por', value: `**${message.author.username}**`, inline: true },
        { name: '💬 Quantidade', value: `**${qtd} mensagens**`, inline: true },
        { name: '📍 Canal', value: `${message.channel}`, inline: true }
      )
      .setFooter({ text: 'FACÇÃO DO 𓆩 HATEVIL 𓆪 • EB DO CAXIAS', iconURL: LOGO_HATEVIL })
      .setTimestamp();
    message.channel.send({ embeds: [embedGeral] }).then(m => setTimeout(() => m.delete().catch(()=>{}), 8000));
    return;
  }

  if (texto === '!hatevil') {
    const embed = new EmbedBuilder().setColor('#5A0000').setTitle('🔥 FACÇÃO DO 𓆩 HATEVIL 𓆪').setDescription('VEM PRA HATEVIL! EB DO CAXIAS!').setThumbnail(LOGO_HATEVIL).setImage(LOGO_HATEVIL);
    message.channel.send({ embeds: [embed] });
  }

  if (texto === '!ajuda' || texto === '!help') {
    message.channel.send({ embeds: [fazerEmbedAjuda()] });
  }

  if (texto === '!daily') {
    if (!moedas[id]) moedas[id] = 0;
    moedas[id] += 100;
    const embed = new EmbedBuilder().setColor('#5A0000').setTitle('💰 DAILY RESGATADO!').setDescription(`${message.author} pegou **100 moedas**!\nAgora tu tem **${moedas[id]} moedas**!`).setThumbnail(message.author.displayAvatarURL()).setImage(LOGO_HATEVIL);
    message.channel.send({ embeds: [embed] });
  }

  if (texto === '!saldo' || texto === '!perfil') {
    const embed = new EmbedBuilder().setColor('#5A0000').setTitle(`👤 Perfil de ${message.author.username}`).setThumbnail(message.author.displayAvatarURL()).setImage(LOGO_HATEVIL).addFields({ name: '⭐ XP', value: `${xp[id] || 0}`, inline: true }, { name: '💰 Moedas', value: `${moedas[id] || 0}`, inline: true }, { name: '🔥 Facção', value: 'FACÇÃO DO 𓆩 HATEVIL 𓆪', inline: true });
    message.channel.send({ embeds: [embed] });
  }

  if (texto === '!regras') {
    message.channel.send({ embeds: [fazerEmbedRegras()] });
  }

  if (texto === '!avatar') {
    message.channel.send(message.author.displayAvatarURL({ size: 512 }));
  }
});

client.login(process.env.TOKEN);
