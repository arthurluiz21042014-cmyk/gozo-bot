const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const fs = require('fs');
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildPresences] });

let banco = { saldos: {}, levels: {}, reps: {}, idsFF: {}, hist: {}, tickets: {}, cuponsUsados: {}, lucroTotal: 0 };
try { if (fs.existsSync('banco.json')) banco = JSON.parse(fs.readFileSync('banco.json')); } catch(e) {}
if (!banco.cuponsUsados) banco.cuponsUsados = {};
if (!banco.lucroTotal) banco.lucroTotal = 0;
function salvar() { fs.writeFileSync('banco.json', JSON.stringify(banco)); }
let saldos = banco.saldos; let levels = banco.levels; let reps = banco.reps; let idsFF = banco.idsFF; let hist = banco.hist; let cuponsUsados = banco.cuponsUsados;
let afks = {}; let casados = {}; let autoroleId = null; let fila = {}; let comprovantes = {}; let ultimoTeste = {}; let cooldownFila = {}; let ticketsAtivos = {};
let CHAVE_PIX = '+5521980599808';
let NOME_PIX = 'Arthur Luiz dos Anjos';
let CIDADE_PIX = 'RIO DE JANEIRO';
let TAXA_NORMAL = 0.10;
let TAXA_VIP = 0.00;
let PRECO_VIP = 4.99;
let cupons = { 'BAIANO25': 25, 'ART10': 10, 'VIP100': 100, 'ART15': 15 };
let CANAL_CUPOM_ID = '1582197949394325604';

// ===== PRODUTOS - VENDAS =====
let produtos = {
  'conta15': { nome: '1x Conta Bot Nivel 15+', preco: '1,40', estoque: ['conta1:login123', 'conta2:senha456', 'TESTE:login123'] },
  'vip': { nome: '💎 VIP Mensal - 30 dias', preco: '4,99', estoque: ['VIP-30-DIAS'] }
};

function isDono(msg) {
  if (msg.author.id === msg.guild.ownerId) return true;
  if (!msg.member && !msg.author) return false;
  let member = msg.member || msg.guild?.members.cache.get(msg.author.id);
  if (!member) return false;
  return member.roles.cache.some(r => r.name.toLowerCase() === 'dono');
}
let COMANDOS_DONO = ['!painel','!painelemulador','!painelemu','!painelmobile','!painelmobilador','!painelmisto','!painelvip','!setupall','!x1','!x1emu','!x1mobile','!x1mobilador','!2x2','!2x2emu','!2x2mobile','!2x2mobilador','!2x2misto','!3x3','!3x3emu','!3x3mobile','!3x3mobilador','!3x3misto','!4x4','!4x4emu','!4x4mobile','!4x4mobilador','!4x4misto','!darvip','!tirarvip','!darvitalicio','!tirarvitalicio','!vencedor','!reembolso','!lucro','!limpar','!ban','!kick','!mute','!darcargo','!tirarcargo','!autorole','!anuncio','!fala','!testeticket','!cupons','!criarcupom','!apagarcupom','!cupomteste','!vender','!entregar','!vendervip','!entregarvip'];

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
function calcPremio(valorStr, isVip) {
  let v = parseFloat(valorStr.replace(',', '.'));
  let taxa = isVip ? TAXA_VIP : TAXA_NORMAL;
  let total = v * 2; let taxaVal = total * taxa; let premio = total - taxaVal;
  return { total: total.toFixed(2), taxa: taxaVal.toFixed(2), premio: premio.toFixed(2), taxaPct: (taxa*100) + '%' };
}
function temVip(member) { if (!member) return false; return member.roles.cache.some(r => r.name.toLowerCase().includes('vip')); }
function temVitalicio(member) { if (!member) return false; return member.roles.cache.some(r => r.name.toLowerCase().includes('vitalicio')); }
let cuponsAutoNomes = ['SEXTOU', 'SABADAO', 'DOMINGAO', 'ARTLUCK', 'BAIANO', 'X1LOKO'];
function criarCupomAuto() {
  let codigo = cuponsAutoNomes[Math.floor(Math.random() * cuponsAutoNomes.length)] + Math.floor(Math.random() * 100);
  let pct = Math.random() < 0.05 ? 100 : 10 + Math.floor(Math.random() * 16);
  cupons[codigo] = pct;
  return { codigo, pct };
}

const piadas = ['Por que o pato caiu? Porque ele era pato...','Qual o peixe que cai do ceu? O peixe-chuva!'];
const cantadas = ['Se beleza fosse tempo, tu seria eternidade!','Tu e Wi-Fi? Porque eu to sentindo conexao!'];
const memes = ['https://i.imgur.com/8Km9tLL.png','https://i.imgur.com/3Gvw5sV.jpg'];
const VALORES = ['100,00','50,00','20,00','10,00','5,00','3,00','2,00','1,00','0,50'];
const VALORES_VIP = ['50,00','25,00','10,00','5,00','2,50','1,50','1,00','0,50','0,25'];

