const { Client, GatewayIntentBits, EmbedBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildMessageReactions] });

const sonhos = new Map();
const rank = new Map();
const afk = new Map();
const spam = new Map();
let autorole = null;

client.once('ready', () => {
  console.log('Bot online: ' + client.user.tag);
});

client.on('guildMemberAdd', async (member) => {
  const canal = member.guild.channels.cache.find(c => c.name.includes('boas-vindas') || c.name.includes('geral'));
  if (canal) canal.send('Bem-vindo(a) ' + member.user.username + ' ao servidor! Digite !ajuda');
  if (autorole) {
    const cargo = member.guild.roles.cache.get(autorole);
    if (cargo) member.roles.add(cargo).catch(() => {});
  }
});

client.on('messageCreate', async (msg) => {
  if (msg.author.bot) return;

  // ANTI-LINK
  if ((msg.content.includes('http://') || msg.content.includes('https://') || msg.content.includes('discord.gg/')) && !msg.member.permissions.has(PermissionFlagsBits.Administrator)) {
    msg.delete().catch(() => {});
    return msg.reply('Link nao permitido!');
  }

  // ANTI-SPAM
  const agora = Date.now();
  const lista = spam.get(msg.author.id) || [];
  lista.push(agora);
  const recentes = lista.filter(t => agora - t < 5000);
  spam.set(msg.author.id, recentes);
  if (recentes.length >= 5) {
    msg.member.timeout(60000).catch(() => {});
    spam.set(msg.author.id, []);
    return msg.reply('Calma! Voce foi mutado por spam 1 min.');
  }

  // AFK - AVISA QUEM MARCOU
  if (msg.mentions.users.size > 0) {
    msg.mentions.users.forEach(u => {
      if (afk.has(u.id)) msg.reply(u.username + ' esta AFK: ' + afk.get(u.id));
    });
  }
  if (afk.has(msg.author.id)) {
    afk.delete(msg.author.id);
    msg.reply('Voce voltou! Tirei seu AFK.');
  }

  // RANK / XP
  const pontos = (rank.get(msg.author.id) || 0) + 1;
  rank.set(msg.author.id, pontos);

  // BASICOS
  if (msg.content.toLowerCase() === 'oi') return msg.reply('Oi! Tudo bem? Digite !ajuda');
  if (msg.content === '!ping') return msg.reply('Pong! To online!');
  if (msg.content === '!ajuda') return msg.reply('**Comandos:** !regras !ping !server !avatar !userinfo !piada !dado !moeda !8ball !meme !cantada !sorte !roleta !duelo !sorteio !enquete !abraco !tapa !beijo !ship !crush !casar !divorcio !rep !afk !saldo !daily !loja !comprar !apostar !top !perfil !rank !level !limpar !falar !anuncio !ban !kick !mute !darcargo !tirarcargo !autorole !ticket !fechar !welcome !sugestao !report');
  if (msg.content === '!regras') return msg.reply('**REGRAS:** 1- Sem xingar 2- Sem spam 3- Sem link 4- Respeite todos');
  if (msg.content === '!server') return msg.reply('Servidor: ' + msg.guild.name + ' | Membros: ' + msg.guild.memberCount);
  if (msg.content === '!avatar') return msg.reply(msg.author.displayAvatarURL({ size: 512 }));
  if (msg.content.startsWith('!avatar ')) {
    const u = msg.mentions.users.first();
    if (u) return msg.reply(u.displayAvatarURL({ size: 512 }));
  }
  if (msg.content.startsWith('!userinfo')) {
    const u = msg.mentions.users.first() || msg.author;
    return msg.reply('Usuario: ' + u.username + ' | ID: ' + u.id + ' | Conta criada: ' + u.createdAt.toLocaleDateString());
  }

  // DIVERSAO
  const piadas = ['Por que o pato atravessou a rua? Pra chegar do outro lado!', 'O que o zero disse pro oito? Que cinto maneiro!', 'Por que o computador foi no medico? Porque tava com virus!'];
  if (msg.content === '!piada') return msg.reply(piadas[Math.floor(Math.random() * piadas.length)]);
  if (msg.content === '!dado') return msg.reply('Dado: ' + (Math.floor(Math.random() * 6) + 1));
  if (msg.content === '!moeda') return msg.reply(Math.random() > 0.5 ? 'Cara!' : 'Coroa!');
  if (msg.content.startsWith('!8ball')) {
    const r = ['Sim!', 'Nao!', 'Talvez...', 'Com certeza!', 'Nunca!', 'Pode ser!'];
    return msg.reply(r[Math.floor(Math.random() * r.length)]);
  }
  if (msg.content === '!meme') return msg.reply('https://i.imgflip.com/1bij.jpg');
  const cantadas = ['Voce e o Wi-Fi? Porque to sentindo a conexao!', 'Se beleza fosse tempo, voce era eternidade!'];
  if (msg.content === '!cantada') return msg.reply(cantadas[Math.floor(Math.random() * cantadas.length)]);
  if (msg.content === '!sorte') return msg.reply('Sua sorte hoje: ' + (Math.floor(Math.random() * 100) + 1) + '%');
  if (msg.content === '!roleta') return msg.reply(Math.random() > 0.5 ? 'Voce sobreviveu!' : 'BOOM! Voce perdeu na roleta!');
  if (msg.content.startsWith('!duelo')) {
    const u = msg.mentions.users.first();
    if (!u) return msg.reply('Marca alguem: !duelo @pessoa');
    return msg.reply(Math.random() > 0.5 ? msg.author.username + ' venceu o duelo!' : u.username + ' venceu o duelo!');
  }
  if (msg.content === '!sorteio') {
    const membros = msg.guild.members.cache.filter(m => !m.user.bot);
    const vencedor = membros.random();
    return msg.reply('O sorteado foi: ' + vencedor);
  }
  if (msg.content.startsWith('!enquete')) {
    const texto = msg.content.replace('!enquete', '').trim();
    if (!texto) return msg.reply('Escreva: !enquete Pizza ou Hamburguer?');
    const m = await msg.channel.send('ENQUETE: ' + texto + '\nReaja com 1 ou 2');
    m.react('1️⃣'); m.react('2️⃣');
    return;
  }

  // SOCIAL
  if (msg.content.startsWith('!abraco')) {
    const u = msg.mentions.users.first();
    if (!u) return msg.reply('Marca alguem: !abraco @pessoa');
    return msg.reply(msg.author.username + ' abracou ' + u.username + '!');
  }
  if (msg.content.startsWith('!tapa')) {
    const u = msg.mentions.users.first();
    if (!u) return msg.reply('Marca alguem: !tapa @pessoa');
    return msg.reply(msg.author.username + ' deu um tapa em ' + u.username + '!');
  }
  if (msg.content.startsWith('!beijo')) {
    const u = msg.mentions.users.first();
    if (!u) return msg.reply('Marca alguem: !beijo @pessoa');
    return msg.reply(msg.author.username + ' beijou ' + u.username + '!');
  }
  if (msg.content.startsWith('!ship')) {
    const m = msg.mentions.users;
    if (m.size < 2) return msg.reply('Marca 2 pessoas: !ship @p1 @p2');
    const arr = [...m.values()];
    return msg.reply(arr[0].username + ' + ' + arr[1].username + ' = ' + (Math.floor(Math.random() * 101)) + '% de combinacao!');
  }
  if (msg.content.startsWith('!crush')) {
    const u = msg.mentions.users.first();
    if (!u) return msg.reply('Marca seu crush: !crush @pessoa');
    u.send(msg.author.username + ' tem um crush em voce!').catch(() => {});
    return msg.reply('Mandei na DM do seu crush!');
  }
  if (msg.content.startsWith('!casar')) {
    const u = msg.mentions.users.first();
    if (!u) return msg.reply('Marca alguem: !casar @pessoa');
    return msg.reply(msg.author.username + ' casou com ' + u.username + '! Parabens!');
  }
  if (msg.content === '!divorcio') return msg.reply('Voce se divorciou!');
  if (msg.content.startsWith('!rep')) {
    const u = msg.mentions.users.first();
    if (!u) return msg.reply('Marca alguem: !rep @pessoa');
    return msg.reply('Voce deu +1 reputacao para ' + u.username);
  }
  if (msg.content.startsWith('!afk')) {
    const motivo = msg.content.replace('!afk', '').trim() || 'Sem motivo';
    afk.set(msg.author.id, motivo);
    return msg.reply('Voce esta AFK: ' + motivo);
  }

  // ECONOMIA
  if (msg.content === '!saldo' || msg.content === '!sonhos') return msg.reply('Voce tem: ' + (sonhos.get(msg.author.id) || 0) + ' sonhos!');
  if (msg.content === '!daily') {
    const atual = (sonhos.get(msg.author.id) || 0) + 100;
    sonhos.set(msg.author.id, atual);
    return msg.reply('Voce ganhou 100 sonhos! Total: ' + atual);
  }
  if (msg.content === '!loja') return msg.reply('**LOJA:** !comprar vip - 1000 sonhos | !comprar cargo - 500 sonhos | !comprar emoji - 200 sonhos');
  if (msg.content.startsWith('!comprar')) {
    const item = msg.content.replace('!comprar', '').trim().toLowerCase();
    let preco = 0;
    if (item === 'vip') preco = 1000;
    if (item === 'cargo') preco = 500;
    if (item === 'emoji') preco = 200;
    if (!preco) return msg.reply('Item invalido! Use !loja');
    const saldo = sonhos.get(msg.author.id) || 0;
    if (saldo < preco) return msg.reply('Voce nao tem sonhos suficientes! Saldo: ' + saldo);
    sonhos.set(msg.author.id, saldo - preco);
    return msg.reply('Voce comprou ' + item + '! Restou: ' + (saldo - preco));
  }
  if (msg.content.startsWith('!apostar')) {
    const valor = parseInt(msg.content.split(' ')[1]);
    if (!valor || valor <= 0) return msg.reply('Use: !apostar 100');
    const saldo = sonhos.get(msg.author.id) || 0;
    if (saldo < valor) return msg.reply('Voce nao tem sonhos suficientes!');
    const ganhou = Math.random() > 0.5;
    if (ganhou) {
      sonhos.set(msg.author.id, saldo + valor);
      return msg.reply('Voce GANHOU ' + valor + ' sonhos!');
    } else {
      sonhos.set(msg.author.id, saldo - valor);
      return msg.reply('Voce PERDEU ' + valor + ' sonhos!');
    }
  }
  if (msg.content === '!top') {
    const lista = [...sonhos.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
    if (lista.length === 0) return msg.reply('Ninguem tem sonhos ainda! Use !daily');
    let texto = '**TOP RICOS:**\n';
    lista.forEach((item, i) => { texto += (i + 1) + ' - <@' + item[0] + '> : ' + item[1] + ' sonhos\n'; });
    return msg.reply(texto);
  }
  if (msg.content === '!perfil') return msg.reply('**PERFIL de ' + msg.author.username + '**\nSonhos: ' + (sonhos.get(msg.author.id) || 0) + '\nMensagens: ' + (rank.get(msg.author.id) || 0));
  if (msg.content === '!rank') return msg.reply('Voce mandou ' + (rank.get(msg.author.id) || 0) + ' mensagens!');
  if (msg.content === '!level') return msg.reply('Seu nivel: ' + Math.floor((rank.get(msg.author.id) || 0) / 50) + ' | XP: ' + (rank.get(msg.author.id) || 0));

  // ADM
  if (msg.content.startsWith('!limpar')) {
    if (!msg.member.permissions.has(PermissionFlagsBits.ManageMessages)) return msg.reply('Sem permissao!');
    const qtd = parseInt(msg.content.split(' ')[1]) || 5;
    msg.channel.bulkDelete(qtd + 1).catch(() => msg.reply('Nao consegui apagar!'));
    return;
  }
  if (msg.content.startsWith('!falar')) {
    const texto = msg.content.replace('!falar', '').trim();
    msg.delete().catch(() => {});
    return msg.channel.send(texto);
  }
  if (msg.content.startsWith('!anuncio')) {
    const texto = msg.content.replace('!anuncio', '').trim();
    return msg.channel.send('@everyone **ANUNCIO:** ' + texto);
  }
  if (msg.content.startsWith('!ban')) {
    if (!msg.member.permissions.has(PermissionFlagsBits.BanMembers)) return msg.reply('Sem permissao!');
    const u = msg.mentions.members.first();
    if (!u) return msg.reply('Marca alguem: !ban @pessoa');
    u.ban().catch(() => {});
    return msg.reply(u.user.username + ' foi banido!');
  }
  if (msg.content.startsWith('!kick')) {
    if (!msg.member.permissions.has(PermissionFlagsBits.KickMembers)) return msg.reply('Sem permissao!');
    const u = msg.mentions.members.first();
    if (!u) return msg.reply('Marca alguem: !kick @pessoa');
    u.kick().catch(() => {});
    return msg.reply(u.user.username + ' foi expulso!');
  }
  if (msg.content.startsWith('!mute')) {
    if (!msg.member.permissions.has(PermissionFlagsBits.ModerateMembers)) return msg.reply('Sem permissao!');
    const u = msg.mentions.members.first();
    if (!u) return msg.reply('Marca alguem: !mute @pessoa');
    u.timeout(60000).catch(() => {});
    return msg.reply(u.user.username + ' foi mutado 1 min!');
  }
  if (msg.content.startsWith('!darcargo')) {
    if (!msg.member.permissions.has(PermissionFlagsBits.ManageRoles)) return msg.reply('Sem permissao!');
    const m = msg.mentions.members.first();
    const c = msg.mentions.roles.first();
    if (!m || !c) return msg.reply('Use: !darcargo @pessoa @cargo');
    m.roles.add(c).catch(() => {});
    return msg.reply('Cargo ' + c.name + ' dado para ' + m.user.username);
  }
  if (msg.content.startsWith('!tirarcargo')) {
    if (!msg.member.permissions.has(PermissionFlagsBits.ManageRoles)) return msg.reply('Sem permissao!');
    const m = msg.mentions.members.first();
    const c = msg.mentions.roles.first();
    if (!m || !c) return msg.reply('Use: !tirarcargo @pessoa @cargo');
    m.roles.remove(c).catch(() => {});
    return msg.reply('Cargo ' + c.name + ' tirado de ' + m.user.username);
  }
  if (msg.content.startsWith('!autorole')) {
    const c = msg.mentions.roles.first();
    if (!c) return msg.reply('Marca um cargo: !autorole @cargo');
    autorole = c.id;
    return msg.reply('Autorole setado para: ' + c.name);
  }
  if (msg.content === '!ticket') {
    const canal = await msg.guild.channels.create({ name: 'ticket-' + msg.author.username, type: ChannelType.GuildText });
    canal.send('Ticket de ' + msg.author.username + ' | Use !fechar para fechar');
    return msg.reply('Ticket criado: ' + canal);
  }
  if (msg.content === '!fechar') {
    if (msg.channel.name.startsWith('ticket-')) return msg.channel.delete().catch(() => {});
    return msg.reply('Use isso dentro de um ticket!');
  }
  if (msg.content === '!welcome') return msg.reply('Bem-vindo(a) ' + msg.author.username + ' ao servidor! Digite !ajuda');
  if (msg.content.startsWith('!sugestao')) {
    const texto = msg.content.replace('!sugestao', '').trim();
    if (!texto) return msg.reply('Escreva: !sugestao minha ideia');
    return msg.reply('Sugestao enviada: ' + texto);
  }
  if (msg.content.startsWith('!report')) {
    const u = msg.mentions.users.first();
    if (!u) return msg.reply('Marca alguem: !report @pessoa motivo');
    return msg.reply('Denuncia de ' + u.username + ' enviada para os ADMs!');
  }
});

client.login(process.env.TOKEN);
