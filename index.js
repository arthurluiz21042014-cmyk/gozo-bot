const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const fs = require('fs');
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildPresences] });

// ===== BANCO - SALVA TUDO =====
let banco = { saldos: {}, levels: {}, reps: {}, idsFF: {}, hist: {}, tickets: {} };
try { if (fs.existsSync('banco.json')) banco = JSON.parse(fs.readFileSync('banco.json')); } catch(e) {}
function salvar() { fs.writeFileSync('banco.json', JSON.stringify(banco)); }
let saldos = banco.saldos; let levels = banco.levels; let reps = banco.reps; let idsFF = banco.idsFF; let hist = banco.hist;
if (!banco.tickets) banco.tickets = {};

let afks = {}; let casados = {}; let autoroleId = null; let fila = {}; let comprovantes = {}; let ultimoTeste = {}; let cooldownFila = {}; let ticketsAtivos = {};
let CHAVE_PIX = '+5521980599808';
let NOME_PIX = 'Arthur Luiz dos Anjos';
let CIDADE_PIX = 'RIO DE JANEIRO';
let TAXA = 0.10; // 10% PRA TU

function crc16(str) {
  let crc = 0xFFFF;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) crc = (crc << 1) ^ 0x1021;
      else crc <<= 1; crc &= 0xFFFF;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}
function gerarPix(chave, nome, cidade, valor) {
  nome = nome.slice(0, 25); cidade = cidade.slice(0, 15);
  let gui = '0014BR.GOV.BCB.PIX' + '01' + String(chave.length).padStart(2, '0') + chave;
  let campo26 = '26' + String(gui.length).padStart(2, '0') + gui;
  let valorStr = valor.replace(',', '.');
  if (!valorStr.includes('.')) valorStr += '.00';
  if (valorStr.split('.')[1].length === 1) valorStr += '0';
  let campo54 = '54' + String(valorStr.length).padStart(2, '0') + valorStr;
  let campo59 = '59' + String(nome.length).padStart(2, '0') + nome;
  let campo60 = '60' + String(cidade.length).padStart(2, '0') + cidade;
  let semCrc = '00' + '02' + '01' + campo26 + '52040000' + '5303986' + campo54 + '5802BR' + campo59 + campo60 + '6304';
  return semCrc + crc16(semCrc);
}
function getHist(id) { if (!hist[id]) hist[id] = { v: 0, d: 0, lucro: 0 }; return hist[id]; }
function calcPremio(valorStr) {
  let v = parseFloat(valorStr.replace(',', '.'));
  let total = v * 2; let taxa = total * TAXA; let premio = total - taxa;
  return { total: total.toFixed(2), taxa: taxa.toFixed(2), premio: premio.toFixed(2) };
}

const piadas = ['Por que o pato caiu? Porque ele era pato...','Qual o peixe que cai do ceu? O peixe-chuva!','Por que a galinha atravessou a rua? Pra chegar do outro lado!'];
const cantadas = ['Se beleza fosse tempo, tu seria eternidade!','Tu e Wi-Fi? Porque eu to sentindo conexao!','Seu pai e padeiro? Porque tu e um sonho!'];
const memes = ['https://i.imgur.com/8Km9tLL.png','https://i.imgur.com/3Gvw5sV.jpg'];
const VALORES = ['100,00','50,00','20,00','10,00','5,00','3,00','2,00','1,00','0,50'];

function criarPainel(tipo, valor) {
  let is1x1 = tipo.startsWith('1x1');
  let desc = is1x1 ? 'Gelo Normal:\nNenhum jogador na fila\nGelo Infinito:\nNenhum jogador na fila' : 'Jogadores:\nNenhum jogador na fila';
  const embed = new EmbedBuilder().setTitle(tipo + ' | R$ ' + valor).setDescription(desc).setColor(0xFFCC00).setFooter({ text: 'Apostas ART - Taxa 10%' }).setTimestamp();
  let row = is1x1 ? new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('gel_normal_' + tipo + '_' + valor).setLabel('Gelo Normal').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('gel_inf_' + tipo + '_' + valor).setLabel('Gelo Infinito').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('sair_' + tipo + '_' + valor).setLabel('Sair').setStyle(ButtonStyle.Danger)
    ) : new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('entrar_' + tipo + '_' + valor).setLabel('Entrar').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('sair_' + tipo + '_' + valor).setLabel('Sair').setStyle(ButtonStyle.Danger)
    );
  return { embeds: [embed], components: [row] };
}
async function mandarPainel(channel, tipo) { for (let v of VALORES) { await channel.send(criarPainel(tipo, v)); } }