function criarPainel(tipo, valor, isVip = false) {
  let is1x1 = tipo.startsWith('1x1');
  let desc = is1x1 ? 'Gelo Normal:\nNenhum jogador na fila\nGelo Infinito:\nNenhum jogador na fila' : 'Jogadores:\nNenhum jogador na fila';
  if (isVip) desc += '\n\n💎 CANAL VIP - SEM TAXA! 💎';
  const embed = new EmbedBuilder().setTitle(tipo + ' | R$ ' + valor + (isVip ? ' 💎' : '')).setDescription(desc).setColor(isVip ? 0x00FFFF : 0xFFCC00).setFooter({ text: isVip ? 'Apostas ART - VIP 0% taxa' : 'Apostas ART - Taxa 10%' }).setTimestamp();
  let row = is1x1 ? new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId((isVip ? 'vip_' : '') + 'gel_normal_' + tipo + '_' + valor).setLabel('Gelo Normal').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId((isVip ? 'vip_' : '') + 'gel_inf_' + tipo + '_' + valor).setLabel('Gelo Infinito').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId((isVip ? 'vip_' : '') + 'sair_' + tipo + '_' + valor).setLabel('Sair').setStyle(ButtonStyle.Danger)
    ) : new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId((isVip ? 'vip_' : '') + 'entrar_' + tipo + '_' + valor).setLabel('Entrar').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId((isVip ? 'vip_' : '') + 'sair_' + tipo + '_' + valor).setLabel('Sair').setStyle(ButtonStyle.Danger)
    );
  return { embeds: [embed], components: [row] };
}
async function mandarPainel(channel, tipo) { for (let v of VALORES) { await channel.send(criarPainel(tipo, v, false)); } }
async function mandarPainelVip(channel, tipo) { for (let v of VALORES_VIP) { await channel.send(criarPainel(tipo + ' [VIP 💎]', v, true)); } }

