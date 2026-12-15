const { Client, GatewayIntentBits, Partials, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.DirectMessages
  ],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction]
});

const PREFIX = '!';
const PIX_CHAVE = 'SEU_PIX_AQUI';
const CARGO_DONO = 'Dono';
const CARGO_VIP = 'VIP';
const CARGO_CLIENTE = 'Cliente';
const CARGO_LENDA = 'XIT Lenda';
const CARGO_INSCRITO = 'Inscrito no canal do arthur X!T';

let lucroTotal = 0;
let vendasTotal = 0;
let comprasPorUser = {};

function isDono(member, guild) {
  if (!member) return false;
  if (guild.ownerId === member.id) return true;
  return member.roles.cache.some(r => r.name === CARGO_DONO);
}
function isVip(member) {
  if (!member) return false;
  return member.roles.cache.some(r => r.name === CARGO_VIP);
}

function embedPix(produto, valor, usuario) {
  return new EmbedBuilder()
    .setTitle(`🛒 Pagamento - ${produto}`)
    .setDescription(`**Valor: R$ ${valor}**\n\n**PIX:**\n\`\`\`${PIX_CHAVE}\`\`\`\n\n1. Paga o PIX\n2. Manda o comprovante no #comprovantes escrevendo: \`${produto.toLowerCase()}\`\n3. Aguarda o Dono confirmar com ✅`)
    .setColor('#00FF00')
    .setFooter({ text: `Pedido de ${usuario}` });
}

// ===== BOT LIGA E JÁ MANDA O PAINEL SOZINHO NO #se-verifica-se =====
client.once('ready', async () => {
  console.log(`Bot online como ${client.user.tag}`);

  try {
    const canal = client.channels.cache.find(c => c.name && (c.name.includes('se-verifica-se') || c.name.includes('verificar-acesso')));
    if (canal) {
      const embed = new EmbedBuilder()
        .setTitle('✅ VERIFICAÇÃO - Mostre provas que você é inscrito no canal do Arthur X!T')
        .setDescription('**Como verificar:**\n\n1️⃣ Se inscreve no canal: https://www.youtube.com/@Arthurxit-yt\n2️⃣ Dá LIKE e comenta em qualquer vídeo\n3️⃣ Manda o print aqui nesse canal OU escreve: `Inscrito no canal do arthur X!T`\n\n⏰ **Em 5 segundos** teu cargo é liberado automaticamente!\n\n❌ Tá com problema? Clica no botão **Chamar ADM**!')
        .setColor('#FF0000');
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('chamar_adm').setLabel('📞 Chamar ADM').setStyle(ButtonStyle.Danger)
      );
      await canal.send({ embeds: [embed], components: [row] });
      console.log('Painel de verificação enviado sozinho!');
    } else {
      console.log('Não achei o canal se-verifica-se!');
    }
  } catch(e) { console.log(e); }
});

