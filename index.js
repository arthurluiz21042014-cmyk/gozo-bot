const { Client, GatewayIntentBits, Partials, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionsBitField } = require('discord.js');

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

// ===== CONFIG =====
const PREFIX = '!';
const PIX_CHAVE = 'SEU_PIX_AQUI'; // <-- TROCA PELO TEU PIX
const CANAL_VENDAS = 'vendas';
const CANAL_COMPROVANTES = 'comprovantes';
const CARGO_DONO = 'Dono';
const CARGO_VIP = 'VIP';

let lucroTotal = 0;
let vendasTotal = 0;

// Preços normais
const PRECOS = {
  x1: { '5': 5, '10': 10, '20': 20, '50': 50 },
  emo: { '5': 5, '10': 10, '20': 20 },
  recarga: { '5': 5, '10': 10, '20': 20, '50': 50 }
};
// Preços VIP = metade / sem taxa
const PRECOS_VIP = {
  x1: { '5': 2.5, '10': 5, '20': 10, '50': 25 },
  emo: { '5': 2.5, '10': 5, '20': 10 },
  recarga: { '5': 5, '10': 10, '20': 20, '50': 50 }
};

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
    .setDescription(`**Valor: R$ ${valor}**\n\n**PIX:**\n\`\`\`${PIX_CHAVE}\`\`\`\n\n1. Paga o PIX\n2. Manda o comprovante no #${CANAL_COMPROVANTES} escrevendo: \`${produto.toLowerCase()}\`\n3. Aguarda o Dono confirmar com ✅`)
    .setColor('#00FF00')
    .setFooter({ text: `Pedido de ${usuario}` });
}

// ===== QUANDO LIGA =====
client.once('ready', () => {
  console.log(`Bot online como ${client.user.tag}`);
});

// ===== COMANDOS =====
client.on('messageCreate', async (msg) => {
  if (msg.author.bot) return;
  if (!msg.content.startsWith(PREFIX)) return;

  const args = msg.content.slice(PREFIX.length).trim().split(/ +/);
  const cmd = args.shift().toLowerCase();
  const member = msg.member;
  const guild = msg.guild;

  // !ping
  if (cmd === 'ping') {
    return msg.reply(`Pong! ${client.ws.ping}ms`);
  }

  // !vender - mostra X1 / Emo / Recarga
  if (cmd === 'vender') {
    const vip = isVip(member);
    const embed = new EmbedBuilder()
      .setTitle('🛒 LOJA XIT ARTHUR')
      .setDescription(vip ? 'Você é VIP! Preços com desconto! 💎' : 'Compre X1, Emo e Recarga!')
      .addFields(
        { name: '⚔️ X1', value: vip ? 'R$ 5 = R$ 2,50\nR$ 10 = R$ 5\nR$ 20 = R$ 10' : 'R$ 5, R$ 10, R$ 20, R$ 50', inline: true },
        { name: '😈 Emo', value: vip ? 'R$ 5 = R$ 2,50\nR$ 10 = R$ 5' : 'R$ 5, R$ 10, R$ 20', inline: true },
        { name: '💰 Recarga', value: 'R$ 5, R$ 10, R$ 20, R$ 50\nVIP: SEM TAXA! Paga R$ 5 leva R$ 10!', inline: false }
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
      .setDescription('**Valor: R$ 4,99**\n\n**Vantagens:**\n- Canal VIP com X1 pela METADE\n- SEM TAXA! Paga R$ 5 leva R$ 10!\n- 30 dias de VIP!')
      .setColor('#FFD700');
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('buy_vip').setLabel('Comprar VIP - R$ 4,99').setStyle(ButtonStyle.Success)
    );
    return msg.channel.send({ embeds: [embed], components: [row] });
  }

  // !entregarvip @user
  if (cmd === 'entregarvip') {
    if (!isDono(member, guild)) return msg.reply('Só quem tem cargo Dono!');
    const alvo = msg.mentions.members.first();
    if (!alvo) return msg.reply('Marca quem vai receber! Ex: `!entregarvip @cara`');
    const cargo = guild.roles.cache.find(r => r.name === CARGO_VIP);
    if (!cargo) return msg.reply('Cargo VIP não existe! Cria o cargo VIP!');
    await alvo.roles.add(cargo);
    lucroTotal += 4.99;
    vendasTotal++;
    msg.channel.send(`✅ VIP entregue pra ${alvo}!`);
    alvo.send('✅ Você virou VIP por 30 dias! Aproveita os descontos!').catch(() => {});
    return;
  }

  // !lucro
  if (cmd === 'lucro') {
    if (!isDono(member, guild)) return msg.reply('Só quem tem cargo Dono!');
    return msg.reply(`💰 **Lucro Total: R$ ${lucroTotal.toFixed(2)}**\n📦 Vendas: ${vendasTotal}`);
  }

  // !x1emu - atalho
  if (cmd === 'x1emu') {
    return msg.reply('Use `!vender` para comprar X1 e Emo!');
  }
});