client.on('interactionCreate', async (i) => {
  if (!i.isButton()) return;
  if (i.customId === 'comprar_conta15') {
    let p = produtos['conta15'];
    let codigoPix = gerarPix(CHAVE_PIX, NOME_PIX, CIDADE_PIX, p.preco);
    let qrUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=' + encodeURIComponent(codigoPix);
    let embed = new EmbedBuilder().setTitle('🛒 Comprar: ' + p.nome).setDescription('Paga R$ ' + p.preco + ' no PIX abaixo e manda o comprovante!\n\nPIX:\n' + codigoPix).setImage(qrUrl).setColor(0x00FF00);
    return i.reply({ embeds: [embed], ephemeral: true });
  }
  if (i.customId === 'comprar_vip') {
    let p = produtos['vip'];
    let codigoPix = gerarPix(CHAVE_PIX, NOME_PIX, CIDADE_PIX, p.preco);
    let qrUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=' + encodeURIComponent(codigoPix);
    let embed = new EmbedBuilder().setTitle('💎 Comprar: ' + p.nome).setDescription('Paga R$ ' + p.preco + ' no PIX abaixo e manda o comprovante!\n\nPIX:\n' + codigoPix).setImage(qrUrl).setColor(0x00FFFF);
    return i.reply({ embeds: [embed], ephemeral: true });
  }
  if (i.customId === 'feedback') {
    return i.reply({ content: '⭐ Feedbacks: 100% positivos! Ninguém reclamou ainda!', ephemeral: true });
  }
  if (i.customId === 'aprovar_pagamento') {
    if (!isDono(i)) return i.reply({ content: 'Só Dono!', ephemeral: true });
    let t = ticketsAtivos[i.channel.id]; if (!t) return i.reply({ content: 'Ticket não achado!', ephemeral: true });
    t.aprovados = (t.aprovados || 0) + 1;
    if (t.aprovados < 2) return i.reply({ content: '✅ Pagamento 1/2 aprovado! Falta 1!' });
    await i.reply({ content: '✅✅ DONO APROVOU OS 2!\nPODEM COMEÇAR!\nPrêmio: R$ ' + t.premio + ' (Taxa: R$ ' + t.taxa + ')\nMandem !id SEU-ID\nQuando acabar, vencedor clica em 🏆 GANHEI e manda print do histórico!' });
    return;
  }
  if (i.customId === 'reprovar_pagamento') {
    if (!isDono(i)) return i.reply({ content: 'Só Dono!', ephemeral: true });
    return i.reply({ content: '❌ REPROVADO! Manda comprovante de verdade!' });
  }
  if (i.customId === 'fechar_ticket') { await i.reply({ content: 'Fechando em 5 seg...' }); setTimeout(() => { i.channel.delete().catch(() => {}); }, 5000); return; }
  if (i.customId === 'mandei_comprovante') {
    let cid = i.channel.id;
    if (!comprovantes[cid]) comprovantes[cid] = [];
    if (comprovantes[cid].includes(i.user.id)) return i.reply({ content: 'Tu já clicou! Manda a FOTO!', ephemeral: true });
    comprovantes[cid].push(i.user.id);
    if (comprovantes[cid].length < 2) { await i.reply({ content: '📸 ' + i.user.username + ' mandou! (1/2) Manda a FOTO!' }); await i.channel.send('<@' + i.guild.ownerId + '> 👀 Confere a FOTO! (1/2)'); return; }
    await i.reply({ content: '📸 OS 2 CLICARAM! Dono confere as FOTOS!' });
    let rowDono = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('aprovar_pagamento').setLabel('✅ APROVAR OS 2').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('reprovar_pagamento').setLabel('❌ REPROVAR').setStyle(ButtonStyle.Danger)
    );
    await i.channel.send({ content: '<@' + i.guild.ownerId + '> 🔔 CONFERE OS COMPROVANTES!', components: [rowDono] });
    return;
  }
  if (i.customId === 'ganhei') {
    let t = ticketsAtivos[i.channel.id];
    if (!t) return i.reply({ content: 'Ticket não achado!', ephemeral: true });
    if (t.ganhador) return i.reply({ content: 'Já tem ganhador aguardando: ' + t.ganhadorNome, ephemeral: true });
    t.ganhador = i.user.id; t.ganhadorNome = i.user.username; t.aguardando = true;
    await i.reply({ content: '🏆 ' + i.user.username + ' disse que GANHOU!\n\n📸 MANDA O PRINT DO HISTÓRICO DO FREE FIRE AQUI!' });
    let rowConfirma = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('confirmo_derrota').setLabel('✅ CONFIRMO QUE PERDI').setStyle(ButtonStyle.Danger),
      new ButtonBuilder().setCustomId('contestar').setLabel('❌ ELE TÁ MENTINDO').setStyle(ButtonStyle.Primary)
    );
    await i.channel.send({ content: 'Adversário, confirma? Se não responder em 5 min, vitória automática pro ' + i.user.username + '!', components: [rowConfirma] });
    setTimeout(async () => {
      let tt = ticketsAtivos[i.channel.id];
      if (tt && tt.aguardando && tt.ganhador === i.user.id) {
        let h = getHist(tt.ganhador); h.v++; h.lucro += parseFloat(tt.premio); banco.lucroTotal += parseFloat(tt.taxa); salvar();
        await i.channel.send('⏰ Ninguém contestou!\n🏆 VITÓRIA AUTOMÁTICA!\n**' + tt.ganhadorNome + ' GANHOU e levou R$ ' + tt.premio + '!**');
        delete ticketsAtivos[i.channel.id]; salvar();
      }
    }, 5 * 60 * 1000);
    return;
  }
  if (i.customId === 'confirmo_derrota') {
    let t = ticketsAtivos[i.channel.id];
    if (!t || !t.ganhador) return i.reply({ content: 'Ninguém clicou em GANHEI ainda!', ephemeral: true });
    let ganhadorNome = t.ganhadorNome; let premio = t.premio; let ganhadorId = t.ganhador;
    let h = getHist(ganhadorId); h.v++; h.lucro += parseFloat(premio); banco.lucroTotal += parseFloat(t.taxa); salvar();
    await i.reply({ content: '✅ Derrota confirmada!' });
    let membroPerdedor = await i.guild.members.fetch(i.user.id).catch(() => null);
    let msgSeguro = '';
    if (temVitalicio(membroPerdedor)) {
      let volta = (parseFloat(t.valor.replace(',', '.')) * 0.5).toFixed(2);
      msgSeguro = '\n💎 SEGURO VITALÍCIO! ' + i.user.username + ' perdeu mas tem seguro! Devolvido R$' + volta + '! Dono, devolve o PIX dele!';
    }
    await i.channel.send('🏆 **FIM DO X1! ' + ganhadorNome + ' GANHOU e levou R$ ' + premio + '!** 🔥' + msgSeguro);
    delete ticketsAtivos[i.channel.id]; salvar();
    return;
  }
  if (i.customId === 'contestar') {
    let t = ticketsAtivos[i.channel.id]; if (t) t.aguardando = false;
    await i.reply({ content: '🚨 CONTESTADO!' });
    await i.channel.send('<@' + i.guild.ownerId + '> 🚨 TRETA! Olha o print e decide! Usa !vencedor @quem-ganhou');
    return;
  }
  let isVip = i.customId.startsWith('vip_');
  let customSemVip = i.customId.replace('vip_', '');
  let partes = customSemVip.split('_'); let valor = partes[partes.length - 1];
  let tipoFila = customSemVip.replace('gel_normal_', '').replace('gel_inf_', '').replace('entrar_', '').replace('sair_', '');
  if (isVip) {
    let membro = await i.guild.members.fetch(i.user.id).catch(() => null);
    if (!temVip(membro) && !isDono(i)) return i.reply({ content: '💎 Só pra VIP!', ephemeral: true });
  }
  if (!fila[tipoFila]) fila[tipoFila] = [];
  if (customSemVip.startsWith('sair')) { fila[tipoFila] = fila[tipoFila].filter(u => u !== i.user.username); return i.reply({ content: i.user.username + ' saiu da fila!' }); }
  if (cooldownFila[i.user.id] && Date.now() - cooldownFila[i.user.id] < 10000) return i.reply({ content: 'Calma! Espera 10 seg!', ephemeral: true });
  if (fila[tipoFila].includes(i.user.username)) return i.reply({ content: 'Tu já tá na fila!', ephemeral: true });
  cooldownFila[i.user.id] = Date.now();
  fila[tipoFila].push(i.user.username);
  if (fila[tipoFila].length < 2) return i.reply({ content: (isVip ? '💎 TICKET VIP\n' : 'TICKET X1\n') + i.user.username + ' entrou! (1/2)' });
  let jogador1 = fila[tipoFila][0]; let jogador2 = fila[tipoFila][1]; fila[tipoFila] = [];
  let dono = null; try { dono = await i.guild.members.fetch(i.guild.ownerId); } catch(e) {}
  let statusDono = dono ? (dono.presence ? dono.presence.status : 'offline') : 'offline';
  let donoOn = statusDono !== 'offline';
  let avisoDono = donoOn ? '✅ DONO ESTÁ ON!' : '⚠️ DONO ESTÁ OFF! NÃO PAGA AINDA!';
  let codigoPix = gerarPix(CHAVE_PIX, NOME_PIX, CIDADE_PIX, valor);
  let qrUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=' + encodeURIComponent(codigoPix);
  let calc = calcPremio(valor, isVip);
  let textoTicket = (isVip ? '💎 TICKET VIP - SEM TAXA! 💎\n\n' : 'TICKET X1 ABERTO!\n\n') + jogador1 + ' VS ' + jogador2 + '\nValor: R$ ' + valor + ' cada\nTotal: R$ ' + calc.total + '\n🏆 Prêmio: R$ ' + calc.premio + '\n💰 Taxa ART (' + calc.taxaPct + '): R$ ' + calc.taxa + '\nSEM TELA!\n\n' + avisoDono + '\n\nPAGUEM O PIX:\nNome: ' + NOME_PIX + '\nChave: ' + CHAVE_PIX + '\n\nPIX COPIA E COLA:\n' + codigoPix;
  let canal = await i.guild.channels.create({ name: (isVip ? 'ticket-vip-' : 'ticket-x1-') + jogador1 + '-' + jogador2, type: 0 }).catch(() => null);
  if (canal) {
    ticketsAtivos[canal.id] = { jogadores: [i.user.id], j1: jogador1, j2: jogador2, valor, premio: calc.premio, taxa: calc.taxa, taxaPct: calc.taxaPct, aprovados: 0, isVip };
    let embedQR = new EmbedBuilder().setTitle(isVip ? '💎 TICKET VIP ABERTO!' : 'TICKET X1 ABERTO!').setDescription(textoTicket).setImage(qrUrl).setColor(isVip ? 0x00FFFF : (donoOn ? 0x00FF00 : 0xFF0000)).setFooter({ text: 'Apostas ART' });
    let rowBotoes = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('mandei_comprovante').setLabel('Mandei Comprovante').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('ganhei').setLabel('🏆 GANHEI').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('fechar_ticket').setLabel('Fechar Ticket').setStyle(ButtonStyle.Danger)
    );
    await canal.send({ embeds: [embedQR], components: [rowBotoes] }).catch(() => {});
    await canal.send('PIX COPIA E COLA:\n' + codigoPix).catch(() => {});
    await canal.send('<@' + i.guild.ownerId + '> 🔔 NOVO TICKET ' + (isVip ? 'VIP 💎' : '') + '! ' + jogador1 + ' VS ' + jogador2 + ' - R$ ' + valor + ' - Teu lucro: R$ ' + calc.taxa).catch(() => {});
  }
  return i.reply({ content: '2 JOGADORES! TICKET ABERTO!\n' + jogador1 + ' VS ' + jogador2 + '\nPrêmio: R$ ' + calc.premio + ' | Taxa: R$ ' + calc.taxa });
});

