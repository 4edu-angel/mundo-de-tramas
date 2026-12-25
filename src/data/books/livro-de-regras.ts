import type { BookManifest } from "@/types/book";

export const LIVRO_DE_REGRAS_MANIFEST: BookManifest = {
  id: "mundo-de-tramas-regras-v1",
  slug: "livro-de-regras",
  title: "MUNDO DE TRAMAS",
  subtitle: "LIVRO DE REGRAS",
  category: "Livro de Regras",
  edition: "1ª Edição Digital",
  ruleVersion: "2.0",
  coverImage: "/books/livro-de-regras/cover.jpg",
  spineTitle: "MUNDO DE TRAMAS",
  description:
    "Compêndio oficial de regras básicas para o RPG de mesa Mundo de Tramas: raças, perfis e 18 classes (Combatente, Guerreiro e Bárbaro), atributos, 31 perícias, tabela de proficiências, combate unificado em 1d12, armas, armaduras, escudos, domínio de magias e técnicas marciais, sanidade e ficha de personagem.",
  status: "available",
  isBuiltIn: true,
  theme: {
    deepBlack: "#090909",
    agedGold: "#B89551",
    darkBronze: "#70512F",
    parchment: "#F3E2BE",
    imperialRed: "#790D0D",
    leatherColor: "#141210",
    pageEdgeColor: "#D8C297",
    metalColor: "#B89551",
  },
  pages: [
    // =========================================================================
    // ABERTURA 1 (Págs. 01–02): Índice Geral | Sistema de Raças (Origem)
    // =========================================================================
    {
      id: "page-01-indice",
      pageNumber: 1,
      title: "Índice Geral",
      chapter: "Índice",
      section: "Abertura & Origem",
      imagePath: null,
      description:
        "Sumário interativo do Livro de Regras de Mundo de Tramas com acesso direto a todos os capítulos.",
      keywords: [
        "índice",
        "sumário",
        "capítulos",
        "páginas",
        "livro de regras",
        "mundo de tramas",
      ],
      displayOrder: 1,
      status: "published",
      ruleVersion: "2.0",
      kind: "index",
      transcription:
        "Índice Geral — Mundo de Tramas, Livro de Regras. Página 01: Índice Geral. Página 02: Sistema de Raças. Página 03: Sistema de Perfis e Classes. Página 04: Perfil: Combatente. Página 05: Classe: Guerreiro. Página 06: Classe: Bárbaro. Página 07: Sistema de Atributos e Evolução. Página 08: Atributos e Modificadores. Página 09: Sistema de Perícias. Página 10: Perícias Disponíveis. Página 11: Tabela de Proficiências. Página 12: Sistema de Ataque e Defesa. Página 13: Sistema de Armas. Página 14: Armaduras e Escudos. Página 15: Domínio de Magias e Técnicas. Página 16: Lista de Técnicas Marciais. Página 17: Sistema de Sanidade. Página 18: Ficha de Personagem. Página 19: Colofão e Encerramento.",
    },
    {
      id: "page-sistema-de-racas",
      pageNumber: 2,
      title: "Sistema de Raças",
      chapter: "Sistema de Raças",
      section: "Abertura & Origem",
      imagePath: "/books/livro-de-regras/pages/sistema-de-racas.jpg",
      description:
        "13 raças jogáveis com +2 em atributos e habilidades raciais iniciais (Humano, Orc, Goblinoide, Tiefling, Anão, Halfling, Elfos, Draconato, Golias e Ferais).",
      keywords: [
        "raças",
        "sistema de raças",
        "origem",
        "habilidade racial",
        "humano",
        "adaptabilidade",
        "orc",
        "brutalidade natural",
        "goblinoide",
        "instinto de fuga",
        "tiefling",
        "sangue infernal",
        "anão",
        "mãos da forja",
        "halfling",
        "pequeno e escorregadio",
        "elfo comum",
        "sentidos élficos",
        "alto elfo",
        "herança arcana",
        "draconato",
        "sopro dracônico",
        "meio-orc",
        "resistência implacável",
        "meio-elfo",
        "entre dois mundos",
        "golias",
        "corpo da montanha",
        "ferais",
      ],
      displayOrder: 2,
      status: "published",
      ruleVersion: "1.3",
      kind: "image",
      transcription: `SISTEMA DE RAÇAS — Mundo de Tramas — Origem, bônus de atributos e habilidades raciais.
1. COMO FUNCIONA:
+2 em Atributos: Cada raça concede +2 pontos no total de atributos.
Habilidade Inicial: Cada raça tem 1 habilidade Básica que já começa aprendida.
Evolução por Treino: Sua habilidade racial pode evoluir para Mediana e Avançada.
2. RAÇAS E HABILIDADES RACIAIS:
HUMANO — Bônus: +1 em dois atributos diferentes à escolha. Adaptabilidade: Uma vez por dia, ao falhar em um teste de perícia, pode rolar novamente e deve ficar com o novo resultado.
ORC — Bônus: +1 FOR e +1 CON. Brutalidade Natural: Ao acertar um ataque físico, pode gastar 3 de Estamina para aumentar em 1 passo o dado de dano. Uma vez por turno.
GOBLINOIDE — Bônus: +1 DES e +1 INT. Instinto de Fuga: Como ação bônus, gasta 2 de Estamina para se deslocar até 3 metros sem provocar ataques de oportunidade.
TIEFLING — Bônus: +1 CAR e +1 INT. Sangue Infernal: Reduz em 2 todo dano de fogo recebido, até o mínimo de 0.
ANÃO — Bônus: +1 CON e +1 FOR. Mãos da Forja: Uma vez por dia, após 30 minutos de trabalho com ferramentas adequadas, recupera 1 ponto de Durabilidade de um equipamento metálico.
HALFLING — Bônus: +1 DES e +1 CAR. Pequeno e Escorregadio: Pode atravessar espaços ocupados por criaturas maiores, sem terminar o movimento neles.
ELFO COMUM — Bônus: +1 DES e +1 SAB. Sentidos Élficos: Recebe +1 passo na perícia Percepção quando usar visão ou audição.
ALTO ELFO — Bônus: +1 INT e +1 SAB. Herança Arcana: Uma vez por dia, recebe +5 em uma rolagem de aprendizado no treinamento de uma magia.
DRACONATO — Bônus: +1 FOR e +1 CAR. Sopro Dracônico: Ação principal. Custo: 4 de Estamina. Cone de 3 metros. Potência = dado físico + Constituição. Dano = 1d6 + Constituição. O alvo resiste com Destreza. Linhagens: Vermelha (Fogo), Azul (Eletricidade), Branca (Gelo), Verde (Veneno) e Negra (Ácido).
MEIO-ORC — Bônus: +1 FOR e +1 em outro atributo. Resistência Implacável: Uma vez por dia, quando sua Vida seria reduzida a 0 por um ataque, permanece com 1 ponto de Vida.
MEIO-ELFO — Bônus: +1 CAR e +1 em outro atributo. Entre Dois Mundos: Uma vez por cena, recebe +1 passo em um teste de Persuasão ou Intuição ao interagir com outros povos ou culturas.
GOLIAS — Bônus: +1 FOR e +1 CON. Corpo da Montanha: Como reação, gasta 2 de Estamina para reduzir o dano físico sofrido em 3 pontos, mínimo 0. Uma vez por rodada.
FERAIS — Bônus: varia conforme a linhagem. Habilidade: Variável. A habilidade e o bônus são definidos de acordo com o tipo de Feral, em consenso com o mestre.
13 raças disponíveis · Escolha 1 raça na criação, some os bônus de atributos e anote sua Habilidade Racial na ficha.`,
    },

    // =========================================================================
    // ABERTURA 2 (Págs. 03–04): Sistema de Perfis e Classes | Perfil: Combatente
    // =========================================================================
    {
      id: "page-02-perfis-e-classes",
      pageNumber: 3,
      title: "Sistema de Perfis e Classes",
      chapter: "Perfis e Classes",
      section: "Perfis & Classes",
      imagePath: "/books/livro-de-regras/pages/sistema-perfis-e-classes.jpg",
      description:
        "Bases iniciais dos perfis Arcanista e Combatente, combate unificado em 1d12, bônus das 18 classes e evolução dos dados de recursos nos níveis 4, 9, 14 e 19.",
      keywords: [
        "perfis",
        "classes",
        "arcanista",
        "combatente",
        "vida",
        "estamina",
        "mana",
        "sanidade base",
        "combate unificado",
        "1d12",
        "luta",
        "pontaria",
        "arcanismo",
        "mago",
        "feiticeiro",
        "bruxo",
        "druida",
        "clérigo",
        "elementalista",
        "alquimista",
        "invocador",
        "guerreiro",
        "bárbaro",
        "cavaleiro",
        "lutador",
        "lanceiro",
        "espadachim",
        "ladino",
        "pistoleiro",
        "arqueiro",
        "ninja",
        "constituição",
        "inteligência",
        "evolução dos dados de recursos",
      ],
      displayOrder: 3,
      status: "published",
      ruleVersion: "2.0",
      kind: "image",
      transcription: `SISTEMA DE PERFIS E CLASSES — Mundo de Tramas — Bases iniciais, evolução de recursos e 18 classes.
1. OS DOIS PERFIS (BASE INICIAL — NÍVEL 1):
PERFIL ARCANISTA: Vida 10 | Estamina 8 | Mana 12. Sanidade Base: 10 a 14 • Perícia de Ataque: Arcanismo. Evolução (1º Passo): Vida 1d6 | Est. 1d4 | Mana 1d8.
PERFIL COMBATENTE: Vida 12 | Estamina 12 | Mana 6. Sanidade Base: 6 a 10 • Perícias: Luta / Pontaria. Evolução (1º Passo): Vida 1d8 | Est. 1d6 | Mana 1d4.
Combate unificado: todos os perfis usam o dado padrão 1d12 para Ataque (+ Perícia + Atributo) e Defesa (+ Atributo).
2. CLASSES POR PERFIL (BÔNUS DE RECURSOS):
ARCANISTAS (8 Classes): Mago (Vida +1, Est. +1, Mana +4), Feiticeiro (Vida +0, Est. +2, Mana +4), Bruxo (Vida +2, Est. +0, Mana +4), Druida (Vida +2, Est. +1, Mana +3), Clérigo (Vida +3, Est. +0, Mana +3), Elementalista (Vida +0, Est. +1, Mana +5), Alquimista (Vida +1, Est. +3, Mana +2), Invocador (Vida +1, Est. +0, Mana +5).
COMBATENTES (10 Classes): Guerreiro (Vida +3, Est. +4, Mana +1), Bárbaro (Vida +4, Est. +2, Mana +0), Cavaleiro (Vida +5, Est. +1, Mana +0), Lutador (Vida +3, Est. +3, Mana +0), Lanceiro (Vida +3, Est. +3, Mana +0), Espadachim (Vida +2, Est. +3, Mana +1), Ladino (Vida +2, Est. +4, Mana +0), Pistoleiro (Vida +2, Est. +4, Mana +0), Arqueiro (Vida +1, Est. +4, Mana +1), Ninja (Vida +1, Est. +3, Mana +2).
3. EVOLUÇÃO DOS DADOS DE RECURSOS (NÍVEIS 4, 9, 14 E 19):
ARCANISTA: Mana (1º 1d8, 2º 1d10, 3º 1d12, 4º 1d12+1), Vida (1º 1d6, 2º 1d8, 3º 1d10, 4º 1d12), Estamina (1º 1d4, 2º 1d6, 3º 1d8, 4º 1d10).
COMBATENTE: Vida (1º 1d8, 2º 1d10, 3º 1d12, 4º 1d12+1), Estamina (1º 1d6, 2º 1d8, 3º 1d10, 4º 1d12), Mana (1º 1d4, 2º 1d6, 3º 1d8, 4º 1d10).
FÓRMULA ao subir de nível: Dado do Perfil + Bônus da Classe + CON (Vida/Estamina) ou + INT (Mana).`,
    },
    {
      id: "page-perfil-combatente",
      pageNumber: 4,
      title: "Perfil: Combatente",
      chapter: "Perfil: Combatente",
      section: "Perfis & Classes",
      imagePath: "/books/livro-de-regras/pages/perfil-combatente.jpg",
      description:
        "O guia completo da linha de frente: combate padrão em 1d12, evolução dos dados de recursos, todas as 10 classes Combatentes e conselhos de campo.",
      keywords: [
        "perfil combatente",
        "combatente",
        "palavra de guerreiro",
        "linha de frente",
        "combate padrão",
        "1d12",
        "luta",
        "pontaria",
        "sanidade base",
        "guerreiro",
        "cavaleiro",
        "bárbaro",
        "lutador",
        "lanceiro",
        "espadachim",
        "ladino",
        "pistoleiro",
        "arqueiro",
        "ninja",
        "técnicas marciais",
        "evolução dos dados de recursos",
        "conselhos de campo",
      ],
      displayOrder: 4,
      status: "published",
      ruleVersion: "2.0",
      kind: "image",
      transcription: `PERFIL: COMBATENTE — Mundo de Tramas — O guia da linha de frente, explicado por um Guerreiro.
PALAVRA DE GUERREIRO: Escute bem, recruta! Enquanto os arcanistas leem livros lá atrás, somos nós que seguramos a linha de frente. Nosso corpo é a nossa arma: temos mais Vida para aguentar o tranco, mais Estamina para emendar técnicas marciais e o golpe físico mais pesado do campo de batalha. Escolha seu aço, confie na sua armadura e nunca recue!
1. O QUE DEFINE UM COMBATENTE:
Base Inicial — Nv 1: Vida 12, Estamina 12, Mana 6, Sanidade Base: 6 a 10.
Combate Padrão: Ataque 1d12 + Perícia + Atrib., Defesa 1d12 + Atrib. (+ Equip.), Perícias: Luta / Pontaria.
Atributos-Chave: FOR (Pesado / Aparar), DES (Ágil / Esquiva), CON (Vida / Bloqueio).
2. EVOLUÇÃO DOS DADOS DE RECURSOS:
Vida: 1º Passo 1d8, 2º Passo 1d10, 3º Passo 1d12, 4º Passo 1d12 + 1.
Estamina: 1º Passo 1d6, 2º Passo 1d8, 3º Passo 1d10, 4º Passo 1d12.
Mana: 1º Passo 1d4, 2º Passo 1d6, 3º Passo 1d8, 4º Passo 1d10.
Fórmula ao evoluir: Dado do Perfil + Bônus da Classe + CON (Vida/Estamina) ou + INT (Mana). Ataque e Defesa usam sempre 1d12.
3. AS 10 CLASSES COMBATENTES:
GUERREIRO (Vida +3 | Est. +4 | Mana +1): Linha de frente equilibrada.
CAVALEIRO (Vida +5 | Est. +1 | Mana +0): Muralha de aço e proteção.
BÁRBARO (Vida +4 | Est. +2 | Mana +0): Fúria e resistência brutal.
LUTADOR (Vida +3 | Est. +3 | Mana +0): Combate desarmado e vigor.
LANCEIRO (Vida +3 | Est. +3 | Mana +0): Alcance, vigor e controle.
ESPADACHIM (Vida +2 | Est. +3 | Mana +1): Duelos e técnica apurada.
LADINO (Vida +2 | Est. +4 | Mana +0): Furtividade e golpes rápidos.
PISTOLEIRO (Vida +2 | Est. +4 | Mana +0): Precisão com armas de fogo.
ARQUEIRO (Vida +1 | Est. +4 | Mana +1): Combate letal à distância.
NINJA (Vida +1 | Est. +3 | Mana +2): Sombras e técnicas místicas.
4. CONSELHOS DE CAMPO DO GUERREIRO:
Armas não têm dado próprio: elas dão bônus em Acerto, Dano e Efeitos especiais.
Armaduras e Escudos aumentam a Defesa e reduzem dano (RED), mas perdem 1 de Durabilidade (DUR) ao bloquear. Requisitos: Média (CON +2), Pesada (CON +3), Escudo Leve (FOR +1), Escudo Pesado (FOR +3).
Suas técnicas marciais gastam Estamina e evoluem com treino: Básica (100 PD) -> Mediana (350 PD) -> Avançada (750 PD).`,
    },

    // =========================================================================
    // ABERTURA 3 (Págs. 05–06): Classe: Guerreiro | Classe: Bárbaro
    // =========================================================================
    {
      id: "page-classe-guerreiro",
      pageNumber: 5,
      title: "Classe: Guerreiro",
      chapter: "Guerreiro",
      section: "Classes Combatentes",
      imagePath: "/books/livro-de-regras/pages/classe-guerreiro.jpg",
      description:
        "Ficha completa da classe Combatente Guerreiro: Técnica de Combate e melhorias dos níveis 6, 11 e 16 (Recuperar Fôlego, Mestre das Armas, Surto de Ação e Mestre da Guerra).",
      keywords: [
        "guerreiro",
        "classe guerreiro",
        "classe combatente",
        "técnica de combate",
        "técnica marcial",
        "técnicas marciais",
        "melhoria nível 6",
        "melhoria nível 11",
        "melhoria nível 16",
        "recuperar fôlego",
        "mestre das armas",
        "surto de ação",
        "mestre da guerra",
        "ataque crítico",
        "crítico garantido",
        "estamina",
        "descanso longo",
      ],
      displayOrder: 5,
      status: "published",
      ruleVersion: "1.4",
      kind: "image",
      transcription: `GUERREIRO — Mundo de Tramas • Classe Combatente.
Vida: +3 | Estamina: +4 | Mana: +1.
"Nós somos o aço que não dobra. Não dependemos de sorte nem de truques arcanos — cada cicatriz é uma lição e cada golpe, pura disciplina. Com qualquer arma nas mãos, somos nós que ditamos o ritmo da batalha."
TÉCNICA DE COMBATE:
O Guerreiro domina as mais diversas formas de combate e sabe adaptar sua técnica às exigências de cada confronto.
Uma vez por rodada, após realizar um ataque ou uma ação de combate, ele pode aplicar uma Técnica Marcial de combate.
O Guerreiro aprende 2 técnicas marciais da lista de técnicas marciais.
MELHORIA NÍVEL 6:
A experiência permite ao Guerreiro executar mais um ataque na sua ação padrão e aprender mais uma técnica marcial.
Recuperar Fôlego (4 Estamina) — Uma vez por descanso longo, o Guerreiro pode recuperar vida igual à metade do seu valor de Constituição.
Mestre das Armas (6 Estamina) — Uma vez por descanso longo, o Guerreiro pode jogar o dado de dano 2 vezes e escolher o melhor resultado.
Surto de Ação (8 Estamina) — Uma vez por descanso longo, o Guerreiro realiza uma ação padrão adicional na sua rodada.
MELHORIA NÍVEL 11:
O Guerreiro aprende mais uma técnica marcial. Agora você pode aplicar 2 técnicas marciais em ataques distintos no mesmo turno. Além disso, quando realizar um ataque crítico ou reduzir uma criatura a 0 pontos de vida, o Guerreiro pode realizar um novo ataque a uma criatura adjacente e aplicar uma técnica marcial mesmo que já tenha usado todas as técnicas marciais no seu turno.
O Guerreiro pode usar Recuperar Fôlego, Mestre das Armas e Surto de Ação 2 vezes por descanso longo.
MELHORIA NÍVEL 16:
O Guerreiro aprende mais uma técnica marcial, realiza mais um ataque extra na sua ação padrão e pode aplicar uma técnica marcial em todos os seus ataques com armas.
O Guerreiro pode usar Recuperar Fôlego, Mestre das Armas e Surto de Ação 3 vezes por descanso longo.
Mestre da Guerra (12 Estamina) — Uma vez por descanso longo, o Guerreiro tem crítico garantido em todos os seus ataques até o fim da próxima rodada.`,
    },
    {
      id: "page-classe-barbaro",
      pageNumber: 6,
      title: "Classe: Bárbaro",
      chapter: "Bárbaro",
      section: "Classes Combatentes",
      imagePath: "/books/livro-de-regras/pages/classe-barbaro.jpg",
      description:
        "Ficha completa da classe Combatente Bárbaro: Fúria Primitiva e melhorias dos níveis 6, 11 e 16 (Incontrolável, Fôlego Selvagem e Força Brutal).",
      keywords: [
        "bárbaro",
        "classe bárbaro",
        "classe combatente",
        "fúria primitiva",
        "fúria",
        "incontrolável",
        "fôlego selvagem",
        "força brutal",
        "melhoria nível 6",
        "melhoria nível 11",
        "melhoria nível 16",
        "reduzir dano físico",
        "terreno difícil",
        "intimidar",
        "estamina",
        "machado",
      ],
      displayOrder: 6,
      status: "published",
      ruleVersion: "1.5",
      kind: "image",
      transcription: `BÁRBARO — Mundo de Tramas • Classe Combatente.
Vida: +4 | Estamina: +2 | Mana: 0.
"Esqueça a armadura pesada e os planos bonitos. Quando o sangue ferve e a fúria toma conta, não existe dor — só o peso do machado e quem cai primeiro."
FÚRIA PRIMITIVA:
Tipo: Ação Bônus • Tempo: 1 minuto • Custo: 4 Estamina • Usos: 2.
O Bárbaro libera uma força violenta que aumenta sua capacidade de combate e resistência. Enquanto estiver em Fúria, você soma seu valor de Força como dano adicional no ataque bem-sucedido e testes de Perícias baseados em Força, além de reduzir dano físico igual ao seu valor de Constituição.
Enquanto estiver em Fúria, o Bárbaro não pode conjurar magias ou realizar ações que exijam concentração, pois seu corpo é guiado pelo instinto e pela agressividade. A Fúria termina quando o combate se encerra ou quando o Bárbaro passa uma rodada sem atacar ou sofrer ameaças.
MELHORIA NÍVEL 6:
O número de usos da Fúria antes de um descanso aumenta em 1. Você sofre apenas metade do dano de ataques físicos e recebe vantagem em testes para andar em terreno difícil.
Incontrolável (4 Estamina) — Você aumenta o dado de dano da sua arma em um passo até o fim da rodada. Você pode usar Incontrolável por uma quantidade de vezes igual aos usos da sua Fúria.
MELHORIA NÍVEL 11:
O número de usos da Fúria antes de um descanso aumenta em 1. Além disso, ao derrotar uma criatura, você pode realizar um ataque adicional a outra criatura adjacente.
Fôlego Selvagem (8 Estamina) — Você recupera vida igual ao seu valor de Constituição. Fôlego Selvagem pode ser usado por uma quantidade de vezes igual aos usos da sua Fúria.
MELHORIA NÍVEL 16:
O número de usos da Fúria antes de um descanso aumenta em 1. Você recebe vantagem para intimidar uma criatura hostil e aplicar uma penalidade de -10 no ataque dela por uma rodada.
Força Brutal (12 Estamina) — Você aumenta o dano da sua arma com mais um dado do mesmo tipo. Força Brutal pode ser usado por uma quantidade de vezes igual aos usos da sua Fúria.`,
    },

    // =========================================================================
    // ABERTURA 4 (Págs. 07–08): Atributos e Evolução | Atributos e Modificadores
    // =========================================================================
    {
      id: "page-04-atributos-e-evolucao",
      pageNumber: 7,
      title: "Sistema de Atributos e Evolução",
      chapter: "Atributos e Evolução",
      section: "Atributos & Evolução",
      imagePath: "/books/livro-de-regras/pages/sistema-atributos-e-evolucao.jpg",
      description:
        "Regras de distribuição dos 10 pontos iniciais de atributo, tabela completa de progressão do nível 1 ao 20 (raça, talentos, ascensão) e Despertar de Habilidade.",
      keywords: [
        "atributos",
        "evolução",
        "força",
        "destreza",
        "constituição",
        "inteligência",
        "sabedoria",
        "carisma",
        "for",
        "des",
        "con",
        "int",
        "sab",
        "car",
        "despertar de habilidade",
        "poder mágico",
        "habilidade marcial",
        "habilidade da raça",
        "talento",
        "ascensão",
        "progressão de nível",
        "nível 20",
        "pontos de atributo",
        "pontos de domínio",
        "aumento de passo",
        "balanceamento",
        "vida",
        "estamina",
        "mana",
      ],
      displayOrder: 7,
      status: "published",
      ruleVersion: "2.0",
      kind: "image",
      transcription: `SISTEMA DE ATRIBUTOS E EVOLUÇÃO — Regras de atributos, progressão por nível e despertar de habilidades.
1. Atributos iniciais — Nível 1: O personagem começa com 10 pontos de atributo para distribuir livremente entre os seis atributos.
Força (FOR): Poder físico e força muscular.
Destreza (DES): Agilidade, precisão e reflexos.
Constituição (CON): Resistência física, Vida e Estamina.
Inteligência (INT): Conhecimento, raciocínio e Mana.
Sabedoria (SAB): Percepção, intuição e discernimento.
Carisma (CAR): Persuasão, presença e influência.
Regras de distribuição inicial: Todos os atributos começam em 0. Nenhum atributo pode ultrapassar +3 durante a criação. Os atributos são representados diretamente pelos modificadores, sem valores-base.
2. Progressão de Nível:
Nível 1: Escolha seu Perfil, a Classe correspondente e receba os benefícios para este nível.
Nível 2: Desperta um Poder Mágico ou Habilidade Marcial.
Nível 3: Aumento de um atributo em 2 pontos ou dois atributos em 1 ponto.
Nível 4: Aumento de passo nos dados de recursos.
Nível 5: Recebe uma habilidade da sua raça.
Nível 6: Receba os benefícios de Perfil e Classe para este nível.
Nível 7: Desperta um Poder Mágico ou Habilidade Marcial.
Nível 8: Aumento de um atributo em 2 pontos ou dois atributos em 1 ponto.
Nível 9: Aumento de passo nos dados de recursos.
Nível 10: Escolha um Talento.
Nível 11: Receba os benefícios de Perfil e Classe para este nível.
Nível 12: Desperta um Poder Mágico ou Habilidade Marcial.
Nível 13: Aumento de um atributo em 2 pontos ou dois atributos em 1 ponto.
Nível 14: Aumento de passo nos dados de recursos.
Nível 15: Escolha um Talento.
Nível 16: Receba os benefícios de Perfil e Classe para este nível.
Nível 17: Desperta um Poder Mágico ou Habilidade Marcial.
Nível 18: Aumento de um atributo em 2 pontos ou dois atributos em 1 ponto.
Nível 19: Aumento de passo nos dados de recursos.
Nível 20: Ascensão.
3. Despertar de Habilidade: Ao receber um Despertar, o jogador pode escolher uma nova magia ou técnica. A habilidade começa na categoria Básica, com 50% dos Pontos de Domínio necessários para aprendê-la. O restante deverá ser conquistado através do treinamento.
4. Progressão total até o nível 20: 10 Pontos de atributo iniciais, 8 Pontos de atributo conquistados, 4 Despertares de Habilidade, 4 Aumentos de passo (recursos). Total de pontos de atributo no nível 20: 18 pontos.
Observação de balanceamento: Os 10 pontos iniciais e o limite inicial de +3 são sugestões. Como os modificadores também influenciam o crescimento de recursos e o tempo de treinamento, é importante evitar atributos excessivamente elevados no início da campanha. Os aumentos de passo aplicam-se aos dados de recursos (Vida, Estamina e Mana); Ataque e Defesa usam sempre o dado padrão 1d12.`,
    },
    {
      id: "page-05-atributos-e-modificadores",
      pageNumber: 8,
      title: "Atributos e Modificadores",
      chapter: "Atributos e Modificadores",
      section: "Atributos & Evolução",
      imagePath:
        "/books/livro-de-regras/pages/page-05-atributos-e-modificadores.png",
      description:
        "Sistema simplificado de Ataques por Passos, papel direto dos modificadores, cálculo de ataques físicos e mágicos e tabela de passos por nível.",
      keywords: [
        "atributos e modificadores",
        "modificador",
        "for",
        "des",
        "con",
        "int",
        "sab",
        "car",
        "ataque físico pesado",
        "ataque físico ágil",
        "ataque mágico",
        "dado por passo",
        "passos por nível",
        "guerreiro",
        "assassino",
        "feiticeiro",
        "vida",
        "estamina",
        "mana",
        "constituição",
        "esquiva",
      ],
      displayOrder: 8,
      status: "published",
      ruleVersion: "1.0",
      kind: "image",
      transcription: `Atributos e Modificadores — Sistema simplificado de Ataques por Passos.
Atributos: FOR (Ataques físicos pesados), DES (Ataques físicos ágeis, precisão e esquiva), CON (Vida, estamina e resistência), INT (Ataques mágicos e mana), SAB (Percepção e resistência mental), CAR (Influência e habilidades sociais).
Importante: Os atributos não possuem valor numérico separado. Eles são representados diretamente pelo modificador. Exemplo: Força +3.
Como calcular o ataque: Ataque = Dado por Passo + Modificador. Ataque físico pesado: Dado + FOR. Ataque físico ágil: Dado + DES. Ataque mágico: Dado + INT.
Passos por nível: Nível 1-4 (Guerreiro 1d8, Feiticeiro 1d4), Nível 5-8 (Guerreiro 1d10, Feiticeiro 1d6), Nível 9-12 (Guerreiro 1d12, Feiticeiro 1d8), Nível 13-16 (Guerreiro 1d12 + 1, Feiticeiro 1d10), Nível 17-20 (Guerreiro 1d12 + 2, Feiticeiro 1d12). Após atingir 1d12, cada novo passo acrescenta +1 à rolagem.
Exemplos: Guerreiro: FOR +3 -> 1d8 + 3. Assassino: DES +4 -> 1d8 + 4. Feiticeiro: INT +3 -> 1d4 + 3.
A cada 4 níveis: +1 passo no ataque, +1 em um atributo.
Resumo: Os passos mostram a evolução da classe. Os modificadores mostram a capacidade do personagem.`,
    },

    // =========================================================================
    // ABERTURA 5 (Págs. 09–10): Sistema de Perícias | Perícias Disponíveis
    // =========================================================================
    {
      id: "page-sistema-de-pericias",
      pageNumber: 9,
      title: "Sistema de Perícias",
      chapter: "Sistema de Perícias",
      section: "Perícias",
      imagePath: "/books/livro-de-regras/pages/sistema-de-pericias.jpg",
      description:
        "Todas as 31 perícias (incluindo Luta e Pontaria), escala de dados por atributo (1d4 até 1d12+1...) e uso em combate unificado 1d12.",
      keywords: [
        "perícias",
        "sistema de perícias",
        "31 perícias",
        "escala por atributo",
        "luta",
        "pontaria",
        "arcanismo",
        "1d4",
        "1d6",
        "1d8",
        "1d10",
        "1d12",
        "testes comuns",
        "em combate",
        "alquimia",
        "percepção",
        "valor",
        "atributos",
      ],
      displayOrder: 9,
      status: "published",
      ruleVersion: "2.0",
      kind: "image",
      transcription: `SISTEMA DE PERÍCIAS — Mundo de Tramas — Todas as 31 perícias e escala por atributo.
1. COMO FUNCIONAM AS PERÍCIAS:
Tabela Atributo -> Dado: 0 (1d4), +1 (1d6), +2 (1d8), +3 (1d10), +4 (1d12), +5+ (1d12+1...).
Testes comuns: o valor do atributo define automaticamente o dado da perícia (sem distribuir pontos).
Em combate (1d12): Luta (corpo a corpo), Pontaria (distância) e Arcanismo (magia) somam-se ao dado padrão 1d12 + Atributo.
2. LISTA COMPLETA DAS 31 PERÍCIAS:
FORÇA (FOR) — 5 PERÍCIAS: Atletismo (Correr, saltar, escalar e nadar), Ferraria (Forjar, manter e reparar armas/armaduras), Intimidação Física (Impor medo pelo porte ou força), Esforço (Levantar, empurrar ou quebrar objetos), Luta (Combate corpo a corpo com armas ou mãos livres).
DESTREZA (DES) — 5 PERÍCIAS: Acrobacia (Equilíbrio, cambalhotas e quedas), Furtividade (Mover-se em silêncio e se esconder), Ladinagem (Abrir fechaduras, desarmar armadilhas), Pilotagem (Conduzir montarias, carroças e veículos), Pontaria (Ataques à distância — arcos, bestas, armas de fogo).
CONSTITUIÇÃO (CON) — 1 PERÍCIA: Vigor (Resistir a venenos, fadiga, frio e doenças).
INTELIGÊNCIA (INT) — 8 PERÍCIAS: Arcanismo (Conhecimento arcano e ataques mágicos), Runas (Ler, inscrever e ativar símbolos mágicos), Alquimia (Poções, venenos, elixires e reagentes), História (Reinos, guerras, lendas e linhagens), Investigação (Encontrar pistas, deduzir e analisar cenas), Religião (Deuses, cultos, rituais e entidades), Análise Tática (Ler o campo de batalha e pontos fracos), Engenharia (Mecanismos, estruturas e engenhocas).
SABEDORIA (SAB) — 6 PERÍCIAS: Valor (Coragem, enfrentar o medo e testes de Sanidade), Percepção (Notar detalhes, emboscadas e sons), Intuição (Perceber mentiras e intenções ocultas), Sobrevivência (Rastrear, caçar e se orientar na natureza), Medicina (Estabilizar feridos e tratar doenças), Adestramento (Acalmar, treinar e lidar com animais).
CARISMA (CAR) — 6 PERÍCIAS: Persuasão (Convencer com argumentos e diplomacia), Enganação (Mentir, blefar e disfarçar intenções), Intimidação (Ameaçar e dobrar pela presença), Atuação (Música, teatro, disfarce e expressão), Liderança (Inspirar e coordenar aliados em ação), Negociação (Barganhar preços, acordos e contratos).`,
    },
    {
      id: "page-pericias-disponiveis",
      pageNumber: 10,
      title: "Perícias Disponíveis",
      chapter: "Perícias Disponíveis",
      section: "Perícias",
      imagePath: "/books/livro-de-regras/pages/pericias-disponiveis.jpg",
      description:
        "Lista completa das 31 perícias organizadas por atributo (com Luta em FOR e Pontaria em DES) e resumo rápido de evolução e proficiência.",
      keywords: [
        "perícias disponíveis",
        "31 perícias",
        "atletismo",
        "ferraria",
        "intimidação física",
        "esforço",
        "luta",
        "acrobacia",
        "furtividade",
        "ladinagem",
        "pilotagem",
        "pontaria",
        "vigor",
        "arcanismo",
        "runas",
        "alquimia",
        "história",
        "investigação",
        "religião",
        "análise tática",
        "engenharia",
        "valor",
        "percepção",
        "intuição",
        "sobrevivência",
        "medicina",
        "adestramento",
        "persuasão",
        "enganação",
        "intimidação",
        "atuação",
        "liderança",
        "negociação",
        "proficiência",
      ],
      displayOrder: 10,
      status: "published",
      ruleVersion: "2.0",
      kind: "image",
      transcription: `PERÍCIAS DISPONÍVEIS — Lista organizada por atributo.
FORÇA (FOR):
Atletismo: Escalar, nadar, saltar e correr.
Ferraria: Forjar, reparar e manter equipamentos.
Intimidação Física: Ameaçar usando força e presença.
Esforço: Levantar, empurrar, arrastar e quebrar objetos.
Luta: Combate corpo a corpo com armas ou mãos livres.
DESTREZA (DES):
Acrobacia: Equilíbrio, saltos e movimentos ágeis.
Furtividade: Mover-se sem ser percebido.
Ladinagem: Abrir fechaduras, furtar e desarmar mecanismos.
Pilotagem: Conduzir veículos e embarcações.
Pontaria: Ataques à distância com arcos, bestas e armas de fogo.
CONSTITUIÇÃO (CON):
Vigor: Suportar cansaço, esforço e condições físicas adversas.
INTELIGÊNCIA (INT):
Arcanismo: Entender magias e fenômenos sobrenaturais.
Runas: Ler, interpretar e criar runas.
Alquimia: Criar poções, venenos e substâncias.
História: Lembrar fatos, povos e eventos antigos.
Investigação: Analisar pistas e encontrar respostas.
Religião: Conhecer deuses, cultos e rituais.
Análise Tática: Analisar inimigos, formas de luta e batalhas.
Engenharia: Entender estruturas, mecanismos e construções.
SABEDORIA (SAB):
Valor: Enfrentar medo, coragem e sanidade.
Percepção: Notar detalhes, sons e perigos.
Intuição: Perceber intenções e mentiras.
Sobrevivência: Rastrear, caçar e viver na natureza.
Medicina: Tratar ferimentos e doenças.
Adestramento: Lidar, treinar e entender animais.
CARISMA (CAR):
Persuasão: Convencer com argumentos.
Enganação: Mentir, blefar e manipular.
Intimidação: Pressionar com palavras e presença.
Atuação: Interpretar, cantar e entreter.
Liderança: Comandar, inspirar e organizar pessoas.
Negociação: Barganhar e fechar acordos.
Resumo rápido: Todas as perícias começam em 0: ao usar uma perícia de valor 0, usa-se só o valor do atributo relacionado. Evolução por atributo: cada +1 no atributo sobe +1 passo nas perícias dele (0 -> 1d4 -> 1d6 -> 1d8 -> 1d10 -> 1d12). Proficiência (máx. 2 perícias): concede +1 passo extra na perícia escolhida. Para fazer um teste: role o dado da perícia e some o atributo correspondente.`,
    },

    // =========================================================================
    // ABERTURA 6 (Págs. 11–12): Tabela de Proficiências | Sistema de Ataque e Defesa
    // =========================================================================
    {
      id: "page-tabela-de-proficiencias",
      pageNumber: 11,
      title: "Tabela de Proficiências",
      chapter: "Proficiências",
      section: "Proficiências & Combate",
      imagePath: "/books/livro-de-regras/pages/tabela-de-proficiencias.png",
      description:
        "Hierarquia das 6 proficiências iniciais (2 por Perfil, 2 por Raça e 2 por Classe), regra de repetição e tabelas completas das 13 raças e 18 classes.",
      keywords: [
        "proficiências",
        "tabela de proficiências",
        "6 proficiências",
        "hierarquia",
        "repetição",
        "perfil arcanista",
        "perfil combatente",
        "proficiências por raça",
        "proficiências por classe",
        "criação de ficha",
        "luta",
        "pontaria",
        "arcanismo",
        "runas",
        "atletismo",
        "ferraria",
        "análise tática",
      ],
      displayOrder: 11,
      status: "published",
      ruleVersion: "2.0",
      kind: "image",
      transcription: `TABELA DE PROFICIÊNCIAS — Mundo de Tramas — Hierarquia: 2 por Perfil • 2 por Raça • 2 por Classe.
1. REGRAS DE PROFICIÊNCIA (TOTAL: 6 PROFICIÊNCIAS):
Efeito: cada proficiência concede +1 passo extra na perícia (sobre o passo do atributo).
Hierarquia: você recebe 2 proficiências pelo Perfil, 2 pela Raça e 2 pela Classe.
Repetição: se receber proficiência em uma perícia que já possui, escolha outra no lugar.
2. PROFICIÊNCIAS POR PERFIL (+2 PROFICIÊNCIAS):
PERFIL ARCANISTA: Arcanismo • Runas — Base mágica e domínio de símbolos arcanos.
PERFIL COMBATENTE: Luta • Atletismo — Treino marcial e preparo físico de batalha.
3. PROFICIÊNCIAS POR RAÇA (+2 PROFICIÊNCIAS):
RAÇAS (1 A 7): Humano (Persuasão + 1 à escolha), Orc (Intimidação Física, Esforço), Goblinoide (Furtividade, Ladinagem), Tiefling (Enganação, Intimidação), Anão (Ferraria, Vigor), Halfling (Acrobacia, Furtividade), Elfo Comum (Percepção, Sobrevivência).
RAÇAS (8 A 13): Alto Elfo (Arcanismo, História), Draconato (Intimidação, Valor), Meio-Orc (Esforço, Vigor), Meio-Elfo (Persuasão, Intuição), Golias (Atletismo, Esforço), Ferais (Percepção, Sobrevivência* — pode variar conforme a linhagem, com o mestre).
4. PROFICIÊNCIAS POR CLASSE (+2 PROFICIÊNCIAS):
ARCANISTAS (8 CLASSES): Mago (História, Investigação), Feiticeiro (Intimidação, Persuasão), Bruxo (Enganação, Religião), Druida (Sobrevivência, Adestramento), Clérigo (Religião, Medicina), Elementalista (Percepção, Valor), Alquimista (Alquimia, Medicina), Invocador (Religião, Análise Tática).
COMBATENTES (10 CLASSES): Guerreiro (Análise Tática, Vigor), Bárbaro (Intimidação Física, Sobrevivência), Cavaleiro (Liderança, Valor), Lutador (Acrobacia, Vigor), Lanceiro (Análise Tática, Percepção), Espadachim (Acrobacia, Atuação), Ladino (Furtividade, Ladinagem), Pistoleiro (Pontaria, Engenharia), Arqueiro (Pontaria, Percepção), Ninja (Furtividade, Acrobacia).
Exemplo de Repetição: Alto Elfo (Arcanismo, História) + Arcanista (Arcanismo, Runas) -> Arcanismo repete; o jogador escolhe 1 perícia livre no lugar.
PASSO A PASSO NA CRIAÇÃO DE FICHA: 1º Anote as 2 do Perfil -> 2º Some as 2 da Raça -> 3º Some as 2 da Classe -> 4º Troque repetições! Cada proficiência eleva a perícia em +1 passo (ex.: 0 -> 1d4, 1d4 -> 1d6, 1d6 -> 1d8).`,
    },
    {
      id: "page-sistema-ataque-e-defesa",
      pageNumber: 12,
      title: "Sistema de Ataque e Defesa",
      chapter: "Ataque e Defesa",
      section: "Proficiências & Combate",
      imagePath: "/books/livro-de-regras/pages/sistema-ataque-e-defesa.jpg",
      description:
        "Sistema de combate unificado com dado padrão 1d12: fórmulas de Ataque (Luta, Pontaria, Arcanismo), Defesa (Esquiva, Aparar, Bloqueio) e exemplos práticos.",
      keywords: [
        "ataque e defesa",
        "sistema de ataque e defesa",
        "combate",
        "dado padrão 1d12",
        "1d12",
        "como atacar",
        "como defender",
        "luta",
        "pontaria",
        "arcanismo",
        "corpo a corpo",
        "à distância",
        "ataque mágico",
        "esquiva",
        "aparar",
        "bloqueio",
        "acerto",
        "golpe evitado",
        "broquel",
        "couro sombrio",
      ],
      displayOrder: 12,
      status: "published",
      ruleVersion: "2.0",
      kind: "image",
      transcription: `SISTEMA DE ATAQUE E DEFESA — Mundo de Tramas — Dado padrão 1d12 para combate.
1. VISÃO GERAL — DADO PADRÃO 1D12:
Todo teste de Ataque e Defesa usa o dado padrão: 1d12.
Ataques e defesas não evoluem mais por passos. O dado base é sempre 1d12, somado à Perícia, ao Atributo e aos bônus de equipamento.
2. COMO ATACAR:
Ataque = 1d12 + Perícia + Atributo (+ Bônus da Arma).
Corpo a Corpo: Perícia Luta, Atributo FOR (ou DES) — Espada, machado, adaga.
À Distância: Perícia Pontaria, Atributo DES — Arco, besta, arma de fogo.
Mágico: Perícia Arcanismo, Atributo INT — Magias e catalisadores.
3. COMO DEFENDER:
Defesa = 1d12 + Atributo (+ Armadura / Escudo / Arma).
ESQUIVA: 1d12 + DES — Desviar do golpe com agilidade.
APARAR: 1d12 + FOR — Desviar usando a arma ou broquel.
BLOQUEIO: 1d12 + CON — Absorver com armadura ou escudo.
4. RESOLUÇÃO E EXEMPLOS PRÁTICOS:
Ataque >= Defesa -> Acerto! | Defesa > Ataque -> Golpe Evitado!
Guerreiro (Espada): 1d12 + Luta + FOR (+ bônus da espada).
Mago (Magia): 1d12 + Arcanismo + INT (+ bônus da varinha).
Ladina (Esquiva): 1d12 + DES (+ bônus do Couro sombrio).
RESUMO: Um único dado padrão (1d12) para atacar e defender. Quem domina sua Perícia e Atributo tem vantagem constante no combate.`,
    },

    // =========================================================================
    // ABERTURA 7 (Págs. 13–14): Sistema de Armas | Armaduras e Escudos
    // =========================================================================
    {
      id: "page-sistema-de-armas",
      pageNumber: 13,
      title: "Sistema de Armas",
      chapter: "Armas e Catalisadores",
      section: "Equipamentos",
      imagePath: "/books/livro-de-regras/pages/sistema-de-armas.jpg",
      description:
        "Tabelas de armas corpo a corpo, armas à distância, catalisadores arcanos e regras gerais de acerto, dano, aparar, recarga e dupla empunhadura.",
      keywords: [
        "armas",
        "sistema de armas",
        "corpo a corpo",
        "à distância",
        "catalisadores arcanos",
        "acerto",
        "dano",
        "aparar",
        "potência",
        "duas mãos",
        "recarga",
        "dupla empunhadura",
        "adaga",
        "espada curta",
        "espada longa",
        "rapieira",
        "katana",
        "montante",
        "machado",
        "maça",
        "martelo de guerra",
        "lança",
        "alabarda",
        "foice de guerra",
        "chicote",
        "bastão",
        "manoplas",
        "funda",
        "arco curto",
        "arco longo",
        "besta leve",
        "besta pesada",
        "pistola",
        "revólver",
        "mosquete",
        "shuriken",
        "varinha",
        "cajado arcano",
        "báculo ritualístico",
        "grimório",
        "orbe arcano",
        "cetro",
        "cristal elemental",
        "símbolo sagrado",
        "adaga ritualística",
      ],
      displayOrder: 13,
      status: "published",
      ruleVersion: "1.1",
      kind: "image",
      transcription: `SISTEMA DE ARMAS — Bônus, efeitos e estilos de combate.
Como funciona: As armas não possuem dado de dano próprio. Em vez disso, modificam o dado de ataque, o dano e alguns efeitos especiais do personagem. Acerto = bônus na rolagem de ataque. Dano = bônus no dano causado. Efeito especial = vantagem única da arma.
Armas corpo a corpo:
Adaga: Acerto +1, Dano —, Efeito especial: Pode ser arremessada até 6 m.
Espada curta: Acerto +1, Dano —, Efeito especial: +1 ao Aparar.
Espada longa: Acerto —, Dano +1, Efeito especial: +1 ao Aparar.
Rapieira: Acerto +2, Dano —, Efeito especial: Utiliza Destreza.
Katana: Acerto —, Dano +2, Efeito especial: Utiliza Força ou Destreza.
Montante: Acerto -1, Dano +3, Efeito especial: Exige duas mãos.
Machado de batalha: Acerto —, Dano +2, Efeito especial: —.
Machado pesado: Acerto -1, Dano +3, Efeito especial: Exige duas mãos.
Maça: Acerto —, Dano +1, Efeito especial: Ignora 1 ponto de armadura.
Martelo de guerra: Acerto -1, Dano +2, Efeito especial: Ignora 2 pontos de armadura.
Lança: Acerto +1, Dano —, Efeito especial: Alcance de 3 m.
Alabarda: Acerto —, Dano +2, Efeito especial: Alcance de 3 m e exige duas mãos.
Foice de guerra: Acerto -1, Dano +2, Efeito especial: +1 em derrubadas.
Chicote: Acerto +1, Dano -1, Efeito especial: Alcance de 3 m.
Bastão: Acerto —, Dano —, Efeito especial: +2 ao Aparar.
Manoplas: Acerto +1, Dano +1, Efeito especial: Permite técnicas desarmadas.
Armas à distância:
Funda: Acerto +1, Dano -1, Alcance 12 m, Efeito especial: —.
Arco curto: Acerto +1, Dano —, Alcance 18 m, Efeito especial: —.
Arco longo: Acerto —, Dano +2, Alcance 30 m, Efeito especial: Exige duas mãos.
Besta leve: Acerto +2, Dano —, Alcance 24 m, Efeito especial: Exige recarga.
Besta pesada: Acerto —, Dano +3, Alcance 36 m, Efeito especial: Exige recarga e duas mãos.
Pistola: Acerto +1, Dano +1, Alcance 15 m, Efeito especial: Exige munição.
Revólver: Acerto —, Dano +2, Alcance 18 m, Efeito especial: Exige munição.
Mosquete: Acerto -1, Dano +4, Alcance 40 m, Efeito especial: Exige recarga e duas mãos.
Shuriken: Acerto +2, Dano -1, Alcance 9 m, Efeito especial: Arremesso.
Catalisadores arcanos:
Varinha: +1 no acerto de magias.
Cajado arcano: +1 no dano mágico.
Báculo ritualístico: +1 na potência de efeitos mágicos.
Grimório: +5 no treinamento de magias contidas nele.
Orbe arcano: +1 na Resistência Mental.
Cetro: +1 na potência de encantamentos.
Cristal elemental: +2 no dano mágico de um elemento.
Símbolo sagrado: +1 nas rolagens de cura mágica.
Adaga ritualística: +1 na potência de maldições.
Regras gerais: Acerto modifica a rolagem de ataque. Dano modifica o dano causado após acertar. Aparar modifica a Defesa realizada com arma. Potência modifica rolagens de efeitos contra Resistência. Duas mãos impede usar escudo ou outra arma. Recarga exige ação bônus para recarregar. Dupla empunhadura: os bônus de duas armas não se somam.
Filosofia do sistema: cada arma oferece um estilo próprio de combate. Nenhuma arma deve ser melhor em tudo.`,
    },
    {
      id: "page-armaduras-e-escudos",
      pageNumber: 14,
      title: "Armaduras e Escudos",
      chapter: "Armaduras e Escudos",
      section: "Equipamentos",
      imagePath: "/books/livro-de-regras/pages/armaduras-e-escudos.jpg",
      description:
        "Tabela completa de armaduras leves, médias, pesadas e escudos com bônus de Defesa (DEF), Redução (RED), Durabilidade (DUR), efeitos e requisitos.",
      keywords: [
        "armaduras",
        "escudos",
        "armaduras leves",
        "armaduras médias",
        "armaduras pesadas",
        "def",
        "red",
        "dur",
        "durabilidade",
        "redução de dano",
        "requisitos de uso",
        "traje acolchoado",
        "couro simples",
        "couro reforçado",
        "couro sombrio",
        "traje de duelista",
        "manto arcano",
        "gibão de anéis",
        "cota de malha",
        "armadura de escamas",
        "brigandina",
        "peitoral de aço",
        "armadura de caçador",
        "malha pesada",
        "armadura lamelar",
        "meia armadura de placas",
        "armadura completa de placas",
        "armadura de gladiator",
        "armadura de fortaleza",
        "broquel",
        "escudo de madeira",
        "escudo redondo",
        "escudo de ferro",
        "escudo de cavaleiro",
        "escudo de aço",
        "escudo torre",
        "escudo bastião",
      ],
      displayOrder: 14,
      status: "published",
      ruleVersion: "1.1",
      kind: "image",
      transcription: `ARMADURAS E ESCUDOS — Tabela simples de defesa, redução, durabilidade e efeitos.
Como funciona: DEF = bônus no teste de Defesa. RED = dano reduzido. DUR = quantos usos de redução o equipamento suporta. Sempre que o equipamento reduzir dano, perde 1 ponto de Durabilidade.
ARMADURAS LEVES:
Traje acolchoado: DEF +1, RED 1, DUR 3, Efeito: Nenhum.
Couro simples: DEF +1, RED 1, DUR 4, Efeito: Sem penalidade de Furtividade.
Couro reforçado: DEF +1, RED 1, DUR 5, Efeito: +1 contra empurrões.
Couro sombrio: DEF +1, RED 1, DUR 3, Efeito: +1 em Furtividade.
Traje de duelista: DEF +1, RED 1, DUR 3, Efeito: +1 ao Aparar.
Manto arcano: DEF +1, RED 1, DUR 2, Efeito: +1 na Resistência Mental.
ARMADURAS MÉDIAS:
Gibão de anéis: DEF +2, RED 2, DUR 4, Efeito: Nenhum.
Cota de malha: DEF +2, RED 2, DUR 5, Efeito: +1 contra sangramento.
Armadura de escamas: DEF +2, RED 2, DUR 6, Efeito: -1 em Furtividade.
Brigandina: DEF +2, RED 2, DUR 5, Efeito: +1 contra derrubadas.
Peitoral de aço: DEF +2, RED 2, DUR 7, Efeito: -1 em Furtividade.
Armadura de caçador: DEF +2, RED 2, DUR 4, Efeito: +1 em Sobrevivência.
ARMADURAS PESADAS:
Malha pesada: DEF +3, RED 3, DUR 6, Efeito: -1 na Esquiva.
Armadura lamelar: DEF +3, RED 3, DUR 7, Efeito: -1 na Esquiva.
Meia armadura de placas: DEF +3, RED 3, DUR 8, Efeito: -1 na Esquiva e Furtividade.
Armadura completa de placas: DEF +3, RED 3, DUR 9, Efeito: -2 na Esquiva.
Armadura de gladiator: DEF +3, RED 3, DUR 5, Efeito: +1 contra derrubadas.
Armadura de fortaleza: DEF +3, RED 3, DUR 10, Efeito: -2 na Esquiva e -3 m de movimento.
ESCUDOS:
Broquel: DEF +1, RED 1, DUR 3, Efeito: +1 ao Aparar com o escudo.
Escudo de madeira: DEF +1, RED 1, DUR 4, Efeito: Nenhum.
Escudo redondo: DEF +1, RED 1, DUR 5, Efeito: +1 contra empurrões.
Escudo de ferro: DEF +1, RED 1, DUR 6, Efeito: Nenhum.
Escudo de cavaleiro: DEF +2, RED 2, DUR 6, Efeito: +1 contra derrubadas.
Escudo de aço: DEF +2, RED 2, DUR 7, Efeito: Nenhum.
Escudo torre: DEF +2, RED 2, DUR 8, Efeito: +1 no Bloqueio contra projéteis e -3 m de movimento.
Escudo bastião: DEF +2, RED 2, DUR 10, Efeito: +2 contra empurrões e -3 m de movimento.
Requisitos de uso: Armadura leve (Nenhum), Armadura média (Constituição +2), Armadura pesada (Constituição +3), Escudo leve (Força +1), Escudo pesado (Força +3).
Resumo rápido: Leve: mais mobilidade. Média: equilíbrio. Pesada: mais proteção. Escudos: defesa extra no Bloqueio. Ao chegar em 0 de DUR, o equipamento quebra e perde os bônus até ser reparado.`,
    },

    // =========================================================================
    // ABERTURA 8 (Págs. 15–16): Domínio de Magias e Técnicas | Lista de Técnicas Marciais
    // =========================================================================
    {
      id: "page-07-dominio-magias-tecnicas",
      pageNumber: 15,
      title: "Domínio de Magias e Técnicas",
      chapter: "Domínio de Magias e Técnicas",
      section: "Magias & Técnicas",
      imagePath:
        "/books/livro-de-regras/pages/dominio-magias-tecnicas.jpg",
      description:
        "Progressão de magias e técnicas (Básica, Mediana e Avançada), Pontos de Domínio (PD), treinamento diário, limite simultâneo e exemplo de Lança Flamejante.",
      keywords: [
        "domínio",
        "magias",
        "técnicas",
        "pontos de domínio",
        "pd",
        "básica",
        "mediana",
        "avançada",
        "treinamento",
        "afinidade",
        "tutor",
        "livro",
        "20 natural",
        "1 natural",
        "experiência",
        "conhecimento prévio",
        "limite de treinamento",
        "limite simultâneo",
        "metade do nível",
        "lança flamejante",
        "bola de fogo",
        "barreira arcana",
        "manipulação de mana",
        "mana",
        "estamina",
      ],
      displayOrder: 15,
      status: "published",
      ruleVersion: "1.2",
      kind: "image",
      transcription: `DOMÍNIO DE MAGIAS E TÉCNICAS — Toda habilidade nova começa Básica e evolui com treinamento.
1. Ideia central: Nova habilidade -> Básica -> Mediana -> Avançada. Não importa o nível do personagem: toda magia ou técnica nova começa na forma Básica.
2. Como evolui: Básica (Domínio necessário: 100 PD, Custo: 2 a 6 de Mana ou Estamina), Mediana (Domínio necessário: 350 PD, Custo: 7 a 12 de Mana ou Estamina), Avançada (Domínio necessário: 750 PD, Custo: 13 a 24 de Mana ou Estamina). PD = Pontos de Domínio.
3. Treinamento: Cada 30 minutos de treino = 1 rolagem de 1d20. Com afinidade: 1d20 + modificador. Com livro: +5. Com tutor: +10. 20 natural: dobra o resultado antes dos bônus. 1 natural: nenhum progresso. Tempo de treino por dia: Modificador +1 a +2 (1 hora, 2 rolagens), +3 a +4 (2 horas, 4 rolagens), +5 a +6 (3 horas, 6 rolagens), +7 a +8 (4 horas, 8 rolagens), +9 a +10 (5 horas, 10 rolagens).
4. Aprendizado pela experiência: Uso relevante (+2 PD), Aplicação criativa (+5 PD), Grande desafio (+10 PD), Descoberta extraordinária (+20 PD). O mestre concede apenas o maior bônus por cena.
5. Conhecimento prévio: Nenhum conhecimento (0%), Habilidade semelhante dominada (25%), Habilidade diretamente relacionada em forma avançada (50%). Os bônus não são cumulativos.
6. Limite de treinamento: O tempo diário de treinamento é compartilhado entre todas as habilidades. Exemplo: Bola de Fogo (1 hora), Barreira Arcana (1 hora), Manipulação de Mana (1 hora), Total: 3 horas. O jogador deve declarar a divisão do tempo antes das rolagens. Limite simultâneo: só é possível treinar habilidades e magias por vez igual à metade do seu nível. Ex.: um personagem nível 20 pode treinar 10 habilidades ao mesmo tempo.
7. Exemplo simples: Lança Flamejante — Básica (Lança uma chama em 1 alvo, Custo: 4 Mana, Domínio: 100 PD), Mediana (Dispara 3 lanças de fogo, Custo: 10 Mana, Domínio: 350 PD), Avançada (Invoca uma grande lança flamejante em área, Custo: 20 Mana, Domínio: 750 PD).
Resumo: o nível mostra a experiência do personagem. O domínio mostra o quanto ele treinou aquela habilidade.`,
    },
    {
      id: "page-lista-tecnicas-marciais",
      pageNumber: 16,
      title: "Lista de Técnicas Marciais",
      chapter: "Técnicas Marciais",
      section: "Magias & Técnicas",
      imagePath: "/books/livro-de-regras/pages/lista-tecnicas-marciais.jpg",
      description:
        "As 15 técnicas marciais oficiais ordenadas por custo de Estamina (2 a 8): Avanço, Empurrão, Desequilíbrio, Guarda Alta, Varrida, Golpe Atordoante, Corte Profundo, Proteção, Desarme, Golpe Preciso, Fintar, Ruptura, Quebra de Guarda, Pressão e Investida.",
      keywords: [
        "técnicas marciais",
        "lista de técnicas marciais",
        "estamina",
        "avanço",
        "empurrão",
        "desequilíbrio",
        "guarda alta",
        "varrida",
        "golpe atordoante",
        "corte profundo",
        "sangramento",
        "proteção",
        "desarme",
        "golpe preciso",
        "fintar",
        "ruptura",
        "quebra de guarda",
        "pressão",
        "investida",
        "ataque de oportunidade",
      ],
      displayOrder: 16,
      status: "published",
      ruleVersion: "2.0",
      kind: "image",
      transcription: `LISTA DE TÉCNICAS MARCIAIS — Mundo de Tramas • Ordenadas por custo de Estamina.
AVANÇO (2 Estamina): Após atingir uma criatura, você pode avançar até metade do seu deslocamento sem provocar ataques de oportunidade desse alvo.
EMPURRÃO (4 Estamina): O alvo deve realizar um teste de resistência de Força; em caso de falha, é empurrado em uma direção à sua escolha por uma distância em metros igual à metade do seu valor de Força.
DESEQUILÍBRIO (4 Estamina): Ao atingir uma criatura, você pode tentar derrubá-la. Caso ela falhe no teste de resistência de Força, ficará caída.
GUARDA ALTA (4 Estamina): Após realizar um ataque, você assume uma postura defensiva até o início do seu próximo turno, recebendo +1 em sua Defesa.
VARRIDA (4 Estamina): Você ataca as pernas de um alvo para reduzir seu deslocamento à metade até o fim da próxima rodada. O alvo deve realizar um teste de resistência de Constituição para evitar a condição.
GOLPE ATORDOANTE (6 Estamina): Seu ataque é direcionado a um ponto vulnerável. O alvo deve realizar um teste de resistência de Constituição ou ficará Incapaz de Esquivar até o início do próximo turno.
CORTE PROFUNDO (6 Estamina): Seu golpe provoca um ferimento persistente. O alvo deve realizar um teste de resistência de Constituição ou sofrerá dano de Sangramento até que obtenha sucesso no teste de resistência.
PROTEÇÃO (6 Estamina): Ao atingir uma criatura, você pode assumir uma posição entre ela e um aliado. Até o início do seu próximo turno, sempre que esse aliado for alvo de um ataque corpo a corpo, você pode se tornar o novo alvo.
DESARME (6 Estamina): Você tenta retirar a arma ou objeto que o alvo esteja empunhando. Caso ele falhe no teste de resistência de Força, deixa o objeto cair em um espaço adjacente.
GOLPE PRECISO (6 Estamina): Você concentra toda a força em um único ataque. Você recebe vantagem no teste de ataque da arma até o fim da rodada.
FINTAR (6 Estamina): Você engana a guarda do inimigo. O alvo deve fazer um teste de resistência de Sabedoria; em caso de falha, você recebe vantagem no próximo ataque contra esse alvo.
RUPTURA (6 Estamina): Seu ataque compromete a postura do adversário. O alvo deve fazer um teste de resistência de Sabedoria; em caso de falha, ele recebe desvantagem no próximo ataque que realizar contra você.
QUEBRA DE GUARDA (8 Estamina): Seu ataque abre a defesa do inimigo. Até o início do seu próximo turno, o alvo não pode usar Aparar e Bloqueio para se defender.
PRESSÃO (8 Estamina): Você provoca um ataque de oportunidade em um alvo que se mova adjacente a você, mesmo que esse alvo não saia do seu alcance.
INVESTIDA (8 Estamina): Ao atingir um alvo com a Investida, você soma ao dano aplicado metade do deslocamento percorrido e o alvo deve realizar um teste de resistência de Constituição ou será empurrado para trás metade do deslocamento percorrido.`,
    },

    // =========================================================================
    // ABERTURA 9 (Págs. 17–18): Sistema de Sanidade | Ficha de Personagem
    // =========================================================================
    {
      id: "page-sistema-de-sanidade",
      pageNumber: 17,
      title: "Sistema de Sanidade",
      chapter: "Sanidade e Pavor",
      section: "Sanidade & Ficha",
      imagePath: "/books/livro-de-regras/pages/sistema-de-sanidade.jpg",
      description:
        "Resistência mental, fórmula da Sanidade Máxima, tabelas por classe e raça, testes de Valor, Colapso, recuperação em descanso longo e Dado de Pavor.",
      keywords: [
        "sanidade",
        "sistema de sanidade",
        "sanidade máxima",
        "resistência mental",
        "horrores",
        "equilíbrio",
        "valor",
        "colapso",
        "pânico",
        "trauma",
        "recuperação de sanidade",
        "dado de pavor",
        "pavor",
        "vencer o pavor",
        "controlar o pavor",
        "sabedoria",
        "inteligência",
        "clérigo",
        "alto elfo",
      ],
      displayOrder: 17,
      status: "published",
      ruleVersion: "1.5",
      kind: "image",
      transcription: `SISTEMA DE SANIDADE — Mundo de Tramas — Resistência mental, horrores e equilíbrio.
1. FÓRMULA DA SANIDADE:
Sanidade Máxima = Base da Classe + Raça + SAB + INT.
Sobe automaticamente quando SAB ou INT aumentar. Arcanistas (base 10–14) • Combatentes (base 6–10).
2. SANIDADE BASE POR CLASSE:
ARCANISTAS (10–14): Clérigo 14, Mago 13, Druida 13, Elementalista 12, Alquimista 12, Feiticeiro 11, Invocador 11, Bruxo 10.
COMBATENTES (6–10): Ninja 10, Cavaleiro 9, Espadachim 9, Arqueiro 8, Guerreiro 8, Lanceiro 8, Lutador 8, Pistoleiro 7, Ladino 7, Bárbaro 6.
3. BÔNUS DE SANIDADE POR RAÇA (0 A +5):
Alto Elfo +5, Elfo Comum +4, Anão +4, Humano +3, Meio-Elfo +3, Halfling +3, Draconato +2, Golias +2, Tiefling +2, Meio-Orc +1, Orc 0, Goblinoide 0.
Ferais: bônus variável (0 a +5) conforme a linhagem, com o mestre.
4. TESTES, COLAPSO E RECUPERAÇÃO:
Role Valor (SAB) contra horrores ou ataques mentais. Falha: Leve (-1), Grave (-2 a -3), Extremo (-4+).
Colapso (0): pânico, trauma temporário ou desmaio.
Recuperação: descanso longo recupera 1d4 de Sanidade (apenas o dado). Esse dado sobe de passo (1d4 -> 1d6 -> 1d8 -> 1d10 -> 1d12) em ambientes seguros, cenas de alívio, apoio de aliados, Medicina ou fé (a critério do mestre).
5. DADO DE PAVOR:
Sob efeito de Pavor, role o Dado de Pavor (1d6) junto com seu teste. Qualquer dado com resultado inferior ao Dado de Pavor é anulado (vale 0); resultados iguais ou maiores são mantidos.
Pavor acumulado sobe de passo: 1d6 -> 1d8 -> 1d10 -> 1d12.
Vencer o Pavor (Gratuito): Tirar 1 no Dado de Pavor encerra a condição.
Controlar o Pavor (1 Sanidade): Reduz o Dado de Pavor em 1 passo antes do teste.`,
    },
    {
      id: "page-ficha-de-personagem",
      pageNumber: 18,
      title: "Ficha de Personagem",
      chapter: "Ficha de Personagem",
      section: "Sanidade & Ficha",
      imagePath: "/books/livro-de-regras/pages/ficha-de-personagem.jpg",
      description:
        "Modelo oficial da Ficha de Personagem de Mundo de Tramas: Dados Gerais, Recursos (Vida, Estamina, Mana e Sanidade), Atributos, Defesas e Ataques em 1d12, 31 Perícias e Inventário.",
      keywords: [
        "ficha",
        "ficha de personagem",
        "dados gerais",
        "recursos",
        "vida",
        "estamina",
        "mana",
        "sanidade",
        "atributos",
        "defesas",
        "ataques",
        "dado padrão 1d12",
        "perícias",
        "equipamentos",
        "inventário",
      ],
      displayOrder: 18,
      status: "published",
      ruleVersion: "2.0",
      kind: "image",
      transcription: `FICHA DE PERSONAGEM — Mundo de Tramas.
Nome, Retrato do personagem.
DADOS GERAIS: Perfil, Classe, Nível.
RECURSOS: Vida (Atual / Máxima), Estamina (Atual / Máxima), Mana (Atual / Máxima), Sanidade (Atual / Máxima).
ATRIBUTOS: Força (FOR), Destreza (DES), Constituição (CON), Inteligência (INT), Sabedoria (SAB), Carisma (CAR).
DEFESAS: Dado Padrão: 1d12. Esquiva (DES), Bloqueio (CON), Aparar (FOR). Armadura, RED, DUR.
ATAQUES: Dado Padrão: 1d12 (+ Perícia + Atrib.). Tabela: Arma / Magia, Acerto, Dano.
PERÍCIAS (31 perícias): FORÇA (Atletismo, Ferraria, Intimidação Física, Esforço, Luta), DESTREZA (Acrobacia, Furtividade, Ladinagem, Pilotagem, Pontaria), CONSTITUIÇÃO (Vigor), INTELIGÊNCIA (Arcanismo, Runas, Alquimia, História, Investigação, Religião, Análise Tática, Engenharia), SABEDORIA (Valor, Percepção, Intuição, Sobrevivência, Medicina, Adestramento), CARISMA (Persuasão, Enganação, Intimidação, Atuação, Liderança, Negociação).
EQUIPAMENTOS & INVENTÁRIO.`,
    },

    // =========================================================================
    // ABERTURA 10 (Pág. 19): Colofão — Fim do Livro de Regras
    // =========================================================================
    {
      id: "page-08-encerramento",
      pageNumber: 19,
      title: "Colofão — Fim do Livro de Regras",
      chapter: "Encerramento",
      section: "Encerramento",
      imagePath: null,
      description:
        "Página final ornamentada do Livro de Regras de Mundo de Tramas.",
      keywords: [
        "colofão",
        "encerramento",
        "fim",
        "edição",
        "mundo de tramas",
        "biblioteca",
      ],
      displayOrder: 19,
      status: "published",
      ruleVersion: "2.0",
      kind: "colophon",
      transcription:
        "Mundo de Tramas — Livro de Regras — Fim do Tomo I. Edição Digital Interativa v2.0. Este compêndio integra a Biblioteca de Mundo de Tramas.",
    },
  ],
};