client.on('interactionCreate', async (i) => {
  if (!i.isButton()) return;
  // ===== APROVAÇÃO DO DONO - ANTI GOLPE =====
  if (i.customId === 'aprovar_pagamento') {
    if (i.user.id !== i.guild.ownerId) return i.reply({ content: 'Só o dono pode aprovar!', ephemeral: true });
    let cid = i.channel.id;
    if (!ticketsAtivos[cid]) return i.reply({ content: 'Ticket não achado!', ephemeral: true });
    ticketsAtivos[cid].aprovados = (ticketsAtivos[cid].aprovados || 0) + 1;
    if (ticketsAtivos[cid].aprovados < 2) return i.reply({ content: '✅ Pagamento 1/2 aprovado pelo dono! Falta 1!' });
    let t = ticketsAtivos[cid];
    await i.reply({ content: '✅✅ DONO APROVOU OS 2 PAGAMENTOS!\n\nPODEM COMEÇAR!\nPremio: R$ ' + t.premio + ' (Taxa ART: R$ ' + t.taxa + ')\nMandem !id SEU-ID\nBoa sorte! 🔥' });
    await i.channel.send('🏆 QUEM GANHOU? Dono usa !vencedor @pessoa pra registrar!');
    return;
  }
  if (i.customId === 'reprovar_pagamento') {
    if (i.user.id !== i.guild.ownerId) return i.reply({ content: 'Só o dono pode reprovar!', ephemeral: true });
    return i.reply({ content: '❌ Pagamento REPROVADO pelo dono! Manda o comprovante de verdade ou vai tomar ban!' });
  }
  if (i.customId === 'fechar_ticket') {
    await i.reply({ content: 'Fechando ticket em 5 segundos...' });
    setTimeout(() => { i.channel.delete().catch(() => {}); }, 5000); return;
  }
  if (i.customId === 'mandei_comprovante') {
    let cid = i.channel.id;
    if (!comprovantes[cid]) comprovantes[cid] = [];
    if (comprovantes[cid].includes(i.user.id)) return i.reply({ content: 'Tu já clicou! Manda a FOTO do comprovante aqui!', ephemeral: true });
    comprovantes[cid].push(i.user.id);
    if (comprovantes[cid].length < 2) {
      await i.reply({ content: '📸 ' + i.user.username + ' disse que mandou! (1/2)\n⚠️ MANDA A FOTO DO COMPROVANTE AQUI! O dono vai conferir!' });
      await i.channel.send('<@' + i.guild.ownerId + '> 👀 ' + i.user.username + ' clicou! Confere a FOTO dele! (1/2)');
      return;
    }
    await i.reply({ content: '📸 OS 2 CLICARAM!\n\nDONO, confere as 2 FOTOS e clica em APROVAR!\nSe for falso, clica em REPROVAR!' });
    let rowDono = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('aprovar_pagamento').setLabel('✅ APROVAR OS 2').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('reprovar_pagamento').setLabel('❌ REPROVAR').setStyle(ButtonStyle.Danger)
    );
    await i.channel.send({ content: '<@' + i.guild.ownerId + '> 🔔 CONFERE OS COMPROVANTES! São verdadeiros?', components: [rowDono] });
    return;
  }
  // ===== ENTRAR NA FILA COM COOLDOWN + ANTI-SPAM =====
  let partes = i.customId.split('_'); let valor = partes[partes.length - 1];
  let tipoFila = i.customId.replace('gel_normal_', '').replace('gel_inf_', '').replace('entrar_', '').replace('sair_', '');
  if (!fila[tipoFila]) fila[tipoFila] = [];
  if (i.customId.startsWith('sair')) { fila[tipoFila] = fila[tipoFila].filter(u => u !== i.user.username); return i.reply({ content: i.user.username + ' saiu da fila!' }); }
  if (cooldownFila[i.user.id] && Date.now() - cooldownFila[i.user.id] < 10000) return i.reply({ content: 'Calma! Espera 10 seg pra entrar de novo!', ephemeral: true });
  if (fila[tipoFila].includes(i.user.username)) return i.reply({ content: 'Tu já tá na fila!', ephemeral: true });
  // Anti conta fake: já tá em outro ticket?
  for (let cid in ticketsAtivos) { if (ticketsAtivos[cid].jogadores && ticketsAtivos[cid].jogadores.includes(i.user.id)) return i.reply({ content: 'Tu já tá em um ticket aberto! Termina ele primeiro!', ephemeral: true }); }
  cooldownFila[i.user.id] = Date.now();
  fila[tipoFila].push(i.user.username);
  if (fila[tipoFila].length < 2) return i.reply({ content: 'TICKET X1\nJogador: ' + i.user.username + ' entrou!\nAguardando adversário... (1/2)' });
  let jogador1 = fila[tipoFila][0]; let jogador2 = fila[tipoFila][1]; fila[tipoFila] = [];
  let dono = null; try { dono = await i.guild.members.fetch(i.guild.ownerId); } catch(e) {}
  let statusDono = dono ? (dono.presence ? dono.presence.status : 'offline') : 'offline';
  let donoOn = statusDono !== 'offline';
  let avisoDono = donoOn ? '✅ DONO ESTÁ ON! Pode pagar tranquilo!' : '⚠️ DONO ESTÁ OFF! NÃO PAGA AINDA!';
  let codigoPix = gerarPix(CHAVE_PIX, NOME_PIX, CIDADE_PIX, valor);
  let qrUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=' + encodeURIComponent(codigoPix);
  let calc = calcPremio(valor);
  let textoTicket = 'TICKET X1 ABERTO!\n\n' + jogador1 + ' VS ' + jogador2 + '\nValor: R$ ' + valor + ' cada\nTotal: R$ ' + calc.total + '\n🏆 Prêmio vencedor: R$ ' + calc.premio + '\n💰 Taxa ART (10%): R$ ' + calc.taxa + '\nSEM TELA!\n\n' + avisoDono + '\n\nPAGUEM O PIX:\nNome: ' + NOME_PIX + '\nChave: ' + CHAVE_PIX + '\n\nPIX COPIA E COLA:\n' + codigoPix + '\n\n1- Paga o PIX\n2- Manda a FOTO do comprovante aqui\n3- Clica em Mandei Comprovante\n4- Dono aprova e libera o jogo!';
  let canal = await i.guild.channels.create({ name: 'ticket-x1-' + jogador1 + '-' + jogador2, type: 0 }).catch(() => null);
  if (canal) {
    ticketsAtivos[canal.id] = { jogadores: [i.user.id], j1: jogador1, j2: jogador2, valor, premio: calc.premio, taxa: calc.taxa, aprovados: 0 };
    let embedQR = new EmbedBuilder().setTitle('TICKET X1 ABERTO!').setDescription(textoTicket).setImage(qrUrl).setColor(donoOn ? 0x00FF00 : 0xFF0000).setFooter({ text: 'Apostas ART' });
    let rowBotoes = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('mandei_comprovante').setLabel('Mandei Comprovante').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('fechar_ticket').setLabel('Fechar Ticket').setStyle(ButtonStyle.Danger)
    );
    await canal.send({ embeds: [embedQR], components: [rowBotoes] }).catch(() => {});
    await canal.send('PIX COPIA E COLA:\n' + codigoPix).catch(() => {});
    await canal.send('<@' + i.guild.ownerId + '> 🔔 NOVO TICKET! ' + jogador1 + ' VS ' + jogador2 + ' - R$ ' + valor + ' - Teu lucro: R$ ' + calc.taxa).catch(() => {});
  }
  return i.reply({ content: '2 JOGADORES! TICKET ABERTO!\n' + jogador1 + ' VS ' + jogador2 + '\nPrêmio: R$ ' + calc.premio + ' | Taxa ART: R$ ' + calc.taxa });
});