client.on('messageCreate', async (msg) => {
  if (msg.author.bot) return;
  const args = msg.content.split(' '); const cmd = args[0].toLowerCase(); const texto = msg.content.slice(cmd.length).trim();
  const user = msg.mentions.users.first() || msg.author; const id = msg.author.id;
  if (COMANDOS_DONO.includes(cmd) && !isDono(msg)) return msg.reply('⛔ Só quem tem cargo **Dono** pode usar esse comando!');
  if (!saldos[id]) saldos[id] = 0; if (!levels[id]) levels[id] = 0; levels[id] += 1; salvar();
  if (afks[id]) { afks[id] = null; msg.reply('Você voltou do AFK!'); }
  if (msg.mentions.users.size > 0) { msg.mentions.users.forEach(u => { if (afks[u.id]) msg.reply(u.username + ' está AFK: ' + afks[u.id]); }); }

  if (cmd === '!usarcupom') {
    let codigo = (args[1] || '').toUpperCase();
    if (!cupons[codigo]) return msg.reply('Cupom inválido! Usa: !usarcupom BAIANO25');
    if (cuponsUsados[id]) return msg.reply('⛔ Tu já usou um cupom! É só 1 por pessoa! Tu usou: ' + cuponsUsados[id]);
    let pct = cupons[codigo];
    let precoFinal = (PRECO_VIP * (1 - pct / 100)).toFixed(2);
    cuponsUsados[id] = codigo; salvar();
    return msg.channel.send('🎟️ CUPOM APLICADO!\n' + msg.author.username + ' usou ' + codigo + ' - ' + pct + '% OFF!\nVIP de R$' + PRECO_VIP + ' sai por **R$' + precoFinal + '**!\nPaga o PIX: ' + CHAVE_PIX + '\nManda comprovante no ticket de Compra!\n⚠️ 1 cupom por pessoa!');
  }
  if (cmd === '!cupons') {
    let lista = Object.entries(cuponsUsados).map(([uid, cod]) => '<@' + uid + '> usou ' + cod).join('\n');
    return msg.channel.send('🎟️ QUEM JÁ USOU CUPOM:\n' + (lista || 'Ninguém usou ainda'));
  }
  if (cmd === '!criarcupom') {
    let cod = (args[1] || '').toUpperCase(); let pct = parseInt(args[2]);
    if (!cod || !pct) return msg.reply('Usa: !criarcupom CODIGO 25');
    cupons[cod] = pct; return msg.channel.send('🎟️ Cupom criado! ' + cod + ' = ' + pct + '% OFF! Só sexta, sábado e domingo! Só 1 por pessoa!');
  }
  if (cmd === '!apagarcupom') {
    let cod = (args[1] || '').toUpperCase();
    if (!cupons[cod]) return msg.reply('Cupom não existe! Usa: !apagarcupom CODIGO');
    delete cupons[cod]; return msg.channel.send('🗑️ Cupom ' + cod + ' apagado! Ninguém mais consegue usar!');
  }
  if (cmd === '!cupomteste') {
    let codigo = 'TESTE' + Math.floor(Math.random() * 100);
    let pct = 10 + Math.floor(Math.random() * 16);
    cupons[codigo] = pct;
    return msg.channel.send('🎟️ CUPOM TESTE CRIADO PELO BOT!\nCódigo: **' + codigo + '** - ' + pct + '% OFF! (Teste nunca dá 100%)\nTesta: !usarcupom ' + codigo);
  }

  if (cmd === '!vender') {
    let p = produtos['conta15'];
    let embed = new EmbedBuilder().setTitle('🛒 ' + p.nome).setDescription('Valor: R$ ' + p.preco + '\nEstoque: ' + p.estoque.length + ' unidades').setColor(0x00FF00);
    let row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('comprar_conta15').setLabel('🛒 Comprar').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('feedback').setLabel('⭐ Feedbacks').setStyle(ButtonStyle.Secondary)
    );
    return msg.channel.send({ embeds: [embed], components: [row] });
  }
  if (cmd === '!entregar') {
    let comprador = msg.mentions.users.first(); if (!comprador) return msg.reply('Usa: !entregar @pessoa');
    let p = produtos['conta15'];
    let conta = p.estoque.shift();
    if (!conta) return msg.reply('Sem estoque! Adiciona mais contas no código!');
    await comprador.send('✅ Entrega Realizada!\nProduto: ' + p.nome + '\nSua conta: `' + conta + '`').catch(() => {});
    banco.lucroTotal += parseFloat(p.preco.replace(',', '.')); salvar();
    return msg.channel.send('✅ **Entrega Realizada!**\n👤 Comprador: ' + comprador.username + '\n🛒 Produto: ' + p.nome + '\n✨ Valor: R$ ' + p.preco);
  }
  if (cmd === '!vendervip') {
    let p = produtos['vip'];
    let embed = new EmbedBuilder().setTitle('🛒 ' + p.nome).setDescription('Valor: R$ ' + p.preco + '\nVantagens:\n- Canal VIP com X1 pela METADE\n- SEM TAXA! Paga R$5 leva R$10!\n- 30 dias de VIP!').setColor(0x00FFFF);
    let row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('comprar_vip').setLabel('💎 Comprar VIP - R$ 4,99').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('feedback').setLabel('⭐ Feedbacks').setStyle(ButtonStyle.Secondary)
    );
    return msg.channel.send({ embeds: [embed], components: [row] });
  }
  if (cmd === '!entregarvip') {
    let m = msg.mentions.members.first(); if (!m) return msg.reply('Usa: !entregarvip @pessoa');
    let cargoVip = msg.guild.roles.cache.find(r => r.name.toLowerCase().includes('vip'));
    if (!cargoVip) return msg.reply('Cria o cargo VIP primeiro!');
    await m.roles.add(cargoVip).catch(() => {});
    await m.send('💎 Entrega Realizada!\nVocê agora é VIP por 30 dias!\nAproveita o canal VIP sem taxa!').catch(() => {});
    banco.lucroTotal += 4.99; salvar();
    return msg.channel.send('✅ **Entrega Realizada!**\n👤 Comprador: ' + m.user.username + '\n🛒 Produto: 💎 VIP Mensal - 30 dias\n✨ Valor: R$ 4,99');
  }

  if (cmd === '!regras') return msg.channel.send('REGRAS: 1- Sem xingar 2- Sem spam 3- Sem link 4- Respeite todo mundo 5- Aposta só pra +18');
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
  if (cmd === '!comprarvip') return msg.channel.send('💎 COMPRAR VIP 💎\n\n🔥 MENSAL: R$' + PRECO_VIP + ' - 30 dias\n👑 VITALÍCIO: R$29,99 - Pra sempre + SEGURO 50% de volta se perder!\n\nVantagens:\n- Canal VIP com X1 pela METADE\n- SEM TAXA! Paga R$5 leva R$10!\n\nPra comprar:\n1- Paga o PIX: ' + CHAVE_PIX + ' (' + NOME_PIX + ')\n2- Abre ticket em Compra e manda comprovante\n3- Ganha o cargo na hora!\n\nTem cupom? Usa !usarcupom CODIGO antes de pagar! 1 por pessoa!');
  if (cmd === '!darvip') {
    let m = msg.mentions.members.first(); if (!m) return msg.reply('Usa: !darvip @pessoa');
    let cargoVip = msg.guild.roles.cache.find(r => r.name.toLowerCase().includes('vip'));
    if (!cargoVip) return msg.reply('Cria o cargo VIP primeiro!');
    await m.roles.add(cargoVip).catch(() => {});
    return msg.channel.send('💎 ' + m.user.username + ' AGORA É VIP! Bem-vindo!');
  }
  if (cmd === '!tirarvip') {
    let m = msg.mentions.members.first(); if (!m) return msg.reply('Usa: !tirarvip @pessoa');
    let cargoVip = msg.guild.roles.cache.find(r => r.name.toLowerCase().includes('vip'));
    if (cargoVip) await m.roles.remove(cargoVip).catch(() => {});
    return msg.channel.send('💎 VIP removido de ' + m.user.username);
  }
  if (cmd === '!darvitalicio') {
    let m = msg.mentions.members.first(); if (!m) return msg.reply('Usa: !darvitalicio @pessoa');
    let cargoVit = msg.guild.roles.cache.find(r => r.name.toLowerCase().includes('vitalicio'));
    if (!cargoVit) return msg.reply('Cria o cargo VIP Vitalício primeiro!');
    await m.roles.add(cargoVit).catch(() => {});
    return msg.channel.send('👑 ' + m.user.username + ' AGORA É VIP VITALÍCIO! Tem SEGURO!');
  }
  if (cmd === '!tirarvitalicio') {
    let m = msg.mentions.members.first(); if (!m) return msg.reply('Usa: !tirarvitalicio @pessoa');
    let cargoVit = msg.guild.roles.cache.find(r => r.name.toLowerCase().includes('vitalicio'));
    if (cargoVit) await m.roles.remove(cargoVit).catch(() => {});
    return msg.channel.send('👑 Vitalício removido de ' + m.user.username);
  }
  if (cmd === '!historico') { let u = msg.mentions.users.first() || msg.author; let h = getHist(u.id); return msg.channel.send('📊 HISTÓRICO DE ' + u.username + '\n✅ Vitórias: ' + h.v + '\n❌ Derrotas: ' + h.d + '\n💰 Lucro total: R$ ' + h.lucro.toFixed(2)); }
  if (cmd === '!topapostador') { let top = Object.entries(hist).sort((a, b) => b[1].lucro - a[1].lucro).slice(0, 5).map((e, i) => (i + 1) + ' - <@' + e[0] + '> Lucro: R$ ' + e[1].lucro.toFixed(2) + ' | ' + e[1].v + 'V - ' + e[1].d + 'D').join('\n'); return msg.channel.send('🏆 TOP APOSTADORES:\n' + (top || 'Ninguém apostou ainda')); }
  if (cmd === '!vencedor') {
    let win = msg.mentions.users.first(); if (!win) return msg.reply('Usa: !vencedor @quem-ganhou');
    let t = ticketsAtivos[msg.channel.id]; if (!t) return msg.reply('Usa isso dentro do ticket!');
    let hWin = getHist(win.id); hWin.v++; hWin.lucro += parseFloat(t.premio); banco.lucroTotal += parseFloat(t.taxa); salvar();
    await msg.channel.send('🏆 **' + win.username + ' GANHOU e levou R$ ' + t.premio + '!**\n💰 Taxa ART: R$ ' + t.taxa + ' (' + t.taxaPct + ')');
    delete ticketsAtivos[msg.channel.id]; salvar(); return;
  }
  if (cmd === '!reembolso') {
    let u = msg.mentions.users.first(); if (!u) return msg.reply('Usa: !reembolso @pessoa motivo');
    delete ticketsAtivos[msg.channel.id];
    return msg.channel.send('💸 REEMBOLSO pra ' + u.username + '!\nMotivo: ' + texto);
  }
  if (cmd === '!lucro') { 
    let aberto = Object.values(ticketsAtivos).reduce((s, t) => s + parseFloat(t.taxa || 0), 0); 
    return msg.channel.send('💰 Teu lucro TOTAL: R$ ' + banco.lucroTotal.toFixed(2) + '\n💰 Em tickets abertos agora: R$ ' + aberto.toFixed(2) + ' (10% de cada)'); 
  }
  if (cmd === '!id') { let meuId = args[1]; if (!meuId) return msg.reply('Usa assim: !id 123456789'); idsFF[id] = meuId; salvar(); return msg.channel.send('ID SALVO! ' + msg.author.username + ' - ID Free Fire: ' + meuId); }
  if (cmd === '!verid') { let u = msg.mentions.users.first() || msg.author; return msg.channel.send('ID de ' + u.username + ': ' + (idsFF[u.id] || 'Ainda não mandou! Digita !id SEU-ID')); }
  if (cmd === '!dono') { let dono2 = null; try { dono2 = await msg.guild.members.fetch(msg.guild.ownerId); } catch(e) {} if (!dono2) return msg.reply('Não achei o dono!'); let st = dono2.presence ? dono2.presence.status : 'offline'; return msg.channel.send('Dono: ' + dono2.user.username + ' - Status: ' + st); }
  if (cmd === '!testeticket') {
    if (ultimoTeste[id] && Date.now() - ultimoTeste[id] < 10000) return msg.reply('Calma! Espera 10 segundos!');
    ultimoTeste[id] = Date.now();
    let codigoPix = gerarPix(CHAVE_PIX, NOME_PIX, CIDADE_PIX, '0,50');
    let qrUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=' + encodeURIComponent(codigoPix);
    let calc = calcPremio('0,50', false);
    let canal = await msg.guild.channels.create({ name: 'ticket-teste-' + msg.author.username, type: 0 }).catch(() => null);
    if (canal) {
      ticketsAtivos[canal.id] = { jogadores: [id], j1: msg.author.username, j2: msg.author.username, valor: '0,50', premio: calc.premio, taxa: calc.taxa, taxaPct: calc.taxaPct, aprovados: 0 };
      let embedQR = new EmbedBuilder().setTitle('TICKET TESTE').setDescription('TESTE - Valor R$ 0,50\nPrêmio: R$ ' + calc.premio + ' | Taxa: R$ ' + calc.taxa + '\nPIX:\n' + codigoPix).setImage(qrUrl).setColor(0x00FF00);
      let rowBotoes = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('mandei_comprovante').setLabel('Mandei Comprovante').setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId('ganhei').setLabel('🏆 GANHEI').setStyle(ButtonStyle.Primary),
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
  if (cmd === '!x1emu') { await mandarPainel(msg.channel, '1x1 Emulador'); return msg.channel.send('PRONTO! Só painel 1x1 Emulador!'); }
  if (cmd === '!x1mobile') { await mandarPainel(msg.channel, '1x1 Mobile'); return msg.channel.send('PRONTO! Só painel 1x1 Mobile!'); }
  if (cmd === '!x1mobilador') { await mandarPainel(msg.channel, '1x1 Mobilador'); return msg.channel.send('PRONTO! Só painel 1x1 Mobilador!'); }
  if (cmd === '!2x2') { await mandarPainel(msg.channel, '2x2 Emulador'); return msg.channel.send('PRONTO! Só painel 2x2 Emulador!'); }
  if (cmd === '!2x2emu') { await mandarPainel(msg.channel, '2x2 Emulador'); return msg.channel.send('PRONTO! Só painel 2x2 Emulador!'); }
  if (cmd === '!2x2mobile') { await mandarPainel(msg.channel, '2x2 Mobile'); return msg.channel.send('PRONTO! Só painel 2x2 Mobile!'); }
  if (cmd === '!2x2mobilador') { await mandarPainel(msg.channel, '2x2 Mobilador'); return msg.channel.send('PRONTO! Só painel 2x2 Mobilador!'); }
  if (cmd === '!2x2misto') { await mandarPainel(msg.channel, '2x2 Misto'); return msg.channel.send('PRONTO! Só painel 2x2 Misto!'); }
  if (cmd === '!3x3') { await mandarPainel(msg.channel, '3x3 Emulador'); return msg.channel.send('PRONTO! Só painel 3x3 Emulador!'); }
  if (cmd === '!3x3emu') { await mandarPainel(msg.channel, '3x3 Emulador'); return msg.channel.send('PRONTO! Só painel 3x3 Emulador!'); }
  if (cmd === '!3x3mobile') { await mandarPainel(msg.channel, '3x3 Mobile'); return msg.channel.send('PRONTO! Só painel 3x3 Mobile!'); }
  if (cmd === '!3x3mobilador') { await mandarPainel(msg.channel, '3x3 Mobilador'); return msg.channel.send('PRONTO! Só painel 3x3 Mobilador!'); }
  if (cmd === '!3x3misto') { await mandarPainel(msg.channel, '3x3 Misto'); return msg.channel.send('PRONTO! Só painel 3x3 Misto!'); }
  if (cmd === '!4x4') { await mandarPainel(msg.channel, '4x4 Emulador'); return msg.channel.send('PRONTO! Só painel 4x4 Emulador!'); }
  if (cmd === '!4x4emu') { await mandarPainel(msg.channel, '4x4 Emulador'); return msg.channel.send('PRONTO! Só painel 4x4 Emulador!'); }
  if (cmd === '!4x4mobile') { await mandarPainel(msg.channel, '4x4 Mobile'); return msg.channel.send('PRONTO! Só painel 4x4 Mobile!'); }
  if (cmd === '!4x4mobilador') { await mandarPainel(msg.channel, '4x4 Mobilador'); return msg.channel.send('PRONTO! Só painel 4x4 Mobilador!'); }
  if (cmd === '!4x4misto') { await mandarPainel(msg.channel, '4x4 Misto'); return msg.channel.send('PRONTO! Só painel 4x4 Misto!'); }
  if (cmd === '!painelvip') { await mandarPainelVip(msg.channel, '1x1 Emulador'); return msg.channel.send('PRONTO! Painel VIP criado! Preços pela metade e SEM TAXA! 💎'); }
  if (cmd === '!painel') { let tipo = texto || '1x1 Emulador'; await mandarPainel(msg.channel, tipo); return msg.reply('Painel ' + tipo + ' criado!'); }
  if (cmd === '!painelemulador') { await mandarPainel(msg.channel, '1x1 Emulador'); await mandarPainel(msg.channel, '2x2 Emulador'); await mandarPainel(msg.channel, '3x3 Emulador'); await mandarPainel(msg.channel, '4x4 Emulador'); return msg.channel.send('PRONTO! Painéis Emulador!'); }
  if (cmd === '!painelemu') { await mandarPainel(msg.channel, '1x1 Emulador'); await mandarPainel(msg.channel, '2x2 Emulador'); await mandarPainel(msg.channel, '3x3 Emulador'); await mandarPainel(msg.channel, '4x4 Emulador'); return msg.channel.send('PRONTO! Painéis Emulador!'); }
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
  if (cmd === '!ajuda') return msg.channel.send('DONO: !painel !setupall !darvip !darvitalicio !vencedor !lucro !criarcupom CODIGO 25 !cupons !cupomteste !apagarcupom CODIGO !vender !entregar @pessoa !vendervip !entregarvip @pessoa\nEMU: !x1emu !2x2emu !3x3emu !4x4emu !painelemu\nMOBILE: !x1mobile !2x2mobile !3x3mobile !4x4mobile\nMOBILADOR: !x1mobilador !2x2mobilador !3x3mobilador !4x4mobilador\nMISTO: !2x2misto !3x3misto !4x4misto\nTODO MUNDO: !usarcupom CODIGO !comprarvip !id !historico !topapostador\nCupom auto: sexta/sab/dom 18h bot cria sozinho! 1 por pessoa!');
});