// ===== BOTÕES =====
client.on('interactionCreate', async (i) => {
  if (!i.isButton()) return;
  const member = i.member;
  const vip = isVip(member);

  if (i.customId === 'buy_vip') {
    await i.reply({ embeds: [embedPix('VIP', '4,99', i.user.username)], ephemeral: true });
  }
  if (i.customId === 'buy_x1') {
    const valor = vip ? '5,00 (VIP - metade)' : '10,00';
    await i.reply({ embeds: [embedPix('X1', valor, i.user.username)], ephemeral: true });
  }
  if (i.customId === 'buy_emo') {
    const valor = vip ? '5,00 (VIP - metade)' : '10,00';
    await i.reply({ embeds: [embedPix('EMO', valor, i.user.username)], ephemeral: true });
  }
  if (i.customId === 'buy_recarga') {
    const valor = vip ? '5,00 leva 10,00 (SEM TAXA)' : '5,00 leva 4,50 (com taxa)';
    await i.reply({ embeds: [embedPix('RECARGA', valor, i.user.username)], ephemeral: true });
  }
});

// ===== REAÇÃO ✅ = ENTREGA AUTOMÁTICA =====
client.on('messageReactionAdd', async (reaction, user) => {
  try {
    if (reaction.partial) await reaction.fetch();
    if (user.bot) return;
    if (reaction.emoji.name !== '✅') return;

    const msg = reaction.message;
    if (!msg.guild) return;

    const guild = msg.guild;
    const quemReagiu = await guild.members.fetch(user.id);
    if (!isDono(quemReagiu, guild)) return; // só Dono pode confirmar

    // Não deixa dar ✅ no próprio bot
    if (msg.author.bot) return;

    const autor = await guild.members.fetch(msg.author.id);
    const texto = (msg.content || '').toLowerCase();

    let produto = '';
    let cargoNome = null;
    let valorLucro = 0;

    if (texto.includes('vip')) { produto = 'VIP Mensal'; cargoNome = CARGO_VIP; valorLucro = 4.99; }
    else if (texto.includes('x1')) { produto = 'X1'; valorLucro = 10; }
    else if (texto.includes('emo')) { produto = 'Emo'; valorLucro = 10; }
    else if (texto.includes('recarga')) { produto = 'Recarga'; valorLucro = 10; }
    else {
      // Se não escreveu o produto, não entrega, avisa o Dono
      return msg.reply('⚠️ Escreve qual produto no comprovante! Ex: `vip` / `x1` / `emo` / `recarga` e reage com ✅ de novo!');
    }

    if (cargoNome) {
      const cargo = guild.roles.cache.find(r => r.name === cargoNome);
      if (cargo) await autor.roles.add(cargo);
    }

    lucroTotal += valorLucro;
    vendasTotal++;

    await msg.reply(`✅ Pagamento confirmado! **${produto}** entregue pra ${autor}!`);
    await autor.send(`✅ Seu pagamento foi confirmado! Seu **${produto}** foi entregue! Obrigado pela compra!`).catch(() => {});

  } catch (e) { console.log('Erro reação:', e); }
});

// ===== REAÇÃO ❌ = NEGAR =====
client.on('messageReactionAdd', async (reaction, user) => {
  try {
    if (reaction.partial) await reaction.fetch();
    if (user.bot) return;
    if (reaction.emoji.name !== '❌') return;
    const msg = reaction.message;
    if (!msg.guild) return;
    const guild = msg.guild;
    const quemReagiu = await guild.members.fetch(user.id);
    if (!isDono(quemReagiu, guild)) return;
    await msg.reply(`❌ Pagamento negado pra ${msg.author}. Manda o comprovante certo!`);
  } catch (e) { console.log('Erro ❌:', e); }
});

client.login(process.env.TOKEN);
   
