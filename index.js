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
    msg.reply('To online e rapido! Pong!');
  }
});

client.login(process.env.TOKEN);
  
