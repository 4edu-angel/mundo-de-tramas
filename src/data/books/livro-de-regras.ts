import type { BookManifest } from "@/types/book";

export const LIVRO_DE_REGRAS_MANIFEST: BookManifest = {
  id: "mundo-de-tramas-regras-v1",
  slug: "livro-de-regras",
  title: "MUNDO DE TRAMAS",
  subtitle: "LIVRO DE REGRAS",
  category: "Livro de Regras",
  edition: "1ª Edição Digital",
  ruleVersion: "1.0",
  coverImage: "/books/livro-de-regras/cover.jpg",
  spineTitle: "MUNDO DE TRAMAS",
  description:
    "Compêndio oficial de regras básicas para o RPG de mesa Mundo de Tramas: perfis, classes, evolução por nível, atributos, modificadores, ataques por passos e domínio de magias e técnicas.",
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
    {
      id: "page-01-indice",
      pageNumber: 1,
      title: "Índice Geral",
      chapter: "Índice",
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
      ruleVersion: "1.0",
      kind: "index",
      transcription:
        "Índice Geral — Mundo de Tramas, Livro de Regras. Capítulo 01: Índice Geral (Página 01). Capítulo 02: Sistema de Perfis e Classes (Página 02). Capítulo 03: Sistema de Aumento por Nível (Página 03). Capítulo 04: Sistema de Atributos e Evolução (Página 04). Capítulo 05: Atributos e Modificadores (Página 05). Capítulo 06: Ataques por Passos (Página 06). Capítulo 07: Domínio de Magias e Técnicas (Página 07). Capítulo 08: Colofão e Encerramento (Página 08).",
    },
    {
      id: "page-02-perfis-e-classes",
      pageNumber: 2,
      title: "Sistema de Perfis e Classes",
      chapter: "Perfis e Classes",
      imagePath: "/books/livro-de-regras/pages/page-02-perfis-e-classes.jpeg",
      description:
        "Base inicial dos perfis Arcanista e Combatente, dados-base de evolução, bônus de classe, progressão dos passos e fórmula definitiva de recursos.",
      keywords: [
        "perfis",
        "classes",
        "arcanista",
        "combatente",
        "vida",
        "estamina",
        "mana",
        "mago",
        "esticeiro",
        "feiticeiro",
        "bruxo",
        "druida",
        "clérigo",
        "elementalista",
        "alquimista",
        "invocador",
        "guerreiro",
        "espadachim",
        "ladino",
        "cavaleiro",
        "arqueiro",
        "ninja",
        "lanceiro",
        "pistoleiro",
        "constituição",
        "inteligência",
        "fórmula definitiva",
        "progressão dos passos",
      ],
      displayOrder: 2,
      status: "published",
      ruleVersion: "1.0",
      kind: "image",
      transcription: `Sistema de Perfis e Classes — Base inicial, bônus da classe e progressão de dados.
1. Base inicial dos perfis: Vida (Arcanista 10, Combatente 12), Estamina (Arcanista 8, Combatente 12), Mana (Arcanista 12, Combatente 6). Total: Arcanista 30, Combatente 30. Valores-base antes dos bônus de classe.
2. Dados-base de evolução: Vida (Arcanista 1d6, Combatente 1d8), Estamina (Arcanista 1d4, Combatente 1d6), Mana (Arcanista 1d8, Combatente 1d4).
3. Bônus das classes Arcanistas: Mago (Vida +1, Estamina +1, Mana +4), Esticeiro (Vida +0, Estamina +2, Mana +4), Bruxo (Vida +2, Estamina +0, Mana +4), Druida (Vida +2, Estamina +1, Mana +3), Clérigo (Vida +3, Estamina +0, Mana +3), Elementalista (Vida +0, Estamina +1, Mana +5), Alquimista (Vida +1, Estamina +3, Mana +2), Invocador (Vida +1, Estamina +0, Mana +5).
4. Bônus das classes Combatentes: Guerreiro (Vida +4, Estamina +2, Mana +0), Espadachim (Vida +2, Estamina +3, Mana +1), Ladino (Vida +2, Estamina +4, Mana +0), Cavaleiro (Vida +5, Estamina +1, Mana +0), Arqueiro (Vida +1, Estamina +4, Mana +1), Ninja (Vida +1, Estamina +3, Mana +2), Lanceiro (Vida +3, Estamina +3, Mana +0), Pistoleiro (Vida +2, Estamina +4, Mana +0). Cada classe distribui 6 pontos de bônus entre os recursos.
5. Progressão dos passos: Os dados aumentam automaticamente de passo no nível 6 e depois a cada 5 níveis. Arcanistas: Nível 1-5 (Vida 1d6, Estamina 1d4, Mana 1d8), Nível 6-10 (Vida 1d8, Estamina 1d6, Mana 1d10), Nível 11-15 (Vida 1d10, Estamina 1d8, Mana 1d12), Nível 16-20 (Vida 1d12, Estamina 1d10, Mana 1d12+1). Combatentes: Nível 1-5 (Vida 1d8, Estamina 1d6, Mana 1d4), Nível 6-10 (Vida 1d10, Estamina 1d8, Mana 1d6), Nível 11-15 (Vida 1d12, Estamina 1d10, Mana 1d8), Nível 16-20 (Vida 1d12+1, Estamina 1d12, Mana 1d10).
6. Exemplo prático: Guerreiro — Recursos iniciais no nível 1: Vida 16 (12 + 4), Estamina 14 (12 + 2), Mana 6 (6 + 0). Ganhos ao subir de nível: Vida (Níveis 2-5: 1d8 + 4, Níveis 6-10: 1d10 + 4), Estamina (Níveis 2-5: 1d6 + 2, Níveis 6-10: 1d8 + 2), Mana (Níveis 2-5: 1d4, Níveis 6-10: 1d6). Somar também o modificador do atributo correspondente.
7. Fórmula definitiva: Dado do Perfil + Bônus da Classe + Modificador do Atributo = Ganho permanente do recurso. Vida e Estamina usam Constituição. Mana usa Inteligência. Neste modelo, os passos dos dados aumentam automaticamente com o nível.`,
    },
    {
      id: "page-03-aumento-por-nivel",
      pageNumber: 3,
      title: "Sistema de Aumento por Nível",
      chapter: "Aumento por Nível",
      imagePath: "/books/livro-de-regras/pages/page-03-aumento-por-nivel.png",
      description:
        "Guia rápido de progressão de recursos, ganhos por classe, especializações de Mago e Combatente, evolução ao subir de nível e aquisição de habilidades.",
      keywords: [
        "aumento por nível",
        "subir de nível",
        "ganhos por classe",
        "magos",
        "combatentes",
        "feiticeiro",
        "necromante",
        "invocador",
        "guerreiro",
        "cavaleiro",
        "espadachim",
        "assassino",
        "especializações",
        "vida",
        "estamina",
        "mana",
        "constituição",
        "inteligência",
        "evolução",
        "despertar",
        "habilidade",
        "50%",
      ],
      displayOrder: 3,
      status: "published",
      ruleVersion: "1.0",
      kind: "image",
      transcription: `Sistema de Aumento por Nível — Guia rápido de progressão de recursos, atributos e habilidades.
Visão Geral: Ao subir de nível, o personagem recebe recursos e faz escolhas que definem sua evolução.
Ganhos por Classe:
Magos (Feiticeiro, Necromante, Invocador): Vida 1d4 + Constituição, Estamina 1d6 + Constituição, Mana 1d8 + Inteligência. Mais mana, menos resistência física.
Combatentes (Guerreiro, Cavaleiro, Espadachim, Assassino): Vida 1d8 + Constituição, Estamina 1d6 + Constituição, Mana 1d4 + Inteligência. Mais vigor e resistência, menos foco em mana.
Especializações:
Especialização de Mago: Feiticeiro — aumento de passo no dado de Vida ou Mana; Necromante — aumento de passo no dado de Mana; Invocador — aumento de passo no dado de Vida ou Mana.
Especialização de Combatente: Guerreiro — aumento de passo no dado de Vida; Cavaleiro — aumento de passo no dado de Vida ou Estamina; Espadachim — aumento de passo no dado de Vida, Estamina ou Mana; Assassino — aumento de passo no dado de Estamina.
Ao Subir de Nível:
1º Ganho: Receba os valores de Vida, Estamina e Mana conforme sua classe.
2º Evolução: Aumentar 1 atributo em +2 ou Adquirir 1 habilidade abaixo do seu nível atual. A habilidade escolhida começa com 50% do despertar completo.
Habilidades: A habilidade escolhida começa com 50% do despertar completo. Apenas habilidades abaixo do nível atual podem ser escolhidas.
Resumo: ganhe seus recursos da classe e escolha 1 evolução a cada nível.`,
    },
    {
      id: "page-04-atributos-e-evolucao",
      pageNumber: 4,
      title: "Sistema de Atributos e Evolução",
      chapter: "Atributos e Evolução",
      imagePath: "/books/livro-de-regras/pages/page-04-atributos-e-evolucao.png",
      description:
        "Regras de distribuição dos 10 pontos iniciais de atributo, tabela completa de progressão do nível 1 ao 20 e funcionamento do Despertar de Habilidade.",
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
        "tabela de progressão",
        "nível 20",
        "pontos de atributo",
        "pontos de domínio",
        "balanceamento",
        "vida",
        "estamina",
        "mana",
      ],
      displayOrder: 4,
      status: "published",
      ruleVersion: "1.0",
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
2. Evolução por nível: Níveis ímpares: recebe +1 em um atributo à sua escolha. Níveis pares: recebe um Despertar de Habilidade. Níveis 6, 11 e 16: também recebe o aumento automático dos passos dos dados de evolução do perfil.
3. Tabela de progressão: Nível 1 (10 pontos de atributo), Nível 2 (Despertar de Habilidade), Nível 3 (+1 Atributo), Nível 4 (Despertar de Habilidade), Nível 5 (+1 Atributo), Nível 6 (Despertar + aumento de passos), Nível 7 (+1 Atributo), Nível 8 (Despertar de Habilidade), Nível 9 (+1 Atributo), Nível 10 (Despertar de Habilidade), Nível 11 (+1 Atributo + aumento de passos), Nível 12 (Despertar de Habilidade), Nível 13 (+1 Atributo), Nível 14 (Despertar de Habilidade), Nível 15 (+1 Atributo), Nível 16 (Despertar + aumento de passos), Nível 17 (+1 Atributo), Nível 18 (Despertar de Habilidade), Nível 19 (+1 Atributo), Nível 20 (Despertar de Habilidade).
4. Despertar de Habilidade: Ao receber um Despertar, o jogador pode escolher uma nova magia ou técnica. A habilidade começa na categoria Básica, com 50% dos Pontos de Domínio necessários para aprendê-la. O restante deverá ser conquistado através do treinamento.
5. Progressão total até o nível 20: 10 Pontos de atributo iniciais, 9 Pontos de atributo conquistados, 10 Despertares de Habilidade, 3 Aumentos de passos do perfil. Total de pontos de atributo no nível 20: 19 pontos.
Observação de balanceamento: Os 10 pontos iniciais e o limite inicial de +3 são sugestões. Como os modificadores também influenciam o crescimento de recursos e o tempo de treinamento, é importante evitar atributos excessivamente elevados no início da campanha.`,
    },
    {
      id: "page-05-atributos-e-modificadores",
      pageNumber: 5,
      title: "Atributos e Modificadores",
      chapter: "Atributos e Modificadores",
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
      displayOrder: 5,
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
    {
      id: "page-06-ataques-por-passos",
      pageNumber: 6,
      title: "Ataques por Passos",
      chapter: "Ataques por Passos",
      imagePath: "/books/livro-de-regras/pages/page-06-ataques-por-passos.png",
      description:
        "Guia rápido de progressão ofensiva, escala completa de dados de 1d4 até 1d12, ataque inicial por classe e funcionamento do aumento de passo.",
      keywords: [
        "ataques por passos",
        "progressão ofensiva",
        "escala dos passos",
        "1d4",
        "1d6",
        "1d8",
        "1d10",
        "1d12",
        "ataque físico",
        "ataque mágico",
        "magos",
        "combatentes",
        "feiticeiro",
        "necromante",
        "invocador",
        "guerreiro",
        "cavaleiro",
        "espadachim",
        "assassino",
        "aumento de passo",
      ],
      displayOrder: 6,
      status: "published",
      ruleVersion: "1.0",
      kind: "image",
      transcription: `Ataques por Passos — Guia rápido de progressão ofensiva.
Visão Geral: Os ataques agora usam progressão por passos. Em vez de aumentar a quantidade de dados, o personagem sobe para o próximo dado da escala.
Escala dos Passos: 1º passo - 1d4, 2º passo - 1d6, 3º passo - 1d8, 4º passo - 1d10, 5º passo - 1d12. Após atingir 1d12, cada novo passo concede +1 ao resultado.
Ataque Inicial por Classe:
Magos (Feiticeiro, Necromante, Invocador): Ataque Físico 1d4, Ataque Mágico 1d8. Mais frágeis no físico, mais fortes na magia.
Combatentes (Guerreiro, Cavaleiro, Espadachim, Assassino): Ataque Físico 1d8, Ataque Mágico 1d4. Mais fortes no físico, menos foco em magia.
Como Funciona o Aumento de Passo: Cada aumento de passo substitui o dado pelo próximo da escala. Exemplo: 1d4 -> 1d6 -> 1d8 -> 1d10 -> 1d12. O modificador apropriado continua sendo somado normalmente.
Exemplos: Guerreiro (Ataque Físico 1d8 -> 1d10), Assassino (Ataque Físico 1d8 -> 1d10), Feiticeiro (Ataque Mágico 1d8 -> 1d10).
Resumo: Ataques evoluem por passos, subindo para o próximo dado da escala sem acumular vários dados.`,
    },
    {
      id: "page-07-dominio-magias-tecnicas",
      pageNumber: 7,
      title: "Domínio de Magias e Técnicas",
      chapter: "Domínio de Magias e Técnicas",
      imagePath:
        "/books/livro-de-regras/pages/page-07-dominio-magias-tecnicas.png",
      description:
        "Progressão de magias e técnicas (Básica, Mediana e Avançada), Pontos de Domínio (PD), regras de treinamento diário, experiência em cena e exemplo de Lança Flamejante.",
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
        "lança flamejante",
        "bola de fogo",
        "barreira arcana",
        "manipulação de mana",
        "mana",
        "estamina",
      ],
      displayOrder: 7,
      status: "published",
      ruleVersion: "1.0",
      kind: "image",
      transcription: `DOMÍNIO DE MAGIAS E TÉCNICAS — Toda habilidade nova começa Básica e evolui com treinamento.
1. Ideia central: Nova habilidade -> Básica -> Mediana -> Avançada. Não importa o nível do personagem: toda magia ou técnica nova começa na forma Básica.
2. Como evolui: Básica (Domínio necessário: 100 PD, Custo: 2 a 6 de Mana ou Estamina), Mediana (Domínio necessário: 350 PD, Custo: 7 a 12 de Mana ou Estamina), Avançada (Domínio necessário: 750 PD, Custo: 13 a 24 de Mana ou Estamina). PD = Pontos de Domínio.
3. Treinamento: Cada 30 minutos de treino = 1 rolagem de 1d20. Com afinidade: 1d20 + modificador. Com livro: +5. Com tutor: +10. 20 natural: dobra o resultado antes dos bônus. 1 natural: nenhum progresso. Tempo de treino por dia: Modificador +1 a +2 (1 hora, 2 rolagens), +3 a +4 (2 horas, 4 rolagens), +5 a +6 (3 horas, 6 rolagens), +7 a +8 (4 horas, 8 rolagens), +9 a +10 (5 horas, 10 rolagens).
4. Aprendizado pela experiência: Uso relevante (+2 PD), Aplicação criativa (+5 PD), Grande desafio (+10 PD), Descoberta extraordinária (+20 PD). O mestre concede apenas o maior bônus por cena.
5. Conhecimento prévio: Nenhum conhecimento (0%), Habilidade semelhante dominada (25%), Habilidade diretamente relacionada em forma avançada (50%). Os bônus não são cumulativos.
6. Limite de treinamento: O tempo diário de treinamento é compartilhado entre todas as habilidades. Exemplo: Bola de Fogo (1 hora), Barreira Arcana (1 hora), Manipulação de Mana (1 hora), Total: 3 horas. O jogador deve declarar a divisão do tempo antes das rolagens.
7. Exemplo simples: Lança Flamejante — Básica (Lança uma chama em 1 alvo, Custo: 4 Mana, Domínio: 100 PD), Mediana (Dispara 3 lanças de fogo, Custo: 10 Mana, Domínio: 350 PD), Avançada (Invoca uma grande lança flamejante em área, Custo: 20 Mana, Domínio: 750 PD).
Resumo: o nível mostra a experiência do personagem. O domínio mostra o quanto ele treinou aquela habilidade.`,
    },
    {
      id: "page-08-encerramento",
      pageNumber: 8,
      title: "Colofão — Fim do Livro de Regras",
      chapter: "Encerramento",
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
      displayOrder: 8,
      status: "published",
      ruleVersion: "1.0",
      kind: "colophon",
      transcription:
        "Mundo de Tramas — Livro de Regras — Fim do Tomo I. Edição Digital Interativa v1.0. Este compêndio integra a Biblioteca de Mundo de Tramas.",
    },
  ],
};