client.on('messageCreate', async (msg) => {
  if (msg.author.bot) return;

  // ===== AUTO VERIFICAR - 5 SEGUNDOS + FECHA TUDO - CANAL CERTO =====
  if ((msg.channel.name.includes('se-verifica-se') || msg.channel.name.includes('verificar-acesso')) && (msg.attachments.size > 0 || msg.content.toLowerCase().includes('inscrito no canal'))) {
    try { await msg.react('✅'); } catch(e) {}
    const msgEspera = await msg.reply('⏰ **ESPERA 5 SEGUNDINHOS!**\nJá vou liberar teu cargo!');

    setTimeout(async () => {
      try {
        const cargoInscrito = msg.guild.roles.cache.find(r => r.name === CARGO_INSCRITO);
        if (cargoInscrito) {
          await msg.member.roles.add(cargoInscrito);
          await msg.author.send(`✅ **Seu cargo de Inscrito foi concedido com sucesso!**\n\nAgora você já pode comprar X1, Emo e Recarga no servidor **X!T Arthur**!\n\nObrigado por se inscrever no canal! ❤️`).catch(() => {});
          const msgOk = await msg.channel.send(`✅ ${msg.author} foi verificado! Cargo **${CARGO_INSCRITO}** liberado! Olha teu PV!`);
          setTimeout(async () => {
            try { await msg.delete(); } catch(e) {}
            try { await msgEspera.delete(); } catch(e) {}
            try { await msgOk.delete(); } catch(e) {}
          }, 5000);
        } else {
          await msg.channel.send(`⚠️ Cria o cargo **${CARGO_INSCRITO}** que eu não achei!`);
        }
      } catch (e) { console.log(e); }
    }, 5 * 1000);
    return;
  }

  if (!msg.content.startsWith(PREFIX)) return;

  const args = msg.content.slice(PREFIX.length).trim().split(/ +/);
  const cmd = args.shift().toLowerCase();
  const member = msg.member;
  const guild = msg.guild;

  if (cmd === 'ping') return msg.reply(`Pong! ${client.ws.ping}ms`);

  // !verificar
  if (cmd === 'verificar') {
    const embed = new EmbedBuilder()
      .setTitle('✅ VERIFICAÇÃO - Mostre provas que você é inscrito no canal do Arthur X!T')
      .setDescription('**Como verificar:**\n\n1️⃣ Se inscreve no canal: https://www.youtube.com/@Arthurxit-yt\n2️⃣ Dá LIKE e comenta em qualquer vídeo\n3️⃣ Manda o print aqui nesse canal OU escreve: `Inscrito no canal do arthur X!T`\n\n⏰ **Em 5 segundos** teu cargo é liberado automaticamente!\n\n❌ Tá com problema? Clica no botão **Chamar ADM**!')
      .setColor('#FF0000');
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('chamar_adm').setLabel('📞 Chamar ADM').setStyle(ButtonStyle.Danger)
    );
    return msg.channel.send({ embeds: [embed], components: [row] });
  }

  // !teste-verificar - 5 SEGUNDOS + FECHA TUDO
  if (cmd === 'teste-verificar') {
    await msg.react('✅');
    const msgEsperaTeste = await msg.reply('🧪 **TESTE!** Simulando...\n⏰ ESPERA 5 SEGUNDINHOS!');
    setTimeout(async () => {
      const cargoInscrito = guild.roles.cache.find(r => r.name === CARGO_INSCRITO);
      if (cargoInscrito) {
        await member.roles.add(cargoInscrito);
        await msg.author.send(`✅ **Seu cargo de Inscrito foi concedido com sucesso!**\n\nAgora você já pode comprar X1, Emo e Recarga no servidor **X!T Arthur**!\n\nObrigado por se inscrever no canal! ❤️`).catch(() => {});
        const msgOkTeste = await msg.channel.send(`✅ TESTE OK! ${msg.author} ganhou cargo **${CARGO_INSCRITO}**! Olha teu PV!`);
        setTimeout(async () => {
          try { await msg.delete(); } catch(e) {}
          try { await msgEsperaTeste.delete(); } catch(e) {}
          try { await msgOkTeste.delete(); } catch(e) {}
        }, 5000);
      } else {
        await msg.channel.send(`⚠️ TESTE FALHOU! Cria o cargo **${CARGO_INSCRITO}**!`);
      }
    }, 5 * 1000);
    return;
  }

  // !teste-x1
  if (cmd === 'teste-x1') {
    if (!isDono(member, guild)) return msg.reply('Só Dono pode testar!');
    const cargoCliente = guild.roles.cache.find(r => r.name === CARGO_CLIENTE);
    if (cargoCliente) await member.roles.add(cargoCliente);
    comprasPorUser[msg.author.id] = (comprasPorUser[msg.author.id] || 0) + 1;
    return msg.reply(`🧪 **TESTE X1 OK!** Tu ganhou cargo Cliente! Compras: ${comprasPorUser[msg.author.id]}`);
  }

  // !vender
  if (cmd === 'vender') {
    const vip = isVip(member);
    const embed = new EmbedBuilder()
      .setTitle('🛒 LOJA XIT ARTHUR')
      .setDescription(vip ? 'Você é VIP! Atendimento prioritário! 💎' : 'Compre X1, Emo e Recarga!')
      .addFields(
        { name: '⚔️ X1', value: 'R$ 5, R$ 10, R$ 20, R$ 50', inline: true },
        { name: '😈 Emo', value: 'R$ 5, R$ 10, R$ 20', inline: true },
        { name: '💰 Recarga', value: vip ? 'SEM TAXA! Paga R$ 5 leva R$ 10!' : 'R$ 5, R$ 10, R$ 20, R$ 50', inline: false },
        { name: '🏷️ Cargos Automáticos', value: '🛒 **Cliente** = Comprou 1 vez\n👑 **XIT Lenda** = Comprou 5 vezes\n💎 **VIP** = R$ 4,99 / mês - SEM TAXA + Prioridade!', inline: false }
      )
      .setColor(vip ? '#FFD700' : '#0099FF');
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('buy_x1').setLabel('Comprar X1').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('buy_emo').setLabel('Comprar Emo').setStyle(ButtonStyle.Danger),
      new ButtonBuilder().setCustomId('buy_recarga').setLabel('Comprar Recarga').setStyle(ButtonStyle.Success)
    );
    return msg.channel.send({ embeds: [embed], components: [row] });
  }

  // !vendervip
  if (cmd === 'vendervip') {
    const embed = new EmbedBuilder()
      .setTitle('💎 VIP Mensal - 30 dias')
      .setDescription('**Valor: R$ 4,99**\n\n**Vantagens:**\n- Canal VIP exclusivo!\n- Recarga e Apostas SEM TAXA!\n- Atendimento prioritário!\n- Sorteio só pra VIP!\n- Ganha cargo Cliente também!')
      .setColor('#FFD700');
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('buy_vip').setLabel('Comprar VIP - R$ 4,99').setStyle(ButtonStyle.Success)
    );
    return msg.channel.send({ embeds: [embed], components: [row] });
  }

  // !apostas
  if (cmd === 'apostas') {
    const vip = isVip(member);
    const embed = new EmbedBuilder()
      .setTitle('🎲 Apostas ART - Taxa 10%')
      .setDescription(`Escolha seu modo!\n\n🧊 **Gelo Normal** - Aposta normal\n♾️ **Gelo Infinito** - Aposta sem limite\n\n**Taxa:** ${vip ? 'SEM TAXA (VIP) 💎' : '10%'}\nVIP: SEM TAXA nas apostas e recarga!`)
      .setColor('#00FFFF');
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('aposta_gelo_normal').setLabel('🧊 Gelo Normal').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('aposta_gelo_infinito').setLabel('♾️ Gelo Infinito').setStyle(ButtonStyle.Danger),
      new ButtonBuilder().setCustomId('aposta_sair').setLabel('Sair').setStyle(ButtonStyle.Secondary)
    );
    return msg.channel.send({ embeds: [embed], components: [row] });
  }

  // !ticket
  if (cmd === 'ticket') {
    const embed = new EmbedBuilder()
      .setTitle('🎫 Abrir Ticket')
      .setDescription('Clica no botão pra abrir teu atendimento privado!\nSó tu e a Staff vai ver!')
      .setColor('#00FFFF');
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('abrir_ticket').setLabel('🎫 Abrir Ticket').setStyle(ButtonStyle.Primary)
    );
    return msg.channel.send({ embeds: [embed], components: [row] });
  }

  // !entregarvip
  if (cmd === 'entregarvip') {
    if (!isDono(member, guild)) return msg.reply('Só quem tem cargo Dono!');
    const alvo = msg.mentions.members.first();
    if (!alvo) return msg.reply('Ex: `!entregarvip @cara`');
    const cargo = guild.roles.cache.find(r => r.name === CARGO_VIP);
    if (cargo) await alvo.roles.add(cargo);
    const cargoCliente = guild.roles.cache.find(r => r.name === CARGO_CLIENTE);
    if (cargoCliente) await alvo.roles.add(cargoCliente);
    lucroTotal += 4.99; vendasTotal++;
    msg.channel.send(`✅ VIP + Cliente entregue pra ${alvo}!`);
    alvo.send('✅ Você virou VIP por 30 dias + Cliente!').catch(() => {});
    return;
  }

  // !darlenda
  if (cmd === 'darlenda') {
    if (!isDono(member, guild)) return msg.reply('Só Dono!');
    const alvo = msg.mentions.members.first();
    if (!alvo) return msg.reply('Ex: `!darlenda @cara`');
    const cargo = guild.roles.cache.find(r => r.name === CARGO_LENDA);
    if (!cargo) return msg.reply('Cria o cargo XIT Lenda!');
    await alvo.roles.add(cargo);
    return msg.channel.send(`👑 ${alvo} virou **XIT Lenda**! Lenda do X1!`);
  }

  // !lucro
  if (cmd === 'lucro') {
    if (!isDono(member, guild)) return msg.reply('Só quem tem cargo Dono!');
    return msg.reply(`💰 **Lucro Total: R$ ${lucroTotal.toFixed(2)}**\n📦 Vendas: ${vendasTotal}`);
  }

  // !meuscargos
  if (cmd === 'meuscargos') {
    const qtd = comprasPorUser[msg.author.id] || 0;
    return msg.reply(`Seus cargos: ${member.roles.cache.map(r=>r.name).join(', ')}\n🛒 Compras: ${qtd}\nFalta ${Math.max(0, 5-qtd)} compras pra virar XIT Lenda!`);
  }
});

