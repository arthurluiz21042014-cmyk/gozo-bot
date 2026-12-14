const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits } = require('discord.js');
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers] });

let saldos = {}; let levels = {}; let reps = {}; let afks = {}; let casados = {}; let autoroleId = null;
const piadas = ['Por que o pato caiu? Porque ele era pato...','Qual o peixe que cai do céu? O peixe-chuva!','Por que a galinha atravessou a rua? Pra chegar do outro lado!'];
const cantadas = ['Se beleza fosse tempo, tu seria eternidade!','Tu é Wi-Fi? Porque eu tô sentindo conexão!','Seu pai é padeiro? Porque tu é um sonho!'];
const memes = ['https://i.imgur.com/8Km9tLL.png','https://i.imgur.com/3Gvw5sV.jpg'];

// ===== X1 =====
function criarX1(tipo, valor, autor) {
  const embed = new EmbedBuilder().setTitle(tipo + ' - 1x1 - R$ ' + valor).setDescription('**Jogador:** ' + autor + '\n**Valor:** R$ ' + valor + '\n**Modo:** ' + tipo + '\n\nEscolha o tipo de Gelo abaixo!').setColor(0xFF0000).setFooter({ text: 'Colombia APP - X1' }).setTimestamp();
  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('gel_normal_' + tipo).setLabel('Gelo Normal').setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId('gel_inf_' + tipo).setLabel('Gelo Infinito').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId('sair_' + tipo).setLabel('Sair').setStyle(ButtonStyle.Danger)
  );
  return { embeds: [embed], components: [row] };
}
client.on('interactionCreate', async (i) => {
  if (!i.isButton()) return;
  if (i.customId.startsWith('gel_normal')) return i.reply({ content: 'Você entrou na fila Gelo Normal!', ephemeral: true });
  if (i.customId.startsWith('gel_inf')) return i.reply({ content: 'Você entrou na fila Gelo Infinito!', ephemeral: true });
  if (i.customId.startsWith('sair')) return i.reply({ content: 'Você saiu da fila!', ephemeral: true });
});

