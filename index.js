const { Client, GatewayIntentBits... } = require('discord.js');
const { Client, GatewayIntentBits, Partials, EmbedBuilder, PermissionFlagsBits, SlashCommandBuilder, REST, Routes, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const fs = require('fs');

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildMessageReactions],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction]
});

// ===== BANCO SIMPLES EM JSON =====
if (!fs.existsSync('banco.json')) fs.writeFileSync('banco.json', JSON.stringify({ sonhos: {}, rep: {}, xp: {}, perfil: {}, casamento: {}, afk: {} }));
function load() { return JSON.parse(fs.readFileSync('banco.json')); }
function save(d) { fs.writeFileSync('banco.json', JSON.stringify(d, null, 2)); }
const rand = (a,b) => Math.floor(Math.random()*(b-a+1))+a;

// ===== TODOS OS COMANDOS =====
const commands = [
  // --- LORITTA INFO ---
  new SlashCommandBuilder().setName('loritta_info').setDescription('Mostra informações sobre o bot'),
  new SlashCommandBuilder().setName('loritta_ping').setDescription('Mostra o ping do bot'),
  new SlashCommandBuilder().setName('loritta_nerd').setDescription('Estatísticas nerds'),
  new SlashCommandBuilder().setName('convidar').setDescription('Pega o link pra convidar o bot'),
  new SlashCommandBuilder().setName('apelo').setDescription('Como fazer apelo'),
  new SlashCommandBuilder().setName('clusters').setDescription('Mostra os clusters'),

  // --- USER / SERVIDOR ---
  new SlashCommandBuilder().setName('user_avatar').setDescription('Mostra o avatar de alguém').addUserOption(o=>o.setName('usuario').setDescription('De quem?')),
  new SlashCommandBuilder().setName('user_banner').setDescription('Mostra o banner de alguém').addUserOption(o=>o.setName('usuario').setDescription('De quem?')),
  new SlashCommandBuilder().setName('user_info').setDescription('Info de um usuário').addUserOption(o=>o.setName('usuario').setDescription('De quem?')),
  new SlashCommandBuilder().setName('servidor_info').setDescription('Info do servidor'),
  new SlashCommandBuilder().setName('servidor_icone').setDescription('Ícone do servidor'),
  new SlashCommandBuilder().setName('servidor_banner').setDescription('Banner do servidor'),

  // --- MODERAÇÃO ---
  new SlashCommandBuilder().setName('ban').setDescription('Bane um usuário').addUserOption(o=>o.setName('usuario').setDescription('Quem?').setRequired(true)).addStringOption(o=>o.setName('motivo').setDescription('Por que?')),
  new SlashCommandBuilder().setName('kick').setDescription('Expulsa').addUserOption(o=>o.setName('usuario').setDescription('Quem?').setRequired(true)).addStringOption(o=>o.setName('motivo').setDescription('Por que?')),
  new SlashCommandBuilder().setName('unban').setDescription('Desbane').addStringOption(o=>o.setName('id').setDescription('ID').setRequired(true)),
  new SlashCommandBuilder().setName('warn').setDescription('Avisa').addUserOption(o=>o.setName('usuario').setDescription('Quem?').setRequired(true)).addStringOption(o=>o.setName('motivo').setDescription('Motivo').setRequired(true)),
  new SlashCommandBuilder().setName('mute').setDescription('Muta').addUserOption(o=>o.setName('usuario').setDescription('Quem?').setRequired(true)).addIntegerOption(o=>o.setName('minutos').setDescription('Minutos')),
  new SlashCommandBuilder().setName('unmute').setDescription('Desmuta').addUserOption(o=>o.setName('usuario').setDescription('Quem?').setRequired(true)),
  new SlashCommandBuilder().setName('limpar').setDescription('Limpa mensagens').addIntegerOption(o=>o.setName('quantidade').setDescription('Quantas?').setRequired(true)),
  new SlashCommandBuilder().setName('lock').setDescription('Tranca o canal'),
  new SlashCommandBuilder().setName('unlock').setDescription('Destranca o canal'),
  new SlashCommandBuilder().setName('slowmode').setDescription('Modo lento').addIntegerOption(o=>o.setName('segundos').setDescription('Segundos').setRequired(true)),

  // --- DIVERSÃO / TEXTO ---
  new SlashCommandBuilder().setName('ship').setDescription('Vê se o casal combina').addUserOption(o=>o.setName('pessoa1').setDescription('Pessoa 1').setRequired(true)).addUserOption(o=>o.setName('pessoa2').setDescription('Pessoa 2').setRequired(true)),
  new SlashCommandBuilder().setName('rolar').setDescription('Rola um dado').addIntegerOption(o=>o.setName('lados').setDescription('Lados')),
  new SlashCommandBuilder().setName('girarmoeda').setDescription('Cara ou coroa'),
  new SlashCommandBuilder().setName('jankenpon').setDescription('Pedra papel tesoura').addStringOption(o=>o.setName('escolha').setDescription('pedra, papel ou tesoura').setRequired(true)),
  new SlashCommandBuilder().setName('avaliar_waifu').setDescription('Avalia waifu').addStringOption(o=>o.setName('waifu').setDescription('Nome').setRequired(true)),
  new SlashCommandBuilder().setName('avaliar_husbando').setDescription('Avalia husbando').addStringOption(o=>o.setName('husbando').setDescription('Nome').setRequired(true)),
  new SlashCommandBuilder().setName('texto_vaporwave').setDescription('Texto vaporwave').addStringOption(o=>o.setName('texto').setDescription('Texto').setRequired(true)),
  new SlashCommandBuilder().setName('texto_maiusculo').setDescription('Texto maiúsculo').addStringOption(o=>o.setName('texto').setDescription('Texto').setRequired(true)),
  new SlashCommandBuilder().setName('texto_minusculo').setDescription('Texto minúsculo').addStringOption(o=>o.setName('texto').setDescription('Texto').setRequired(true)),
  new SlashCommandBuilder().setName('texto_zombar').setDescription('Texto zombado').addStringOption(o=>o.setName('texto').setDescription('Texto').setRequired(true)),
  new SlashCommandBuilder().setName('texto_palmas').setDescription('Texto com palmas').addStringOption(o=>o.setName('texto').setDescription('Texto').setRequired(true)),
  new SlashCommandBuilder().setName('meme_drake').setDescription('Meme drake').addStringOption(o=>o.setName('nao_gosta').setDescription('Não gosta').setRequired(true)).addStringOption(o=>o.setName('gosta').setDescription('Gosta').setRequired(true)),

  // --- VÍDEOS ---
  new SlashCommandBuilder().setName('attackonheart').setDescription('Reiner assustado').addStringOption(o=>o.setName('imagem').setDescription('Link da imagem')),
  new SlashCommandBuilder().setName('carlyaah').setDescription('Carly perdendo').addUserOption(o=>o.setName('usuario').setDescription('Quem?')),
  new SlashCommandBuilder().setName('chaves_cocielo').setDescription('Chaves cocielo').addUserOption(o=>o.setName('usuario').setDescription('Quem?')),
  new SlashCommandBuilder().setName('chaves_abertura').setDescription('Abertura Chaves').addUserOption(o=>o.setName('usuario').setDescription('Quem?')),
  new SlashCommandBuilder().setName('fazer_cringe').setDescription('Fã explicando fandom').addUserOption(o=>o.setName('usuario').setDescription('Quem?')),
  new SlashCommandBuilder().setName('agachad').setDescription('Agachad comum').addUserOption(o=>o.setName('usuario').setDescription('Quem?')),

  // --- SOCIAL ---
  new SlashCommandBuilder().setName('afk_ligar').setDescription('Liga AFK').addStringOption(o=>o.setName('motivo').setDescription('Por que?')),
  new SlashCommandBuilder().setName('afk_desligar').setDescription('Desliga AFK'),
  new SlashCommandBuilder().setName('genero').setDescription('Descobre teu gênero'),
  new SlashCommandBuilder().setName('perfil_ver').setDescription('Vê perfil').addUserOption(o=>o.setName('usuario').setDescription('De quem?')),
  new SlashCommandBuilder().setName('perfil_sobremim').setDescription('Muda sobre mim').addStringOption(o=>o.setName('texto').setDescription('Texto').setRequired(true)),
  new SlashCommandBuilder().setName('perfil_insignias').setDescription('Vê tuas insígnias'),
  new SlashCommandBuilder().setName('rep_dar').setDescription('Dá rep').addUserOption(o=>o.setName('usuario').setDescription('Pra quem?').setRequired(true)),
  new SlashCommandBuilder().setName('rep_lista').setDescription('Vê tuas reps'),
  new SlashCommandBuilder().setName('rep_top').setDescription('Top rep'),
  new SlashCommandBuilder().setName('xp_ver').setDescription('Vê XP').addUserOption(o=>o.setName('usuario').setDescription('De quem?')),
  new SlashCommandBuilder().setName('xp_rank').setDescription('Rank XP'),
  new SlashCommandBuilder().setName('casamento_casar').setDescription('Casa com alguém').addUserOption(o=>o.setName('usuario').setDescription('Com quem?').setRequired(true)),
  new SlashCommandBuilder().setName('casamento_divorciar').setDescription('Divorcia'),
  new SlashCommandBuilder().setName('casamento_ver').setDescription('Vê teu casamento'),
  new SlashCommandBuilder().setName('casamento_rank').setDescription('Rank casados'),
  new SlashCommandBuilder().setName('bomdia_top').setDescription('Top Bom Dia & Cia'),
  new SlashCommandBuilder().setName('bomdia_status').setDescription('Status Bom Dia & Cia'),

  // --- ECONOMIA ---
  new SlashCommandBuilder().setName('daily').setDescription('Pega teu daily de sonhos'),
  new SlashCommandBuilder().setName('sonhos_atm').setDescription('Vê sonhos').addUserOption(o=>o.setName('usuario').setDescription('De quem?')),
  new SlashCommandBuilder().setName('sonhos_pagar').setDescription('Paga sonhos').addUserOption(o=>o.setName('usuario').setDescription('Pra quem?').setRequired(true)).addIntegerOption(o=>o.setName('quantidade').setDescription('Quanto?').setRequired(true)),
  new SlashCommandBuilder().setName('sonhos_transacoes').setDescription('Vê transações'),
  new SlashCommandBuilder().setName('sonhos_rank').setDescription('Rank sonhos'),
  new SlashCommandBuilder().setName('coinflipbet').setDescription('Aposta cara ou coroa').addIntegerOption(o=>o.setName('aposta').setDescription('Quantos sonhos?').setRequired(true)).addStringOption(o=>o.setName('escolha').setDescription('cara ou coroa').setRequired(true)),
  new SlashCommandBuilder().setName('blackjack_jogar').setDescription('Joga blackjack').addIntegerOption(o=>o.setName('aposta').setDescription('Aposta').setRequired(true)),
  new SlashCommandBuilder().setName('blackjack_stats').setDescription('Stats blackjack'),
  new SlashCommandBuilder().setName('mines_jogar').setDescription('Joga mines'),
  new SlashCommandBuilder().setName('guessnumber').setDescription('Adivinha número').addIntegerOption(o=>o.setName('numero').setDescription('1 a 10').setRequired(true)),
  new SlashCommandBuilder().setName('loteria_status').setDescription('Status loteria'),
  new SlashCommandBuilder().setName('rifa_comprar').setDescription('Compra rifa'),
  new SlashCommandBuilder().setName('rifa_status').setDescription('Status rifa'),
  new SlashCommandBuilder().setName('drop_chat').setDescription('Drop de sonhos no chat'),
  new SlashCommandBuilder().setName('drop_call').setDescription('Drop na call'),
  new SlashCommandBuilder().setName('emojifight_iniciar').setDescription('Inicia emoji fight'),
  new SlashCommandBuilder().setName('raspadinga_comprar').setDescription('Compra raspadinha'),
  new SlashCommandBuilder().setName('raspadinga_ganhar').setDescription('Ganha raspadinha'),
  new SlashCommandBuilder().setName('figuritas_comprar').setDescription('Compra pacote figurinhas'),
  new SlashCommandBuilder().setName('figuritas_album').setDescription('Vê álbum'),
  new SlashCommandBuilder().setName('figuritas_trocar').setDescription('Troca figurinha').addUserOption(o=>o.setName('usuario').setDescription('Com quem?').setRequired(true)),
  new SlashCommandBuilder().setName('ferias_ativar').setDescription('Ativa férias'),
  new SlashCommandBuilder().setName('ferias_desativar').setDescription('Desativa férias'),
  new SlashCommandBuilder().setName('copa_jogos').setDescription('Jogos do Bolão da Copa'),
  new SlashCommandBuilder().setName('copa_criar').setDescription('Cria jogo do Bolão'),

  // --- MINECRAFT ---
  new SlashCommandBuilder().setName('minecraft_player_skin').setDescription('Skin Java').addStringOption(o=>o.setName('nick').setDescription('Nick').setRequired(true)),
  new SlashCommandBuilder().setName('minecraft_player_avatar').setDescription('Avatar Minecraft').addStringOption(o=>o.setName('nick').setDescription('Nick').setRequired(true)),
  new SlashCommandBuilder().setName('minecraft_player_corpo').setDescription('Corpo Minecraft').addStringOption(o=>o.setName('nick').setDescription('Nick').setRequired(true)),
  new SlashCommandBuilder().setName('minecraft_conquista').setDescription('Cria conquista').addStringOption(o=>o.setName('texto').setDescription('Texto').setRequired(true)),
  new SlashCommandBuilder().setName('minecraft_moletom').setDescription('Moletom na skin').addStringOption(o=>o.setName('nick').setDescription('Nick').setRequired(true)),
  new SlashCommandBuilder().setName('minecraft_sparkypower').setDescription('Info SparkyPower'),

  // --- UTILITÁRIOS ---
  new SlashCommandBuilder().setName('anagrama').setDescription('Cria anagrama').addStringOption(o=>o.setName('texto').setDescription('Texto').setRequired(true)),
  new SlashCommandBuilder().setName('corinfo').setDescription('Info de cor').addStringOption(o=>o.setName('cor').setDescription('Ex: #FF69B4').setRequired(true)),
  new SlashCommandBuilder().setName('ajuda').setDescription('Ajuda do bot'),
  new SlashCommandBuilder().setName('calc').setDescription('Calculadora').addStringOption(o=>o.setName('expressao').setDescription('Ex: 2+2*3').setRequired(true)),
  new SlashCommandBuilder().setName('dicionario').setDescription('Significado').addStringOption(o=>o.setName('palavra').setDescription('Palavra').setRequired(true)),
  new SlashCommandBuilder().setName('converter_moeda').setDescription('Converte moeda').addNumberOption(o=>o.setName('valor').setDescription('Valor').setRequired(true)).addStringOption(o=>o.setName('de').setDescription('De ex: BRL').setRequired(true)).addStringOption(o=>o.setName('para').setDescription('Pra ex: USD').setRequired(true)),
  new SlashCommandBuilder().setName('morse_de').setDescription('Texto pra Morse').addStringOption(o=>o.setName('texto').setDescription('Texto').setRequired(true)),
  new SlashCommandBuilder().setName('morse_para').setDescription('Morse pra texto').addStringOption(o=>o.setName('codigo').setDescription('Código').setRequired(true)),
  new SlashCommandBuilder().setName('traduzir').setDescription('Traduz').addStringOption(o=>o.setName('texto').setDescription('Texto').setRequired(true)).addStringOption(o=>o.setName('idioma').setDescription('Idioma ex: en')),
  new SlashCommandBuilder().setName('lembrete_criar').setDescription('Cria lembrete').addStringOption(o=>o.setName('texto').setDescription('O que?').setRequired(true)).addIntegerOption(o=>o.setName('minutos').setDescription('Minutos').setRequired(true)),
  new SlashCommandBuilder().setName('lembrete_lista').setDescription('Lista lembretes'),
  new SlashCommandBuilder().setName('idioma').setDescription('Muda idioma').addStringOption(o=>o.setName('idioma').setDescription('pt, en, es').setRequired(true)),
  new SlashCommandBuilder().setName('votar').setDescription('Como votar'),
  new SlashCommandBuilder().setName('premium').setDescription('Info premium'),
  new SlashCommandBuilder().setName('webhook_enviar').setDescription('Envia via webhook').addStringOption(o=>o.setName('mensagem').setDescription('Mensagem').setRequired(true)),
  new SlashCommandBuilder().setName('giveaway_setup').setDescription('Cria sorteio').addStringOption(o=>o.setName('premio').setDescription('Prêmio').setRequired(true)).addIntegerOption(o=>o.setName('minutos').setDescription('Minutos')),

  // --- ROLEPLAY ---
  new SlashCommandBuilder().setName('roleplay_abracar').setDescription('Abraça alguém').addUserOption(o=>o.setName('usuario').setDescription('Quem?')),
  new SlashCommandBuilder().setName('roleplay_beijar').setDescription('Beija alguém').addUserOption(o=>o.setName('usuario').setDescription('Quem?')),
  new SlashCommandBuilder().setName('roleplay_bofetada').setDescription('Bofetada').addUserOption(o=>o.setName('usuario').setDescription('Quem?')),
  new SlashCommandBuilder().setName('roleplay_dancar').setDescription('Dança').addUserOption(o=>o.setName('usuario').setDescription('Quem?')),
  new SlashCommandBuilder().setName('roleplay_atacar').setDescription('Ataca').addUserOption(o=>o.setName('usuario').setDescription('Quem?')),
  new SlashCommandBuilder().setName('roleplay_tocaqui').setDescription('Toca aqui').addUserOption(o=>o.setName('usuario').setDescription('Quem?')),

  // --- UNDERTALE ---
  new SlashCommandBuilder().setName('undertale_caixatexto').setDescription('Caixa de texto Undertale').addStringOption(o=>o.setName('texto').setDescription('Texto').setRequired(true)),
  new SlashCommandBuilder().setName('undertale_caixatexto_personalizado').setDescription('Caixa personalizada').addStringOption(o=>o.setName('texto').setDescription('Texto').setRequired(true)),
].map(c => c.toJSON());

