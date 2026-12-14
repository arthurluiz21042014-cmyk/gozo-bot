const { Client, GatewayIntentBits } = require('discord.js');
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent] });

const rank = new Map();
const sonhos = new Map();
const reps = new Map();
const casados = new Map();

function getSonhos(id) { return sonhos.get(id) || 100; }

client.once('ready', () => {
  console.log(`Bot online como ${client.user.tag}`);
});

client.on('guildMemberAdd', member => {
  const canal = member.guild.channels.cache.find(c => c.name === 'geral' || c.name === 'boas-vindas' || c.name === 'chat-geral');
  if (canal) canal.send(`👋 Bem-vindo(a) ${member}! Leia as regras com !regras e divirta-se! 🔥`);
});

client.on('messageCreate', async msg => {
  if (msg.author.bot) return;
    // 5 - ANTI-LINK
  if ((msg.content.includes('http://') || msg.content.includes('https://') || msg.content.includes('discord.gg/')) && !msg.member.permissions.has('ManageMessages')) {
    await msg.delete().catch(() => {});
    return msg.channel.send(`🚫 ${msg.author}, link não permitido aqui!`).then(m => setTimeout(() => m.delete().catch(() => {}), 5000));
  }

  // 4 - AFK
  if (msg.mentions.users.size > 0) {
    msg.mentions.users.forEach(u => {
      if (afks.has(u.id) && u.id !== msg.author.id) {
        msg.reply(`😴 ${u.username} tá AFK: **${afks.get(u.id)}**`);
      }
    });
  }
  if (afks.has(msg.author.id) && !msg.content.startsWith('!afk')) {
    afks.delete(msg.author.id);
    msg.reply('👋 Voltou! Tirei teu AFK!');
  }
  const pontos = (rank.get(msg.author.id) || 0) + 1;
  const pontos = (rank.get(msg.author.id) || 0) + 1;
  rank.set(msg.author.id, pontos);


  if (msg.content === 'oi') msg.reply('Opa, to online!');
  if (msg.content === '!regras') msg.reply('1- Respeita todo mundo\n2- Sem spam\n3- Sem xingar');
  if (msg.content === '!ajuda') msg.reply('Comandos: !regras !ajuda !piada !ping !loja !avatar !server !saldo !daily !dado !moeda !8ball !abraço !tapa !beijo !ship !limpar !falar !anuncio !ticket !fechar !roleta !duelo !perfil !meme !cantada !sorte !ban !kick !mute !rank !comprar !welcome !sonhos !rep !top !casar !divorcio !apostar');
  if (msg.content === '!piada') msg.reply('Por que o esqueleto nao brigou? Porque ele nao tinha coragem!');
  if (msg.content === '!ping') msg.reply('To online e rapido! Pong!');
  if (msg.content === '!loja') msg.reply('LOJA:\n1- VIP - 1000 sonhos\n2- Cargo Colorido - 500 sonhos\n3- Emoji Exclusivo - 200 sonhos\n\nUse: !comprar vip');
  if (msg.content === '!avatar') {
    const user = msg.mentions.users.first() || msg.author;
    msg.reply(user.displayAvatarURL({ size: 512 }));
  }
  if (msg.content === '!server') msg.reply(`Servidor: ${msg.guild.name} - Membros: ${msg.guild.memberCount}`);
  if (msg.content === '!saldo') msg.reply(`${msg.author.username}, voce tem ${getSonhos(msg.author.id)} sonhos!`);
  if (msg.content === '!daily') {
    sonhos.set(msg.author.id, getSonhos(msg.author.id) + 100);
    msg.reply(`${msg.author.username}, voce resgatou seu daily! +100 sonhos! Agora voce tem ${getSonhos(msg.author.id)} sonhos!`);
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
    if (ganhou) { sonhos.set(msg.author.id, getSonhos(msg.author.id) + 500); msg.reply('🎰 JACKPOT! Voce ganhou 500 sonhos!'); }
    else msg.reply('🎰 Perdeu tudo! Tenta de novo!');
  }
  if (msg.content.startsWith('!duelo')) {
    const user = msg.mentions.users.first();
    if (!user) return msg.reply('Marca alguem pra duelar! Ex: !duelo @amigo');
    const ganhou = Math.random() < 0.5;
    msg.reply(ganhou ? `⚔️ ${msg.author} VENCEU o duelo contra ${user}!` : `⚔️ ${user} VENCEU o duelo contra ${msg.author}!`);
  }
  if (msg.content === '!perfil') {
    const conjuge = casados.get(msg.author.id);
    msg.reply(`👤 **Perfil de ${msg.author.username}**\n💰 Sonhos: ${getSonhos(msg.author.id)}\n⭐ Reps: ${reps.get(msg.author.id) || 0}\n💬 Mensagens: ${pontos}\n💍 Casado com: ${conjuge ? `<@${conjuge}>` : 'Solteiro(a)'}`);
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
  if (msg.content === '!rank') {
    msg.reply(`🏆 **SEU RANK**\n${msg.author.username}, voce ja mandou **${pontos}** mensagens!`);
  }
  if (msg.content === '!welcome') {
    msg.reply(`👋 Bem-vindo(a) ${msg.author}! Leia as regras com !regras e divirta-se! 🔥`);
  }
  if (msg.content.startsWith('!comprar')) {
    const item = msg.content.replace('!comprar', '').trim().toLowerCase();
    if (item === 'vip') {
      if (getSonhos(msg.author.id) < 1000) return msg.reply('Tu nao tem sonhos suficientes! Precisa de 1000!');
      sonhos.set(msg.author.id, getSonhos(msg.author.id) - 1000);
      msg.reply(`✅ ${msg.author} comprou **VIP**! 👑 Agora tu tem ${getSonhos(msg.author.id)} sonhos!`);
    } else if (item === 'cargo') msg.reply(`✅ ${msg.author} comprou **Cargo Colorido**! 🎨`);
    else if (item === 'emoji') msg.reply(`✅ ${msg.author} comprou **Emoji Exclusivo**! 😎`);
    else msg.reply('O que tu quer comprar? Ex: !comprar vip / !comprar cargo / !comprar emoji');
  }

  // PACOTE LORITTA
  if (msg.content === '!sonhos') {
    msg.reply(`💰 ${msg.author.username}, voce tem **${getSonhos(msg.author.id)} sonhos**! Use !daily pra ganhar mais!`);
  }
  if (msg.content.startsWith('!rep')) {
    const user = msg.mentions.users.first();
    if (!user) return msg.reply('Marca quem dar rep! Ex: !rep @amigo');
    if (user.id === msg.author.id) return msg.reply('Tu nao pode dar rep pra tu mesmo! 😅');
    reps.set(user.id, (reps.get(user.id) || 0) + 1);
    msg.reply(`⭐ ${msg.author} deu +1 rep pra ${user}! Agora ${user.username} tem **${reps.get(user.id)}** reps!`);
  }
  if (msg.content === '!top') {
    const topSonhos = [...sonhos.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
    if (topSonhos.length === 0) return msg.reply('Ninguem tem sonhos ainda! Use !daily!');
    let texto = '🏆 **TOP MAIS RICOS**\n';
    topSonhos.forEach(([id, valor], i) => { texto += `${i + 1}º - <@${id}>: ${valor} sonhos\n`; });
    msg.reply(texto);
  }
  if (msg.content.startsWith('!casar')) {
    const user = msg.mentions.users.first();
    if (!user) return msg.reply('Marca quem tu quer casar! Ex: !casar @pessoa');
    if (casados.get(msg.author.id)) return msg.reply('Tu ja ta casado(a)! Da !divorcio primeiro!');
    if (casados.get(user.id)) return msg.reply('Essa pessoa ja ta casada! 😅');
    casados.set(msg.author.id, user.id);
    casados.set(user.id, msg.author.id);
    msg.reply(`💍 ${msg.author} e ${user} SE CASARAM! Felicidades ao casal! 🎉`);
  }
  if (msg.content === '!divorcio') {
    const conjuge = casados.get(msg.author.id);
    if (!conjuge) return msg.reply('Tu nem ta casado(a)! 😅');
    casados.delete(msg.author.id);
    casados.delete(conjuge);
    msg.reply(`💔 ${msg.author} se divorciou! Fim do casamento...`);
  }
  if (msg.content.startsWith('!apostar')) {
    const valor = parseInt(msg.content.split(' ')[1]);
    if (!valor || valor <= 0) return msg.reply('Quanto tu quer apostar? Ex: !apostar 100');
    if (valor > getSonhos(msg.author.id)) return msg.reply(`Tu nao tem tudo isso! Tu tem ${getSonhos(msg.author.id)} sonhos!`);
    const ganhou = Math.random() < 0.5;
    if (ganhou) {
      sonhos.set(msg.author.id, getSonhos(msg.author.id) + valor);
      msg.reply(`🎉 GANHOU! +${valor} sonhos! Agora tu tem ${getSonhos(msg.author.id)} sonhos!`);
    } else {
      sonhos.set(msg.author.id, getSonhos(msg.author.id) - valor);
      msg.reply(`😭 PERDEU! -${valor} sonhos! Agora tu tem ${getSonhos(msg.author.id)} sonhos!`);  // 2 - SORTEIO
  if (msg.content === '!sorteio') {
    const membros = [...msg.guild.members.cache.values()].filter(m => !m.user.bot);
    const ganhador = membros[Math.floor(Math.random() * membros.length)];
    msg.reply(`🎉 **SORTEIO!** O ganhador e: ${ganhador}! Parabens! 🥳`);
  }

  // 3 - ENQUETE
  if (msg.content.startsWith('!enquete')) {
    const pergunta = msg.content.replace('!enquete', '').trim();
    if (!pergunta) return msg.reply('Escreve a pergunta! Ex: !enquete Pizza ou Hamburguer?');
    const m = await msg.channel.send(`📊 **ENQUETE**\n\n${pergunta}\n\n✅ = Sim / ❌ = Nao`);
    await m.react('✅');
    await m.react('❌');
  }

  // 4 - COMANDO AFK
  if (msg.content.startsWith('!afk')) {
    const motivo = msg.content.replace('!afk', '').trim() || 'Sem motivo';
    afks.set(msg.author.id, motivo);
    msg.reply(`😴 ${msg.author.username} ficou AFK: **${motivo}**`);
  }
    
  
});

client.login(process.env.TOKEN);
