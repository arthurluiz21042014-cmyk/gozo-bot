const { Client, GatewayIntentBits, Partials, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildMessageReactions, GatewayIntentBits.DirectMessages],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction]
});

const PREFIX = '!';
const PIX_CHAVE = 'SEU_PIX_AQUI';
const CARGO_DONO = 'Dono';
const CARGO_VIP = 'VIP';
const CARGO_CLIENTE = 'Cliente';
const CARGO_LENDA = 'XIT Lenda';
const CARGO_INSCRITO = 'Inscrito no canal do arthur X!T';

let lucroTotal = 0, vendasTotal = 0, comprasPorUser = {};
let moedas = {}, ultimoDaily = {}, vitoriasX1 = {}, filaX1 = [];
let vipExpira = {};

function isDono(m,g){ if(!m) return false; if(g.ownerId===m.id) return true; return m.roles.cache.some(r=>r.name===CARGO_DONO); }
function isVip(m){ if(!m) return false; return m.roles.cache.some(r=>r.name===CARGO_VIP); }
function embedPix(produto, valor, usuario){
  return new EmbedBuilder().setTitle(`🛒 Pagamento - ${produto}`).setDescription(`**Valor: R$ ${valor}**\n\n**PIX:**\n\`\`\`${PIX_CHAVE}\`\`\`\n\n1. Paga o PIX\n2. Manda o comprovante no #comprovantes escrevendo: \`${produto.toLowerCase()}\`\n3. Aguarda o Dono confirmar com ✅`).setColor('#00FF00').setFooter({text:`Pedido de ${usuario}`});
}

client.once('ready', async () => {
  console.log(`Bot online como ${client.user.tag}`);
  try{
    const canal = client.channels.cache.find(c=>c.name && (c.name.includes('se-verifica-se') || c.name.includes('verificar-acesso')));
    if(canal){
      const embed = new EmbedBuilder().setTitle('✅ VERIFICAÇÃO - Mostre provas que você é inscrito no canal do Arthur X!T').setDescription('**Como verificar:**\n\n1️⃣ Se inscreve: https://www.youtube.com/@Arthurxit-yt\n2️⃣ Dá LIKE e comenta\n3️⃣ Manda o print aqui OU escreve: `Inscrito no canal do arthur X!T`\n\n⏰ **Em 5 segundos** teu cargo é liberado!\n\n❌ Problema? Clica em **Chamar ADM**!').setColor('#FF0000');
      const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('chamar_adm').setLabel('📞 Chamar ADM').setStyle(ButtonStyle.Danger));
      await canal.send({embeds:[embed], components:[row]});
    }
  }catch(e){console.log(e);}

  // ===== 📢 ANÚNCIO AUTOMÁTICO - DE 1 EM 1 HORA =====
  setInterval(async () => {
    try{
      const canalAnuncio = client.channels.cache.find(c=>c.name && (c.name.includes('vender') || c.name.includes('loja') || c.name.includes('geral') || c.name.includes('chat') || c.name.includes('anuncio')));
      if(canalAnuncio){
        const embed = new EmbedBuilder().setTitle('📢 COMPRE X1 - LOJA ABERTA!').setDescription('⚔️ **X1** por R$ 10!\n😈 **Emo** por R$ 10!\n💰 **Recarga** SEM TAXA pra VIP!\n\nDigita `!vender` pra comprar agora!\nDigita `!x1valitudo` pra jogar valendo VIP!\nDigita `!daily` pra ganhar 20 moedas grátis!').setColor('#FF0000');
        await canalAnuncio.send({embeds:[embed]});
      }
    }catch(e){console.log(e);}
  }, 60 * 60 * 1000);
});

