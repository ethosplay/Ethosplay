// ============================================================================
// EthosPlay v3.2 — Base de Dados (Vitrine de Jogos, Manifestos & Comunidade)
// O motor em tempo real (60 fps) do piloto "Última Rede" fica em ultima-rede.js.
// ============================================================================

window.ETHOS_DATA = {
  // --------------------------------------------------------------------------
  // 1. SNAPSHOT CONSOLIDADO DE CAMPO (Opcional para fallback offline)
  // --------------------------------------------------------------------------
  SNAPSHOT_CAMPO_VERIFICADO: null,

  // --------------------------------------------------------------------------
  // 2. VITRINE DE JOGOS & MANIFESTOS DOS ESTÚDIOS (Conceito, Valores & Meio Ambiente)
  // --------------------------------------------------------------------------
  SHOWCASE_PROJECTS: [
    {
      id: "proj_ultima_rede",
      titulo: "Última Rede",
      cover: "./cover-ultima-rede.png",
      vibe: "Natureza & Clima",
      genero: "Ação Náutica 360° • Tempo Real",
      estagioHumano: "Jogável Agora (Piloto 3–5 min)",
      isLive: true,
      metaCaptacao: 85000,
      apoioBaseCultural: 35000,
      gancho: "Pilote seu barco em tempo real num recife vivo: pesque, recolha redes fantasma, enfrente barcos industriais e sobreviva à tempestade do Dia 4.",
      historia: "No litoral pernambucano fictício de Ponta Clara, as frotas industriais pressionam os pescadores artesanais. Cada saída ao mar é bela, tensa e cheia de escolhas em tempo real que transformam o oceano diante dos seus olhos.",
      oQueVoceFaz: "Navega em 360°, lança a rede no timing certo, limpa plásticos do recife, entrega no cais, melhora o barco no porto e decide se fecha acordo com a cooperativa antes da tempestade.",
      porqueImporta: "Faz sentir com as próprias mãos — sem lição de moral — como cooperação, seletividade e cuidado ambiental salvam o mar e a renda de toda a vila.",
      estudio: {
        nome: "Estúdio Maré Viva",
        cidade: "Recife / PE",
        fundadoEm: "2023",
        manifesto: "Fazemos jogos com cheiro de maresia, sotaque nordestino e respeito pela inteligência de quem joga. A natureza nos nossos jogos nunca é cenário decorativo — ela responde viva a cada movimento.",
        valores: [
          "Pesquisa de campo remunerada com comunidades pesqueiras locais",
          "Protagonismo regional brasileiro longe de estereótipos",
          "Jogabilidade fluida e tátil antes de qualquer discurso didático"
        ],
        meioAmbiente: "Estúdio 100% remoto sem deslocamento diário; 5% de toda receita futura destinada à restauração de manguezais no litoral de Pernambuco.",
        culturaEquipe: "Equipe de 4 pessoas em semana de 4 dias, sem crunch em nenhuma etapa de produção."
      }
    },
    {
      id: "proj_bairro_vivo",
      titulo: "Bairro Vivo",
      cover: "./cover-bairro-vivo.png",
      vibe: "Cidade & Clima",
      genero: "Construtor de Cidade & Estratégia",
      estagioHumano: "Conceito em Curadoria",
      isLive: false,
      metaCaptacao: 50000,
      apoioBaseCultural: 20000,
      gancho: "Transforme quarteirões vazios combinando hortas, casas, energia solar e ciclovias — ou ceda ao dinheiro rápido de galpões poluentes.",
      historia: "Inspirado nas ilhas de calor e desafios urbanos brasileiros, Bairro Vivo mostra em um tabuleiro vivo como decisões de curto prazo mudam o ar, a drenagem das chuvas e a convivência na rua.",
      oQueVoceFaz: "Planeja quarteirões buscando sinergias entre vizinhança, comércio local e áreas verdes durante tempestades e feiras de rua.",
      porqueImporta: "Mostra pelo prazer da construção que economia local e cuidado ambiental crescem juntos quando bem conectados.",
      estudio: {
        nome: "Núcleo EthosPlay",
        cidade: "São Paulo / SP",
        fundadoEm: "2025",
        manifesto: "Jogos com propósito precisam conquistar pelos olhos, pelas mãos e pela curiosidade. Se não der vontade de jogar mais uma partida pra testar outra estratégia, ainda não está pronto.",
        valores: [
          "Diversão genuína antes de qualquer discurso didático",
          "Anonimato real e respeito aos dados de quem joga",
          "Transparência total com criadores e apoiadores"
        ],
        meioAmbiente: "Código 100% leve sem servidores pesados 24/7, rodando bem em qualquer celular e promovendo consciência sobre ilhas de calor e energia limpa.",
        culturaEquipe: "Coletivo universitário multidisciplinar com jornadas saudáveis e testes abertos na comunidade."
      }
    },
    {
      id: "proj_plantao_03h",
      titulo: "Plantão 03h",
      cover: "./cover-plantao03h.png",
      vibe: "Saúde Mental",
      genero: "Drama Noturno & Rádio Comunitária",
      estagioHumano: "Beta com Comunidade",
      isLive: false,
      metaCaptacao: 70000,
      apoioBaseCultural: 30000,
      gancho: "De madrugada, você opera a mesa de som de uma rádio de bairro ouvindo moradores que não conseguem dormir.",
      historia: "Entre 2h e 5h da manhã, estudantes exaustos, enfermeiras no intervalo e motoristas de aplicativo ligam para a Rádio Vagalume. Você não tem respostas mágicas — só atenção, música e escolhas sutis de escuta.",
      oQueVoceFaz: "Sintoniza chamadas, escolhe discos de vinil para acalmar o clima e acompanha como pequenos gestos mudam o amanhecer do bairro.",
      porqueImporta: "Cria espaço seguro e acolhedor para conversar sobre solidão urbana, ansiedade e escuta ativa sem soar clínico ou frio.",
      estudio: {
        nome: "Coletivo Vagalume",
        cidade: "Curitiba / PR",
        fundadoEm: "2024",
        manifesto: "Jogos podem ser um abraço em horas difíceis. Rejeitamos a economia da pressa e projetamos experiências lentas, gentis e profundamente humanas.",
        valores: [
          "Consultoria ética com psicólogos comunitários desde o roteiro inicial",
          "Acessibilidade nativa para leitores de tela e legendas descritivas",
          "Comunidade acolhedora sem ranking competitivo tóxico"
        ],
        meioAmbiente: "Compromisso de zero mercadorias físicas descartáveis e parcerias com sebos e rádios comunitárias locais usando equipamentos recondicionados.",
        culturaEquipe: "Coletivo horizontal formado por três roteiristas, um programador e uma designer de som."
      }
    },
    {
      id: "proj_linha_amarela",
      titulo: "Linha Amarela",
      cover: "./cover-linha-amarela.png",
      vibe: "Cidade & Trabalho",
      genero: "Ação Urbana de Bicicleta",
      estagioHumano: "Em Construção Inicial",
      isLive: false,
      metaCaptacao: 60000,
      apoioBaseCultural: 25000,
      gancho: "Pedalando pela cidade sob chuva e trânsito, cada entrega revela quem constrói a metrópole invisível.",
      historia: "Você alterna entre a rota frenética de bike de entregas e o planejamento colaborativo de ciclovias de bairro. Cada personagem que recebe um pacote tem uma história conectada ao acesso à cidade.",
      oQueVoceFaz: "Desvia do trânsito no horário de pico, aproveita ciclovias seguras e fortalece pontos de apoio comunitários para entregadores.",
      porqueImporta: "Dá visibilidade humana ao trabalho por aplicativo, à mobilidade urbana sustentável e à solidariedade cotidiana nas grandes cidades.",
      estudio: {
        nome: "Oficina Sul",
        cidade: "Porto Alegre / RS",
        fundadoEm: "2024",
        manifesto: "Queremos contar histórias das ruas reais da América Latina com arte vibrante, música urbana e mecânicas onde cuidar do coletivo é a estratégia mais inteligente.",
        valores: [
          "Escuta direta com ciclistas e entregadores antes de desenhar fases",
          "Direito autoral mantido integralmente nas mãos de quem criou",
          "Transparência total de custos e divisão justa entre artistas e devs"
        ],
        meioAmbiente: "Defesa ativa da mobilidade limpa: cada marco de lançamento inclui mutirões locais de oficina gratuita de bicicletas em parceria com coletivos urbanos.",
        culturaEquipe: "Estúdio independente nascido em game jam pública, priorizando inclusão de jovens da periferia no desenvolvimento."
      }
    }
  ],

  // --------------------------------------------------------------------------
  // 3. DESAFIOS NA SUBMISSÃO DE ESTÚDIOS
  // --------------------------------------------------------------------------
  CURADORIA_DESAFIOS: [
    "Comprovar que o jogo transforma sem perder a diversão",
    "Burocracia para acessar editais e fomento cultural",
    "Encontrar apoiadores que respeitem nossa propriedade criativa",
    "Sustentar o estúdio durante a produção (fôlego de caixa)"
  ],

  // --------------------------------------------------------------------------
  // 4. PESSOAS CRIADORAS DA COMUNIDADE
  // --------------------------------------------------------------------------
  CREATORS_COMMUNITY: [
    {
      id: "tal_01",
      codigo: "CRI-01",
      nomeFicticio: "Marina • Designer de Sistemas & Jogos de Ação",
      cidade: "Belo Horizonte / MG",
      historia: "Transforma dilemas reais do cotidiano em mecânicas táteis em tempo real que dão vontade de jogar de novo.",
      causaAmbientalSocial: "Defende jogos leves, sem consumo excessivo de bateria, e narrativas de economia solidária.",
      tags: ["Game Design", "Ação 2D", "Anti-Dark-Patterns"],
      salarioNominal: 6500
    },
    {
      id: "tal_02",
      codigo: "CRI-02",
      nomeFicticio: "Lucas • Engenheiro Canvas/WebGL & Áudio",
      cidade: "Florianópolis / SC",
      historia: "Especialista em fazer jogos rodarem a 60 fps no navegador de qualquer celular, mesmo em internet simples.",
      causaAmbientalSocial: "Trabalha com software livre, hardware recondicionado e zero rastreamento invasivo.",
      tags: ["HTML5 Canvas", "Godot", "LGPD"],
      salarioNominal: 8200
    },
    {
      id: "tal_03",
      codigo: "CRI-03",
      nomeFicticio: "Camila • Diretora de Arte & UX Acolhedora",
      cidade: "Salvador / BA",
      historia: "Cria visuais táteis com cara de livro ilustrado e controles pensados com carinho para celular e teclado.",
      causaAmbientalSocial: "Ilustra histórias com diversidade brasileira e acessibilidade para daltonismo e baixa visão.",
      tags: ["Direção de Arte", "UX Ética", "Ilustração"],
      salarioNominal: 5800
    },
    {
      id: "tal_04",
      codigo: "CRI-04",
      nomeFicticio: "Rafael • Roteirista de Mundos & Escolhas",
      cidade: "São Paulo / SP",
      historia: "Escreve diálogos curtos, bem-humorados e humanos — alergia declarada a textos didáticos chatos.",
      causaAmbientalSocial: "Mentora jovens roteiristas de escolas públicas em oficinas gratuitas de narrativa interativa.",
      tags: ["Roteiro", "Diálogos", "Narrativa"],
      salarioNominal: 4900
    }
  ],

  // --------------------------------------------------------------------------
  // 5. REGISTROS DEMO REALISTAS (Segregados com origem: "DEMO" no #admin)
  // --------------------------------------------------------------------------
  DEMO_FIELD_RECORDS: [
    {
      sessionId: "demo-ur-01",
      timestamp: "2026-12-02T14:12:00.000Z",
      codigo: "EP-4012",
      apelido: "Turma Adm",
      perfil: "Estudante/Jogador",
      faixaEtaria: "18+",
      ref: "demo-campo",
      prePct: 60,
      posPct: 100,
      deltaPP: 40,
      normChangePct: 100,
      aePre: 3,
      aePos: 5,
      aeDelta: 2,
      tempoMedioS: 54.0,
      tempoTotalRodadas: 216.0,
      rodadaMaisLenta: "D4 (65.0s)",
      houvePausa: false,
      amostraValida: true,
      trilha: "D1-D4 | Recife 86% | Lixo 9 | Up: motor,rede,coop",
      betOutcome: "cooperou",
      perfilEconomico: "Guardião do Recife",
      nps: 10,
      feedback: "Finalmente um jogo de verdade! Limpar as redes na tempestade com a cooperativa deu muita emoção.",
      origem: "DEMO",
      enviado: true
    },
    {
      sessionId: "demo-ur-02",
      timestamp: "2026-12-03T11:20:00.000Z",
      codigo: "EP-4088",
      apelido: "Mentor",
      perfil: "Investidor/Mentor",
      faixaEtaria: "18+",
      ref: "demo-mentor",
      prePct: 60,
      posPct: 90,
      deltaPP: 30,
      normChangePct: 75,
      aePre: 3,
      aePos: 4,
      aeDelta: 1,
      tempoMedioS: 51.5,
      tempoTotalRodadas: 206.0,
      rodadaMaisLenta: "D4 (65.0s)",
      houvePausa: false,
      amostraValida: true,
      trilha: "D1-D4 | Recife 62% | Lixo 4 | Up: motor,sonar",
      betOutcome: "solo",
      perfilEconomico: "Pescador Solitário",
      nps: 9,
      feedback: "Joguei sem cooperativa na primeira vez e senti os dois barcos industriais secando os corais.",
      origem: "DEMO",
      enviado: true
    }
  ],

  DEMO_HUB_EVENTS: [
    {
      eventId: "demo-hub-ur-01",
      timestamp: "2026-12-03T15:00:00.000Z",
      subtipo: "aporte",
      valor: 10000,
      modalidade: "Apoio / Mútuo Conversível",
      perfil: "Apoiador / Investidor-Anjo (DEMO)",
      detalhe: "Última Rede — Estúdio Maré Viva (DEMO)",
      origem: "DEMO"
    }
  ]
};
