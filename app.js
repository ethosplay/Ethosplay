// ============================================================================
// EthosPlay v3.1 ("Editorial Indie Quente") — Engine SPA
// 1. Vitrine Humana de Jogos & Manifestos (Tela Inicial)
// 2. Jogo Piloto Visual 4x4 "Bairro Vivo"
// 3. Feedback Geral (Botão no topo) & Ponte Mediada Investidor <-> Estúdio
// 4. Painel da Equipe (#admin) compatível com Code.gs v3.1
// ============================================================================

(function () {
  "use strict";

  // --------------------------------------------------------------------------
  // 1. CONSTANTES CONFIGURÁVEIS (Edite manualmente se necessário)
  // --------------------------------------------------------------------------
  const WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbxdiu6YFXkxwARAV6n9iBGe-X3KzsK5Ps-w1P004ZHEl7Xl58rl8fNmG8iGqMKnJ29Xzg/exec";
  const APP_TOKEN = "ethosplay-v21"; // Deve bater exatamente com APP_TOKEN em Code.gs
  const ETHOSPLAY_WHATSAPP = "5511974619361"; // WhatsApp da curadoria EthosPlay para o botão pós-envio da Ponte
  const SHEETS_VIEW_URL = ""; // Link opcional da planilha Google Sheets exibido no #admin
  const ADMIN_PIN = "2026"; // Trava local anti-clique acidental em dispositivos compartilhados
  const MAX_HESITATION_SECONDS = 120; // Teto de winsorização por turno (segundos)
  const MIN_VALID_GAME_SECONDS = 10; // Abaixo disso marca amostraValida: false
  const SCHEMA_VERSION = "3.1";

  const STORAGE_KEYS = {
    field: "ethosplay_field_records_v31",
    hub: "ethosplay_hub_events_v31",
    starts: "ethosplay_session_starts_v31",
    generalFeedbacks: "ethosplay_general_feedbacks_v31",
    bridgeLocalCount: "ethosplay_bridge_count_v31",
    draft: "ethosplay_draft",
    summaryCache: "ethosplay_summary_cache_v31",
    adminUnlocked: "ethosplay_admin_unlocked_v31",
    guideSeen: "ethosplay_guide_seen_v31"
  };

  const DATA = window.ETHOS_DATA;
  const CFG = DATA.BAIRRO_CONFIG;

  // --------------------------------------------------------------------------
  // 2. ÍCONES SVG LIMPOS (Zero emojis como ícones de UI)
  // --------------------------------------------------------------------------
  const ICONS = {
    wallet: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>`,
    heart: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
    users: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    leaf: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
    spark: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/></svg>`,
    clock: `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    shield: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    copy: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`,
    share: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/></svg>`,
    bridge: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 18V8a8 8 0 0 1 16 0v10"/><path d="M2 14h20"/><path d="M8 14v4"/><path d="M16 14v4"/></svg>`,
    rioSvg: `<svg class="w-8 h-8 sm:w-9 sm:h-9" viewBox="0 0 36 36" fill="none"><rect x="3" y="3" width="30" height="30" rx="6" fill="#D4EAEF"/><path class="water-wave" d="M5 13C9 10 13 16 18 13C23 10 27 16 31 13" stroke="#2D7D90" stroke-width="2.4" stroke-linecap="round"/><path class="water-wave" d="M5 22C9 19 13 25 18 22C23 19 27 25 31 22" stroke="#2D7D90" stroke-width="2.4" stroke-linecap="round"/></svg>`
  };

  // --------------------------------------------------------------------------
  // 3. HELPERS DE SEGURANÇA, MOEDA, BASE64 UTF-8 E CÁLCULOS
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
    return "EP-" + Math.floor(1000 + Math.random() * 9000);
  }

  function encodeBase64Utf8(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function decodeBase64Utf8(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function calcNormalizedChange(prePct, posPct) {
    if (posPct >= prePct) {
      return prePct < 100 ? +(((posPct - prePct) / (100 - prePct)) * 100).toFixed(1) : null;
    }
    return prePct > 0 ? +(((posPct - prePct) / prePct) * 100).toFixed(1) : 0;
  }

  function classifyBairroArchetype(ar, bemEstar, comunidade, caixa) {
    if (ar >= 72 && bemEstar >= 72 && comunidade >= 60) return "Bairro-Jardim Sustentável";
    if (comunidade >= 72 && bemEstar >= 62) return "Vila Criativa & Acolhedora";
    if (ar < 45 || bemEstar < 45) return "Metrópole Cinza";
    if (caixa >= 500 || ar >= 50) return "Polo em Transição";
    return "Polo em Transição";
  }

  function describeBairroArchetype(archetype, sess) {
    if (archetype === "Bairro-Jardim Sustentável") {
      return `Seu bairro respira! Você combinou área verde, energia limpa e vida de rua fechando com Ar ${sess.ar}%, Bem-Estar ${sess.bemEstar}% e ${formatBRL(sess.caixa)} em caixa.`;
    }
    if (archetype === "Vila Criativa & Acolhedora") {
      return `As pessoas são o coração do seu mapa: padarias, casas e ciclovias criaram comunidade forte (${sess.comunidade}%) com ótimo convívio.`;
    }
    if (archetype === "Metrópole Cinza") {
      return `O dinheiro rápido dos galpões pesou no ar (${sess.ar}%) e no humor dos moradores (${sess.bemEstar}%). Que tal tentar outra combinação de vizinhança?`;
    }
    return `Você equilibrou caixa (${formatBRL(sess.caixa)}) e crescimento urbano, deixando o bairro pronto para dar o próximo salto sustentável.`;
  }

  function showToast(msg, tone) {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const colors = {
      success: "bg-forest text-paper border-forest",
      warning: "bg-ocre text-paper border-ocre",
      error: "bg-terracotta text-paper border-terracotta",
      info: "bg-ink text-paper border-ink"
    };
    const el = document.createElement("div");
    el.className = "pointer-events-auto px-4 py-2.5 rounded-2xl shadow-lg border text-xs font-semibold fade-in " + (colors[tone || "info"] || colors.info);
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3800);
  }

  // --------------------------------------------------------------------------
  // 4. ESTADO GLOBAL & PERSISTÊNCIA LOCAL
  // --------------------------------------------------------------------------
  const urlParams = new URLSearchParams(window.location.search);
  const deepPerfil = (urlParams.get("perfil") || "").toLowerCase();
  const deepRef = (urlParams.get("ref") || "direto").slice(0, 40);

  const state = {
    activeTab: "hub", // Vitrine primeiro (conforme decisão A4)
    pendingTab: null,
    adminUnlocked: sessionStorage.getItem(STORAGE_KEYS.adminUnlocked) === "1",
    adminIncludeDemo: false,
    adminOnlyValid: true,
    hubFilterVibe: "Todos",
    hubFocusCuradoria: false,
    remoteSummary: null,
    remoteSourceStatus: "idle",
    fieldRecords: loadJsonArray(STORAGE_KEYS.field),
    hubEvents: loadJsonArray(STORAGE_KEYS.hub),
    sessionStarts: loadJsonArray(STORAGE_KEYS.starts),
    generalFeedbacks: loadJsonArray(STORAGE_KEYS.generalFeedbacks),
    bridgeLocalCount: Number(localStorage.getItem(STORAGE_KEYS.bridgeLocalCount) || 0),
    activeSession: null,
    timer: {
      turnoIdx: null,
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
      localStorage.setItem(STORAGE_KEYS.generalFeedbacks, JSON.stringify(state.generalFeedbacks));
      localStorage.setItem(STORAGE_KEYS.bridgeLocalCount, String(state.bridgeLocalCount));
    } catch (_e) {
      showToast("Armazenamento local cheio.", "warning");
    }
  }

  function createEmptyBairroSession(prefillProfile) {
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
      expectation: DATA.PRE_EXPECTATION_TAGS[0],
      aePre: 3,
      lgpdConsent: false,
      ref: deepRef,
      step: "intro", // intro | play | feedback | wrapped
      startSent: false,
      enviado: false,
      syncStatus: "pending",
      // Estado do Tabuleiro 4x4 ("Bairro Vivo")
      turno: 1,
      caixa: CFG.caixaInicial,
      rendaTurno: CFG.rendaBaseTurno + 120, // +2 casas iniciais (2 * 60)
      bemEstar: CFG.bemEstarInicial,
      ar: CFG.arInicial,
      comunidade: CFG.comunidadeInicial,
      grid: DATA.BAIRRO_INITIAL_GRID.slice(),
      selectedTile: "horta",
      hoveredCell: null,
      lastPlacedIdx: null,
      lastActionNote: "Escolha uma peça à direita e toque em qualquer terreno livre para começar!",
      eventBanner: null,
      houvePausa: false,
      usedGalpao: false,
      turnLogs: [],
      // Pós-jogo humano
      aePos: 4,
      vontadeJogos: 4,
      nps: null,
      feedback: "",
      finalRecord: null
    };
  }

  function saveDraft() {
    if (!state.activeSession || state.activeSession.step === "wrapped") return;
    try { sessionStorage.setItem(STORAGE_KEYS.draft, JSON.stringify(state.activeSession)); } catch (_e) {}
  }

  function clearDraft() {
    try { sessionStorage.removeItem(STORAGE_KEYS.draft); } catch (_e) {}
    const banner = document.getElementById("draft-banner");
    if (banner) banner.classList.add("hidden");
  }

  function restoreDraftIfAny() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEYS.draft);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.sessionId && Array.isArray(parsed.grid) && parsed.step && parsed.step !== "wrapped") {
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
  // 5. CRONÔMETRO FURTIVO POR TURNO (COM PAUSA EM VISIBILITYCHANGE)
  // --------------------------------------------------------------------------
  function startTurnTimer(turno) {
    state.timer.turnoIdx = turno;
    state.timer.accumulatedMs = 0;
    state.timer.startedAtMs = document.hidden ? null : performance.now();
    state.timer.paused = Boolean(document.hidden);
  }

  function pauseTurnTimer() {
    if (state.timer.turnoIdx === null || state.timer.paused) return;
    if (state.timer.startedAtMs !== null) {
      state.timer.accumulatedMs += performance.now() - state.timer.startedAtMs;
      state.timer.startedAtMs = null;
    }
    state.timer.paused = true;
    if (state.activeSession && state.activeSession.step === "play") {
      state.activeSession.houvePausa = true;
      saveDraft();
    }
  }

  function resumeTurnTimer() {
    if (state.timer.turnoIdx === null || !state.timer.paused) return;
    state.timer.startedAtMs = performance.now();
    state.timer.paused = false;
  }

  function stopTurnTimerSeconds() {
    if (state.timer.turnoIdx === null) return 0;
    if (!state.timer.paused && state.timer.startedAtMs !== null) {
      state.timer.accumulatedMs += performance.now() - state.timer.startedAtMs;
    }
    const sec = Math.min(MAX_HESITATION_SECONDS, Math.max(0.1, state.timer.accumulatedMs / 1000));
    state.timer.turnoIdx = null;
    state.timer.startedAtMs = null;
    state.timer.accumulatedMs = 0;
    state.timer.paused = false;
    return Number(sec.toFixed(1));
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pauseTurnTimer();
    else if (state.activeTab === "jogo" && state.activeSession && state.activeSession.step === "play") resumeTurnTimer();
  });

  // --------------------------------------------------------------------------
  // 6. SINCRONIZAÇÃO WEBHOOK (POST COM RETRY + GET CACHE 60s)
  // --------------------------------------------------------------------------
  function invalidateSummaryCache() {
    try { sessionStorage.removeItem(STORAGE_KEYS.summaryCache); } catch (_e) {}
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
      return (json && json.ok === true) ? { ok: true, data: json } : { ok: false, error: (json && json.error) || "invalid_json" };
    } finally {
      clearTimeout(timerId);
    }
  }

  async function postToWebhook(payload) {
    if (!WEBHOOK_URL || !WEBHOOK_URL.trim()) return { ok: false, reason: "no_webhook" };
    const enriched = Object.assign({}, payload, { appToken: APP_TOKEN, schemaVersion: SCHEMA_VERSION });
    try {
      const first = await postOnceWithTimeout(enriched, 12000);
      if (first.ok) return first;
    } catch (_e) {
      // Retry idempotente após 2s
    }
    await new Promise((resolve) => setTimeout(resolve, 2000));
    try {
      return await postOnceWithTimeout(enriched, 12000);
    } catch (err2) {
      return { ok: false, reason: String(err2) };
    }
  }

  async function fetchRemoteSummary(forceRefresh) {
    if (!WEBHOOK_URL || !WEBHOOK_URL.trim()) { state.remoteSourceStatus = "idle"; return null; }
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
      } catch (_e) {}
    }
    state.remoteSourceStatus = "loading";
    const sep = WEBHOOK_URL.includes("?") ? "&" : "?";
    const controller = new AbortController();
    const timerId = setTimeout(() => controller.abort(), 10000);
    try {
      const res = await fetch(WEBHOOK_URL + sep + "action=summary", { method: "GET", redirect: "follow", signal: controller.signal });
      if (!res.ok) throw new Error("http_" + res.status);
      const json = await res.json();
      if (!json || json.ok !== true) throw new Error("invalid_summary");
      state.remoteSummary = json;
      state.remoteSourceStatus = "ok";
      try { sessionStorage.setItem(STORAGE_KEYS.summaryCache, JSON.stringify({ savedAt: Date.now(), data: json })); } catch (_e) {}
      return json;
    } catch (_err) {
      state.remoteSourceStatus = "error";
      return null;
    } finally {
      clearTimeout(timerId);
    }
  }

  // --------------------------------------------------------------------------
  // 7. MÉTRICAS CONSOLIDADAS (PÚBLICO HUMANO + #ADMIN TÉCNICO)
  // --------------------------------------------------------------------------
  function computeLocalMetrics(includeDemo, onlyValid) {
    const originsAllowed = includeDemo ? ["REAL", "DEMO"] : ["REAL"];
    const allCampo = state.fieldRecords.filter((r) => originsAllowed.includes(r.origem));
    const campo = onlyValid ? allCampo.filter((r) => r.amostraValida !== false) : allCampo;
    const startsCount = state.sessionStarts.filter((s) => originsAllowed.includes(s.origem)).length;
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
    const denom = Math.max(startsCount, nTotal);
    const completionPct = denom > 0 ? +Math.min(100, (nTotal / denom) * 100).toFixed(1) : 0;
    const npsScore = nNps ? Math.round(((prom - detr) / nNps) * 100) : null;

    let capitalMobilizado = 0, talentosCount = 0, receitaB2B = 0, curadoriaCount = 0;
    const desafiosMap = {};
    hub.forEach((ev) => {
      if (ev.subtipo === "aporte") capitalMobilizado = roundBRL(capitalMobilizado + Number(ev.valor || 0));
      if (ev.subtipo === "talento") { talentosCount++; receitaB2B = roundBRL(receitaB2B + Number(ev.valor || 0)); }
      if (ev.subtipo === "curadoria") {
        curadoriaCount++;
        if (ev.gargalo) desafiosMap[ev.gargalo] = (desafiosMap[ev.gargalo] || 0) + 1;
      }
    });

    return {
      nTotal, nValidos, sessoesIniciadas: denom, pauseCount,
      pi4060: { meanPre, meanPos, deltaPP: +(meanPos - meanPre).toFixed(1), normChangePct, aeDeltaMedio: nValidos ? +(sumAeDelta / nValidos).toFixed(2) : 0 },
      oi6213: { taxaConclusaoPct: completionPct, tempoMedioHesitacaoS: nValidos ? +(sumTempo / nValidos).toFixed(1) : 0 },
      nps: { score: npsScore, validResponses: nNps, promotores: prom, neutros: neut, detratores: detr },
      hub: { fp1648Capital: capitalMobilizado, originationFee5Pct: roundBRL(capitalMobilizado * 0.05), pi1985Talentos: talentosCount, receitaB2B, curadoriaCount, desafiosMap },
      rows: allCampo,
      generalFeedbackCount: state.generalFeedbacks.length,
      bridgeLocalCount: state.bridgeLocalCount
    };
  }

  function resolveHumanCommunityPulse() {
    const localReal = computeLocalMetrics(false, true);
    if (state.remoteSummary && state.remoteSummary.ok) {
      const cap = Math.max(state.remoteSummary.hub.fp1648Capital || 0, localReal.hub.fp1648Capital);
      return {
        jogadores: state.remoteSummary.nValidosReal || 0,
        conclusaoPct: state.remoteSummary.oi6213.taxaConclusaoPct || 0,
        aprovacaoPositivaPct: state.remoteSummary.nps.validResponses > 0
          ? Math.round(((state.remoteSummary.nps.promotores + state.remoteSummary.nps.neutros) / state.remoteSummary.nps.validResponses) * 100)
          : null,
        apoioComunitario: cap
      };
    }
    return {
      jogadores: localReal.nValidos,
      conclusaoPct: localReal.oi6213.taxaConclusaoPct,
      aprovacaoPositivaPct: localReal.nps.validResponses > 0
        ? Math.round(((localReal.nps.promotores + localReal.nps.neutros) / localReal.nps.validResponses) * 100)
        : null,
      apoioComunitario: localReal.hub.fp1648Capital
    };
  }

  // --------------------------------------------------------------------------
  // 8. NAVEGAÇÃO & MODAIS GLOBAIS
  // --------------------------------------------------------------------------
  function updateNavHighlight() {
    const btnHub = document.getElementById("nav-tab-hub");
    const btnJogo = document.getElementById("nav-tab-jogo");
    const base = "inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ";
    btnHub.className = base + (state.activeTab === "hub" ? "bg-ink text-paper shadow-xs" : "text-muted hover:text-ink");
    btnJogo.className = base + (state.activeTab === "jogo" ? "bg-ink text-paper shadow-xs" : "text-muted hover:text-ink");
  }

  function isMidGameActive() {
    return state.activeTab === "jogo" && state.activeSession && state.activeSession.step === "play";
  }

  function switchTab(targetTab, bypassGuard) {
    if (!bypassGuard && targetTab !== state.activeTab && isMidGameActive()) {
      state.pendingTab = targetTab;
      document.getElementById("modal-confirm-leave").classList.remove("hidden");
      return;
    }

    if (state.activeTab === "jogo" && targetTab !== "jogo") pauseTurnTimer();

    if (targetTab === "admin" && !state.adminUnlocked) {
      document.getElementById("pin-error").classList.add("hidden");
      document.getElementById("input-admin-pin").value = "";
      document.getElementById("modal-pin").classList.remove("hidden");
      setTimeout(() => document.getElementById("input-admin-pin").focus(), 50);
      return;
    }

    state.activeTab = targetTab;
    if (targetTab !== "admin" && window.location.hash === "#admin") {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }

    document.getElementById("view-hub").classList.toggle("hidden", targetTab !== "hub");
    document.getElementById("view-jogo").classList.toggle("hidden", targetTab !== "jogo");
    document.getElementById("view-admin").classList.toggle("hidden", targetTab !== "admin");

    updateNavHighlight();
    renderCurrentView();

    if (targetTab === "hub" || targetTab === "admin") {
      fetchRemoteSummary(false).then((res) => {
        if (res && (state.activeTab === "hub" || state.activeTab === "admin")) renderCurrentView();
      });
    }
  }

  function renderCurrentView() {
    if (state.activeTab === "hub") renderHub();
    else if (state.activeTab === "jogo") renderJogo();
    else if (state.activeTab === "admin") renderAdmin();
  }

  function closeBilateralModal() {
    document.getElementById("modal-bilateral").classList.add("hidden");
    try { sessionStorage.setItem(STORAGE_KEYS.guideSeen, "1"); } catch (_e) {}
  }

  function applyBilateralChoice(perfilKey) {
    closeBilateralModal();
    if (perfilKey === "jogador") {
      if (!state.activeSession) state.activeSession = createEmptyBairroSession("jogador");
      else state.activeSession.perfil = "Estudante/Jogador";
      state.hubFocusCuradoria = false;
      switchTab("jogo", true);
    } else if (perfilKey === "dev") {
      state.hubFocusCuradoria = true;
      switchTab("hub", true);
      setTimeout(() => {
        const el = document.getElementById("hub-curadoria-section");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
    } else {
      state.hubFocusCuradoria = false;
      switchTab("hub", true);
    }
  }

  // --------------------------------------------------------------------------
  // 9. ENGINE DO JOGO VISUAL 4x4 "BAIRRO VIVO" (SIMULAÇÃO + SINERGIAS)
  // --------------------------------------------------------------------------
  function getNeighbors(idx) {
    const row = Math.floor(idx / 4);
    const col = idx % 4;
    const list = [];
    if (row > 0) list.push((row - 1) * 4 + col);
    if (row < 3) list.push((row + 1) * 4 + col);
    if (col > 0) list.push(row * 4 + (col - 1));
    if (col < 3) list.push(row * 4 + (col + 1));
    return list;
  }

  function calculatePlacementPreview(grid, cellIdx, tileId) {
    const tile = DATA.BAIRRO_TILES[tileId];
    if (!tile || grid[cellIdx] !== "vazio") return null;

    const neighbors = getNeighbors(cellIdx).map((ni) => grid[ni]);
    let ar = tile.base.ar;
    let bemEstar = tile.base.bemEstar;
    let comunidade = tile.base.comunidade;
    let rendaExtra = 0;
    const motivos = [];

    if (tileId === "horta") {
      const casas = neighbors.filter((n) => n === "casa").length;
      const temRio = neighbors.includes("rio");
      const galpoes = neighbors.filter((n) => n === "galpao").length;
      if (casas > 0) { bemEstar += casas * 8; motivos.push(`+${casas * 8} Bem-Estar perto de Casas`); }
      if (temRio) { ar += 8; motivos.push("+8 Ar puro na margem do Rio"); }
      if (galpoes > 0) { ar += galpoes * 6; motivos.push("Filtra parte da fumaça do Galpão"); }
    } else if (tileId === "casa") {
      const boas = neighbors.filter((n) => n === "horta" || n === "padaria" || n === "ciclovia").length;
      const galpoes = neighbors.filter((n) => n === "galpao").length;
      if (boas > 0) { bemEstar += boas * 8; motivos.push(`+${boas * 8} Bem-Estar com vizinhança boa`); }
      if (galpoes > 0) { bemEstar -= galpoes * 10; motivos.push(`-${galpoes * 10} Bem-Estar perto de Galpão`); }
    } else if (tileId === "padaria") {
      const casas = neighbors.filter((n) => n === "casa").length;
      if (casas > 0) {
        rendaExtra += casas * 40;
        comunidade += casas * 6;
        motivos.push(`+R$ ${casas * 40}/turno com freguesia vizinha`);
      }
    } else if (tileId === "solar") {
      const construidos = neighbors.filter((n) => n !== "vazio" && n !== "rio").length;
      if (construidos > 0) {
        ar += construidos * 5;
        rendaExtra += construidos * 30;
        motivos.push(`+R$ ${construidos * 30}/turno abastecendo vizinhos`);
      }
    } else if (tileId === "ciclovia") {
      const temCasa = neighbors.includes("casa");
      const temDestino = neighbors.includes("padaria") || neighbors.includes("horta");
      if (temCasa && temDestino) {
        comunidade += 10;
        bemEstar += 6;
        motivos.push("Ligou moradia ao comércio/parque!");
      }
    } else if (tileId === "galpao") {
      const sensiveis = neighbors.filter((n) => n === "casa" || n === "horta").length;
      if (sensiveis > 0) {
        bemEstar -= sensiveis * 8;
        motivos.push(`-${sensiveis * 8} Bem-Estar por barulho e fumaça`);
      }
    }

    return {
      custo: tile.custo,
      rendaAdicional: tile.rendaTurno + rendaExtra,
      ar,
      bemEstar,
      comunidade,
      motivo: motivos.length ? motivos[0] : tile.dicaCurta
    };
  }

  function applyTurnAdvance(sess, tileId, cellIdx, preview) {
    const elapsedSec = stopTurnTimerSeconds();
    const row = Math.floor(cellIdx / 4);
    const col = cellIdx % 4;

    if (tileId === "passar") {
      sess.caixa = roundBRL(sess.caixa + sess.rendaTurno);
      sess.lastPlacedIdx = null;
      sess.lastActionNote = `Turno ${sess.turno}: você guardou a renda da cidade (+${formatBRL(sess.rendaTurno)}).`;
      sess.turnLogs.push({ turno: sess.turno, action: `T${sess.turno}:pass`, seconds: elapsedSec });
    } else {
      const tile = DATA.BAIRRO_TILES[tileId];
      if (!tile || sess.caixa < tile.custo) return;

      sess.grid[cellIdx] = tileId;
      sess.caixa = roundBRL(sess.caixa - tile.custo);
      sess.rendaTurno = roundBRL(sess.rendaTurno + preview.rendaAdicional);
      sess.ar = clamp(sess.ar + preview.ar, 0, 100);
      sess.bemEstar = clamp(sess.bemEstar + preview.bemEstar, 0, 100);
      sess.comunidade = clamp(sess.comunidade + preview.comunidade, 0, 100);
      if (tileId === "galpao") sess.usedGalpao = true;

      // Recebe renda mensal do bairro após construir
      sess.caixa = roundBRL(sess.caixa + sess.rendaTurno);
      sess.lastPlacedIdx = cellIdx;
      sess.lastActionNote = `${tile.nome} construída! ${preview.motivo}. (+${formatBRL(sess.rendaTurno)} de renda do bairro)`;
      sess.turnLogs.push({ turno: sess.turno, action: `T${sess.turno}:${tileId.slice(0, 3)}@${row}${col}`, seconds: elapsedSec });
    }

    // Eventos climáticos e comunitários no meio do jogo (Turno 4 e Turno 7)
    sess.eventBanner = null;
    if (sess.turno === 4) {
      const hortas = sess.grid.filter((x) => x === "horta").length;
      if (hortas >= 2) {
        sess.bemEstar = clamp(sess.bemEstar + 8, 0, 100);
        sess.eventBanner = { tipo: "bom", titulo: DATA.BAIRRO_EVENTS[4].titulo, texto: DATA.BAIRRO_EVENTS[4].descricaoComVerde };
      } else {
        sess.bemEstar = clamp(sess.bemEstar - 8, 0, 100);
        sess.caixa = Math.max(0, roundBRL(sess.caixa - 60));
        sess.eventBanner = { tipo: "alerta", titulo: DATA.BAIRRO_EVENTS[4].titulo, texto: DATA.BAIRRO_EVENTS[4].descricaoSemVerde };
      }
    } else if (sess.turno === 7) {
      const streetCount = sess.grid.filter((x) => x === "padaria" || x === "ciclovia" || x === "horta").length;
      if (streetCount >= 3) {
        sess.caixa = roundBRL(sess.caixa + 100);
        sess.comunidade = clamp(sess.comunidade + 8, 0, 100);
        sess.eventBanner = { tipo: "bom", titulo: DATA.BAIRRO_EVENTS[7].titulo, texto: DATA.BAIRRO_EVENTS[7].descricaoBoa };
      } else {
        sess.caixa = roundBRL(sess.caixa + 30);
        sess.eventBanner = { tipo: "neutro", titulo: DATA.BAIRRO_EVENTS[7].titulo, texto: DATA.BAIRRO_EVENTS[7].descricaoMista };
      }
    }

    const emptyLeft = sess.grid.filter((x) => x === "vazio").length;
    if (sess.turno >= CFG.totalTurnos || emptyLeft === 0) {
      sess.step = "feedback";
      saveDraft();
      renderJogo();
    } else {
      sess.turno += 1;
      saveDraft();
      renderJogo();
      startTurnTimer(sess.turno);
    }
  }

  function finalizeBairroAndSubmit() {
    const sess = state.activeSession;
    if (!sess || sess.enviado) return;

    const prePct = clamp(Math.round(Number(sess.aePre || 3) * 20), 0, 100);
    const posPct = clamp(Math.round(((Number(sess.aePos || 3) + Number(sess.vontadeJogos || 3)) / 10) * 100), 0, 100);
    const deltaPP = +(posPct - prePct).toFixed(1);
    const normChangePct = calcNormalizedChange(prePct, posPct);
    const aeDelta = +(Number(sess.aePos) - Number(sess.aePre)).toFixed(2);

    const logs = sess.turnLogs;
    const tempoTotalRodadas = +logs.reduce((acc, item) => acc + Number(item.seconds || 0), 0).toFixed(1);
    const tempoMedioS = logs.length ? +(Math.min(120, tempoTotalRodadas / logs.length)).toFixed(1) : 0;
    let slowest = logs[0] || { turno: 1, seconds: 0 };
    logs.forEach((l) => { if (l.seconds > slowest.seconds) slowest = l; });

    const rodadaMaisLenta = ("T" + slowest.turno + " (" + slowest.seconds + "s)").slice(0, 12);
    const trilha = logs.map((l) => l.action).join("|").slice(0, 60);
    const perfilEconomico = classifyBairroArchetype(sess.ar, sess.bemEstar, sess.comunidade, sess.caixa).slice(0, 40);
    const amostraValida = tempoTotalRodadas >= MIN_VALID_GAME_SECONDS;
    const feedbackPayload = (`[Exp: ${sess.expectation}] ` + (sess.feedback || "").trim()).trim().slice(0, 500);

    const record = {
      sessionId: sess.sessionId,
      timestamp: new Date().toISOString(),
      codigo: sess.codigo,
      apelido: sess.faixaEtaria === "<18" ? "" : (sess.apelido || "").trim().slice(0, 40),
      perfil: sess.perfil,
      faixaEtaria: sess.faixaEtaria,
      ref: sess.ref,
      prePct, posPct, deltaPP, normChangePct,
      aePre: Number(sess.aePre),
      aePos: Number(sess.aePos),
      aeDelta,
      tempoMedioS,
      tempoTotalRodadas,
      rodadaMaisLenta,
      houvePausa: Boolean(sess.houvePausa),
      amostraValida,
      trilha,
      betOutcome: sess.usedGalpao ? "com_galpao" : "sem_galpao",
      perfilEconomico,
      nps: Number(sess.nps),
      feedback: feedbackPayload,
      origem: "REAL",
      enviado: false
    };

    if (!state.fieldRecords.some((r) => r.sessionId === record.sessionId)) {
      state.fieldRecords.push(record);
      saveLocalData();
    }

    sess.finalRecord = record;
    sess.step = "wrapped";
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
          showToast("Seu bairro e retorno foram salvos!", "success");
        } else {
          sess.syncStatus = "error";
          showToast("Salvo no navegador (use 'Copiar recibo' se offline).", "warning");
        }
        if (state.activeTab === "jogo" && state.activeSession && state.activeSession.step === "wrapped") renderJogo();
      });
    }
  }

  function renderBoardGridHtml(grid, interactive, selectedTile, lastPlacedIdx, hoveredCell) {
    return `
      <div class="grid grid-cols-4 gap-2 sm:gap-2.5">
        ${grid.map((cell, idx) => {
          const isNew = lastPlacedIdx === idx;
          if (cell === "rio") {
            return `
              <div class="aspect-square rounded-2xl border border-[#2D7D90]/35 bg-[#D4EAEF] flex flex-col items-center justify-center p-1 select-none" title="Rio do Bairro">
                ${ICONS.rioSvg}
                <span class="text-[9px] font-bold text-[#1D5766] mt-0.5 hidden sm:block">Rio</span>
              </div>
            `;
          }
          if (cell === "vazio") {
            const isHover = hoveredCell === idx;
            return `
              <button type="button" ${interactive ? `data-build-cell="${idx}"` : "disabled"}
                class="aspect-square rounded-2xl border-2 border-dashed transition flex flex-col items-center justify-center p-1 ${interactive ? (isHover ? "border-terracotta bg-terracotta/10 scale-[1.03] cursor-pointer" : "border-forest/25 bg-[#F4EFE3] hover:border-terracotta hover:bg-terracotta/8 cursor-pointer") : "border-ink/10 bg-[#F4EFE3] opacity-80"}">
                <span class="w-2.5 h-2.5 rounded-full bg-forest/25"></span>
                <span class="text-[9px] font-semibold text-muted mt-1 hidden sm:block">${interactive ? "Construir" : "Livre"}</span>
              </button>
            `;
          }
          const tile = DATA.BAIRRO_TILES[cell];
          return `
            <div class="aspect-square rounded-2xl border ${tile ? tile.corTile : "bg-white border-ink/15"} ${isNew ? "tile-pop ring-2 ring-terracotta/50" : ""} flex flex-col items-center justify-center p-1 select-none shadow-xs" title="${escapeHtml(tile ? tile.nome : "")}">
              ${tile ? tile.svg : ""}
              <span class="text-[9px] font-bold text-ink mt-0.5 truncate max-w-full px-0.5 hidden sm:block">${escapeHtml(tile ? tile.nome.split(" ")[0] : "")}</span>
            </div>
          `;
        }).join("")}
      </div>
    `;
  }

  function renderJogo() {
    const container = document.getElementById("view-jogo");
    if (!state.activeSession) state.activeSession = createEmptyBairroSession(deepPerfil);
    const sess = state.activeSession;

    // 1. ENTRADA RÁPIDA + PRÉVIA DO TABULEIRO
    if (sess.step === "intro") {
      const isMinor = sess.faixaEtaria === "<18";
      container.innerHTML = `
        <div class="grid lg:grid-cols-12 gap-6 items-start">
          <div class="lg:col-span-5 space-y-4">
            <div class="card-editorial rounded-3xl overflow-hidden">
              <div class="relative aspect-video bg-sand">
                <img src="./cover-bairro-vivo.png" alt="Ilustração do jogo Bairro Vivo" class="w-full h-full object-cover" />
                <span class="absolute top-3 left-3 px-3 py-1 rounded-full bg-paper/95 text-ink text-[11px] font-bold border border-ink/10 shadow-xs">
                  Tabuleiro Interativo • ~2 min
                </span>
              </div>
              <div class="p-5">
                <div class="text-[11px] font-bold uppercase tracking-widest text-terracotta mb-1">Piloto Jogável EthosPlay</div>
                <h1 class="font-display text-2xl sm:text-3xl font-bold text-ink leading-tight mb-2">Bairro Vivo</h1>
                <p class="text-sm text-muted leading-relaxed mb-3">
                  Você recebeu 16 quadras para transformar em 8 turnos. Coloque hortas perto de casas, conecte ciclovias, gere energia solar ou encare a tentação de um galpão rápido que dá dinheiro na hora — mas solta fumaça na vizinhança!
                </p>
                <div class="p-3 rounded-2xl bg-sand/60 border border-ink/10">
                  <div class="text-[10px] font-bold uppercase tracking-wider text-muted mb-2">Prévia do seu terreno inicial</div>
                  ${renderBoardGridHtml(DATA.BAIRRO_INITIAL_GRID, false, null, null, null)}
                </div>
              </div>
            </div>
          </div>

          <div class="lg:col-span-7 card-editorial rounded-3xl p-5 sm:p-7">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
              <span class="inline-flex items-center gap-1.5 text-xs font-semibold text-forest bg-forest/10 px-3 py-1 rounded-full">
                ${ICONS.shield} <span>100% anônimo • Código ${escapeHtml(sess.codigo)}</span>
              </span>
              <span class="inline-flex items-center gap-1 text-xs text-muted">${ICONS.clock} <span>8 turnos rápidos</span></span>
            </div>

            <form id="form-intro-bairro" class="space-y-4">
              <div>
                <span class="block text-xs font-bold text-ink mb-2">Quem está construindo agora?</span>
                <div class="flex flex-wrap gap-2">
                  ${["Estudante/Jogador", "Desenvolvedor/Estúdio", "Investidor/Mentor", "Outro"].map((p) => `
                    <button type="button" data-intro-perfil="${p}"
                      class="px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition ${sess.perfil === p ? "border-ink bg-ink text-paper" : "border-ink/15 bg-white text-muted hover:text-ink"}">
                      ${p}
                    </button>
                  `).join("")}
                </div>
              </div>

              <div class="grid sm:grid-cols-2 gap-3">
                <div>
                  <span class="block text-xs font-bold text-ink mb-1.5">Faixa etária (LGPD)</span>
                  <div class="grid grid-cols-2 gap-2">
                    <button type="button" data-age="18+" class="py-2 px-3 rounded-xl border text-xs font-semibold cursor-pointer ${!isMinor ? "border-ink bg-ink text-paper" : "border-ink/15 bg-white text-muted"}">18+ anos</button>
                    <button type="button" data-age="<18" class="py-2 px-3 rounded-xl border text-xs font-semibold cursor-pointer ${isMinor ? "border-ink bg-ink text-paper" : "border-ink/15 bg-white text-muted"}">Menor de 18</button>
                  </div>
                </div>
                ${isMinor ? `
                  <div class="p-2.5 rounded-xl bg-ocre/10 border border-ocre/30 text-[11px] text-ink flex items-center">
                    Modo 100% anônimo ativo para menores de 18 anos.
                  </div>
                ` : `
                  <div>
                    <label class="block text-xs font-bold text-ink mb-1.5" for="intro-apelido">Apelido ou turma (opcional)</label>
                    <input id="intro-apelido" type="text" maxlength="40" value="${escapeHtml(sess.apelido)}" placeholder="Ex.: Turma B / Visitante"
                      class="w-full px-3 py-2 bg-paper/50 border border-ink/15 rounded-xl text-xs focus:ring-2 focus:ring-terracotta focus:outline-none" />
                  </div>
                `}
              </div>

              <div>
                <span class="block text-xs font-bold text-ink mb-1.5">O que você espera deste piloto antes de começar?</span>
                <div class="flex flex-wrap gap-2">
                  ${DATA.PRE_EXPECTATION_TAGS.map((tag) => `
                    <button type="button" data-exp="${escapeHtml(tag)}"
                      class="px-3 py-1.5 rounded-full border text-xs font-medium cursor-pointer transition ${sess.expectation === tag ? "border-terracotta bg-terracotta text-paper" : "border-ink/15 bg-white text-muted hover:border-ink/40"}">
                      ${escapeHtml(tag)}
                    </button>
                  `).join("")}
                </div>
              </div>

              <div>
                <span class="block text-xs font-bold text-ink mb-1.5">Antes do Play: quão animado(a) ou confiante você está para equilibrar economia e qualidade de vida na cidade?</span>
                <div class="grid grid-cols-5 gap-2">
                  ${[1, 2, 3, 4, 5].map((n) => `
                    <button type="button" data-pre-conf="${n}"
                      class="py-2 rounded-xl border text-xs font-bold cursor-pointer transition ${sess.aePre === n ? "border-forest bg-forest text-paper" : "border-ink/15 bg-white text-ink hover:border-forest"}">
                      ${n}
                    </button>
                  `).join("")}
                </div>
                <div class="flex justify-between text-[10px] text-muted mt-1">
                  <span>1 = Vai ser difícil</span>
                  <span>5 = Manda ver!</span>
                </div>
              </div>

              <label class="flex items-start gap-2.5 p-3 rounded-2xl bg-sand/60 border border-ink/10 cursor-pointer">
                <input id="intro-lgpd" type="checkbox" ${sess.lgpdConsent ? "checked" : ""} required class="mt-0.5 w-4 h-4 accent-terracotta" />
                <span class="text-xs text-muted leading-relaxed">
                  Topa participar de forma anônima? Suas jogadas e feedback nos ajudam a melhorar o projeto (LGPD, sem dados pessoais).
                </span>
              </label>

              <button type="submit" class="w-full py-3.5 rounded-2xl bg-terracotta hover:bg-terracotta/90 text-paper font-bold text-sm sm:text-base btn-tactile cursor-pointer">
                Abrir Terreno — Começar Turno 1
              </button>
            </form>
          </div>
        </div>
      `;

      container.querySelectorAll("[data-intro-perfil]").forEach((b) => b.addEventListener("click", () => { sess.perfil = b.getAttribute("data-intro-perfil"); saveDraft(); renderJogo(); }));
      container.querySelectorAll("[data-age]").forEach((b) => b.addEventListener("click", () => {
        sess.faixaEtaria = b.getAttribute("data-age");
        if (sess.faixaEtaria === "<18") sess.apelido = "";
        saveDraft();
        renderJogo();
      }));
      container.querySelectorAll("[data-exp]").forEach((b) => b.addEventListener("click", () => { sess.expectation = b.getAttribute("data-exp"); saveDraft(); renderJogo(); }));
      container.querySelectorAll("[data-pre-conf]").forEach((b) => b.addEventListener("click", () => { sess.aePre = Number(b.getAttribute("data-pre-conf")); saveDraft(); renderJogo(); }));

      document.getElementById("form-intro-bairro").addEventListener("submit", (e) => {
        e.preventDefault();
        const apEl = document.getElementById("intro-apelido");
        sess.apelido = apEl ? apEl.value.trim().slice(0, 40) : "";
        sess.lgpdConsent = document.getElementById("intro-lgpd").checked;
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
          postToWebhook(startPayload);
        }

        sess.step = "play";
        sess.turno = 1;
        saveDraft();
        renderJogo();
        startTurnTimer(1);
      });
      return;
    }

    // 2. TABULEIRO INTERATIVO 4x4 ("BAIRRO VIVO")
    if (sess.step === "play") {
      if (state.timer.turnoIdx !== sess.turno) startTurnTimer(sess.turno);
      else if (state.timer.paused && !document.hidden) resumeTurnTimer();

      const skyTone = sess.ar >= 65
        ? "bg-[#E6F3EA] border-forest/25 text-forest"
        : (sess.ar >= 45 ? "bg-ocre/15 border-ocre/30 text-ink" : "bg-[#E3DDD5] border-ink/25 text-ink");
      const skyLabel = sess.ar >= 65
        ? "Céu limpo e passarinhos cantando"
        : (sess.ar >= 45 ? "Ar moderado — pede mais verde" : "Neblina de fumaça no bairro!");

      const selectedTileDef = DATA.BAIRRO_TILES[sess.selectedTile];
      const hoverPreview = (sess.hoveredCell !== null && sess.grid[sess.hoveredCell] === "vazio")
        ? calculatePlacementPreview(sess.grid, sess.hoveredCell, sess.selectedTile)
        : null;

      container.innerHTML = `
        <div class="space-y-4">
          <!-- Barra de Atmosfera & Turno -->
          <div class="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl border ${skyTone} text-xs font-semibold">
            <span class="inline-flex items-center gap-1.5">${ICONS.leaf} <span>${skyLabel}</span></span>
            <span class="font-mono">Turno ${sess.turno} de ${CFG.totalTurnos}</span>
          </div>

          <!-- 4 Medidores Vivos -->
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div class="card-editorial rounded-2xl p-3">
              <div class="flex items-center justify-between text-[11px] text-muted mb-1">
                <span class="inline-flex items-center gap-1 font-semibold">${ICONS.wallet}<span>Caixa</span></span>
                <span class="font-mono text-[10px] text-forest">+${formatBRL(sess.rendaTurno)}/t</span>
              </div>
              <div class="font-display text-xl font-bold text-ink">${formatBRL(sess.caixa)}</div>
            </div>
            <div class="card-editorial rounded-2xl p-3">
              <div class="flex items-center justify-between text-[11px] text-muted mb-1">
                <span class="inline-flex items-center gap-1 font-semibold">${ICONS.leaf}<span>Ar Puro</span></span>
                <span class="font-mono font-bold text-ink">${sess.ar}%</span>
              </div>
              <div class="w-full h-1.5 bg-sand rounded-full overflow-hidden"><div class="h-full ${sess.ar >= 50 ? "bg-forest" : "bg-terracotta"} transition-all" style="width:${sess.ar}%"></div></div>
            </div>
            <div class="card-editorial rounded-2xl p-3">
              <div class="flex items-center justify-between text-[11px] text-muted mb-1">
                <span class="inline-flex items-center gap-1 font-semibold">${ICONS.heart}<span>Bem-Estar</span></span>
                <span class="font-mono font-bold text-ink">${sess.bemEstar}%</span>
              </div>
              <div class="w-full h-1.5 bg-sand rounded-full overflow-hidden"><div class="h-full ${sess.bemEstar >= 50 ? "bg-ocre" : "bg-terracotta"} transition-all" style="width:${sess.bemEstar}%"></div></div>
            </div>
            <div class="card-editorial rounded-2xl p-3">
              <div class="flex items-center justify-between text-[11px] text-muted mb-1">
                <span class="inline-flex items-center gap-1 font-semibold">${ICONS.users}<span>Comunidade</span></span>
                <span class="font-mono font-bold text-ink">${sess.comunidade}%</span>
              </div>
              <div class="w-full h-1.5 bg-sand rounded-full overflow-hidden"><div class="h-full bg-plum transition-all" style="width:${sess.comunidade}%"></div></div>
            </div>
          </div>

          ${sess.eventBanner ? `
            <div class="p-3.5 rounded-2xl border ${sess.eventBanner.tipo === "alerta" ? "bg-terracotta/12 border-terracotta/35 text-ink" : "bg-forest/12 border-forest/30 text-ink"} text-xs fade-in">
              <strong class="block font-bold mb-0.5">${escapeHtml(sess.eventBanner.titulo)}</strong>
              <span class="text-muted">${escapeHtml(sess.eventBanner.texto)}</span>
            </div>
          ` : ""}

          <div class="grid lg:grid-cols-12 gap-5 items-start">
            <!-- Tabuleiro 4x4 -->
            <div class="lg:col-span-7 card-editorial rounded-3xl p-4 sm:p-5 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="text-xs font-bold text-ink">Mapa do seu Bairro (toque para construir)</span>
                <span class="text-[11px] font-semibold text-terracotta">Peça selecionada: ${escapeHtml(selectedTileDef.nome)}</span>
              </div>

              ${renderBoardGridHtml(sess.grid, true, sess.selectedTile, sess.lastPlacedIdx, sess.hoveredCell)}

              <!-- Feedback instantâneo / Prévia de sinergia -->
              <div class="p-3 rounded-2xl bg-sand/70 border border-ink/10 text-xs text-ink min-h-[48px] flex items-center justify-between gap-2">
                ${hoverPreview ? `
                  <span><strong>Prévia aqui:</strong> ${escapeHtml(hoverPreview.motivo)} (Ar ${hoverPreview.ar >= 0 ? "+" : ""}${hoverPreview.ar}, Bem-Estar ${hoverPreview.bemEstar >= 0 ? "+" : ""}${hoverPreview.bemEstar})</span>
                ` : `
                  <span>${escapeHtml(sess.lastActionNote)}</span>
                `}
              </div>
            </div>

            <!-- Paleta Tátil de Construção -->
            <div class="lg:col-span-5 card-editorial rounded-3xl p-4 sm:p-5 space-y-3">
              <div class="flex items-center justify-between">
                <h2 class="font-display text-lg font-bold text-ink">Escolha o que construir</h2>
                <button id="btn-pass-turn" type="button" class="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-sand hover:bg-sand/80 text-ink cursor-pointer">
                  Pular turno (+${formatBRL(sess.rendaTurno)})
                </button>
              </div>

              <div class="grid grid-cols-2 lg:grid-cols-1 gap-2">
                ${Object.values(DATA.BAIRRO_TILES).map((t) => {
                  const isSel = sess.selectedTile === t.id;
                  const canAfford = sess.caixa >= t.custo;
                  const costLabel = t.custo < 0 ? `+${formatBRL(Math.abs(t.custo))} agora` : formatBRL(t.custo);
                  return `
                    <button type="button" data-select-tile="${t.id}" ${!canAfford ? "disabled" : ""}
                      class="text-left p-2.5 sm:p-3 rounded-2xl border transition flex items-center gap-3 ${!canAfford ? "opacity-45 bg-sand/40 border-ink/10 cursor-not-allowed" : (isSel ? "border-2 border-ink bg-white ring-2 ring-terracotta/25 cursor-pointer" : t.corCard + " hover:border-ink/40 cursor-pointer")}">
                      <div class="shrink-0">${t.svg}</div>
                      <div class="min-w-0 flex-1">
                        <div class="flex items-center justify-between gap-1">
                          <span class="font-bold text-xs sm:text-sm text-ink truncate">${escapeHtml(t.nome)}</span>
                          <span class="font-mono text-[11px] font-bold ${t.custo < 0 ? "text-terracotta" : "text-forest"} shrink-0">${costLabel}</span>
                        </div>
                        <p class="text-[10px] sm:text-[11px] text-muted truncate mt-0.5">${escapeHtml(t.dicaCurta)}</p>
                      </div>
                    </button>
                  `;
                }).join("")}
              </div>
            </div>
          </div>
        </div>
      `;

      container.querySelectorAll("[data-select-tile]").forEach((btn) => {
        btn.addEventListener("click", () => {
          sess.selectedTile = btn.getAttribute("data-select-tile");
          saveDraft();
          renderJogo();
        });
      });

      container.querySelectorAll("[data-build-cell]").forEach((btn) => {
        const idx = Number(btn.getAttribute("data-build-cell"));
        btn.addEventListener("mouseenter", () => {
          if (sess.hoveredCell !== idx) {
            sess.hoveredCell = idx;
            const noteEl = container.querySelector(".min-h-\\[48px\\]");
            const prev = calculatePlacementPreview(sess.grid, idx, sess.selectedTile);
            if (noteEl && prev) {
              noteEl.innerHTML = `<span><strong>Prévia aqui:</strong> ${escapeHtml(prev.motivo)} (Ar ${prev.ar >= 0 ? "+" : ""}${prev.ar}, Bem-Estar ${prev.bemEstar >= 0 ? "+" : ""}${prev.bemEstar})</span>`;
            }
          }
        });
        btn.addEventListener("click", () => {
          const tile = DATA.BAIRRO_TILES[sess.selectedTile];
          if (!tile) return;
          if (sess.caixa < tile.custo) {
            showToast("Caixa insuficiente para esta peça! Escolha outra ou pule o turno.", "warning");
            return;
          }
          const preview = calculatePlacementPreview(sess.grid, idx, sess.selectedTile);
          if (!preview) return;
          sess.hoveredCell = null;
          applyTurnAdvance(sess, sess.selectedTile, idx, preview);
        });
      });

      document.getElementById("btn-pass-turn").addEventListener("click", () => {
        applyTurnAdvance(sess, "passar", 0, null);
      });
      return;
    }

    // 3. FEEDBACK RÁPIDO PÓS-JOGO
    if (sess.step === "feedback") {
      container.innerHTML = `
        <div class="max-w-xl mx-auto card-editorial rounded-3xl p-5 sm:p-7 space-y-5">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-widest text-forest">Fim dos 8 Turnos • Sua Opinião</span>
            <h2 class="font-display text-2xl font-bold text-ink mt-1">Curtiu construir seu Bairro Vivo?</h2>
            <p class="text-xs text-muted mt-1">Sem prova nem gabarito — só seu retorno sincero para ajudar a melhorar o jogo.</p>
          </div>

          <div>
            <label class="block text-xs font-bold text-ink mb-2">1. O jogo mudou ou reforçou sua percepção sobre equilibrar dinheiro rápido e bem-estar coletivo?</label>
            <div class="grid grid-cols-5 gap-2">
              ${[1, 2, 3, 4, 5].map((n) => `
                <button type="button" data-pos-ae="${n}"
                  class="py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${sess.aePos === n ? "bg-forest border-forest text-paper" : "bg-white border-ink/15 text-ink"}">${n}</button>
              `).join("")}
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-ink mb-2">2. Deu vontade de jogar mais jogos brasileiros desse estilo?</label>
            <div class="grid grid-cols-5 gap-2">
              ${[1, 2, 3, 4, 5].map((n) => `
                <button type="button" data-pos-vontade="${n}"
                  class="py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${sess.vontadeJogos === n ? "bg-terracotta border-terracotta text-paper" : "bg-white border-ink/15 text-ink"}">${n}</button>
              `).join("")}
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-ink mb-2">3. De 0 a 10, quanto você recomendaria o Bairro Vivo para um amigo?</label>
            <div class="grid grid-cols-6 sm:grid-cols-11 gap-1.5">
              ${Array.from({ length: 11 }, (_, i) => `
                <button type="button" data-nps="${i}"
                  class="py-2 rounded-xl border text-xs font-bold cursor-pointer ${sess.nps === i ? "bg-ink border-ink text-paper" : "bg-white border-ink/15 text-ink hover:border-ink/40"}">${i}</button>
              `).join("")}
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-ink mb-1.5" for="post-feedback-text">
              O que foi mais divertido ou o que você adicionaria nesse tabuleiro? (opcional)
            </label>
            <textarea id="post-feedback-text" rows="3" maxlength="460"
              placeholder="Escreva livremente... (sem dados pessoais)"
              class="w-full p-3 bg-paper/50 border border-ink/15 rounded-2xl text-sm focus:ring-2 focus:ring-terracotta focus:outline-none">${escapeHtml(sess.feedback)}</textarea>
          </div>

          <button id="btn-ver-wrapped" type="button" ${sess.nps === null ? "disabled" : ""}
            class="w-full py-3.5 rounded-2xl font-bold text-sm transition ${sess.nps === null ? "bg-sand text-muted cursor-not-allowed" : "bg-terracotta hover:bg-terracotta/90 text-paper btn-tactile cursor-pointer"}">
            ${sess.nps === null ? "Escolha uma nota de 0 a 10 acima para continuar" : "Ver Cartão Final do Meu Bairro →"}
          </button>
        </div>
      `;

      container.querySelectorAll("[data-pos-ae]").forEach((b) => b.addEventListener("click", () => { sess.aePos = Number(b.getAttribute("data-pos-ae")); saveDraft(); renderJogo(); }));
      container.querySelectorAll("[data-pos-vontade]").forEach((b) => b.addEventListener("click", () => { sess.vontadeJogos = Number(b.getAttribute("data-pos-vontade")); saveDraft(); renderJogo(); }));
      container.querySelectorAll("[data-nps]").forEach((b) => b.addEventListener("click", () => {
        sess.nps = Number(b.getAttribute("data-nps"));
        const fb = document.getElementById("post-feedback-text");
        if (fb) sess.feedback = fb.value;
        saveDraft();
        renderJogo();
      }));
      const fbEl = document.getElementById("post-feedback-text");
      if (fbEl) fbEl.addEventListener("input", () => { sess.feedback = fbEl.value.slice(0, 460); saveDraft(); });
      document.getElementById("btn-ver-wrapped").addEventListener("click", finalizeBairroAndSubmit);
      return;
    }

    // 4. WRAPPED FINAL COM MINIATURA DO BAIRRO CONSTRUÍDO
    if (sess.step === "wrapped" && sess.finalRecord) {
      const rec = sess.finalRecord;
      const archetype = rec.perfilEconomico;
      const storySummary = describeBairroArchetype(archetype, sess);
      const syncMsg = {
        synced: "Seu bairro e feedback chegaram para a equipe!",
        sending: "Enviando retorno...",
        error: "Salvo no seu aparelho (copie o recibo se precisar enviar).",
        local: "Salvo localmente neste navegador."
      }[sess.syncStatus] || "Salvo localmente.";

      const shareUrl = window.location.origin + window.location.pathname + "?perfil=jogador&ref=wrapped";
      const waMsg = encodeURIComponent(
        `Construí um "${archetype}" (Ar ${sess.ar}%, Bem-Estar ${sess.bemEstar}%) jogando "Bairro Vivo" no EthosPlay! Tenta montar o seu em 2 min: ${shareUrl}`
      );

      container.innerHTML = `
        <div class="max-w-xl mx-auto card-editorial rounded-3xl overflow-hidden">
          <div class="bg-ink text-paper p-6 sm:p-7">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span class="text-[11px] font-bold uppercase tracking-widest text-ocre">Cartão Final • Bairro Vivo</span>
              <span class="text-[11px] font-mono text-paper/70">${escapeHtml(rec.codigo)}</span>
            </div>
            <h2 class="font-display text-3xl font-bold text-paper mb-2">${escapeHtml(archetype)}</h2>
            <p class="text-sm text-paper/85 leading-relaxed">${escapeHtml(storySummary)}</p>
          </div>

          <div class="p-5 sm:p-7 space-y-5">
            <div>
              <div class="text-xs font-bold text-ink mb-2">O bairro que você deixou de pé:</div>
              ${renderBoardGridHtml(sess.grid, false, null, null, null)}
            </div>

            <div class="grid grid-cols-4 gap-2 text-center text-xs">
              <div class="p-2.5 rounded-xl bg-sand/60 border border-ink/10"><div class="text-[10px] text-muted">Caixa</div><div class="font-bold text-ink">${formatBRL(sess.caixa)}</div></div>
              <div class="p-2.5 rounded-xl bg-sand/60 border border-ink/10"><div class="text-[10px] text-muted">Ar Puro</div><div class="font-bold text-forest">${sess.ar}%</div></div>
              <div class="p-2.5 rounded-xl bg-sand/60 border border-ink/10"><div class="text-[10px] text-muted">Bem-Estar</div><div class="font-bold text-ink">${sess.bemEstar}%</div></div>
              <div class="p-2.5 rounded-xl bg-sand/60 border border-ink/10"><div class="text-[10px] text-muted">Comunidade</div><div class="font-bold text-plum">${sess.comunidade}%</div></div>
            </div>

            <div class="p-3 rounded-2xl bg-sand/70 border border-ink/10 text-xs text-muted flex flex-wrap items-center justify-between gap-2">
              <span>${escapeHtml(syncMsg)}</span>
              <span class="font-mono text-[11px]">${rec.tempoMedioS}s/turno</span>
            </div>

            <div class="grid sm:grid-cols-2 gap-2.5">
              <a href="https://wa.me/?text=${waMsg}" target="_blank" rel="noopener noreferrer"
                class="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-forest hover:bg-forest/90 text-paper font-bold text-sm btn-tactile">
                ${ICONS.share} <span>Compartilhar meu Bairro</span>
              </a>
              <button id="btn-goto-hub-final" type="button"
                class="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-terracotta hover:bg-terracotta/90 text-paper font-bold text-sm btn-tactile cursor-pointer">
                ${ICONS.spark} <span>Explorar Estúdios</span>
              </button>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-ink/10 text-xs">
              <button id="btn-play-again" type="button" class="font-semibold text-ink hover:text-terracotta underline cursor-pointer">
                Construir outro bairro
              </button>
              <button id="btn-copy-receipt" type="button" class="inline-flex items-center gap-1 text-muted hover:text-ink underline cursor-pointer">
                ${ICONS.copy} <span>Copiar recibo</span>
              </button>
            </div>
          </div>
        </div>
      `;

      document.getElementById("btn-goto-hub-final").addEventListener("click", () => switchTab("hub", true));
      document.getElementById("btn-play-again").addEventListener("click", () => {
        state.activeSession = createEmptyBairroSession(deepPerfil);
        renderJogo();
      });
      document.getElementById("btn-copy-receipt").addEventListener("click", async () => {
        const text = [
          "=== RECIBO ETHOSPLAY • BAIRRO VIVO ===",
          "Código: " + rec.codigo + " | Arquétipo: " + rec.perfilEconomico,
          "Nota: " + rec.nps + "/10",
          "<<<ETHOS-RECIBO:" + encodeBase64Utf8(JSON.stringify(rec)) + ">>>"
        ].join("\n");
        try {
          await navigator.clipboard.writeText(text);
          showToast("Recibo copiado!", "success");
        } catch (_e) {
          window.prompt("Copie o recibo abaixo:", text);
        }
      });
    }
  }

  // --------------------------------------------------------------------------
  // 10. CAMADA 2: VITRINE HUMANA DE JOGOS, MANIFESTOS & PONTE MEDIADA
  // --------------------------------------------------------------------------
  function openBridgeModal(defaultProjectId) {
    const select = document.getElementById("bridge-projeto");
    select.innerHTML = DATA.SHOWCASE_PROJECTS.map((p) =>
      `<option value="${escapeHtml(p.titulo)} (${escapeHtml(p.estudio.nome)})" ${p.id === defaultProjectId ? "selected" : ""}>${escapeHtml(p.titulo)} — ${escapeHtml(p.estudio.nome)}</option>`
    ).join("") + `<option value="Geral / Qualquer estúdio alinhado">Qualquer estúdio alinhado à minha tese</option>`;

    document.getElementById("form-bridge").classList.remove("hidden");
    document.getElementById("bridge-success-box").classList.add("hidden");
    document.getElementById("modal-bridge").classList.remove("hidden");
  }

  function openProjectStoryModal(projectId) {
    const proj = DATA.SHOWCASE_PROJECTS.find((p) => p.id === projectId);
    if (!proj) return;

    const pulse = resolveHumanCommunityPulse();
    const totalApoio = proj.isLive
      ? Math.min(proj.metaCaptacao, proj.apoioBaseCultural + pulse.apoioComunitario)
      : proj.apoioBaseCultural;
    const pct = Math.min(100, Math.round((totalApoio / proj.metaCaptacao) * 100));

    const body = document.getElementById("project-story-body");
    body.innerHTML = `
      <div class="relative aspect-video bg-sand">
        <img src="${escapeHtml(proj.cover)}" alt="Capa de ${escapeHtml(proj.titulo)}" class="w-full h-full object-cover" />
        <button id="btn-close-story-modal" type="button" aria-label="Fechar"
          class="absolute top-3 right-3 w-9 h-9 rounded-full bg-paper/95 text-ink font-bold text-xl flex items-center justify-center shadow cursor-pointer">&times;</button>
        <span class="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-ink/85 text-paper text-[11px] font-semibold">
          ${escapeHtml(proj.vibe)} • ${escapeHtml(proj.estagioHumano)}
        </span>
      </div>

      <div class="p-6 sm:p-7 space-y-5">
        <div>
          <div class="text-xs font-bold uppercase tracking-widest text-terracotta">${escapeHtml(proj.estudio.nome)} • ${escapeHtml(proj.estudio.cidade)}</div>
          <h2 class="font-display text-2xl sm:text-3xl font-bold text-ink mt-0.5">${escapeHtml(proj.titulo)}</h2>
          <p class="text-sm text-muted mt-2 leading-relaxed">${escapeHtml(proj.historia)}</p>
        </div>

        <div class="grid sm:grid-cols-2 gap-3 text-xs">
          <div class="p-4 rounded-2xl bg-sand/60 border border-ink/10">
            <div class="font-bold text-ink mb-1">O que você faz jogando</div>
            <p class="text-muted leading-relaxed">${escapeHtml(proj.oQueVoceFaz)}</p>
          </div>
          <div class="p-4 rounded-2xl bg-sand/60 border border-ink/10">
            <div class="font-bold text-ink mb-1">Por que esse mundo importa</div>
            <p class="text-muted leading-relaxed">${escapeHtml(proj.porqueImporta)}</p>
          </div>
        </div>

        <div class="p-5 rounded-2xl bg-white border border-ink/15 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="font-display text-lg font-bold text-ink">Manifesto do ${escapeHtml(proj.estudio.nome)}</h3>
            <span class="text-[11px] font-medium text-muted">Desde ${escapeHtml(proj.estudio.fundadoEm)}</span>
          </div>
          <blockquote class="text-sm italic text-ink/90 border-l-2 border-terracotta pl-3 leading-relaxed">
            "${escapeHtml(proj.estudio.manifesto)}"
          </blockquote>
          <div>
            <div class="text-xs font-bold text-ink mb-1.5">Valores que o estúdio defende:</div>
            <ul class="space-y-1 text-xs text-muted">
              ${proj.estudio.valores.map((v) => `<li class="flex items-start gap-2"><span class="text-forest font-bold">•</span><span>${escapeHtml(v)}</span></li>`).join("")}
            </ul>
          </div>
          <div class="p-3 rounded-xl bg-forest/10 border border-forest/20 text-xs text-ink">
            <div class="inline-flex items-center gap-1.5 font-bold text-forest mb-1">${ICONS.leaf} <span>Pegada ambiental &amp; cuidado com o mundo</span></div>
            <p class="text-muted leading-relaxed">${escapeHtml(proj.estudio.meioAmbiente)}</p>
          </div>
          <p class="text-xs text-muted"><strong>Cultura da equipe:</strong> ${escapeHtml(proj.estudio.culturaEquipe)}</p>
        </div>

        <div class="p-4 rounded-2xl bg-sand/70 border border-ink/10">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
            <span class="font-bold text-ink">Fôlego para completar esta produção</span>
            <span class="font-mono font-semibold text-forest">${formatBRL(totalApoio)} de ${formatBRL(proj.metaCaptacao)}</span>
          </div>
          <div class="w-full h-2.5 bg-ink/10 rounded-full overflow-hidden mb-2">
            <div class="h-full bg-forest rounded-full transition-all duration-300" style="width:${pct}%"></div>
          </div>
          <p class="text-[11px] text-muted">Combina editais culturais abertos com apoio direto mediado pelo EthosPlay — mantendo o estúdio 100% dono da obra.</p>
        </div>

        <div class="flex flex-wrap gap-2.5">
          ${proj.isLive ? `
            <button id="btn-story-play-piloto" type="button" class="flex-1 py-3 px-4 rounded-2xl bg-terracotta text-paper font-bold text-sm btn-tactile cursor-pointer">
              Jogar Bairro Vivo agora
            </button>
          ` : ""}
          <button id="btn-story-connect-bridge" type="button" class="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-forest text-paper font-bold text-sm btn-tactile cursor-pointer">
            ${ICONS.bridge} <span>Conectar com este Estúdio via EthosPlay</span>
          </button>
        </div>
      </div>
    `;

    document.getElementById("modal-project-story").classList.remove("hidden");
    document.getElementById("btn-close-story-modal").addEventListener("click", () => {
      document.getElementById("modal-project-story").classList.add("hidden");
    });

    const playBtn = document.getElementById("btn-story-play-piloto");
    if (playBtn) {
      playBtn.addEventListener("click", () => {
        document.getElementById("modal-project-story").classList.add("hidden");
        switchTab("jogo", true);
      });
    }
    document.getElementById("btn-story-connect-bridge").addEventListener("click", () => {
      document.getElementById("modal-project-story").classList.add("hidden");
      openBridgeModal(proj.id);
    });
  }

  function renderHub() {
    const container = document.getElementById("view-hub");
    const pulse = resolveHumanCommunityPulse();
    const localCuradorias = state.hubEvents.filter((h) => h.origem === "REAL" && h.subtipo === "curadoria");
    const vibes = ["Todos", "Cidade & Clima", "Natureza & Clima", "Saúde Mental", "Cidade & Trabalho"];
    const filtered = DATA.SHOWCASE_PROJECTS.filter((p) => state.hubFilterVibe === "Todos" || p.vibe === state.hubFilterVibe);

    container.innerHTML = `
      <div class="space-y-10">
        <!-- Hero de Entrada (Vitrine primeiro, com CTA grande para jogar Bairro Vivo) -->
        <section class="card-editorial rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-white via-paper to-sand/70">
          <div class="grid lg:grid-cols-12 gap-6 items-center">
            <div class="lg:col-span-7">
              <span class="text-[11px] font-bold uppercase tracking-widest text-terracotta">Vitrine de Jogos &amp; Estúdios Independentes</span>
              <h1 class="font-display text-2xl sm:text-4xl font-bold text-ink mt-1.5 mb-3 leading-tight">
                Jogos divertidos primeiro — e transformadores pela própria essência.
              </h1>
              <p class="text-sm sm:text-base text-muted leading-relaxed mb-5">
                Descubra os conceitos dos jogos, os valores de cada estúdio e como eles cuidam das pessoas e do meio ambiente. Quer testar nossa visão na prática ou apoiar um estúdio? Escolha abaixo:
              </p>
              <div class="flex flex-wrap gap-3">
                <button id="btn-hero-play-bairro" type="button" class="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-terracotta hover:bg-terracotta/90 text-paper font-bold text-sm btn-tactile cursor-pointer">
                  ${ICONS.spark} <span>Jogar Piloto: Bairro Vivo</span>
                </button>
                <button id="btn-hero-open-bridge" type="button" class="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-forest hover:bg-forest/90 text-paper font-bold text-sm btn-tactile cursor-pointer">
                  ${ICONS.bridge} <span>Sou Investidor — Conectar com Estúdio</span>
                </button>
              </div>
            </div>

            <!-- Pulso da Comunidade + Prévia Visual do Piloto -->
            <div class="lg:col-span-5 space-y-3">
              <div class="rounded-2xl overflow-hidden border border-ink/10 bg-sand relative aspect-video shadow-xs">
                <img src="./cover-bairro-vivo.png" alt="Capa Bairro Vivo" class="w-full h-full object-cover" />
                <span class="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-full bg-paper/95 text-ink text-[11px] font-bold">
                  Piloto Jogável: Bairro Vivo (4x4)
                </span>
              </div>
              <div class="grid grid-cols-3 gap-2 text-center">
                <div class="p-2.5 rounded-2xl bg-white border border-ink/10">
                  <div class="text-[10px] text-muted">Jogadores</div>
                  <div class="font-display text-lg font-bold text-ink">${pulse.jogadores}</div>
                </div>
                <div class="p-2.5 rounded-2xl bg-white border border-ink/10">
                  <div class="text-[10px] text-muted">Conclusão</div>
                  <div class="font-display text-lg font-bold text-forest">${pulse.conclusaoPct}%</div>
                </div>
                <div class="p-2.5 rounded-2xl bg-white border border-ink/10">
                  <div class="text-[10px] text-muted">Aprovação</div>
                  <div class="font-display text-lg font-bold text-terracotta">${pulse.aprovacaoPositivaPct === null ? "Ativa" : pulse.aprovacaoPositivaPct + "%"}</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        ${state.hubFocusCuradoria ? `
          <div class="p-4 rounded-2xl bg-forest/10 border border-forest/25 flex flex-wrap items-center justify-between gap-3 text-xs text-ink">
            <span><strong>Espaço para Estúdios:</strong> Role abaixo para cadastrar o conceito, o manifesto e o contato privado do responsável legal do seu estúdio.</span>
            <button id="btn-dev-try-game" type="button" class="px-3.5 py-2 rounded-xl bg-forest text-paper font-semibold cursor-pointer">Jogar Bairro Vivo</button>
          </div>
        ` : ""}

        <!-- Galeria de Jogos & Manifestos -->
        <section class="space-y-5">
          <div class="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 class="font-display text-2xl font-bold text-ink">Jogos &amp; Manifestos dos Estúdios</h2>
              <p class="text-xs text-muted mt-0.5">Explore o conceito de cada obra, o que cada estúdio defende e solicite contato mediado pelo EthosPlay.</p>
            </div>
            <div class="flex flex-wrap gap-1.5">
              ${vibes.map((v) => `
                <button type="button" data-filter-vibe="${escapeHtml(v)}"
                  class="px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${state.hubFilterVibe === v ? "bg-ink text-paper border-ink" : "bg-white text-muted border-ink/15 hover:text-ink"}">
                  ${escapeHtml(v)}
                </button>
              `).join("")}
            </div>
          </div>

          <div class="grid md:grid-cols-2 gap-5">
            ${filtered.map((proj) => `
              <article class="card-editorial rounded-3xl overflow-hidden flex flex-col justify-between group">
                <div>
                  <div class="relative aspect-video bg-sand overflow-hidden">
                    <img src="${escapeHtml(proj.cover)}" alt="Capa ilustrada de ${escapeHtml(proj.titulo)}"
                      class="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300" />
                    <div class="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      <span class="px-2.5 py-1 rounded-full text-[11px] font-bold ${proj.isLive ? "bg-terracotta text-paper" : "bg-paper/95 text-ink border border-ink/10"}">
                        ${escapeHtml(proj.estagioHumano)}
                      </span>
                      <span class="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-ink/80 text-paper">
                        ${escapeHtml(proj.vibe)}
                      </span>
                    </div>
                  </div>
                  <div class="p-5 sm:p-6">
                    <div class="text-xs font-semibold text-forest mb-1">${escapeHtml(proj.estudio.nome)} • ${escapeHtml(proj.estudio.cidade)}</div>
                    <h3 class="font-display text-xl sm:text-2xl font-bold text-ink mb-2">${escapeHtml(proj.titulo)}</h3>
                    <p class="text-sm text-muted leading-relaxed mb-3">${escapeHtml(proj.gancho)}</p>
                    <div class="p-3 rounded-2xl bg-sand/60 border border-ink/8 text-xs text-ink/90">
                      <span class="inline-flex items-center gap-1 font-bold text-forest mb-0.5">${ICONS.leaf} <span>Valores &amp; Meio Ambiente:</span></span>
                      <p class="text-muted">${escapeHtml(proj.estudio.meioAmbiente)}</p>
                    </div>
                  </div>
                </div>
                <div class="px-5 sm:px-6 pb-5 flex flex-wrap gap-2">
                  <button type="button" data-open-story="${escapeHtml(proj.id)}"
                    class="flex-1 py-2.5 px-3.5 rounded-xl bg-ink hover:bg-ink/90 text-paper text-xs sm:text-sm font-semibold transition cursor-pointer">
                    História &amp; Manifesto
                  </button>
                  <button type="button" data-open-bridge="${escapeHtml(proj.id)}"
                    class="inline-flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-xl bg-forest/12 hover:bg-forest/20 text-forest border border-forest/25 text-xs sm:text-sm font-bold transition cursor-pointer">
                    ${ICONS.bridge} <span>Conectar</span>
                  </button>
                  ${proj.isLive ? `
                    <button type="button" id="btn-card-play-bairro"
                      class="py-2.5 px-3.5 rounded-xl bg-terracotta hover:bg-terracotta/90 text-paper text-xs sm:text-sm font-semibold btn-tactile cursor-pointer">
                      Jogar
                    </button>
                  ` : ""}
                </div>
              </article>
            `).join("")}
          </div>
        </section>

        <!-- Inscrição de Estúdios (Conceito + Valores + Contato Privado do Responsável Legal) -->
        <section id="hub-curadoria-section" class="card-editorial rounded-3xl p-6 sm:p-8">
          <div class="max-w-2xl mb-5">
            <span class="text-[11px] font-bold uppercase tracking-widest text-forest">Para Estúdios &amp; Coletivos</span>
            <h2 class="font-display text-2xl font-bold text-ink mt-1">Cadastre seu jogo e abra ponte com apoiadores</h2>
            <p class="text-xs sm:text-sm text-muted mt-1 leading-relaxed">
              Apresente o conceito e os valores do seu estúdio. Os dados do responsável legal abaixo ficam protegidos em sigilo para que o EthosPlay possa mediar contatos com investidores interessados.
            </p>
          </div>

          <form id="form-curadoria" class="space-y-5">
            <div class="grid sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-ink mb-1" for="cur-estudio">Nome do Estúdio ou Coletivo</label>
                <input id="cur-estudio" type="text" maxlength="60" required placeholder="Ex.: Estúdio Semente"
                  class="w-full px-3.5 py-2.5 bg-paper/50 border border-ink/15 rounded-xl text-sm" />
              </div>
              <div>
                <label class="block text-xs font-bold text-ink mb-1" for="cur-titulo">Nome do Jogo</label>
                <input id="cur-titulo" type="text" maxlength="60" required placeholder="Ex.: Rio Abaixo"
                  class="w-full px-3.5 py-2.5 bg-paper/50 border border-ink/15 rounded-xl text-sm" />
              </div>
              <div>
                <label class="block text-xs font-bold text-ink mb-1" for="cur-tema">Tema / Atmosfera</label>
                <select id="cur-tema" class="w-full px-3.5 py-2.5 bg-white border border-ink/15 rounded-xl text-sm">
                  <option value="Natureza & Clima">Natureza &amp; Clima</option>
                  <option value="Cidade & Clima">Cidade &amp; Clima</option>
                  <option value="Saúde Mental">Saúde Mental</option>
                  <option value="Cidade & Trabalho">Cidade &amp; Trabalho</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold text-ink mb-1" for="cur-gargalo">O que mais trava seu projeto hoje?</label>
                <select id="cur-gargalo" required class="w-full px-3.5 py-2.5 bg-white border border-ink/15 rounded-xl text-sm">
                  ${DATA.CURADORIA_DESAFIOS.map((g) => `<option value="${escapeHtml(g)}">${escapeHtml(g)}</option>`).join("")}
                </select>
              </div>
              <div class="sm:col-span-2">
                <label class="block text-xs font-bold text-ink mb-1" for="cur-conceito">Qual é a ideia do jogo e por que dá vontade de jogar?</label>
                <input id="cur-conceito" type="text" maxlength="140" required placeholder="Ex.: Você gerencia uma rádio pirata num bairro alagado conectando vizinhos"
                  class="w-full px-3.5 py-2.5 bg-paper/50 border border-ink/15 rounded-xl text-sm" />
              </div>
              <div>
                <label class="block text-xs font-bold text-ink mb-1" for="cur-valores">Valores do estúdio &amp; postura ambiental</label>
                <input id="cur-valores" type="text" maxlength="140" required placeholder="Ex.: Zero crunch, código leve e apoio a hortas urbanas"
                  class="w-full px-3.5 py-2.5 bg-paper/50 border border-ink/15 rounded-xl text-sm" />
              </div>
              <div>
                <label class="block text-xs font-bold text-ink mb-1" for="cur-estagio">Em que pé está o desenvolvimento?</label>
                <input id="cur-estagio" type="text" maxlength="140" required placeholder="Ex.: Protótipo jogável em Godot com 3 pessoas na equipe"
                  class="w-full px-3.5 py-2.5 bg-paper/50 border border-ink/15 rounded-xl text-sm" />
              </div>
            </div>

            <!-- Bloco Privado para Mediação EthosPlay -->
            <div class="p-4 sm:p-5 rounded-2xl bg-sand/65 border border-ink/15 space-y-3">
              <div class="flex items-center gap-2 text-xs font-bold text-forest">
                ${ICONS.shield} <span>Contato Privado do Responsável Legal (nunca exibido publicamente)</span>
              </div>
              <div class="grid sm:grid-cols-3 gap-3">
                <div>
                  <label class="block text-[11px] font-bold text-ink mb-1" for="cur-resp-nome">Responsável Legal</label>
                  <input id="cur-resp-nome" type="text" maxlength="80" required placeholder="Nome completo"
                    class="w-full px-3 py-2 bg-white border border-ink/15 rounded-xl text-xs" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-ink mb-1" for="cur-resp-email">E-mail Corporativo</label>
                  <input id="cur-resp-email" type="email" maxlength="120" required placeholder="contato@estudio.com.br"
                    class="w-full px-3 py-2 bg-white border border-ink/15 rounded-xl text-xs" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-ink mb-1" for="cur-resp-tel">Telefone / WhatsApp</label>
                  <input id="cur-resp-tel" type="tel" maxlength="30" required placeholder="(11) 99999-9999"
                    class="w-full px-3 py-2 bg-white border border-ink/15 rounded-xl text-xs" />
                </div>
              </div>
              <label class="flex items-start gap-2 cursor-pointer">
                <input id="cur-lgpd" type="checkbox" required class="mt-0.5 w-4 h-4 accent-forest" />
                <span class="text-[11px] text-muted leading-relaxed">
                  Autorizo o EthosPlay a manter estes dados de contato em sigilo para mediar conexões com investidores-anjo e mentores interessados neste projeto (LGPD).
                </span>
              </label>
            </div>

            <button type="submit" class="px-6 py-3 rounded-2xl bg-forest hover:bg-forest/90 text-paper font-bold text-sm btn-tactile cursor-pointer">
              Cadastrar Estúdio &amp; Conceito
            </button>
          </form>

          ${localCuradorias.length > 0 ? `
            <div class="mt-6 pt-5 border-t border-ink/10 space-y-2.5">
              <h3 class="text-xs font-bold uppercase tracking-wider text-muted">Conceitos enviados neste navegador (sem dados pessoais)</h3>
              ${localCuradorias.map((c) => `
                <div class="p-3.5 rounded-2xl bg-sand/50 border border-ink/10 text-xs flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <strong class="text-ink">${escapeHtml(c.titulo)}</strong> — ${escapeHtml(c.perfil)} (${escapeHtml(c.modalidade)})
                    <div class="text-muted mt-0.5">${escapeHtml(c.detalhe)}</div>
                  </div>
                  <span class="px-2.5 py-0.5 rounded-full bg-ocre/20 text-ink font-semibold text-[10px]">Em curadoria</span>
                </div>
              `).join("")}
            </div>
          ` : ""}
        </section>

        <!-- Pessoas Criadoras da Comunidade -->
        <section class="space-y-4">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-widest text-terracotta">Comunidade Criadora</span>
            <h2 class="font-display text-2xl font-bold text-ink mt-0.5">Quem constrói esses mundos</h2>
            <p class="text-xs text-muted mt-0.5">Criadores independentes alinhados com impacto humano e ambiental.</p>
          </div>
          <div class="grid sm:grid-cols-2 gap-4">
            ${DATA.CREATORS_COMMUNITY.map((c) => `
              <div class="card-editorial rounded-3xl p-5 flex flex-col justify-between">
                <div>
                  <div class="flex items-center justify-between text-[11px] text-muted mb-1">
                    <span class="font-mono font-semibold text-forest">${escapeHtml(c.codigo)}</span>
                    <span>${escapeHtml(c.cidade)}</span>
                  </div>
                  <h3 class="font-display text-lg font-bold text-ink mb-1.5">${escapeHtml(c.nomeFicticio)}</h3>
                  <p class="text-xs text-muted leading-relaxed mb-2.5">${escapeHtml(c.historia)}</p>
                  <p class="text-xs text-ink/90 bg-forest/8 border border-forest/15 rounded-xl p-2.5 mb-3">
                    <strong class="text-forest">Causa &amp; cuidado:</strong> ${escapeHtml(c.causaAmbientalSocial)}
                  </p>
                </div>
                <div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-ink/10">
                  <div class="flex flex-wrap gap-1">
                    ${c.tags.map((tag) => `<span class="text-[10px] px-2 py-0.5 rounded-full bg-sand text-ink font-medium">${escapeHtml(tag)}</span>`).join("")}
                  </div>
                  <button type="button" data-hire-talent="${escapeHtml(c.id)}"
                    class="px-3.5 py-1.5 rounded-xl bg-ink hover:bg-ink/90 text-paper text-xs font-semibold cursor-pointer">
                    Convidar para projeto
                  </button>
                </div>
              </div>
            `).join("")}
          </div>
        </section>
      </div>
    `;

    document.getElementById("btn-hero-play-bairro").addEventListener("click", () => switchTab("jogo", true));
    document.getElementById("btn-hero-open-bridge").addEventListener("click", () => openBridgeModal("proj_bairro_vivo"));

    const btnDevPlay = document.getElementById("btn-dev-try-game");
    if (btnDevPlay) btnDevPlay.addEventListener("click", () => switchTab("jogo", true));

    const btnCardPlay = document.getElementById("btn-card-play-bairro");
    if (btnCardPlay) btnCardPlay.addEventListener("click", () => switchTab("jogo", true));

    container.querySelectorAll("[data-filter-vibe]").forEach((btn) => {
      btn.addEventListener("click", () => { state.hubFilterVibe = btn.getAttribute("data-filter-vibe"); renderHub(); });
    });
    container.querySelectorAll("[data-open-story]").forEach((btn) => {
      btn.addEventListener("click", () => openProjectStoryModal(btn.getAttribute("data-open-story")));
    });
    container.querySelectorAll("[data-open-bridge]").forEach((btn) => {
      btn.addEventListener("click", () => openBridgeModal(btn.getAttribute("data-open-bridge")));
    });

    document.getElementById("form-curadoria").addEventListener("submit", (e) => {
      e.preventDefault();
      const estudio = document.getElementById("cur-estudio").value.trim().slice(0, 60);
      const titulo = document.getElementById("cur-titulo").value.trim().slice(0, 60);
      const tema = document.getElementById("cur-tema").value;
      const gargalo = document.getElementById("cur-gargalo").value;
      const conceito = document.getElementById("cur-conceito").value.trim().slice(0, 140);
      const valores = document.getElementById("cur-valores").value.trim().slice(0, 140);
      const estagio = document.getElementById("cur-estagio").value.trim().slice(0, 140);

      // Dados privados enviados apenas para a aba Ponte_Contatos do Sheets (nunca salvos/exibidos na lista pública)
      const respNome = document.getElementById("cur-resp-nome").value.trim().slice(0, 80);
      const respEmail = document.getElementById("cur-resp-email").value.trim().slice(0, 120);
      const respTel = document.getElementById("cur-resp-tel").value.trim().slice(0, 30);
      const lgpdAceito = document.getElementById("cur-lgpd").checked;

      const hubEv = {
        eventId: generateId("hub"),
        timestamp: new Date().toISOString(),
        subtipo: "curadoria",
        valor: 0,
        modalidade: tema,
        perfil: estudio,
        titulo,
        gargalo,
        detalhe: `Jogo: ${titulo} | Desafio: ${gargalo} | Ideia: ${conceito} | Valores: ${valores} | Estágio: ${estagio}`.slice(0, 300),
        origem: "REAL"
      };
      state.hubEvents.push(hubEv);
      state.bridgeLocalCount += 1;
      saveLocalData();
      invalidateSummaryCache();

      postToWebhook(Object.assign({ tipo: "hub_event" }, hubEv));
      postToWebhook({
        tipo: "bridge_contact",
        contactId: generateId("ponte"),
        papel: "estudio",
        projetoAlvo: `${titulo} (${estudio})`.slice(0, 80),
        organizacao: estudio,
        responsavelLegal: respNome,
        emailCorporativo: respEmail,
        telefone: respTel,
        modalidade: tema,
        valorSimulado: 0,
        mensagem: `Desafio: ${gargalo} | Conceito: ${conceito} | Valores: ${valores}`.slice(0, 500),
        lgpdAceito,
        origem: "REAL"
      });

      showToast("Estúdio cadastrado! Contato protegido para mediação.", "success");
      renderHub();
    });

    container.querySelectorAll("[data-hire-talent]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tId = btn.getAttribute("data-hire-talent");
        const creator = DATA.CREATORS_COMMUNITY.find((x) => x.id === tId);
        if (!creator) return;
        document.getElementById("talento-id").value = creator.id;
        document.getElementById("talento-resumo").innerHTML =
          `<strong>${escapeHtml(creator.nomeFicticio)}</strong><br/>${escapeHtml(creator.cidade)} • ${escapeHtml(creator.causaAmbientalSocial)}`;
        document.getElementById("modal-talento").classList.remove("hidden");
      });
    });
  }

  // --------------------------------------------------------------------------
  // 11. CAMADA 3: PAINEL DA EQUIPE (#ADMIN — MÉTRICAS IRIS+ & CSV)
  // --------------------------------------------------------------------------
  function renderAdmin() {
    const container = document.getElementById("view-admin");
    const m = computeLocalMetrics(state.adminIncludeDemo, state.adminOnlyValid);
    const rs = state.remoteSummary;
    const normLocalStr = m.pi4060.normChangePct === null
      ? (m.nValidos > 0 ? "Teto mantido" : "—")
      : (m.pi4060.normChangePct >= 0 ? "+" : "") + m.pi4060.normChangePct + "%";

    const remoteBlockHtml = WEBHOOK_URL && WEBHOOK_URL.trim() ? `
      <div class="bg-ink text-paper rounded-3xl p-5 border border-ink/20 shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-wider text-ocre">Fonte Remota (Google Sheets — Oficial)</span>
            <h3 class="font-display text-lg font-bold">Consolidado Ao Vivo de Todos os Dispositivos (Apenas REAL)</h3>
          </div>
          <div class="flex flex-wrap gap-2">
            <button id="btn-sync-remote" type="button" class="px-3 py-1.5 rounded-xl bg-forest hover:bg-forest/90 text-xs font-semibold cursor-pointer">
              Sincronizar Agora
            </button>
            ${SHEETS_VIEW_URL ? `<a href="${escapeHtml(SHEETS_VIEW_URL)}" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 rounded-xl bg-paper/15 hover:bg-paper/25 text-xs font-semibold">Abrir Planilha Oficial</a>` : ""}
          </div>
        </div>
        ${rs && rs.ok ? `
          <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 text-xs">
            <div class="bg-paper/10 rounded-xl p-2.5"><div class="text-[10px] text-paper/70">Válidos / Total</div><div class="font-bold text-sm">${rs.nValidosReal}/${rs.nTotalReal}</div></div>
            <div class="bg-paper/10 rounded-xl p-2.5"><div class="text-[10px] text-paper/70">PI4060 (M&amp;C)</div><div class="font-bold text-ocre text-sm">${rs.pi4060.normChangePct === null ? "—" : rs.pi4060.normChangePct + "%"}</div></div>
            <div class="bg-paper/10 rounded-xl p-2.5"><div class="text-[10px] text-paper/70">OI6213</div><div class="font-bold text-sm">${rs.oi6213.taxaConclusaoPct}%</div></div>
            <div class="bg-paper/10 rounded-xl p-2.5"><div class="text-[10px] text-paper/70">NPS Real</div><div class="font-bold text-ocre text-sm">${rs.nps.score === null ? "—" : rs.nps.score}</div></div>
            <div class="bg-paper/10 rounded-xl p-2.5"><div class="text-[10px] text-paper/70">FP1648</div><div class="font-bold text-sm">${formatBRL(rs.hub.fp1648Capital)}</div></div>
            <div class="bg-paper/10 rounded-xl p-2.5"><div class="text-[10px] text-paper/70">PI1985 / Estúdios</div><div class="font-bold text-sm">${rs.hub.pi1985Talentos} / ${rs.hub.curadoriaCount}</div></div>
            <div class="bg-paper/10 rounded-xl p-2.5"><div class="text-[10px] text-paper/70">Feedback Geral</div><div class="font-bold text-sm">${rs.hub.generalFeedbackCount || 0}</div></div>
            <div class="bg-paper/10 rounded-xl p-2.5"><div class="text-[10px] text-paper/70">Ponte Contatos</div><div class="font-bold text-ocre text-sm">${rs.hub.bridgeRequestsCount || 0}</div></div>
          </div>
        ` : `
          <p class="text-xs text-paper/80">${state.remoteSourceStatus === "loading" ? "Carregando resumo remoto..." : "Clique em 'Sincronizar Agora' para consultar a planilha."}</p>
        `}
      </div>
    ` : "";

    const desafiosEntries = Object.entries(m.hub.desafiosMap);

    container.innerHTML = `
      <div class="space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span class="text-xs font-bold uppercase tracking-widest text-terracotta">Bastidores • Auditoria &amp; Edital</span>
            <h1 class="font-display text-2xl font-bold text-ink">Painel da Equipe (IRIS+ &amp; Exportação)</h1>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button id="btn-toggle-demo" type="button" class="px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${state.adminIncludeDemo ? "bg-ocre/20 border-ocre text-ink" : "bg-forest/15 border-forest/30 text-forest"}">
              ${state.adminIncludeDemo ? "Modo: REAL + DEMO" : "Apenas Dados REAIS"}
            </button>
            <button id="btn-toggle-valid" type="button" class="px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${state.adminOnlyValid ? "bg-ink text-paper border-ink" : "bg-white border-ink/20 text-muted"}">
              ${state.adminOnlyValid ? "Amostras Válidas (≥10s): ON" : "Incluindo <10s"}
            </button>
            <button id="btn-exit-admin" type="button" class="px-3 py-1.5 rounded-xl bg-sand hover:bg-sand/80 text-xs font-semibold cursor-pointer">
              Voltar ao Site
            </button>
          </div>
        </div>

        ${remoteBlockHtml}

        <section class="grid md:grid-cols-3 gap-4">
          <div class="card-editorial rounded-2xl p-4">
            <div class="text-xs font-bold text-forest mb-1">PI4060 — Evolução Percebida</div>
            <div class="font-display text-2xl font-bold text-ink">${escapeHtml(normLocalStr)}</div>
            <p class="text-xs text-muted mt-1">Pré: <strong>${m.pi4060.meanPre}%</strong> → Pós: <strong>${m.pi4060.meanPos}%</strong> (${m.pi4060.deltaPP >= 0 ? "+" : ""}${m.pi4060.deltaPP} p.p.)</p>
          </div>
          <div class="card-editorial rounded-2xl p-4">
            <div class="text-xs font-bold text-terracotta mb-1">OI6213 — Engajamento &amp; Conclusão</div>
            <div class="font-display text-2xl font-bold text-ink">${m.oi6213.taxaConclusaoPct}%</div>
            <p class="text-xs text-muted mt-1">Concluídos/Iniciados: <strong>${m.nTotal}/${m.sessoesIniciadas}</strong> • Hesitação: <strong>${m.oi6213.tempoMedioHesitacaoS}s</strong></p>
          </div>
          <div class="card-editorial rounded-2xl p-4">
            <div class="text-xs font-bold text-ink mb-1">NPS Real (${m.nps.validResponses} resp.)</div>
            <div class="font-display text-2xl font-bold text-ink">${m.nps.score === null ? "—" : m.nps.score}</div>
            <p class="text-xs text-muted mt-1">Promotores: <strong>${m.nps.promotores}</strong> | Neutros: <strong>${m.nps.neutros}</strong> | Detratores: <strong>${m.nps.detratores}</strong></p>
          </div>
        </section>

        <section class="grid md:grid-cols-4 gap-4">
          <div class="card-editorial rounded-2xl p-4">
            <div class="text-xs font-bold text-forest mb-1">FP1648 — Apoios</div>
            <div class="font-display text-xl font-bold text-ink">${formatBRL(m.hub.fp1648Capital)}</div>
            <p class="text-[11px] text-muted mt-1">Originação (5%): <strong>${formatBRL(m.hub.originationFee5Pct)}</strong></p>
          </div>
          <div class="card-editorial rounded-2xl p-4">
            <div class="text-xs font-bold text-terracotta mb-1">PI1985 — Conexões</div>
            <div class="font-display text-xl font-bold text-ink">${m.hub.pi1985Talentos} convites</div>
            <p class="text-[11px] text-muted mt-1">Ref. B2B: <strong>${formatBRL(m.hub.receitaB2B)}</strong></p>
          </div>
          <div class="card-editorial rounded-2xl p-4">
            <div class="text-xs font-bold text-ink mb-1">Estúdios na Curadoria</div>
            <div class="font-display text-xl font-bold text-ink">${m.hub.curadoriaCount}</div>
            <p class="text-[11px] text-muted mt-1">${desafiosEntries.length ? desafiosEntries.map(([g, cnt]) => `${escapeHtml(g)}: <strong>${cnt}</strong>`).join(" • ") : "Sem submissões locais."}</p>
          </div>
          <div class="card-editorial rounded-2xl p-4">
            <div class="text-xs font-bold text-plum mb-1">Feedbacks &amp; Pontes</div>
            <div class="font-display text-xl font-bold text-ink">${m.generalFeedbackCount} / ${m.bridgeLocalCount}</div>
            <p class="text-[11px] text-muted mt-1">Contatos privados ficam apenas no Sheets (<code>Ponte_Contatos</code>).</p>
          </div>
        </section>

        <section class="card-editorial rounded-2xl p-4 flex flex-wrap gap-2">
          <button id="btn-open-import" type="button" class="px-3.5 py-2 rounded-xl bg-forest text-paper text-xs font-semibold cursor-pointer">Importar Recibos</button>
          <button id="btn-export-campo" type="button" class="px-3.5 py-2 rounded-xl bg-ink text-paper text-xs font-semibold cursor-pointer">Exportar CSV — Campo (REAL)</button>
          <button id="btn-export-hub" type="button" class="px-3.5 py-2 rounded-xl bg-ink text-paper text-xs font-semibold cursor-pointer">Exportar CSV — Hub (REAL)</button>
          <button id="btn-export-fb" type="button" class="px-3.5 py-2 rounded-xl bg-ink text-paper text-xs font-semibold cursor-pointer">Exportar CSV — Feedback Geral</button>
          <button id="btn-load-demo" type="button" class="px-3.5 py-2 rounded-xl bg-ocre/20 text-ink text-xs font-semibold cursor-pointer">Carregar DEMO</button>
          <button id="btn-clear-demo" type="button" class="px-3.5 py-2 rounded-xl bg-sand text-ink text-xs font-semibold cursor-pointer">Limpar DEMO</button>
          <button id="btn-reset-all" type="button" class="px-3.5 py-2 rounded-xl bg-terracotta/15 text-terracotta text-xs font-semibold cursor-pointer">Resetar Local</button>
        </section>

        <section class="card-editorial rounded-2xl overflow-hidden">
          <div class="px-4 py-3 border-b border-ink/10 flex items-center justify-between">
            <h3 class="text-sm font-bold text-ink">Registros Locais do Piloto (${m.rows.length})</h3>
            <span class="text-[11px] text-muted">Dados sanitizados</span>
          </div>
          <div class="overflow-x-auto">
            <table class="min-w-full text-xs text-left">
              <thead class="bg-sand/60 text-muted uppercase text-[10px]">
                <tr>
                  <th class="px-3 py-2.5">Origem</th>
                  <th class="px-3 py-2.5">Data</th>
                  <th class="px-3 py-2.5">Código</th>
                  <th class="px-3 py-2.5">Perfil</th>
                  <th class="px-3 py-2.5">Pré → Pós</th>
                  <th class="px-3 py-2.5">Tempo</th>
                  <th class="px-3 py-2.5">Trilha</th>
                  <th class="px-3 py-2.5">Arquétipo</th>
                  <th class="px-3 py-2.5">NPS</th>
                  <th class="px-3 py-2.5">Feedback</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-ink/8">
                ${m.rows.length === 0 ? `
                  <tr><td colspan="10" class="px-4 py-8 text-center text-muted">Nenhum registro local para o filtro atual.</td></tr>
                ` : m.rows.map((r) => `
                  <tr class="hover:bg-sand/30">
                    <td class="px-3 py-2 font-bold">${escapeHtml(r.origem)}</td>
                    <td class="px-3 py-2 whitespace-nowrap text-muted">${escapeHtml(String(r.timestamp).slice(0, 10))}</td>
                    <td class="px-3 py-2 font-mono">${escapeHtml(r.codigo)}</td>
                    <td class="px-3 py-2">${escapeHtml(r.perfil)} (${escapeHtml(r.faixaEtaria)})</td>
                    <td class="px-3 py-2 whitespace-nowrap">${r.prePct}% → <strong>${r.posPct}%</strong></td>
                    <td class="px-3 py-2">${r.tempoMedioS}s</td>
                    <td class="px-3 py-2 font-mono text-[11px]">${escapeHtml(r.trilha)}</td>
                    <td class="px-3 py-2">${escapeHtml(r.perfilEconomico)}</td>
                    <td class="px-3 py-2 font-bold">${r.nps}</td>
                    <td class="px-3 py-2 max-w-[240px] truncate" title="${escapeHtml(r.feedback)}">${escapeHtml(r.feedback)}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    `;

    const btnSync = document.getElementById("btn-sync-remote");
    if (btnSync) {
      btnSync.addEventListener("click", async () => {
        showToast("Sincronizando com Google Sheets...", "info");
        const res = await fetchRemoteSummary(true);
        showToast(res ? "Resumo remoto atualizado!" : "Falha ao consultar resumo remoto.", res ? "success" : "error");
        renderAdmin();
      });
    }
    document.getElementById("btn-toggle-demo").addEventListener("click", () => { state.adminIncludeDemo = !state.adminIncludeDemo; renderAdmin(); });
    document.getElementById("btn-toggle-valid").addEventListener("click", () => { state.adminOnlyValid = !state.adminOnlyValid; renderAdmin(); });
    document.getElementById("btn-exit-admin").addEventListener("click", () => switchTab("hub", true));
    document.getElementById("btn-open-import").addEventListener("click", () => {
      document.getElementById("textarea-import-recibo").value = "";
      document.getElementById("modal-import-recibo").classList.remove("hidden");
    });
    document.getElementById("btn-export-campo").addEventListener("click", exportCampoCsvReal);
    document.getElementById("btn-export-hub").addEventListener("click", exportHubCsvReal);
    document.getElementById("btn-export-fb").addEventListener("click", exportFeedbackCsvReal);

    document.getElementById("btn-load-demo").addEventListener("click", () => {
      let added = 0;
      DATA.DEMO_FIELD_RECORDS.forEach((d) => {
        if (!state.fieldRecords.some((x) => x.sessionId === d.sessionId)) { state.fieldRecords.push(Object.assign({}, d)); added++; }
      });
      DATA.DEMO_HUB_EVENTS.forEach((h) => {
        if (!state.hubEvents.some((x) => x.eventId === h.eventId)) state.hubEvents.push(Object.assign({}, h));
      });
      saveLocalData();
      state.adminIncludeDemo = true;
      showToast(`Carregados ${added} registros DEMO.`, "success");
      renderAdmin();
    });

    document.getElementById("btn-clear-demo").addEventListener("click", () => {
      state.fieldRecords = state.fieldRecords.filter((r) => r.origem !== "DEMO");
      state.hubEvents = state.hubEvents.filter((h) => h.origem !== "DEMO");
      state.sessionStarts = state.sessionStarts.filter((s) => s.origem !== "DEMO");
      saveLocalData();
      showToast("Dados DEMO removidos.", "info");
      renderAdmin();
    });

    document.getElementById("btn-reset-all").addEventListener("click", () => {
      if (!window.confirm("Apagar registros locais (REAIS e DEMO) deste navegador?")) return;
      if (!window.confirm("Confirmação final: limpar armazenamento local agora?")) return;
      state.fieldRecords = [];
      state.hubEvents = [];
      state.sessionStarts = [];
      state.generalFeedbacks = [];
      state.bridgeLocalCount = 0;
      saveLocalData();
      clearDraft();
      showToast("Armazenamento local limpo.", "warning");
      renderAdmin();
    });
  }

  // --------------------------------------------------------------------------
  // 12. EXPORTAÇÃO CSV UTF-8 BOM (SEPARADOR ";" + PROTEÇÃO csvSafe)
  // --------------------------------------------------------------------------
  function downloadCsv(filename, headers, rows) {
    const lines = [headers.map(csvSafe).join(";")];
    rows.forEach((r) => lines.push(r.map(csvSafe).join(";")));
    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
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
    if (!realRows.length) return showToast("Sem registros REAIS locais para exportar.", "warning");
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
    downloadCsv("ethosplay_campo_REAL.csv", headers, rows);
    showToast("CSV de Campo exportado!", "success");
  }

  function exportHubCsvReal() {
    const realHub = state.hubEvents.filter((h) => h.origem === "REAL");
    if (!realHub.length) return showToast("Sem interações REAIS do Hub para exportar.", "warning");
    const headers = ["origem", "timestamp", "eventId", "subtipo", "valor", "modalidade", "perfil", "detalhe"];
    const rows = realHub.map((h) => [h.origem, h.timestamp, h.eventId, h.subtipo, h.valor, h.modalidade, h.perfil, h.detalhe]);
    downloadCsv("ethosplay_hub_REAL.csv", headers, rows);
    showToast("CSV do Hub exportado!", "success");
  }

  function exportFeedbackCsvReal() {
    if (!state.generalFeedbacks.length) return showToast("Sem feedbacks gerais locais para exportar.", "warning");
    const headers = ["timestamp", "feedbackId", "perfil", "notaGeral", "gostou", "sentiuFalta", "comoAjudar"];
    const rows = state.generalFeedbacks.map((f) => [f.timestamp, f.feedbackId, f.perfil, f.notaGeral, f.gostou, f.sentiuFalta, f.comoAjudar]);
    downloadCsv("ethosplay_feedback_geral.csv", headers, rows);
    showToast("CSV de Feedback Geral exportado!", "success");
  }

  // --------------------------------------------------------------------------
  // 13. EVENTOS GLOBAIS & INICIALIZAÇÃO
  // --------------------------------------------------------------------------
  function bindGlobalModalsAndNav() {
    document.getElementById("brand-home-btn").addEventListener("click", () => switchTab("hub", false));
    document.getElementById("nav-tab-hub").addEventListener("click", () => switchTab("hub", false));
    document.getElementById("nav-tab-jogo").addEventListener("click", () => switchTab("jogo", false));

    document.getElementById("btn-reset-draft").addEventListener("click", () => {
      clearDraft();
      state.activeSession = createEmptyBairroSession(deepPerfil);
      renderJogo();
      showToast("Novo terreno criado!", "info");
    });

    document.getElementById("btn-open-guide").addEventListener("click", () => {
      document.getElementById("modal-bilateral").classList.remove("hidden");
    });
    document.getElementById("btn-close-bilateral").addEventListener("click", closeBilateralModal);
    document.querySelectorAll("[data-bilateral]").forEach((btn) => {
      btn.addEventListener("click", () => applyBilateralChoice(btn.getAttribute("data-bilateral")));
    });

    // Modal Feedback Geral (Botão no topo)
    const notaGrid = document.getElementById("fg-nota-grid");
    const notaInput = document.getElementById("fg-nota-val");
    const renderNotaButtons = () => {
      notaGrid.innerHTML = Array.from({ length: 11 }, (_, i) => `
        <button type="button" data-fg-nota="${i}"
          class="py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${notaInput.value === String(i) ? "bg-ink border-ink text-paper" : "bg-white border-ink/15 text-ink"}">${i}</button>
      `).join("");
      notaGrid.querySelectorAll("[data-fg-nota]").forEach((b) => {
        b.addEventListener("click", () => {
          notaInput.value = b.getAttribute("data-fg-nota");
          renderNotaButtons();
        });
      });
    };
    renderNotaButtons();

    document.querySelectorAll("[data-fg-perfil]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.getAttribute("data-fg-perfil");
        document.getElementById("fg-perfil-val").value = val;
        document.querySelectorAll("[data-fg-perfil]").forEach((x) => {
          const active = x.getAttribute("data-fg-perfil") === val;
          x.className = `py-2 px-3 rounded-xl border text-xs font-semibold cursor-pointer ${active ? "border-ink bg-ink text-paper" : "border-ink/15 bg-white text-muted"}`;
        });
      });
    });

    document.getElementById("btn-open-feedback-top").addEventListener("click", () => {
      document.getElementById("modal-feedback-geral").classList.remove("hidden");
    });
    const closeFeedbackGeral = () => document.getElementById("modal-feedback-geral").classList.add("hidden");
    document.getElementById("btn-close-feedback-geral").addEventListener("click", closeFeedbackGeral);
    document.getElementById("btn-cancel-feedback-geral").addEventListener("click", closeFeedbackGeral);
    document.getElementById("form-feedback-geral").addEventListener("submit", (e) => {
      e.preventDefault();
      if (notaInput.value === "") {
        showToast("Escolha uma nota de 0 a 10 para enviar seu feedback.", "warning");
        return;
      }
      const fbPayload = {
        tipo: "general_feedback",
        feedbackId: generateId("fb"),
        timestamp: new Date().toISOString(),
        perfil: document.getElementById("fg-perfil-val").value,
        notaGeral: Number(notaInput.value),
        gostou: document.getElementById("fg-gostou").value.trim().slice(0, 400),
        sentiuFalta: document.getElementById("fg-falta").value.trim().slice(0, 400),
        comoAjudar: document.getElementById("fg-ajudar").value.trim().slice(0, 400),
        origem: "REAL"
      };
      state.generalFeedbacks.push(fbPayload);
      saveLocalData();
      invalidateSummaryCache();
      postToWebhook(fbPayload).then((res) => {
        showToast(res.ok ? "Feedback enviado! Muito obrigado por construir com a gente." : "Feedback salvo localmente!", "success");
      });
      document.getElementById("form-feedback-geral").reset();
      notaInput.value = "";
      renderNotaButtons();
      closeFeedbackGeral();
    });

    // Modal Ponte Mediada Investidor <-> Estúdio
    const closeBridge = () => document.getElementById("modal-bridge").classList.add("hidden");
    document.getElementById("btn-close-bridge").addEventListener("click", closeBridge);
    document.getElementById("btn-cancel-bridge").addEventListener("click", closeBridge);
    document.getElementById("btn-done-bridge").addEventListener("click", closeBridge);
    document.getElementById("form-bridge").addEventListener("submit", (e) => {
      e.preventDefault();
      const projetoAlvo = document.getElementById("bridge-projeto").value;
      const modalidade = document.getElementById("bridge-modalidade").value;
      const valorSimulado = clamp(Number(document.getElementById("bridge-valor").value || 0), 0, 500000);
      const responsavelLegal = document.getElementById("bridge-nome").value.trim().slice(0, 80);
      const organizacao = document.getElementById("bridge-org").value.trim().slice(0, 80);
      const emailCorporativo = document.getElementById("bridge-email").value.trim().slice(0, 120);
      const telefone = document.getElementById("bridge-tel").value.trim().slice(0, 30);
      const mensagem = document.getElementById("bridge-msg").value.trim().slice(0, 400);
      const lgpdAceito = document.getElementById("bridge-lgpd").checked;

      const bridgePayload = {
        tipo: "bridge_contact",
        contactId: generateId("ponte"),
        papel: "investidor",
        projetoAlvo,
        organizacao,
        responsavelLegal,
        emailCorporativo,
        telefone,
        modalidade,
        valorSimulado,
        mensagem,
        lgpdAceito,
        origem: "REAL"
      };
      postToWebhook(bridgePayload);

      // Se houver faixa de aporte válida (2.500–25.000), registra também sinal anônimo no Hub (sem PII!)
      if (valorSimulado >= 2500 && valorSimulado <= 25000) {
        const hubEv = {
          eventId: generateId("hub"),
          timestamp: new Date().toISOString(),
          subtipo: "aporte",
          valor: valorSimulado,
          modalidade,
          perfil: organizacao,
          detalhe: projetoAlvo.slice(0, 120),
          origem: "REAL"
        };
        state.hubEvents.push(hubEv);
        postToWebhook(Object.assign({ tipo: "hub_event" }, hubEv));
      }

      state.bridgeLocalCount += 1;
      saveLocalData();
      invalidateSummaryCache();

      // Mostra confirmação + botão opcional de WhatsApp da curadoria EthosPlay
      const cleanWa = ETHOSPLAY_WHATSAPP.replace(/\D/g, "");
      const waSlot = document.getElementById("bridge-whatsapp-slot");
      if (cleanWa) {
        const waText = encodeURIComponent(
          `Olá, equipe EthosPlay! Acabei de solicitar uma ponte de contato no site (${organizacao}) sobre "${projetoAlvo}" (${modalidade}).`
        );
        waSlot.innerHTML = `
          <a href="https://wa.me/${cleanWa}?text=${waText}" target="_blank" rel="noopener noreferrer"
            class="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-forest hover:bg-forest/90 text-paper font-bold text-sm btn-tactile">
            ${ICONS.share} <span>Falar agora com a curadoria EthosPlay no WhatsApp</span>
          </a>
        `;
      } else {
        waSlot.innerHTML = `
          <div class="p-3 rounded-xl bg-sand/70 border border-ink/10 text-xs text-muted">
            Seu pedido já está na planilha oficial da equipe EthosPlay para mediação direta.
          </div>
        `;
      }

      document.getElementById("form-bridge").classList.add("hidden");
      document.getElementById("bridge-success-box").classList.remove("hidden");
      document.getElementById("form-bridge").reset();
      if (state.activeTab === "hub") renderHub();
      showToast("Solicitação de ponte enviada com privacidade!", "success");
    });

    // Modal Governança
    document.getElementById("btn-open-governanca").addEventListener("click", () => {
      document.getElementById("modal-governanca").classList.remove("hidden");
    });
    document.getElementById("btn-close-governanca").addEventListener("click", () => {
      document.getElementById("modal-governanca").classList.add("hidden");
    });

    // Painel Admin PIN
    document.getElementById("link-admin-footer").addEventListener("click", (e) => { e.preventDefault(); switchTab("admin", false); });
    document.getElementById("btn-cancel-pin").addEventListener("click", () => document.getElementById("modal-pin").classList.add("hidden"));
    document.getElementById("form-pin").addEventListener("submit", (e) => {
      e.preventDefault();
      if (document.getElementById("input-admin-pin").value.trim() === ADMIN_PIN) {
        state.adminUnlocked = true;
        try { sessionStorage.setItem(STORAGE_KEYS.adminUnlocked, "1"); } catch (_e) {}
        document.getElementById("modal-pin").classList.add("hidden");
        switchTab("admin", true);
      } else {
        document.getElementById("pin-error").classList.remove("hidden");
      }
    });

    // Modal Convidar Pessoa Criadora
    const closeTalento = () => document.getElementById("modal-talento").classList.add("hidden");
    document.getElementById("btn-close-talento").addEventListener("click", closeTalento);
    document.getElementById("btn-cancel-talento").addEventListener("click", closeTalento);
    document.getElementById("form-talento").addEventListener("submit", (e) => {
      e.preventDefault();
      const tId = document.getElementById("talento-id").value;
      const creator = DATA.CREATORS_COMMUNITY.find((x) => x.id === tId);
      if (!creator) return;
      const empresa = document.getElementById("talento-empresa").value.trim().slice(0, 60);
      const escopo = document.getElementById("talento-escopo").value.trim().slice(0, 120);
      const ev = {
        eventId: generateId("hub"),
        timestamp: new Date().toISOString(),
        subtipo: "talento",
        valor: creator.salarioNominal,
        modalidade: "Convite Comunidade Criadora",
        perfil: empresa,
        detalhe: `${creator.codigo} (${creator.nomeFicticio}) — ${escopo}`.slice(0, 300),
        origem: "REAL"
      };
      state.hubEvents.push(ev);
      saveLocalData();
      invalidateSummaryCache();
      closeTalento();
      showToast("Convite registrado para a comunidade!", "success");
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
      if (!matches.length) return showToast("Nenhum token encontrado.", "warning");
      let imported = 0, duplicates = 0, invalid = 0;
      matches.forEach((m) => {
        try {
          const rec = JSON.parse(decodeBase64Utf8(m[1].replace(/\s+/g, "")));
          if (!rec || !rec.sessionId) { invalid++; return; }
          if (state.fieldRecords.some((x) => x.sessionId === rec.sessionId)) { duplicates++; return; }
          rec.origem = "REAL";
          state.fieldRecords.push(rec);
          imported++;
        } catch (_e) { invalid++; }
      });
      saveLocalData();
      closeImport();
      renderAdmin();
      showToast(`Importação: ${imported} novos, ${duplicates} duplicados, ${invalid} inválidos.`, imported > 0 ? "success" : "info");
    });

    // Modal Confirmar Saída do Jogo
    document.getElementById("btn-stay-game").addEventListener("click", () => {
      state.pendingTab = null;
      document.getElementById("modal-confirm-leave").classList.add("hidden");
      if (state.activeSession && state.activeSession.step === "play") resumeTurnTimer();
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
    if (!restored) state.activeSession = createEmptyBairroSession(deepPerfil);

    if (window.location.hash === "#admin") {
      if (!state.adminUnlocked) switchTab("hub", true);
      switchTab("admin", true);
      return;
    }

    if (restored && (state.activeSession.step === "play" || state.activeSession.step === "feedback")) {
      switchTab("jogo", true);
      return;
    }

    if (deepPerfil === "jogador") { applyBilateralChoice("jogador"); return; }
    if (deepPerfil === "dev") { applyBilateralChoice("dev"); return; }
    if (deepPerfil === "investidor") { applyBilateralChoice("investidor"); return; }

    // Por padrão, abre na Vitrine "Jogos & Estúdios"
    switchTab("hub", true);
    if (!restored && sessionStorage.getItem(STORAGE_KEYS.guideSeen) !== "1") {
      document.getElementById("modal-bilateral").classList.remove("hidden");
    }
  }

  init();
})();
