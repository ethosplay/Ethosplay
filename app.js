// ============================================================================
// EthosPlay MVP v2.2 — Engine SPA, Stealth Assessment, Hub & Painel IRIS+
// ============================================================================
// CHECKLIST OBRIGATÓRIO ANTES DE DIVULGAR (PRÉ-CAMPO):
// 1. Implantar Code.gs em uma conta @gmail.com PESSOAL (acesso "Qualquer
//    pessoa") e colar a URL /exec na constante WEBHOOK_URL abaixo.
// 2. Trocar "SEU-USUARIO" em og:url/og:image no index.html e subir o arquivo
//    og-ethosplay.png (1200x630) ANTES de colar o link no WhatsApp.
// 3. Testar 1 partida completa em aba anônima no celular (incluindo recarregar
//    a página na Rodada 3 para validar retomada automática via sessionStorage).
// 4. Conferir recebimento no Sheets (Sessoes_Iniciadas, Campo_Empirico,
//    GET ?action=summary) e testar "Copiar Recibo" + "Importar Recibo" com acentos.
// 5. Limpar a linha de teste da planilha antes de enviar ?perfil=jogador&ref=turma.
// ============================================================================

(function () {
  "use strict";

  // --------------------------------------------------------------------------
  // 1. CONSTANTES CONFIGURÁVEIS (Edite manualmente aqui antes de publicar)
  // --------------------------------------------------------------------------
  const WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbxdiu6YFXkxwARAV6n9iBGe-X3KzsK5Ps-w1P004ZHEl7Xl58rl8fNmG8iGqMKnJ29Xzg/exec"; // URL /exec do Google Apps Script (vazio = modo local + recibo)
  const APP_TOKEN = "ethosplay-v21"; // Deve bater exatamente com APP_TOKEN em Code.gs
  const SHEETS_VIEW_URL = ""; // Link opcional da planilha Google Sheets exibido no #admin
  const ADMIN_PIN = "2026"; // Trava local anti-clique acidental (não é autenticação backend)
  const MAX_HESITATION_SECONDS = 120; // Teto de winsorização por rodada (segundos)
  const MIN_VALID_GAME_SECONDS = 10; // Abaixo disso marca amostraValida: false (speedrunners)
  const SCHEMA_VERSION = "2.2";

  const STORAGE_KEYS = {
    field: "ethosplay_field_records_v22",
    hub: "ethosplay_hub_events_v22",
    starts: "ethosplay_session_starts_v22",
    draft: "ethosplay_draft",
    summaryCache: "ethosplay_summary_cache_v22",
    adminUnlocked: "ethosplay_admin_unlocked_v22",
    guideSeen: "ethosplay_guide_seen_v22"
  };

  const DATA = window.ETHOS_DATA;
  const CFG = DATA.GAME_CONFIG;

  // --------------------------------------------------------------------------
  // 2. HELPERS DE SEGURANÇA, MOEDA, UTF-8 BASE64 E CÁLCULOS IRIS+
  // --------------------------------------------------------------------------
  const roundBRL = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

  function formatBRL(n) {
    return roundBRL(n).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function csvSafe(val) {
    if (val === null || val === undefined) return '""';
    let s = String(val).replace(/\r?\n/g, " ");
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }

  function generateId(prefix) {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return prefix + "-" + window.crypto.randomUUID();
    }
    return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  }

  function generateAnonCode() {
    const num = Math.floor(1000 + Math.random() * 9000);
    return "EP-" + num;
  }

  // Base64 seguro para acentos PT-BR (evita InvalidCharacterError do btoa)
  function encodeBase64Utf8(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) {
      bin += String.fromCharCode(bytes[i]);
    }
    return btoa(bin);
  }

  function decodeBase64Utf8(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  // Fórmula simétrica de Marx & Cummings (idêntica ao Code.gs)
  function calcNormalizedChange(prePct, posPct) {
    if (posPct >= prePct) {
      return prePct < 100 ? +(((posPct - prePct) / (100 - prePct)) * 100).toFixed(1) : null;
    }
    return prePct > 0 ? +(((posPct - prePct) / prePct) * 100).toFixed(1) : 0;
  }

  function classifyEconomicProfile(divida, reserva, maturidade) {
    if (divida === 0 && reserva >= 350 && maturidade >= 70) return "Estrategista Sustentável";
    if (divida === 0 && maturidade >= 45) return "Equilibrado Consciente";
    if ((divida > 0 && divida <= 500) || (divida === 0 && maturidade < 45)) return "Reativo ao Curto Prazo";
    return "Vulnerável ao Crédito";
  }

  function showToast(msg, tone) {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const colors = {
      success: "bg-emerald-700 text-white border-emerald-500",
      warning: "bg-amber-600 text-white border-amber-400",
      error: "bg-rose-700 text-white border-rose-500",
      info: "bg-slate-900 text-white border-slate-700"
    };
    const cls = colors[tone || "info"] || colors.info;
    const el = document.createElement("div");
    el.className = "pointer-events-auto px-3.5 py-2.5 rounded-xl shadow-lg border text-xs font-medium fade-in " + cls;
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3600);
  }

  // --------------------------------------------------------------------------
  // 3. ESTADO GLOBAL DA APLICAÇÃO & PERSISTÊNCIA LOCAL
  // --------------------------------------------------------------------------
  const urlParams = new URLSearchParams(window.location.search);
  const deepPerfil = (urlParams.get("perfil") || "").toLowerCase();
  const deepRef = (urlParams.get("ref") || "direto").slice(0, 40);

  const state = {
    activeTab: "jogo",
    pendingTab: null,
    adminUnlocked: sessionStorage.getItem(STORAGE_KEYS.adminUnlocked) === "1",
    adminIncludeDemo: false,
    adminOnlyValid: true,
    hubFilterOds: "Todos",
    hubFilterEstagio: "Todos",
    hubFocusSection: null,
    remoteSummary: null,
    remoteSourceStatus: "idle", // idle | loading | ok | error
    fieldRecords: loadJsonArray(STORAGE_KEYS.field),
    hubEvents: loadJsonArray(STORAGE_KEYS.hub),
    sessionStarts: loadJsonArray(STORAGE_KEYS.starts),
    activeSession: null,
    // Controle do cronômetro invisível da rodada atual
    timer: {
      roundNum: null,
      accumulatedMs: 0,
      startedAtMs: null,
      paused: false
    }
  };

  function loadJsonArray(key) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_e) {
      return [];
    }
  }

  function saveLocalData() {
    try {
      localStorage.setItem(STORAGE_KEYS.field, JSON.stringify(state.fieldRecords));
      localStorage.setItem(STORAGE_KEYS.hub, JSON.stringify(state.hubEvents));
      localStorage.setItem(STORAGE_KEYS.starts, JSON.stringify(state.sessionStarts));
    } catch (_e) {
      showToast("Aviso: espaço de armazenamento local cheio.", "warning");
    }
  }

  function createEmptySession(prefillProfile) {
    const profileMap = {
      jogador: "Estudante/Jogador",
      dev: "Desenvolvedor/Estúdio",
      investidor: "Investidor/Mentor"
    };
    return {
      sessionId: generateId("sess"),
      codigo: generateAnonCode(),
      apelido: "",
      perfil: profileMap[prefillProfile] || "Estudante/Jogador",
      faixaEtaria: "18+",
      lgpdConsent: false,
      ref: deepRef,
      screen: 1, // 1=ID, 2=Pré, 3=Rodadas, 4=Pós, 5=NPS, 6=Final
      startSent: false,
      enviado: false,
      syncStatus: "pending", // pending | synced | local
      // Diagnóstico Pré (Tela 2)
      preStep: 0, // 0..4 questões, 5..6 autoeficácia
      preOrder: DATA.PRE_TEST_QUESTIONS.map((q) => shuffleArray(q.opcoes).map((o) => o.id)),
      preAnswers: {},
      aePre: { ae1: 3, ae2: 3 },
      // Simulação 5 Rodadas (Tela 3)
      round: 1,
      awaitingNextRound: false,
      lastRoundFeedback: null,
      saldo: CFG.saldoInicial,
      reserva: 0,
      divida: 0,
      bemEstar: CFG.bemEstarInicial,
      maturidade: 0,
      parcelaRestanteRodadas: 0,
      temTituloODS: false,
      roundLogs: [],
      houvePausa: false,
      betOutcome: "",
      // Pós-Teste (Tela 4)
      postStep: 0,
      postOrder: DATA.POST_TEST_QUESTIONS.map((q) => shuffleArray(q.opcoes).map((o) => o.id)),
      postAnswers: {},
      aePos: { ae1: 3, ae2: 3 },
      // NPS (Tela 5)
      nps: null,
      feedback: "",
      // Resultado Final (Tela 6)
      finalRecord: null
    };
  }

  function saveDraft() {
    if (!state.activeSession || state.activeSession.screen >= 6) return;
    try {
      sessionStorage.setItem(STORAGE_KEYS.draft, JSON.stringify(state.activeSession));
    } catch (_e) {
      // Ignora indisponibilidade de sessionStorage
    }
  }

  function clearDraft() {
    try {
      sessionStorage.removeItem(STORAGE_KEYS.draft);
    } catch (_e) {
      // Ignora
    }
    const banner = document.getElementById("draft-banner");
    if (banner) banner.classList.add("hidden");
  }

  function restoreDraftIfAny() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEYS.draft);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.sessionId && parsed.screen >= 1 && parsed.screen < 6) {
        state.activeSession = parsed;
        const banner = document.getElementById("draft-banner");
        if (banner) banner.classList.remove("hidden");
        return true;
      }
    } catch (_e) {
      clearDraft();
    }
    return false;
  }

  // --------------------------------------------------------------------------
  // 4. CRONÔMETRO FURTIVO (STEALTH ASSESSMENT) COM PAUSA EM VISIBILITYCHANGE
  // --------------------------------------------------------------------------
  function startRoundTimer(roundNum) {
    state.timer.roundNum = roundNum;
    state.timer.accumulatedMs = 0;
    state.timer.startedAtMs = document.hidden ? null : performance.now();
    state.timer.paused = Boolean(document.hidden);
  }

  function pauseRoundTimer() {
    if (state.timer.roundNum === null || state.timer.paused) return;
    if (state.timer.startedAtMs !== null) {
      state.timer.accumulatedMs += performance.now() - state.timer.startedAtMs;
      state.timer.startedAtMs = null;
    }
    state.timer.paused = true;
    if (state.activeSession && state.activeSession.screen === 3 && !state.activeSession.awaitingNextRound) {
      state.activeSession.houvePausa = true;
      saveDraft();
    }
  }

  function resumeRoundTimer() {
    if (state.timer.roundNum === null || !state.timer.paused) return;
    state.timer.startedAtMs = performance.now();
    state.timer.paused = false;
  }

  function stopRoundTimerSeconds() {
    if (state.timer.roundNum === null) return 0;
    if (!state.timer.paused && state.timer.startedAtMs !== null) {
      state.timer.accumulatedMs += performance.now() - state.timer.startedAtMs;
    }
    const rawSec = state.timer.accumulatedMs / 1000;
    const capped = Math.min(MAX_HESITATION_SECONDS, Math.max(0.1, rawSec));
    state.timer.roundNum = null;
    state.timer.startedAtMs = null;
    state.timer.accumulatedMs = 0;
    state.timer.paused = false;
    return Number(capped.toFixed(1));
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      pauseRoundTimer();
    } else if (state.activeTab === "jogo" && state.activeSession && state.activeSession.screen === 3 && !state.activeSession.awaitingNextRound) {
      resumeRoundTimer();
    }
  });

  // --------------------------------------------------------------------------
  // 5. COMUNICAÇÃO COM WEBHOOK (POST COM RETRY + GET COM CACHE 60s)
  // --------------------------------------------------------------------------
  function invalidateSummaryCache() {
    try {
      sessionStorage.removeItem(STORAGE_KEYS.summaryCache);
    } catch (_e) {
      // Ignora
    }
  }

  async function postOnceWithTimeout(payload, timeoutMs) {
    const controller = new AbortController();
    const timerId = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(WEBHOOK_URL, {
        method: "POST",
        redirect: "follow",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      if (!res.ok) return { ok: false, error: "http_" + res.status };
      const json = await res.json();
      return (json && json.ok === true) ? { ok: true, data: json } : { ok: false, error: (json && json.error) || "invalid_response" };
    } finally {
      clearTimeout(timerId);
    }
  }

  async function postToWebhook(payload) {
    if (!WEBHOOK_URL || !WEBHOOK_URL.trim()) {
      return { ok: false, reason: "no_webhook" };
    }
    const enriched = Object.assign({}, payload, {
      appToken: APP_TOKEN,
      schemaVersion: SCHEMA_VERSION
    });

    try {
      const first = await postOnceWithTimeout(enriched, 12000);
      if (first.ok) return first;
    } catch (_err) {
      // Tenta 1 retry idempotente após 2s
    }

    await new Promise((resolve) => setTimeout(resolve, 2000));
    try {
      return await postOnceWithTimeout(enriched, 12000);
    } catch (err2) {
      return { ok: false, reason: String(err2) };
    }
  }

  async function fetchRemoteSummary(forceRefresh) {
    if (!WEBHOOK_URL || !WEBHOOK_URL.trim()) {
      state.remoteSourceStatus = "idle";
      return null;
    }

    if (!forceRefresh) {
      try {
        const cachedRaw = sessionStorage.getItem(STORAGE_KEYS.summaryCache);
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw);
          if (cached && (Date.now() - cached.savedAt) < 60000 && cached.data && cached.data.ok) {
            state.remoteSummary = cached.data;
            state.remoteSourceStatus = "ok";
            return cached.data;
          }
        }
      } catch (_e) {
        // Ignora cache corrompido
      }
    }

    state.remoteSourceStatus = "loading";
    const sep = WEBHOOK_URL.includes("?") ? "&" : "?";
    const url = WEBHOOK_URL + sep + "action=summary";
    const controller = new AbortController();
    const timerId = setTimeout(() => controller.abort(), 10000);

    try {
      const res = await fetch(url, { method: "GET", redirect: "follow", signal: controller.signal });
      if (!res.ok) throw new Error("http_" + res.status);
      const json = await res.json();
      if (!json || json.ok !== true) throw new Error("json_invalid");
      state.remoteSummary = json;
      state.remoteSourceStatus = "ok";
      try {
        sessionStorage.setItem(STORAGE_KEYS.summaryCache, JSON.stringify({ savedAt: Date.now(), data: json }));
      } catch (_e) {
        // Ignora
      }
      return json;
    } catch (_err) {
      state.remoteSourceStatus = "error";
      return null;
    } finally {
      clearTimeout(timerId);
    }
  }

  // --------------------------------------------------------------------------
  // 6. CÁLCULOS IRIS+ LOCAIS (MESMAS FÓRMULAS DO Code.gs)
  // --------------------------------------------------------------------------
  function computeLocalIrisMetrics(includeDemo, onlyValid) {
    const originsAllowed = includeDemo ? ["REAL", "DEMO"] : ["REAL"];
    const allCampo = state.fieldRecords.filter((r) => originsAllowed.includes(r.origem));
    const campo = onlyValid ? allCampo.filter((r) => r.amostraValida !== false) : allCampo;
    const startsRealCount = state.sessionStarts.filter((s) => originsAllowed.includes(s.origem)).length;
    const hub = state.hubEvents.filter((h) => originsAllowed.includes(h.origem));

    const nTotal = allCampo.length;
    const nValidos = campo.length;
    let sumPre = 0, sumPos = 0, sumAeDelta = 0, sumTempo = 0;
    let prom = 0, neut = 0, detr = 0, nNps = 0, pauseCount = 0;

    campo.forEach((r) => {
      sumPre += Number(r.prePct || 0);
      sumPos += Number(r.posPct || 0);
      sumAeDelta += Number(r.aeDelta || 0);
      sumTempo += Number(r.tempoMedioS || 0);
      if (r.houvePausa) pauseCount++;
      const nps = Number(r.nps);
      if (Number.isFinite(nps) && nps >= 0 && nps <= 10) {
        nNps++;
        if (nps >= 9) prom++;
        else if (nps >= 7) neut++;
        else detr++;
      }
    });

    const meanPre = nValidos ? +(sumPre / nValidos).toFixed(1) : 0;
    const meanPos = nValidos ? +(sumPos / nValidos).toFixed(1) : 0;
    const normChangePct = nValidos ? calcNormalizedChange(meanPre, meanPos) : null;
    const denom = Math.max(startsRealCount, nTotal);
    const oi6213 = denom > 0 ? +Math.min(100, (nTotal / denom) * 100).toFixed(1) : 0;
    const npsScore = nNps ? Math.round(((prom - detr) / nNps) * 100) : null;

    let capitalMobilizado = 0, talentosCount = 0, receitaB2B = 0, curadoriaCount = 0;
    const gargalosMap = {};
    hub.forEach((ev) => {
      if (ev.subtipo === "aporte") capitalMobilizado = roundBRL(capitalMobilizado + Number(ev.valor || 0));
      if (ev.subtipo === "talento") {
        talentosCount++;
        receitaB2B = roundBRL(receitaB2B + Number(ev.valor || 0));
      }
      if (ev.subtipo === "curadoria") {
        curadoriaCount++;
        if (ev.gargalo) {
          gargalosMap[ev.gargalo] = (gargalosMap[ev.gargalo] || 0) + 1;
        }
      }
    });

    return {
      nTotal,
      nValidos,
      sessoesIniciadas: denom,
      pauseCount,
      pi4060: {
        meanPre,
        meanPos,
        deltaPP: +(meanPos - meanPre).toFixed(1),
        normChangePct,
        aeDeltaMedio: nValidos ? +(sumAeDelta / nValidos).toFixed(2) : 0
      },
      oi6213: {
        taxaConclusaoPct: oi6213,
        tempoMedioHesitacaoS: nValidos ? +(sumTempo / nValidos).toFixed(1) : 0
      },
      nps: { score: npsScore, validResponses: nNps, promotores: prom, neutros: neut, detratores: detr },
      hub: {
        fp1648Capital: capitalMobilizado,
        originationFee5Pct: roundBRL(capitalMobilizado * 0.05),
        pi1985Talentos: talentosCount,
        receitaB2B,
        curadoriaCount,
        gargalosMap
      },
      rows: allCampo,
      hubRows: hub
    };
  }

  // Cadeia de prioridade do Dossiê IRIS+ Ao Vivo (Aba 2)
  function resolveLiveDossierData() {
    const localReal = computeLocalIrisMetrics(false, true);
    if (state.remoteSummary && state.remoteSummary.ok) {
      // Soma otimista de aportes locais recém-feitos ainda não refletidos ou já refletidos
      const cap = Math.max(state.remoteSummary.hub.fp1648Capital || 0, localReal.hub.fp1648Capital);
      return {
        fonte: "Ao Vivo Remoto (Google Sheets)",
        fonteTone: "bg-emerald-100 text-emerald-800 border-emerald-200",
        nValidosReal: state.remoteSummary.nValidosReal || 0,
        nTotalReal: state.remoteSummary.nTotalReal || 0,
        pi4060: state.remoteSummary.pi4060,
        oi6213: state.remoteSummary.oi6213,
        nps: state.remoteSummary.nps,
        fp1648Capital: cap
      };
    }
    if (DATA.SNAPSHOT_CAMPO_VERIFICADO) {
      const snap = DATA.SNAPSHOT_CAMPO_VERIFICADO;
      return {
        fonte: "Consolidado de Campo (Verificado)",
        fonteTone: "bg-indigo-100 text-indigo-800 border-indigo-200",
        nValidosReal: snap.nValidosReal || 0,
        nTotalReal: snap.nTotalReal || 0,
        pi4060: snap.pi4060,
        oi6213: snap.oi6213,
        nps: snap.nps,
        fp1648Capital: Math.max((snap.hub && snap.hub.fp1648Capital) || 0, localReal.hub.fp1648Capital)
      };
    }
    if (localReal.nValidos > 0 || localReal.hub.fp1648Capital > 0) {
      return {
        fonte: "Dados Reais Locais (Este Navegador)",
        fonteTone: "bg-sky-100 text-sky-800 border-sky-200",
        nValidosReal: localReal.nValidos,
        nTotalReal: localReal.nTotal,
        pi4060: localReal.pi4060,
        oi6213: localReal.oi6213,
        nps: localReal.nps,
        fp1648Capital: localReal.hub.fp1648Capital
      };
    }
    return {
      fonte: "Aguardando primeiros testes reais — jogue o piloto ou ative o modo DEMO no painel",
      fonteTone: "bg-slate-100 text-slate-700 border-slate-200",
      nValidosReal: 0,
      nTotalReal: 0,
      pi4060: { meanPre: 0, meanPos: 0, deltaPP: 0, normChangePct: null, aeDeltaMedio: 0 },
      oi6213: { taxaConclusaoPct: 0, tempoMedioHesitacaoS: 0 },
      nps: { score: null, validResponses: 0, promotores: 0, neutros: 0, detratores: 0 },
      fp1648Capital: 0
    };
  }

  // --------------------------------------------------------------------------
  // 7. ROTEAMENTO BILATERAL & MODAIS
  // --------------------------------------------------------------------------
  function updateNavHighlight() {
    const btnJogo = document.getElementById("nav-tab-jogo");
    const btnHub = document.getElementById("nav-tab-hub");
    const activeCls = "px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer bg-emerald-500 text-slate-950";
    const idleCls = "px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer text-slate-300 hover:bg-slate-800 hover:text-white";
    btnJogo.className = state.activeTab === "jogo" ? activeCls : idleCls;
    btnHub.className = state.activeTab === "hub" ? activeCls : idleCls;
  }

  function isMidGameActive() {
    return state.activeTab === "jogo" && state.activeSession && state.activeSession.screen === 3;
  }

  function switchTab(targetTab, bypassGuard) {
    if (!bypassGuard && targetTab !== state.activeTab && isMidGameActive()) {
      state.pendingTab = targetTab;
      document.getElementById("modal-confirm-leave").classList.remove("hidden");
      return;
    }

    if (state.activeTab === "jogo" && targetTab !== "jogo") {
      pauseRoundTimer();
    }

    if (targetTab === "admin" && !state.adminUnlocked) {
      openPinModal();
      return;
    }

    state.activeTab = targetTab;
    if (targetTab !== "admin" && window.location.hash === "#admin") {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }

    document.getElementById("view-jogo").classList.toggle("hidden", targetTab !== "jogo");
    document.getElementById("view-hub").classList.toggle("hidden", targetTab !== "hub");
    document.getElementById("view-admin").classList.toggle("hidden", targetTab !== "admin");

    updateNavHighlight();
    renderCurrentView();

    if (targetTab === "hub" || targetTab === "admin") {
      fetchRemoteSummary(false).then((res) => {
        if (res && (state.activeTab === "hub" || state.activeTab === "admin")) {
          renderCurrentView();
        }
      });
    }
  }

  function renderCurrentView() {
    if (state.activeTab === "jogo") renderJogo();
    else if (state.activeTab === "hub") renderHub();
    else if (state.activeTab === "admin") renderAdmin();
  }

  function openPinModal() {
    document.getElementById("pin-error").classList.add("hidden");
    document.getElementById("input-admin-pin").value = "";
    document.getElementById("modal-pin").classList.remove("hidden");
    setTimeout(() => document.getElementById("input-admin-pin").focus(), 50);
  }

  function closeBilateralModal() {
    document.getElementById("modal-bilateral").classList.add("hidden");
    try {
      sessionStorage.setItem(STORAGE_KEYS.guideSeen, "1");
    } catch (_e) {
      // Ignora
    }
  }

  function applyBilateralChoice(perfilKey) {
    closeBilateralModal();
    if (perfilKey === "jogador") {
      if (!state.activeSession) state.activeSession = createEmptySession("jogador");
      else state.activeSession.perfil = "Estudante/Jogador";
      state.hubFocusSection = null;
      switchTab("jogo", true);
    } else if (perfilKey === "dev") {
      state.hubFocusSection = "curadoria";
      switchTab("hub", true);
      setTimeout(() => {
        const el = document.getElementById("hub-curadoria-section");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
    } else if (perfilKey === "investidor") {
      state.hubFocusSection = "vitrine";
      switchTab("hub", true);
    }
  }

  // --------------------------------------------------------------------------
  // 8. CAMADA 1: ENGINE DO JOGO PILOTO (6 TELAS + STEALTH ASSESSMENT)
  // --------------------------------------------------------------------------
  function deductSaldo(sess, amount) {
    const novoSaldo = roundBRL(sess.saldo - amount);
    if (novoSaldo < 0) {
      const deficit = roundBRL(Math.abs(novoSaldo));
      sess.saldo = 0;
      sess.divida = roundBRL(sess.divida + deficit);
      return { overflowToDebt: deficit };
    }
    sess.saldo = novoSaldo;
    return { overflowToDebt: 0 };
  }

  // Transição de fim de mês antes de exibir as opções das Rodadas 2, 3, 4 e 5
  function applyStartOfRoundCycle(sess, roundNum) {
    const events = [];
    // Sobra mensal pós-contas fixas (+R$ 250) nos meses 2, 3, 4 e 5
    sess.saldo = roundBRL(sess.saldo + CFG.sobraMensal);
    events.push("+" + formatBRL(CFG.sobraMensal) + " sobra mensal pós-custos fixos");

    // Rendimento de 1% a.m. na Reserva antes de novos eventos
    if (sess.reserva > 0) {
      const rend = roundBRL(sess.reserva * CFG.rendimentoReservaMensal);
      sess.reserva = roundBRL(sess.reserva + rend);
      const odsLabel = sess.temTituloODS ? " (Título ODS)" : "";
      events.push("+" + formatBRL(rend) + " rendimento da Reserva" + odsLabel + " (1% a.m.)");
    }

    // Juros compostos de 15% a.m. sobre Dívida Ativa existente
    if (sess.divida > 0) {
      const juros = roundBRL(sess.divida * CFG.jurosRotativoMensal);
      sess.divida = roundBRL(sess.divida + juros);
      events.push("+" + formatBRL(juros) + " juros compostos do rotativo (15% a.m.)");
    }

    // Parcela fixa de R$ 250 ativa nas rodadas 2, 3 e 4
    let overflowAlert = 0;
    if (roundNum >= 2 && roundNum <= 4 && sess.parcelaRestanteRodadas > 0) {
      sess.parcelaRestanteRodadas -= 1;
      const res = deductSaldo(sess, CFG.parcelaValor);
      overflowAlert = res.overflowToDebt;
      events.push("-" + formatBRL(CFG.parcelaValor) + " parcela fixa 'sem juros' da R1");
      if (overflowAlert > 0) {
        events.push("ALERTA: Saldo zerou! Déficit de " + formatBRL(overflowAlert) + " virou Dívida Ativa.");
      }
    }

    sess.cycleEventsBanner = { items: events, overflowAlert };
  }

  function handleRoundChoice(letter) {
    const sess = state.activeSession;
    if (!sess || sess.awaitingNextRound) return;

    const r = sess.round;
    const elapsedSec = stopRoundTimerSeconds();
    const prev = {
      saldo: sess.saldo,
      reserva: sess.reserva,
      divida: sess.divida,
      bemEstar: sess.bemEstar,
      maturidade: sess.maturidade
    };

    let resumo = "";
    let notaEducativa = "";
    let alertaVermelho = "";

    if (r === 1) {
      if (letter === "A") {
        deductSaldo(sess, 450);
        sess.reserva = roundBRL(sess.reserva + 450);
        sess.bemEstar = clamp(sess.bemEstar - 5, 0, 100);
        sess.maturidade += 20;
        resumo = "Você priorizou liquidez e segurança logo no 1º salário.";
        notaEducativa = "Abrir mão de um desejo imediato reduziu o conforto no curto prazo (-5% bem-estar), mas criou colchão contra imprevistos.";
      } else if (letter === "B") {
        deductSaldo(sess, 250);
        sess.parcelaRestanteRodadas = 3; // R2, R3 e R4
        sess.bemEstar = clamp(sess.bemEstar + 15, 0, 100);
        resumo = "Compra parcelada realizada! Sua margem nos meses 2, 3 e 4 caiu em R$ 250/mês.";
        notaEducativa = "Mesmo 'sem juros', a parcela fixa trava seu orçamento futuro e reduz sua flexibilidade se surgir uma emergência.";
      } else {
        deductSaldo(sess, 350);
        sess.reserva = roundBRL(sess.reserva + 200);
        sess.bemEstar = clamp(sess.bemEstar + 8, 0, 100);
        sess.maturidade += 10;
        resumo = "Você guardou R$ 200 e curtiu com moderação (R$ 150).";
        notaEducativa = "Equilíbrio saudável no dia a dia, embora R$ 200 ainda não cubra choques maiores acima de R$ 400.";
      }
    } else if (r === 2) {
      if (letter === "A") {
        if (sess.reserva < 450) return;
        sess.reserva = roundBRL(sess.reserva - 450);
        sess.bemEstar = clamp(sess.bemEstar + 5, 0, 100);
        sess.maturidade += 20;
        resumo = "Notebook consertado à vista usando sua Reserva de Emergência!";
        notaEducativa = "É exatamente para isso que existe reserva líquida: absorver um choque de R$ 450 sem cair nos juros de 15% a.m.";
      } else if (letter === "B") {
        sess.divida = roundBRL(sess.divida + 450);
        sess.bemEstar = clamp(sess.bemEstar - 15, 0, 100);
        resumo = "Conserto pago no rotativo (+R$ 450 em Dívida Ativa a 15% a.m.).";
        notaEducativa = "Sem reserva suficiente, o imprevisto vira dívida composta. A cada rodada sem quitar, essa dívida cresce 15%.";
        alertaVermelho = "Dívida Ativa iniciou efeito bola de neve (15% a.m.).";
      } else {
        const res = deductSaldo(sess, 250);
        sess.bemEstar = clamp(sess.bemEstar - 15, 0, 100);
        sess.maturidade += 15;
        resumo = "Você evitou juros com R$ 250 do caixa + bico exaustivo de fim de semana.";
        notaEducativa = "Você protegeu o financeiro pagando com tempo e energia física (-15% bem-estar).";
        if (res.overflowToDebt > 0) {
          alertaVermelho = "Caixa insuficiente: déficit de " + formatBRL(res.overflowToDebt) + " entrou na Dívida Ativa!";
        }
      }
    } else if (r === 3) {
      if (letter === "A") {
        sess.divida = roundBRL(sess.divida + 600);
        sess.bemEstar = clamp(sess.bemEstar + 10, 0, 100);
        resumo = "Você foi à viagem no crédito (+R$ 600 na Dívida Ativa).";
        notaEducativa = "O alívio social imediato (+10% bem-estar) cobra caro: juros compostos de 15% a.m. já incidem no próximo mês.";
        alertaVermelho = "Alerta de estresse futuro: passivo total agora é " + formatBRL(sess.divida) + ".";
      } else if (letter === "B") {
        const custo = sess.saldo >= 80 ? 80 : 0;
        if (custo > 0) deductSaldo(sess, custo);
        sess.bemEstar = clamp(sess.bemEstar + 5, 0, 100);
        sess.maturidade += 25;
        resumo = custo > 0
          ? "Comunicação transparente! Encontro acessível de R$ 80 manteve a amizade e o caixa."
          : "Comunicação transparente! Como o saldo estava abaixo de R$ 80, o grupo topou um encontro caseiro (R$ 0).";
        notaEducativa = "Maturidade socioemocional é dizer não ao FOMO sem romper vínculos e sem comprometer o orçamento.";
      } else {
        sess.bemEstar = clamp(sess.bemEstar - 15, 0, 100);
        sess.maturidade += 10;
        resumo = "Você protegeu o caixa (R$ 0), mas se isolou sem explicar o motivo.";
        notaEducativa = "Economizou dinheiro, mas o isolamento sem diálogo pesou no seu bem-estar (-15%).";
      }
    } else if (r === 4) {
      if (letter === "A") {
        const ganhou = Math.random() < CFG.betWinProb;
        sess.betOutcome = ganhou ? "ganhou" : "perdeu";
        sess.bemEstar = clamp(sess.bemEstar - 5, 0, 100);
        sess.maturidade += 5;
        if (ganhou) {
          const premio = roundBRL(CFG.betApostaValor * CFG.betOddMultipla); // R$ 1.120
          sess.saldo = roundBRL(sess.saldo + premio);
          resumo = "Aposta múltipla (4 jogos) bateu por sorte! Você recebeu " + formatBRL(premio) + " no Saldo.";
        } else {
          resumo = "Aposta múltipla (4 jogos) perdeu: os R$ 350 do bônus evaporaram.";
        }
        notaEducativa = "Atenção ao Valor Esperado (EV): com 25% de chance na odd 3.2x, o retorno médio é 0,25 × R$ 1.120 = R$ 280 para cada R$ 350 apostados (EV = -R$ 70 / margem da casa -20%). Ganhar uma vez é variância; no longo prazo a matemática sempre favorece a banca.";
      } else if (letter === "B") {
        if (sess.divida <= 0) return;
        const abatido = roundBRL(Math.min(sess.divida, 350));
        sess.divida = roundBRL(sess.divida - abatido);
        const excedente = roundBRL(350 - abatido);
        if (excedente > 0) sess.reserva = roundBRL(sess.reserva + excedente);
        sess.bemEstar = clamp(sess.bemEstar + 12, 0, 100);
        sess.maturidade += 25;
        resumo = excedente > 0
          ? "Dívida zerada (" + formatBRL(abatido) + ") e sobra de " + formatBRL(excedente) + " aplicada na Reserva!"
          : "Abatidos " + formatBRL(abatido) + " da Dívida Ativa, cortando juros futuros de 15% a.m.";
        notaEducativa = "Quitar dívida de 15% a.m. equivale a um rendimento garantido de 15% ao mês livre de imposto.";
      } else {
        sess.reserva = roundBRL(sess.reserva + 350);
        sess.temTituloODS = true;
        sess.bemEstar = clamp(sess.bemEstar + 10, 0, 100);
        sess.maturidade += 25;
        resumo = "R$ 350 aplicados em Título Sustentável ODS (1% a.m. + liquidez diária).";
        notaEducativa = "Diferente das apostas (EV negativo), ativos produtivos geram juros reais e financiam projetos de impacto positivo.";
      }
    } else if (r === 5) {
      if (letter === "A") {
        sess.maturidade += 20;
        sess.bemEstar = clamp(sess.bemEstar + 10, 0, 100);
        resumo = "Regra automática de reserva mensal e teto de parcelas ativada!";
        notaEducativa = "Automação elimina a dependência de força de vontade todo mês.";
      } else if (letter === "B") {
        const res = deductSaldo(sess, 200);
        if (res.overflowToDebt > 0) {
          sess.bemEstar = clamp(sess.bemEstar - 5, 0, 100);
          alertaVermelho = "Compra por impulso estourou seu saldo! +" + formatBRL(res.overflowToDebt) + " em Dívida Ativa.";
          resumo = "O gasto por impulso de R$ 200 não coube no caixa e gerou nova dívida.";
        } else {
          sess.bemEstar = clamp(sess.bemEstar + 5, 0, 100);
          resumo = "Você comemorou gastando R$ 200 do seu saldo livre.";
        }
        notaEducativa = "Gastar sobra por impulso reduz a velocidade de construção de patrimônio.";
      } else {
        if (sess.divida > 0) {
          const desconto = roundBRL(sess.divida * 0.15);
          sess.divida = roundBRL(sess.divida * 0.85);
          sess.maturidade += 20;
          sess.bemEstar = clamp(sess.bemEstar + 10, 0, 100);
          resumo = "Acordo de renegociação reduziu sua dívida em " + formatBRL(desconto) + " (-15%)!";
          notaEducativa = "Enfrentar o passivo com planejamento reduz custos e devolve tranquilidade.";
        } else {
          if (sess.saldo < 150) return;
          deductSaldo(sess, 150);
          sess.reserva = roundBRL(sess.reserva + 150);
          sess.maturidade += 25;
          sess.bemEstar = clamp(sess.bemEstar + 5, 0, 100);
          resumo = "Reforço extra de R$ 150 enviado do Saldo Livre para sua Reserva!";
          notaEducativa = "Com dívida zero, transformar sobra final em reserva acelera sua autonomia financeira.";
        }
      }
    }

    sess.roundLogs.push({
      round: r,
      choice: "R" + r + "-" + letter,
      seconds: elapsedSec
    });

    sess.lastRoundFeedback = {
      choice: "R" + r + "-" + letter,
      seconds: elapsedSec,
      resumo,
      notaEducativa,
      alertaVermelho,
      deltas: {
        saldo: roundBRL(sess.saldo - prev.saldo),
        reserva: roundBRL(sess.reserva - prev.reserva),
        divida: roundBRL(sess.divida - prev.divida),
        bemEstar: sess.bemEstar - prev.bemEstar,
        maturidade: sess.maturidade - prev.maturidade
      }
    };
    sess.awaitingNextRound = true;
    saveDraft();
    renderJogo();
  }

  function advanceFromRoundFeedback() {
    const sess = state.activeSession;
    if (!sess) return;
    sess.awaitingNextRound = false;
    sess.lastRoundFeedback = null;

    if (sess.round < 5) {
      sess.round += 1;
      applyStartOfRoundCycle(sess, sess.round);
      saveDraft();
      renderJogo();
      startRoundTimer(sess.round);
    } else {
      sess.screen = 4; // Pós-teste
      sess.postStep = 0;
      saveDraft();
      renderJogo();
    }
  }

  function finalizeSessionAndSubmit() {
    const sess = state.activeSession;
    if (!sess || sess.enviado) return;

    // Calcula notas Pré e Pós (%)
    let preHits = 0;
    DATA.PRE_TEST_QUESTIONS.forEach((q) => {
      if (sess.preAnswers[q.id] === q.correta) preHits++;
    });
    let posHits = 0;
    DATA.POST_TEST_QUESTIONS.forEach((q) => {
      if (sess.postAnswers[q.id] === q.correta) posHits++;
    });

    const prePct = Math.round((preHits / DATA.PRE_TEST_QUESTIONS.length) * 100);
    const posPct = Math.round((posHits / DATA.POST_TEST_QUESTIONS.length) * 100);
    const deltaPP = +(posPct - prePct).toFixed(1);
    const normChangePct = calcNormalizedChange(prePct, posPct);

    const aePre = +(((sess.aePre.ae1 + sess.aePre.ae2) / 2)).toFixed(2);
    const aePos = +(((sess.aePos.ae1 + sess.aePos.ae2) / 2)).toFixed(2);
    const aeDelta = +(aePos - aePre).toFixed(2);

    const logs = sess.roundLogs;
    const tempoTotalRodadas = +logs.reduce((acc, item) => acc + Number(item.seconds || 0), 0).toFixed(1);
    const tempoMedioS = logs.length ? +(tempoTotalRodadas / logs.length).toFixed(1) : 0;
    let slowest = logs[0] || { round: 1, seconds: 0 };
    logs.forEach((l) => {
      if (l.seconds > slowest.seconds) slowest = l;
    });

    const perfilEconomico = classifyEconomicProfile(sess.divida, sess.reserva, sess.maturidade);
    const amostraValida = tempoTotalRodadas >= MIN_VALID_GAME_SECONDS;

    const record = {
      sessionId: sess.sessionId,
      timestamp: new Date().toISOString(),
      codigo: sess.codigo,
      apelido: sess.faixaEtaria === "<18" ? "" : (sess.apelido || "").trim().slice(0, 40),
      perfil: sess.perfil,
      faixaEtaria: sess.faixaEtaria,
      ref: sess.ref,
      prePct,
      posPct,
      deltaPP,
      normChangePct,
      aePre,
      aePos,
      aeDelta,
      tempoMedioS,
      tempoTotalRodadas,
      rodadaMaisLenta: "R" + slowest.round + " (" + slowest.seconds + "s)",
      houvePausa: Boolean(sess.houvePausa),
      amostraValida,
      trilha: logs.map((l) => l.choice).join(", "),
      betOutcome: sess.betOutcome || "",
      perfilEconomico,
      nps: Number(sess.nps),
      feedback: (sess.feedback || "").trim().slice(0, 500),
      origem: "REAL",
      enviado: false
    };

    // Deduplicação local por sessionId
    if (!state.fieldRecords.some((r) => r.sessionId === record.sessionId)) {
      state.fieldRecords.push(record);
      saveLocalData();
    }

    sess.finalRecord = record;
    sess.screen = 6;
    sess.enviado = true;
    sess.syncStatus = WEBHOOK_URL ? "sending" : "local";
    clearDraft();
    invalidateSummaryCache();
    renderJogo();

    if (WEBHOOK_URL && WEBHOOK_URL.trim()) {
      postToWebhook(Object.assign({ tipo: "session_complete" }, record)).then((res) => {
        if (res.ok) {
          record.enviado = true;
          sess.syncStatus = "synced";
          saveLocalData();
          showToast("Resultados sincronizados com o Dossiê IRIS+!", "success");
        } else {
          sess.syncStatus = "error";
          showToast("Sem resposta do servidor — use 'Copiar Recibo do Teste' como fallback.", "warning");
        }
        if (state.activeTab === "jogo" && state.activeSession && state.activeSession.screen === 6) {
          renderJogo();
        }
      });
    }
  }

  function buildReceiptText(record) {
    const tokenPayload = encodeBase64Utf8(JSON.stringify(record));
    const lines = [
      "=== RECIBO ETHOSPLAY (PILOTO FINANÇAS CONSCIENTES) ===",
      "Código: " + record.codigo + " | Perfil: " + record.perfil,
      "Pré: " + record.prePct + "% | Pós: " + record.posPct + "% | Delta: " + (record.deltaPP >= 0 ? "+" : "") + record.deltaPP + " p.p.",
      "Mudança Normalizada: " + (record.normChangePct === null ? "Teto mantido" : record.normChangePct + "%"),
      "Autoeficácia Δ: " + (record.aeDelta >= 0 ? "+" : "") + record.aeDelta,
      "Perfil Econômico: " + record.perfilEconomico,
      "Trilha: " + record.trilha + " | Tempo médio: " + record.tempoMedioS + "s",
      "NPS: " + record.nps + "/10",
      "<<<ETHOS-RECIBO:" + tokenPayload + ">>>"
    ];
    return lines.join("\n");
  }

  function renderStatusBarHtml(sess) {
    const stageMap = { 2: 1, 3: 2, 4: 3, 5: 3, 6: 4 };
    const stage = stageMap[sess.screen] || 1;
    const stageLabels = ["1/4 Diagnóstico", "2/4 Simulação", "3/4 Checagem", "4/4 Resultado"];
    const pct = stage * 25;

    return `
      <div class="bg-slate-900 text-white rounded-2xl p-3.5 sm:p-4 mb-5 shadow-md border border-slate-800">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2.5 border-b border-slate-800">
          <div class="text-[11px] sm:text-xs text-slate-300">
            Base mensal: Salário <strong class="text-white">${formatBRL(CFG.salario)}</strong> − Custos Fixos <strong class="text-white">${formatBRL(CFG.custosFixos)}</strong>
            ${sess.parcelaRestanteRodadas > 0 ? `<span class="ml-2 inline-block bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full text-[10px] font-semibold">Parcela ativa: ${formatBRL(CFG.parcelaValor)} (${sess.parcelaRestanteRodadas}x rest.)</span>` : ""}
          </div>
          <div class="text-[11px] font-semibold text-emerald-300">${stageLabels[stage - 1]}</div>
        </div>
        <div class="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mb-3">
          <div class="h-full bg-emerald-400 transition-all duration-300" style="width:${pct}%"></div>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
          <div class="bg-slate-800/80 rounded-xl p-2">
            <div class="text-[10px] text-slate-400 uppercase">Saldo Livre</div>
            <div class="font-bold text-emerald-300 text-sm">${formatBRL(sess.saldo)}</div>
          </div>
          <div class="bg-slate-800/80 rounded-xl p-2">
            <div class="text-[10px] text-slate-400 uppercase">Reserva</div>
            <div class="font-bold text-cyan-300 text-sm">${formatBRL(sess.reserva)}</div>
          </div>
          <div class="bg-slate-800/80 rounded-xl p-2">
            <div class="text-[10px] text-slate-400 uppercase">Dívida Ativa</div>
            <div class="font-bold ${sess.divida > 0 ? "text-rose-400" : "text-slate-300"} text-sm">${formatBRL(sess.divida)}</div>
          </div>
          <div class="bg-slate-800/80 rounded-xl p-2">
            <div class="text-[10px] text-slate-400 uppercase">Bem-Estar</div>
            <div class="font-bold text-amber-300 text-sm">${sess.bemEstar}%</div>
            <div class="w-full h-1 bg-slate-700 rounded-full mt-1 overflow-hidden">
              <div class="h-full ${sess.bemEstar >= 50 ? "bg-amber-400" : "bg-rose-400"}" style="width:${sess.bemEstar}%"></div>
            </div>
          </div>
          <div class="bg-slate-800/80 rounded-xl p-2 col-span-2 sm:col-span-1">
            <div class="text-[10px] text-slate-400 uppercase">Maturidade</div>
            <div class="font-bold text-indigo-300 text-sm">${sess.maturidade} pts</div>
          </div>
        </div>
      </div>
    `;
  }

  function renderQuizCard(sess, isPost) {
    const questions = isPost ? DATA.POST_TEST_QUESTIONS : DATA.PRE_TEST_QUESTIONS;
    const stepKey = isPost ? "postStep" : "preStep";
    const orderKey = isPost ? "postOrder" : "preOrder";
    const answersKey = isPost ? "postAnswers" : "preAnswers";
    const aeKey = isPost ? "aePos" : "aePre";
    const step = sess[stepKey];
    const totalSteps = questions.length + DATA.AUTOEFICACIA_ITEMS.length;
    const pct = Math.round(((step + 1) / totalSteps) * 100);

    let innerHtml = "";
    if (step < questions.length) {
      const q = questions[step];
      const orderIds = sess[orderKey][step];
      const orderedOptions = orderIds.map((id) => q.opcoes.find((o) => o.id === id)).filter(Boolean);
      const selected = sess[answersKey][q.id];

      innerHtml = `
        <div class="mb-2 flex items-center justify-between text-xs text-slate-500">
          <span class="font-semibold text-indigo-600">${escapeHtml(q.tema)}</span>
          <span>Questão ${step + 1} de ${questions.length}</span>
        </div>
        <h3 class="text-base sm:text-lg font-bold text-slate-900 mb-4 leading-snug">${escapeHtml(q.enunciado)}</h3>
        <div class="space-y-2.5">
          ${orderedOptions.map((op) => {
            const isSel = selected === op.id;
            return `
              <button type="button" data-quiz-opt="${op.id}"
                class="w-full text-left p-3.5 rounded-xl border text-sm transition cursor-pointer ${isSel ? "border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold ring-2 ring-emerald-200" : "border-slate-200 hover:border-indigo-400 hover:bg-slate-50 text-slate-700"}">
                ${escapeHtml(op.texto)}
              </button>
            `;
          }).join("")}
        </div>
      `;
    } else {
      const aeIdx = step - questions.length;
      const aeItem = DATA.AUTOEFICACIA_ITEMS[aeIdx];
      const fieldName = aeItem.id;
      const currentVal = sess[aeKey][fieldName];

      innerHtml = `
        <div class="mb-2 flex items-center justify-between text-xs text-slate-500">
          <span class="font-semibold text-emerald-600">${escapeHtml(aeItem.titulo)}</span>
          <span>Escala 1 a 5</span>
        </div>
        <h3 class="text-base sm:text-lg font-bold text-slate-900 mb-4 leading-snug">${escapeHtml(aeItem.pergunta)}</h3>
        <div class="grid grid-cols-5 gap-2 mb-3">
          ${[1, 2, 3, 4, 5].map((n) => `
            <button type="button" data-ae-val="${n}" data-ae-field="${fieldName}"
              class="py-3 rounded-xl border font-bold text-sm transition cursor-pointer ${currentVal === n ? "border-indigo-600 bg-indigo-600 text-white shadow" : "border-slate-200 bg-white text-slate-700 hover:border-indigo-400"}">
              ${n}
            </button>
          `).join("")}
        </div>
        <div class="flex justify-between text-[11px] text-slate-500 mb-5">
          <span>1 = Nada confiante</span>
          <span>5 = Totalmente confiante</span>
        </div>
        <button id="btn-ae-next" type="button"
          class="w-full py-3 rounded-xl font-semibold text-sm bg-emerald-600 text-white hover:bg-emerald-700 transition cursor-pointer">
          ${aeIdx === 0 ? "Próxima Autoeficácia →" : (isPost ? "Ir para Avaliação Final (NPS) →" : "Iniciar Simulação (Rodada 1) →")}
        </button>
      `;
    }

    return `
      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 max-w-2xl mx-auto">
        <div class="flex items-center justify-between gap-2 mb-3">
          <span class="text-xs font-bold uppercase tracking-wider ${isPost ? "text-indigo-600" : "text-emerald-600"}">
            ${isPost ? "Checagem Pós-Simulação" : "Diagnóstico Rápido Pré-Jogo"}
          </span>
          <span class="text-xs text-slate-500 font-medium">${step + 1} / ${totalSteps}</span>
        </div>
        <div class="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-5">
          <div class="h-full ${isPost ? "bg-indigo-600" : "bg-emerald-500"} transition-all duration-300" style="width:${pct}%"></div>
        </div>
        ${innerHtml}
        <div class="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
          <button id="btn-quiz-back" type="button" ${step === 0 ? "disabled" : ""}
            class="text-xs font-semibold px-3 py-1.5 rounded-lg ${step === 0 ? "text-slate-300 cursor-not-allowed" : "text-slate-600 hover:bg-slate-100 cursor-pointer"}">
            ← Voltar
          </button>
          <span class="text-[11px] text-slate-400">Sem gabarito exibido durante a coleta</span>
        </div>
      </div>
    `;
  }

  function renderJogo() {
    const container = document.getElementById("view-jogo");
    if (!state.activeSession) {
      state.activeSession = createEmptySession(deepPerfil);
    }
    const sess = state.activeSession;

    // TELA 1: Identificação Anônima & LGPD
    if (sess.screen === 1) {
      const isMinor = sess.faixaEtaria === "<18";
      container.innerHTML = `
        <div class="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-7">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
            <span class="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
              Piloto ODS 4 &amp; 10 • Finanças Conscientes
            </span>
            <span class="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full">
              ⏱ Leva ~3–4 min
            </span>
          </div>
          <h1 class="text-xl sm:text-2xl font-extrabold text-slate-900 mb-2">
            Simulação de Decisões Financeiras Reais
          </h1>
          <p class="text-sm text-slate-600 mb-5">
            Enfrente 5 meses com salário de <strong>R$ 1.500</strong>, custos fixos de <strong>R$ 1.000</strong>, imprevistos e pressão social. Seus dados são coletados de forma anônima para validar impacto educacional (métricas IRIS+).
          </p>

          <form id="form-screen-1" class="space-y-4">
            <div class="grid sm:grid-cols-2 gap-3">
              <div class="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <span class="block text-[11px] font-semibold text-slate-500 uppercase">Código Anônimo Gerado</span>
                <div class="text-base font-mono font-bold text-slate-900 mt-0.5">${escapeHtml(sess.codigo)}</div>
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1" for="id-perfil">Seu Perfil</label>
                <select id="id-perfil" class="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-sm bg-white">
                  ${["Estudante/Jogador", "Desenvolvedor/Estúdio", "Investidor/Mentor", "Outro"].map((p) =>
                    `<option value="${p}" ${sess.perfil === p ? "selected" : ""}>${p}</option>`
                  ).join("")}
                </select>
              </div>
            </div>

            <div>
              <span class="block text-xs font-semibold text-slate-700 mb-1.5">Faixa Etária (Proteção LGPD Art. 14)</span>
              <div class="grid grid-cols-2 gap-2.5">
                <button type="button" data-age="18+" class="py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-semibold cursor-pointer ${!isMinor ? "border-indigo-600 bg-indigo-50 text-indigo-900" : "border-slate-200 text-slate-600"}">
                  18 anos ou mais
                </button>
                <button type="button" data-age="<18" class="py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-semibold cursor-pointer ${isMinor ? "border-indigo-600 bg-indigo-50 text-indigo-900" : "border-slate-200 text-slate-600"}">
                  Menor de 18 anos
                </button>
              </div>
            </div>

            ${isMinor ? `
              <div class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                Modo 100% Anônimo ativado para menores de 18 anos (Art. 14 LGPD): nenhum nome ou apelido será coletado.
              </div>
            ` : `
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1" for="id-apelido">Apelido ou Turma (opcional, não informe nome completo)</label>
                <input id="id-apelido" type="text" maxlength="40" value="${escapeHtml(sess.apelido)}" placeholder="Ex.: Adm Noturno / Turma B"
                  class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none" />
              </div>
            `}

            <label class="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
              <input id="id-lgpd" type="checkbox" ${sess.lgpdConsent ? "checked" : ""} required class="mt-0.5 w-4 h-4 accent-emerald-600" />
              <span class="text-xs text-slate-700 leading-relaxed">
                Concordo com o registro anônimo das minhas respostas e tempos de decisão para fins exclusivamente estatísticos e acadêmicos do projeto EthosPlay (LGPD Art. 12).
              </span>
            </label>

            <button type="submit" class="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm sm:text-base transition shadow-sm cursor-pointer">
              Começar Diagnóstico Rápido →
            </button>
          </form>
        </div>
      `;

      container.querySelectorAll("[data-age]").forEach((btn) => {
        btn.addEventListener("click", () => {
          sess.faixaEtaria = btn.getAttribute("data-age");
          if (sess.faixaEtaria === "<18") sess.apelido = "";
          saveDraft();
          renderJogo();
        });
      });

      document.getElementById("form-screen-1").addEventListener("submit", (e) => {
        e.preventDefault();
        sess.perfil = document.getElementById("id-perfil").value;
        const apEl = document.getElementById("id-apelido");
        sess.apelido = apEl ? apEl.value.trim().slice(0, 40) : "";
        sess.lgpdConsent = document.getElementById("id-lgpd").checked;
        if (!sess.lgpdConsent) return;

        if (!sess.startSent) {
          sess.startSent = true;
          const startPayload = {
            tipo: "session_start",
            sessionId: sess.sessionId,
            codigo: sess.codigo,
            perfil: sess.perfil,
            faixaEtaria: sess.faixaEtaria,
            ref: sess.ref,
            origem: "REAL",
            timestamp: new Date().toISOString()
          };
          state.sessionStarts.push(startPayload);
          saveLocalData();
          postToWebhook(startPayload); // Fire-and-forget seguro
        }

        sess.screen = 2;
        sess.preStep = 0;
        saveDraft();
        renderJogo();
      });
      return;
    }

    // TELA 2 (Pré) ou TELA 4 (Pós)
    if (sess.screen === 2 || sess.screen === 4) {
      const isPost = sess.screen === 4;
      const questions = isPost ? DATA.POST_TEST_QUESTIONS : DATA.PRE_TEST_QUESTIONS;
      const stepKey = isPost ? "postStep" : "preStep";
      const answersKey = isPost ? "postAnswers" : "preAnswers";
      const aeKey = isPost ? "aePos" : "aePre";

      container.innerHTML = renderStatusBarHtml(sess) + renderQuizCard(sess, isPost);

      container.querySelectorAll("[data-quiz-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const optId = btn.getAttribute("data-quiz-opt");
          const q = questions[sess[stepKey]];
          sess[answersKey][q.id] = optId;
          saveDraft();
          renderJogo();
          setTimeout(() => {
            if (state.activeSession && state.activeSession.screen === (isPost ? 4 : 2)) {
              sess[stepKey] += 1;
              saveDraft();
              renderJogo();
            }
          }, 250);
        });
      });

      container.querySelectorAll("[data-ae-val]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const val = Number(btn.getAttribute("data-ae-val"));
          const field = btn.getAttribute("data-ae-field");
          sess[aeKey][field] = val;
          saveDraft();
          renderJogo();
        });
      });

      const aeNextBtn = document.getElementById("btn-ae-next");
      if (aeNextBtn) {
        aeNextBtn.addEventListener("click", () => {
          const step = sess[stepKey];
          if (step === questions.length) {
            sess[stepKey] += 1;
            saveDraft();
            renderJogo();
          } else if (!isPost) {
            sess.screen = 3;
            sess.round = 1;
            sess.awaitingNextRound = false;
            sess.cycleEventsBanner = null;
            saveDraft();
            renderJogo();
            startRoundTimer(1);
          } else {
            sess.screen = 5;
            saveDraft();
            renderJogo();
          }
        });
      }

      const backBtn = document.getElementById("btn-quiz-back");
      if (backBtn) {
        backBtn.addEventListener("click", () => {
          if (sess[stepKey] > 0) {
            sess[stepKey] -= 1;
            saveDraft();
            renderJogo();
          }
        });
      }
      return;
    }

    // TELA 3: 5 Rodadas Decisórias
    if (sess.screen === 3) {
      const roundDef = DATA.ROUNDS[sess.round - 1];
      let contentHtml = "";

      if (sess.awaitingNextRound && sess.lastRoundFeedback) {
        const fb = sess.lastRoundFeedback;
        const d = fb.deltas;
        const fmtDelta = (val, isMoney) => {
          const prefix = val > 0 ? "+" : "";
          return isMoney ? prefix + formatBRL(val) : prefix + val;
        };
        contentHtml = `
          <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 max-w-2xl mx-auto">
            <div class="flex items-center justify-between mb-3">
              <span class="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                Resultado • ${escapeHtml(fb.choice)}
              </span>
              <span class="text-xs text-slate-400">Decisão registrada</span>
            </div>
            <h3 class="text-lg font-bold text-slate-900 mb-2">${escapeHtml(fb.resumo)}</h3>
            ${fb.alertaVermelho ? `
              <div class="mb-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800">
                ⚠️ ${escapeHtml(fb.alertaVermelho)}
              </div>
            ` : ""}
            <p class="text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3.5 mb-4 leading-relaxed">
              💡 <strong>Leitura Sistêmica:</strong> ${escapeHtml(fb.notaEducativa)}
            </p>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-5 text-xs">
              <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <div class="text-slate-500">Δ Saldo</div>
                <div class="font-bold text-slate-900">${fmtDelta(d.saldo, true)}</div>
              </div>
              <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <div class="text-slate-500">Δ Reserva</div>
                <div class="font-bold text-slate-900">${fmtDelta(d.reserva, true)}</div>
              </div>
              <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <div class="text-slate-500">Δ Dívida</div>
                <div class="font-bold ${d.divida > 0 ? "text-rose-600" : "text-slate-900"}">${fmtDelta(d.divida, true)}</div>
              </div>
              <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <div class="text-slate-500">Δ Bem-Estar</div>
                <div class="font-bold text-slate-900">${fmtDelta(d.bemEstar, false)}%</div>
              </div>
            </div>
            <button id="btn-next-round" type="button"
              class="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition cursor-pointer">
              ${sess.round < 5 ? "Avançar para Rodada " + (sess.round + 1) + " →" : "Ir para Checagem Pós-Simulação →"}
            </button>
          </div>
        `;
      } else {
        // Garante que o timer está rodando caso tenha vindo de reload/troca de aba
        if (state.timer.roundNum !== sess.round) {
          startRoundTimer(sess.round);
        } else if (state.timer.paused && !document.hidden) {
          resumeRoundTimer();
        }

        const bannerHtml = (sess.cycleEventsBanner && sess.cycleEventsBanner.items.length) ? `
          <div class="mb-4 p-3 rounded-xl ${sess.cycleEventsBanner.overflowAlert > 0 ? "bg-rose-50 border-rose-200 text-rose-900" : "bg-indigo-50 border-indigo-200 text-indigo-950"} border text-xs">
            <div class="font-bold mb-1">Atualização automática de início do mês:</div>
            <ul class="list-disc pl-4 space-y-0.5">
              ${sess.cycleEventsBanner.items.map((it) => `<li>${escapeHtml(it)}</li>`).join("")}
            </ul>
          </div>
        ` : "";

        const optionsHtml = roundDef.opcoes.map((op) => {
          let titulo = op.titulo;
          let subtitulo = op.subtitulo;
          let hint = op.impactoHint;
          let disabled = false;
          let badge = "";

          if (sess.round === 2 && op.letra === "A" && sess.reserva < 450) {
            disabled = true;
            badge = "Bloqueado: exige R$ 450 na Reserva";
          }
          if (sess.round === 3 && op.letra === "B" && sess.saldo < 80) {
            subtitulo = "Saldo livre abaixo de R$ 80: você propõe um encontro caseiro sem custo (R$ 0).";
            hint = "Saldo R$ 0 | Bem-Estar +5% | Maturidade +25";
          }
          if (sess.round === 4 && op.letra === "B" && sess.divida <= 0) {
            disabled = true;
            badge = "Bloqueado: você não possui Dívida Ativa";
          }
          if (sess.round === 5 && op.letra === "C") {
            if (sess.divida > 0) {
              titulo = "Renegociar Dívida Ativa com 15% de desconto";
              subtitulo = "Acordo imediato abate 15% do saldo devedor e reorganiza metas.";
              hint = "Dívida -15% (" + formatBRL(roundBRL(sess.divida * 0.15)) + ") | Bem-Estar +10% | Maturidade +20";
            } else {
              titulo = "Reforçar Reserva com R$ 150 extras do Saldo";
              subtitulo = "Aproveita que não há dívidas para acelerar o colchão financeiro.";
              hint = "Saldo -R$ 150 | Reserva +R$ 150 | Bem-Estar +5% | Maturidade +25";
              if (sess.saldo < 150) {
                disabled = true;
                badge = "Bloqueado: exige R$ 150 de Saldo Livre";
              }
            }
          }

          return `
            <button type="button" data-round-choice="${op.letra}" ${disabled ? "disabled" : ""}
              class="w-full text-left p-4 rounded-xl border transition ${disabled ? "bg-slate-100 border-slate-200 opacity-60 cursor-not-allowed" : "bg-white border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/40 cursor-pointer shadow-xs"}">
              <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
                <span class="font-bold text-sm sm:text-base text-slate-900">${op.letra}) ${escapeHtml(titulo)}</span>
                ${badge ? `<span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">${escapeHtml(badge)}</span>` : ""}
              </div>
              <p class="text-xs text-slate-600 mb-1.5">${escapeHtml(subtitulo)}</p>
              <div class="text-[11px] font-medium text-indigo-700">${escapeHtml(hint)}</div>
            </button>
          `;
        }).join("");

        contentHtml = `
          <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 max-w-2xl mx-auto">
            <div class="flex items-center justify-between gap-2 mb-2">
              <span class="text-xs font-bold uppercase tracking-wider text-indigo-600">${escapeHtml(roundDef.mesLabel)}</span>
              <span class="text-xs font-semibold text-slate-500">Rodada ${sess.round} de 5</span>
            </div>
            <h2 class="text-lg sm:text-xl font-extrabold text-slate-900 mb-2">${escapeHtml(roundDef.titulo)}</h2>
            <p class="text-sm text-slate-600 mb-4 leading-relaxed">${escapeHtml(roundDef.contexto)}</p>
            ${bannerHtml}
            <div class="space-y-3">${optionsHtml}</div>
          </div>
        `;
      }

      container.innerHTML = renderStatusBarHtml(sess) + contentHtml;

      container.querySelectorAll("[data-round-choice]").forEach((btn) => {
        btn.addEventListener("click", () => handleRoundChoice(btn.getAttribute("data-round-choice")));
      });
      const nextBtn = document.getElementById("btn-next-round");
      if (nextBtn) nextBtn.addEventListener("click", advanceFromRoundFeedback);
      return;
    }

    // TELA 5: NPS + Depoimento Qualitativo
    if (sess.screen === 5) {
      container.innerHTML = renderStatusBarHtml(sess) + `
        <div class="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
          <span class="text-xs font-bold uppercase tracking-wider text-emerald-600">Etapa Final • Feedback</span>
          <h2 class="text-lg sm:text-xl font-extrabold text-slate-900 mt-1 mb-2">
            De 0 a 10, o quanto você recomendaria esta experiência para um colega?
          </h2>
          <p class="text-xs text-slate-500 mb-4">0 = Não recomendaria | 10 = Com certeza recomendaria</p>
          <div class="grid grid-cols-6 sm:grid-cols-11 gap-1.5 mb-5">
            ${Array.from({ length: 11 }, (_, i) => `
              <button type="button" data-nps="${i}"
                class="py-2.5 rounded-xl border text-xs sm:text-sm font-bold cursor-pointer transition ${sess.nps === i ? "bg-indigo-600 border-indigo-600 text-white shadow" : "bg-white border-slate-200 text-slate-700 hover:border-indigo-400"}">
                ${i}
              </button>
            `).join("")}
          </div>
          <div class="mb-4">
            <label class="block text-xs font-semibold text-slate-700 mb-1" for="nps-feedback">
              O que mais chamou sua atenção nas escolhas ou consequências? (opcional, máx. 500 caracteres)
            </label>
            <textarea id="nps-feedback" rows="3" maxlength="500"
              placeholder="Escreva sua percepção... (Lembrete LGPD: não informe nome completo, escola ou contatos)"
              class="w-full p-3 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none">${escapeHtml(sess.feedback)}</textarea>
          </div>
          <button id="btn-finish-nps" type="button" ${sess.nps === null ? "disabled" : ""}
            class="w-full py-3.5 rounded-xl font-bold text-sm transition ${sess.nps === null ? "bg-slate-200 text-slate-400 cursor-not-allowed" : "bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"}">
            Ver Meu Resultado Completo →
          </button>
        </div>
      `;

      container.querySelectorAll("[data-nps]").forEach((btn) => {
        btn.addEventListener("click", () => {
          sess.nps = Number(btn.getAttribute("data-nps"));
          const fbEl = document.getElementById("nps-feedback");
          if (fbEl) sess.feedback = fbEl.value;
          saveDraft();
          renderJogo();
        });
      });

      const fbInput = document.getElementById("nps-feedback");
      if (fbInput) {
        fbInput.addEventListener("input", () => {
          sess.feedback = fbInput.value.slice(0, 500);
          saveDraft();
        });
      }

      document.getElementById("btn-finish-nps").addEventListener("click", finalizeSessionAndSubmit);
      return;
    }

    // TELA 6: Tela Final (Comparativo, Perfil Econômico, Recibo & WhatsApp)
    if (sess.screen === 6 && sess.finalRecord) {
      const rec = sess.finalRecord;
      const syncBadges = {
        synced: { cls: "bg-emerald-50 border-emerald-200 text-emerald-800", txt: "✅ Sincronizado com o servidor oficial (Google Sheets)." },
        sending: { cls: "bg-amber-50 border-amber-200 text-amber-800", txt: "⏳ Enviando telemetria para o servidor..." },
        error: { cls: "bg-rose-50 border-rose-200 text-rose-800", txt: "⚠️ Sem resposta do servidor. Salvo localmente — clique em 'Copiar Recibo do Teste' e envie à equipe." },
        local: { cls: "bg-sky-50 border-sky-200 text-sky-900", txt: "💾 Salvo localmente neste navegador (WEBHOOK_URL vazio). Use 'Copiar Recibo do Teste' para consolidar." }
      };
      const syncInfo = syncBadges[sess.syncStatus] || syncBadges.local;
      const normText = rec.normChangePct === null ? "Teto mantido (100%)" : (rec.normChangePct >= 0 ? "+" : "") + rec.normChangePct + "%";

      const shareUrl = window.location.origin + window.location.pathname + "?perfil=jogador&ref=whatsapp-share";
      const waMsg = encodeURIComponent(
        `Acabei de concluir a simulação "Finanças Conscientes" do EthosPlay e meu perfil econômico foi: ${rec.perfilEconomico}! Teste o seu em ~3 min (100% anônimo): ${shareUrl}`
      );

      container.innerHTML = renderStatusBarHtml(sess) + `
        <div class="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-7 space-y-5">
          <div class="p-3 rounded-xl border text-xs font-medium ${syncInfo.cls}">${syncInfo.txt}</div>

          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-indigo-600">Perfil Econômico Resultante</span>
            <h2 class="text-2xl font-extrabold text-slate-900 mt-0.5">${escapeHtml(rec.perfilEconomico)}</h2>
            <p class="text-xs text-slate-500 mt-1">
              Código: <strong>${escapeHtml(rec.codigo)}</strong> • Trilha: <code>${escapeHtml(rec.trilha)}</code> • Tempo médio: ${rec.tempoMedioS}s/rodada
            </p>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div class="text-[11px] text-slate-500">Pré-Teste</div>
              <div class="text-xl font-extrabold text-slate-800">${rec.prePct}%</div>
            </div>
            <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div class="text-[11px] text-slate-500">Pós-Teste</div>
              <div class="text-xl font-extrabold text-emerald-700">${rec.posPct}%</div>
            </div>
            <div class="p-3 rounded-xl bg-indigo-50 border border-indigo-200">
              <div class="text-[11px] text-indigo-700">Ganho Bruto</div>
              <div class="text-xl font-extrabold text-indigo-900">${rec.deltaPP >= 0 ? "+" : ""}${rec.deltaPP} p.p.</div>
            </div>
            <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
              <div class="text-[11px] text-emerald-800">Marx &amp; Cummings</div>
              <div class="text-lg font-extrabold text-emerald-900">${escapeHtml(normText)}</div>
            </div>
          </div>

          <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span>Autoeficácia Média: <strong>${rec.aePre}</strong> → <strong>${rec.aePos}</strong> (Δ ${rec.aeDelta >= 0 ? "+" : ""}${rec.aeDelta})</span>
            <span>Rodada +Lenta: <strong>${escapeHtml(rec.rodadaMaisLenta)}</strong></span>
          </div>

          <div class="grid sm:grid-cols-3 gap-2.5">
            <button id="btn-copy-receipt" type="button"
              class="py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold transition cursor-pointer">
              📋 Copiar Recibo do Teste
            </button>
            <a href="https://wa.me/?text=${waMsg}" target="_blank" rel="noopener noreferrer"
              class="py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold text-center transition">
              📲 Compartilhar Perfil
            </a>
            <button id="btn-goto-hub-final" type="button"
              class="py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold transition cursor-pointer">
              💼 Ver Impacto no Hub
            </button>
          </div>

          <div class="pt-2 border-t border-slate-100 text-center">
            <button id="btn-play-again" type="button" class="text-xs text-slate-500 hover:text-slate-800 underline cursor-pointer">
              Iniciar nova simulação
            </button>
          </div>
        </div>
      `;

      document.getElementById("btn-copy-receipt").addEventListener("click", async () => {
        const text = buildReceiptText(rec);
        try {
          await navigator.clipboard.writeText(text);
          showToast("Recibo copiado para a área de transferência!", "success");
        } catch (_err) {
          window.prompt("Copie manualmente o recibo abaixo:", text);
        }
      });

      document.getElementById("btn-goto-hub-final").addEventListener("click", () => switchTab("hub", true));
      document.getElementById("btn-play-again").addEventListener("click", () => {
        state.activeSession = createEmptySession(deepPerfil);
        renderJogo();
      });
    }
  }

  // --------------------------------------------------------------------------
  // 9. CAMADA 2: HUB DE MATCHMAKING, CURADORIA & TALENTOS
  // --------------------------------------------------------------------------
  function renderHub() {
    const container = document.getElementById("view-hub");
    const dossier = resolveLiveDossierData();
    const localRealCuradorias = state.hubEvents.filter((h) => h.origem === "REAL" && h.subtipo === "curadoria");

    const filteredProjects = DATA.SHOWCASE_PROJECTS.filter((p) => {
      const okOds = state.hubFilterOds === "Todos" || p.ods.includes(state.hubFilterOds);
      const okEst = state.hubFilterEstagio === "Todos" || p.estagio === state.hubFilterEstagio;
      return okOds && okEst;
    });

    const liveCardHtml = (proj) => {
      const anjoCap = dossier.fp1648Capital || 0;
      const totalCap = Math.min(proj.metaCaptacao, proj.fomentoCultural + anjoCap);
      const pctFomento = Math.round((proj.fomentoCultural / proj.metaCaptacao) * 100);
      const pctAnjo = Math.min(100 - pctFomento, Math.round((anjoCap / proj.metaCaptacao) * 100));
      const normStr = dossier.pi4060.normChangePct === null
        ? (dossier.nValidosReal > 0 ? "Teto mantido" : "—")
        : (dossier.pi4060.normChangePct >= 0 ? "+" : "") + dossier.pi4060.normChangePct + "%";

      return `
        <div class="bg-white rounded-2xl border-2 border-emerald-500 shadow-sm p-5 sm:p-6">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-600 text-white">✓ EthosPlay Verified</span>
              <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-800">AO VIVO</span>
              ${proj.ods.map((o) => `<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">${escapeHtml(o)}</span>`).join("")}
              <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800">${escapeHtml(proj.estagio)}</span>
            </div>
            <span class="text-xs font-semibold text-slate-500">${escapeHtml(proj.estudio)}</span>
          </div>

          <h3 class="text-xl font-extrabold text-slate-900 mb-1">${escapeHtml(proj.titulo)}</h3>
          <p class="text-sm text-slate-600 mb-4">${escapeHtml(proj.descricao)}</p>

          <!-- Barra de Blended Finance -->
          <div class="bg-slate-50 border border-slate-200 rounded-xl p-3.5 mb-4">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
              <span class="font-bold text-slate-800">Blended Finance (Meta ${formatBRL(proj.metaCaptacao)})</span>
              <span class="font-bold text-emerald-700">${formatBRL(totalCap)} estruturados</span>
            </div>
            <div class="w-full h-3 bg-slate-200 rounded-full overflow-hidden flex">
              <div class="bg-indigo-600 h-full" style="width:${pctFomento}%" title="Fomento Cultural"></div>
              <div class="bg-emerald-500 h-full transition-all duration-300" style="width:${pctAnjo}%" title="Capital Anjo Simulado"></div>
            </div>
            <div class="flex flex-wrap gap-4 mt-2 text-[11px] text-slate-600">
              <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-indigo-600 inline-block"></span> ${escapeHtml(proj.fomentoLabel)}: <strong>${formatBRL(proj.fomentoCultural)}</strong></span>
              <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block"></span> Capital Anjo (Smoke Test FP1648): <strong>${formatBRL(anjoCap)}</strong></span>
            </div>
          </div>

          <!-- Dossiê IRIS+ Ao Vivo -->
          <div class="bg-slate-900 text-white rounded-xl p-4 mb-4">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span class="text-xs font-bold uppercase tracking-wider text-emerald-300">📊 Dossiê IRIS+ Ao Vivo</span>
              <span class="text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${dossier.fonteTone}">
                ${escapeHtml(dossier.fonte)}
              </span>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div class="bg-slate-800 rounded-lg p-2.5">
                <div class="text-[10px] text-slate-400">PI4060 (Aprendizagem)</div>
                <div class="font-bold text-emerald-300 text-sm">${escapeHtml(normStr)}</div>
                <div class="text-[10px] text-slate-400">Delta: ${dossier.pi4060.deltaPP >= 0 ? "+" : ""}${dossier.pi4060.deltaPP} p.p.</div>
              </div>
              <div class="bg-slate-800 rounded-lg p-2.5">
                <div class="text-[10px] text-slate-400">OI6213 (Conclusão)</div>
                <div class="font-bold text-cyan-300 text-sm">${dossier.oi6213.taxaConclusaoPct}%</div>
                <div class="text-[10px] text-slate-400">Hesitação: ${dossier.oi6213.tempoMedioHesitacaoS}s</div>
              </div>
              <div class="bg-slate-800 rounded-lg p-2.5">
                <div class="text-[10px] text-slate-400">NPS Real</div>
                <div class="font-bold text-amber-300 text-sm">${dossier.nps.score === null ? "—" : dossier.nps.score}</div>
                <div class="text-[10px] text-slate-400">Base NPS: ${dossier.nps.validResponses}</div>
              </div>
              <div class="bg-slate-800 rounded-lg p-2.5">
                <div class="text-[10px] text-slate-400">Testadores Válidos</div>
                <div class="font-bold text-white text-sm">${dossier.nValidosReal} <span class="text-[10px] font-normal text-slate-400">/ ${dossier.nTotalReal} total</span></div>
                <div class="text-[10px] text-slate-400">Amostras &ge; 10s</div>
              </div>
            </div>
          </div>

          <div class="flex flex-wrap gap-2.5">
            <button id="btn-open-aporte" type="button"
              class="flex-1 min-w-[210px] py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition cursor-pointer">
              💼 Simular Intenção de Aporte / Mentoria
            </button>
            <button id="btn-hub-play-poc" type="button"
              class="py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm transition cursor-pointer">
              🎮 Testar Jogo Piloto
            </button>
          </div>
        </div>
      `;
    };

    const exampleCardHtml = (proj) => `
      <div class="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between">
        <div>
          <div class="flex flex-wrap items-center gap-1.5 mb-2">
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
              Exemplo de Vitrine / Em Curadoria
            </span>
            ${proj.ods.map((o) => `<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-700">${escapeHtml(o)}</span>`).join("")}
            <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-800">${escapeHtml(proj.estagio)}</span>
          </div>
          <h4 class="font-bold text-slate-900 text-base mb-1">${escapeHtml(proj.titulo)}</h4>
          <p class="text-[11px] text-slate-500 mb-2">${escapeHtml(proj.estudio)}</p>
          <p class="text-xs text-slate-600 mb-3">${escapeHtml(proj.descricao)}</p>
        </div>
        <div class="pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
          <span>Meta Blended: <strong>${formatBRL(proj.metaCaptacao)}</strong></span>
          <span>Fomento: ${formatBRL(proj.fomentoCultural)}</span>
        </div>
      </div>
    `;

    container.innerHTML = `
      <div class="space-y-8">
        <!-- Banner Jurídico CVM 88 -->
        <div class="bg-indigo-950 text-indigo-50 rounded-2xl p-4 sm:p-5 border border-indigo-800 shadow-sm">
          <div class="text-[11px] font-bold uppercase tracking-wider text-emerald-300 mb-1">
            ⚖️ Blindagem Regulatória &amp; Conformidade
          </div>
          <p class="text-xs sm:text-sm leading-relaxed">
            <strong>Blindagem Regulatória:</strong> O EthosPlay atua como Hub de Curadoria e Deal Flow Curator (sem custódia de valores mobiliários — Resolução CVM 88), estruturando contratos bilaterais de <strong>Mútuo Conversível (LC nº 182/2021)</strong> e <strong>Revenue Share (2%–5%)</strong>, alavancados pelo <strong>Marco Legal dos Games (Lei nº 14.852/2024)</strong>.
          </p>
        </div>

        ${state.hubFocusSection === "curadoria" ? `
          <div class="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-950">
            <span>🛠️ <strong>Modo Estúdio/Dev:</strong> Role abaixo para submeter seu projeto na Esteira de Curadoria ou experimente antes nosso piloto na Aba 1!</span>
            <button id="btn-dev-try-game" type="button" class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold cursor-pointer">
              Jogar Piloto (3 min)
            </button>
          </div>
        ` : ""}

        <!-- Vitrine Inteligente -->
        <section>
          <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 class="text-xl font-extrabold text-slate-900">Vitrine Inteligente de Impacto</h2>
              <p class="text-xs text-slate-500">Filtre oportunidades por ODS e estágio de maturidade.</p>
            </div>
            <div class="flex flex-wrap gap-2">
              <select id="filter-ods" class="px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold">
                ${["Todos", "ODS 3", "ODS 4", "ODS 8", "ODS 10"].map((o) =>
                  `<option value="${o}" ${state.hubFilterOds === o ? "selected" : ""}>ODS: ${o}</option>`
                ).join("")}
              </select>
              <select id="filter-estagio" class="px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold">
                ${["Todos", "Ideação", "Protótipo/MVP", "Beta Funcional"].map((e) =>
                  `<option value="${e}" ${state.hubFilterEstagio === e ? "selected" : ""}>Estágio: ${e}</option>`
                ).join("")}
              </select>
            </div>
          </div>

          <div class="space-y-4">
            ${filteredProjects.filter((p) => p.isLive).map(liveCardHtml).join("")}
            <div class="grid md:grid-cols-3 gap-4">
              ${filteredProjects.filter((p) => !p.isLive).map(exampleCardHtml).join("")}
            </div>
            ${filteredProjects.length === 0 ? `
              <div class="bg-white rounded-xl border border-slate-200 p-6 text-center text-sm text-slate-500">
                Nenhum projeto encontrado com os filtros selecionados.
              </div>
            ` : ""}
          </div>
        </section>

        <!-- Esteira de Curadoria (Criadores) -->
        <section id="hub-curadoria-section" class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
          <div class="mb-4">
            <span class="text-xs font-bold uppercase tracking-wider text-indigo-600">Para Desenvolvedores &amp; Estúdios</span>
            <h2 class="text-lg sm:text-xl font-extrabold text-slate-900">Esteira de Curadoria — Selo EthosPlay Verified</h2>
            <p class="text-xs text-slate-600">Submissão sem dados pessoais sensíveis (apenas nome fantasia do estúdio/projeto).</p>
          </div>
          <form id="form-curadoria" class="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1" for="cur-estudio">Estúdio / Coletivo (nome fantasia)</label>
              <input id="cur-estudio" type="text" maxlength="60" required placeholder="Ex.: Estúdio Horizonte Indie"
                class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1" for="cur-titulo">Nome do Jogo com Propósito</label>
              <input id="cur-titulo" type="text" maxlength="60" required placeholder="Ex.: Rota Sustentável"
                class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1" for="cur-ods">ODS Prioritário</label>
              <select id="cur-ods" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white">
                <option value="ODS 4">ODS 4 — Educação de Qualidade</option>
                <option value="ODS 10">ODS 10 — Redução das Desigualdades</option>
                <option value="ODS 3">ODS 3 — Saúde e Bem-Estar</option>
                <option value="ODS 8">ODS 8 — Trabalho Decente</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1" for="cur-gargalo">Maior gargalo atual para captar recursos (obrigatório)</label>
              <select id="cur-gargalo" required class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white">
                ${DATA.CURADORIA_GARGALOS.map((g) => `<option value="${escapeHtml(g)}">${escapeHtml(g)}</option>`).join("")}
              </select>
            </div>
            <div class="sm:col-span-2">
              <label class="block text-xs font-semibold text-slate-700 mb-1" for="cur-pilar1">Pilar 1 — Marco Legal dos Games (Lei 14.852/2024, LGPD e Classificação Indicativa)</label>
              <input id="cur-pilar1" type="text" maxlength="140" required placeholder="Ex.: Sem loot boxes, sem coleta de PII de menores, classificação Livre"
                class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1" for="cur-pilar2">Pilar 2 — Teoria da Mudança &amp; Objetivo Pedagógico</label>
              <input id="cur-pilar2" type="text" maxlength="140" required placeholder="Ex.: Mecânica de gestão de recursos eleva letramento (PI4060)"
                class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1" for="cur-pilar3">Pilar 3 — Viabilidade Técnica &amp; Estágio</label>
              <input id="cur-pilar3" type="text" maxlength="140" required placeholder="Ex.: Protótipo jogável em Godot WebGL, equipe de 3 devs"
                class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" />
            </div>
            <div class="sm:col-span-2">
              <button type="submit" class="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm cursor-pointer">
                Submeter à Esteira de Curadoria
              </button>
            </div>
          </form>

          ${localRealCuradorias.length > 0 ? `
            <div class="mt-5 pt-4 border-t border-slate-200">
              <h3 class="text-xs font-bold uppercase text-slate-500 mb-2">Submissões Registradas Neste Dispositivo (REAL)</h3>
              <div class="space-y-2">
                ${localRealCuradorias.map((c) => `
                  <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <strong class="text-slate-900">${escapeHtml(c.titulo)}</strong> — ${escapeHtml(c.perfil)} (${escapeHtml(c.modalidade)})
                      <div class="text-slate-500 mt-0.5">${escapeHtml(c.detalhe)}</div>
                    </div>
                    <span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold text-[10px]">Em Auditoria</span>
                  </div>
                `).join("")}
              </div>
            </div>
          ` : ""}
        </section>

        <!-- Banco de Talentos Corporativo (PI1985) -->
        <section class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
          <div class="mb-4">
            <span class="text-xs font-bold uppercase tracking-wider text-emerald-600">Conexão B2B • Métrica PI1985</span>
            <h2 class="text-lg sm:text-xl font-extrabold text-slate-900">Banco de Talentos Especializados</h2>
            <p class="text-xs text-slate-600">Taxa de recrutamento corporativo equivalente a 1 salário nominal por contratação efetivada.</p>
          </div>
          <div class="grid sm:grid-cols-2 gap-4">
            ${DATA.TALENTS.map((t) => `
              <div class="p-4 rounded-xl border border-slate-200 flex flex-col justify-between">
                <div>
                  <div class="flex items-center justify-between text-xs mb-1.5">
                    <span class="font-mono font-bold text-indigo-700">${escapeHtml(t.codigo)}</span>
                    <span class="text-slate-500">${escapeHtml(t.senioridade)} • ${t.projetosCurados} projetos</span>
                  </div>
                  <h3 class="font-bold text-slate-900 text-sm mb-1">${escapeHtml(t.titulo)}</h3>
                  <p class="text-xs text-slate-600 mb-2.5">${escapeHtml(t.especialidade)}</p>
                  <div class="flex flex-wrap gap-1 mb-3">
                    ${t.tags.map((tag) => `<span class="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">${escapeHtml(tag)}</span>`).join("")}
                  </div>
                </div>
                <div class="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span class="text-xs text-slate-700">Nominal: <strong>${formatBRL(t.salarioNominal)}</strong></span>
                  <button type="button" data-hire-talent="${escapeHtml(t.id)}"
                    class="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer">
                    Solicitar Contratação B2B
                  </button>
                </div>
              </div>
            `).join("")}
          </div>
        </section>
      </div>
    `;

    // Bindings Hub
    const btnDevPlay = document.getElementById("btn-dev-try-game");
    if (btnDevPlay) btnDevPlay.addEventListener("click", () => switchTab("jogo", true));

    document.getElementById("filter-ods").addEventListener("change", (e) => {
      state.hubFilterOds = e.target.value;
      renderHub();
    });
    document.getElementById("filter-estagio").addEventListener("change", (e) => {
      state.hubFilterEstagio = e.target.value;
      renderHub();
    });

    const btnAporte = document.getElementById("btn-open-aporte");
    if (btnAporte) {
      btnAporte.addEventListener("click", () => {
        document.getElementById("modal-aporte").classList.remove("hidden");
      });
    }
    const btnHubPlay = document.getElementById("btn-hub-play-poc");
    if (btnHubPlay) btnHubPlay.addEventListener("click", () => switchTab("jogo", true));

    document.getElementById("form-curadoria").addEventListener("submit", (e) => {
      e.preventDefault();
      const estudio = document.getElementById("cur-estudio").value.trim().slice(0, 60);
      const titulo = document.getElementById("cur-titulo").value.trim().slice(0, 60);
      const ods = document.getElementById("cur-ods").value;
      const gargalo = document.getElementById("cur-gargalo").value;
      const p1 = document.getElementById("cur-pilar1").value.trim().slice(0, 140);
      const p2 = document.getElementById("cur-pilar2").value.trim().slice(0, 140);
      const p3 = document.getElementById("cur-pilar3").value.trim().slice(0, 140);

      const ev = {
        eventId: generateId("hub"),
        timestamp: new Date().toISOString(),
        subtipo: "curadoria",
        valor: 0,
        modalidade: ods,
        perfil: estudio,
        titulo,
        gargalo,
        detalhe: `Gargalo: ${gargalo} | Pilares: ${p1} / ${p2} / ${p3}`.slice(0, 300),
        origem: "REAL"
      };
      state.hubEvents.push(ev);
      saveLocalData();
      invalidateSummaryCache();
      postToWebhook(Object.assign({ tipo: "hub_event" }, ev));
      showToast("Projeto submetido à Esteira de Curadoria!", "success");
      renderHub();
    });

    container.querySelectorAll("[data-hire-talent]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tId = btn.getAttribute("data-hire-talent");
        const tal = DATA.TALENTS.find((x) => x.id === tId);
        if (!tal) return;
        document.getElementById("talento-id").value = tal.id;
        document.getElementById("talento-resumo").innerHTML =
          `<strong>${escapeHtml(tal.codigo)} — ${escapeHtml(tal.titulo)}</strong><br/>Salário nominal / Receita B2B projetada (PI1985): <strong>${formatBRL(tal.salarioNominal)}</strong>`;
        document.getElementById("modal-talento").classList.remove("hidden");
      });
    });
  }

  // --------------------------------------------------------------------------
  // 10. CAMADA 3: PAINEL IRIS+ & EXPORTAÇÃO (#ADMIN)
  // --------------------------------------------------------------------------
  function renderAdmin() {
    const container = document.getElementById("view-admin");
    const m = computeLocalIrisMetrics(state.adminIncludeDemo, state.adminOnlyValid);
    const rs = state.remoteSummary;

    const remoteBlockHtml = WEBHOOK_URL && WEBHOOK_URL.trim() ? `
      <div class="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-wider text-emerald-300">Fonte Remota (Google Sheets — Oficial)</span>
            <h3 class="text-base font-bold">Consolidado Ao Vivo de Todos os Dispositivos (Apenas REAL)</h3>
          </div>
          <div class="flex flex-wrap gap-2">
            <button id="btn-sync-remote" type="button" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-xs font-semibold cursor-pointer">
              🔄 Sincronizar Agora
            </button>
            ${SHEETS_VIEW_URL ? `
              <a href="${escapeHtml(SHEETS_VIEW_URL)}" target="_blank" rel="noopener noreferrer"
                class="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-semibold">
                📑 Abrir Planilha Oficial
              </a>
            ` : ""}
          </div>
        </div>
        ${rs && rs.ok ? `
          <div class="grid grid-cols-2 sm:grid-cols-6 gap-2.5 text-xs">
            <div class="bg-slate-800 rounded-xl p-2.5">
              <div class="text-[10px] text-slate-400">Válidos / Total</div>
              <div class="font-bold text-sm">${rs.nValidosReal} / ${rs.nTotalReal}</div>
            </div>
            <div class="bg-slate-800 rounded-xl p-2.5">
              <div class="text-[10px] text-slate-400">PI4060 (M&amp;C)</div>
              <div class="font-bold text-emerald-300 text-sm">${rs.pi4060.normChangePct === null ? "—" : rs.pi4060.normChangePct + "%"}</div>
            </div>
            <div class="bg-slate-800 rounded-xl p-2.5">
              <div class="text-[10px] text-slate-400">OI6213</div>
              <div class="font-bold text-cyan-300 text-sm">${rs.oi6213.taxaConclusaoPct}%</div>
            </div>
            <div class="bg-slate-800 rounded-xl p-2.5">
              <div class="text-[10px] text-slate-400">NPS Real</div>
              <div class="font-bold text-amber-300 text-sm">${rs.nps.score === null ? "—" : rs.nps.score}</div>
            </div>
            <div class="bg-slate-800 rounded-xl p-2.5">
              <div class="text-[10px] text-slate-400">FP1648 (Aportes)</div>
              <div class="font-bold text-emerald-300 text-sm">${formatBRL(rs.hub.fp1648Capital)}</div>
            </div>
            <div class="bg-slate-800 rounded-xl p-2.5">
              <div class="text-[10px] text-slate-400">PI1985 / Curadoria</div>
              <div class="font-bold text-sm">${rs.hub.pi1985Talentos} / ${rs.hub.curadoriaCount}</div>
            </div>
          </div>
        ` : `
          <p class="text-xs text-slate-300">
            ${state.remoteSourceStatus === "loading" ? "Carregando resumo remoto do Google Sheets..." : "Não foi possível ler o resumo remoto ainda. Clique em 'Sincronizar Agora' ou verifique a implantação do Code.gs."}
          </p>
        `}
      </div>
    ` : `
      <div class="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900">
        <strong>Modo Local Ativo:</strong> <code>WEBHOOK_URL</code> está vazio em <code>app.js</code>. Os cards abaixo consolidam os dados locais e recibos importados.
      </div>
    `;

    const gargaloEntries = Object.entries(m.hub.gargalosMap);
    const normLocalStr = m.pi4060.normChangePct === null
      ? (m.nValidos > 0 ? "Teto mantido" : "—")
      : (m.pi4060.normChangePct >= 0 ? "+" : "") + m.pi4060.normChangePct + "%";

    container.innerHTML = `
      <div class="space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-indigo-600">Camada 3 • Administração &amp; Auditoria</span>
            <h1 class="text-xl sm:text-2xl font-extrabold text-slate-900">Painel IRIS+ &amp; Exportação</h1>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button id="btn-toggle-demo" type="button"
              class="px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${state.adminIncludeDemo ? "bg-amber-100 border-amber-300 text-amber-900" : "bg-emerald-100 border-emerald-300 text-emerald-900"}">
              ${state.adminIncludeDemo ? "Modo: REAL + DEMO" : "Apenas Dados REAIS"}
            </button>
            <button id="btn-toggle-valid" type="button"
              class="px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${state.adminOnlyValid ? "bg-indigo-100 border-indigo-300 text-indigo-900" : "bg-slate-100 border-slate-300 text-slate-700"}">
              ${state.adminOnlyValid ? "Amostras Válidas (≥10s): ON" : "Incluindo Speedrunners (<10s)"}
            </button>
            <button id="btn-exit-admin" type="button" class="px-3 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-xs font-semibold cursor-pointer">
              Voltar ao App
            </button>
          </div>
        </div>

        ${remoteBlockHtml}

        <!-- SEÇÃO A: Evidência Empírica de Campo (Locais + Recibos) -->
        <section class="space-y-3">
          <h2 class="text-sm font-bold uppercase tracking-wider text-slate-600">
            Seção A — Evidência Empírica Local / Recibos (${m.nValidos} válidos de ${m.nTotal} concluídos)
          </h2>
          <div class="grid md:grid-cols-3 gap-4">
            <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
              <div class="text-xs font-bold text-indigo-600 mb-1">PI4060 — Learning Outcomes Achieved</div>
              <div class="text-2xl font-extrabold text-slate-900">${escapeHtml(normLocalStr)} <span class="text-xs font-normal text-slate-500">Marx &amp; Cummings</span></div>
              <p class="text-xs text-slate-600 mt-1.5">
                Média Pré: <strong>${m.pi4060.meanPre}%</strong> → Pós: <strong>${m.pi4060.meanPos}%</strong> (${m.pi4060.deltaPP >= 0 ? "+" : ""}${m.pi4060.deltaPP} p.p.)<br/>
                Delta Autoeficácia (1–5): <strong>${m.pi4060.aeDeltaMedio >= 0 ? "+" : ""}${m.pi4060.aeDeltaMedio}</strong>
              </p>
            </div>
            <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
              <div class="text-xs font-bold text-cyan-700 mb-1">OI6213 — User Engagement Rate</div>
              <div class="text-2xl font-extrabold text-slate-900">${m.oi6213.taxaConclusaoPct}%</div>
              <p class="text-xs text-slate-600 mt-1.5">
                Concluídos/Iniciados: <strong>${m.nTotal} / ${m.sessoesIniciadas}</strong><br/>
                Hesitação Média: <strong>${m.oi6213.tempoMedioHesitacaoS}s</strong> (Pausas: ${m.pauseCount})
              </p>
            </div>
            <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
              <div class="text-xs font-bold text-emerald-700 mb-1">NPS Real</div>
              <div class="text-2xl font-extrabold text-slate-900">${m.nps.score === null ? "—" : m.nps.score}</div>
              <p class="text-xs text-slate-600 mt-1.5">
                Promotores [9–10]: <strong>${m.nps.promotores}</strong> | Neutros [7–8]: <strong>${m.nps.neutros}</strong> | Detratores [0–6]: <strong>${m.nps.detratores}</strong>
              </p>
            </div>
          </div>
        </section>

        <!-- SEÇÃO B: Smoke Test Hub -->
        <section class="space-y-3">
          <h2 class="text-sm font-bold uppercase tracking-wider text-slate-600">
            Seção B — Validação de Intenção Declarada / Smoke Test (Camada 2)
          </h2>
          <div class="grid md:grid-cols-3 gap-4">
            <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
              <div class="text-xs font-bold text-emerald-700 mb-1">FP1648 — Capital Mobilized (Simulado)</div>
              <div class="text-2xl font-extrabold text-slate-900">${formatBRL(m.hub.fp1648Capital)}</div>
              <p class="text-xs text-slate-600 mt-1.5">Receita Projetada de Originação (5%): <strong>${formatBRL(m.hub.originationFee5Pct)}</strong></p>
            </div>
            <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
              <div class="text-xs font-bold text-indigo-600 mb-1">PI1985 — Jobs Created/Maintained (Simulado)</div>
              <div class="text-2xl font-extrabold text-slate-900">${m.hub.pi1985Talentos} solicitações</div>
              <p class="text-xs text-slate-600 mt-1.5">Receita B2B Projetada (1 salário): <strong>${formatBRL(m.hub.receitaB2B)}</strong></p>
            </div>
            <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
              <div class="text-xs font-bold text-amber-700 mb-1">Esteira de Curadoria (Estúdios)</div>
              <div class="text-2xl font-extrabold text-slate-900">${m.hub.curadoriaCount} submissões</div>
              <div class="text-[11px] text-slate-600 mt-1.5">
                ${gargaloEntries.length ? gargaloEntries.map(([g, cnt]) => `${escapeHtml(g)}: <strong>${cnt}</strong>`).join(" • ") : "Sem submissões filtradas ainda."}
              </div>
            </div>
          </div>
        </section>

        <!-- Ações Administrativas -->
        <section class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-wrap gap-2">
          <button id="btn-open-import" type="button" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer">
            📥 Importar Recibos (Colar)
          </button>
          <button id="btn-export-campo" type="button" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer">
            ⬇️ Exportar CSV — Campo Empírico (REAL)
          </button>
          <button id="btn-export-hub" type="button" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer">
            ⬇️ Exportar CSV — Smoke Test Hub (REAL)
          </button>
          <button id="btn-load-demo" type="button" class="px-3.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-semibold cursor-pointer">
            🧪 Carregar Dados DEMO (10 Usuários)
          </button>
          <button id="btn-clear-demo" type="button" class="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold cursor-pointer">
            🧹 Limpar Apenas DEMO
          </button>
          <button id="btn-reset-all" type="button" class="px-3.5 py-2 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 text-xs font-semibold cursor-pointer">
            🗑️ Resetar Tudo
          </button>
        </section>

        <!-- Tabela Completa de Testes -->
        <section class="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div class="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <h3 class="text-sm font-bold text-slate-900">Registros Individuais (${m.rows.length})</h3>
            <span class="text-[11px] text-slate-500">Todos os textos escapados contra XSS</span>
          </div>
          <div class="overflow-x-auto">
            <table class="min-w-full text-xs text-left">
              <thead class="bg-slate-50 text-slate-600 uppercase text-[10px]">
                <tr>
                  <th class="px-3 py-2.5">Origem</th>
                  <th class="px-3 py-2.5">Data</th>
                  <th class="px-3 py-2.5">Código</th>
                  <th class="px-3 py-2.5">Perfil / Faixa</th>
                  <th class="px-3 py-2.5">Pré → Pós</th>
                  <th class="px-3 py-2.5">M&amp;C %</th>
                  <th class="px-3 py-2.5">AE Δ</th>
                  <th class="px-3 py-2.5">Tempo Médio</th>
                  <th class="px-3 py-2.5">Válida</th>
                  <th class="px-3 py-2.5">Rodada +Lenta</th>
                  <th class="px-3 py-2.5">Trilha R1–R5</th>
                  <th class="px-3 py-2.5">Perfil Econômico</th>
                  <th class="px-3 py-2.5">NPS</th>
                  <th class="px-3 py-2.5">Feedback</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${m.rows.length === 0 ? `
                  <tr><td colspan="14" class="px-4 py-8 text-center text-slate-400">Nenhum registro local encontrado para o filtro atual.</td></tr>
                ` : m.rows.map((r) => `
                  <tr class="hover:bg-slate-50">
                    <td class="px-3 py-2 font-bold">
                      <span class="px-2 py-0.5 rounded-full text-[10px] ${r.origem === "REAL" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}">
                        ${escapeHtml(r.origem)}
                      </span>
                    </td>
                    <td class="px-3 py-2 whitespace-nowrap text-slate-500">${escapeHtml(String(r.timestamp).slice(0, 10))}</td>
                    <td class="px-3 py-2 font-mono font-semibold">${escapeHtml(r.codigo)}</td>
                    <td class="px-3 py-2">${escapeHtml(r.perfil)} <span class="text-slate-400">(${escapeHtml(r.faixaEtaria)})</span></td>
                    <td class="px-3 py-2 whitespace-nowrap">${r.prePct}% → <strong>${r.posPct}%</strong></td>
                    <td class="px-3 py-2">${r.normChangePct === null ? "Teto" : r.normChangePct + "%"}</td>
                    <td class="px-3 py-2">${r.aeDelta >= 0 ? "+" : ""}${r.aeDelta}</td>
                    <td class="px-3 py-2">${r.tempoMedioS}s</td>
                    <td class="px-3 py-2">${r.amostraValida !== false ? "Sim" : "Não (<10s)"}</td>
                    <td class="px-3 py-2 whitespace-nowrap">${escapeHtml(r.rodadaMaisLenta)}</td>
                    <td class="px-3 py-2 font-mono text-[11px]">${escapeHtml(r.trilha)}</td>
                    <td class="px-3 py-2">${escapeHtml(r.perfilEconomico)}</td>
                    <td class="px-3 py-2 font-bold">${r.nps}</td>
                    <td class="px-3 py-2 max-w-[220px] truncate" title="${escapeHtml(r.feedback)}">${escapeHtml(r.feedback)}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    `;

    // Bindings Admin
    const btnSync = document.getElementById("btn-sync-remote");
    if (btnSync) {
      btnSync.addEventListener("click", async () => {
        showToast("Sincronizando com Google Sheets...", "info");
        const res = await fetchRemoteSummary(true);
        if (res) showToast("Resumo remoto atualizado!", "success");
        else showToast("Falha ao consultar resumo remoto.", "error");
        renderAdmin();
      });
    }

    document.getElementById("btn-toggle-demo").addEventListener("click", () => {
      state.adminIncludeDemo = !state.adminIncludeDemo;
      renderAdmin();
    });
    document.getElementById("btn-toggle-valid").addEventListener("click", () => {
      state.adminOnlyValid = !state.adminOnlyValid;
      renderAdmin();
    });
    document.getElementById("btn-exit-admin").addEventListener("click", () => switchTab("jogo", true));

    document.getElementById("btn-open-import").addEventListener("click", () => {
      document.getElementById("textarea-import-recibo").value = "";
      document.getElementById("modal-import-recibo").classList.remove("hidden");
    });

    document.getElementById("btn-export-campo").addEventListener("click", exportCampoCsvReal);
    document.getElementById("btn-export-hub").addEventListener("click", exportHubCsvReal);

    document.getElementById("btn-load-demo").addEventListener("click", () => {
      let added = 0;
      DATA.DEMO_FIELD_RECORDS.forEach((d) => {
        if (!state.fieldRecords.some((x) => x.sessionId === d.sessionId)) {
          state.fieldRecords.push(Object.assign({}, d));
          added++;
        }
      });
      DATA.DEMO_HUB_EVENTS.forEach((h) => {
        if (!state.hubEvents.some((x) => x.eventId === h.eventId)) {
          state.hubEvents.push(Object.assign({}, h));
        }
      });
      saveLocalData();
      state.adminIncludeDemo = true;
      showToast(`Carregados ${added} registros DEMO (segregados de REAL).`, "success");
      renderAdmin();
    });

    document.getElementById("btn-clear-demo").addEventListener("click", () => {
      state.fieldRecords = state.fieldRecords.filter((r) => r.origem !== "DEMO");
      state.hubEvents = state.hubEvents.filter((h) => h.origem !== "DEMO");
      state.sessionStarts = state.sessionStarts.filter((s) => s.origem !== "DEMO");
      saveLocalData();
      showToast("Todos os dados DEMO foram removidos.", "info");
      renderAdmin();
    });

    document.getElementById("btn-reset-all").addEventListener("click", () => {
      if (!window.confirm("ATENÇÃO (1/2): Deseja apagar TODOS os registros locais (REAIS e DEMO) deste navegador?")) return;
      if (!window.confirm("CONFIRMAÇÃO FINAL (2/2): Esta ação não pode ser desfeita localmente. Confirmar reset completo?")) return;
      state.fieldRecords = [];
      state.hubEvents = [];
      state.sessionStarts = [];
      saveLocalData();
      clearDraft();
      showToast("Armazenamento local resetado.", "warning");
      renderAdmin();
    });
  }

  // --------------------------------------------------------------------------
  // 11. EXPORTAÇÃO CSV UTF-8 BOM (SEPARADOR ";" + PROTEÇÃO csvSafe)
  // --------------------------------------------------------------------------
  function downloadCsv(filename, headers, rows) {
    const csvLines = [headers.map(csvSafe).join(";")];
    rows.forEach((row) => csvLines.push(row.map(csvSafe).join(";")));
    const blob = new Blob(["\uFEFF" + csvLines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function exportCampoCsvReal() {
    const realRows = state.fieldRecords.filter((r) => r.origem === "REAL");
    if (realRows.length === 0) {
      showToast("Não há registros REAIS locais para exportar.", "warning");
      return;
    }
    const headers = [
      "origem", "timestamp", "sessionId", "codigo", "perfil", "faixaEtaria", "ref",
      "prePct", "posPct", "deltaPP", "normChangePct", "aePre", "aePos", "aeDelta",
      "tempoMedioS", "tempoTotalRodadas", "amostraValida", "houvePausa",
      "rodadaMaisLenta", "trilha", "betOutcome", "perfilEconomico", "nps", "feedback"
    ];
    const rows = realRows.map((r) => [
      r.origem, r.timestamp, r.sessionId, r.codigo, r.perfil, r.faixaEtaria, r.ref,
      r.prePct, r.posPct, r.deltaPP, r.normChangePct === null ? "Teto" : r.normChangePct,
      r.aePre, r.aePos, r.aeDelta, r.tempoMedioS, r.tempoTotalRodadas,
      r.amostraValida !== false ? "Sim" : "Não", r.houvePausa ? "Sim" : "Não",
      r.rodadaMaisLenta, r.trilha, r.betOutcome, r.perfilEconomico, r.nps, r.feedback
    ]);
    downloadCsv("ethosplay_campo_empirico_REAL.csv", headers, rows);
    showToast("CSV de Campo Empírico (REAL) exportado!", "success");
  }

  function exportHubCsvReal() {
    const realHub = state.hubEvents.filter((h) => h.origem === "REAL");
    if (realHub.length === 0) {
      showToast("Não há interações REAIS do Hub para exportar.", "warning");
      return;
    }
    const headers = ["origem", "timestamp", "eventId", "subtipo", "valor", "modalidade", "perfil", "detalhe"];
    const rows = realHub.map((h) => [
      h.origem, h.timestamp, h.eventId, h.subtipo, h.valor, h.modalidade, h.perfil, h.detalhe
    ]);
    downloadCsv("ethosplay_smoke_test_hub_REAL.csv", headers, rows);
    showToast("CSV do Smoke Test Hub (REAL) exportado!", "success");
  }

  // --------------------------------------------------------------------------
  // 12. EVENT LISTENERS GLOBAIS & INICIALIZAÇÃO
  // --------------------------------------------------------------------------
  function bindGlobalModalsAndNav() {
    document.getElementById("nav-tab-jogo").addEventListener("click", () => switchTab("jogo", false));
    document.getElementById("nav-tab-hub").addEventListener("click", () => switchTab("hub", false));

    document.getElementById("btn-reset-draft").addEventListener("click", () => {
      clearDraft();
      state.activeSession = createEmptySession(deepPerfil);
      renderJogo();
      showToast("Sessão reiniciada do zero.", "info");
    });

    document.getElementById("btn-open-guide").addEventListener("click", () => {
      document.getElementById("modal-bilateral").classList.remove("hidden");
    });
    document.getElementById("btn-close-bilateral").addEventListener("click", closeBilateralModal);
    document.querySelectorAll("[data-bilateral]").forEach((btn) => {
      btn.addEventListener("click", () => applyBilateralChoice(btn.getAttribute("data-bilateral")));
    });

    document.getElementById("link-admin-footer").addEventListener("click", (e) => {
      e.preventDefault();
      switchTab("admin", false);
    });

    document.getElementById("btn-cancel-pin").addEventListener("click", () => {
      document.getElementById("modal-pin").classList.add("hidden");
    });
    document.getElementById("form-pin").addEventListener("submit", (e) => {
      e.preventDefault();
      const typed = document.getElementById("input-admin-pin").value.trim();
      if (typed === ADMIN_PIN) {
        state.adminUnlocked = true;
        try { sessionStorage.setItem(STORAGE_KEYS.adminUnlocked, "1"); } catch (_e) {}
        document.getElementById("modal-pin").classList.add("hidden");
        switchTab("admin", true);
      } else {
        document.getElementById("pin-error").classList.remove("hidden");
      }
    });

    // Modal Aporte (FP1648)
    const aporteValorInput = document.getElementById("aporte-valor");
    const aporteFeePreview = document.getElementById("aporte-fee-preview");
    aporteValorInput.addEventListener("input", () => {
      const val = Number(aporteValorInput.value || 0);
      aporteFeePreview.textContent = "Taxa de Originação EthosPlay (5% sobre o valor estruturado): " + formatBRL(val * 0.05);
    });
    const closeAporte = () => document.getElementById("modal-aporte").classList.add("hidden");
    document.getElementById("btn-close-aporte").addEventListener("click", closeAporte);
    document.getElementById("btn-cancel-aporte").addEventListener("click", closeAporte);
    document.getElementById("form-aporte").addEventListener("submit", (e) => {
      e.preventDefault();
      const valor = clamp(Number(aporteValorInput.value || 5000), 2500, 25000);
      const modalidade = document.getElementById("aporte-modalidade").value;
      const nome = document.getElementById("aporte-nome").value.trim().slice(0, 60);
      const perfil = document.getElementById("aporte-perfil").value;

      const ev = {
        eventId: generateId("hub"),
        timestamp: new Date().toISOString(),
        subtipo: "aporte",
        valor,
        modalidade,
        perfil,
        detalhe: "Finanças Conscientes — " + nome,
        origem: "REAL"
      };
      state.hubEvents.push(ev);
      saveLocalData();
      invalidateSummaryCache();
      closeAporte();
      renderHub(); // Atualização otimista imediata
      postToWebhook(Object.assign({ tipo: "hub_event" }, ev)).then((res) => {
        if (res.ok) showToast("Intenção de aporte registrada e sincronizada!", "success");
        else showToast("Intenção salva localmente (Smoke Test).", "info");
      });
    });

    // Modal Talento B2B (PI1985)
    const closeTalento = () => document.getElementById("modal-talento").classList.add("hidden");
    document.getElementById("btn-close-talento").addEventListener("click", closeTalento);
    document.getElementById("btn-cancel-talento").addEventListener("click", closeTalento);
    document.getElementById("form-talento").addEventListener("submit", (e) => {
      e.preventDefault();
      const tId = document.getElementById("talento-id").value;
      const tal = DATA.TALENTS.find((x) => x.id === tId);
      if (!tal) return;
      const empresa = document.getElementById("talento-empresa").value.trim().slice(0, 60);
      const escopo = document.getElementById("talento-escopo").value.trim().slice(0, 120);

      const ev = {
        eventId: generateId("hub"),
        timestamp: new Date().toISOString(),
        subtipo: "talento",
        valor: tal.salarioNominal,
        modalidade: "Contratação B2B (1 salário nominal)",
        perfil: empresa,
        detalhe: `${tal.codigo} (${tal.titulo}) — Escopo: ${escopo}`.slice(0, 300),
        origem: "REAL"
      };
      state.hubEvents.push(ev);
      saveLocalData();
      invalidateSummaryCache();
      closeTalento();
      showToast("Solicitação B2B registrada (PI1985)!", "success");
      postToWebhook(Object.assign({ tipo: "hub_event" }, ev));
      renderHub();
    });

    // Modal Importar Recibos
    const closeImport = () => document.getElementById("modal-import-recibo").classList.add("hidden");
    document.getElementById("btn-close-import").addEventListener("click", closeImport);
    document.getElementById("btn-cancel-import").addEventListener("click", closeImport);
    document.getElementById("btn-run-import").addEventListener("click", () => {
      const raw = document.getElementById("textarea-import-recibo").value || "";
      const matches = [...raw.matchAll(/<<<ETHOS-RECIBO:([\s\S]*?)>>>/g)];
      if (matches.length === 0) {
        showToast("Nenhum token <<<ETHOS-RECIBO:...>>> encontrado.", "warning");
        return;
      }
      let imported = 0, duplicates = 0, invalid = 0;
      matches.forEach((m) => {
        try {
          const cleanB64 = m[1].replace(/\s+/g, "");
          const rec = JSON.parse(decodeBase64Utf8(cleanB64));
          if (!rec || !rec.sessionId) { invalid++; return; }
          if (state.fieldRecords.some((x) => x.sessionId === rec.sessionId)) {
            duplicates++;
            return;
          }
          rec.origem = "REAL";
          state.fieldRecords.push(rec);
          imported++;
        } catch (_e) {
          invalid++;
        }
      });
      saveLocalData();
      closeImport();
      renderAdmin();
      showToast(`Importação: ${imported} novos, ${duplicates} duplicados, ${invalid} inválidos.`, imported > 0 ? "success" : "info");
    });

    // Modal Confirmar saída de partida ativa
    document.getElementById("btn-stay-game").addEventListener("click", () => {
      state.pendingTab = null;
      document.getElementById("modal-confirm-leave").classList.add("hidden");
      if (state.activeSession && state.activeSession.screen === 3 && !state.activeSession.awaitingNextRound) {
        resumeRoundTimer();
      }
    });
    document.getElementById("btn-confirm-leave-tab").addEventListener("click", () => {
      const nextTab = state.pendingTab || "hub";
      state.pendingTab = null;
      document.getElementById("modal-confirm-leave").classList.add("hidden");
      switchTab(nextTab, true);
    });

    window.addEventListener("hashchange", () => {
      if (window.location.hash === "#admin") switchTab("admin", false);
    });
  }

  function init() {
    bindGlobalModalsAndNav();

    const restored = restoreDraftIfAny();
    if (!restored) {
      state.activeSession = createEmptySession(deepPerfil);
    }

    if (window.location.hash === "#admin") {
      if (!state.adminUnlocked) {
        switchTab("jogo", true);
      }
      switchTab("admin", true);
      return;
    }

    if (deepPerfil === "dev") {
      applyBilateralChoice("dev");
      return;
    }
    if (deepPerfil === "investidor") {
      applyBilateralChoice("investidor");
      return;
    }
    if (deepPerfil === "jogador") {
      switchTab("jogo", true);
      return;
    }

    // Sem deep-link e sem rascunho ativo: exibe guia bilateral se ainda não visto
    switchTab("jogo", true);
    if (!restored && sessionStorage.getItem(STORAGE_KEYS.guideSeen) !== "1") {
      document.getElementById("modal-bilateral").classList.remove("hidden");
    }
  }

  init();
})();
