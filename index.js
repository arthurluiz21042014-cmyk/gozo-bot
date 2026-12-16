// X!T ARTHUR BOT - index.js - SÓ ADM + PROTEÇÃO + MEME COM TEXTO DENTRO DA IMAGEM!
const { Client, GatewayIntentBits, ChannelType, PermissionsBitField, EmbedBuilder } = require('discord.js');
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildPresences] });

const PREFIX = '!';
let historico = [];
let saldos = {};
let afks = {};
let casados = {};
const spamMap = new Map();

const piadas = ["Por que o frango atravessou a rua? Pra ir pro X1!", "O que o Free Fire disse pro outro? Bora X1 valendo 50!", "Qual é o melhor jogador? Arthur, óbvio!"];
const cantadas = ["Tu não é X1, mas eu quero jogar contigo pra sempre.", "Se tu fosse diamante, eu gastava tudo em tu.", "Meu amor por tu é maior que meu K/D."];
// MEME COM TEXTO DENTRO DA IMAGEM! A FRASE JÁ VEM ESCRITA NO MEME!
const memes = [
  "https://api.memegen.link/images/drake/Nao_vou_apostar/Vou_apostar_50.png",
  "https://api.memegen.link/images/drake/Vou_dormir_cedo/Vou_jogar_ate_3h.png",
  "https://api.memegen.link/images/drake/Vou_apostar_so_10/Vou_apostar_50.png",
  "https://api.memegen.link/images/distracted/Jogar_de_boa/Rushar_em_todo_mundo.png",
  "https://api.memegen.link/images/distracted/Estudar/Jogar_X1.png",
  "https://api.memegen.link/images/two-buttons/Apostar_10/Apostar_50.png",
  "https://api.memegen.link/images/two-buttons/Dormir/Jogar_mais_um_X1.png",
  "https://api.memegen.link/images/buzz/Eu_no_X1/Eu_no_X1/7x0_sem_suor.png",
  "https://api.memegen.link/images/buzz/Perdi_o_X1/Foi_lag.png",
  "https://api.memegen.link/images/doge/Eu_sou_bom/Eu_perdi_de_7x0.png",
  "https://api.memegen.link/images/this-is-fine/Perdi_50_reais/Ta_tudo_bem.png",
  "https://api.memegen.link/images/this-is-fine/Internet_caiu_no_X1/Ta_tudo_bem.png",
  "https://api.memegen.link/images/gru/Eu_vou_apostar_so_10/Eu_apostei_50/Eu_perdi_tudo.png",
  "https://api.memegen.link/images/gru/Vou_dormir/Vou_jogar_mais_10_X1/Vou_dormir_3h.png",
  "https://api.memegen.link/images/pikachu/Eu_falando_que_sou_bom/Eu_perdendo_de_7x1.png",
  "https://api.memegen.link/images/spiderman/Eu_e_meu_amigo/Morrendo_primeiro_no_X1.png",
  "https://api.memegen.link/images/facepalm/Eu_morrendo_pro_bot/Que_vergonha.png",
  "https://api.memegen.link/images/cryingfloor/Eu_perdi_50_reais_no_X1/Chorando.png",
  "https://api.memegen.link/images/success/Eu_ganhei_o_X1/Sou_o_rei_do_XT.png",
  "https://api.memegen.link/images/rollsafe/Nao_posso_perder_o_X1/Se_eu_nao_jogar_eu_nao_perco.png"
];
const falas = [
  "FALA GALERA DO X!T! Bora pro X1 valendo 50?",
  "ALÔ ALÔ! Quem quer apostar no X1 hoje?",
  "X!T ARTHUR É O MELHOR SERVER!",
  "Bora jogar? Tô esperando no X1!",
  "FALA MEU POVO! Hoje tem X1, tem aposta, tem tudo!",
  "QUEM É O DONO DESSE SERVER? É O ARTHUR!",
  "QUEM VAI PERDER O X1 HOJE? KKKKK",
  "APOSENTA ESSE CELULAR E VEM PRO X1!",
  "SÓ OS BRABOS FICAM NO X!T!",
  "BORA APOSTAR? R$10, R$20 OU R$50?",
  "SE TU TEM MEDO, NEM ENTRA NO X1!",
  "HOJE TEM SORTEIO! QUEM VAI GANHAR?",
  "CHAMA TODO MUNDO PRO X!T!",
  "ESSE SERVER É MEU, É DO ARTHUR!",
  "QUEM É MOBILADOR LEVANTA A MÃO!",
  "EMULADOR TAMBÉM PODE! BORA!",
  "VOU ZERAR TODO MUNDO NO X1!",
  "MANDA O COMPROVANTE NO TICKET!",
  "QUEM NÃO PAGA, NÃO JOGA!",
  "X!T ARTHUR, O SERVER MAIS BRABO DO DISCORD!"
];