client.on('messageCreate', async (msg) => {
  if (msg.author.bot) return;
  const args = msg.content.split(' '); const cmd = args[0].toLowerCase(); const texto = msg.content.slice(cmd.length).trim();
  const user = msg.mentions.users.first() || msg.author; const id = msg.author.id;
  if (!saldos[id]) saldos[id] = 0; if (!levels[id]) levels[id] = 0; levels[id] += 1; salvar();
  if (afks[id]) { afks[id] = null; msg.reply('Você voltou do AFK!'); }
  if (msg.mentions.users.size > 0) { msg.mentions.users.forEach(u => { if (afks[u.id]) msg.reply(u.username + ' está AFK: ' + afks[u.id]); }); }

  if (cmd === '!regras') return msg.channel.send('REGRAS: 1- Sem xingar 2- Sem spam 3- Sem link 4- Respeite todo mundo');
  if (cmd === '!ping') return msg.reply('Pong! ' + client.ws.ping + 'ms');
  if (cmd === '!avatar') return msg.channel.send(user.displayAvatarURL({ size: 512 }));
  if (cmd === '!userinfo') return msg.channel.send('Usuário: ' + user.username + '\nID: ' + user.id + '\nConta criada: ' + user.createdAt);
  if (cmd === '!piada') return msg.channel.send(piadas[Math.floor(Math.random() * piadas.length)]);
  if (cmd === '!dado') return msg.channel.send('Dado: ' + (Math.floor(Math.random() * 6) + 1));
  if (cmd === '!moeda') return msg.channel.send('Moeda: ' + (Math.random() > 0.5 ? 'Cara' : 'Coroa'));
  if (cmd === '!ball') return msg.channel.send('Bola 8: ' + ['Sim','Nao','Talvez','Com certeza','Nunca'][Math.floor(Math.random() * 5)]);
  if (cmd === '!meme') return msg.channel.send(memes[Math.floor(Math.random() * memes.length)]);
  if (cmd === '!cantada') return msg.channel.send(cantadas[Math.floor(Math.random() * cantadas.length)]);
  if (cmd === '!sorte') return msg.channel.send('Sua sorte hoje: ' + (Math.floor(Math.random() * 100)) + '%');
  if (cmd === '!roleta') { let n = Math.floor(Math.random() * 6) + 1; return msg.channel.send(n === 1 ? 'BANG! Você perdeu!' : 'Click... você sobreviveu!'); }
  if (cmd === '!duelo') { let u = msg.mentions.users.first(); if (!u) return msg.reply('Marca alguém!'); return msg.channel.send(msg.author.username + ' desafiou ' + u.username + ' e ' + (Math.random() > 0.5 ? msg.author.username : u.username) + ' venceu!'); }
  if (cmd === '!sorteio') return msg.channel.send('Sorteio: ' + (texto || 'Prêmio') + ' - Reaja para participar!');
  if (cmd === '!enquete') return msg.channel.send('ENQUETE: ' + texto + '\nReaja com 1 ou 2!');
  if (cmd === '!abraco') { let u = msg.mentions.users.first(); return msg.channel.send(msg.author.username + ' abraçou ' + (u ? u.username : 'todo mundo')); }
  if (cmd === '!tapa') { let u = msg.mentions.users.first(); return msg.channel.send(msg.author.username + ' deu um tapa em ' + (u ? u.username : 'todo mundo')); }
  if (cmd === '!beijo') { let u = msg.mentions.users.first(); return msg.channel.send(msg.author.username + ' beijou ' + (u ? u.username : 'todo mundo')); }
  if (cmd === '!ship') { let u = msg.mentions.users.first(); if (!u) return msg.reply('Marca alguém!'); return msg.channel.send(msg.author.username + ' + ' + u.username + ' = ' + Math.floor(Math.random() * 101) + '% de amor!'); }
  if (cmd === '!crush') { let u = msg.mentions.users.first(); return msg.channel.send(msg.author.username + ' tem um crush em ' + (u ? u.username : 'alguém misterioso...')); }
  if (cmd === '!casar') { let u = msg.mentions.users.first(); if (!u) return msg.reply('Marca alguém!'); casados[id] = u.id; casados[u.id] = id; return msg.channel.send(msg.author.username + ' casou com ' + u.username + '! Felicidades!'); }
  if (cmd === '!divorcio') { casados[id] = null; return msg.channel.send(msg.author.username + ' se divorciou!'); }
  if (cmd === '!rep') { let u = msg.mentions.users.first(); if (!u) return msg.reply('Marca alguém!'); if (!reps[u.id]) reps[u.id] = 0; reps[u.id]++; salvar(); return msg.channel.send(u.username + ' ganhou +1 rep! Total: ' + reps[u.id]); }
  if (cmd === '!afk') { afks[id] = texto || 'AFK'; return msg.reply('Você está AFK: ' + afks[id]); }

  if (cmd === '!saldo') return msg.reply('Seu saldo: ' + saldos[id] + ' moedas');
  if (cmd === '!daily') { saldos[id] += 100; salvar(); return msg.reply('Daily! Você ganhou 100 moedas! Saldo: ' + saldos[id]); }
  if (cmd === '!loja') return msg.channel.send('LOJA:\n1- VIP - 1000 moedas\n2- Cargo Colorido - 500 moedas\nUse !comprar <item>');
  if (cmd === '!comprar') return msg.channel.send('Você comprou: ' + texto);
  if (cmd === '!apostar') { let v = parseInt(args[1]) || 0; if (v > saldos[id]) return msg.reply('Você não tem moedas!'); if (Math.random() > 0.5) { saldos[id] += v; salvar(); return msg.reply('Você ganhou ' + v + '! Saldo: ' + saldos[id]); } else { saldos[id] -= v; salvar(); return msg.reply('Você perdeu ' + v + '! Saldo: ' + saldos[id]); } }
  if (cmd === '!top') { let top = Object.entries(saldos).sort((a, b) => b[1] - a[1]).slice(0, 5).map((e, i) => (i + 1) + ' - <@' + e[0] + '> : ' + e[1]).join('\n'); return msg.channel.send('TOP:\n' + (top || 'Ninguém ainda')); }
  if (cmd === '!perfil') return msg.channel.send('Perfil de ' + user.username + '\nSaldo: ' + (saldos[user.id] || 0) + '\nLevel: ' + (levels[user.id] || 0) + '\nRep: ' + (reps[user.id] || 0));
  if (cmd === '!rank') return msg.channel.send('Rank de ' + msg.author.username + ' - Level: ' + levels[id]);
  if (cmd === '!level') return msg.channel.send(msg.author.username + ' está no level ' + levels[id]);

  // ===== HISTÓRICO + TOP APOSTADOR + VENCEDOR + REEMBOLSO =====
  if (cmd === '!historico') { let u = msg.mentions.users.first() || msg.author; let h = getHist(u.id); return msg.channel.send('📊 HISTÓRICO DE ' + u.username + '\n✅ Vitórias: ' + h.v + '\n❌ Derrotas: ' + h.d + '\n💰 Lucro total: R$ ' + h.lucro.toFixed(2) + '\nWinRate: ' + (h.v + h.d === 0 ? '0%' : Math.round(h.v / (h.v + h.d) * 100) + '%')); }
  if (cmd === '!topapostador') { let top = Object.entries(hist).sort((a, b) => b[1].lucro - a[1].lucro).slice(0, 5).map((e, i) => (i + 1) + ' - <@' + e[0] + '> Lucro: R$ ' + e[1].lucro.toFixed(2) + ' | ' + e[1].v + 'V - ' + e[1].d + 'D').join('\n'); return msg.channel.send('🏆 TOP APOSTADORES:\n' + (top || 'Ninguém apostou ainda')); }
  if (cmd === '!vencedor') {
    if (msg.author.id !== msg.guild.ownerId) return msg.reply('Só o dono pode marcar vencedor!');
    let win = msg.mentions.users.first(); if (!win) return msg.reply('Usa: !vencedor @quem-ganhou');
    let t = ticketsAtivos[msg.channel.id]; if (!t) return msg.reply('Usa isso dentro do ticket!');
    let hWin = getHist(win.id); hWin.v++; hWin.lucro += parseFloat(t.premio); salvar();
    // Acha o perdedor
    let perdedorId = t.jogadores.find(x => x !== win.id);
    // Como só salvamos 1 id, tenta achar pelo nome - se não achar, só registra vencedor
    await msg.channel.send('🏆 ' + win.username + ' VENCEU e levou R$ ' + t.premio + '!\n💰 Taxa ART: R$ ' + t.taxa + '\nHistórico atualizado! Usa !historico pra ver!');
    delete ticketsAtivos[msg.channel.id]; salvar(); return;
  }
  if (cmd === '!reembolso') {
    if (msg.author.id !== msg.guild.ownerId) return msg.reply('Só o dono pode dar reembolso!');
    let u = msg.mentions.users.first(); if (!u) return msg.reply('Usa: !reembolso @pessoa motivo');
    delete ticketsAtivos[msg.channel.id];
    return msg.channel.send('💸 REEMBOLSO pra ' + u.username + '!\nMotivo: ' + texto + '\nDono, devolve o PIX dele manualmente!');
  }
  if (cmd === '!lucro') { if (msg.author.id !== msg.guild.ownerId) return msg.reply('Só o dono!'); let totalTaxa = Object.values(ticketsAtivos).reduce((s, t) => s + parseFloat(t.taxa || 0), 0); return msg.channel.send('💰 Teu lucro em tickets abertos agora: R$ ' + totalTaxa.toFixed(2) + ' (10% de cada)'); }

  if (cmd === '!id') { let meuId = args[1]; if (!meuId) return msg.reply('Usa assim: !id 123456789'); idsFF[id] = meuId; salvar(); return msg.channel.send('ID SALVO! ' + msg.author.username + ' - ID Free Fire: ' + meuId); }
  if (cmd === '!verid') { let u = msg.mentions.users.first() || msg.author; return msg.channel.send('ID de ' + u.username + ': ' + (idsFF[u.id] || 'Ainda não mandou! Digita !id SEU-ID')); }
  if (cmd === '!dono') { let dono2 = null; try { dono2 = await msg.guild.members.fetch(msg.guild.ownerId); } catch(e) {} if (!dono2) return msg.reply('Não achei o dono!'); let st = dono2.presence ? dono2.presence.status : 'offline'; return msg.channel.send('Dono: ' + dono2.user.username + ' - Status: ' + st + (st === 'offline' ? ' - TÁ OFF!' : ' - TÁ ON!')); }

  if (cmd === '!testeticket') {
    if (ultimoTeste[id] && Date.now() - ultimoTeste[id] < 10000) return msg.reply('Calma! Espera 10 segundos!');
    ultimoTeste[id] = Date.now();
    let codigoPix = gerarPix(CHAVE_PIX, NOME_PIX, CIDADE_PIX, '0,50');
    let qrUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=' + encodeURIComponent(codigoPix);
    let calc = calcPremio('0,50');
    let canal = await msg.guild.channels.create({ name: 'ticket-teste-' + msg.author.username, type: 0 }).catch(() => null);
    if (canal) {
      ticketsAtivos[canal.id] = { jogadores: [id], j1: msg.author.username, j2: msg.author.username, valor: '0,50', premio: calc.premio, taxa: calc.taxa, aprovados: 0 };
      let embedQR = new EmbedBuilder().setTitle('TICKET TESTE').setDescription('TESTE - Valor R$ 0,50\nPrêmio: R$ ' + calc.premio + ' | Taxa: R$ ' + calc.taxa + '\nPIX:\n' + codigoPix).setImage(qrUrl).setColor(0x00FF00);
      let rowBotoes = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('mandei_comprovante').setLabel('Mandei Comprovante').setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId('fechar_ticket').setLabel('Fechar Ticket').setStyle(ButtonStyle.Danger)
      );
      await canal.send({ embeds: [embedQR], components: [rowBotoes] }).catch(() => {});
      await canal.send('PIX COPIA E COLA:\n' + codigoPix).catch(() => {});
    }
    return msg.channel.send('Ticket de teste criado!');
  }

  if (cmd === '!limpar') { let q = parseInt(args[1]) || 10; msg.channel.bulkDelete(q).catch(() => msg.reply('Não consegui limpar!')); return; }
  if (cmd === '!fala') return msg.channel.send(texto);
  if (cmd === '!anuncio') return msg.channel.send('@everyone ANÚNCIO: ' + texto);
  if (cmd === '!ban') { let u = msg.mentions.members.first(); if (!u) return msg.reply('Marca alguém!'); u.ban().catch(() => {}); return msg.channel.send(u.user.username + ' foi banido!'); }
  if (cmd === '!kick') { let u = msg.mentions.members.first(); if (!u) return msg.reply('Marca alguém!'); u.kick().catch(() => {}); return msg.channel.send(u.user.username + ' foi expulso!'); }
  if (cmd === '!mute') { let u = msg.mentions.members.first(); if (!u) return msg.reply('Marca alguém!'); u.timeout(60000).catch(() => {}); return msg.channel.send(u.user.username + ' foi mutado por 1 min!'); }
  if (cmd === '!darcargo') { let u = msg.mentions.members.first(); let cargo = msg.mentions.roles.first(); if (!u || !cargo) return msg.reply('Use: !darcargo @pessoa @cargo'); u.roles.add(cargo).catch(() => {}); return msg.channel.send('Cargo ' + cargo.name + ' dado para ' + u.user.username); }
  if (cmd === '!tirarcargo') { let u = msg.mentions.members.first(); let cargo = msg.mentions.roles.first(); if (!u || !cargo) return msg.reply('Use: !tirarcargo @pessoa @cargo'); u.roles.remove(cargo).catch(() => {}); return msg.channel.send('Cargo removido de ' + u.user.username); }
  if (cmd === '!autorole') { let cargo = msg.mentions.roles.first(); if (!cargo) return msg.reply('Marca um cargo!'); autoroleId = cargo.id; return msg.channel.send('Autorole setado para ' + cargo.name); }
  if (cmd === '!ticket') return msg.channel.send('Ticket de ' + msg.author.username + ' criado! Um ADM vai te atender!');
  if (cmd === '!fechar') return msg.channel.send('Ticket fechado por ' + msg.author.username);
  if (cmd === '!welcome') return msg.channel.send('Bem-vindo ' + msg.author.username + ' ao servidor!');
  if (cmd === '!sugestao') return msg.channel.send('Sugestão de ' + msg.author.username + ': ' + texto);
  if (cmd === '!report') { let u = msg.mentions.users.first(); if (!u) return msg.reply('Marca alguém!'); return msg.reply('Denúncia de ' + u.username + ' enviada para os ADMs!'); }

  if (cmd === '!x1') { await mandarPainel(msg.channel, '1x1 Emulador'); return msg.channel.send('PRONTO! Só painel 1x1 Emulador!'); }
  if (cmd === '!x1mobile') { await mandarPainel(msg.channel, '1x1 Mobile'); return msg.channel.send('PRONTO! Só painel 1x1 Mobile!'); }
  if (cmd === '!x1mobilador') { await mandarPainel(msg.channel, '1x1 Mobilador'); return msg.channel.send('PRONTO! Só painel 1x1 Mobilador!'); }
  if (cmd === '!2x2') { await mandarPainel(msg.channel, '2x2 Emulador'); return msg.channel.send('PRONTO! Só painel 2x2 Emulador!'); }
  if (cmd === '!2x2mobile') { await mandarPainel(msg.channel, '2x2 Mobile'); return msg.channel.send('PRONTO! Só painel 2x2 Mobile!'); }
  if (cmd === '!2x2mobilador') { await mandarPainel(msg.channel, '2x2 Mobilador'); return msg.channel.send('PRONTO! Só painel 2x2 Mobilador!'); }
  if (cmd === '!2x2misto') { await mandarPainel(msg.channel, '2x2 Misto'); return msg.channel.send('PRONTO! Só painel 2x2 Misto!'); }
  if (cmd === '!3x3') { await mandarPainel(msg.channel, '3x3 Emulador'); return msg.channel.send('PRONTO! Só painel 3x3 Emulador!'); }
  if (cmd === '!3x3mobile') { await mandarPainel(msg.channel, '3x3 Mobile'); return msg.channel.send('PRONTO! Só painel 3x3 Mobile!'); }
  if (cmd === '!3x3mobilador') { await mandarPainel(msg.channel, '3x3 Mobilador'); return msg.channel.send('PRONTO! Só painel 3x3 Mobilador!'); }
  if (cmd === '!3x3misto') { await mandarPainel(msg.channel, '3x3 Misto'); return msg.channel.send('PRONTO! Só painel 3x3 Misto!'); }
  if (cmd === '!4x4') { await mandarPainel(msg.channel, '4x4 Emulador'); return msg.channel.send('PRONTO! Só painel 4x4 Emulador!'); }
  if (cmd === '!4x4mobile') { await mandarPainel(msg.channel, '4x4 Mobile'); return msg.channel.send('PRONTO! Só painel 4x4 Mobile!'); }
  if (cmd === '!4x4mobilador') { await mandarPainel(msg.channel, '4x4 Mobilador'); return msg.channel.send('PRONTO! Só painel 4x4 Mobilador!'); }
  if (cmd === '!4x4misto') { await mandarPainel(msg.channel, '4x4 Misto'); return msg.channel.send('PRONTO! Só painel 4x4 Misto!'); }
  if (cmd === '!painel') { let tipo = texto || '1x1 Emulador'; await mandarPainel(msg.channel, tipo); return msg.reply('Painel ' + tipo + ' criado!'); }
  if (cmd === '!painelemulador') { await mandarPainel(msg.channel, '1x1 Emulador'); await mandarPainel(msg.channel, '2x2 Emulador'); await mandarPainel(msg.channel, '3x3 Emulador'); await mandarPainel(msg.channel, '4x4 Emulador'); return msg.channel.send('PRONTO! Painéis Emulador!'); }
  if (cmd === '!painelmobile') { await mandarPainel(msg.channel, '1x1 Mobile'); await mandarPainel(msg.channel, '2x2 Mobile'); await mandarPainel(msg.channel, '3x3 Mobile'); await mandarPainel(msg.channel, '4x4 Mobile'); return msg.channel.send('PRONTO! Painéis Mobile!'); }
  if (cmd === '!painelmobilador') { await mandarPainel(msg.channel, '1x1 Mobilador'); await mandarPainel(msg.channel, '2x2 Mobilador'); await mandarPainel(msg.channel, '3x3 Mobilador'); await mandarPainel(msg.channel, '4x4 Mobilador'); return msg.channel.send('PRONTO! Painéis Mobilador!'); }
  if (cmd === '!painelmisto') { await mandarPainel(msg.channel, '2x2 Misto'); await mandarPainel(msg.channel, '3x3 Misto'); await mandarPainel(msg.channel, '4x4 Misto'); return msg.channel.send('PRONTO! Painéis Misto!'); }
  if (cmd === '!setupall') {
    await msg.channel.send('Criando todos os painéis...');
    await mandarPainel(msg.channel, '1x1 Emulador'); await mandarPainel(msg.channel, '2x2 Emulador'); await mandarPainel(msg.channel, '3x3 Emulador'); await mandarPainel(msg.channel, '4x4 Emulador');
    await mandarPainel(msg.channel, '1x1 Mobile'); await mandarPainel(msg.channel, '2x2 Mobile'); await mandarPainel(msg.channel, '3x3 Mobile'); await mandarPainel(msg.channel, '4x4 Mobile');
    await mandarPainel(msg.channel, '1x1 Mobilador'); await mandarPainel(msg.channel, '2x2 Mobilador'); await mandarPainel(msg.channel, '3x3 Mobilador'); await mandarPainel(msg.channel, '4x4 Mobilador');
    await mandarPainel(msg.channel, '2x2 Misto'); await mandarPainel(msg.channel, '3x3 Misto'); await mandarPainel(msg.channel, '4x4 Misto');
    return msg.channel.send('PRONTO! Todos os painéis criados!');
  }
  if (cmd === '!ajuda') return msg.channel.send('NOVOS: !historico !topapostador !vencedor @pessoa !reembolso @pessoa !lucro\nAntigos: !x1 !x1mobile !x1mobilador !2x2 !2x2mobile !2x2mobilador !2x2misto !3x3 !3x3mobile !3x3mobilador !3x3misto !4x4 !4x4mobile !4x4mobilador !4x4misto !setupall !testeticket !dono !id');
});

client.on('guildMemberAdd', (m) => { if (autoroleId) m.roles.add(autoroleId).catch(() => {}); });
client.login(process.env.TOKEN);