client.on('messageCreate', async (msg) => {
  if(msg.author.bot) return;

  // ===== 🚫 ANTI-FAKE =====
  const textoLower = msg.content.toLowerCase();
  if(!isDono(msg.member, msg.guild)){
    if(textoLower.includes('discord.gg') || textoLower.includes('discord.com/invite')){
      try{ await msg.delete(); }catch(e){}
      return msg.channel.send(`🚫 ${msg.author} não pode mandar link de outro server!`).then(m=>setTimeout(()=>m.delete().catch(()=>{}),5000));
    }
    const palavroes = ['arrombado','fdp','filho da puta','vai se foder','otario'];
    if(palavroes.some(p=>textoLower.includes(p))){
      try{ await msg.delete(); }catch(e){}
      return msg.channel.send(`🚫 ${msg.author} sem palavrão!`).then(m=>setTimeout(()=>m.delete().catch(()=>{}),5000));
    }
  }

  // ===== 💰 MOEDA POR MENSAGEM =====
  if(msg.content.length > 5){ moedas[msg.author.id]=(moedas[msg.author.id]||0)+1; }

  // ===== AUTO VERIFICAR - 5 SEG =====
  if((msg.channel.name.includes('se-verifica-se') || msg.channel.name.includes('verificar-acesso')) && (msg.attachments.size>0 || msg.content.toLowerCase().includes('inscrito no canal'))){
    try{ await msg.react('✅'); }catch(e){}
    const msgEspera = await msg.reply('⏰ **ESPERA 5 SEGUNDINHOS!**');
    setTimeout(async()=>{
      const cargoInscrito = msg.guild.roles.cache.find(r=>r.name===CARGO_INSCRITO);
      if(cargoInscrito){
        await msg.member.roles.add(cargoInscrito);
        await msg.author.send(`✅ **Seu cargo de Inscrito foi concedido com sucesso!**\n\nAgora você já pode comprar X1, Emo e Recarga no servidor **X!T Arthur**!`).catch(()=>{});
        const msgOk = await msg.channel.send(`✅ ${msg.author} foi verificado! Olha teu PV!`);
        setTimeout(async()=>{ try{await msg.delete();}catch(e){} try{await msgEspera.delete();}catch(e){} try{await msgOk.delete();}catch(e){} },5000);
      }
    },5000);
    return;
  }

  if(!msg.content.startsWith(PREFIX)) return;
  const args = msg.content.slice(PREFIX.length).trim().split(/ +/);
  const cmd = args.shift().toLowerCase();
  const member = msg.member, guild = msg.guild;

  if(cmd==='ping') return msg.reply(`Pong! ${client.ws.ping}ms`);

  // ===== 🔥 X1 VALE TUDO - COMANDO NOVO =====
  if(cmd==='x1valitudo'){
    const filaNormal = filaX1.filter(f => f.modo === 'normal').length;
    const filaInfinito = filaX1.filter(f => f.modo === 'infinito').length;

    const embed = new EmbedBuilder()
      .setTitle('🔥 1x1 Mobile | VALE TUDO | R$ 50,00 ou 50 Moedas 🪙')
      .setDescription(`**Gelo Normal:**\n${filaNormal === 0 ? 'Nenhum jogador na fila' : `${filaNormal} jogador(es) na fila`}\n\n**Gelo Infinito:**\n${filaInfinito === 0 ? 'Nenhum jogador na fila' : `${filaInfinito} jogador(es) na fila`}\n\n💰 **Paga com PIX R$ 50** ou **50 Moedas**!\nUse \`!saldo\` pra ver tuas moedas!\n\n🏆 **QUEM GANHAR GANHA UM VIP DE 2 DIAS!** 👑\nO Dono confirma o vencedor com \`!vitoria @ganhador\``)
      .setColor('#FFD700');

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('x1valitudo_normal').setLabel('Gelo Normal').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('x1valitudo_infinito').setLabel('Gelo Infinito').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('x1valitudo_sair').setLabel('Sair').setStyle(ButtonStyle.Danger)
    );
    return msg.channel.send({ embeds: [embed], components: [row] });
  }

  // ===== 📢 ANÚNCIO =====
  if(cmd==='anuncio'){
    if(!isDono(member,guild)) return msg.reply('Só Dono!');
    const embed = new EmbedBuilder().setTitle('📢 COMPRE X1 - LOJA ABERTA!').setDescription('⚔️ **X1** por R$ 10!\n😈 **Emo** por R$ 10!\n💰 **Recarga** SEM TAXA pra VIP!\n\nDigita `!vender` pra comprar agora!\nDigita `!x1valitudo` pra jogar valendo VIP 2 dias!').setColor('#FF0000');
    return msg.channel.send({embeds:[embed]});
  }

  // ===== 💰 SALDO =====
  if(cmd==='saldo' || cmd==='carteira' || cmd==='moedas'){
    return msg.reply(`💰 **Seu saldo: ${moedas[msg.author.id]||0} moedas**\nManda msg pra ganhar +1!\nUse \`!daily\` pra +20 todo dia!\nUse \`!loja-moedas\` pra ver o que compra!`);
  }
  if(cmd==='loja-moedas'){
    const embed = new EmbedBuilder().setTitle('🪙 LOJA COM MOEDAS').setDescription('**50 moedas = 1 X1 Vale Tudo**\n**100 moedas = VIP 1 dia**\n\nUse `!comprar-x1-moedas`!').setColor('#FFD700');
    return msg.channel.send({embeds:[embed]});
  }
  if(cmd==='comprar-x1-moedas'){
    if((moedas[msg.author.id]||0)<50) return msg.reply(`❌ Tu tem ${moedas[msg.author.id]||0}, precisa de 50!`);
    moedas[msg.author.id]-=50;
    vitoriasX1[msg.author.id]=(vitoriasX1[msg.author.id]||0)+1;
    return msg.reply(`✅ Comprou **1 X1** com 50 moedas! Restam ${moedas[msg.author.id]}! Chama o ADM!`);
  }

  // ===== 🎁 DAILY =====
  if(cmd==='daily' || cmd==='resgate'){
    const agora = Date.now();
    const ultimo = ultimoDaily[msg.author.id]||0;
    if(agora - ultimo < 24*60*60*1000) return msg.reply(`❌ Já pegou hoje! Volta amanhã!`);
    ultimoDaily[msg.author.id]=agora;
    moedas[msg.author.id]=(moedas[msg.author.id]||0)+20;
    return msg.reply(`🎁 **Daily!** +20 moedas! Saldo: ${moedas[msg.author.id]}!`);
  }

  // ===== 🏆 RANKING + VITÓRIA = VIP 2 DIAS =====
  if(cmd==='ranking' || cmd==='top'){
    const sorted = Object.entries(vitoriasX1).sort((a,b)=>b[1]-a[1]).slice(0,5);
    if(sorted.length===0) return msg.reply('🏆 Ninguém ganhou X1 ainda!');
    let txt='🏆 **RANKING X1 VALE TUDO - TOP 5**\n\n';
    sorted.forEach(([id,qtd],i)=>{ txt+=`${['🥇','🥈','🥉','4️⃣','5️⃣'][i]} <@${id}> - ${qtd} vitórias\n`; });
    return msg.reply(txt);
  }
  if(cmd==='vitoria'){
    if(!isDono(member,guild)) return msg.reply('Só Dono!');
    const alvo = msg.mentions.members.first();
    if(!alvo) return msg.reply('Ex: `!vitoria @cara`');
    vitoriasX1[alvo.id]=(vitoriasX1[alvo.id]||0)+1;
    // 👑 GANHOU = VIP 2 DIAS
    const cargoVip = guild.roles.cache.find(r=>r.name===CARGO_VIP);
    if(cargoVip) await alvo.roles.add(cargoVip);
    vipExpira[alvo.id]=Date.now()+2*24*60*60*1000;
    // TIRA VIP DEPOIS DE 2 DIAS
    setTimeout(async()=>{
      try{
        const m = await guild.members.fetch(alvo.id);
        if(m.roles.cache.has(cargoVip.id)) await m.roles.remove(cargoVip);
        await m.send('⏰ Seu VIP de 2 dias do X1 Vale Tudo acabou!').catch(()=>{});
      }catch(e){}
    }, 2*24*60*60*1000);
    await alvo.send(`🏆 **VOCÊ GANHOU O X1 VALE TUDO!**\n\n👑 Ganhou **VIP por 2 DIAS**!\nAproveita: SEM TAXA + canal VIP!`).catch(()=>{});
    return msg.reply(`🏆 ${alvo} +1 vitória! Total: ${vitoriasX1[alvo.id]}\n👑 **Ganhou VIP de 2 dias!**`);
  }

  // ===== 🎁 SORTEIO =====
  if(cmd==='sorteio'){
    if(!isDono(member,guild)) return msg.reply('Só Dono!');
    const premio = args.join(' ') || 'VIP 2 dias';
    const embed = new EmbedBuilder().setTitle('🎁 SORTEIO!').setDescription(`**Prêmio: ${premio}**\n\nReage 🎁 pra participar!\nSorteio em 60 seg!`).setColor('#FF00FF');
    const m = await msg.channel.send({embeds:[embed]});
    await m.react('🎁');
    setTimeout(async()=>{
      const reacao = m.reactions.cache.get('🎁');
      const users = await reacao.users.fetch();
      const part = users.filter(u=>!u.bot);
      if(part.size===0) return msg.channel.send('❌ Ninguém participou!');
      const ganhador = part.random();
      msg.channel.send(`🎉 **SORTEIO!** Ganhador de **${premio}**: ${ganhador}!`);
      vitoriasX1[ganhador.id]=(vitoriasX1[ganhador.id]||0)+1;
    },60*1000);
    return;
  }

  // ===== 🎮 FILA =====
  if(cmd==='fila'){
    const sub = args[0]?.toLowerCase();
    if(sub==='sair'){ filaX1=filaX1.filter(f=>f.id!==msg.author.id); return msg.reply(`👋 Saiu! Fila: ${filaX1.length}/2`); }
    if(filaX1.some(f=>f.id===msg.author.id)) return msg.reply(`Já tá na fila! ${filaX1.length}/2`);
    filaX1.push({id: msg.author.id, modo: 'normal'});
    if(filaX1.length>=2){ const p1=filaX1.shift(), p2=filaX1.shift(); return msg.channel.send(`🎮 **X1 VALE TUDO FORMADO!**\n<@${p1.id}> VS <@${p2.id}>\n🏆 Quem ganhar ganha VIP 2 dias!`); }
    return msg.reply(`✅ Entrou! Fila: ${filaX1.length}/2 - Esperando mais 1!`);
  }
  if(cmd==='ver-fila') return msg.reply(`🎮 Fila Vale Tudo: ${filaX1.length}/2 - ${filaX1.map(f=>`<@${f.id}>`).join(' vs ')||'vazia'}`);

  // ===== 📊 PAINEL =====
  if(cmd==='painel' || cmd==='vendas' || cmd==='lucro'){
    if(!isDono(member,guild)) return msg.reply('Só Dono!');
    return msg.reply(`📊 **PAINEL**\n\n💰 Lucro: R$ ${lucroTotal.toFixed(2)}\n📦 Vendas: ${vendasTotal}\n🎮 Fila: ${filaX1.length} esperando\n🪙 Moedas: ${Object.values(moedas).reduce((a,b)=>a+b,0)}\n🏆 Vitórias: ${Object.values(vitoriasX1).reduce((a,b)=>a+b,0)}`);
  }

  // ===== ⏰ LEMBRETE VIP =====
  if(cmd==='lembrete-vip'){
    if(!isDono(member,guild)) return msg.reply('Só Dono!');
    const alvo = msg.mentions.members.first();
    if(!alvo) return msg.reply('Ex: `!lembrete-vip @cara`');
    await alvo.send(`⏰ **Seu VIP vai vencer!** Renova com \`!vendervip\`! R$ 4,99!`).catch(()=>{});
    return msg.reply(`✅ Lembrete enviado pra ${alvo}!`);
  }

  // ===== 🧪 TESTES =====
  if(cmd==='teste-verificar'){
    await msg.react('✅');
    const msgEsperaTeste = await msg.reply('🧪 TESTE! ESPERA 5 SEGUNDINHOS!');
    setTimeout(async()=>{
      const cargoInscrito = guild.roles.cache.find(r=>r.name===CARGO_INSCRITO);
      if(cargoInscrito){
        await member.roles.add(cargoInscrito);
        await msg.author.send(`✅ **Seu cargo de Inscrito foi concedido com sucesso!**`).catch(()=>{});
        const msgOkTeste = await msg.channel.send(`✅ TESTE OK! Ganhou cargo **${CARGO_INSCRITO}**!`);
        setTimeout(async()=>{ try{await msg.delete();}catch(e){} try{await msgEsperaTeste.delete();}catch(e){} try{await msgOkTeste.delete();}catch(e){} },5000);
      } else await msg.channel.send(`⚠️ TESTE FALHOU! Cria o cargo **${CARGO_INSCRITO}**!`);
    },5000);
    return;
  }
  if(cmd==='teste-sorteio'){
    const m = await msg.channel.send('🧪 **TESTE SORTEIO!** Reage 🎁 em 10 seg!');
    await m.react('🎁');
    setTimeout(async()=>{
      const reacao = m.reactions.cache.get('🎁');
      const users = await reacao.users.fetch();
      const part = users.filter(u=>!u.bot);
      if(part.size===0) return msg.channel.send('🧪 Ninguém reagiu!');
      const ganhador = part.random();
      msg.channel.send(`🧪 **TESTE SORTEIO OK!** Ganhador: ${ganhador}!`);
    },10000);
    return;
  }
  if(cmd==='teste-daily'){ moedas[msg.author.id]=(moedas[msg.author.id]||0)+20; return msg.reply(`🧪 **TESTE DAILY OK!** +20! Saldo: ${moedas[msg.author.id]}`); }
  if(cmd==='teste-moedas'){ moedas[msg.author.id]=(moedas[msg.author.id]||0)+100; return msg.reply(`🧪 **TESTE MOEDAS OK!** +100! Saldo: ${moedas[msg.author.id]}`); }
  if(cmd==='teste-fila'){ filaX1=[{id: msg.author.id, modo: 'normal'},{id:'123456', modo:'normal'}]; return msg.reply(`🧪 **TESTE FILA OK!** Fila simulada!`); }
  if(cmd==='teste-vip-lembrete'){ await msg.author.send(`⏰ **TESTE: Seu VIP vai vencer!** Renova! R$ 4,99!`).catch(()=>{}); return msg.reply('🧪 **TESTE VIP OK!** Olha teu PV!'); }
  if(cmd==='teste-x1'){ if(!isDono(member,guild)) return msg.reply('Só Dono!'); const cc=guild.roles.cache.find(r=>r.name===CARGO_CLIENTE); if(cc) await member.roles.add(cc); comprasPorUser[msg.author.id]=(comprasPorUser[msg.author.id]||0)+1; return msg.reply(`🧪 **TESTE X1 OK!** Ganhou Cliente!`); }
  if(cmd==='teste-antifake'){ return msg.reply(`🧪 **TESTE ANTI-FAKE:** Manda discord.gg que o bot apaga!`); }
  if(cmd==='teste-painel'){ return msg.reply(`🧪 **TESTE PAINEL:** Lucro R$ ${lucroTotal.toFixed(2)} | Vendas ${vendasTotal} | Tuas moedas ${moedas[msg.author.id]||0}`); }
  if(cmd==='teste-anuncio'){ const embed=new EmbedBuilder().setTitle('📢 TESTE ANÚNCIO!').setDescription('Se apareceu, o anúncio automático vai funcionar!').setColor('#FF0000'); return msg.channel.send({embeds:[embed]}); }

  // ===== LOJA =====
  if(cmd==='verificar'){
    const embed = new EmbedBuilder().setTitle('✅ VERIFICAÇÃO - Mostre provas que você é inscrito no canal do Arthur X!T').setDescription('1️⃣ Se inscreve: https://www.youtube.com/@Arthurxit-yt\n2️⃣ LIKE e comenta\n3️⃣ Manda print OU escreve: `Inscrito no canal do arthur X!T`').setColor('#FF0000');
    const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('chamar_adm').setLabel('📞 Chamar ADM').setStyle(ButtonStyle.Danger));
    return msg.channel.send({embeds:[embed], components:[row]});
  }
  if(cmd==='vender'){
    const vip = isVip(member);
    const embed = new EmbedBuilder().setTitle('🛒 LOJA XIT ARTHUR').setDescription(vip?'Você é VIP! 💎':'Compre X1, Emo e Recarga!').addFields({name:'⚔️ X1', value:'R$ 5, R$ 10, R$ 20, R$ 50', inline:true},{name:'😈 Emo', value:'R$ 5, R$ 10, R$ 20', inline:true},{name:'💰 Recarga', value:vip?'SEM TAXA! Paga R$ 5 leva R$ 10!':'R$ 5, R$ 10, R$ 20, R$ 50', inline:false},{name:'🏷️ Cargos', value:'🛒 Cliente = 1 compra\n👑 XIT Lenda = 5 compras\n💎 VIP = R$ 4,99 - SEM TAXA!', inline:false}).setColor(vip?'#FFD700':'#0099FF');
    const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('buy_x1').setLabel('Comprar X1').setStyle(ButtonStyle.Primary), new ButtonBuilder().setCustomId('buy_emo').setLabel('Comprar Emo').setStyle(ButtonStyle.Danger), new ButtonBuilder().setCustomId('buy_recarga').setLabel('Comprar Recarga').setStyle(ButtonStyle.Success));
    return msg.channel.send({embeds:[embed], components:[row]});
  }
  if(cmd==='vendervip'){
    const embed = new EmbedBuilder().setTitle('💎 VIP Mensal - 30 dias').setDescription('**Valor: R$ 4,99**\n\n- Canal VIP!\n- SEM TAXA!\n- Prioridade!').setColor('#FFD700');
    const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('buy_vip').setLabel('Comprar VIP - R$ 4,99').setStyle(ButtonStyle.Success));
    return msg.channel.send({embeds:[embed], components:[row]});
  }
  if(cmd==='apostas'){
    const vip = isVip(member);
    const embed = new EmbedBuilder().setTitle('🎲 Apostas ART - Taxa 10%').setDescription(`🧊 Gelo Normal\n♾️ Gelo Infinito\n\nTaxa: ${vip?'SEM TAXA (VIP) 💎':'10%'}`).setColor('#00FFFF');
    const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('aposta_gelo_normal').setLabel('🧊 Gelo Normal').setStyle(ButtonStyle.Primary), new ButtonBuilder().setCustomId('aposta_gelo_infinito').setLabel('♾️ Gelo Infinito').setStyle(ButtonStyle.Danger), new ButtonBuilder().setCustomId('aposta_sair').setLabel('Sair').setStyle(ButtonStyle.Secondary));
    return msg.channel.send({embeds:[embed], components:[row]});
  }
  if(cmd==='ticket'){
    const embed = new EmbedBuilder().setTitle('🎫 Abrir Ticket').setDescription('Clica pra abrir atendimento privado!').setColor('#00FFFF');
    const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('abrir_ticket').setLabel('🎫 Abrir Ticket').setStyle(ButtonStyle.Primary));
    return msg.channel.send({embeds:[embed], components:[row]});
  }
  if(cmd==='entregarvip'){
    if(!isDono(member,guild)) return msg.reply('Só Dono!');
    const alvo = msg.mentions.members.first();
    if(!alvo) return msg.reply('Ex: `!entregarvip @cara`');
    const cargo = guild.roles.cache.find(r=>r.name===CARGO_VIP);
    if(cargo) await alvo.roles.add(cargo);
    const cargoCliente = guild.roles.cache.find(r=>r.name===CARGO_CLIENTE);
    if(cargoCliente) await alvo.roles.add(cargoCliente);
    vipExpira[alvo.id]=Date.now()+30*24*60*60*1000;
    lucroTotal+=4.99; vendasTotal++;
    msg.channel.send(`✅ VIP + Cliente entregue pra ${alvo}!`);
    alvo.send('✅ Você virou VIP por 30 dias + Cliente!').catch(()=>{});
    return;
  }
  if(cmd==='darlenda'){
    if(!isDono(member,guild)) return msg.reply('Só Dono!');
    const alvo = msg.mentions.members.first();
    if(!alvo) return msg.reply('Ex: `!darlenda @cara`');
    const cargo = guild.roles.cache.find(r=>r.name===CARGO_LENDA);
    if(!cargo) return msg.reply('Cria o cargo XIT Lenda!');
    await alvo.roles.add(cargo);
    return msg.channel.send(`👑 ${alvo} virou **XIT Lenda**!`);
  }
  if(cmd==='meuscargos'){
    const qtd = comprasPorUser[msg.author.id]||0;
    return msg.reply(`Seus cargos: ${member.roles.cache.map(r=>r.name).join(', ')}\n🛒 Compras: ${qtd}\n🪙 Moedas: ${moedas[msg.author.id]||0}\n🏆 Vitórias: ${vitoriasX1[msg.author.id]||0}`);
  }
});

