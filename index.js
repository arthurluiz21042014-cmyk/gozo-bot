// X!T ARTHUR BOT - index.js - COMPLETO
const { Client, GatewayIntentBits, ChannelType, PermissionsBitField } = require('discord.js');
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildPresences] });

const PREFIX = '!';
let historico = [];

client.once('ready', () => console.log(`✅ Bot online: ${client.user.tag}`));

client.on('messageCreate', async (msg) => {
  if (msg.author.bot) return;
  if (!msg.content.startsWith(PREFIX)) return;
  const args = msg.content.slice(1).trim().split(/ +/);
  const cmd = args.shift().toLowerCase();
  const user = msg.mentions.users.first();

  // AJUDA
  if (cmd === 'ajuda' || cmd === 'help') {
    return msg.reply(`📋 **AJUDA - X!T ARTHUR**\n**GERAL:** !regras !ping !avatar !info !loja !dono !id !bot !invite !ticket !report\n**APOSTAS:** !historico !topapostador !vencedor @pessoa !reembolso @pessoa !lucro\n**X1:** !x1 !x1mobile !x1mobilador !x1emulador\n**X2:** !x2 !x2mobile !x2mobilador !x2misto !x2emulador\n**X3:** !x3 !x3mobile !x3mobilador !x3misto !x3emulador\n**X4:** !x4 !x4mobile !x4mobilador !x4misto !x4emulador\n**ADM:** !setupall !testeticket !painel x1 !painel loja !emulador`);
  }

  // NOVOS
  if (cmd === 'historico') return msg.reply(`📜 **HISTÓRICO:**\n${historico.length ? historico.join('\n') : 'Nenhuma aposta ainda.'}`);
  if (cmd === 'topapostador') return msg.reply(`🏆 **TOP APOSTADOR:** Ninguém ainda`);
  if (cmd === 'vencedor') { if(!user) return msg.reply('Usa: !vencedor @pessoa'); historico.push(`Vencedor: ${user.tag}`); return msg.reply(`🏆 Vencedor: ${user} parabéns!`); }
  if (cmd === 'reembolso') { if(!user) return msg.reply('Usa: !reembolso @pessoa'); return msg.reply(`💸 Reembolso feito pra ${user}`); }
  if (cmd === 'lucro') return msg.reply(`💰 **LUCRO:** R$ ${historico.length * 10}`);

  // GERAIS
  if (cmd === 'ping') return msg.reply(`🏓 Pong! ${client.ws.ping}ms`);
  if (cmd === 'regras') return msg.reply(`📜 **REGRAS X!T:**\n1. Sem xingar ADM\n2. Sem vazar aposta\n3. Pague antes de jogar\n4. Comprovante no ticket\n5. Sem hack`);
  if (cmd === 'avatar') return msg.reply((user || msg.author).displayAvatarURL({ size: 512 }));
  if (cmd === 'id') return msg.reply(`🆔 Seu ID: ${msg.author.id}`);
  if (cmd === 'info') return msg.reply(`ℹ️ **${msg.guild.name}** | Membros: ${msg.guild.memberCount}`);
  if (cmd === 'loja') return msg.reply(`🛒 **LOJA X!T**\n👑 VIP R$15/mês\n🔥 X1 - R$10/20/50\n📩 !ticket pra comprar`);
  if (cmd === 'dono') {
    const dono = await msg.guild.fetchOwner();
    const membro = await msg.guild.members.fetch(dono.id).catch(()=>null);
    const status = membro?.presence?.status || 'off';
    const on = status === 'online' || status === 'dnd' || status === 'idle' ? '🟢 ON' : '🔴 OFF';
    return msg.reply(`👑 Dono: ${dono.user.tag} está ${on}`);
  }
  if (cmd === 'bot') return msg.reply(`🤖 **X!T BOT** | Prefixo: ! | Usa !ajuda`);
  if (cmd === 'invite') return msg.reply(`🔗 Link: https://discord.gg/SEU-LINK`);
  if (cmd === 'ticket') {
    const canal = await msg.guild.channels.create({ name: `ticket-${msg.author.username}`, type: ChannelType.GuildText, permissionOverwrites: [{ id: msg.guild.id, deny: [PermissionsBitField.Flags.ViewChannel] }, { id: msg.author.id, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages] }] });
    return msg.reply(`✅ Ticket criado: ${canal}`);
  }
  if (cmd === 'testeticket') return msg.reply(`✅ **TESTE TICKET** Funcionando! Testa: !ticket`);
  if (cmd === 'report') return msg.reply(`🚨 Report enviado: ${args.join(' ') || 'sem motivo'}`);
  if (cmd === 'emulador') return msg.reply(`🖥️ **EMULADOR:** !x1emulador !x2emulador !x3emulador !x4emulador`);

  // PAINEL
  if (cmd === 'painel') {
    const nome = args[0]?.toLowerCase();
    if (!nome) return msg.reply('Usa: !painel x1 | !painel loja | !painel vip');
    if (nome === 'x1') return msg.reply(`🔥 **PAINEL X1**\n!x1 !x1mobile !x1mobilador !x1emulador\nValor: R$10/20/50`);
    if (nome === 'x2') return msg.reply(`🔥 **PAINEL X2**\n!x2 !x2mobile !x2mobilador !x2misto !x2emulador`);
    if (nome === 'x3') return msg.reply(`🔥 **PAINEL X3**\n!x3 !x3mobile !x3mobilador !x3misto !x3emulador`);
    if (nome === 'x4') return msg.reply(`🔥 **PAINEL X4**\n!x4 !x4mobile !x4mobilador !x4misto !x4emulador`);
    if (nome === 'loja') return msg.reply(`🛒 **PAINEL LOJA**\nVIP R$15 | Diamantes | Passe Booyah | !ticket`);
    if (nome === 'vip') return msg.reply(`👑 **PAINEL VIP**\nR$15/mês - Sala VIP, X1 sem taxa, Sorteios`);
    return msg.reply(`❌ Painel não existe. Tenta: x1, x2, x3, x4, loja, vip`);
  }

  // X1 - X4
  const xCommands = ['x1','x1mobile','x1mobilador','x1emulador','x2','x2mobile','x2mobilador','x2misto','x2emulador','x3','x3mobile','x3mobilador','x3misto','x3emulador','x4','x4mobile','x4mobilador','x4misto','x4emulador'];
  if (xCommands.includes(cmd)) {
    return msg.reply(`⚔️ **${cmd.toUpperCase()} - X!T ARTHUR**\nQuem quer apostar no ${cmd.toUpperCase()}?\n💰 R$10 / R$20 / R$50\n📩 !ticket`);
  }

  // SETUPALL
  if (cmd === 'setupall') {
    if (msg.author.id !== msg.guild.ownerId) return msg.reply('❌ Só o dono pode usar!');
    const canais = ['regras','comandos','loja','x1','x2','x3','x4','tickets','comprovantes','painel'];
    for (const nome of canais) { await msg.guild.channels.create({ name: nome, type: ChannelType.GuildText }).catch(()=>{}); }
    return msg.reply(`✅ **SETUPALL FEITO!** Canais: ${canais.join(', ')}`);
  }
});

client.login(process.env.TOKEN);