client.once('ready', () => console.log(`✅ Bot online: ${client.user.tag}`));
function saldo(id){ if(!saldos[id]) saldos[id]=100; return saldos[id]; }

client.on('messageCreate', async (msg) => {
  if (msg.author.bot) return;
  if (afks[msg.author.id]) { delete afks[msg.author.id]; msg.reply('👋 Voltou do AFK!'); }

  // 🛡️ PROTEÇÃO - SÓ APAGA DISCORD.GG
  if (!msg.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
    if (msg.content.includes('discord.gg') || msg.content.includes('discord.com/invite')) {
      await msg.delete().catch(()=>{});
      return msg.channel.send(`❌ ${msg.author}, **proibido mandar link aqui!**`).then(m=>setTimeout(()=>m.delete().catch(()=>{}),5000));
    }
    const palavroes = ['fdp','vsf','krl','porra','caralho','merda','otario','idiota','bosta','arrombado'];
    const texto = msg.content.toLowerCase();
    if (palavroes.some(p => texto.includes(p))) {
      await msg.delete().catch(()=>{});
      return msg.channel.send(`⚠️ ${msg.author}, **sem xingar aqui!** Respeita o server X!T!`).then(m=>setTimeout(()=>m.delete().catch(()=>{}),5000));
    }
    const agora = Date.now();
    const dados = spamMap.get(msg.author.id) || { count: 0, time: agora };
    if (agora - dados.time < 5000) {
      dados.count++;
      if (dados.count >= 5) {
        spamMap.delete(msg.author.id);
        await msg.delete().catch(()=>{});
        return msg.channel.send(`🚨 ${msg.author}, **para de floodar!** Calma aí!`).then(m=>setTimeout(()=>m.delete().catch(()=>{}),5000));
      }
    } else { dados.count = 1; dados.time = agora; }
    spamMap.set(msg.author.id, dados);
  }

  if (!msg.content.startsWith(PREFIX)) return;
  const args = msg.content.slice(1).trim().split(/ +/);
  const cmd = args.shift().toLowerCase();
  const user = msg.mentions.users.first();
  const target = user || msg.author;

  // 🔒 SÓ ADM USA O BOT
  if (!msg.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
    return msg.reply('❌ **Só ADM pode usar o bot!**');
  }

  // AJUDA BONITA - EMBED
  if (cmd === 'ajuda' || cmd === 'help') {
    const embed = new EmbedBuilder()
      .setColor('#FF0000')
      .setTitle('📋 AJUDA - X!T ARTHUR')
      .setDescription('Prefixo: `!` | Dono: Arthur\nUsa os comandos abaixo!')
      .setThumbnail(msg.guild.iconURL({ size: 512 }))
      .addFields(
        { name: '📜 GERAL', value: '`!regras` `!ping` `!avatar` `!userinfo` `!id` `!bot` `!invite` `!report`', inline: false },
        { name: '🎲 DIVERSÃO', value: '`!piada` `!dado` `!moeda` `!ball` `!meme` `!cantada` `!sorte` `!roleta` `!duelo` `!sorteio` `!enquete`', inline: false },
        { name: '💘 INTERAÇÃO', value: '`!abraco` `!tapa` `!beijo` `!ship` `!crush` `!casar` `!divorcio`', inline: false },
        { name: '💰 ECONOMIA', value: '`!rep` `!afk` `!saldo` `!daily` `!loja` `!comprar` `!apostar` `!top` `!perfil` `!rank` `!level`', inline: false },
        { name: '⚔️ X1 - X4', value: '`!x1` `!x1mobile` `!x1mobilador` `!x1emulador`\n`!x2` `!x2mobile` `!x2mobilador` `!x2misto` `!x2emulador`\n`!x3` `!x3mobile` `!x3mobilador` `!x3misto` `!x3emulador`\n`!x4` `!x4mobile` `!x4mobilador` `!x4misto` `!x4emulador`', inline: false },
        { name: '💸 APOSTAS', value: '`!historico` `!topapostador` `!vencedor` `!reembolso` `!lucro`', inline: false },
        { name: '🛡️ PROTEÇÃO', value: '`!antilink` `!antixinga` `!antispam`', inline: false },
        { name: '🛠️ ADM / PAINEL', value: '`!limpar` `!fala` `!anuncio` `!ban` `!kick` `!mute` `!darcargo` `!tirarcargo` `!autorole` `!ticket` `!fechar` `!welcome` `!sugestao` `!setupall`\n`!painel x1` `!painel loja` `!painelemulador` `!painelmobile` `!painelmobilador` `!painelmisto`', inline: false },
      )
      .setFooter({ text: 'X!T ARTHUR • Loja Oficial • SÓ ADM • PROTEGIDO' })
      .setTimestamp();
    return msg.reply({ embeds: [embed] });
  }

  // PROTEÇÃO - COMANDOS
  if (cmd === 'antilink') return msg.reply(`🛡️ Anti-link: **ON** - Ninguém pode mandar link, só ADM!`);
  if (cmd === 'antixinga') return msg.reply(`🛡️ Anti-xingamento: **ON** - Bot apaga palavrão sozinho!`);
  if (cmd === 'antispam') return msg.reply(`🛡️ Anti-spam: **ON** - Quem floodar toma aviso!`);

  // GERAIS
  if (cmd === 'ping') return msg.reply(`🏓 Pong! ${client.ws.ping}ms`);
  if (cmd === 'regras') {
    const embed = new EmbedBuilder()
      .setColor('#FF0000')
      .setTitle('📜 REGRAS X!T - LEIA TUDO!')
      .setDescription('**QUEM NÃO SEGUIR, TOMA BAN!**\n\n**1.** 🚫 **SEM XINGAR ADM**\nRespeita quem tá trabalhando!\n\n**2.** 🚫 **SEM VAZAR APOSTA**\nVazou = Ban na hora!\n\n**3.** 💰 **PAGUE ANTES DE JOGAR**\nSem comprovante, sem X1!\n\n**4.** 🧾 **COMPROVANTE NO TICKET**\nManda o print no ticket, não no chat!\n\n**5.** 🚫 **SEM HACK / TRAPAÇA**\nPegou hack = Ban permanente!\n\n**6.** 🚫 **SEM LINK DE OUTRO SERVER**\nBot apaga na hora!\n\n**7.** 🤝 **RESPEITA TODO MUNDO**\nSem racismo, sem preconceito!\n\n**8.** 📩 **DÚVIDA? ABRE TICKET**\nUsa `!ticket` e fala com ADM!')
      .setThumbnail(msg.guild.iconURL({ size: 512 }))
      .setFooter({ text: 'X!T ARTHUR • Ao entrar, você aceita as regras!' })
      .setTimestamp();
    return msg.reply({ embeds: [embed] });
  }
  if (cmd === 'avatar') return msg.reply(target.displayAvatarURL({ size: 512 }));
  if (cmd === 'userinfo') return msg.reply(`👤 **${target.tag}**\nID: ${target.id}\nConta criada: ${target.createdAt.toLocaleDateString('pt-BR')}`);
  if (cmd === 'id') return msg.reply(`🆔 Seu ID: ${msg.author.id} | Server: ${msg.guild.id}`);
  if (cmd === 'bot') return msg.reply(`🤖 **X!T BOT** | Prefixo: ! | Usa !ajuda`);
  if (cmd === 'invite') return msg.reply(`🔗 Link: https://discord.gg/SEU-LINK`);
  if (cmd === 'info') return msg.reply(`ℹ️ **${msg.guild.name}** | Membros: ${msg.guild.memberCount}`);

  // DIVERSÃO - MEME COM TEXTO DENTRO!
  if (cmd === 'piada') return msg.reply(`😂 ${piadas[Math.floor(Math.random()*piadas.length)]}`);
  if (cmd === 'dado') return msg.reply(`🎲 Tu tirou: **${Math.floor(Math.random()*6)+1}**`);
  if (cmd === 'moeda') return msg.reply(`🪙 Caiu: **${Math.random()>0.5?'Cara':'Coroa'}**`);
  if (cmd === 'ball') return msg.reply(`🎱 ${['Sim!','Não!','Talvez...','Com certeza!','Nem sonhando!'][Math.floor(Math.random()*5)]} - ${args.join(' ')}`);
  if (cmd === 'meme') {
    const m = memes[Math.floor(Math.random()*memes.length)];
    // Sem texto em cima! O texto já tá DENTRO da imagem!
    return msg.reply(`🇧🇷 **MEME BRASILEIRO - X!T**\n${m}`);
  }
  if (cmd === 'cantada') return msg.reply(`😍 ${cantadas[Math.floor(Math.random()*cantadas.length)]}`);
  if (cmd === 'sorte') return msg.reply(`🍀 Sua sorte hoje: **${Math.floor(Math.random()*101)}%**`);
  if (cmd === 'roleta') return msg.reply(Math.random()>0.5?`💀 ${msg.author} MORREU na roleta!`:`😎 ${msg.author} sobreviveu!`);
  if (cmd === 'duelo') { if(!user) return msg.reply('Marca alguém: !duelo @pessoa'); return msg.reply(`⚔️ **DUELO:** ${msg.author} VS ${user} - Vencedor: ${Math.random()>0.5?msg.author:user} 🏆`); }
  if (cmd === 'sorteio') return msg.reply(`🎉 **SORTEIO:** ${args.join(' ')||'Prêmio'} - Participa reagindo!`);
  if (cmd === 'enquete') return msg.reply(`📊 **ENQUETE:** ${args.join(' ')||'Pergunta?'}\n✅ Sim | ❌ Não`);
  if (cmd === 'abraco') { if(!user) return msg.reply('Marca alguém: !abraco @pessoa'); return msg.reply(`🤗 ${msg.author} abraçou ${user}!`); }
  if (cmd === 'tapa') { if(!user) return msg.reply('Marca alguém: !tapa @pessoa'); return msg.reply(`👋 ${msg.author} deu um tapa em ${user}!`); }
  if (cmd === 'beijo') { if(!user) return msg.reply('Marca alguém: !beijo @pessoa'); return msg.reply(`😘 ${msg.author} beijou ${user}!`); }
  if (cmd === 'ship') { if(!user) return msg.reply('Marca alguém: !ship @pessoa'); return msg.reply(`💘 **SHIP:** ${msg.author} + ${user} = **${Math.floor(Math.random()*101)}%**!`); }
  if (cmd === 'crush') { if(!user) return msg.reply('Marca teu crush: !crush @pessoa'); return msg.reply(`💌 ${msg.author} tem crush em ${user}! 😳`); }
  if (cmd === 'casar') { if(!user) return msg.reply('Marca alguém: !casar @pessoa'); casados[msg.author.id]=user.id; return msg.reply(`💍 ${msg.author} e ${user} agora estão CASADOS!`); }
  if (cmd === 'divorcio') { delete casados[msg.author.id]; return msg.reply(`💔 ${msg.author} se divorciou!`); }

  // ECONOMIA
  if (cmd === 'rep') { if(!user) return msg.reply('Marca alguém: !rep @pessoa'); return msg.reply(`⭐ ${msg.author} deu +1 rep pra ${user}!`); }
  if (cmd === 'afk') { afks[msg.author.id]=args.join(' ')||'AFK'; return msg.reply(`💤 ${msg.author} está AFK: ${afks[msg.author.id]}`); }
  if (cmd === 'saldo') return msg.reply(`💰 Seu saldo: **${saldo(msg.author.id)} coins**`);
  if (cmd === 'daily') { saldos[msg.author.id]=saldo(msg.author.id)+100; return msg.reply(`🎁 Daily! +100 coins! Saldo: ${saldos[msg.author.id]}`); }
  if (cmd === 'loja') return msg.reply(`🛒 **LOJA X!T**\n👑 VIP R$15/mês\n🔥 X1 - R$10/20/50\n💎 Diamantes / Passe Booyah\n📩 !ticket pra comprar | !comprar vip`);
  if (cmd === 'comprar') return msg.reply(`🛒 Tu quer comprar: ${args.join(' ')||'nada'} - Abre ticket: !ticket`);
  if (cmd === 'apostar') { const v=parseInt(args[0])||10; saldos[msg.author.id]=saldo(msg.author.id)-v; if(Math.random()>0.5){ saldos[msg.author.id]+=v*2; return msg.reply(`🎉 GANHOU! +${v*2} coins! Saldo: ${saldos[msg.author.id]}`);} return msg.reply(`💀 PERDEU ${v} coins! Saldo: ${saldos[msg.author.id]}`); }
  if (cmd === 'top') return msg.reply(`🏆 **TOP:** 1. ${msg.author} - ${saldo(msg.author.id)} coins`);
  if (cmd === 'perfil') return msg.reply(`👤 **PERFIL ${target.tag}**\n💰 Saldo: ${saldo(target.id)} coins\n💍 Casado com: ${casados[target.id]?`<@${casados[target.id]}>`:'Solteiro(a)'}`);
  if (cmd === 'rank' || cmd === 'level') return msg.reply(`📈 **LEVEL ${target.tag}:** Level ${Math.floor(saldo(target.id)/100)+1} | Coins: ${saldo(target.id)}`);

  // APOSTAS
  if (cmd === 'historico') return msg.reply(`📜 **HISTÓRICO:**\n${historico.length?historico.join('\n'):'Nenhuma aposta ainda.'}`);
  if (cmd === 'topapostador') return msg.reply(`🏆 **TOP APOSTADOR:** Ninguém ainda`);
  if (cmd === 'vencedor') { if(!user) return msg.reply('Usa: !vencedor @pessoa'); historico.push(`Vencedor: ${user.tag}`); return msg.reply(`🏆 Vencedor: ${user} parabéns!`); }
  if (cmd === 'reembolso') { if(!user) return msg.reply('Usa: !reembolso @pessoa'); return msg.reply(`💸 Reembolso feito pra ${user}`); }
  if (cmd === 'lucro') return msg.reply(`💰 **LUCRO:** R$ ${historico.length*10}`);
  if (cmd === 'dono') { const dono=await msg.guild.fetchOwner(); const m=await msg.guild.members.fetch(dono.id).catch(()=>null); const s=m?.presence?.status||'off'; return msg.reply(`👑 Dono: ${dono.user.tag} está ${(s==='online'||s==='dnd'||s==='idle')?'🟢 ON':'🔴 OFF'}`); }
  if (cmd === 'emulador') return msg.reply(`🖥️ **EMULADOR:** !x1emulador !x2emulador !x3emulador !x4emulador`);

  // ADM - FALA COM 20 FRASES!
  if (cmd === 'fala') {
    const texto = args.join(' ').trim();
    if (!texto) {
      const frase = falas[Math.floor(Math.random()*falas.length)];
      return msg.channel.send(`🗣️ ${frase}`);
    }
    await msg.delete().catch(()=>{});
    return msg.channel.send(`🗣️ ${texto}`);
  }
  if (cmd === 'limpar') { const q=parseInt(args[0])||10; await msg.channel.bulkDelete(q+1).catch(()=>{}); return msg.channel.send(`🧹 ${q} mensagens limpas!`).then(m=>setTimeout(()=>m.delete().catch(()=>{}),3000)); }
  if (cmd === 'anuncio') return msg.channel.send(`📢 **ANÚNCIO:**\n${args.join(' ')}`);
  if (cmd === 'ban') { if(!user) return msg.reply('Marca: !ban @pessoa'); return msg.reply(`🔨 ${user} foi banido! Motivo: ${args.slice(1).join(' ')||'Sem motivo'}`); }
  if (cmd === 'kick') { if(!user) return msg.reply('Marca: !kick @pessoa'); return msg.reply(`👢 ${user} foi expulso!`); }
  if (cmd === 'mute') { if(!user) return msg.reply('Marca: !mute @pessoa'); return msg.reply(`🔇 ${user} foi mutado!`); }
  if (cmd === 'darcargo') return msg.reply(`✅ Cargo dado pra ${user||'ninguém'}: ${args.slice(1).join(' ')}`);
  if (cmd === 'tirarcargo') return msg.reply(`❌ Cargo tirado de ${user||'ninguém'}: ${args.slice(1).join(' ')}`);
  if (cmd === 'autorole') return msg.reply(`⚙️ Autorole configurado: ${args.join(' ')}`);
  if (cmd === 'ticket') { const canal=await msg.guild.channels.create({ name:`ticket-${msg.author.username}`, type:ChannelType.GuildText, permissionOverwrites:[{id:msg.guild.id,deny:[PermissionsBitField.Flags.ViewChannel]},{id:msg.author.id,allow:[PermissionsBitField.Flags.ViewChannel,PermissionsBitField.Flags.SendMessages]}] }); return msg.reply(`✅ Ticket criado: ${canal}`); }
  if (cmd === 'testeticket') return msg.reply(`✅ **TESTE TICKET** Funcionando! Testa: !ticket`);
  if (cmd === 'fechar') return msg.reply(`🔒 Ticket fechado!`);
  if (cmd === 'welcome') return msg.reply(`👋 Bem-vindo(a) ao **${msg.guild.name}**! Usa !ajuda pra ver os comandos!`);
  if (cmd === 'sugestao') return msg.reply(`💡 Sugestão enviada: ${args.join(' ')||'vazia'} - Obrigado!`);
  if (cmd === 'report') return msg.reply(`🚨 Report enviado: ${args.join(' ')||'sem motivo'}`);

  // PAINEL
  if (cmd === 'painel') {
    const nome=args[0]?.toLowerCase();
    if(!nome) return msg.reply('Usa: !painel x1 | !painel loja | !painel vip');
    if(nome==='x1') return msg.reply(`🔥 **PAINEL X1**\n!x1 !x1mobile !x1mobilador !x1emulador\nValor: R$10/20/50`);
    if(nome==='x2') return msg.reply(`🔥 **PAINEL X2**\n!x2 !x2mobile !x2mobilador !x2misto !x2emulador`);
    if(nome==='x3') return msg.reply(`🔥 **PAINEL X3**\n!x3 !x3mobile !x3mobilador !x3misto !x3emulador`);
    if(nome==='x4') return msg.reply(`🔥 **PAINEL X4**\n!x4 !x4mobile !x4mobilador !x4misto !x4emulador`);
    if(nome==='loja') return msg.reply(`🛒 **PAINEL LOJA**\nVIP R$15 | Diamantes | Passe Booyah | !ticket`);
    if(nome==='vip') return msg.reply(`👑 **PAINEL VIP**\nR$15/mês - Sala VIP, X1 sem taxa, Sorteios`);
    return msg.reply(`❌ Painel não existe. Tenta: x1, x2, x3, x4, loja, vip`);
  }
  if (cmd === 'painelemulador') return msg.reply(`🖥️ **PAINEL EMULADOR**\n!x1emulador !x2emulador !x3emulador !x4emulador`);
  if (cmd === 'painelmobile') return msg.reply(`📱 **PAINEL MOBILE**\n!x1mobile !x2mobile !x3mobile !x4mobile`);
  if (cmd === 'painelmobilador') return msg.reply(`📱 **PAINEL MOBILADOR**\n!x1mobilador !x2mobilador !x3mobilador !x4mobilador`);
  if (cmd === 'painelmisto') return msg.reply(`🔀 **PAINEL MISTO**\n!x2misto !x3misto !x4misto`);

  // X1 - X4
  const xCommands=['x1','x1mobile','x1mobilador','x1emulador','x2','x2mobile','x2mobilador','x2misto','x2emulador','x3','x3mobile','x3mobilador','x3misto','x3emulador','x4','x4mobile','x4mobilador','x4misto','x4emulador'];
  if (xCommands.includes(cmd)) return msg.reply(`⚔️ **${cmd.toUpperCase()} - X!T ARTHUR**\nQuem quer apostar no ${cmd.toUpperCase()}?\n💰 R$10 / R$20 / R$50\n📩 !ticket`);

  // SETUPALL
  if (cmd === 'setupall') {
    if (msg.author.id !== msg.guild.ownerId) return msg.reply('❌ Só o dono pode usar!');
    const canais=['regras','comandos','loja','x1','x2','x3','x4','tickets','comprovantes','painel'];
    for(const nome of canais){ await msg.guild.channels.create({ name:nome, type:ChannelType.GuildText }).catch(()=>{}); }
    return msg.reply(`✅ **SETUPALL FEITO!** Canais: ${canais.join(', ')}`);
  }
});

client.login(process.env.TOKEN);