// ===== BOTÕES =====
client.on('interactionCreate', async (i) => {
  if (!i.isButton()) return;

  if (i.customId === 'chamar_adm') {
    await i.deferReply({ ephemeral: true });
    const dono = i.guild.roles.cache.find(r => r.name === CARGO_DONO);
    await i.channel.send(`📞 ${dono ? `<@&${dono.id}>` : '@Dono'}! O ${i.user} tá precisando de ajuda na verificação! Vem aqui!`);
    return i.editReply('✅ **ADM chamado!** Espera um pouquinho que ele já vem te ajudar!');
  }

  if (i.customId === 'abrir_ticket') {
    await i.deferReply({ ephemeral: true });
    const canal = await i.guild.channels.create({
      name: `ticket-${i.user.username}`,
      type: 0,
      permissionOverwrites: [
        { id: i.guild.id, deny: ['ViewChannel'] },
        { id: i.user.id, allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory'] },
        { id: i.client.user.id, allow: ['ViewChannel', 'SendMessages'] },
      ]
    });
    await canal.send(`👋 ${i.user} abriu o ticket! Manda teu comprovante aqui! Só tu e o Dono veem!`);
    return i.editReply(`✅ Teu ticket foi criado: ${canal}`);
  }

  if (i.customId === 'aposta_gelo_normal' || i.customId === 'aposta_gelo_infinito' || i.customId === 'aposta_sair') {
    await i.deferReply({ ephemeral: true });
    if (i.customId === 'aposta_sair') return i.editReply('👋 Você saiu das apostas!');
    const vip = isVip(i.member);
    const modo = i.customId === 'aposta_gelo_normal' ? 'Gelo Normal' : 'Gelo Infinito';
    const taxaTexto = vip ? 'SEM TAXA (VIP)' : 'Taxa 10%';
    return i.editReply({
      embeds: [new EmbedBuilder()
        .setTitle(`🧊 Aposta - ${modo}`)
        .setDescription(`**Modo:** ${modo}\n**Taxa:** ${taxaTexto}\n\n**PIX:**\n\`\`\`${PIX_CHAVE}\`\`\`\n\n1. Paga o valor da aposta + taxa\n2. Manda o comprovante no #comprovantes escrevendo: \`aposta ${modo.toLowerCase()}\`\n3. Aguarda o Dono confirmar com ✅`)
        .setColor('#00FFFF')]
    });
  }

  const member = i.member;
  const vip = isVip(member);
  if (i.customId === 'buy_vip') await i.reply({ embeds: [embedPix('VIP', '4,99', i.user.username)], ephemeral: true });
  if (i.customId === 'buy_x1') await i.reply({ embeds: [embedPix('X1', '10,00', i.user.username)], ephemeral: true });
  if (i.customId === 'buy_emo') await i.reply({ embeds: [embedPix('EMO', '10,00', i.user.username)], ephemeral: true });
  if (i.customId === 'buy_recarga') await i.reply({ embeds: [embedPix('RECARGA', vip ? '5,00 leva 10,00 (SEM TAXA)' : '5,00 leva 4,50 (com taxa)', i.user.username)], ephemeral: true });
});

// ===== ✅ MANUAL = SÓ PRA X1 / VIP / RECARGA / APOSTA =====
client.on('messageReactionAdd', async (reaction, user) => {
  try {
    if (reaction.partial) await reaction.fetch();
    if (user.bot) return;
    if (reaction.emoji.name !== '✅') return;
    const msg = reaction.message;
    if (!msg.guild) return;
    const guild = msg.guild;
    const quemReagiu = await guild.members.fetch(user.id);
    if (!isDono(quemReagiu, guild)) return;
    if (msg.author.bot) return;

    const autor = await guild.members.fetch(msg.author.id);
    const texto = (msg.content || '').toLowerCase();

    let produto = ''; let cargoNome = null; let valorLucro = 0;
    if (texto.includes('vip')) { produto = 'VIP Mensal'; cargoNome = CARGO_VIP; valorLucro = 4.99; }
    else if (texto.includes('aposta')) { produto = 'Aposta'; valorLucro = 10; }
    else if (texto.includes('x1')) { produto = 'X1'; valorLucro = 10; }
    else if (texto.includes('emo')) { produto = 'Emo'; valorLucro = 10; }
    else if (texto.includes('recarga')) { produto = 'Recarga'; valorLucro = 10; }
    else return msg.reply('⚠️ Escreve o produto! `vip` / `x1` / `emo` / `recarga` / `aposta` e reage ✅ de novo!');

    if (cargoNome) {
      const cargo = guild.roles.cache.find(r => r.name === cargoNome);
      if (cargo) await autor.roles.add(cargo);
    }

    const cargoCliente = guild.roles.cache.find(r => r.name === CARGO_CLIENTE);
    if (cargoCliente) await autor.roles.add(cargoCliente);

    comprasPorUser[autor.id] = (comprasPorUser[autor.id] || 0) + 1;
    let virouLenda = false;
    if (comprasPorUser[autor.id] >= 5) {
      const cargoLenda = guild.roles.cache.find(r => r.name === CARGO_LENDA);
      if (cargoLenda && !autor.roles.cache.has(cargoLenda.id)) {
        await autor.roles.add(cargoLenda);
        virouLenda = true;
      }
    }

    lucroTotal += valorLucro; vendasTotal++;

    let textoFinal = `✅ Pagamento confirmado! **${produto}** entregue pra ${autor}!\n🛒 Cargo **Cliente** entregue!`;
    if (virouLenda) textoFinal += `\n👑 **Virou XIT LENDA!** Já comprou 5 vezes! Lenda!`;

    await msg.reply(textoFinal);
    await autor.send(`✅ Seu **${produto}** foi entregue! Você ganhou cargo Cliente!${virouLenda ? ' E virou XIT Lenda! 👑' : ''}`).catch(() => {});

  } catch (e) { console.log('Erro reação:', e); }
});

// ===== ❌ = NEGAR =====
client.on('messageReactionAdd', async (reaction, user) => {
  try {
    if (reaction.partial) await reaction.fetch();
    if (user.bot) return;
    if (reaction.emoji.name !== '❌') return;
    const msg = reaction.message;
    if (!msg.guild) return;
    const quemReagiu = await msg.guild.members.fetch(user.id);
    if (!isDono(quemReagiu, msg.guild)) return;
    await msg.reply(`❌ Pagamento negado pra ${msg.author}. Manda o comprovante certo!`);
  } catch (e) { console.log('Erro ❌:', e); }
});

client.login(process.env.TOKEN);
