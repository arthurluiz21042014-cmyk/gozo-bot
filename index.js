const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildPresences] });

let saldos = {}; let levels = {}; let reps = {}; let afks = {}; let casados = {}; let autoroleId = null; let fila = {}; let idsFF = {}; let comprovantes = {}; let ultimoTeste = {};
let CHAVE_PIX = '+5521980599808';
let NOME_PIX = 'Arthur Luiz dos Anjos';
let CIDADE_PIX = 'RIO DE JANEIRO';

function crc16(str) {
  let crc = 0xFFFF;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) crc = (crc << 1) ^ 0x1021;
      else crc <<= 1;
      crc &= 0xFFFF;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}
function gerarPix(chave, nome, cidade, valor, txid) {
  nome = nome.slice(0, 25);
  cidade = cidade.slice(0, 15);
  let gui = '0014BR.GOV.BCB.PIX' + '01' + String(chave.length).padStart(2, '0') + chave;
  let campo26 = '26' + String(gui.length).padStart(2, '0') + gui;
  let valorStr = valor.replace(',', '.');
  if (!valorStr.includes('.')) valorStr = valorStr + '.00';
  if (valorStr.split('.')[1].length === 1) valorStr = valorStr + '0';
  let campo54 = '54' + String(valorStr.length).padStart(2, '0') + valorStr;
  let campo59 = '59' + String(nome.length).padStart(2, '0') + nome;
  let campo60 = '60' + String(cidade.length).padStart(2, '0') + cidade;
  let semCrc = '00' + '02' + '01' + campo26 + '52040000' + '5303986' + campo54 + '5802BR' + campo59 + campo60 + '6304';
  return semCrc + crc16(semCrc);
}

const piadas = ['Por que o pato caiu? Porque ele era pato...','Qual o peixe que cai do ceu? O peixe-chuva!','Por que a galinha atravessou a rua? Pra chegar do outro lado!'];
const cantadas = ['Se beleza fosse tempo, tu seria eternidade!','Tu e Wi-Fi? Porque eu to sentindo conexao!','Seu pai e padeiro? Porque tu e um sonho!'];
const memes = ['https://i.imgur.com/8Km9tLL.png','https://i.imgur.com/3Gvw5sV.jpg'];

// ===== PAINEL X1 - Apostas ART - SEPARADO =====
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

