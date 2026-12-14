const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers] });

let saldos = {}; let levels = {}; let reps = {}; let afks = {}; let casados = {}; let autoroleId = null; let fila = {};
let CHAVE_PIX = '21980599808';
const piadas = ['Por que o pato caiu? Porque ele era pato...','Qual o peixe que cai do ceu? O peixe-chuva!','Por que a galinha atravessou a rua? Pra chegar do outro lado!'];
const cantadas = ['Se beleza fosse tempo, tu seria eternidade!','Tu e Wi-Fi? Porque eu to sentindo conexao!','Seu pai e padeiro? Porque tu e um sonho!'];
const memes = ['https://i.imgur.com/8Km9tLL.png','https://i.imgur.com/3Gvw5sV.jpg'];

// ===== PAINEL X1 - Apostas ART =====
const VALORES = ['100,00','50,00','20,00','10,00','5,00','3,00','2,00','1,00','0,50'];
function criarPainel(tipo, valor) {
  let is1x1 = tipo.startsWith('1x1');
  let desc = is1x1 ? 'Gelo Normal:\nNenhum jogador na fila\nGelo Infinito:\nNenhum jogador na fila' : 'Jogadores:\nNenhum jogador na fila';
  const embed = new EmbedBuilder().setTitle(tipo + ' | R$ ' + valor).setDescription(desc).setColor(0xFFCC00).setFooter({ text: 'Apostas ART' }).setTimestamp();
  let row;
  if (is1x1) {
    row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('gel_normal_' + tipo + '_' + valor).setLabel('Gelo Normal').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('gel_inf_' + tipo + '_' + valor).setLabel('Gelo Infinito').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('sair_' + tipo + '_' + valor).setLabel('Sair').setStyle(ButtonStyle.Danger)
    );
  } else {
    row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('entrar_' + tipo + '_' + valor).setLabel('Entrar').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('sair_' + tipo + '_' + valor).setLabel('Sair').setStyle(ButtonStyle.Danger)
    );
  }
  return { embeds: [embed], components: [row] };
}
async function mandarPainel(channel, tipo) { for (let v of VALORES) { await channel.send(criarPainel(tipo, v)); } }

// ===== BOTOES + TICKET + QR CODE + FECHAR =====
client.on('interactionCreate', async (i) => {
  if (i.isButton() && i.customId === 'fechar_ticket') {
    await i.reply({ content: 'Fechando ticket em 5 segundos...' });
    setTimeout(() => { i.channel.delete().catch(() => {}); }, 5000);
    return;
  }
  if (!i.isButton()) return;
  let partes = i.customId.split('_');
  let valor = partes[partes.length - 1];
  let tipoFila = i.customId.replace('gel_normal_', '').replace('gel_inf_', '').replace('entrar_', '').replace('sair_', '');
  if (!fila[tipoFila]) fila[tipoFila] = [];
  if (i.customId.startsWith('sair')) {
    fila[tipoFila] = fila[tipoFila].filter(u => u !== i.user.username);
    return i.reply({ content: i.user.username + ' saiu da fila!' });
  }
  if (!fila[tipoFila].includes(i.user.username)) fila[tipoFila].push(i.user.username);
  if (fila[tipoFila].length < 2) {
    return i.reply({ content: 'TICKET X1\nJogador: ' + i.user.username + ' entrou!\nAguardando adversario... (1/2)' });
  }
  let jogador1 = fila[tipoFila][0];
  let jogador2 = fila[tipoFila][1];
  fila[tipoFila] = [];
  let qrUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=' + encodeURIComponent(CHAVE_PIX);
  let textoTicket = 'TICKET X1 ABERTO!\n\n' + jogador1 + ' VS ' + jogador2 + '\nValor: R$ ' + valor + '\nSEM TELA! Nao vai ter com tela!\n\nPAGUEM O PIX AQUI:\nChave: ' + CHAVE_PIX + '\n\nMandem o comprovante aqui!';
  let canal = await i.guild.channels.create({ name: 'ticket-x1-' + jogador1 + '-' + jogador2, type: 0 }).catch(() => null);
  if (canal) {
    let embedQR = new EmbedBuilder().setTitle('TICKET X1 ABERTO!').setDescription(textoTicket).setImage(qrUrl).setColor(0x00FF00).setFooter({ text: 'Apostas ART' });
    let rowFechar = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('fechar_ticket').setLabel('Fechar Ticket').setStyle(ButtonStyle.Danger)
    );
    await canal.send({ embeds: [embedQR], components: [rowFechar] }).catch(() => {});
    await canal.send('QR CODE PIX: ' + qrUrl).catch(() => {});
  }
  return i.reply({ content: '2 JOGADORES! TICKET ABERTO!\n' + jogador1 + ' VS ' + jogador2 + '\nQR CODE enviado no ticket! Paguem e mandem o comprovante!' });
});

