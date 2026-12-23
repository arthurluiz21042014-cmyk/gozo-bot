const { Client, GatewayIntentBits } = require('discord.js');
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
    canal.send(`🔥 BEM-VINDO(A) ${member} PRA HATEVIL! EB DO CAXIAS! Digita !hatevil pra começar!`);
  }
  const cargo = member.guild.roles.cache.find(r => r.name === 'Membro');
  if (cargo) member.roles.add(cargo).catch(()=>{});
});

client.on('messageCreate', message => {
  if (message.author.bot) return;
  const id = message.author.id;

  if (!xp[id]) xp[id] = 0;
  xp[id] += 1;
  if (xp[id] % 50 === 0) {
    message.channel.send(`🆙 ${message.author} subiu de nível! Tá com ${xp[id]} XP na HATEVIL!`);
  }

  const texto = message.content.toLowerCase();

  if (texto === '!hatevil') {
    message.channel.send('🔥 VEM PRA HATEVIL! EB DO CAXIAS! Facção mais braba do Roblox!');
  }
  if (texto === '!daily') {
    if (!moedas[id]) moedas[id] = 0;
    moedas[id] += 100;
    message.channel.send(`💰 ${message.author} pegou 100 moedas! Agora tu tem ${moedas[id]} moedas HATEVIL!`);
  }
  if (texto === '!saldo' || texto === '!perfil') {
    message.channel.send(`👤 ${message.author} | XP: ${xp[id] || 0} | Moedas: ${moedas[id] || 0} | Facção: HATEVIL`);
  }
  if (texto === '!regras') {
    message.channel.send('📜 REGRAS HATEVIL: 1- Respeita todo mundo 2- Sem xingar 3- Sem vazar print 4- Vem jogar EB DO CAXIAS!');
  }
  if (texto === '!avatar') {
    message.channel.send(message.author.displayAvatarURL({ size: 512 }));
  }
});

client.login(process.env.TOKEN);
