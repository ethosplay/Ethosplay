// ============================================================================
// EthosPlay v3.1 — Base de Dados ("Bairro Vivo" + Vitrine + Manifestos)
// ============================================================================

window.ETHOS_DATA = {
  // --------------------------------------------------------------------------
  // 1. SNAPSHOT CONSOLIDADO DE CAMPO (Opcional para fallback offline)
  // --------------------------------------------------------------------------
  SNAPSHOT_CAMPO_VERIFICADO: null,

  // --------------------------------------------------------------------------
  // 2. PRÉ-JOGO LEVE (Expectativa em 1 clique, sem prova escolar)
  // --------------------------------------------------------------------------
  PRE_EXPECTATION_TAGS: [
    "Construir um bairro vivo e bonito",
    "Ver como escolhas mudam a cidade",
    "Conhecer o estilo do EthosPlay",
    "Testar estratégia rápida no celular"
  ],

  // --------------------------------------------------------------------------
  // 3. CONFIGURAÇÃO DO JOGO PILOTO VISUAL "BAIRRO VIVO" (Tabuleiro 4x4, 8 Turnos)
  // --------------------------------------------------------------------------
  BAIRRO_CONFIG: {
    totalTurnos: 8,
    caixaInicial: 550,
    rendaBaseTurno: 90,
    bemEstarInicial: 60,
    arInicial: 65,
    comunidadeInicial: 50
  },

  // Grade inicial 4x4 (16 lotes: 1 Rio natural, 2 Casas iniciais, 13 terrenos vazios)
  BAIRRO_INITIAL_GRID: [
    "vazio", "vazio", "vazio", "rio",
    "vazio", "casa",  "vazio", "vazio",
    "vazio", "vazio", "casa",  "vazio",
    "vazio", "vazio", "vazio", "vazio"
  ],

  // 6 Peças Construíveis com sinergias espaciais reais e arte SVG dedicada
  BAIRRO_TILES: {
    horta: {
      id: "horta",
      nome: "Horta & Parque",
      custo: 150,
      rendaTurno: 0,
      base: { ar: 12, bemEstar: 10, comunidade: 4 },
      dicaCurta: "+Bem-Estar perto de Casas • +Ar perto do Rio",
      corCard: "bg-forest/10 border-forest/30",
      corTile: "bg-[#E2F0E6] border-[#1E6B52]/40",
      svg: `<svg class="w-8 h-8 sm:w-9 sm:h-9 text-forest" viewBox="0 0 36 36" fill="none"><circle cx="13" cy="14" r="7" fill="#1E6B52" opacity="0.88"/><circle cx="23" cy="16" r="6" fill="#3B8C6E" opacity="0.9"/><rect x="11" y="20" width="3" height="8" rx="1" fill="#6D4C3D"/><rect x="21" y="21" width="2.5" height="7" rx="1" fill="#6D4C3D"/><rect x="6" y="27" width="24" height="4" rx="2" fill="#8AB87A"/></svg>`
    },
    casa: {
      id: "casa",
      nome: "Casas de Bairro",
      custo: 200,
      rendaTurno: 60,
      base: { ar: -2, bemEstar: 4, comunidade: 12 },
      dicaCurta: "Gera +R$ 60/turno • Ama Horta, Padaria e Ciclovia",
      corCard: "bg-terracotta/10 border-terracotta/30",
      corTile: "bg-[#FCECE7] border-[#D95338]/40",
      svg: `<svg class="w-8 h-8 sm:w-9 sm:h-9" viewBox="0 0 36 36" fill="none"><path d="M5 17L18 7L31 17" stroke="#D95338" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 16V29H27V16" fill="#FFF7F2" stroke="#1D1B18" stroke-width="1.8"/><rect x="15" y="21" width="6" height="8" rx="1" fill="#C88A1E"/><rect x="11" y="18" width="3.5" height="3.5" rx="0.5" fill="#4B3058" opacity="0.7"/></svg>`
    },
    padaria: {
      id: "padaria",
      nome: "Padaria & Feira",
      custo: 250,
      rendaTurno: 110,
      base: { ar: 0, bemEstar: 4, comunidade: 8 },
      dicaCurta: "+R$ 110/turno • Bônus extra ao lado de Casas",
      corCard: "bg-ocre/15 border-ocre/40",
      corTile: "bg-[#FDF4DF] border-[#C88A1E]/45",
      svg: `<svg class="w-8 h-8 sm:w-9 sm:h-9" viewBox="0 0 36 36" fill="none"><rect x="7" y="15" width="22" height="14" rx="2" fill="#FFFDF8" stroke="#1D1B18" stroke-width="1.8"/><path d="M5 15L8 9H28L31 15H5Z" fill="#D95338"/><path d="M11 9V15M18 9V15M25 9V15" stroke="#FBF7F0" stroke-width="1.6"/><rect x="14" y="20" width="8" height="9" rx="1" fill="#C88A1E"/></svg>`
    },
    solar: {
      id: "solar",
      nome: "Energia Solar",
      custo: 300,
      rendaTurno: 90,
      base: { ar: 15, bemEstar: 4, comunidade: 2 },
      dicaCurta: "+Ar limpo e +R$ 30/turno por vizinho construído",
      corCard: "bg-plum/10 border-plum/30",
      corTile: "bg-[#EFEBF5] border-[#4B3058]/35",
      svg: `<svg class="w-8 h-8 sm:w-9 sm:h-9" viewBox="0 0 36 36" fill="none"><circle cx="27" cy="9" r="4" fill="#C88A1E"/><path d="M6 25L12 14H28L22 25H6Z" fill="#4B3058" stroke="#1D1B18" stroke-width="1.6"/><path d="M12 19.5H25M17 14L14 25M22 14L19 25" stroke="#FBF7F0" stroke-width="1.3"/><rect x="14" y="25" width="3" height="5" fill="#1D1B18"/></svg>`
    },
    ciclovia: {
      id: "ciclovia",
      nome: "Ciclovia Viva",
      custo: 180,
      rendaTurno: 25,
      base: { ar: 8, bemEstar: 8, comunidade: 6 },
      dicaCurta: "Conecta Casas à Padaria/Horta (+Comunidade)",
      corCard: "bg-forest/10 border-forest/25",
      corTile: "bg-[#E9F2EE] border-[#1E6B52]/35",
      svg: `<svg class="w-8 h-8 sm:w-9 sm:h-9" viewBox="0 0 36 36" fill="none"><path d="M4 26C10 26 12 14 18 14C24 14 26 26 32 26" stroke="#1E6B52" stroke-width="4" stroke-linecap="round"/><circle cx="12" cy="22" r="3.5" stroke="#1D1B18" stroke-width="1.8"/><circle cx="24" cy="22" r="3.5" stroke="#1D1B18" stroke-width="1.8"/><path d="M12 22L17 16H22L24 22" stroke="#D95338" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    },
    galpao: {
      id: "galpao",
      nome: "Galpão Rápido",
      custo: -280, // Negativo = dá +R$ 280 na hora!
      rendaTurno: 90,
      base: { ar: -18, bemEstar: -6, comunidade: -2 },
      dicaCurta: "Gera +R$ 280 na hora! Solta fumaça e irrita vizinhos",
      corCard: "bg-sand border-ink/25",
      corTile: "bg-[#E5E0D8] border-[#5C574F]/50",
      svg: `<svg class="w-8 h-8 sm:w-9 sm:h-9" viewBox="0 0 36 36" fill="none"><rect x="6" y="16" width="24" height="13" rx="1.5" fill="#5C574F" stroke="#1D1B18" stroke-width="1.6"/><path d="M6 16L12 11V16L18 11V16L24 11V16H30" fill="#8C857B" stroke="#1D1B18" stroke-width="1.4"/><rect x="24" y="6" width="3.5" height="6" fill="#1D1B18"/><circle class="smoke-drift" cx="26" cy="4.5" r="2.2" fill="#9E978E"/></svg>`
    }
  },

  // Eventos visuais no meio da construção (Turno 4 e Turno 7)
  BAIRRO_EVENTS: {
    4: {
      titulo: "Chuva Forte de Verão!",
      descricaoComVerde: "As hortas e parques absorveram a água! O bairro resistiu bem e ganhou +8 Bem-Estar.",
      descricaoSemVerde: "Pouca área verde para drenar a chuva! O alagamento custou -8 Bem-Estar e -R$ 60."
    },
    7: {
      titulo: "Domingo de Feira na Rua!",
      descricaoBoa: "Vizinhos ocuparam as ruas com padarias, bikes e praças: +R$ 100 no caixa e +8 Comunidade!",
      descricaoMista: "O bairro teve pouco movimento de rua. Pequeno ganho de +R$ 30 no comércio local."
    }
  },

  // --------------------------------------------------------------------------
  // 4. VITRINE DE JOGOS & MANIFESTOS DOS ESTÚDIOS (Conceito, Valores & Meio Ambiente)
  // --------------------------------------------------------------------------
  SHOWCASE_PROJECTS: [
    {
      id: "proj_bairro_vivo",
      titulo: "Bairro Vivo",
      cover: "./cover-bairro-vivo.png",
      vibe: "Cidade & Clima",
      genero: "Construtor Visual de Tabuleiro • 4x4",
      estagioHumano: "Jogável Agora (Piloto)",
      isLive: true,
      metaCaptacao: 50000,
      apoioBaseCultural: 20000,
      gancho: "Um terreno vazio de 16 quadras na palma da mão: onde você coloca hortas, casas, energia limpa ou um galpão rápido que dá dinheiro na hora?",
      historia: "Nascido da vontade de tirar discussões de cidade e economia do papel, Bairro Vivo transforma cada quarteirão em reação viva. Quem joga vê na hora como decisões apressadas de curto prazo sufocam a vizinhança — e como sinergias certas fazem tudo florescer.",
      oQueVoceFaz: "Em 8 turnos, você escolhe peças ilustradas e clica direto no mapa 4x4 para construir um bairro equilibrado entre dinheiro em caixa, ar puro, bem-estar e vida comunitária.",
      porqueImporta: "Mostra pelo prazer de montar um quebra-cabeça vivo que prosperidade econômica e cuidado ambiental não são inimigos — quando bem combinados, um alimenta o outro.",
      estudio: {
        nome: "Núcleo EthosPlay",
        cidade: "São Paulo / SP",
        fundadoEm: "2025",
        manifesto: "Jogos com propósito precisam conquistar pelos olhos, pelas mãos e pela curiosidade. Se não der vontade de jogar mais uma partida pra testar outra combinação, ainda não está pronto.",
        valores: [
          "Diversão genuína antes de qualquer discurso didático",
          "Anonimato real e respeito aos dados de quem joga",
          "Transparência total com criadores e apoiadores"
        ],
        meioAmbiente: "Código 100% leve sem renderização pesada em nuvem, rodando em qualquer celular antigo e incentivando reflexão prática sobre ilhas de calor e energia limpa.",
        culturaEquipe: "Coletivo universitário multidisciplinar com jornadas saudáveis, escuta aberta da comunidade e testes presenciais."
      }
    },
    {
      id: "proj_ultima_rede",
      titulo: "Última Rede",
      cover: "./cover-ultima-rede.png",
      vibe: "Natureza & Clima",
      genero: "Aventura & Gestão Marítima",
      estagioHumano: "Protótipo Jogável",
      isLive: false,
      metaCaptacao: 85000,
      apoioBaseCultural: 35000,
      gancho: "Você capitaneia um pequeno barco numa vila pesqueira que precisa decidir entre lucro imediato ou deixar o recife respirar.",
      historia: "No litoral pernambucano fictício de Ponta Clara, as frotas industriais pressionam os pescadores artesanais. Cada saída ao mar é bela, tensa e cheia de histórias da comunidade do porto.",
      oQueVoceFaz: "Negocia rotas com outras famílias de pescadores, lê correntes e tempestades, equilibra a renda da semana e descobre como a cooperação salva o ecossistema comum.",
      porqueImporta: "Transforma a dinâmica ecológica dos bens comuns em uma aventura tátil e poética sobre justiça climática e economia solidária.",
      estudio: {
        nome: "Estúdio Maré Viva",
        cidade: "Recife / PE",
        fundadoEm: "2023",
        manifesto: "Fazemos jogos com cheiro de maresia, sotaque nordestino e respeito pela inteligência do jogador. A natureza nos nossos jogos responde como personagem viva.",
        valores: [
          "Pesquisa de campo remunerada com comunidades pesqueiras locais",
          "Protagonismo regional brasileiro longe de estereótipos",
          "Código e trilha sonora originais de artistas locais"
        ],
        meioAmbiente: "Estúdio 100% remoto sem deslocamento diário; 5% de toda receita futura destinada à restauração de manguezais no litoral de Pernambuco.",
        culturaEquipe: "Equipe de 4 pessoas em semana de 4 dias, sem crunch em nenhuma etapa de produção."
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
      oQueVoceFaz: "Escolhe discos para acalmar o clima, decide quando falar e quando apenas ouvir, e acompanha como pequenos gestos mudam o amanhecer do bairro.",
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
      genero: "Simulação Urbana & Crônica Social",
      estagioHumano: "Em Construção Inicial",
      isLive: false,
      metaCaptacao: 60000,
      apoioBaseCultural: 25000,
      gancho: "Pedalando pela cidade sob chuva e trânsito, cada entrega revela quem constrói a metrópole invisível.",
      historia: "Você alterna entre a rota de bike de entregas e o planejamento colaborativo de ciclovias de bairro. Cada personagem que recebe um pacote tem uma história conectada ao acesso à cidade.",
      oQueVoceFaz: "Gerencia energia, chuva, manutenção da bicicleta e apoia associações de entregadores para conquistar pontos de apoio e ruas mais seguras.",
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
  // 5. DESAFIOS NA SUBMISSÃO DE ESTÚDIOS
  // --------------------------------------------------------------------------
  CURADORIA_DESAFIOS: [
    "Comprovar que o jogo transforma sem perder a diversão",
    "Burocracia para acessar editais e fomento cultural",
    "Encontrar apoiadores que respeitem nossa propriedade criativa",
    "Sustentar o estúdio durante a produção (fôlego de caixa)"
  ],

  // --------------------------------------------------------------------------
  // 6. PESSOAS CRIADORAS DA COMUNIDADE
  // --------------------------------------------------------------------------
  CREATORS_COMMUNITY: [
    {
      id: "tal_01",
      codigo: "CRI-01",
      nomeFicticio: "Marina • Designer de Sistemas & Jogos de Tabuleiro",
      cidade: "Belo Horizonte / MG",
      historia: "Transforma dilemas reais do cotidiano em mecânicas visuais que dão vontade de testar de novo.",
      causaAmbientalSocial: "Defende jogos leves, sem consumo excessivo de bateria, e narrativas de economia solidária.",
      tags: ["Game Design", "Sistemas Vivos", "Anti-Dark-Patterns"],
      salarioNominal: 6500
    },
    {
      id: "tal_02",
      codigo: "CRI-02",
      nomeFicticio: "Lucas • Engenheiro Web & Experiências Leves",
      cidade: "Florianópolis / SC",
      historia: "Especialista em fazer jogos rodarem lisos no navegador de qualquer celular, mesmo em conexão simples.",
      causaAmbientalSocial: "Trabalha com software livre, hardware recondicionado e zero rastreamento invasivo.",
      tags: ["Godot / Web", "Acessibilidade", "LGPD"],
      salarioNominal: 8200
    },
    {
      id: "tal_03",
      codigo: "CRI-03",
      nomeFicticio: "Camila • Diretora de Arte & UX Acolhedora",
      cidade: "Salvador / BA",
      historia: "Cria visuais táteis com cara de livro ilustrado e interfaces que respeitam o ritmo de quem joga.",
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
  // 7. REGISTROS DEMO REALISTAS (Segregados em origem: "DEMO" no #admin)
  // --------------------------------------------------------------------------
  DEMO_FIELD_RECORDS: [
    {
      sessionId: "demo-v31-01",
      timestamp: "2026-12-01T14:12:00.000Z",
      codigo: "EP-3041",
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
      tempoMedioS: 11.4,
      tempoTotalRodadas: 91.2,
      rodadaMaisLenta: "T4 (18.2s)",
      houvePausa: false,
      amostraValida: true,
      trilha: "T1:horta@0,2|T2:padaria@1,2|T3:solar@0,1|T4:ciclovia@2,1",
      betOutcome: "sem_galpao",
      perfilEconomico: "Bairro-Jardim Sustentável",
      nps: 10,
      feedback: "[Exp: Construir um bairro vivo e bonito] Muito divertido ver a horta melhorar as casas do lado!",
      origem: "DEMO",
      enviado: true
    },
    {
      sessionId: "demo-v31-02",
      timestamp: "2026-12-02T10:30:00.000Z",
      codigo: "EP-3112",
      apelido: "Investidor",
      perfil: "Investidor/Mentor",
      faixaEtaria: "18+",
      ref: "demo-mentor",
      prePct: 60,
      posPct: 80,
      deltaPP: 20,
      normChangePct: 50,
      aePre: 3,
      aePos: 4,
      aeDelta: 1,
      tempoMedioS: 13.8,
      tempoTotalRodadas: 110.4,
      rodadaMaisLenta: "T5 (20.1s)",
      houvePausa: false,
      amostraValida: true,
      trilha: "T1:galpao@3,0|T2:solar@2,0|T3:horta@1,1|T4:padaria@1,2",
      betOutcome: "com_galpao",
      perfilEconomico: "Polo em Transição",
      nps: 9,
      feedback: "[Exp: Ver como escolhas mudam a cidade] Peguei o galpão pelo dinheiro rápido e senti a fumaça derrubar o bem-estar.",
      origem: "DEMO",
      enviado: true
    }
  ],

  DEMO_HUB_EVENTS: [
    {
      eventId: "demo-hub-v31-01",
      timestamp: "2026-12-02T15:00:00.000Z",
      subtipo: "aporte",
      valor: 10000,
      modalidade: "Apoio / Mútuo Conversível",
      perfil: "Apoiador / Investidor-Anjo (DEMO)",
      detalhe: "Bairro Vivo — Coletivo Semente (DEMO)",
      origem: "DEMO"
    }
  ]
};