client.on('messageCreate', async (msg) => {
  if (msg.author.bot) return;
  const args = msg.content.split(' ');
  const cmd = args[0].toLowerCase();
  const texto = msg.content.slice(cmd.length).trim();
  const user = msg.mentions.users.first() || msg.author;
  const id = msg.author.id;
  if (!saldos[id]) saldos[id] = 0; if (!levels[id]) levels[id] = 0; levels[id] += 1;
  if (afks[id]) { afks[id] = null; msg.reply('Voce voltou do AFK!'); }
  if (msg.mentions.users.size > 0) { msg.mentions.users.forEach(u => { if (afks[u.id]) msg.reply(u.username + ' esta AFK: ' + afks[u.id]); }); }

  if (cmd === '!regras') return msg.channel.send('REGRAS: 1- Sem xingar 2- Sem spam 3- Sem link 4- Respeite todo mundo');
  if (cmd === '!ping') return msg.reply('Pong! ' + client.ws.ping + 'ms');
  if (cmd === '!avatar') return msg.channel.send(user.displayAvatarURL({ size: 512 }));
  if (cmd === '!userinfo') return msg.channel.send('Usuario: ' + user.username + '\nID: ' + user.id + '\nConta criada: ' + user.createdAt);
  if (cmd === '!piada') return msg.channel.send(piadas[Math.floor(Math.random() * piadas.length)]);
  if (cmd === '!dado') return msg.channel.send('Dado: ' + (Math.floor(Math.random() * 6) + 1));
  if (cmd === '!moeda') return msg.channel.send('Moeda: ' + (Math.random() > 0.5 ? 'Cara' : 'Coroa'));
  if (cmd === '!ball') return msg.channel.send('Bola 8: ' + ['Sim','Nao','Talvez','Com certeza','Nunca'][Math.floor(Math.random() * 5)]);
  if (cmd === '!meme') return msg.channel.send(memes[Math.floor(Math.random() * memes.length)]);
  if (cmd === '!cantada') return msg.channel.send(cantadas[Math.floor(Math.random() * cantadas.length)]);
  if (cmd === '!sorte') return msg.channel.send('Sua sorte hoje: ' + (Math.floor(Math.random() * 100)) + '%');
  if (cmd === '!roleta') { let n = Math.floor(Math.random() * 6) + 1; return msg.channel.send(n === 1 ? 'BANG! Voce perdeu!' : 'Click... voce sobreviveu!'); }
  if (cmd === '!duelo') { let u = msg.mentions.users.first(); if (!u) return msg.reply('Marca alguem! !duelo @pessoa'); return msg.channel.send(msg.author.username + ' desafiou ' + u.username + ' e ' + (Math.random() > 0.5 ? msg.author.username : u.username) + ' venceu!'); }
  if (cmd === '!sorteio') return msg.channel.send('Sorteio: ' + (texto || 'Premio') + ' - Reaja para participar!');
  if (cmd === '!enquete') return msg.channel.send('ENQUETE: ' + texto + '\nReaja com 1 ou 2!');
  if (cmd === '!abraco') { let u = msg.mentions.users.first(); return msg.channel.send(msg.author.username + ' abracou ' + (u ? u.username : 'todo mundo')); }
  if (cmd === '!tapa') { let u = msg.mentions.users.first(); return msg.channel.send(msg.author.username + ' deu um tapa em ' + (u ? u.username : 'todo mundo')); }
  if (cmd === '!beijo') { let u = msg.mentions.users.first(); return msg.channel.send(msg.author.username + ' beijou ' + (u ? u.username : 'todo mundo')); }
  if (cmd === '!ship') { let u = msg.mentions.users.first(); if (!u) return msg.reply('Marca alguem!'); return msg.channel.send(msg.author.username + ' + ' + u.username + ' = ' + Math.floor(Math.random() * 101) + '% de amor!'); }
  if (cmd === '!crush') { let u = msg.mentions.users.first(); return msg.channel.send(msg.author.username + ' tem um crush em ' + (u ? u.username : 'alguem misterioso...')); }
  if (cmd === '!casar') { let u = msg.mentions.users.first(); if (!u) return msg.reply('Marca alguem!'); casados[id] = u.id; casados[u.id] = id; return msg.channel.send(msg.author.username + ' casou com ' + u.username + '! Felicidades!'); }
  if (cmd === '!divorcio') { casados[id] = null; return msg.channel.send(msg.author.username + ' se divorciou!'); }
  if (cmd === '!rep') { let u = msg.mentions.users.first(); if (!u) return msg.reply('Marca alguem!'); if (!reps[u.id]) reps[u.id] = 0; reps[u.id]++; return msg.channel.send(u.username + ' ganhou +1 rep! Total: ' + reps[u.id]); }
  if (cmd === '!afk') { afks[id] = texto || 'AFK'; return msg.reply('Voce esta AFK: ' + afks[id]); }

  if (cmd === '!saldo') return msg.reply('Seu saldo: ' + saldos[id] + ' moedas');
  if (cmd === '!daily') { saldos[id] += 100; return msg.reply('Daily! Voce ganhou 100 moedas! Saldo: ' + saldos[id]); }
  if (cmd === '!loja') return msg.channel.send('LOJA:\n1- VIP - 1000 moedas\n2- Cargo Colorido - 500 moedas\nUse !comprar <item>');
  if (cmd === '!comprar') return msg.channel.send('Voce comprou: ' + texto);
  if (cmd === '!apostar') { let v = parseInt(args[1]) || 0; if (v > saldos[id]) return msg.reply('Voce nao tem moedas!'); if (Math.random() > 0.5) { saldos[id] += v; return msg.reply('Voce ganhou ' + v + '! Saldo: ' + saldos[id]); } else { saldos[id] -= v; return msg.reply('Voce perdeu ' + v + '! Saldo: ' + saldos[id]); } }
  if (cmd === '!top') { let top = Object.entries(saldos).sort((a, b) => b[1] - a[1]).slice(0, 5).map((e, i) => (i + 1) + ' - <@' + e[0] + '> : ' + e[1]).join('\n'); return msg.channel.send('TOP:\n' + (top || 'Ninguem ainda')); }
  if (cmd === '!perfil') return msg.channel.send('Perfil de ' + user.username + '\nSaldo: ' + (saldos[user.id] || 0) + '\nLevel: ' + (levels[user.id] || 0) + '\nRep: ' + (reps[user.id] || 0));
  if (cmd === '!rank') return msg.channel.send('Rank de ' + msg.author.username + ' - Level: ' + levels[id]);
  if (cmd === '!level') return msg.channel.send(msg.author.username + ' esta no level ' + levels[id]);

  if (cmd === '!limpar') { let q = parseInt(args[1]) || 10; msg.channel.bulkDelete(q).catch(() => msg.reply('Nao consegui limpar!')); return; }
  if (cmd === '!fala') return msg.channel.send(texto);
  if (cmd === '!anuncio') return msg.channel.send('@everyone ANUNCIO: ' + texto);
  if (cmd === '!ban') { let u = msg.mentions.members.first(); if (!u) return msg.reply('Marca alguem!'); u.ban().catch(() => {}); return msg.channel.send(u.user.username + ' foi banido!'); }
  if (cmd === '!kick') { let u = msg.mentions.members.first(); if (!u) return msg.reply('Marca alguem!'); u.kick().catch(() => {}); return msg.channel.send(u.user.username + ' foi expulso!'); }
  if (cmd === '!mute') { let u = msg.mentions.members.first(); if (!u) return msg.reply('Marca alguem!'); u.timeout(60000).catch(() => {}); return msg.channel.send(u.user.username + ' foi mutado por 1 min!'); }
  if (cmd === '!darcargo') { let u = msg.mentions.members.first(); let cargo = msg.mentions.roles.first(); if (!u || !cargo) return msg.reply('Use: !darcargo @pessoa @cargo'); u.roles.add(cargo).catch(() => {}); return msg.channel.send('Cargo ' + cargo.name + ' dado para ' + u.user.username); }
  if (cmd === '!tirarcargo') { let u = msg.mentions.members.first(); let cargo = msg.mentions.roles.first(); if (!u || !cargo) return msg.reply('Use: !tirarcargo @pessoa @cargo'); u.roles.remove(cargo).catch(() => {}); return msg.channel.send('Cargo removido de ' + u.user.username); }
  if (cmd === '!autorole') { let cargo = msg.mentions.roles.first(); if (!cargo) return msg.reply('Marca um cargo!'); autoroleId = cargo.id; return msg.channel.send('Autorole setado para ' + cargo.name); }
  if (cmd === '!ticket') return msg.channel.send('Ticket de ' + msg.author.username + ' criado! Um ADM vai te atender!');
  if (cmd === '!fechar') return msg.channel.send('Ticket fechado por ' + msg.author.username);
  if (cmd === '!welcome') return msg.channel.send('Bem-vindo ' + msg.author.username + ' ao servidor!');
  if (cmd === '!sugestao') return msg.channel.send('Sugestao de ' + msg.author.username + ': ' + texto);
  if (cmd === '!report') { let u = msg.mentions.users.first(); if (!u) return msg.reply('Marca alguem! !report @pessoa motivo'); return msg.reply('Denuncia de ' + u.username + ' enviada para os ADMs!'); }

  if (cmd === '!x1') return msg.channel.send(criarPainel('1x1 Emulador', '5,00'));
  if (cmd === '!x1mobile') return msg.channel.send(criarPainel('1x1 Mobile', '5,00'));
  if (cmd === '!x1mobilador') return msg.channel.send(criarPainel('1x1 Mobilador', '5,00'));
  if (cmd === '!painel') { let tipo = texto || '1x1 Emulador'; await mandarPainel(msg.channel, tipo); return msg.reply('Painel ' + tipo + ' criado! 9 valores!'); }
  if (cmd === '!painelemulador') { await mandarPainel(msg.channel, '1x1 Emulador'); await mandarPainel(msg.channel, '2x2 Emulador'); await mandarPainel(msg.channel, '3x3 Emulador'); await mandarPainel(msg.channel, '4x4 Emulador'); return msg.channel.send('PRONTO! Paineis Emulador criados - Apostas ART!'); }
  if (cmd === '!painelmobile') { await mandarPainel(msg.channel, '1x1 Mobile'); await mandarPainel(msg.channel, '2x2 Mobile'); await mandarPainel(msg.channel, '3x3 Mobile'); await mandarPainel(msg.channel, '4x4 Mobile'); return msg.channel.send('PRONTO! Paineis Mobile criados - Apostas ART!'); }
  if (cmd === '!painelmobilador') { await mandarPainel(msg.channel, '1x1 Mobilador'); await mandarPainel(msg.channel, '2x2 Mobilador'); await mandarPainel(msg.channel, '3x3 Mobilador'); await mandarPainel(msg.channel, '4x4 Mobilador'); return msg.channel.send('PRONTO! Paineis Mobilador criados - Apostas ART!'); }
  if (cmd === '!painelmisto') { await mandarPainel(msg.channel, '2x2 Misto'); await mandarPainel(msg.channel, '3x3 Misto'); await mandarPainel(msg.channel, '4x4 Misto'); return msg.channel.send('PRONTO! Paineis Misto criados - Apostas ART!'); }
  if (cmd === '!setupall') {
    await msg.channel.send('Criando todos os paineis... vai demorar um pouco!');
    await mandarPainel(msg.channel, '1x1 Emulador'); await mandarPainel(msg.channel, '2x2 Emulador'); await mandarPainel(msg.channel, '3x3 Emulador'); await mandarPainel(msg.channel, '4x4 Emulador');
    await mandarPainel(msg.channel, '1x1 Mobile'); await mandarPainel(msg.channel, '2x2 Mobile'); await mandarPainel(msg.channel, '3x3 Mobile'); await mandarPainel(msg.channel, '4x4 Mobile');
    await mandarPainel(msg.channel, '1x1 Mobilador'); await mandarPainel(msg.channel, '2x2 Mobilador'); await mandarPainel(msg.channel, '3x3 Mobilador'); await mandarPainel(msg.channel, '4x4 Mobilador');
    await mandarPainel(msg.channel, '2x2 Misto'); await mandarPainel(msg.channel, '3x3 Misto'); await mandarPainel(msg.channel, '4x4 Misto');
    return msg.channel.send('PRONTO! Todos os paineis criados - Apostas ART!');
  }
  if (cmd === '!ajuda') return msg.channel.send('Comandos: !regras !ping !avatar !userinfo !piada !dado !moeda !ball !meme !cantada !sorte !roleta !duelo !sorteio !enquete !abraco !tapa !beijo !ship !crush !casar !divorcio !rep !afk !saldo !daily !loja !comprar !apostar !top !perfil !rank !level !limpar !fala !anuncio !ban !kick !mute !darcargo !tirarcargo !autorole !ticket !fechar !welcome !sugestao !report !x1 !x1mobile !x1mobilador !painel !painelemulador !painelmobile !painelmobilador !painelmisto !setupall');
});

client.on('guildMemberAdd', (m) => { if (autoroleId) m.roles.add(autoroleId).catch(() => {}); });
client.login(process.env.TOKEN);
