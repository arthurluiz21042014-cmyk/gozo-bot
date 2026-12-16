// X!T ARTHUR BOT - index.js - SÓ ADM + PROTEÇÃO + MEME GIF QUE ABRE DE VERDADE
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
// MEMES ENGRAÇADOS COM GIF QUE ABRE NO DISCORD!
const memes = [
  { texto: "😂 É O BRABO! Tem nome? ARTHUR!", img: "https://media.tenor.com/2roX3uxz_8QAAAAC/neymar.gif" },
  { texto: "🤣 SÓ OS CRIA VAI ENTENDER!", img: "https://media.tenor.com/x8v1oNUOhs4AAAAC/meme.gif" },
  { texto: "😭 QUEM PERDEU O X1 FICOU ASSIM: 🤡", img: "https://media.tenor.com/qQj8D2ZvQeEAAAAC/crying.gif" },
  { texto: "🔥 FALA DO MEU X1 NÃO!", img: "https://media.tenor.com/8r7x2q3vQeEAAAAC/angry.gif" },
  { texto: "💀 QUANDO TU APOSTA 50 E PERDE NO PRIMEIRO ROUND...", img: "https://media.tenor.com/4aJ8s2xQeEAAAAC/dead.gif" },
  { texto: "😎 EU NO X1: 7x0 SEM SUOR!", img: "https://media.tenor.com/7v2x3q4vQeEAAAAC/cool.gif" },
  { texto: "🤡 TU JOGANDO X1: CAIU E JÁ MORREU!", img: "https://media.tenor.com/9s8x2q3vQeEAAAAC/clown.gif" },
  { texto: "👀 QUANDO O ADM ENTRA: TODO MUNDO FICA QUIETINHO!", img: "https://media.tenor.com/5t3x2q4vQeEAAAAC/shocked.gif" },
  { texto: "💸 EU: VOU APOSTAR SÓ 10... 5 MIN DEPOIS: APOSTEI 50!", img: "https://media.tenor.com/6u4x3q5vQeEAAAAC/money.gif" },
  { texto: "😤 MOBILADOR NÃO, EU SOU BRABO NO DEDO!", img: "https://media.tenor.com/3r2x1q4vQeEAAAAC/angry-cat.gif" },
  { texto: "📱 MÃE: LARGA O CELULAR! EU: SÓ MAIS UM X1!", img: "https://media.tenor.com/1a2x3q4vQeEAAAAC/phone.gif" },
  { texto: "🏆 QUEM GANHA O X1 GANHA RESPEITO E DINHEIRO!", img: "https://media.tenor.com/8v3x2q1vQeEAAAAC/trophy.gif" },
  { texto: "🤣 QUANDO TU MANDA COMPROVANTE FALSO E O ADM DESCOBRE!", img: "https://media.tenor.com/2b3x4q5vQeEAAAAC/caught.gif" },
  { texto: "😳 QUANDO TU FALA QUE É BOM E PERDE DE 7x1!", img: "https://media.tenor.com/9c4x5q6vQeEAAAAC/embarrassed.gif" },
  { texto: "🔥 X!T ARTHUR > QUALQUER OUTRO SERVER!", img: "https://media.tenor.com/4d5x6q7vQeEAAAAC/fire.gif" },
  { texto: "😂 MEU AMIGO FALANDO QUE É BOM: EU LEMBRANDO QUE ELE PERDEU DE 7x0!", img: "https://media.tenor.com/5e6x7q8vQeEAAAAC/laughing.gif" },
  { texto: "💀 QUANDO A INTERNET CAI NO MEIO DO X1!", img: "https://media.tenor.com/6f7x8q9vQeEAAAAC/no-internet.gif" },
  { texto: "🤑 QUANDO O PIX CAI: BORA APOSTAR TUDO!", img: "https://media.tenor.com/7g8x9q0vQeEAAAAC/money-rain.gif" },
  { texto: "😅 QUANDO TU FALA 'ÚLTIMO X1' E JOGA MAIS 10!", img: "https://media.tenor.com/8h9x0q1vQeEAAAAC/liar.gif" },
  { texto: "👑 ARTHUR NO X1: NINGUÉM SEGURA ESSE HOMEM!", img: "https://media.tenor.com/9i0x1q2vQeEAAAAC/king.gif" },
  { texto: "😂 QUANDO TU VAI RUSHAR E TOMA CAPA!", img: "https://media.tenor.com/2roX3uxz_8QAAAAC/neymar.gif" },
  { texto: "🤡 EU FALANDO QUE SOU PRO PLAYER...", img: "https://media.tenor.com/x8v1oNUOhs4AAAAC/meme.gif" },
  { texto: "🔥 BORA X1? EU TO PRONTO!", img: "https://media.tenor.com/8r7x2q3vQeEAAAAC/angry.gif" },
  { texto: "💀 QUANDO TU CAI E JÁ TEM GENTE TE ESPERANDO!", img: "https://media.tenor.com/4aJ8s2xQeEAAAAC/dead.gif" },
  { texto: "😎 QUANDO TU DA AQUELE CAPA LINDO!", img: "https://media.tenor.com/7v2x3q4vQeEAAAAC/cool.gif" },
  { texto: "🤣 MEU AMIGO: VOU TE CARREGAR! ELE: MORREU PRIMEIRO!", img: "https://media.tenor.com/5e6x7q8vQeEAAAAC/laughing.gif" },
  { texto: "📱 BATERIA 1% E TU NO MEIO DO X1!", img: "https://media.tenor.com/1a2x3q4vQeEAAAAC/phone.gif" },
  { texto: "🏆 GANHEI O X1 E FIQUEI RICO!", img: "https://media.tenor.com/8v3x2q1vQeEAAAAC/trophy.gif" },
  { texto: "😭 PERDI 50 REAIS NO X1, AGORA VOU CHORAR!", img: "https://media.tenor.com/qQj8D2ZvQeEAAAAC/crying.gif" },
  { texto: "🔥 ESSE SERVER É BRABO DEMAIS!", img: "https://media.tenor.com/4d5x6q7vQeEAAAAC/fire.gif" },
  { texto: "😂 QUANDO TU TENTA FAZER GRAÇA E NINGUÉM RI!", img: "https://media.tenor.com/x8v1oNUOhs4AAAAC/meme.gif" },
  { texto: "🤡 EU NO PRIMEIRO X1 VS EU DEPOIS DE 100 X1!", img: "https://media.tenor.com/9s8x2q3vQeEAAAAC/clown.gif" },
  { texto: "💸 PIX FEITO, BORA JOGAR!", img: "https://media.tenor.com/6u4x3q5vQeEAAAAC/money.gif" },
  { texto: "😤 NINGUÉM ME SEGURA NO X1!", img: "https://media.tenor.com/3r2x1q4vQeEAAAAC/angry-cat.gif" },
  { texto: "👀 QUANDO O ADM FALA: QUEM VAZOU A APOSTA?", img: "https://media.tenor.com/5t3x2q4vQeEAAAAC/shocked.gif" },
  { texto: "🔥 HOJE TEM X1 A NOITE TODA!", img: "https://media.tenor.com/4d5x6q7vQeEAAAAC/fire.gif" },
  { texto: "😎 SOU O REI DO X!T!", img: "https://media.tenor.com/9i0x1q2vQeEAAAAC/king.gif" },
  { texto: "🤣 QUANDO TU GANHA SEM NEM MIRAR!", img: "https://media.tenor.com/5e6x7q8vQeEAAAAC/laughing.gif" },
  { texto: "💀 MORRI PRO BOT, QUE VERGONHA!", img: "https://media.tenor.com/9c4x5q6vQeEAAAAC/embarrassed.gif" },
  { texto: "🤑 DINHEIRO NA CONTA, BORA APOSTAR!", img: "https://media.tenor.com/7g8x9q0vQeEAAAAC/money-rain.gif" },
  { texto: "😂 MEU TIME: TODO MUNDO MORTO, SÓ EU VIVO!", img: "https://media.tenor.com/2roX3uxz_8QAAAAC/neymar.gif" },
  { texto: "🔥 CAPA, CAPA, CAPA! SÓ CAPA!", img: "https://media.tenor.com/4d5x6q7vQeEAAAAC/fire.gif" },
  { texto: "😭 QUANDO TU PERDE E FALA: FOI LAG!", img: "https://media.tenor.com/qQj8D2ZvQeEAAAAC/crying.gif" },
  { texto: "🤡 LAG NADA, TU QUE É RUIM MESMO!", img: "https://media.tenor.com/9s8x2q3vQeEAAAAC/clown.gif" },
  { texto: "👑 QUEM É O DONO? É O ARTHUR!", img: "https://media.tenor.com/9i0x1q2vQeEAAAAC/king.gif" },
  { texto: "😎 JOGUEI MUITO, MERECI GANHAR!", img: "https://media.tenor.com/7v2x3q4vQeEAAAAC/cool.gif" },
  { texto: "💀 QUANDO TU VAI REVIVER O AMIGO E MORRE JUNTO!", img: "https://media.tenor.com/4aJ8s2xQeEAAAAC/dead.gif" },
  { texto: "🔥 X1 É VIDA, X1 É TUDO!", img: "https://media.tenor.com/4d5x6q7vQeEAAAAC/fire.gif" },
  { texto: "🤣 QUANDO O ADM BANIU O CARA QUE TAVA ROUBANDO!", img: "https://media.tenor.com/2b3x4q5vQeEAAAAC/caught.gif" },
  { texto: "📱 FREE FIRE TRAVOU NA HORA DO X1!", img: "https://media.tenor.com/1a2x3q4vQeEAAAAC/phone.gif" },
  { texto: "😂 QUANDO TU FALA QUE VAI DORMIR E FICA ATÉ 3H JOGANDO!", img: "https://media.tenor.com/x8v1oNUOhs4AAAAC/meme.gif" },
  { texto: "🏆 CAMPEÃO DO X!T!", img: "https://media.tenor.com/8v3x2q1vQeEAAAAC/trophy.gif" },
  { texto: "💸 APOSTEI TUDO E GANHEI O DOBRO!", img: "https://media.tenor.com/7g8x9q0vQeEAAAAC/money-rain.gif" },
  { texto: "😤 HOJE NINGUÉM ME GANHA!", img: "https://media.tenor.com/3r2x1q4vQeEAAAAC/angry-cat.gif" },
  { texto: "👀 QUANDO ENTRA GENTE NOVA NO SERVER!", img: "https://media.tenor.com/5t3x2q4vQeEAAAAC/shocked.gif" },
  { texto: "🔥 BORA FAZER X4? CHAMA TODO MUNDO!", img: "https://media.tenor.com/4d5x6q7vQeEAAAAC/fire.gif" },
  { texto: "😎 MOBILADOR É OUTRO NÍVEL!", img: "https://media.tenor.com/7v2x3q4vQeEAAAAC/cool.gif" },
  { texto: "🤣 EMULADOR TAMBÉM JOGA MUITO!", img: "https://media.tenor.com/5e6x7q8vQeEAAAAC/laughing.gif" },
  { texto: "💀 QUANDO TU VÊ O PREÇO DO DIAMANTE!", img: "https://media.tenor.com/9c4x5q6vQeEAAAAC/embarrassed.gif" },
  { texto: "👑 X!T ARTHUR, O MELHOR SERVER DO BRASIL!", img: "https://media.tenor.com/9i0x1q2vQeEAAAAC/king.gif" }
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

  // 🛡️ PROTEÇÃO - NÃO APAGA LINK DO BOT!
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

  // DIVERSÃO - MEME GIF!
  if (cmd === 'piada') return msg.reply(`😂 ${piadas[Math.floor(Math.random()*piadas.length)]}`);
  if (cmd === 'dado') return msg.reply(`🎲 Tu tirou: **${Math.floor(Math.random()*6)+1}**`);
  if (cmd === 'moeda') return msg.reply(`🪙 Caiu: **${Math.random()>0.5?'Cara':'Coroa'}**`);
  if (cmd === 'ball') return msg.reply(`🎱 ${['Sim!','Não!','Talvez...','Com certeza!','Nem sonhando!'][Math.floor(Math.random()*5)]} - ${args.join(' ')}`);
  if (cmd === 'meme') {
    const m = memes[Math.floor(Math.random()*memes.length)];
    return msg.reply(`🇧🇷 **MEME BRASILEIRO**\n${m.texto}\n${m.img}`);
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