// ===== BOTÕES =====
client.on('interactionCreate', async (i) => {
  if(!i.isButton()) return;

  // 🔥 BOTÕES DO X1 VALE TUDO
  if(i.customId==='x1valitudo_normal' || i.customId==='x1valitudo_infinito' || i.customId==='x1valitudo_sair'){
    await i.deferReply({ephemeral:true});
    if(i.customId==='x1valitudo_sair'){
      filaX1 = filaX1.filter(f=>f.id!==i.user.id);
      return i.editReply('👋 Saiu da fila do X1 Vale Tudo!');
    }
    const modo = i.customId==='x1valitudo_normal' ? 'normal' : 'infinito';
    const nomeModo = modo==='normal' ? 'Gelo Normal' : 'Gelo Infinito';
    if((moedas[i.user.id]||0) < 50){
      return i.editReply(`❌ Tu tem ${moedas[i.user.id]||0} moedas, precisa de 50!\nManda msg pra ganhar +1, ou usa \`!daily\` pra +20!\nOu paga R$ 50 no PIX: \`${PIX_CHAVE}\``);
    }
    moedas[i.user.id]-=50;
    filaX1.push({id: i.user.id, modo});
    const naFila = filaX1.filter(f=>f.modo===modo);
    if(naFila.length>=2){
      const p1 = filaX1.find(f=>f.modo===modo);
      filaX1 = filaX1.filter(f=>f.modo!==modo);
      await i.channel.send(`🎮 **1x1 VALE TUDO FORMADO - ${nomeModo}!**\n<@${p1.id}> VS <@${i.user.id}>\n🏆 **QUEM GANHAR GANHA UM VIP DE 2 DIAS!** 👑`);
      return i.editReply(`✅ Pagou 50 moedas! X1 formado! Restam ${moedas[i.user.id]} moedas!`);
    }
    return i.editReply(`✅ Pagou 50 moedas! Entrou na fila **${nomeModo}**! Restam ${moedas[i.user.id]} moedas! Esperando mais 1 jogador...`);
  }

  if(i.customId==='chamar_adm'){
    await i.deferReply({ephemeral:true});
    const dono = i.guild.roles.cache.find(r=>r.name===CARGO_DONO);
    await i.channel.send(`📞 ${dono?`<@&${dono.id}>`:'@Dono'}! O ${i.user} precisa de ajuda!`);
    return i.editReply('✅ **ADM chamado!**');
  }
  if(i.customId==='abrir_ticket'){
    await i.deferReply({ephemeral:true});
    const canal = await i.guild.channels.create({name:`ticket-${i.user.username}`, type:0, permissionOverwrites:[{id:i.guild.id, deny:['ViewChannel']},{id:i.user.id, allow:['ViewChannel','SendMessages','ReadMessageHistory']},{id:i.client.user.id, allow:['ViewChannel','SendMessages']}]});
    await canal.send(`👋 ${i.user} abriu o ticket!`);
    return i.editReply(`✅ Teu ticket: ${canal}`);
  }
  if(i.customId==='aposta_gelo_normal' || i.customId==='aposta_gelo_infinito' || i.customId==='aposta_sair'){
    await i.deferReply({ephemeral:true});
    if(i.customId==='aposta_sair') return i.editReply('👋 Saiu das apostas!');
    const vip = isVip(i.member);
    const modo = i.customId==='aposta_gelo_normal'?'Gelo Normal':'Gelo Infinito';
    return i.editReply({embeds:[new EmbedBuilder().setTitle(`🧊 Aposta - ${modo}`).setDescription(`Taxa: ${vip?'SEM TAXA (VIP)':'Taxa 10%'}\n\n**PIX:**\n\`\`\`${PIX_CHAVE}\`\`\``).setColor('#00FFFF')]});
  }
  const vip = isVip(i.member);
  if(i.customId==='buy_vip') await i.reply({embeds:[embedPix('VIP','4,99',i.user.username)], ephemeral:true});
  if(i.customId==='buy_x1') await i.reply({embeds:[embedPix('X1','10,00',i.user.username)], ephemeral:true});
  if(i.customId==='buy_emo') await i.reply({embeds:[embedPix('EMO','10,00',i.user.username)], ephemeral:true});
  if(i.customId==='buy_recarga') await i.reply({embeds:[embedPix('RECARGA', vip?'5,00 leva 10,00 (SEM TAXA)':'5,00 leva 4,50', i.user.username)], ephemeral:true});
});

