// ============================================================================
// EthosPlay v3.0 ("Editorial Indie Quente") — Base de Dados & Histórias (data.js)
// Textos humanos, histórias envolventes e estúdios com alma, valores e postura
// ambiental. Compatível 100% com o backend já implantado em Code.gs.
// ============================================================================

window.ETHOS_DATA = {
  // --------------------------------------------------------------------------
  // 1. SNAPSHOT CONSOLIDADO DE CAMPO (Opcional para fallback offline)
  // --------------------------------------------------------------------------
  SNAPSHOT_CAMPO_VERIFICADO: null,

  // --------------------------------------------------------------------------
  // 2. PRÉ-JOGO LEVE (Expectativa em 1 toque, sem cara de prova escolar)
  // --------------------------------------------------------------------------
  PRE_EXPECTATION_TAGS: [
    "História envolvente",
    "Decisões reais sem chatice",
    "Aprender jogando sem perceber",
    "Curiosidade pelo projeto"
  ],

  // --------------------------------------------------------------------------
  // 3. PARÂMETROS DO JOGO PILOTO "DIA 30"
  // --------------------------------------------------------------------------
  DIA30_CONFIG: {
    saldoInicial: 500,
    cofrinhoInicial: 0,
    dividaInicial: 0,
    pazInicial: 72,
    conexoesInicial: 70,
    futuroInicial: 40,
    parcelaValor: 200,
    sobraDia25: 150,
    jurosRotativo: 0.15,
    rendimentoCofrinho: 0.015,
    betApostaAlta: 200,
    betOdd: 3.2,
    betWinProb: 0.25
  },

  // --------------------------------------------------------------------------
  // 4. ROTEIRO DO "DIA 30" — 7 Cenas estilo Celular Interativo / Reigns
  // --------------------------------------------------------------------------
  DIA30_SCENES: [
    {
      dia: 1,
      hora: "09h14",
      remetente: "Banco Sol",
      avatarIniciais: "BS",
      avatarCor: "bg-forest text-paper",
      contextoDia: "Início do mês",
      mensagem: "Caiu seu 1º salário! Depois de pagar aluguel, luz e mercado, sobraram R$ 500 livres na conta. Qual é a primeira jogada?",
      opcoes: [
        {
          letra: "A",
          texto: "Guardar R$ 350 no cofrinho de emergência logo cedo",
          tom: "Pé no chão",
          deltas: { saldo: -350, cofrinho: 350, paz: -2, conexoes: 0, futuro: 16 },
          reacao: "Dinheiro separado antes de virar poeira. Dá um mini aperto ver o saldo cair, mas a cabeça já respira melhor."
        },
        {
          letra: "B",
          texto: "Parcelar o fone/gadget dos sonhos em 4x de R$ 200 'sem juros'",
          tom: "Emocionado",
          ativaParcela: true,
          deltas: { saldo: -200, cofrinho: 0, paz: 10, conexoes: 4, futuro: -10 },
          reacao: "Unboxing feito! Só lembra que R$ 200 já estão comprometidos lá na frente quando o mês apertar."
        },
        {
          letra: "C",
          texto: "Guardar R$ 180 no cofrinho e deixar o resto livre pro mês",
          tom: "Meio-termo",
          deltas: { saldo: -180, cofrinho: 180, paz: 4, conexoes: 2, futuro: 8 },
          reacao: "Você construiu um começo de colchão sem se privar de viver a primeira semana."
        }
      ]
    },
    {
      dia: 7,
      hora: "21h03",
      remetente: "Gabi (Grupo da Facul)",
      avatarIniciais: "GA",
      avatarCor: "bg-terracotta text-paper",
      contextoDia: "Pressão social no WhatsApp",
      mensagem: "Gente!! Fechamos casa em Ubatuba pro feriado, ficou R$ 450 cada! Manda o Pix até meia-noite pra gente garantir 👀",
      opcoes: [
        {
          letra: "A",
          texto: "Topar no cartão de crédito pra não ficar de fora",
          tom: "No impulso",
          deltas: { divida: 450, paz: 6, conexoes: 14, futuro: -14 },
          reacao: "Gabi: 'AEEE fechou!!' — A galera vibrou, mas a fatura de R$ 450 ficou dormindo no cartão."
        },
        {
          letra: "B",
          texto: "Mandar a real sobre a grana e puxar pizza em casa na sexta",
          tom: "Sincero",
          usaSaldoSeTiver: 65,
          deltas: { paz: 6, conexoes: 10, futuro: 14 },
          reacao: "Gabi: 'Super entendo, amigo! Sexta a gente cola aí e divide a pizza então.' — Ninguém julgou e seu caixa agradeceu."
        },
        {
          letra: "C",
          texto: "Visualizar, inventar uma desculpa e sumir do grupo no feriado",
          tom: "Fechado",
          deltas: { paz: -12, conexoes: -14, futuro: 4 },
          reacao: "Seu dinheiro ficou intacto, mas ver os stories da viagem sozinho no sofá bateu pesado."
        }
      ]
    },
    {
      dia: 12,
      hora: "14h28",
      remetente: "Tico (Assistência Técnica)",
      avatarIniciais: "TC",
      avatarCor: "bg-ocre text-paper",
      contextoDia: "Imprevisto no meio da semana",
      mensagem: "Fala! A placa do teu notebook deu curto. Pra salvar teus arquivos e entregar até amanhã cedo fica R$ 400. Como fazemos?",
      opcoes: [
        {
          letra: "A",
          texto: "Usar o cofrinho de emergência pra pagar à vista",
          tom: "Alívio imediato",
          requerCofrinho: 350,
          deltas: { paz: 8, conexoes: 0, futuro: 12 },
          reacao: "Tico: 'Fechado, amanhã 9h tá na mão!' — Zero juros, zero desespero. Era exatamente pra isso que você guardou."
        },
        {
          letra: "B",
          texto: "Jogar os R$ 400 no rotativo do cartão e resolver depois",
          tom: "Bola de neve",
          deltas: { divida: 400, paz: -14, conexoes: 0, futuro: -14 },
          reacao: "Tico: 'Beleza, passei aqui.' — O notebook voltou, mas o rotativo de 15% ao mês já começou a contar."
        },
        {
          letra: "C",
          texto: "Pagar R$ 200 do bolso + virar o fim de semana num bico pesado",
          tom: "Na raça",
          usaSaldoExato: 200,
          deltas: { paz: -14, conexoes: -6, futuro: 8 },
          reacao: "Você escapou dos juros, mas entregou o domingo inteiro e chegou segunda esgotado(a)."
        }
      ]
    },
    {
      dia: 17,
      hora: "19h45",
      remetente: "Bruno (DM)",
      avatarIniciais: "BR",
      avatarCor: "bg-plum text-paper",
      contextoDia: "Tentação de dinheiro rápido",
      mensagem: "Mano, achei uma combinada de 4 jogos pagando 3.2x hoje! Joga R$ 200 aí que é green garantido, confia 🔥",
      opcoes: [
        {
          letra: "A",
          texto: "Arriscar R$ 200 na combinada vai que bate",
          tom: "Tudo ou nada",
          apostaValor: 200,
          deltas: { paz: -6, conexoes: 2, futuro: -10 }
          // reação dinâmica no app.js conforme resultado
        },
        {
          letra: "B",
          texto: "Recusar na boa: 'Tô fora de bet, prefiro não depender de sorte'",
          tom: "Firme",
          betRecusou: true,
          deltas: { paz: 6, conexoes: 0, futuro: 14 },
          reacao: "Bruno: 'Ah, tranquilo!' — À noite dois times da combinada empataram no final. Você dormiu com seus R$ 200 intactos."
        },
        {
          letra: "C",
          texto: "Colocar só R$ 50 simbólico pela resenha do jogo",
          tom: "Pequena aposta",
          apostaValor: 50,
          deltas: { paz: -2, conexoes: 4, futuro: -4 }
        }
      ]
    },
    {
      dia: 21,
      hora: "16h10",
      remetente: "Carol (Líder do Estágio)",
      avatarIniciais: "CR",
      avatarCor: "bg-forest text-paper",
      contextoDia: "Respiro inesperado",
      mensagem: "Amei a forma como você segurou a entrega da semana! Consegui aprovar um bônus extra de R$ 350 que já caiu na tua conta.",
      opcoes: [
        {
          letra: "A",
          texto: "Abater ou zerar minha dívida do cartão agora",
          tom: "Virada de jogo",
          requerDivida: true,
          deltas: { paz: 14, conexoes: 0, futuro: 16 },
          reacao: "Você atacou direto o que estava comendo seu mês com juros. O alívio na fatura é imediato."
        },
        {
          letra: "B",
          texto: "Aplicar os R$ 350 num fundo verde de impacto com resgate diário",
          tom: "Construção",
          deltas: { cofrinho: 350, paz: 10, conexoes: 0, futuro: 16 },
          reacao: "Carol: 'Boa!' — Além de render de verdade, seu dinheiro tá financiando energia limpa e projetos reais."
        },
        {
          letra: "C",
          texto: "Usar os R$ 350 pra comemorar com jantar especial e um mimo",
          tom: "Merecido?",
          deltas: { paz: 10, conexoes: 8, futuro: -2 },
          reacao: "Noite incrível e você merece celebrar! Só cuidado se ainda tiver parcela ou fatura esperando lá no Dia 25."
        }
      ]
    },
    {
      dia: 25,
      hora: "08h02",
      remetente: "Banco Sol • Fechamento",
      avatarIniciais: "BS",
      avatarCor: "bg-ink text-paper",
      contextoDia: "Hora da verdade da fatura",
      mensagem: "Fatura fechada e entrou um freela de R$ 150! Antes de virar o mês, como você fecha essa conta?",
      opcoes: [
        {
          letra: "A",
          texto: "Revisar assinaturas esquecidas e organizar o mês que vem",
          tom: "Clareza",
          deltas: { paz: 8, conexoes: 0, futuro: 10 },
          reacao: "Você cancelou dois streamings que nem abria e já sabe exatamente onde pisa no próximo mês."
        },
        {
          letra: "B",
          texto: "Deixar rolar e empurrar qualquer pendência pro mês seguinte",
          tom: "No escuro",
          deltas: { paz: -8, conexoes: 0, futuro: -10 },
          reacao: "Fingir que a fatura não existe alivia por 5 minutos, mas volta maior no mês que vem."
        },
        {
          letra: "C",
          texto: "Reforçar o cofrinho com mais R$ 120 que sobraram",
          tom: "Reserva extra",
          requerSemDividaESaldo: 120,
          deltas: { saldo: -120, cofrinho: 120, paz: 6, conexoes: 0, futuro: 14 },
          reacao: "Com dívida zero e caixa livre, cada real a mais no cofrinho vira liberdade no mês seguinte."
        }
      ]
    },
    {
      dia: 30,
      hora: "22h30",
      remetente: "Você do Futuro",
      avatarIniciais: "EU",
      avatarCor: "bg-terracotta text-paper",
      contextoDia: "Última escolha do ciclo",
      mensagem: "Fechamos os 30 dias. Olhando pra trás, qual combinado real você quer levar pro próximo mês?",
      opcoes: [
        {
          letra: "A",
          texto: "Separar um valor automático pro cofrinho assim que o salário cair",
          tom: "Hábito leve",
          deltas: { paz: 8, conexoes: 2, futuro: 12 },
          reacao: "Combinado fechado! Quando o dinheiro vai pro cofrinho no Dia 01, você não precisa sofrer todo dia decidindo."
        },
        {
          letra: "B",
          texto: "Combinar um teto mensal de rolês sem culpa nem dívida",
          tom: "Social saudável",
          deltas: { paz: 8, conexoes: 8, futuro: 10 },
          reacao: "Equilíbrio de gente grande: curtir com os amigos sabendo o limite protege a amizade e o sono."
        },
        {
          letra: "C",
          texto: "Continuar improvisando conforme as coisas aparecerem",
          tom: "No improviso",
          deltas: { paz: -4, conexoes: 2, futuro: -4 },
          reacao: "Dá pra sobreviver assim, mas todo imprevisto pequeno continua virando sufoco."
        }
      ]
    }
  ],

  // --------------------------------------------------------------------------
  // 5. VITRINE DE JOGOS & MANIFESTOS DOS ESTÚDIOS (Conceito, Valores & Meio Ambiente)
  // --------------------------------------------------------------------------
  SHOWCASE_PROJECTS: [
    {
      id: "proj_dia30",
      titulo: "Dia 30",
      cover: "./cover-dia30.png",
      vibe: "Cotidiano & Escolhas",
      genero: "Narrativa Interativa • Celular",
      estagioHumano: "Jogável Agora (Piloto)",
      isLive: true,
      metaCaptacao: 50000,
      apoioBaseCultural: 20000,
      gancho: "Um mês inteiro cabe em 3 minutos: mensagens reais de amigos, boletos, bicos e tentações no seu celular.",
      historia: "Inspirado na tensão cotidiana de quem começa a ganhar o próprio dinheiro no Brasil, Dia 30 troca planilhas frias por conversas de WhatsApp, escolhas com peso afetivo e consequências que se acumulam sem pedir licença.",
      oQueVoceFaz: "Você responde amigos, decide se parcela o desejo ou monta um cofrinho, encara imprevistos e equilibra bolso, cabeça e conexões até o dia 30.",
      porqueImporta: "Ajuda jovens adultos a sentirem na pele, em ambiente seguro, como pequenas decisões sociais e financeiras moldam a tranquilidade do mês inteiro.",
      estudio: {
        nome: "Núcleo EthosPlay",
        cidade: "São Paulo / SP",
        fundadoEm: "2025",
        manifesto: "Acreditamos que jogos com propósito nunca devem parecer uma tarefa de casa disfarçada. Se o jogador não sorri, não sente dúvida moral nem vontade de recomeçar com outras escolhas, o jogo falhou.",
        valores: [
          "Zero mecânicas predatórias (sem loot boxes ou gatilhos de vício)",
          "Anonimato absoluto de quem joga",
          "Humor e empatia antes de qualquer lição de moral"
        ],
        meioAmbiente: "Arquitetura web ultraleve sem servidores pesados 24/7, reduzindo consumo energético e funcionando bem até em celulares antigos e 3G.",
        culturaEquipe: "Coletivo universitário multidisciplinar com jornadas saudáveis, transparência aberta de código e testes presenciais em escolas e faculdades."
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
      porqueImporta: "Transforma a dinâmica ecológica dos bens comuns (como em Fish Banks) em uma aventura tátil e poética sobre justiça climática e economia solidária.",
      estudio: {
        nome: "Estúdio Maré Viva",
        cidade: "Recife / PE",
        fundadoEm: "2023",
        manifesto: "Fazemos jogos com cheiro de maresia, sotaque nordestino e respeito pela inteligência do jogador. A natureza nos nossos jogos não é cenário decorativo — ela responde como personagem viva.",
        valores: [
          "Pesquisa de campo remunerada com comunidades pesqueiras locais",
          "Protagonismo regional brasileiro longe de estereótipos",
          "Código e trilha sonora originais licenciados de artistas locais"
        ],
        meioAmbiente: "Estúdio 100% remoto sem deslocamento diário; 5% de toda receita futura destinada a projetos de restauração de manguezais no litoral de Pernambuco.",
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
  // 6. DESAFIOS NA SUBMISSÃO DE ESTÚDIOS (Compatível com curadoria no Code.gs)
  // --------------------------------------------------------------------------
  CURADORIA_DESAFIOS: [
    "Comprovar que o jogo transforma sem perder a diversão",
    "Burocracia para acessar editais e fomento cultural",
    "Encontrar apoiadores que respeitem nossa propriedade criativa",
    "Sustentar o estúdio durante a produção (fôlego de caixa)"
  ],

  // --------------------------------------------------------------------------
  // 7. PESSOAS CRIADORAS DA COMUNIDADE (Perfis humanos — zero PII real)
  // --------------------------------------------------------------------------
  CREATORS_COMMUNITY: [
    {
      id: "tal_01",
      codigo: "CRI-01",
      nomeFicticio: "Marina • Designer de Sistemas & Economia Lúdica",
      cidade: "Belo Horizonte / MG",
      historia: "Transforma dilemas reais do dia a dia em mecânicas que dão vontade de jogar de novo.",
      causaAmbientalSocial: "Defende jogos leves, sem consumo excessivo de bateria, e narrativas de economia solidária.",
      tags: ["Game Design", "Mecânicas Vivas", "Anti-Dark-Patterns"],
      salarioNominal: 6500
    },
    {
      id: "tal_02",
      codigo: "CRI-02",
      nomeFicticio: "Lucas • Engenheiro WebGL & Experiências Leves",
      cidade: "Florianópolis / SC",
      historia: "Especialista em fazer jogos rodarem lisos no navegador de qualquer celular, mesmo em internet simples.",
      causaAmbientalSocial: "Trabalha com software livre, hardware recondicionado e zero rastreamento invasivo.",
      tags: ["Godot / Web", "Acessibilidade", "LGPD"],
      salarioNominal: 8200
    },
    {
      id: "tal_03",
      codigo: "CRI-03",
      nomeFicticio: "Camila • Diretora de Arte & UX Acolhedora",
      cidade: "Salvador / BA",
      historia: "Cria visuais táteis com cara de livro ilustrado e interfaces que respeitam o tempo de quem joga.",
      causaAmbientalSocial: "Ilustra histórias com diversidade brasileira e acessibilidade para daltonismo e baixa visão.",
      tags: ["Direção de Arte", "UX Ética", "Ilustração"],
      salarioNominal: 5800
    },
    {
      id: "tal_04",
      codigo: "CRI-04",
      nomeFicticio: "Rafael • Roteirista de Escolhas & Diálogos Reais",
      cidade: "São Paulo / SP",
      historia: "Escreve diálogos curtos, bem-humorados e humanos — alergia declarada a textos didáticos chatos.",
      causaAmbientalSocial: "Mentora jovens roteiristas de escolas públicas em oficinas gratuitas de narrativa interativa.",
      tags: ["Roteiro", "Diálogos", "Narrativa"],
      salarioNominal: 4900
    }
  ],

  // --------------------------------------------------------------------------
  // 8. REGISTROS DEMO REALISTAS (Segregados com origem: "DEMO" no #admin)
  // --------------------------------------------------------------------------
  DEMO_FIELD_RECORDS: [
    {
      sessionId: "demo-v3-01",
      timestamp: "2026-11-28T14:12:00.000Z",
      codigo: "EP-2041",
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
      tempoMedioS: 14.2,
      tempoTotalRodadas: 99.4,
      rodadaMaisLenta: "D3 (22.1s)",
      houvePausa: false,
      amostraValida: true,
      trilha: "D1-A, D2-B, D3-A, D4-B, D5-B, D6-C, D7-A",
      betOutcome: "recusou",
      perfilEconomico: "Guardião do Fim do Mês",
      nps: 10,
      feedback: "[Exp: História envolvente] Parece conversa real no WhatsApp! Muito mais gostoso que questionário.",
      origem: "DEMO",
      enviado: true
    },
    {
      sessionId: "demo-v3-02",
      timestamp: "2026-11-28T16:05:00.000Z",
      codigo: "EP-2088",
      apelido: "",
      perfil: "Estudante/Jogador",
      faixaEtaria: "<18",
      ref: "demo-escola",
      prePct: 40,
      posPct: 80,
      deltaPP: 40,
      normChangePct: 66.7,
      aePre: 2,
      aePos: 4,
      aeDelta: 2,
      tempoMedioS: 16.5,
      tempoTotalRodadas: 115.5,
      rodadaMaisLenta: "D2 (26.0s)",
      houvePausa: false,
      amostraValida: true,
      trilha: "D1-C, D2-B, D3-C, D4-B, D5-B, D6-A, D7-B",
      betOutcome: "recusou",
      perfilEconomico: "Equilibrista de Rolês",
      nps: 9,
      feedback: "[Exp: Decisões reais sem chatice] A mensagem da Gabi pedindo Pix pra Ubatuba me pegou muito haha.",
      origem: "DEMO",
      enviado: true
    },
    {
      sessionId: "demo-v3-03",
      timestamp: "2026-11-29T10:30:00.000Z",
      codigo: "EP-2150",
      apelido: "Dev SP",
      perfil: "Desenvolvedor/Estúdio",
      faixaEtaria: "18+",
      ref: "demo-dev",
      prePct: 60,
      posPct: 100,
      deltaPP: 40,
      normChangePct: 100,
      aePre: 3,
      aePos: 5,
      aeDelta: 2,
      tempoMedioS: 11.8,
      tempoTotalRodadas: 82.6,
      rodadaMaisLenta: "D4 (17.5s)",
      houvePausa: false,
      amostraValida: true,
      trilha: "D1-A, D2-B, D3-A, D4-B, D5-B, D6-C, D7-B",
      betOutcome: "recusou",
      perfilEconomico: "Guardião do Fim do Mês",
      nps: 10,
      feedback: "[Exp: Aprender jogando sem perceber] Visual quente e ritmo super fluido. Me deu vontade de inscrever meu estúdio.",
      origem: "DEMO",
      enviado: true
    },
    {
      sessionId: "demo-v3-04",
      timestamp: "2026-11-29T14:20:00.000Z",
      codigo: "EP-2193",
      apelido: "Lucas R",
      perfil: "Estudante/Jogador",
      faixaEtaria: "18+",
      ref: "demo-whatsapp",
      prePct: 60,
      posPct: 80,
      deltaPP: 20,
      normChangePct: 50,
      aePre: 3,
      aePos: 4,
      aeDelta: 1,
      tempoMedioS: 18.0,
      tempoTotalRodadas: 126.0,
      rodadaMaisLenta: "D3 (24.4s)",
      houvePausa: false,
      amostraValida: true,
      trilha: "D1-B, D2-A, D3-B, D4-A, D5-A, D6-A, D7-B",
      betOutcome: "perdeu",
      perfilEconomico: "Sobrevivente do Pix",
      nps: 9,
      feedback: "[Exp: Curiosidade pelo projeto] Tomei o susto da parcela + bet perdida e ainda fechei com humor.",
      origem: "DEMO",
      enviado: true
    },
    {
      sessionId: "demo-v3-05",
      timestamp: "2026-11-30T09:15:00.000Z",
      codigo: "EP-2240",
      apelido: "Apoiadora",
      perfil: "Investidor/Mentor",
      faixaEtaria: "18+",
      ref: "demo-mentor",
      prePct: 80,
      posPct: 100,
      deltaPP: 20,
      normChangePct: 100,
      aePre: 4,
      aePos: 5,
      aeDelta: 1,
      tempoMedioS: 12.9,
      tempoTotalRodadas: 90.3,
      rodadaMaisLenta: "D5 (18.2s)",
      houvePausa: false,
      amostraValida: true,
      trilha: "D1-A, D2-B, D3-A, D4-B, D5-B, D6-C, D7-A",
      betOutcome: "recusou",
      perfilEconomico: "Guardião do Fim do Mês",
      nps: 10,
      feedback: "[Exp: História envolvente] Finalmente dá pra entender a alma dos estúdios e não só números frios.",
      origem: "DEMO",
      enviado: true
    }
  ],

  DEMO_HUB_EVENTS: [
    {
      eventId: "demo-hub-v3-01",
      timestamp: "2026-11-29T15:00:00.000Z",
      subtipo: "aporte",
      valor: 10000,
      modalidade: "Mútuo Conversível (Parceria)",
      perfil: "Apoiador / Investidor-Anjo (DEMO)",
      detalhe: "Dia 30 — Coletivo Semente (DEMO)",
      origem: "DEMO"
    },
    {
      eventId: "demo-hub-v3-02",
      timestamp: "2026-11-30T11:20:00.000Z",
      subtipo: "curadoria",
      valor: 0,
      modalidade: "Natureza & Clima",
      perfil: "Estúdio Vento Sul (DEMO)",
      detalhe: "Jogo: Semente Urbana | Desafio: Comprovar que o jogo transforma sem perder a diversão",
      origem: "DEMO"
    }
  ]
};
