const { Client, GatewayIntentBits, EmbedBuilder, PermissionsBitField, Partials } = require('discord.js');
const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers, GatewayIntentBits.DirectMessages],
  partials: [Partials.Channel]
});

// IDs JÁ BOTADOS!
const ID_CANAL_ANUNCIO = '1585263061915279451';
const ID_CANAL_REGRAS = '1585303964025487484';

let moedas = {};
let xp = {};

client.once('ready', () => {
  console.log(`HATEVIL Online como ${client.user.tag}`);
});

client.on('guildMemberAdd', async member => {
  const canal = member.guild.channels.cache.find(c => c.name === 'geral' || c.name === 'boas-vindas');
  if (canal) {
    const embed = new EmbedBuilder()
      .setColor('#FF0000')
      .setTitle('🔥 BEM-VINDO PRA HATEVIL!')
      .setDescription(`${member} chegou na facção mais braba!`)
      .setThumbnail(member.user.displayAvatarURL());
    canal.send({ embeds: [embed] });
  }
  const cargo = member.guild.roles.cache.find(r => r.name === 'Membro');
  if (cargo) member.roles.add(cargo).catch(()=>{});
});

client.on('messageCreate', async message => {
  if (message.author.bot) return;
  const texto = message.content.toLowerCase();

  // ========== PV DO BOT ==========
  if (!message.guild) {
    if (texto === '!regras') {
      const embed = new EmbedBuilder()
        .setColor('#FF0000')
        .setTitle('📜 REGRAS DA 𓆩 HATEVIL 𓆪')
        .setThumbnail(client.user.displayAvatarURL())
        .setDescription('Lê tudo antes de jogar, quem quebrar toma punição!')
        .addFields(
          { name: '1️⃣ NÃO MATAR DA FACÇÃO', value: 'Proibido matar o próprio cara da HATEVIL! Se matar sem querer, pede desculpa na hora.', inline: false },
          { name: '2️⃣ RESPEITA TODO MUNDO', value: 'Sem xingar, sem humilhar, sem briga no chat.', inline: false },
          { name: '3️⃣ SEM VAZAR PRINT', value: 'Proibido vazar print, conversa ou plano da facção.', inline: false },
          { name: '4️⃣ OBEDECER A CALL', value: 'Na hora da guerra, quem manda é o líder. Fica na call e segue a ordem.', inline: false },
          { name: '5️⃣ SEM ROUBAR', value: 'Proibido roubar loot, carro ou arma de outro membro.', inline: false },
          { name: '6️⃣ VEM PRA GUERRA', value: 'EB DO CAXIAS é nossa quebrada. Quando chamar pra guerra, vem!', inline: false }
        );
      return message.channel.send({ embeds: [embed] });
    }

    if (texto === '!ajuda' || texto === '!help') {
      const embed = new EmbedBuilder()
        .setColor('#FF6B9D')
        .setTitle('Ajuda da HATEVIL')
        .setDescription(`Olá ${message.author}, meu nome é HATEVIL e eu sou o bot da facção mais braba do EB DO CAXIAS!`)
        .setThumbnail(client.user.displayAvatarURL())
        .addFields(
          { name: '📜 Comandos no PV', value: '`!anuncio texto` - Mandar anúncio no servidor\n`!regras` - Ver as regras\n`!ajuda` - Ver essa ajuda', inline: false }
        );
      return message.channel.send({ embeds: [embed] });
    }

    if (texto.startsWith('!anuncio')) {
      const textoAnuncio = message.content.slice(8).trim();
      if (!textoAnuncio) return message.channel.send('Usa assim no PV: `!anuncio Opa galera, hoje tem guerra!`');
      const guild = client.guilds.cache.first();
      if (!guild) return message.channel.send('Não achei nenhum servidor!');
      const canal = guild.channels.cache.get(ID_CANAL_ANUNCIO);
      if (!canal) return message.channel.send('ID do canal de anúncio tá errado! Confere lá no código!');
      const embed = new EmbedBuilder()
        .setColor('#FF0000')
        .setTitle('📢 ANÚNCIO HATEVIL')
        .setDescription(textoAnuncio)
        .setThumbnail(client.user.displayAvatarURL())
        .setFooter({ text: `Anunciado por ${message.author.username} • HATEVIL` });
      canal.send({ embeds: [embed] });
      return message.channel.send('✅ Anúncio enviado lá no servidor!');
    }

    return message.channel.send('Fala no PV assim:\n`!anuncio sua mensagem` - mandar anúncio\n`!regras` - ver as regras\n`!ajuda` - ver ajuda');
  }

  // ========== NO SERVIDOR ==========
  const id = message.author.id;
  if (!xp[id]) xp[id] = 0;
  xp[id] += 1;
  const args = message.content.split(' ');

  if (texto === '!postarregras') {
    if (!message.member.permissions.has(PermissionsBitField.Flags.ManageMessages)) {
      return message.channel.send('❌ Só ADM pode postar as regras!');
    }
    const canalRegras = message.guild.channels.cache.get(ID_CANAL_REGRAS);
    if (!canalRegras) return message.channel.send('ID do canal de regras tá errado!');
    const embed = new EmbedBuilder()
      .setColor('#FF0000')
      .setTitle('📜 REGRAS DA 𓆩 HATEVIL 𓆪')
      .setThumbnail(client.user.displayAvatarURL())
      .setDescription('Lê tudo antes de jogar, quem quebrar toma punição!')
      .addFields(
        { name: '1️⃣ NÃO MATAR DA FACÇÃO', value: 'Proibido matar o próprio cara da HATEVIL! Se matar sem querer, pede desculpa na hora.', inline: false },
        { name: '2️⃣ RESPEITA TODO MUNDO', value: 'Sem xingar, sem humilhar, sem briga no chat.', inline: false },
        { name: '3️⃣ SEM VAZAR PRINT', value: 'Proibido vazar print, conversa ou plano da facção.', inline: false },
        { name: '4️⃣ OBEDECER A CALL', value: 'Na hora da guerra, quem manda é o líder. Fica na call e segue a ordem.', inline: false },
        { name: '5️⃣ SEM ROUBAR', value: 'Proibido roubar loot, carro ou arma de outro membro.', inline: false },
        { name: '6️⃣ VEM PRA GUERRA', value: 'EB DO CAXIAS é nossa quebrada. Quando chamar pra guerra, vem!', inline: false }
      );
    canalRegras.send({ embeds: [embed] });
    message.channel.send('✅ Regras postadas lá no canal de regras!');
    return;
  }

  if (texto.startsWith('!anuncio')) {
    if (!message.member.permissions.has(PermissionsBitField.Flags.ManageMessages)) {
      return message.channel.send('❌ Só ADM pode mandar anúncio!');
    }
    const textoAnuncio = message.content.slice(8).trim();
    if (!textoAnuncio) return message.channel.send('Usa assim: `!anuncio Opa galera!`');
    const embed = new EmbedBuilder()
      .setColor('#FF0000')
      .setTitle('📢 ANÚNCIO HATEVIL')
      .setDescription(textoAnuncio)
      .setThumbnail(client.user.displayAvatarURL());
    message.channel.send({ embeds: [embed] });
    message.delete().catch(()=>{});
    return;
  }

  if (texto.startsWith('!limpar') || texto.startsWith('!apagar')) {
    if (!message.member.permissions.has(PermissionsBitField.Flags.ManageMessages)) {
      return message.channel.send('❌ Tu não tem permissão pra apagar, só ADM!');
    }
    let qtd = parseInt(args[1]);
    if (!qtd || qtd < 1 || qtd > 100) {
      return message.channel.send('Usa assim: `!limpar 10`');
    }
    await message.channel.bulkDelete(qtd + 1, true).catch(() => {});
    message.channel.send(`🧹 Apaguei **${qtd}** mensagens!`).then(m => setTimeout(() => m.delete().catch(()=>{}), 5000));
    return;
  }

  if (texto === '!hatevil') {
    const embed = new EmbedBuilder()
      .setColor('#FF0000')
      .setTitle('🔥 HATEVIL')
      .setDescription('VEM PRA HATEVIL! EB DO CAXIAS! Facção mais braba do Roblox!')
      .setThumbnail(client.user.displayAvatarURL());
    message.channel.send({ embeds: [embed] });
  }

  if (texto === '!ajuda' || texto === '!help') {
    const embed = new EmbedBuilder()
      .setColor('#FF6B9D')
      .setTitle('Ajuda da HATEVIL')
      .setDescription(`Olá ${message.author}, meu nome é HATEVIL e eu sou o bot da facção mais braba do EB DO CAXIAS!`)
      .setThumbnail(client.user.displayAvatarURL())
      .addFields(
        { name: '📜 Comandos', value: '`!hatevil` - Recado da facção\n`!daily` - Pegar 100 moedas\n`!saldo` - Ver tuas moedas\n`!perfil` - Ver teu perfil\n`!regras` - Ver as regras\n`!avatar` - Ver teu avatar\n`!limpar 10` - Apagar mensagens (só ADM)\n`!anuncio texto` - Mandar anúncio\n`!postarregras` - Postar regras no canal (só ADM)', inline: false }
      );
    message.channel.send({ embeds: [embed] });
  }

  if (texto === '!daily') {
    if (!moedas[id]) moedas[id] = 0;
    moedas[id] += 100;
    const embed = new EmbedBuilder()
      .setColor('#FFD700')
      .setTitle('💰 DAILY RESGATADO!')
      .setDescription(`${message.author} pegou **100 moedas**!\nAgora tu tem **${moedas[id]} moedas** HATEVIL!`)
      .setThumbnail(message.author.displayAvatarURL());
    message.channel.send({ embeds: [embed] });
  }

  if (texto === '!saldo' || texto === '!perfil') {
    const embed = new EmbedBuilder()
      .setColor('#FF0000')
      .setTitle(`👤 Perfil de ${message.author.username}`)
      .setThumbnail(message.author.displayAvatarURL())
      .addFields(
        { name: '⭐ XP', value: `${xp[id] || 0}`, inline: true },
        { name: '💰 Moedas', value: `${moedas[id] || 0}`, inline: true },
        { name: '🔥 Facção', value: 'HATEVIL', inline: true }
      );
    message.channel.send({ embeds: [embed] });
  }

  if (texto === '!regras') {
    const embed = new EmbedBuilder()
      .setColor('#FF0000')
      .setTitle('📜 REGRAS DA 𓆩 HATEVIL 𓆪')
      .setThumbnail(client.user.displayAvatarURL())
      .setDescription('Lê tudo antes de jogar, quem quebrar toma punição!')
      .addFields(
        { name: '1️⃣ NÃO MATAR DA FACÇÃO', value: 'Proibido matar o próprio cara da HATEVIL! Se matar sem querer, pede desculpa na hora.', inline: false },
        { name: '2️⃣ RESPEITA TODO MUNDO', value: 'Sem xingar, sem humilhar, sem briga no chat.', inline: false },
        { name: '3️⃣ SEM VAZAR PRINT', value: 'Proibido vazar print, conversa ou plano da facção.', inline: false },
        { name: '4️⃣ OBEDECER A CALL', value: 'Na hora da guerra, quem manda é o líder. Fica na call e segue a ordem.', inline: false },
        { name: '5️⃣ SEM ROUBAR', value: 'Proibido roubar loot, carro ou arma de outro membro.', inline: false },
        { name: '6️⃣ VEM PRA GUERRA', value: 'EB DO CAXIAS é nossa quebrada. Quando chamar pra guerra, vem!', inline: false }
      );
    message.channel.send({ embeds: [embed] });
  }

  if (texto === '!avatar') {
    message.channel.send(message.author.displayAvatarURL({ size: 512 }));
  }
});

client.login(process.env.TOKEN);
