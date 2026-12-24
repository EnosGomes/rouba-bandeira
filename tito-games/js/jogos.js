/* =====================================================================
   SEUS JOGOS FICAM AQUI. Este é o único arquivo que você precisa editar.

   Para colocar um jogo novo: copie um bloco { ... }, cole embaixo do
   último e troque os textos. Com os contadores ligados, os mais jogados
   sobem sozinhos; sem eles, vale a ordem desta lista.

   nome       nome que aparece no letreiro da máquina
   subnome    opcional: segunda linha, menor, no letreiro
   link       endereço do jogo (GitHub Pages, Render, itch.io...)
              vazio = a máquina aparece com o botão "Em breve"
   acorda     só para jogos que dormem no Render: endereço de uma imagem pequena
              do próprio jogo. O portal espera ela abrir antes de mandar a pessoa
   lancado    data de lançamento, "ano-mês-dia". Mostra "Novo" por 14 dias
   nivel      "Fácil", "Médio" ou "Difícil": a etiqueta em cima da máquina
   online     true = tem modo online; false = só offline. Vira etiqueta também
   descricao  uma frase curta
   jogadores  ex.: "1 a 4 pessoas"
   controles  com o que dá para jogar. Opções:
              "remoto"   controle remoto da TV
              "celular"  o celular vira controle
              "joystick" controle de videogame
              "virtual"  botões e alavanca desenhados na tela do celular ou tablet
              "teclado"
              "toque"    basta tocar na tela
   tv         "remoto", "celular" ou "joystick": o que a pessoa precisa
              ter na mão para jogar na TV. Aceita mais de um.
   roda       onde o jogo funciona; apague da lista o que não servir
              opções: "PC", "TV", "Celular", "Tablet", "Navegador"
   tipos      viram os botões de filtro lá em cima
   sobre      texto maior, da tela de detalhes
   como       lista de dicas, da tela de detalhes
   previa     GIF que toca na tela da máquina (proporção 4:3, ex. 480x360)
   parada     imagem parada, usada quando a pessoa pausa as prévias
   cor        cor do letreiro e do brilho da máquina
   tinta      cor do texto no letreiro
   letra      "larga", "cartaz" ou "mao"
   ===================================================================== */