// ===== BOTOES + TICKET + QR CODE PIX DE VERDADE + FECHAR + COMPROVANTE + DONO ON + MARCA DONO =====
client.on('interactionCreate', async (i) => {
  if (i.isButton() && i.customId === 'fechar_ticket') {
    await i.reply({ content: 'Fechando ticket em 5 segundos...' });
    setTimeout(() => { i.channel.delete().catch(() => {}); }, 5000);
    return;
  }
  if (i.isButton() && i.customId === 'mandei_comprovante') {
    let canalId = i.channel.id;
    let donoId = i.guild.ownerId;
    if (!comprovantes[canalId]) comprovantes[canalId] = [];
    if (comprovantes[canalId].includes(i.user.username)) return i.reply({ content: 'Voce ja confirmou seu comprovante! Aguardando o outro jogador...', ephemeral: true });
    comprovantes[canalId].push(i.user.username);
    if (comprovantes[canalId].length < 2) {
      await i.reply({ content: '✅ ' + i.user.username + ' mandou o comprovante! (1/2)\nManda o print do comprovante aqui no chat e aguarda o outro jogador!' });
      await i.channel.send('<@' + donoId + '> 👀 ' + i.user.username + ' PAGOU! Olha o comprovante dele! (1/2)');
      return;
    }
    delete comprovantes[canalId];
    await i.reply({ content: '✅✅ OS 2 MANDARAM O COMPROVANTE!\n\nPODEM COMEÇAR O X1!\nMandem o ID do Free Fire com !id SEU-ID\nBoa sorte! 🔥' });
    await i.channel.send('<@' + donoId + '> 🔥 OS 2 PAGARAM! Confere os comprovantes e libera o jogo!');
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
  let dono = null;
  try { dono = await i.guild.members.fetch(i.guild.ownerId); } catch (e) { dono = null; }
  let statusDono = dono ? (dono.presence ? dono.presence.status : 'offline') : 'offline';
  let donoOn = statusDono !== 'offline';
  let avisoDono = donoOn ? '✅ DONO ESTA ON! Pode pagar tranquilo!' : '⚠️ DONO ESTA OFF! NAO PAGA AINDA! Espera o dono entrar para confirmar o pagamento!';
  let codigoPix = gerarPix(CHAVE_PIX, NOME_PIX, CIDADE_PIX, valor, 'ART' + Date.now().toString().slice(-8));
  let qrUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=' + encodeURIComponent(codigoPix);
  let textoTicket = 'TICKET X1 ABERTO!\n\n' + jogador1 + ' VS ' + jogador2 + '\nValor: R$ ' + valor + '\nSEM TELA! Nao vai ter com tela!\n\n' + avisoDono + '\nDono: ' + (dono ? dono.user.username : 'Dono') + ' - Status: ' + statusDono + '\n\nPAGUEM O PIX AQUI:\nNome: ' + NOME_PIX + '\nChave: ' + CHAVE_PIX + '\n\nPIX COPIA E COLA:\n' + codigoPix + '\n\n1- Escaneia o QR CODE ou copia o codigo acima\n2- Mandem o PRINT do comprovante aqui\n3- Cliquem no botao Mandei Comprovante\n4- Quando os 2 clicarem, o jogo e liberado!\n\nAGORA MANDEM SEU ID DO FREE FIRE:\nDigitem !id SEU-ID aqui no ticket!';
  let canal = await i.guild.channels.create({ name: 'ticket-x1-' + jogador1 + '-' + jogador2, type: 0 }).catch(() => null);
  if (canal) {
    let embedQR = new EmbedBuilder().setTitle('TICKET X1 ABERTO!').setDescription(textoTicket).setImage(qrUrl).setColor(donoOn ? 0x00FF00 : 0xFF0000).setFooter({ text: 'Apostas ART' });
    let rowBotoes = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('mandei_comprovante').setLabel('Mandei Comprovante').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('fechar_ticket').setLabel('Fechar Ticket').setStyle(ButtonStyle.Danger)
    );
    await canal.send({ embeds: [embedQR], components: [rowBotoes] }).catch(() => {});
    await canal.send('PIX COPIA E COLA:\n' + codigoPix).catch(() => {});
    await canal.send('<@' + i.guild.ownerId + '> 🔔 NOVO TICKET ABERTO! ' + jogador1 + ' VS ' + jogador2 + ' - Valor: R$ ' + valor).catch(() => {});
    await canal.send(avisoDono).catch(() => {});
  }
  return i.reply({ content: '2 JOGADORES! TICKET ABERTO!\n' + jogador1 + ' VS ' + jogador2 + '\n' + avisoDono + '\nQR CODE enviado no ticket!' });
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

  if (cmd === '!id') { let meuId = args[1]; if (!meuId) return msg.reply('Usa assim: !id 123456789'); idsFF[id] = meuId; return msg.channel.send('ID SALVO! ' + msg.author.username + ' - ID Free Fire: ' + meuId + ' - Servidor: Brasil'); }
  if (cmd === '!verid') { let u = msg.mentions.users.first() || msg.author; return msg.channel.send('ID de ' + u.username + ': ' + (idsFF[u.id] || 'Ainda nao mandou! Digita !id SEU-ID')); }
  if (cmd === '!dono') { let dono2 = null; try { dono2 = await msg.guild.members.fetch(msg.guild.ownerId); } catch (e) {} if (!dono2) return msg.reply('Nao achei o dono!'); let st = dono2.presence ? dono2.presence.status : 'offline'; return msg.channel.send('Dono: ' + dono2.user.username + ' - Status: ' + st + (st === 'offline' ? ' - TA OFF! Espera ele entrar!' : ' - TA ON! Pode pagar!')); }

  if (cmd === '!testeticket') {
    if (ultimoTeste[id] && Date.now() - ultimoTeste[id] < 10000) return msg.reply('Calma! Espera 10 segundos pra testar de novo!');
    ultimoTeste[id] = Date.now();
    let codigoPix = gerarPix(CHAVE_PIX, NOME_PIX, CIDADE_PIX, '0,50', 'ART' + Date.now().toString().slice(-8));
    let qrUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=' + encodeURIComponent(codigoPix);
    let dono2 = null; try { dono2 = await msg.guild.members.fetch(msg.guild.ownerId); } catch (e) {}
    let st = dono2 && dono2.presence ? dono2.presence.status : 'offline';
    let donoOn = st !== 'offline';
    let avisoDono = donoOn ? '✅ DONO ESTA ON! Pode pagar tranquilo!' : '⚠️ DONO ESTA OFF! NAO PAGA AINDA! Espera o dono entrar!';
    let textoTicket = 'TICKET X1 ABERTO! (TESTE)\n\n' + msg.author.username + ' VS ' + msg.author.username + ' (TESTE)\nValor: R$ 0,50\nSEM TELA! Nao vai ter com tela!\n\n' + avisoDono + '\nDono: ' + (dono2 ? dono2.user.username : 'Dono') + ' - Status: ' + st + '\n\nPAGUEM O PIX AQUI:\nNome: ' + NOME_PIX + '\nChave: ' + CHAVE_PIX + '\n\nPIX COPIA E COLA:\n' + codigoPix;
    let canal = await msg.guild.channels.create({ name: 'ticket-teste-' + msg.author.username, type: 0 }).catch(() => null);
    if (canal) {
      let embedQR = new EmbedBuilder().setTitle('TICKET X1 ABERTO! (TESTE)').setDescription(textoTicket).setImage(qrUrl).setColor(donoOn ? 0x00FF00 : 0xFF0000).setFooter({ text: 'Apostas ART' });
      let rowBotoes = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('mandei_comprovante').setLabel('Mandei Comprovante').setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId('fechar_ticket').setLabel('Fechar Ticket').setStyle(ButtonStyle.Danger)
      );
      await canal.send({ embeds: [embedQR], components: [rowBotoes] }).catch(() => {});
      await canal.send('PIX COPIA E COLA:\n' + codigoPix).catch(() => {});
      await canal.send('<@' + msg.guild.ownerId + '> 🔔 TICKET DE TESTE ABERTO!').catch(() => {});
      await canal.send(avisoDono).catch(() => {});
    }
    return msg.channel.send('Ticket de teste criado! Vai la ver!');
  }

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

  // ===== COMANDOS SEPARADOS =====
  if (cmd === '!x1') { await mandarPainel(msg.channel, '1x1 Emulador'); return msg.channel.send('PRONTO! So painel 1x1 Emulador!'); }
  if (cmd === '!x1mobile') { await mandarPainel(msg.channel, '1x1 Mobile'); return msg.channel.send('PRONTO! So painel 1x1 Mobile!'); }
  if (cmd === '!x1mobilador') { await mandarPainel(msg.channel, '1x1 Mobilador'); return msg.channel.send('PRONTO! So painel 1x1 Mobilador!'); }
  if (cmd === '!2x2') { await mandarPainel(msg.channel, '2x2 Emulador'); return msg.channel.send('PRONTO! So painel 2x2 Emulador!'); }
  if (cmd === '!2x2mobile') { await mandarPainel(msg.channel, '2x2 Mobile'); return msg.channel.send('PRONTO! So painel 2x2 Mobile!'); }
  if (cmd === '!2x2mobilador') { await mandarPainel(msg.channel, '2x2 Mobilador'); return msg.channel.send('PRONTO! So painel 2x2 Mobilador!'); }
  if (cmd === '!2x2misto') { await mandarPainel(msg.channel, '2x2 Misto'); return msg.channel.send('PRONTO! So painel 2x2 Misto!'); }
  if (cmd === '!3x3') { await mandarPainel(msg.channel, '3x3 Emulador'); return msg.channel.send('PRONTO! So painel 3x3 Emulador!'); }
  if (cmd === '!3x3mobile') { await mandarPainel(msg.channel, '3x3 Mobile'); return msg.channel.send('PRONTO! So painel 3x3 Mobile!'); }
  if (cmd === '!3x3mobilador') { await mandarPainel(msg.channel, '3x3 Mobilador'); return msg.channel.send('PRONTO! So painel 3x3 Mobilador!'); }
  if (cmd === '!3x3misto') { await mandarPainel(msg.channel, '3x3 Misto'); return msg.channel.send('PRONTO! So painel 3x3 Misto!'); }
  if (cmd === '!4x4') { await mandarPainel(msg.channel, '4x4 Emulador'); return msg.channel.send('PRONTO! So painel 4x4 Emulador!'); }
  if (cmd === '!4x4mobile') { await mandarPainel(msg.channel, '4x4 Mobile'); return msg.channel.send('PRONTO! So painel 4x4 Mobile!'); }
  if (cmd === '!4x4mobilador') { await mandarPainel(msg.channel, '4x4 Mobilador'); return msg.channel.send('PRONTO! So painel 4x4 Mobilador!'); }
  if (cmd === '!4x4misto') { await mandarPainel(msg.channel, '4x4 Misto'); return msg.channel.send('PRONTO! So painel 4x4 Misto!'); }
  if (cmd === '!painel') { let tipo = texto || '1x1 Emulador'; await mandarPainel(msg.channel, tipo); return msg.reply('Painel ' + tipo + ' criado! So esse!'); }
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
  if (cmd === '!ajuda') return msg.channel.send('Comandos: !dono = ve se o dono ta ON\n!testeticket = testa ticket sozinho\n!x1 !x1mobile !x1mobilador !2x2 !2x2mobile !2x2mobilador !2x2misto !3x3 !3x3mobile !3x3mobilador !3x3misto !4x4 !4x4mobile !4x4mobilador !4x4misto\n!painel <nome> = so aquele painel\n!setupall = TUDO junto');
});

client.on('guildMemberAdd', (m) => { if (autoroleId) m.roles.add(autoroleId).catch(() => {}); });
client.login(process.env.TOKEN);