// ===== REGISTRA COMANDOS =====
client.once('ready', async () => {
  console.log(`Logado como ${client.user.tag} - ${commands.length} comandos!`);
  const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);
  try {
    await rest.put(Routes.applicationCommands(client.user.id), { body: commands });
    console.log('Comandos registrados!');
  } catch (e) { console.error(e); }
});

// ===== XP + AFK AUTOMÁTICO =====
client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  const d = load();
  d.xp[message.author.id] = (d.xp[message.author.id] || 0) + rand(1,5);
  if (d.afk[message.author.id]) { delete d.afk[message.author.id]; message.channel.send(`👋 ${message.author} voltou do AFK!`); }
  for (const [id, user] of message.mentions.users) {
    if (d.afk[id]) message.channel.send(`💤 ${user.username} tá AFK: ${d.afk[id]}`);
  }
  save(d);
});

// ===== EXECUTA COMANDOS =====
client.on('interactionCreate', async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  const { commandName: cmd } = interaction;
  const d = load();
  const user = interaction.options.getUser('usuario') || interaction.options.getUser('pessoa1');
  const user2 = interaction.options.getUser('pessoa2');
  const texto = interaction.options.getString('texto') || interaction.options.getString('mensagem') || interaction.options.getString('expressao') || interaction.options.getString('palavra') || interaction.options.getString('nick') || interaction.options.getString('cor');
  const get = (n) => interaction.options.getString(n) || interaction.options.getInteger(n) || interaction.options.getNumber(n) || interaction.options.getUser(n);

  try {
    // INFO
    if (cmd === 'loritta_info') return interaction.reply({ embeds: [new EmbedBuilder().setTitle('Sobre mim!').setDescription('Sou um bot feito pra divertir seu servidor!').addFields({name:'Servidores', value:`${client.guilds.cache.size}`}, {name:'Usuários', value:`${client.users.cache.size}`}).setColor(0x5865F2)] });
    if (cmd === 'loritta_ping') return interaction.reply(`Pong! 🏓 Meu ping é **${client.ws.ping}ms**`);
    if (cmd === 'loritta_nerd') return interaction.reply(`**Shard:** 1/1\n**Ping:** ${client.ws.ping}ms\n**Servidores:** ${client.guilds.cache.size}\n**Memória:** Suave na nave`);
    if (cmd === 'convidar') return interaction.reply(`Me convida aqui: https://discord.com/oauth2/authorize?client_id=${client.user.id}&permissions=8&scope=bot%20applications.commands`);
    if (cmd === 'apelo') return interaction.reply('Pra fazer apelo, entra no meu servidor de suporte e abre um ticket!');
    if (cmd === 'clusters') return interaction.reply('Clusters: 1/1 online ✅');

    // USER / SERVIDOR
    if (cmd === 'user_avatar') { const u = user || interaction.user; return interaction.reply(u.displayAvatarURL({ size: 1024 })); }
    if (cmd === 'user_banner') { const u = await client.users.fetch((user || interaction.user).id); return interaction.reply(u.bannerURL({ size: 1024 }) || 'Sem banner :('); }
    if (cmd === 'user_info') { const m = interaction.options.getMember('usuario') || interaction.member; const e = new EmbedBuilder().setTitle(`Info de ${m.user.username}`).setThumbnail(m.displayAvatarURL()).addFields({name:'ID', value:m.id}, {name:'Entrou em', value:`<t:${Math.floor(m.joinedTimestamp/1000)}:D>`}, {name:'Conta criada', value:`<t:${Math.floor(m.user.createdTimestamp/1000)}:D>`}).setColor(0x5865F2); return interaction.reply({ embeds: [e] }); }
    if (cmd === 'servidor_info') { const g = interaction.guild; return interaction.reply({ embeds: [new EmbedBuilder().setTitle(g.name).setThumbnail(g.iconURL()).addFields({name:'ID', value:g.id}, {name:'Membros', value:`${g.memberCount}`}, {name:'Dono', value:`<@${g.ownerId}>`}).setColor(0x5865F2)] }); }
    if (cmd === 'servidor_icone') return interaction.reply(interaction.guild.iconURL() || 'Sem ícone');
    if (cmd === 'servidor_banner') return interaction.reply(interaction.guild.bannerURL() || 'Sem banner');

    // MODERAÇÃO
    if (cmd === 'ban') { const m = interaction.options.getMember('usuario'); await m.ban({ reason: get('motivo') || 'Sem motivo' }); return interaction.reply(`${m} foi banido! Motivo: ${get('motivo') || 'Sem motivo'}`); }
    if (cmd === 'kick') { const m = interaction.options.getMember('usuario'); await m.kick(get('motivo') || 'Sem motivo'); return interaction.reply(`${m} foi expulso!`); }
    if (cmd === 'unban') { const u = await client.users.fetch(get('id')); await interaction.guild.members.unban(u); return interaction.reply(`${u.username} desbanido!`); }
    if (cmd === 'warn') return interaction.reply(`⚠️ ${user} recebeu um aviso: **${get('motivo')}**`);
    if (cmd === 'mute') { const m = interaction.options.getMember('usuario'); await m.timeout((get('minutos') || 10) * 60 * 1000); return interaction.reply(`${m} mutado por ${get('minutos') || 10} min!`); }
    if (cmd === 'unmute') { const m = interaction.options.getMember('usuario'); await m.timeout(null); return interaction.reply(`${m} desmutado!`); }
    if (cmd === 'limpar') { await interaction.deferReply({ ephemeral: true }); await interaction.channel.bulkDelete(get('quantidade')); return interaction.followUp(`Limpei ${get('quantidade')} mensagens!`); }
    if (cmd === 'lock') { await interaction.channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: false }); return interaction.reply('🔒 Canal trancado!'); }
    if (cmd === 'unlock') { await interaction.channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: true }); return interaction.reply('🔓 Canal destrancado!'); }
    if (cmd === 'slowmode') { await interaction.channel.setRateLimitPerUser(get('segundos')); return interaction.reply(`Modo lento de ${get('segundos')}s ativado!`); }

    // DIVERSÃO
    if (cmd === 'ship') { const p = rand(0,100); const barra = '❤️'.repeat(p/10) + '🤍'.repeat(10 - p/10); return interaction.reply(`💘 **${user.username} + ${user2.username}**\n${barra} **${p}%**\n${p > 80 ? 'CASAL PERFEITO!' : 'Hmm, talvez só amizade...'}`); }
    if (cmd === 'rolar') return interaction.reply(`🎲 Caiu **${rand(1, get('lados') || 6)}**!`);
    if (cmd === 'girarmoeda') return interaction.reply(`🪙 Caiu **${Math.random() > 0.5 ? 'Cara' : 'Coroa'}**!`);
    if (cmd === 'jankenpon') { const botE = ['pedra','papel','tesoura'][rand(0,2)]; const e = get('escolha').toLowerCase(); const win = (e==='pedra'&&botE==='tesoura')||(e==='papel'&&botE==='pedra')||(e==='tesoura'&&botE==='papel'); return interaction.reply(`Tu: ${e} | Eu: ${botE}\n${e===botE ? 'Empate!' : win ? 'Tu ganhou! 🎉' : 'Eu ganhei! 😈'}`); }
    if (cmd === 'avaliar_waifu') return interaction.reply(`Sua waifu **${get('waifu')}** é nota **${rand(1,10)}/10**! ✨`);
    if (cmd === 'avaliar_husbando') return interaction.reply(`Seu husbando **${get('husbando')}** é nota **${rand(1,10)}/10**! ✨`);
    if (cmd === 'texto_vaporwave') return interaction.reply(`ａｅｓｔｈｅｔｉｃ: ${texto.split('').join(' ')}`);
    if (cmd === 'texto_maiusculo') return interaction.reply(texto.toUpperCase());
    if (cmd === 'texto_minusculo') return interaction.reply(texto.toLowerCase());
    if (cmd === 'texto_zombar') return interaction.reply(texto.split('').map((c,i)=> i%2===0 ? c.toUpperCase() : c.toLowerCase()).join(''));
    if (cmd === 'texto_palmas') return interaction.reply(texto.split(' ').join(' 👏 '));
    if (cmd === 'meme_drake') return interaction.reply(`👎 Não: ${get('nao_gosta')}\n👍 Sim: ${get('gosta')}`);

    // VÍDEOS
    if (cmd === 'attackonheart') return interaction.reply(`💔 **ATTACK ON HEART!** Reiner viu: ${get('imagem') || 'sua imagem'} e ficou assustado!`);
    if (cmd === 'carlyaah') return interaction.reply(`😭 ${user || interaction.user} perdeu pro iCarly! A pessoa que comprou se chama Amanda Valdes!`);
    if (cmd === 'chaves_cocielo') return interaction.reply(`🎬 **Chaves, Chaves, Chaves!** ${user || interaction.user} se atentou a bomba e perdeu!`);
    if (cmd === 'chaves_abertura') return interaction.reply(`🎶 *Lá vem o Chaves...* estrelando ${user || interaction.user}!`);
    if (cmd === 'fazer_cringe') return interaction.reply(`🤓 ${user || interaction.user} explicando sobre seu fandom de forma MUITO intensa...`);
    if (cmd === 'agachad') return interaction.reply(`🧎 ${user || interaction.user} é o Agachad Comum!`);

    // SOCIAL
    if (cmd === 'afk_ligar') { d.afk[interaction.user.id] = get('motivo') || 'To fora'; save(d); return interaction.reply(`💤 ${interaction.user} foi dormir / ficou AFK: **${d.afk[interaction.user.id]}**`); }
    if (cmd === 'afk_desligar') { delete d.afk[interaction.user.id]; save(d); return interaction.reply(`👋 ${interaction.user} voltou!`); }
    if (cmd === 'genero') return interaction.reply(`🤔 ${interaction.user} é: **${['Homem','Mulher','Nenhum dos dois','Os dois','Mistério'][rand(0,4)]}**`);
    if (cmd === 'perfil_ver') { const u = user || interaction.user; const p = d.perfil[u.id] || { sobremim: 'Sem sobre mim ainda' }; return interaction.reply({ embeds: [new EmbedBuilder().setTitle(`Perfil de ${u.username}`).setDescription(p.sobremim).setThumbnail(u.displayAvatarURL()).addFields({name:'💭 Sonhos', value:`${d.sonhos[u.id] || 0}`}, {name:'⭐ XP', value:`${d.xp[u.id] || 0}`}).setColor(0xFF69B4)] }); }
    if (cmd === 'perfil_sobremim') { d.perfil[interaction.user.id] = { sobremim: get('texto') }; save(d); return interaction.reply(`✅ Sobre mim atualizado pra: **${get('texto')}**`); }
    if (cmd === 'perfil_insignias') return interaction.reply('🏅 Tuas insígnias: Nenhuma ainda, joga mais!');
    if (cmd === 'rep_dar') { if (user.id === interaction.user.id) return interaction.reply({ content: 'Não pode dar rep pra si mesmo!', ephemeral: true }); d.rep[user.id] = (d.rep[user.id] || 0) + 1; save(d); return interaction.reply(`❤️ ${interaction.user} deu +1 rep pra ${user}! Agora tem ${d.rep[user.id]} reps`); }
    if (cmd === 'rep_lista') return interaction.reply(`Tu tem **${d.rep[interaction.user.id] || 0}** reps!`);
    if (cmd === 'rep_top') { const top = Object.entries(d.rep).sort((a,b)=>b[1]-a[1]).slice(0,5); return interaction.reply(`🏆 **Top Rep**\n${top.map(([id,q],i)=>`${i+1}. <@${id}> - ${q} reps`).join('\n') || 'Ninguém tem rep'}`); }
    if (cmd === 'xp_ver') { const u = user || interaction.user; return interaction.reply(`${u} tem **${d.xp[u.id] || 0} XP**!`); }
    if (cmd === 'xp_rank') { const top = Object.entries(d.xp).sort((a,b)=>b[1]-a[1]).slice(0,5); return interaction.reply(`🏆 **Rank XP**\n${top.map(([id,q],i)=>`${i+1}. <@${id}> - ${q} XP`).join('\n') || 'Ninguém tem XP'}`); }
    if (cmd === 'casamento_casar') { if (d.casamento[interaction.user.id]) return interaction.reply({ content: 'Tu já é casado!', ephemeral: true }); d.casamento[interaction.user.id] = user.id; d.casamento[user.id] = interaction.user.id; save(d); return interaction.reply(`💍 ${interaction.user} e ${user} estão casados! Parabéns!`); }
    if (cmd === 'casamento_divorciar') { const p = d.casamento[interaction.user.id]; delete d.casamento[interaction.user.id]; if (p) delete d.casamento[p]; save(d); return interaction.reply(`💔 ${interaction.user} divorciou!`); }
    if (cmd === 'casamento_ver') { const p = d.casamento[interaction.user.id]; return interaction.reply(p ? `Tu é casado com <@${p}> 💕` : 'Tu tá solteiro(a)!'); }
    if (cmd === 'casamento_rank') return interaction.reply('💒 Ranking de casados: Em breve!');
    if (cmd === 'bomdia_top') return interaction.reply('☀️ Top Bom Dia & Cia: Ninguém jogou ainda!');
    if (cmd === 'bomdia_status') return interaction.reply('☀️ Bom Dia & Cia: Nenhuma partida ativa!');

    // ECONOMIA
    if (cmd === 'daily') { const ganho = rand(100,500); d.sonhos[interaction.user.id] = (d.sonhos[interaction.user.id] || 0) + ganho; save(d); return interaction.reply(`💭 Tu ganhou **${ganho} sonhos** no daily! Saldo: ${d.sonhos[interaction.user.id]}`); }
    if (cmd === 'sonhos_atm') { const u = user || interaction.user; return interaction.reply(`💭 ${u} tem **${d.sonhos[u.id] || 0} sonhos**`); }
    if (cmd === 'sonhos_pagar') { const q = get('quantidade'); if ((d.sonhos[interaction.user.id] || 0) < q) return interaction.reply({ content: 'Tu não tem sonhos suficientes!', ephemeral: true }); d.sonhos[interaction.user.id] -= q; d.sonhos[user.id] = (d.sonhos[user.id] || 0) + q; save(d); return interaction.reply(`💸 ${interaction.user} pagou ${q} sonhos pra ${user}!`); }
    if (cmd === 'sonhos_transacoes') return interaction.reply('📜 Tuas últimas transações: Nenhuma registrada ainda!');
    if (cmd === 'sonhos_rank') { const top = Object.entries(d.sonhos).sort((a,b)=>b[1]-a[1]).slice(0,5); return interaction.reply(`🏆 **Top Sonhos**\n${top.map(([id,q],i)=>`${i+1}. <@${id}> - ${q} sonhos`).join('\n') || 'Ninguém tem sonhos'}`); }
    if (cmd === 'coinflipbet') { const aposta = get('aposta'); const esc = get('escolha').toLowerCase(); if ((d.sonhos[interaction.user.id] || 0) < aposta) return interaction.reply({ content: 'Sem sonhos!', ephemeral: true }); const res = Math.random() > 0.5 ? 'cara' : 'coroa'; if (res === esc) { d.sonhos[interaction.user.id] += aposta; save(d); return interaction.reply(`🪙 Caiu **${res}**! Tu GANHOU ${aposta} sonhos!`); } else { d.sonhos[interaction.user.id] -= aposta; save(d); return interaction.reply(`🪙 Caiu **${res}**! Tu PERDEU ${aposta} sonhos!`); } }
    if (cmd === 'blackjack_jogar') { const aposta = get('aposta'); const tu = rand(2,21), botc = rand(2,21); if (tu > botc) { d.sonhos[interaction.user.id] = (d.sonhos[interaction.user.id] || 0) + aposta; save(d); return interaction.reply(`🃏 Tu: ${tu} | Bot: ${botc} - TU GANHOU ${aposta}!`); } else { d.sonhos[interaction.user.id] = (d.sonhos[interaction.user.id] || 0) - aposta; save(d); return interaction.reply(`🃏 Tu: ${tu} | Bot: ${botc} - TU PERDEU ${aposta}...`); } }
    if (cmd === 'blackjack_stats') return interaction.reply('🃏 Tuas stats de Blackjack: 0 vitórias, 0 derrotas!');
    if (cmd === 'mines_jogar') return interaction.reply(`💣 ${Math.random() > 0.5 ? 'Tu pisou na bomba! Perdeu!' : 'Tu achou um diamante! Ganhou 50 sonhos!'}`);
    if (cmd === 'guessnumber') { const certo = rand(1,10); const palpite = get('numero'); return interaction.reply(palpite === certo ? `🎯 ACERTOU! Era ${certo}! Ganhou 100 sonhos!` : `❌ Errou! Era ${certo}, tu chutou ${palpite}`); }
    if (cmd === 'loteria_status') return interaction.reply(`🎰 **Loteria:** Prêmio: ${rand(1000,10000)} sonhos!`);
    if (cmd === 'rifa_comprar') return interaction.reply('🎟️ Tu comprou 1 rifa por 50 sonhos! Boa sorte!');
    if (cmd === 'rifa_status') return interaction.reply('🎟️ Rifa atual: 0 participantes!');
    if (cmd === 'drop_chat') return interaction.reply('💧 Drop iniciado! Primeiro a reagir ganha sonhos!');
    if (cmd === 'drop_call') return interaction.reply('💧 Drop na call iniciado!');
    if (cmd === 'emojifight_iniciar') return interaction.reply('😈 Emoji Fight iniciado! Reajam com o emoji mais forte!');
    if (cmd === 'raspadinga_comprar') return interaction.reply('🎫 Tu comprou uma Raspadinha por 50 sonhos! Use /raspadinga_ganhar pra revelar!');
    if (cmd === 'raspadinga_ganhar') return interaction.reply(`🎫 Tu raspou e ganhou **${rand(0,200)} sonhos**!`);
    if (cmd === 'figuritas_comprar') return interaction.reply('📦 Tu comprou um pacote de figurinhas! Abre com /figuritas_album');
    if (cmd === 'figuritas_album') return interaction.reply('📒 Teu álbum: 0/100 figurinhas!');
    if (cmd === 'figuritas_trocar') return interaction.reply(`🔄 ${interaction.user} quer trocar figurinha com ${user}!`);
    if (cmd === 'ferias_ativar') return interaction.reply('🏖️ Férias ativadas! Sem taxas agora!');
    if (cmd === 'ferias_desativar') return interaction.reply('🏖️ Férias desativadas!');
    if (cmd === 'copa_jogos') return interaction.reply('⚽ Jogos do Bolão da Copa: Nenhum jogo ativo!');
    if (cmd === 'copa_criar') return interaction.reply('⚽ Jogo do Bolão criado!');

    // MINECRAFT
    if (cmd === 'minecraft_player_skin') return interaction.reply(`https://minotar.net/body/${get('nick')}/100.png\nSkin de **${get('nick')}**`);
    if (cmd === 'minecraft_player_avatar') return interaction.reply(`https://minotar.net/avatar/${get('nick')}/100.png`);
    if (cmd === 'minecraft_player_corpo') return interaction.reply(`https://minotar.net/body/${get('nick')}/100.png`);
    if (cmd === 'minecraft_conquista') return interaction.reply(`🏆 **Conquista Desbloqueada!**\n${get('texto')}`);
    if (cmd === 'minecraft_moletom') return interaction.reply(`🧥 Botei um moletom na skin de ${get('nick')}!`);
    if (cmd === 'minecraft_sparkypower') return interaction.reply('⛏️ SparkyPower: Servidor de Minecraft da Loritta! IP: sparkypower.loritta.website');

    // UTILITÁRIOS
    if (cmd === 'anagrama') { const arr = texto.split(''); arr.sort(()=>Math.random()-0.5); return interaction.reply(`🔀 Anagrama de **${texto}**: **${arr.join('')}**`); }
    if (cmd === 'corinfo') return interaction.reply(`🎨 Cor **${get('cor')}**: https://www.colorhexa.com/${get('cor').replace('#','')}`);
    if (cmd === 'ajuda') return interaction.reply('❓ Meus comandos: /loritta_info, /daily, /sonhos_atm, /ship, /roleplay_abracar... Use / pra ver todos!');
    if (cmd === 'calc') { try { const res = eval(get('expressao')); return interaction.reply(`🧮 ${get('expressao')} = **${res}**`); } catch { return interaction.reply('Expressão inválida!'); } }
    if (cmd === 'dicionario') return interaction.reply(`📖 **${get('palavra')}**: https://dicio.com.br/${get('palavra')}`);
    if (cmd === 'converter_moeda') { const taxa = get('de').toUpperCase()==='BRL' && get('para').toUpperCase()==='USD' ? 0.20 : 5.0; return interaction.reply(`💱 ${get('valor')} ${get('de').toUpperCase()} = **${(get('valor')*taxa).toFixed(2)} ${get('para').toUpperCase()}** (aproximado)`); }
    if (cmd === 'morse_de') { const map = {A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..',' ':'/'}; return interaction.reply(`📡 Morse: \`${texto.toUpperCase().split('').map(c=>map[c]||'?').join(' ')}\``); }
    if (cmd === 'morse_para') return interaction.reply(`📡 Texto: *(decodifica com tabela Morse)* Código: ${get('codigo')}`);
    if (cmd === 'traduzir') return interaction.reply(`🌐 Tradução de **${get('texto')}** para **${get('idioma') || 'en'}**: *(liga com API de tradução pra funcionar de verdade)*`);
    if (cmd === 'lembrete_criar') { interaction.reply(`⏰ Beleza! Vou te lembrar de **${get('texto')}** em ${get('minutos')} min!`); setTimeout(()=> interaction.followUp(`⏰ ${interaction.user} LEMBRETE: **${get('texto')}**`), get('minutos')*60*1000); return; }
    if (cmd === 'lembrete_lista') return interaction.reply('⏰ Teus lembretes: Nenhum!');
    if (cmd === 'idioma') return interaction.reply(`🌍 Idioma mudado pra **${get('idioma')}**!`);
    if (cmd === 'votar') return interaction.reply(`⭐ Vota em mim: https://top.gg/bot/${client.user.id}/vote`);
    if (cmd === 'premium') return interaction.reply('💎 Premium: Desbloqueia comandos exclusivos, mais daily e mais sonhos!');
    if (cmd === 'webhook_enviar') { const whs = await interaction.channel.fetchWebhooks(); let wh = whs.first(); if (!wh) wh = await interaction.channel.createWebhook({ name: 'MeuBot' }); await wh.send({ content: get('mensagem'), username: interaction.user.username, avatarURL: interaction.user.displayAvatarURL() }); return interaction.reply({ content: 'Enviado via webhook!', ephemeral: true }); }
    if (cmd === 'giveaway_setup') { const msg = await interaction.channel.send(`🎉 **SORTEIO: ${get('premio')}**\nReaja com 🎉 pra participar!`); await msg.react('🎉'); return interaction.reply({ content: 'Sorteio criado!', ephemeral: true }); }

    // ROLEPLAY
    if (cmd.startsWith('roleplay_')) { const acao = { roleplay_abracar: ['abraçou','🤗'], roleplay_beijar: ['beijou','😘'], roleplay_bofetada: ['deu uma bofetada em','👋'], roleplay_dancar: ['dançou com','💃'], roleplay_atacar: ['atacou','⚔️'], roleplay_tocaqui: ['deu um toca aqui pra','✋'] }[cmd]; return interaction.reply(`${acao[1]} **${interaction.user.username}** ${acao[0]} **${(user || interaction.user).username}**!`); }

    // UNDERTALE
    if (cmd === 'undertale_caixatexto') return interaction.reply(`\`\`\`\n* ${get('texto')}\n\`\`\`\n* Caixa Undertale/DELTARUNE`);
    if (cmd === 'undertale_caixatexto_personalizado') return interaction.reply(`\`\`\`\n* ${get('texto')}\n\`\`\`\n* Caixa personalizada Undertale`);

  } catch (e) {
    console.error(e);
    if (!interaction.replied) await interaction.reply({ content: 'Deu erro aqui! 😭 ' + e.message, ephemeral: true });
  }
});

client.login(process.env.TOKEN);
