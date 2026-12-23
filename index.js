const { Client, GatewayIntentBits, EmbedBuilder, PermissionsBitField, Partials } = require('discord.js');
const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers, GatewayIntentBits.DirectMessages],
  partials: [Partials.Channel]
});

const ID_CANAL_ANUNCIO = '1585263061915279451';
const ID_CANAL_REGRAS = '1585303964025487484';
const ID_CANAL_BOAS_VINDAS = 'COLOCA_O_ID_AQUI';
const ID_CANAL_TOTAL = 'COLOCA_ID_DO_CANAL_MEMBROS'; // <- ID do canal 👥・membros
const ID_CANAL_HUMANOS = 'COLOCA_ID_DO_CANAL_HUMANOS'; // <- ID do canal 👤・humanos

let moedas = {};
let xp = {};

client.once('ready', () => {
  console.log(`HATEVIL Online como ${client.user.tag}`);
});

// ===== ATUALIZA O CONTADOR SOZINHO =====
async function atualizarContador(guild) {
  try {
    await guild.members.fetch();
    const total = guild.memberCount;
    const bots = guild.members.cache.filter(m => m.user.bot).size;
    const humanos = total - bots;

    const canalTotal = guild.channels.cache.get(ID_CANAL_TOTAL);
    if (canalTotal) await canalTotal.setName(`👥・membros: ${total}`).catch(()=>{});

    const canalHumanos = guild.channels.cache.get(ID_CANAL_HUMANOS);
    if (canalHumanos) await canalHumanos.setName(`👤・humanos: ${humanos}`).catch(()=>{});

    console.log(`Contador atualizado: ${humanos} humanos, ${total} total`);
  } catch(e) { console.log('Erro no contador: ' + e); }
}

client.on('guildMemberAdd', async member => {
  await atualizarContador(member.guild); // <- atualiza na hora que entra

  const canal = member.guild.channels.cache.get(ID_CANAL_BOAS_VINDAS) || member.guild.channels.cache.find(c => c.name === 'boas-vindas' || c.name === 'geral');
  if (!canal) return;
  const embed = new EmbedBuilder()
    .setColor('#FF0000')
    .setAuthor({ name: 'HATEVIL • NOVO MEMBRO', iconURL: client.user.displayAvatarURL() })
    .setTitle('🔥 SEJA BEM-VINDO À FACÇÃO 𓆩 HATEVIL 𓆪!')
    .setDescription(`Salve ${member}! 🔥\n\nTu acabou de entrar na facção mais braba do **EB DO CAXIAS**!\n\n📜 Lê as regras em <#${ID_CANAL_REGRAS}>\n💬 Se apresenta no chat\n⚔️ Se prepara pra guerra!`)
    .setThumbnail(member.user.displayAvatarURL({ size: 512 }))
    .addFields(
      { name: '👤 Novo membro', value: `**${member.user.username}**`, inline: true },
      { name: '👥 Agora somos', value: `**${member.guild.memberCount} membros**`, inline: true }
    )
    .setFooter({ text: 'HATEVIL • EB DO CAXIAS', iconURL: client.user.displayAvatarURL() })
    .setTimestamp();
  canal.send({ content: `${member} chegou!`, embeds: [embed] });
  const cargo = member.guild.roles.cache.find(r => r.name === 'Membro');
  if (cargo) member.roles.add(cargo).catch(()=>{});
});

// Quando alguém SAIR também atualiza
client.on('guildMemberRemove', async member => {
  await atualizarContador(member.guild);
});