const JOGOS = [
  {
    nome: "Ludo Faísca",
    link: "https://ludo-faisca.onrender.com/",
    acorda: "https://ludo-faisca.onrender.com/acordado.svg",
    nivel: "Fácil",
    online: true,
    descricao: "O Ludo de sempre ou com poderes: foguete, TNT, gelo e escudo.",
    jogadores: "1 a 4 pessoas",
    controles: ["remoto", "celular", "joystick", "teclado", "toque"],
    tv: ["remoto", "celular", "joystick"],
    roda: ["PC", "TV", "Celular", "Tablet", "Navegador"],
    tipos: ["Tabuleiro"],
    sobre: "Quatro cores, muita sorte e um pouco de maldade. No modo clássico vale a regra que todo mundo conhece; no modo poderes o tabuleiro ganha foguete, trampolim, TNT, fogo, gelo e escudo.",
    como: ["Jogue no mesmo aparelho, com bots ou online", "Tem um modo Natal, com neve e gorros", "Na TV, setas e OK do controle remoto bastam"],
    previa: "previas/ludo-faisca.gif",
    parada: "previas/ludo-faisca.png",
    cor: "#ff6433", tinta: "#2b0a02", letra: "cartaz"
  },
  {
    nome: "Stop",
    link: "https://stop-enos.onrender.com/",
    acorda: "https://stop-enos.onrender.com/comum/convite.png",
    nivel: "Médio",
    online: true,
    descricao: "Sorteie a letra, preencha tudo no celular e grite antes dos outros.",
    jogadores: "2 a 10 pessoas",
    controles: ["celular"],
    tv: ["celular"],
    roda: ["PC", "TV", "Celular", "Tablet", "Navegador"],
    tipos: ["Palavras", "Em grupo"],
    sobre: "O Stop de papel e caneta da infância, com cara de caderno. Sai a letra, todo mundo escreve no próprio celular e quem completar primeiro grita STOP.",
    como: ["Escolha as categorias antes de começar", "Resposta que ninguém repetiu vale mais", "Desconfiou de uma resposta? Conteste e a turma vota"],
    previa: "previas/stop.gif",
    parada: "previas/stop.png",
    cor: "#e3122a", tinta: "#ffffff", letra: "cartaz"
  },
  {
    nome: "Traço Torto",
    link: "https://traco-torto.onrender.com/tela",
    acorda: "https://traco-torto.onrender.com/icone.svg",
    nivel: "Fácil",
    online: true,
    descricao: "Um desenha no celular, o resto da sala tenta adivinhar em voz alta.",
    jogadores: "2 a 10 pessoas",
    controles: ["celular"],
    tv: ["celular"],
    roda: ["PC", "TV", "Celular", "Tablet", "Navegador"],
    tipos: ["Desenho", "Em grupo"],
    sobre: "Uma pessoa recebe a palavra e desenha com o dedo no celular. O desenho aparece na tela grande e a sala inteira tenta adivinhar em voz alta.",
    como: ["Aponte a câmera para o QR Code e entre", "Quanto antes acertarem, mais pontos", "No fim, uma exposição refaz os desenhos"],
    previa: "previas/traco-torto.gif",
    parada: "previas/traco-torto.png",
    cor: "#f2b134", tinta: "#1d1d2c", letra: "mao"
  },
  {
    nome: "Vigilanche",
    link: "https://kizaboladao.itch.io/vigilante-navegador",
    nivel: "Difícil",
    online: false,
    descricao: "Combate de carros com todo mundo dividindo a mesma tela. Ainda sem modo online.",
    jogadores: "Até 8 pessoas na mesma tela",
    controles: ["joystick", "virtual"],
    tv: ["joystick"],
    roda: ["PC", "TV", "Celular", "Tablet", "Navegador"],
    tipos: ["Ação", "Em grupo"],
    sobre: "Combate de carros sem trégua, com a tela dividida para caber todo mundo. Ainda não tem modo online.",
    como: ["Junte controles: são até 8 na mesma tela", "No celular e no tablet, os controles aparecem na tela"],
    previa: "previas/vigilanche.gif",
    parada: "previas/vigilanche.png",
    cor: "#1f6bff", tinta: "#ffffff", letra: "cartaz"
  },
  {
    nome: "Esconde-Esconde",
    subnome: "Chicote Queimado",
    link: "https://enosgomes.github.io/esconde/",
    nivel: "Médio",
    online: false,
    lancado: "2026-12-24",
    descricao: "Duas brincadeiras de rua em 3D: conte no pique ou suma, e ache a camisa para dar camisada.",
    jogadores: "1 pessoa contra a turma do jogo",
    controles: ["joystick", "virtual", "teclado"],
    tv: ["joystick"],
    roda: ["PC", "TV", "Celular", "Tablet", "Navegador"],
    tipos: ["Ação"],
    sobre: "Duas brincadeiras de rua em 3D, na Rua 27 e no Sítio do Netto. No Esconde-Esconde, conte no poste ou suma antes do fim da contagem. No Chicote Queimado, siga o quente e frio até achar a camisa.",
    como: ["Olhe para cima: tem gente em árvore e telhado", "Agachado você faz menos barulho", "Três dificuldades e seis personagens"],
    previa: "previas/esconde-esconde.gif",
    parada: "previas/esconde-esconde.png",
    cor: "#4fb84a", tinta: "#1d1030", letra: "cartaz"
  },
  {
    nome: "Bola na Rua",
    subnome: "Travinha e Vôlei",
    link: "https://travinha.onrender.com/",
    nivel: "Difícil",
    online: false,
    lancado: "2026-12-24",
    descricao: "Dois jogos 2 contra 2 em 3D: travinha com caneta e bicicleta, e vôlei com cortada e bloqueio.",
    jogadores: "1 pessoa, com dupla e rivais do jogo",
    controles: ["joystick", "virtual", "teclado"],
    tv: ["joystick"],
    roda: ["PC", "TV", "Celular", "Tablet", "Navegador"],
    tipos: ["Esporte"],
    sobre: "Futebol e vôlei na Rua 27, sempre 2 contra 2 e com um cachorro de juiz. Na travinha, o gol é pequeno e a calçada devolve a bola. No vôlei de rua tem saque, manchete, levantamento, cortada, bloqueio e peixinho.",
    como: ["Travinha: pedalada, elástico, caneta e lençol","Vôlei: 1 set de 15 ou melhor de 3","Controle a dupla ou só o seu craque"],
    previa: "previas/bola-na-rua.gif",
    parada: "previas/bola-na-rua.png",
    cor: "#1fc2c9", tinta: "#1d1030", letra: "cartaz"
  },
  {
    nome: "Queimado",
    link: "https://enosgomes.github.io/queimado/",
    nivel: "Médio",
    online: false,
    lancado: "2026-12-24",
    descricao: "4 contra 4 em 3D: queime, agarre e esquive. Levou bolada, vai pros Queimados.",
    jogadores: "1 a 4 pessoas no mesmo aparelho",
    controles: ["joystick", "virtual", "teclado"],
    tv: ["joystick"],
    roda: ["PC", "TV", "Celular", "Tablet", "Navegador"],
    tipos: ["Esporte", "Em grupo"],
    sobre: "4 contra 4 na Rua 27 ou no ginásio Castelinho. Quem leva bolada vai pros Queimados e continua jogando de lá. Bots completam os times.",
    como: ["Solte a força na faixa amarela: bolada perfeita", "Agarre na hora certa e a bola é sua", "Seis bolas, e cada uma voa de um jeito"],
    previa: "previas/queimado.gif",
    parada: "previas/queimado.png",
    cor: "#ff6fb0", tinta: "#1d1030", letra: "cartaz"
  },
  {
    nome: "Rouba-Bandeira",
    link: "https://enosgomes.github.io/rouba-bandeira/",
    nivel: "Médio",
    online: false,
    lancado: "2026-12-24",
    descricao: "5 contra 5 em 3D: roube a bandeira do outro lado e volte sem ficar colado.",
    jogadores: "1 pessoa, com bots ou no comando do time todo",
    controles: ["joystick", "virtual", "teclado"],
    tv: ["joystick"],
    roda: ["PC", "TV", "Celular", "Tablet", "Navegador"],
    tipos: ["Ação"],
    sobre: "5 contra 5 na Rua 27 ou no ginásio Castelinho. Entre no campo dos rivais, pegue a bandeira e traga para o seu. Se encostarem em você, fica colado até um colega salvar.",
    como: ["Troque de jogador com RB e LB, ou R1 e L1", "Dentro da roda da bandeira é pique, por 4 segundos", "Dá para ligar o passe da bandeira no menu ou na pausa"],
    previa: "previas/rouba-bandeira.gif",
    parada: "previas/rouba-bandeira.png",
    cor: "#ffe23d", tinta: "#1d1030", letra: "cartaz"
  }
];

/* Mostra uma máquina desligada no fim, avisando que vem jogo novo.
   Ela some sozinha quando ficaria isolada em uma fileira. */
const MOSTRAR_PROXIMO = true;

/* Pix da área "Curtiu os jogos?". Chave vazia esconde a área toda.
   O QR Code é montado sozinho a partir da chave. O nome aparece no site
   para a pessoa conferir antes de pagar. */
const PIX = { chave: "60281084300", nome: "Enos Santos Gomes", cidade: "BRASIL" };

/* Contadores de pessoas online, jogadas e ranking. Cole aqui o endereço do
   seu Realtime Database do Firebase (o passo a passo está no LEIA-ME.md).
   Vazio = nada de contador nem de troféu aparece. */
const CONTADOR = "https://titogames-2eec1-default-rtdb.firebaseio.com/";

/* Links do rodapé. Deixe vazio o que não quiser mostrar. */
const REDES = {
  "GitHub": "",
  "itch.io": "",
  "Instagram": ""
};
