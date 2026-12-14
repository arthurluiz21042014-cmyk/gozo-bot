const { Client, GatewayIntentBits } = require('discord.js');
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent] });

client.once('ready', () => {
  console.log(`Bot online como ${client.user.tag}`);
});

client.on('messageCreate', msg => {
  if (msg.author.bot) return;
  if (msg.content === 'oi') {
    msg.reply('Opa, to online!');
  }
  if (msg.content === '!regras') {
    msg.reply('1- Respeita todo mundo\n2- Sem spam\n3- Sem xingar');
  }
  if (msg.content === '!ajuda') {
    msg.reply('Meus comandos: !regras, !ajuda, !piada, !ping, !loja, !avatar, !server, !saldo, !daily, !dado, !moeda, !8ball, !abraço');
  }
  if (msg.content === '!piada') {
    msg.reply('Por que o esqueleto nao brigou? Porque ele nao tinha coragem!');
  }
  if (msg.content === '!ping') {
    msg.reply('To online e rapido! Pong!');
  }
  if (msg.content === '!loja') {
    msg.reply('LOJA DO SERVIDOR:\n1- VIP - 1000 moedas\n2- Cargo Colorido - 500 moedas\n3- Emoji Exclusivo - 200 moedas');
  }
  if (msg.content === '!avatar') {
    const user = msg.mentions.users.first() || msg.author;
    msg.reply(user.displayAvatarURL({ size: 512 }));
  }
  if (msg.content === '!server') {
    msg.reply(`Servidor: ${msg.guild.name} - Membros: ${msg.guild.memberCount}`);
  }
  if (msg.content === '!saldo') {
    msg.reply(`${msg.author.username}, voce tem 100 moedas!`);
  }
  if (msg.content === '!daily') {
    msg.reply(`${msg.author.username}, voce resgatou seu daily! +100 moedas!`);
  }
  if (msg.content === '!dado') {
    const n = Math.floor(Math.random() * 6) + 1;
    msg.reply(`Voce rolou o dado e caiu ${n}!`);
  }
  if (msg.content === '!moeda') {
    const r = Math.random() < 0.5 ? 'Cara' : 'Coroa';
    msg.reply(`Caiu ${r}!`);
  }
  if (msg.content.startsWith('!8ball')) {
    const respostas = ['Sim!', 'Nao!', 'Com certeza!', 'Talvez...', 'Nem pensar!', 'Pode apostar!'];
    const r = respostas[Math.floor(Math.random() * respostas.length)];
    msg.reply(r);
  }
  if (msg.content.startsWith('!abraço')) {
    const user = msg.mentions.users.first();
    if (!user) return msg.reply('Marca alguem! Ex: !abraço @amigo');  if (msg.content.startsWith('!falar')) {
    const texto = msg.content.replace('!falar', '').trim();
    if (!texto) return msg.reply('Escreve algo! Ex: !falar Oi galera!');
    msg.delete().catch(() => {});
    msg.channel.send(texto);
  }
  if (msg.content.startsWith('!anuncio')) {
    const texto = msg.content.replace('!anuncio', '').trim();
    if (!texto) return msg.reply('Escreve o anuncio! Ex: !anuncio Hoje tem evento!');
    msg.delete().catch(() => {});
    msg.channel.send(`📢 **ANÚNCIO**\n\n${texto}\n\n@everyone`);
  }
    msg.reply(`${msg.author} abracou ${user}!`);  if (msg.content === '!ticket') {
    const nome = `ticket-${msg.author.username.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
    const jaExiste = msg.guild.channels.cache.find(c => c.name === nome);
    if (jaExiste) return msg.reply(`Tu já tem um ticket aberto! Vai lá: ${jaExiste}`);
    const canal = await msg.guild.channels.create({
      name: nome,
      type: 0,
      permissionOverwrites: [
        { id: msg.guild.id, deny: ['ViewChannel'] },
        { id: msg.author.id, allow: ['ViewChannel', 'SendMessages'] },
      ],
    });
    canal.send(`🎫 Ticket aberto por ${msg.author}!\nFala aqui o que tu precisa!\nPra fechar, digita \`!fechar\``);
    msg.reply(`Seu ticket foi criado! Vai lá: ${canal}`);
  }
  if (msg.content === '!fechar') {
    if (!msg.channel.name.startsWith('ticket-')) return msg.reply('Isso aqui não é um ticket!');
    msg.channel.send('Fechando ticket em 3 segundos...').then(() => {
      setTimeout(() => msg.channel.delete().catch(() => {}), 3000);
    });
  }
  }
});

client.login(process.env.TOKEN);