client.on('messageCreate', async message => {
  if (message.author.bot) return;
  const texto = message.content.toLowerCase().trim();

  function fazerEmbedRegras() {
    return new EmbedBuilder()
      .setColor('#FF0000')
      .setTitle('📜 REGRAS DA 𓆩 HATEVIL 𓆪')
      .setThumbnail(client.user.displayAvatarURL())
      .setDescription('Lê tudo antes de jogar, quem quebrar toma punição!')
      .addFields(
        { name: '1️⃣ NÃO MATAR DA FACÇÃO', value: 'Proibido matar o próprio cara da HATEVIL! Se matar sem querer, pede desculpa na hora.', inline: false },
        { name: '2️⃣ RESPEITA TODO MUNDO', value: 'Sem xingar, sem humilhar, sem briga no chat.', inline: false },
        { name: '3️⃣ SEM VAZAR PRINT', value: 'Proibido vazar print, conversa ou plano da facção.', inline: false },
        { name: '4️⃣ OBEDECER A CALL', value: 'Na hora da guerra, quem manda é o líder. Fica na call e segue a ordem.', inline: false },
        { name: '5️⃣ VEM PRA GUERRA', value: 'EB DO CAXIAS é nossa quebrada. Quando chamar pra guerra, vem!', inline: false }
      );
  }

  async function fazerEmbedMembros(guild) {
    await guild.members.fetch();
    const total = guild.memberCount;
    const bots = guild.members.cache.filter(m => m.user.bot).size;
    const humanos = total - bots;
    return new EmbedBuilder()
      .setColor('#FF0000')
      .setAuthor({ name: 'HATEVIL • COMUNIDADE', iconURL: client.user.displayAvatarURL() })
      .setTitle('👥 MEMBROS DA HATEVIL')
      .setDescription(`A facção mais braba do **EB DO CAXIAS** tá crescendo! 🔥\n\n**${total} membros** fazendo parte da família!`)
      .setThumbnail(guild.iconURL({ size: 512 }) || client.user.displayAvatarURL())
      .addFields(
        { name: '👤 Humanos', value: `**${humanos}**`, inline: true },
        { name: '🤖 Bots', value: `**${bots}**`, inline: true },
        { name: '🔥 Total', value: `**${total}**`, inline: true }
      )
      .setFooter({ text: 'HATEVIL • EB DO CAXIAS', iconURL: client.user.displayAvatarURL() })
      .setTimestamp();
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
      const embed = new EmbedBuilder().setColor('#FF6B9D').setTitle('Ajuda da HATEVIL').setDescription(`Olá ${message.author}, meu nome é HATEVIL!`).setThumbnail(client.user.displayAvatarURL()).addFields({ name: '📜 Comandos no PV', value: '`!anuncio texto`\n`!regras`\n`!membros`\n`!ajuda`', inline: false });
      return message.channel.send({ embeds: [embed] });
    }
    if (texto.startsWith('!anuncio')) {
      const textoAnuncio = message.content.slice(8).trim();
      if (!textoAnuncio) return message.channel.send('Usa assim no PV: `!anuncio Opa galera!`');
      const guild = client.guilds.cache.first();
      const canal = guild.channels.cache.get(ID_CANAL_ANUNCIO);
      if (!canal) return message.channel.send('ID do canal de anúncio tá errado!');
      const embed = new EmbedBuilder().setColor('#FF0000').setTitle('📢 ANÚNCIO HATEVIL').setDescription(textoAnuncio).setThumbnail(client.user.displayAvatarURL()).setFooter({ text: `Anunciado por ${message.author.username} • HATEVIL` });
      canal.send({ embeds: [embed] });
      return message.channel.send('✅ Anúncio enviado lá no servidor!');
    }
    return message.channel.send('Fala no PV assim:\n`!anuncio sua mensagem`\n`!regras`\n`!membros`\n`!ajuda`');
  }

  const id = message.author.id;
  if (!xp[id]) xp[id] = 0;
  xp[id] += 1;
  const args = message.content.split(' ');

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
    const embed = new EmbedBuilder().setColor('#FF0000').setTitle('📢 ANÚNCIO HATEVIL').setDescription(textoAnuncio).setThumbnail(client.user.displayAvatarURL());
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
        .setColor('#FF0000')
        .setAuthor({ name: 'HATEVIL • MODERAÇÃO', iconURL: client.user.displayAvatarURL() })
        .setTitle('🧹 Mensagens Apagadas')
        .setDescription(`O chat foi limpo com sucesso!`)
        .setThumbnail(message.author.displayAvatarURL())
        .addFields(
          { name: '👮 Apagado por', value: `**${message.author.username}**`, inline: true },
          { name: '🎯 De quem', value: `${alvo}`, inline: true },
          { name: '💬 Quantidade', value: `**${doAlvo.length} mensagens**`, inline: true },
          { name: '📍 Canal', value: `${message.channel}`, inline: true }
        )
        .setFooter({ text: 'HATEVIL • EB DO CAXIAS', iconURL: client.user.displayAvatarURL() })
        .setTimestamp();
      message.channel.send({ embeds: [embed] }).then(m => setTimeout(() => m.delete().catch(()=>{}), 8000));
      return;
    }
    await message.channel.bulkDelete(qtd + 1, true).catch(() => {});
    const embedGeral = new EmbedBuilder()
      .setColor('#FF0000')
      .setAuthor({ name: 'HATEVIL • MODERAÇÃO', iconURL: client.user.displayAvatarURL() })
      .setTitle('🧹 Mensagens Apagadas')
      .setDescription(`O chat foi limpo com sucesso!`)
      .setThumbnail(message.author.displayAvatarURL())
      .addFields(
        { name: '👮 Apagado por', value: `**${message.author.username}**`, inline: true },
        { name: '💬 Quantidade', value: `**${qtd} mensagens**`, inline: true },
        { name: '📍 Canal', value: `${message.channel}`, inline: true }
      )
      .setFooter({ text: 'HATEVIL • EB DO CAXIAS', iconURL: client.user.displayAvatarURL() })
      .setTimestamp();
    message.channel.send({ embeds: [embedGeral] }).then(m => setTimeout(() => m.delete().catch(()=>{}), 8000));
    return;
  }

  if (texto === '!hatevil') {
    const embed = new EmbedBuilder().setColor('#FF0000').setTitle('🔥 HATEVIL').setDescription('VEM PRA HATEVIL! EB DO CAXIAS!').setThumbnail(client.user.displayAvatarURL());
    message.channel.send({ embeds: [embed] });
  }

  if (texto === '!ajuda' || texto === '!help') {
    const embed = new EmbedBuilder().setColor('#FF6B9D').setTitle('Ajuda da HATEVIL').setDescription(`Olá ${message.author}, meu nome é HATEVIL!`).setThumbnail(client.user.displayAvatarURL()).addFields({ name: '📜 Comandos', value: '`!hatevil`\n`!daily`\n`!saldo`\n`!perfil`\n`!regras`\n`!membros`\n`!atualizar`\n`!avatar`\n`!apagar 10`\n`!anuncio texto`\n`!postarregras`', inline: false });
    message.channel.send({ embeds: [embed] });
  }

  if (texto === '!daily') {
    if (!moedas[id]) moedas[id] = 0;
    moedas[id] += 100;
    const embed = new EmbedBuilder().setColor('#FFD700').setTitle('💰 DAILY RESGATADO!').setDescription(`${message.author} pegou **100 moedas**!\nAgora tu tem **${moedas[id]} moedas**!`).setThumbnail(message.author.displayAvatarURL());
    message.channel.send({ embeds: [embed] });
  }

  if (texto === '!saldo' || texto === '!perfil') {
    const embed = new EmbedBuilder().setColor('#FF0000').setTitle(`👤 Perfil de ${message.author.username}`).setThumbnail(message.author.displayAvatarURL()).addFields({ name: '⭐ XP', value: `${xp[id] || 0}`, inline: true }, { name: '💰 Moedas', value: `${moedas[id] || 0}`, inline: true }, { name: '🔥 Facção', value: 'HATEVIL', inline: true });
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
