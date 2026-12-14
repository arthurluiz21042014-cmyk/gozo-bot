const { Client, GatewayIntentBits } = require('discord.js');
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent] });

const rank = new Map();

client.once('ready', () => {
  console.log(`Bot online como ${client.user.tag}`);
});

// BOAS-VINDAS AUTOMATICA
client.on('guildMemberAdd', member => {
  const canal = member.guild.channels.cache.find(c => c.name === 'geral' || c.name === 'boas-vindas' || c.name === 'chat-geral');
  if (canal) canal.send(`👋 Bem-vindo(a) ${member}! Leia as regras com !regras e divirta-se! 🔥`);
});

client.on('messageCreate', async msg => {
  if (msg.author.bot) return;

  // RANK - conta mensagens
  const pontos = (rank.get(msg.author.id) || 0) + 1;
  rank.set(msg.author.id, pontos);

  if (msg.content === 'oi') msg.reply('Opa, to online!');
  if (msg.content === '!regras') msg.reply('1- Respeita todo mundo\n2- Sem spam\n3- Sem xingar');
  if (msg.content === '!ajuda') msg.reply('Comandos: !regras !ajuda !piada !ping !loja !avatar !server !saldo !daily !dado !moeda !8ball !abraço !tapa !beijo !ship !limpar !falar !anuncio !ticket !fechar !roleta !duelo !perfil !meme !cantada !sorte !ban !kick !mute !rank !comprar !welcome');
  if (msg.content === '!piada') msg.reply('Por que o esqueleto nao brigou? Porque ele nao tinha coragem!');
  if (msg.content === '!ping') msg.reply('To online e rapido! Pong!');
  if (msg.content === '!loja') msg.reply('LOJA:\n1- VIP - 1000 moedas\n2- Cargo Colorido - 500 moedas\n3- Emoji Exclusivo - 200 moedas\n\nUse: !comprar vip');
  if (msg.content === '!avatar') {
    const user = msg.mentions.users.first() || msg.author;
    msg.reply(user.displayAvatarURL({ size: 512 }));
  }
  if (msg.content === '!server') msg.reply(`Servidor: ${msg.guild.name} - Membros: ${msg.guild.memberCount}`);
  if (msg.content === '!saldo') msg.reply(`${msg.author.username}, voce tem 100 moedas!`);
  if (msg.content === '!daily') msg.reply(`${msg.author.username}, voce resgatou seu daily! +100 moedas!`);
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
    msg.reply(respostas[Math.floor(Math.random() * respostas.length)]);
  }
  if (msg.content.startsWith('!abraço')) {
    const user = msg.mentions.users.first();
    if (!user) return msg.reply('Marca alguem! Ex: !abraço @amigo');
    msg.reply(`${msg.author} abracou ${user}!`);
  }
  if (msg.content.startsWith('!tapa')) {
    const user = msg.mentions.users.first();
    if (!user) return msg.reply('Marca alguem! Ex: !tapa @amigo');
    msg.reply(`👋 ${msg.author} deu um TAPAO em ${user}! DOEU!`);
  }
  if (msg.content.startsWith('!beijo')) {
    const user = msg.mentions.users.first();
    if (!user) return msg.reply('Marca alguem! Ex: !beijo @amigo');
    msg.reply(`😘 ${msg.author} deu um beijo em ${user}!`);
  }
  if (msg.content.startsWith('!ship')) {
    const users = msg.mentions.users;
    if (users.size < 2) return msg.reply('Marca 2 pessoas! Ex: !ship @p1 @p2');
    const arr = [...users.values()];
    const porc = Math.floor(Math.random() * 101);
    msg.reply(`💘 ${arr[0]} + ${arr[1]} = **${porc}%** ${porc > 70 ? 'COMBINAM DEMAIS!' : porc > 40 ? 'Pode dar certo...' : 'Melhor so amizade... 😅'}`);
  }
  if (msg.content.startsWith('!limpar')) {
    if (!msg.member.permissions.has('ManageMessages')) return msg.reply('So ADM pode usar!');
    const qtd = parseInt(msg.content.split(' ')[1]) || 10;
    await msg.channel.bulkDelete(qtd + 1, true).catch(() => {});
    msg.channel.send(`Apaguei ${qtd} mensagens!`).then(m => setTimeout(() => m.delete().catch(() => {}), 3000));
  }
  if (msg.content.startsWith('!falar')) {
    const texto = msg.content.replace('!falar', '').trim();
    if (!texto) return msg.reply('Escreve algo! Ex: !falar Oi galera!');
    msg.delete().catch(() => {});
    msg.channel.send(texto);
  }
  if (msg.content.startsWith('!anuncio')) {
    const texto = msg.content.replace('!anuncio', '').trim();
    if (!texto) return msg.reply('Escreve o anuncio!');
    msg.delete().catch(() => {});
    msg.channel.send(`📢 **ANUNCIO**\n\n${texto}`);
  }
  if (msg.content === '!ticket') {
    const nome = `ticket-${msg.author.username.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
    const jaExiste = msg.guild.channels.cache.find(c => c.name === nome);
    if (jaExiste) return msg.reply(`Tu ja tem ticket! Vai la: ${jaExiste}`);
    const canal = await msg.guild.channels.create({
      name: nome, type: 0,
      permissionOverwrites: [
        { id: msg.guild.id, deny: ['ViewChannel'] },
        { id: msg.author.id, allow: ['ViewChannel', 'SendMessages'] },
      ],
    });
    canal.send(`Ticket aberto por ${msg.author}! Pra fechar, digita !fechar`);
    msg.reply(`Seu ticket foi criado! Vai la: ${canal}`);
  }
  if (msg.content === '!fechar') {
    if (!msg.channel.name.startsWith('ticket-')) return msg.reply('Isso aqui nao e um ticket!');
    msg.channel.send('Fechando em 3 seg...').then(() => setTimeout(() => msg.channel.delete().catch(() => {}), 3000));
  }
  if (msg.content === '!roleta') {
    const ganhou = Math.random() < 0.5;
    msg.reply(ganhou ? '🎰 JACKPOT! Voce ganhou 500 moedas!' : '🎰 Perdeu tudo! Tenta de novo!');
  }
  if (msg.content.startsWith('!duelo')) {
    const user = msg.mentions.users.first();
    if (!user) return msg.reply('Marca alguem pra duelar! Ex: !duelo @amigo');
    const ganhou = Math.random() < 0.5;
    msg.reply(ganhou ? `⚔️ ${msg.author} VENCEU o duelo contra ${user}!` : `⚔️ ${user} VENCEU o duelo contra ${msg.author}!`);
  }
  if (msg.content === '!perfil') {
    msg.reply(`👤 **Perfil de ${msg.author.username}**\n💰 Moedas: 100\n🏆 Nivel: 1\n💬 Mensagens: ${pontos}`);
  }
  if (msg.content === '!meme') {
    const memes = ['Eu tentando entender matematica: 🤯', 'Quando a mae fala "arruma o quarto" e eu ja arrumei: 😤', 'Eu com 2% de bateria vendo video: 😎', 'Quando o professor fala "isso vai cair na prova": 😱'];
    msg.reply(memes[Math.floor(Math.random() * memes.length)]);
  }
  if (msg.content === '!cantada') {
    const cantadas = ['Gata, voce e Wi-Fi? Porque eu to sentindo a conexao!', 'Voce e Google? Porque voce tem tudo que eu procuro!', 'Se beleza fosse crime, voce tava presa pra sempre!'];
    msg.reply(cantadas[Math.floor(Math.random() * cantadas.length)]);
  }
  if (msg.content === '!sorte') {
    const porc = Math.floor(Math.random() * 101);
    msg.reply(`🍀 Sua sorte hoje e de **${porc}%**! ${porc > 70 ? 'Dia de sorte!' : 'Melhor ficar em casa... 😅'}`);
  }
  if (msg.content.startsWith('!ban')) {
    if (!msg.member.permissions.has('BanMembers')) return msg.reply('So ADM pode banir!');
    const user = msg.mentions.members.first();
    if (!user) return msg.reply('Marca quem banir! Ex: !ban @pessoa');
    await user.ban().catch(() => {});
    msg.reply(`${user.user.username} foi banido! 🔨`);
  }
  if (msg.content.startsWith('!kick')) {
    if (!msg.member.permissions.has('KickMembers')) return msg.reply('So ADM pode expulsar!');
    const user = msg.mentions.members.first();
    if (!user) return msg.reply('Marca quem expulsar! Ex: !kick @pessoa');
    await user.kick().catch(() => {});
    msg.reply(`${user.user.username} foi expulso! 🦶`);
  }
  if (msg.content.startsWith('!mute')) {
    if (!msg.member.permissions.has('ModerateMembers')) return msg.reply('So ADM pode mutar!');
    const user = msg.mentions.members.first();
    if (!user) return msg.reply('Marca quem mutar! Ex: !mute @pessoa');
    await user.timeout(60000).catch(() => {});
    msg.reply(`${user.user.username} foi mutado por 1 minuto! 🤫`);
  }

  // LENDARIO
  if (msg.content === '!rank') {
    msg.reply(`🏆 **SEU RANK**\n${msg.author.username}, voce ja mandou **${pontos}** mensagens! Continua falando pra subir!`);
  }
  if (msg.content === '!welcome') {
    msg.reply(`👋 Bem-vindo(a) ${msg.author}! Leia as regras com !regras e divirta-se! 🔥`);
  }
  if (msg.content.startsWith('!comprar')) {
    const item = msg.content.replace('!comprar', '').trim().toLowerCase();
    if (item === 'vip') msg.reply(`✅ ${msg.author} comprou **VIP**! Agora tu e VIP! 👑`);
    else if (item === 'cargo') msg.reply(`✅ ${msg.author} comprou **Cargo Colorido**! 🎨`);
    else if (item === 'emoji') msg.reply(`✅ ${msg.author} comprou **Emoji Exclusivo**! 😎`);
    else msg.reply('O que tu quer comprar? Ex: !comprar vip / !comprar cargo / !comprar emoji\nVê a loja com !loja');
  }
});

client.login(process.env.TOKEN);