// ===== ✅ MANUAL =====
client.on('messageReactionAdd', async (reaction, user) => {
  try{
    if(reaction.partial) await reaction.fetch();
    if(user.bot) return;
    if(reaction.emoji.name!=='✅') return;
    const msg = reaction.message;
    if(!msg.guild) return;
    const guild = msg.guild;
    const quemReagiu = await guild.members.fetch(user.id);
    if(!isDono(quemReagiu, guild)) return;
    if(msg.author.bot) return;
    const autor = await guild.members.fetch(msg.author.id);
    const texto = (msg.content||'').toLowerCase();
    let produto='', cargoNome=null, valorLucro=0;
    if(texto.includes('vip')){ produto='VIP Mensal'; cargoNome=CARGO_VIP; valorLucro=4.99; }
    else if(texto.includes('aposta')){ produto='Aposta'; valorLucro=10; }
    else if(texto.includes('x1')){ produto='X1'; valorLucro=10; }
    else if(texto.includes('emo')){ produto='Emo'; valorLucro=10; }
    else if(texto.includes('recarga')){ produto='Recarga'; valorLucro=10; }
    else return;
    if(cargoNome){ const c = guild.roles.cache.find(r=>r.name===cargoNome); if(c) await autor.roles.add(c); }
    const cargoCliente = guild.roles.cache.find(r=>r.name===CARGO_CLIENTE);
    if(cargoCliente) await autor.roles.add(cargoCliente);
    comprasPorUser[autor.id]=(comprasPorUser[autor.id]||0)+1;
    let virouLenda=false;
    if(comprasPorUser[autor.id]>=5){ const cl = guild.roles.cache.find(r=>r.name===CARGO_LENDA); if(cl && !autor.roles.cache.has(cl.id)){ await autor.roles.add(cl); virouLenda=true; } }
    lucroTotal+=valorLucro; vendasTotal++;
    await msg.reply(`✅ Pagamento confirmado! **${produto}** entregue pra ${autor}!${virouLenda?' 👑 Virou XIT LENDA!':''}`);
  }catch(e){console.log(e);}
});
client.on('messageReactionAdd', async (reaction, user) => {
  try{
    if(reaction.partial) await reaction.fetch();
    if(user.bot) return;
    if(reaction.emoji.name!=='❌') return;
    const msg = reaction.message;
    if(!msg.guild) return;
    const quemReagiu = await msg.guild.members.fetch(user.id);
    if(!isDono(quemReagiu, msg.guild)) return;
    await msg.reply(`❌ Pagamento negado pra ${msg.author}.`);
  }catch(e){console.log(e);}
});

client.login(process.env.TOKEN);
