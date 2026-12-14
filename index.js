const { Client, GatewayIntentBits } = require('discord.js');
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers] });

client.once('ready', () => {
  console.log(`Bot online como ${client.user.tag}`);
});

client.on('messageCreate', (msg) => {
  if (msg.author.bot) return;
  if (msg.content === '!oi') msg.reply('Fala, Gozo-Perdao ta online! 🔥');
  if (msg.content === '!regras') msg.reply('1- Respeita todo mundo\n2- Sem spam\n3- Sem xingar');  if (msg.content === '!ajuda') {
    msg.reply('Meus comandos: !regras, !ajuda, !piada, !ping');
  }
  if (msg.content === '!piada') {
    msg.reply('Por que o esqueleto nao brigou? Porque ele nao tinha coragem!');
  }
  if (msg.content === '!ping') {
    msg.reply('To online e rapido! Pong!');  if (msg.content === '!loja') {
    msg.reply('🛒 **LOJA DO SERVIDOR**\n\n1️⃣ VIP - 1000 moedas\n2️⃣ Cargo Colorido - 500 moedas\n3️⃣ Emoji Exclusivo - 200 moedas\n\nUse !saldo pra ver suas moedas!');
  }
  if (msg.content === '!avatar') {
    const user = msg.mentions.users.first() || msg.author;
    msg.reply(user.displayAvatarURL({ size: 512 }));
  }
  if (msg.content === '!server') {
    msg.reply(`📊 **Servidor:** ${msg.guild.name}\n👥 **Membros:** ${msg.guild.memberCount}\n📅 **Criado em:** ${msg.guild.createdAt.toDateString()}`);
  }
  if (msg.content === '!saldo') {
    msg.reply(`💰 ${msg.author.username}, você tem 100 moedas! Use !daily pra ganhar mais.`);
  }
  if (msg.content === '!daily') {
    msg.reply(`🎁 ${msg.author.username}, você resgatou seu daily! +100 moedas! Volte amanhã!`);
  }
  }
});

client.login(process.env.TOKEN);
  