client.on('messageCreate', async (msg) => {
  if (msg.author.bot) return;
  const args = msg.content.split(' ');
  const cmd = args[0].toLowerCase();
  const texto = msg.content.slice(cmd.length).trim();
  const user = msg.mentions.users.first() || msg.author;
  const id = msg.author.id;
  if (!saldos[id]) saldos[id] = 0; if (!levels[id]) levels[id] = 0; levels[id] += 1;

  if (afks[id]) { afks[id] = null; msg.reply('Você voltou do AFK!'); }
  if (msg.mentions.users.size > 0) { msg.mentions.users.forEach(u => { if (afks[u.id]) msg.reply(u.username + ' está AFK: ' + afks[u.id]); }); }

  // BASICOS
  if (cmd === '!regras') return msg.channel.send('REGRAS: 1- Sem xingar 2- Sem spam 3- Sem link 4- Respeite todo mundo');
  if (cmd === '!ping') return msg.reply('Pong! ' + client.ws.ping + 'ms');
  if (cmd === '!avatar') return msg.channel.send(user.displayAvatarURL({ size: 512 }));
  if (cmd === '!userinfo') return msg.channel.send('Usuário: ' + user.username + '\nID: ' + user.id + '\nConta criada: ' + user.createdAt);
  if (cmd === '!piada') return msg.channel.send(piadas[Math.floor(Math.random() * piadas.length)]);
  if (cmd === '!dado') return msg.channel.send('🎲 Caiu: ' + (Math.floor(Math.random() * 6) + 1));
  if (cmd === '!moeda') return msg.channel.send('🪙 Caiu: ' + (Math.random() > 0.5 ? 'Cara' : 'Coroa'));
  if (cmd === '!ball') return msg.channel.send('🎱 ' + ['Sim','Não','Talvez','Com certeza','Nunca'][Math.floor(Math.random() * 5)]);
  if (cmd === '!meme') return msg.channel.send(memes[Math.floor(Math.random() * memes.length)]);
  if (cmd === '!cantada') return msg.channel.send(cantadas[Math.floor(Math.random() * cantadas.length)]);
  if (cmd === '!sorte') return msg.channel.send('🍀 Sua sorte hoje: ' + (Math.floor(Math.random() * 100)) + '%');
  if (cmd === '!roleta') { let n = Math.floor(Math.random() * 6) + 1; return msg.channel.send(n === 1 ? '💥 BANG! Você perdeu!' : '😅 Click... você sobreviveu!'); }
  if (cmd === '!duelo') { let u = msg.mentions.users.first(); if (!u) return msg.reply('Marca alguém! !duelo @pessoa'); return msg.channel.send('⚔️ ' + msg.author.username + ' desafiou ' + u.username + ' e ' + (Math.random() > 0.5 ? msg.author.username : u.username) + ' venceu!'); }
  if (cmd === '!sorteio') return msg.channel.send('🎉 Sorteio: ' + (texto || 'Prêmio') + ' - Reaja para participar!');
  if (cmd === '!enquete') return msg.channel.send('📊 ENQUETE: ' + texto + '\nReaja com 1 ou 2!');
  if (cmd === '!abraco') { let u = msg.mentions.users.first(); return msg.channel.send('🤗 ' + msg.author.username + ' abraçou ' + (u ? u.username : 'todo mundo')); }
  if (cmd === '!tapa') { let u = msg.mentions.users.first(); return msg.channel.send('👋 ' + msg.author.username + ' deu um tapa em ' + (u ? u.username : 'todo mundo')); }
  if (cmd === '!beijo') { let u = msg.mentions.users.first(); return msg.channel.send('😘 ' + msg.author.username + ' beijou ' + (u ? u.username : 'todo mundo')); }
  if (cmd === '!ship') { let u = msg.mentions.users.first(); if (!u) return msg.reply('Marca alguém!'); return msg.channel.send('💖 ' + msg.author.username + ' ❤️ ' + u.username + ' = ' + Math.floor(Math.random() * 101) + '% de amor!'); }
  if (cmd === '!crush') { let u = msg.mentions.users.first(); return msg.channel.send('😍 ' + msg.author.username + ' tem um crush em ' + (u ? u.username : 'alguém misterioso...')); }
  if (cmd === '!casar') { let u = msg.mentions.users.first(); if (!u) return msg.reply('Marca alguém!'); casados[id] = u.id; casados[u.id] = id; return msg.channel.send('💍 ' + msg.author.username + ' casou com ' + u.username + '! Felicidades!'); }
  if (cmd === '!divorcio') { casados[id] = null; return msg.channel.send('💔 ' + msg.author.username + ' se divorciou!'); }
  if (cmd === '!rep') { let u = msg.mentions.users.first(); if (!u) return msg.reply('Marca alguém!'); if (!reps[u.id]) reps[u.id] = 0; reps[u.id]++; return msg.channel.send('⭐ ' + u.username + ' ganhou +1 rep! Total: ' + reps[u.id]); }
  if (cmd === '!afk') { afks[id] = texto || 'AFK'; return msg.reply('Você está AFK: ' + afks[id]); }

  // ECONOMIA
  if (cmd === '!saldo') return msg.reply('💰 Seu saldo: ' + saldos[id] + ' moedas');
  if (cmd === '!daily') { saldos[id] += 100; return msg.reply('🎁 Daily! Você ganhou 100 moedas! Saldo: ' + saldos[id]); }
  if (cmd === '!loja') return msg.channel.send('🛒 LOJA:\n1- VIP - 1000 moedas\n2- Cargo Colorido - 500 moedas\nUse !comprar <item>');
  if (cmd === '!comprar') return msg.channel.send('✅ Você comprou: ' + texto);
  if (cmd === '!apostar') { let v = parseInt(args[1]) || 0; if (v > saldos[id]) return msg.reply('Você não tem moedas!'); if (Math.random() > 0.5) { saldos[id] += v; return msg.reply('🎉 Você ganhou ' + v + '! Saldo: ' + saldos[id]); } else { saldos[id] -= v; return msg.reply('😭 Você perdeu ' + v + '! Saldo: ' + saldos[id]); } }
  if (cmd === '!top') { let top = Object.entries(saldos).sort((a, b) => b[1] - a[1]).slice(0, 5).map((e, i) => (i + 1) + ' - <@' + e[0] + '> : ' + e[1]).join('\n'); return msg.channel.send('🏆 TOP:\n' + (top || 'Ninguém ainda')); }
  if (cmd === '!perfil') return msg.channel.send('👤 Perfil de ' + user.username + '\nSaldo: ' + (saldos[user.id] || 0) + '\nLevel: ' + (levels[user.id] || 0) + '\nRep: ' + (reps[user.id] || 0));
  if (cmd === '!rank') return msg.channel.send('📊 Rank de ' + msg.author.username + ' - Level: ' + levels[id]);
  if (cmd === '!level') return msg.channel.send('⭐ ' + msg.author.username + ' está no level ' + levels[id]);

  // ADM
  if (cmd === '!limpar') { let q = parseInt(args[1]) || 10; msg.channel.bulkDelete(q).catch(() => msg.reply('Não consegui limpar!')); return; }
  if (cmd === '!fala') return msg.channel.send(texto);
  if (cmd === '!anuncio') return msg.channel.send('@everyone ANUNCIO: ' + texto);
  if (cmd === '!ban') { let u = msg.mentions.members.first(); if (!u) return msg.reply('Marca alguém!'); u.ban().catch(() => {}); return msg.channel.send('🔨 ' + u.user.username + ' foi banido!'); }
  if (cmd === '!kick') { let u = msg.mentions.members.first(); if (!u) return msg.reply('Marca alguém!'); u.kick().catch(() => {}); return msg.channel.send('👢 ' + u.user.username + ' foi expulso!'); }
  if (cmd === '!mute') { let u = msg.mentions.members.first(); if (!u) return msg.reply('Marca alguém!'); u.timeout(60000).catch(() => {}); return msg.channel.send('🔇 ' + u.user.username + ' foi mutado por 1 min!'); }
  if (cmd === '!darcargo') { let u = msg.mentions.members.first(); let cargo = msg.mentions.roles.first(); if (!u || !cargo) return msg.reply('Use: !darcargo @pessoa @cargo'); u.roles.add(cargo).catch(() => {}); return msg.channel.send('✅ Cargo ' + cargo.name + ' dado para ' + u.user.username); }
  if (cmd === '!tirarcargo') { let u = msg.mentions.members.first(); let cargo = msg.mentions.roles.first(); if (!u || !cargo) return msg.reply('Use: !tirarcargo @pessoa @cargo'); u.roles.remove(cargo).catch(() => {}); return msg.channel.send('❌ Cargo removido de ' + u.user.username); }
  if (cmd === '!autorole') { let cargo = msg.mentions.roles.first(); if (!cargo) return msg.reply('Marca um cargo!'); autoroleId = cargo.id; return msg.channel.send('✅ Autorole setado para ' + cargo.name); }
  if (cmd === '!ticket') return msg.channel.send('🎫 Ticket de ' + msg.author.username + ' criado! Um ADM vai te atender!');
  if (cmd === '!fechar') return msg.channel.send('🔒 Ticket fechado por ' + msg.author.username);
  if (cmd === '!welcome') return msg.channel.send('👋 Bem-vindo ' + msg.author.username + ' ao servidor!');
  if (cmd === '!sugestao') return msg.channel.send('💡 Sugestão de ' + msg.author.username + ': ' + texto);
  if (cmd === '!report') { let u = msg.mentions.users.first(); if (!u) return msg.reply('Marca alguém! !report @pessoa motivo'); return msg.reply('Denúncia de ' + u.username + ' enviada para os ADMs!'); }

  // X1
  if (cmd === '!x1') return msg.channel.send(criarX1('1x1 EMULADOR', '5,00', msg.author.username));
  if (cmd === '!x1mobile') return msg.channel.send(criarX1('1x1 MOBILE', '5,00', msg.author.username));
  if (cmd === '!x1mobilador') return msg.channel.send(criarX1('1x1 MOBILADOR', '5,00', msg.author.username));
  if (cmd === '!ajuda') return msg.channel.send('Comandos: !regras !ping !avatar !userinfo !piada !dado !moeda !ball !meme !cantada !sorte !roleta !duelo !sorteio !enquete !abraco !tapa !beijo !ship !crush !casar !divorcio !rep !afk !saldo !daily !loja !comprar !apostar !top !perfil !rank !level !limpar !fala !anuncio !ban !kick !mute !darcargo !tirarcargo !autorole !ticket !fechar !welcome !sugestao !report !x1 !x1mobile !x1mobilador');
});

client.on('guildMemberAdd', (m) => { if (autoroleId) m.roles.add(autoroleId).catch(() => {}); });

client.login(process.env.TOKEN);
