const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');
const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers]
});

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

client.on('messageCreate', message => {
  if (message.author.bot) return;
  const id = message.author.id;
  if (!xp[id]) xp[id] = 0;
  xp[id] += 1;

  const texto = message.content.toLowerCase();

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
        { name: '📜 Comandos', value: '`!hatevil` - Recado da facção\n`!daily` - Pegar 100 moedas\n`!saldo` - Ver tuas moedas\n`!perfil` - Ver teu perfil\n`!regras` - Ver as regras\n`!avatar` - Ver teu avatar', inline: false }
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
      .setTitle('📜 REGRAS HATEVIL')
      .setDescription('1- Respeita todo mundo\n2- Sem xingar\n3- Sem vazar print\n4- Vem jogar EB DO CAXIAS!');
    message.channel.send({ embeds: [embed] });
  }

  if (texto === '!avatar') {
    message.channel.send(message.author.displayAvatarURL({ size: 512 }));
  }
});

client.login(process.env.TOKEN);