client.on('guildMemberAdd', (m) => { if (autoroleId) m.roles.add(autoroleId).catch(() => {}); });
let jaCriouHoje = '';
setInterval(() => {
  let agora = new Date();
  let dia = agora.getDay();
  let hora = agora.getHours(); let minuto = agora.getMinutes();
  let chaveDia = agora.toDateString();
  if ((dia === 5 || dia === 6 || dia === 0) && hora === 18 && minuto === 0 && jaCriouHoje !== chaveDia) {
    jaCriouHoje = chaveDia;
    let c = criarCupomAuto();
    let canal = client.channels.cache.get(CANAL_CUPOM_ID);
    if (canal) {
      if (c.pct === 100) canal.send('@everyone 🔥🔥 CUPOM RARO 100%!!! 🔥🔥\nCódigo: **' + c.codigo + '**\nVIP DE GRAÇA! Só o primeiro que usar ganha!\nCorre! Usa !usarcupom ' + c.codigo);
      else canal.send('@everyone 🎟️ CUPOM NOVO!\nCódigo: **' + c.codigo + '** - ' + c.pct + '% OFF no VIP!\nSó hoje! Só 1 por pessoa! Só os 5 primeiros!\nUsa !usarcupom ' + c.codigo);
    }
  }
}, 60 * 1000);
client.login(process.env.TOKEN);
