// ============================================================================
// EthosPlay MVP v2.2 — Base de Dados Estruturada (data.js)
// Tudo configurável fica concentrado no topo para ajuste manual simples.
// ============================================================================

window.ETHOS_DATA = {
  // --------------------------------------------------------------------------
  // 1. SNAPSHOT CONSOLIDADO DE CAMPO (Opcional)
  // Após concluir sua coleta real no Google Sheets, você pode colar aqui um
  // objeto com o resumo agregado oficial (nTotalReal, nValidosReal, pi4060,
  // oi6213, nps, hub) como fallback estático caso o Google Apps Script esteja
  // offline. Deixe como null durante a coleta inicial.
  // --------------------------------------------------------------------------
  SNAPSHOT_CAMPO_VERIFICADO: null,

  // --------------------------------------------------------------------------
  // 2. PARÂMETROS DO JOGO PILOTO ("FINANÇAS CONSCIENTES" — ODS 4 e 10)
  // --------------------------------------------------------------------------
  GAME_CONFIG: {
    salario: 1500,
    custosFixos: 1000,
    saldoInicial: 500,
    sobraMensal: 250,
    jurosRotativoMensal: 0.15,
    rendimentoReservaMensal: 0.01,
    bemEstarInicial: 70,
    parcelaValor: 250,
    betApostaValor: 350,
    betOddMultipla: 3.2,
    betWinProb: 0.25
  },

  // --------------------------------------------------------------------------
  // 3. PRÉ-TESTE (5 questões calibradas — gabarito oculto para o jogador)
  // --------------------------------------------------------------------------
  PRE_TEST_QUESTIONS: [
    {
      id: "pre_q1",
      tema: "Reserva & Liquidez",
      enunciado: "Você quer separar parte do seu 1º salário para emergências inesperadas. Qual critério deve vir em primeiro lugar?",
      correta: "b",
      opcoes: [
        { id: "a", texto: "Maior rentabilidade possível, mesmo com carência de 12 meses" },
        { id: "b", texto: "Liquidez imediata (resgate no mesmo dia) e baixíssima volatilidade" },
        { id: "c", texto: "Renda variável de empresas sólidas para proteger contra a inflação" },
        { id: "d", texto: "Título prefixado longo com bônus no vencimento" }
      ]
    },
    {
      id: "pre_q2",
      tema: "Rotativo & Juros Compostos",
      enunciado: "Uma fatura de R$ 500 entra no rotativo do cartão a 15% a.m. (juros compostos). Sem novos gastos nem pagamentos, após 2 meses o saldo devedor será:",
      correta: "c",
      opcoes: [
        { id: "a", texto: "R$ 575,00" },
        { id: "b", texto: "R$ 650,00" },
        { id: "c", texto: "R$ 661,25" },
        { id: "d", texto: "R$ 625,00" }
      ]
    },
    {
      id: "pre_q3",
      tema: "Parcelamento 'Sem Juros'",
      enunciado: "Com renda líquida de R$ 1.500 e despesas fixas de R$ 1.000, assumir uma parcela 'sem juros' de R$ 250/mês por 4 meses gera qual efeito principal?",
      correta: "d",
      opcoes: [
        { id: "a", texto: "Nenhum risco, já que não há incidência de juros no valor total" },
        { id: "b", texto: "Aumenta o limite do cartão e melhora automaticamente o score" },
        { id: "c", texto: "Diminui a carga tributária mensal sobre o consumo" },
        { id: "d", texto: "Corta a margem livre pela metade (para R$ 250), deixando o orçamento vulnerável a qualquer imprevisto" }
      ]
    },
    {
      id: "pre_q4",
      tema: "Bets vs. Ativos Produtivos ODS",
      enunciado: "Ao sobrar R$ 350 no mês, qual é a diferença matemática fundamental entre apostas online ('bets') e renda fixa sustentável (títulos ODS)?",
      correta: "a",
      opcoes: [
        { id: "a", texto: "Apostas têm valor esperado negativo no longo prazo para o apostador, enquanto renda fixa gera juros sobre capital produtivo" },
        { id: "b", texto: "Apostas têm retorno médio igual à poupança, porém com maior variância" },
        { id: "c", texto: "Títulos sustentáveis só rendem acima da inflação após 5 anos" },
        { id: "d", texto: "Ambas dependem do mesmo nível de análise estatística para gerar patrimônio" }
      ]
    },
    {
      id: "pre_q5",
      tema: "Pressão Social & FOMO",
      enunciado: "Amigos chamam para uma viagem de R$ 600, mas seu orçamento livre comporta apenas R$ 150. Qual decisão equilibra saúde financeira e vínculo social?",
      correta: "b",
      opcoes: [
        { id: "a", texto: "Parcelar no cartão para não perder a experiência e cortar gastos básicos depois" },
        { id: "b", texto: "Comunicar seu limite com clareza, declinar a viagem e propor um encontro compatível com seu orçamento" },
        { id: "c", texto: "Recusar sem justificar e se afastar temporariamente do grupo para evitar tentações" },
        { id: "d", texto: "Usar a reserva de emergência integralmente, pois viagens também fazem parte do bem-estar" }
      ]
    }
  ],

  // --------------------------------------------------------------------------
  // 4. PÓS-TESTE ISOMÓRFICO (5 questões calibradas equivalentes às do Pré)
  // --------------------------------------------------------------------------
  POST_TEST_QUESTIONS: [
    {
      id: "post_q1",
      tema: "Reserva & Liquidez",
      enunciado: "Mariana juntou R$ 1.800 exclusivamente para emergências médicas ou de trabalho. Qual opção atende melhor esse objetivo?",
      correta: "c",
      opcoes: [
        { id: "a", texto: "Fundo de ações com histórico alto nos últimos 12 meses" },
        { id: "b", texto: "CDB com taxa maior, mas resgate travado em 24 meses" },
        { id: "c", texto: "Aplicação conservadora de baixíssimo risco com resgate diário" },
        { id: "d", texto: "Comprar mercadorias em promoção para revender com margem" }
      ]
    },
    {
      id: "post_q2",
      tema: "Rotativo & Juros Compostos",
      enunciado: "Um empréstimo emergencial de R$ 400 cobra juros compostos de 10% a.m. Após 2 meses sem pagamento, o saldo devedor será:",
      correta: "b",
      opcoes: [
        { id: "a", texto: "R$ 480,00" },
        { id: "b", texto: "R$ 484,00" },
        { id: "c", texto: "R$ 440,00" },
        { id: "d", texto: "R$ 492,00" }
      ]
    },
    {
      id: "post_q3",
      tema: "Parcelamento 'Sem Juros'",
      enunciado: "Lucas ganha R$ 2.000 líquidos, gasta R$ 1.300 em essenciais e parcela R$ 550/mês 'sem juros'. Qual é a consequência estrutural?",
      correta: "a",
      opcoes: [
        { id: "a", texto: "Compromete quase toda a margem livre (restam R$ 150), travando a reserva e elevando o risco de endividamento caro" },
        { id: "b", texto: "Mantém o orçamento saudável porque o total de gastos ainda cabe na renda" },
        { id: "c", texto: "Garante ganho real sobre a inflação sem impactar liquidez" },
        { id: "d", texto: "Dispensa reserva de emergência durante o período das parcelas" }
      ]
    },
    {
      id: "post_q4",
      tema: "Bets vs. Ativos Produtivos ODS",
      enunciado: "Sobraram R$ 250 no mês. Por que plataformas de apostas NÃO funcionam como estratégia de construção de patrimônio?",
      correta: "c",
      opcoes: [
        { id: "a", texto: "Porque exigem aportes mínimos altos para liberar resgate" },
        { id: "b", texto: "Porque só oferecem lucro acima da inflação no curto prazo" },
        { id: "c", texto: "Porque o modelo é desenhado com retorno esperado matematicamente negativo ao apostador no longo prazo" },
        { id: "d", texto: "Porque bloqueiam o saque do capital inicial por 12 meses" }
      ]
    },
    {
      id: "post_q5",
      tema: "Pressão Social & FOMO",
      enunciado: "Uma colega convida para um festival de R$ 500 fora do seu orçamento mensal. Como lidar com o FOMO com maturidade?",
      correta: "b",
      opcoes: [
        { id: "a", texto: "Pagar no rotativo e compensar trabalhando horas extras incertas no futuro" },
        { id: "b", texto: "Respeitar seu teto de gastos, explicar com naturalidade, sugerir alternativa acessível e planejar reserva para próximos eventos" },
        { id: "c", texto: "Adiar o pagamento de contas fixas para preservar a vida social" },
        { id: "d", texto: "Evitar qualquer convite social até quitar todas as metas anuais" }
      ]
    }
  ],

  // --------------------------------------------------------------------------
  // 5. ITENS DE AUTOEFICÁCIA (Escala Likert 1 a 5 — Pré e Pós)
  // --------------------------------------------------------------------------
  AUTOEFICACIA_ITEMS: [
    {
      id: "ae1",
      titulo: "Autoeficácia 1/2 — Decisão sob Pressão",
      pergunta: "O quanto você se sente preparado(a) para tomar decisões financeiras sob pressão sem cair em dívidas caras?"
    },
    {
      id: "ae2",
      titulo: "Autoeficácia 2/2 — Equilíbrio Social & Financeiro",
      pergunta: "O quanto você confia na sua capacidade de equilibrar vida social, imprevistos e planejamento financeiro?"
    }
  ],

  // --------------------------------------------------------------------------
  // 6. ROTEIRO DAS 5 RODADAS DECISÓRIAS (Escassez real + Consequências)
  // --------------------------------------------------------------------------
  ROUNDS: [
    {
      numero: 1,
      mesLabel: "Mês 1 de 5",
      titulo: "Primeiro Salário & Margem Real",
      contexto: "Você recebeu R$ 1.500 líquidos. Após pagar seus custos fixos (R$ 1.000 de moradia, transporte e alimentação), restam exatos R$ 500 de Saldo Livre para decidir o rumo do seu mês.",
      opcoes: [
        {
          letra: "A",
          titulo: "Montar reserva sólida de R$ 450 agora",
          subtitulo: "Separa quase toda a sobra em liquidez diária para imprevistos.",
          impactoHint: "Saldo -R$ 450 | Reserva +R$ 450 | Bem-Estar -5% | Maturidade +20"
        },
        {
          letra: "B",
          titulo: "Comprar item desejado em 4x de R$ 250 'sem juros'",
          subtitulo: "Paga R$ 250 hoje e compromete R$ 250/mês nos próximos 3 meses.",
          impactoHint: "Saldo -R$ 250 agora + parcela fixa R$ 250 (R2–R4) | Bem-Estar +15%"
        },
        {
          letra: "C",
          titulo: "Guardar R$ 200 na reserva e separar R$ 150 para lazer",
          subtitulo: "Estratégia intermediária entre proteção e bem-estar imediato.",
          impactoHint: "Saldo -R$ 350 | Reserva +R$ 200 | Bem-Estar +8% | Maturidade +10"
        }
      ]
    },
    {
      numero: 2,
      mesLabel: "Mês 2 de 5",
      titulo: "Imprevisto Crítico: Notebook Queimou (R$ 450)",
      contexto: "Seu notebook de estudos e trabalho queimou a placa-mãe. O conserto urgente custa R$ 450. Você precisa resolver este mês para não perder prazos.",
      opcoes: [
        {
          letra: "A",
          titulo: "Usar sua Reserva de Emergência (R$ 450)",
          subtitulo: "Cobre o conserto à vista sem juros e sem exaustão física.",
          impactoHint: "Reserva -R$ 450 | Bem-Estar +5% | Maturidade +20",
          requerReserva: 450
        },
        {
          letra: "B",
          titulo: "Pagar no rotativo do cartão (15% a.m.)",
          subtitulo: "Resolve hoje sem desembolsar caixa, mas inicia dívida cara.",
          impactoHint: "Dívida +R$ 450 (juros compostos 15% a.m.) | Bem-Estar -15%"
        },
        {
          letra: "C",
          titulo: "Pagar R$ 250 do Saldo + bico exaustivo no fim de semana (R$ 200)",
          subtitulo: "Evita dívida no cartão, mas consome energia e saúde mental.",
          impactoHint: "Saldo -R$ 250 | Bem-Estar -15% | Maturidade +15"
        }
      ]
    },
    {
      numero: 3,
      mesLabel: "Mês 3 de 5",
      titulo: "Pressão Social: Viagem de Feriado (R$ 600)",
      contexto: "Seus amigos fecharam uma casa para o feriado: R$ 600 por pessoa. O grupo está pressionando no WhatsApp para você confirmar ainda hoje.",
      opcoes: [
        {
          letra: "A",
          titulo: "Ir de qualquer jeito usando crédito rotativo (R$ 600)",
          subtitulo: "Evita o FOMO agora, mas empilha passivo com juros compostos.",
          impactoHint: "Dívida +R$ 600 (15% a.m.) | Bem-Estar +10% (alerta futuro)"
        },
        {
          letra: "B",
          titulo: "Ser transparente sobre seu teto e propor encontro acessível",
          subtitulo: "Sugere rolê compatível (R$ 80 ou R$ 0 em casa se caixa apertado).",
          impactoHint: "Saldo -R$ 80 (ou R$ 0) | Bem-Estar +5% | Maturidade +25"
        },
        {
          letra: "C",
          titulo: "Recusar sem explicar nada e se isolar do grupo",
          subtitulo: "Protege o caixa no curto prazo, mas desgasta vínculos sociais.",
          impactoHint: "Saldo R$ 0 | Bem-Estar -15% | Maturidade +10"
        }
      ]
    },
    {
      numero: 4,
      mesLabel: "Mês 4 de 5",
      titulo: "Bônus Inesperado de R$ 350",
      contexto: "Você recebeu R$ 350 extras por um projeto pontual. Como alocar esse recurso extra para transformar seu fechamento de ciclo?",
      opcoes: [
        {
          letra: "A",
          titulo: "Arriscar os R$ 350 em aposta múltipla (4 jogos) em 'bet'",
          subtitulo: "Odd 3.2x (25% de chance de ganhar R$ 1.120; 75% de perder o bônus; EV = -20%).",
          impactoHint: "Arrisca apenas o bônus de R$ 350 | Bem-Estar -5% | Maturidade +5"
        },
        {
          letra: "B",
          titulo: "Quitar ou abater Dívida Ativa com os R$ 350",
          subtitulo: "Reduz principal e trava efeito bola de neve dos juros de 15% a.m.",
          impactoHint: "Dívida -até R$ 350 (sobra vai p/ Reserva) | Bem-Estar +12% | Maturidade +25",
          requerDivida: true
        },
        {
          letra: "C",
          titulo: "Aplicar os R$ 350 em Título Sustentável ODS (1% a.m.)",
          subtitulo: "Liquidez diária em ativo produtivo de impacto socioambiental.",
          impactoHint: "Reserva +R$ 350 (rendimento ODS) | Bem-Estar +10% | Maturidade +25"
        }
      ]
    },
    {
      numero: 5,
      mesLabel: "Mês 5 de 5",
      titulo: "Fechamento do Ciclo & Hábito Sustentável",
      contexto: "Último mês da simulação! Os juros do rotativo (15% a.m.) e os rendimentos da reserva (1% a.m.) acabaram de incidir. Defina sua postura de encerramento:",
      opcoes: [
        {
          letra: "A",
          titulo: "Automatizar reserva mensal e teto rígido de parcelas",
          subtitulo: "Cria regra permanente: reserva primeiro, consumo depois.",
          impactoHint: "Maturidade +20 | Bem-Estar +10%"
        },
        {
          letra: "B",
          titulo: "Comemorar o fim do ciclo gastando R$ 200 por impulso",
          subtitulo: "Compra não planejada; se faltar saldo, entra no crédito caro.",
          impactoHint: "Saldo -R$ 200 (déficit vira Dívida) | Maturidade +0"
        },
        {
          letra: "C",
          titulo: "Condicional de encerramento",
          subtitulo: "Calculado automaticamente conforme sua Dívida Ativa atual.",
          impactoHint: "Dinâmico: Renegociação (-15% dívida) ou Reforço (+R$ 150 Reserva)"
        }
      ]
    }
  ],

  // --------------------------------------------------------------------------
  // 7. PROJETOS DA VITRINE INTELIGENTE (CAMADA 2)
  // --------------------------------------------------------------------------
  SHOWCASE_PROJECTS: [
    {
      id: "proj_financas_conscientes",
      titulo: "Finanças Conscientes",
      estudio: "Núcleo Piloto EthosPlay (IES / TransFORMAR)",
      ods: ["ODS 4", "ODS 10"],
      estagio: "Protótipo/MVP",
      verified: true,
      isLive: true,
      isExample: false,
      metaCaptacao: 50000,
      fomentoCultural: 20000,
      fomentoLabel: "Fomento Cultural (Lei 14.852/2024 — Rouanet/Audiovisual)",
      descricao: "Simulação sistêmica de decisões financeiras sob escassez real, pressão social (FOMO) e armadilhas de bets/rotativo com telemetria Stealth Assessment.",
      teoriaMudanca: "Experimentação em risco zero eleva o letramento financeiro prático (PI4060) e reduz vulnerabilidade ao crédito predatório."
    },
    {
      id: "proj_mente_fluxo",
      titulo: "Mente em Fluxo",
      estudio: "Estúdio Raiz Interativa (Curitiba/PR)",
      ods: ["ODS 3"],
      estagio: "Beta Funcional",
      verified: false,
      isLive: false,
      isExample: true,
      metaCaptacao: 80000,
      fomentoCultural: 35000,
      fomentoLabel: "Fomento Estadual + Lei do Audiovisual",
      descricao: "Jogo narrativo de regulação emocional e prevenção ao burnout jovem, substituindo mecânicas de dopamina infinita por ritmo consciente.",
      teoriaMudanca: "Redução de ansiedade digital e desenvolvimento de atenção sustentada em jovens de 14 a 22 anos."
    },
    {
      id: "proj_oficina_40",
      titulo: "Oficina 4.0",
      estudio: "Coletivo Engrenagem (São Paulo/SP)",
      ods: ["ODS 8"],
      estagio: "Protótipo/MVP",
      verified: false,
      isLive: false,
      isExample: true,
      metaCaptacao: 65000,
      fomentoCultural: 25000,
      fomentoLabel: "Lei Rouanet — Formação Técnica",
      descricao: "Simulador de gestão de microoficina e produtividade enxuta voltado à qualificação de jovens aprendizes para o mercado industrial.",
      teoriaMudanca: "Raciocínio logístico e controle de custos aplicado à empregabilidade técnica (ODS 8)."
    },
    {
      id: "proj_cidade_acessivel",
      titulo: "Cidade Acessível",
      estudio: "Lab Cívico Nordeste (Recife/PE)",
      ods: ["ODS 10"],
      estagio: "Ideação",
      verified: false,
      isLive: false,
      isExample: true,
      metaCaptacao: 40000,
      fomentoCultural: 15000,
      fomentoLabel: "Pré-enquadramento Lei Paulo Gustavo / Rouanet",
      descricao: "Puzzle urbano onde o jogador projeta rotas de mobilidade inclusiva com orçamento público restrito e demandas conflitantes de bairros.",
      teoriaMudanca: "Empatia cívica e compreensão de trade-offs orçamentários em políticas de acessibilidade."
    }
  ],

  // --------------------------------------------------------------------------
  // 8. GARGALOS DA ESTEIRA DE CURADORIA (Diagnóstico Primário — Sumário §9)
  // --------------------------------------------------------------------------
  CURADORIA_GARGALOS: [
    "Comprovar impacto educacional",
    "Burocracia em editais culturais",
    "Acesso a investidores-anjo",
    "Falta de capital de giro / bootstrapping"
  ],

  // --------------------------------------------------------------------------
  // 9. BANCO DE TALENTOS CORPORATIVO (CAMADA 2 — Zero PII real)
  // --------------------------------------------------------------------------
  TALENTS: [
    {
      id: "tal_01",
      codigo: "DEV-GD-01",
      titulo: "Game Designer Sistêmico & Economia de Jogos",
      senioridade: "Pleno",
      especialidade: "Balanceamento de escassez, simulação de sistemas e GBL (Game-Based Learning).",
      projetosCurados: 3,
      salarioNominal: 6500,
      tags: ["Sistemas", "Economia In-Game", "ODS 4"]
    },
    {
      id: "tal_02",
      codigo: "DEV-FS-02",
      titulo: "Desenvolvedor(a) WebGL / Telemetry Engineer",
      senioridade: "Pleno/Sênior",
      especialidade: "Godot/Unity WebGL, pipelines de Stealth Assessment e conformidade LGPD.",
      projetosCurados: 4,
      salarioNominal: 8200,
      tags: ["Unity/Godot", "Telemetria", "LGPD"]
    },
    {
      id: "tal_03",
      codigo: "DEV-UX-03",
      titulo: "Especialista em Gamificação Comportamental & UX",
      senioridade: "Pleno",
      especialidade: "Design ético anti-dark-patterns, acessibilidade e interfaces mobile-first.",
      projetosCurados: 2,
      salarioNominal: 5800,
      tags: ["UX Ético", "Acessibilidade", "ODS 3"]
    },
    {
      id: "tal_04",
      codigo: "DEV-NR-04",
      titulo: "Roteirista Interativo & Teoria da Mudança",
      senioridade: "Júnior/Pleno",
      especialidade: "Narrativa ramificada com dilemas éticos e alinhamento a indicadores IRIS+.",
      projetosCurados: 2,
      salarioNominal: 4900,
      tags: ["Narrativa", "IRIS+", "Pedagogia"]
    }
  ],

  // --------------------------------------------------------------------------
  // 10. REGISTROS DEMO REALISTAS (10 usuários de campo + 5 interações do Hub)
  // Segregados estritamente com origem: "DEMO" — nunca misturados ao modo REAL.
  // --------------------------------------------------------------------------
  DEMO_FIELD_RECORDS: [
    {
      sessionId: "demo-sess-01",
      timestamp: "2026-11-20T14:12:00.000Z",
      codigo: "EP-1042",
      apelido: "Estudante Adm FEI",
      perfil: "Estudante/Jogador",
      faixaEtaria: "18+",
      ref: "demo-turma",
      prePct: 40,
      posPct: 100,
      deltaPP: 60,
      normChangePct: 100,
      aePre: 2.5,
      aePos: 4.5,
      aeDelta: 2.0,
      tempoMedioS: 22.4,
      tempoTotalRodadas: 112.0,
      rodadaMaisLenta: "R2 (31.5s)",
      houvePausa: false,
      amostraValida: true,
      trilha: "R1-A, R2-A, R3-B, R4-C, R5-A",
      betOutcome: "",
      perfilEconomico: "Estrategista Sustentável",
      nps: 10,
      feedback: "Sentir o bloqueio da reserva na rodada 2 fez muito mais sentido do que ler definição de liquidez.",
      origem: "DEMO",
      enviado: true
    },
    {
      sessionId: "demo-sess-02",
      timestamp: "2026-11-20T15:05:00.000Z",
      codigo: "EP-1087",
      apelido: "Participante 02",
      perfil: "Estudante/Jogador",
      faixaEtaria: "18+",
      ref: "demo-turma",
      prePct: 60,
      posPct: 80,
      deltaPP: 20,
      normChangePct: 50,
      aePre: 3.0,
      aePos: 4.0,
      aeDelta: 1.0,
      tempoMedioS: 18.7,
      tempoTotalRodadas: 93.5,
      rodadaMaisLenta: "R3 (27.2s)",
      houvePausa: false,
      amostraValida: true,
      trilha: "R1-C, R2-C, R3-B, R4-C, R5-C",
      betOutcome: "",
      perfilEconomico: "Equilibrado Consciente",
      nps: 9,
      feedback: "A parcela 'sem juros' assusta quando o imprevisto aparece logo no mês seguinte.",
      origem: "DEMO",
      enviado: true
    },
    {
      sessionId: "demo-sess-03",
      timestamp: "2026-11-20T16:40:00.000Z",
      codigo: "EP-1134",
      apelido: "Participante 03",
      perfil: "Estudante/Jogador",
      faixaEtaria: "<18",
      ref: "demo-escola",
      prePct: 20,
      posPct: 80,
      deltaPP: 60,
      normChangePct: 75,
      aePre: 2.0,
      aePos: 4.0,
      aeDelta: 2.0,
      tempoMedioS: 29.1,
      tempoTotalRodadas: 145.5,
      rodadaMaisLenta: "R4 (41.0s)",
      houvePausa: false,
      amostraValida: true,
      trilha: "R1-B, R2-B, R3-A, R4-B, R5-C",
      betOutcome: "",
      perfilEconomico: "Vulnerável ao Crédito",
      nps: 9,
      feedback: "Os juros do cartão cresceram muito rápido entre o mês 2 e o 5. Bem realista.",
      origem: "DEMO",
      enviado: true
    },
    {
      sessionId: "demo-sess-04",
      timestamp: "2026-11-21T10:15:00.000Z",
      codigo: "EP-1190",
      apelido: "Dev Indie SP",
      perfil: "Desenvolvedor/Estúdio",
      faixaEtaria: "18+",
      ref: "demo-dev",
      prePct: 60,
      posPct: 100,
      deltaPP: 40,
      normChangePct: 100,
      aePre: 3.5,
      aePos: 4.5,
      aeDelta: 1.0,
      tempoMedioS: 16.3,
      tempoTotalRodadas: 81.5,
      rodadaMaisLenta: "R2 (24.0s)",
      houvePausa: false,
      amostraValida: true,
      trilha: "R1-A, R2-A, R3-B, R4-C, R5-A",
      betOutcome: "",
      perfilEconomico: "Estrategista Sustentável",
      nps: 10,
      feedback: "Excelente prova de conceito de avaliação furtiva integrada à mecânica.",
      origem: "DEMO",
      enviado: true
    },
    {
      sessionId: "demo-sess-05",
      timestamp: "2026-11-21T11:30:00.000Z",
      codigo: "EP-1215",
      apelido: "Participante 05",
      perfil: "Estudante/Jogador",
      faixaEtaria: "18+",
      ref: "demo-turma",
      prePct: 40,
      posPct: 60,
      deltaPP: 20,
      normChangePct: 33.3,
      aePre: 3.0,
      aePos: 3.5,
      aeDelta: 0.5,
      tempoMedioS: 25.0,
      tempoTotalRodadas: 125.0,
      rodadaMaisLenta: "R4 (36.8s)",
      houvePausa: true,
      amostraValida: true,
      trilha: "R1-B, R2-C, R3-B, R4-A, R5-A",
      betOutcome: "perdeu",
      perfilEconomico: "Reativo ao Curto Prazo",
      nps: 8,
      feedback: "Tentei apostar o bônus e perdi os R$ 350. A explicação da margem da casa foi bem clara.",
      origem: "DEMO",
      enviado: true
    },
    {
      sessionId: "demo-sess-06",
      timestamp: "2026-11-21T14:20:00.000Z",
      codigo: "EP-1268",
      apelido: "Mentor Impacto",
      perfil: "Investidor/Mentor",
      faixaEtaria: "18+",
      ref: "demo-mentor",
      prePct: 80,
      posPct: 100,
      deltaPP: 20,
      normChangePct: 100,
      aePre: 4.0,
      aePos: 4.5,
      aeDelta: 0.5,
      tempoMedioS: 14.2,
      tempoTotalRodadas: 71.0,
      rodadaMaisLenta: "R3 (19.4s)",
      houvePausa: false,
      amostraValida: true,
      trilha: "R1-A, R2-A, R3-B, R4-C, R5-C",
      betOutcome: "",
      perfilEconomico: "Estrategista Sustentável",
      nps: 9,
      feedback: "Dossiê com PI4060 e OI6213 facilita muito defender tese para comitê de investimento.",
      origem: "DEMO",
      enviado: true
    },
    {
      sessionId: "demo-sess-07",
      timestamp: "2026-11-22T09:10:00.000Z",
      codigo: "EP-1301",
      apelido: "Participante 07",
      perfil: "Estudante/Jogador",
      faixaEtaria: "18+",
      ref: "demo-turma",
      prePct: 40,
      posPct: 80,
      deltaPP: 40,
      normChangePct: 66.7,
      aePre: 2.5,
      aePos: 4.0,
      aeDelta: 1.5,
      tempoMedioS: 33.6,
      tempoTotalRodadas: 168.0,
      rodadaMaisLenta: "R3 (44.2s)",
      houvePausa: false,
      amostraValida: true,
      trilha: "R1-C, R2-B, R3-B, R4-B, R5-C",
      betOutcome: "",
      perfilEconomico: "Equilibrado Consciente",
      nps: 9,
      feedback: "Quitar a dívida com o bônus na R4 salvou meu fechamento.",
      origem: "DEMO",
      enviado: true
    },
    {
      sessionId: "demo-sess-08",
      timestamp: "2026-11-22T13:50:00.000Z",
      codigo: "EP-1354",
      apelido: "Participante 08",
      perfil: "Outro",
      faixaEtaria: "18+",
      ref: "demo-whatsapp",
      prePct: 60,
      posPct: 60,
      deltaPP: 0,
      normChangePct: 0,
      aePre: 3.5,
      aePos: 3.5,
      aeDelta: 0,
      tempoMedioS: 19.5,
      tempoTotalRodadas: 97.5,
      rodadaMaisLenta: "R2 (26.1s)",
      houvePausa: false,
      amostraValida: true,
      trilha: "R1-C, R2-C, R3-C, R4-C, R5-B",
      betOutcome: "",
      perfilEconomico: "Reativo ao Curto Prazo",
      nps: 7,
      feedback: "Curto e direto no celular. Gostei de não parecer uma prova chata.",
      origem: "DEMO",
      enviado: true
    },
    {
      sessionId: "demo-sess-09",
      timestamp: "2026-11-23T18:05:00.000Z",
      codigo: "EP-1409",
      apelido: "Participante 09",
      perfil: "Estudante/Jogador",
      faixaEtaria: "18+",
      ref: "demo-turma",
      prePct: 20,
      posPct: 60,
      deltaPP: 40,
      normChangePct: 50,
      aePre: 2.0,
      aePos: 3.5,
      aeDelta: 1.5,
      tempoMedioS: 27.8,
      tempoTotalRodadas: 139.0,
      rodadaMaisLenta: "R2 (38.9s)",
      houvePausa: false,
      amostraValida: true,
      trilha: "R1-B, R2-B, R3-B, R4-B, R5-A",
      betOutcome: "",
      perfilEconomico: "Equilibrado Consciente",
      nps: 8,
      feedback: "Aprendi na prática por que parcela sem juros trava o orçamento.",
      origem: "DEMO",
      enviado: true
    },
    {
      sessionId: "demo-sess-10",
      timestamp: "2026-11-24T19:30:00.000Z",
      codigo: "EP-1477",
      apelido: "Participante 10",
      perfil: "Estudante/Jogador",
      faixaEtaria: "18+",
      ref: "demo-turma",
      prePct: 80,
      posPct: 60,
      deltaPP: -20,
      normChangePct: -25,
      aePre: 4.0,
      aePos: 3.5,
      aeDelta: -0.5,
      tempoMedioS: 12.6,
      tempoTotalRodadas: 63.0,
      rodadaMaisLenta: "R4 (18.0s)",
      houvePausa: false,
      amostraValida: true,
      trilha: "R1-C, R2-C, R3-A, R4-A, R5-B",
      betOutcome: "ganhou",
      perfilEconomico: "Vulnerável ao Crédito",
      nps: 6,
      feedback: "Ganhei na aposta por sorte, mas o aviso mostrou que no longo prazo eu perderia.",
      origem: "DEMO",
      enviado: true
    }
  ],

  DEMO_HUB_EVENTS: [
    {
      eventId: "demo-hub-01",
      timestamp: "2026-11-21T15:00:00.000Z",
      subtipo: "aporte",
      valor: 10000,
      modalidade: "Mútuo Conversível (LC 182/2021)",
      perfil: "Investidor-Anjo (Simulação DEMO)",
      detalhe: "Projeto Finanças Conscientes — Rede Anjos Demo",
      origem: "DEMO"
    },
    {
      eventId: "demo-hub-02",
      timestamp: "2026-11-22T11:20:00.000Z",
      subtipo: "aporte",
      valor: 5000,
      modalidade: "Revenue Share (3,5%)",
      perfil: "Family Office Impacto (Simulação DEMO)",
      detalhe: "Projeto Finanças Conscientes — Fundo ASG Demo",
      origem: "DEMO"
    },
    {
      eventId: "demo-hub-03",
      timestamp: "2026-11-22T16:10:00.000Z",
      subtipo: "curadoria",
      valor: 0,
      modalidade: "ODS 4 — Protótipo/MVP",
      perfil: "Estúdio Horizonte Indie (DEMO)",
      detalhe: "Gargalo: Comprovar impacto educacional | Jogo: Ciclo Verde",
      origem: "DEMO"
    },
    {
      eventId: "demo-hub-04",
      timestamp: "2026-11-23T09:45:00.000Z",
      subtipo: "curadoria",
      valor: 0,
      modalidade: "ODS 3 — Beta Funcional",
      perfil: "Coletivo Brisa Games (DEMO)",
      detalhe: "Gargalo: Burocracia em editais culturais | Jogo: Respira",
      origem: "DEMO"
    },
    {
      eventId: "demo-hub-05",
      timestamp: "2026-11-24T10:30:00.000Z",
      subtipo: "talento",
      valor: 6500,
      modalidade: "Contratação B2B (1 salário nominal)",
      perfil: "Empresa Parceira Tech (DEMO)",
      detalhe: "Perfil DEV-GD-01 — Game Designer Sistêmico",
      origem: "DEMO"
    }
  ]
};
