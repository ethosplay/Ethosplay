// ============================================================================
// EthosPlay v3.0 ("Editorial Indie Quente") — Engine SPA
// Jogo Piloto "Dia 30", Vitrine Humana de Jogos & Manifestos, e Painel #admin
// Compatível 100% com o Google Apps Script (Code.gs) já implantado.
// ============================================================================

(function () {
  "use strict";

  // --------------------------------------------------------------------------
  // 1. CONSTANTES CONFIGURÁVEIS (Preservam integração ativa com Google Sheets)
  // --------------------------------------------------------------------------
  const WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbxdiu6YFXkxwARAV6n9iBGe-X3KzsK5Ps-w1P004ZHEl7Xl58rl8fNmG8iGqMKnJ29Xzg/exec";
  const APP_TOKEN = "ethosplay-v21"; // Deve bater exatamente com APP_TOKEN em Code.gs
  const SHEETS_VIEW_URL = ""; // Link opcional da planilha exibido no #admin
  const ADMIN_PIN = "2026"; // Trava local anti-clique acidental em dispositivos compartilhados
  const MAX_HESITATION_SECONDS = 120; // Teto de winsorização por cena (segundos)
  const MIN_VALID_GAME_SECONDS = 10; // Abaixo disso marca amostraValida: false
  const SCHEMA_VERSION = "3.0";

  const STORAGE_KEYS = {
    field: "ethosplay_field_records_v30",
    hub: "ethosplay_hub_events_v30",
    starts: "ethosplay_session_starts_v30",
    draft: "ethosplay_draft",
    summaryCache: "ethosplay_summary_cache_v30",
    adminUnlocked: "ethosplay_admin_unlocked_v30",
    guideSeen: "ethosplay_guide_seen_v30"
  };

  const DATA = window.ETHOS_DATA;
  const CFG = DATA.DIA30_CONFIG;

  // --------------------------------------------------------------------------
  // 2. ÍCONES SVG LIMPOS (Zero emojis como ícones de UI)
  // --------------------------------------------------------------------------
  const ICONS = {
    wallet: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>`,
    heart: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
    users: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    compass: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`,
    leaf: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
    spark: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/></svg>`,
    clock: `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    shield: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    copy: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`,
    share: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/></svg>`
  };

  // --------------------------------------------------------------------------
  // 3. HELPERS DE SEGURANÇA, MOEDA, UTF-8 BASE64 E CÁLCULOS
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

  // Fórmula simétrica de Marx & Cummings (idêntica ao Code.gs para #admin)
  function calcNormalizedChange(prePct, posPct) {
    if (posPct >= prePct) {
      return prePct < 100 ? +(((posPct - prePct) / (100 - prePct)) * 100).toFixed(1) : null;
    }
    return prePct > 0 ? +(((posPct - prePct) / prePct) * 100).toFixed(1) : 0;
  }

  function classifyArchetype(divida, cofrinho, futuro, paz, conexoes) {
    if (divida === 0 && cofrinho >= 350 && futuro >= 65) return "Guardião do Fim do Mês";
    if (divida === 0 && conexoes >= 70 && paz >= 65) return "Equilibrista de Rolês";
    if (divida > 0 && divida <= 450) return "Sobrevivente do Pix";
    if (divida > 450) return "Refém da Fatura";
    return "Equilibrista de Rolês";
  }

  function describeArchetype(archetype, sess) {
    if (archetype === "Guardião do Fim do Mês") {
      return `Você fechou os 30 dias sem dívidas e com ${formatBRL(sess.cofrinho)} guardados no cofrinho. Soube dizer "não" no momento certo sem perder sua paz.`;
    }
    if (archetype === "Equilibrista de Rolês") {
      return `Você atravessou o mês mantendo vínculos fortes com quem importa e zero dívidas no cartão. Um passinho a mais na reserva deixa seu próximo mês ainda mais leve.`;
    }
    if (archetype === "Sobrevivente do Pix") {
      return `O mês trouxe apertos e você terminou com ${formatBRL(sess.divida)} pendentes na fatura, mas segurou as pontas como deu. Pequenos ajustes no Dia 01 já mudam esse jogo.`;
    }
    return `As parcelas e imprevistos se somaram e a fatura chegou a ${formatBRL(sess.divida)}. A boa notícia é que sentir essa bola de neve aqui dentro não custa nada no mundo real!`;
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
    setTimeout(() => el.remove(), 3600);
  }

  // --------------------------------------------------------------------------
  // 4. ESTADO GLOBAL & PERSISTÊNCIA LOCAL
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
    hubFilterVibe: "Todos",
    hubFocusCuradoria: false,
    remoteSummary: null,
    remoteSourceStatus: "idle",
    fieldRecords: loadJsonArray(STORAGE_KEYS.field),
    hubEvents: loadJsonArray(STORAGE_KEYS.hub),
    sessionStarts: loadJsonArray(STORAGE_KEYS.starts),
    activeSession: null,
    timer: {
      sceneIdx: null,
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
      showToast("Armazenamento local do navegador está cheio.", "warning");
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
      expectation: DATA.PRE_EXPECTATION_TAGS[0],
      aePre: 3, // Confiança prévia leve (1–5)
      lgpdConsent: false,
      ref: deepRef,
      step: "intro", // intro | play | feedback | wrapped
      startSent: false,
      enviado: false,
      syncStatus: "pending",
      // Estado do Dia 30 (7 cenas: índice 0..6)
      sceneIdx: 0,
      awaitingNextDay: false,
      lastReaction: null,
      saldo: CFG.saldoInicial,
      cofrinho: CFG.cofrinhoInicial,
      divida: CFG.dividaInicial,
      paz: CFG.pazInicial,
      conexoes: CFG.conexoesInicial,
      futuro: CFG.futuroInicial,
      parcelaAtiva: false,
      parcelaCount: 0,
      houvePausa: false,
      betOutcome: "",
      sceneLogs: [],
      // Pós-jogo humano (feedback)
      aePos: 4,
      vontadeJogos: 4,
      nps: null,
      feedback: "",
      finalRecord: null
    };
  }

  function saveDraft() {
    if (!state.activeSession || state.activeSession.step === "wrapped") return;
    try {
      sessionStorage.setItem(STORAGE_KEYS.draft, JSON.stringify(state.activeSession));
    } catch (_e) {
      // Ignora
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
      if (parsed && parsed.sessionId && parsed.step && parsed.step !== "wrapped") {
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
  // 5. CRONÔMETRO FURTIVO POR CENA (COM PAUSA EM VISIBILITYCHANGE)
  // --------------------------------------------------------------------------
  function startSceneTimer(idx) {
    state.timer.sceneIdx = idx;
    state.timer.accumulatedMs = 0;
    state.timer.startedAtMs = document.hidden ? null : performance.now();
    state.timer.paused = Boolean(document.hidden);
  }

  function pauseSceneTimer() {
    if (state.timer.sceneIdx === null || state.timer.paused) return;
    if (state.timer.startedAtMs !== null) {
      state.timer.accumulatedMs += performance.now() - state.timer.startedAtMs;
      state.timer.startedAtMs = null;
    }
    state.timer.paused = true;
    if (state.activeSession && state.activeSession.step === "play" && !state.activeSession.awaitingNextDay) {
      state.activeSession.houvePausa = true;
      saveDraft();
    }
  }

  function resumeSceneTimer() {
    if (state.timer.sceneIdx === null || !state.timer.paused) return;
    state.timer.startedAtMs = performance.now();
    state.timer.paused = false;
  }

  function stopSceneTimerSeconds() {
    if (state.timer.sceneIdx === null) return 0;
    if (!state.timer.paused && state.timer.startedAtMs !== null) {
      state.timer.accumulatedMs += performance.now() - state.timer.startedAtMs;
    }
    const sec = Math.min(MAX_HESITATION_SECONDS, Math.max(0.1, state.timer.accumulatedMs / 1000));
    state.timer.sceneIdx = null;
    state.timer.startedAtMs = null;
    state.timer.accumulatedMs = 0;
    state.timer.paused = false;
    return Number(sec.toFixed(1));
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      pauseSceneTimer();
    } else if (state.activeTab === "jogo" && state.activeSession && state.activeSession.step === "play" && !state.activeSession.awaitingNextDay) {
      resumeSceneTimer();
    }
  });

  // --------------------------------------------------------------------------
  // 6. SINCRONIZAÇÃO WEBHOOK (POST COM RETRY + GET CACHE 60s)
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
      return (json && json.ok === true) ? { ok: true, data: json } : { ok: false, error: (json && json.error) || "invalid_json" };
    } finally {
      clearTimeout(timerId);
    }
  }

  async function postToWebhook(payload) {
    if (!WEBHOOK_URL || !WEBHOOK_URL.trim()) return { ok: false, reason: "no_webhook" };
    const enriched = Object.assign({}, payload, {
      appToken: APP_TOKEN,
      schemaVersion: SCHEMA_VERSION
    });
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
        // Ignora cache inválido
      }
    }

    state.remoteSourceStatus = "loading";
    const sep = WEBHOOK_URL.includes("?") ? "&" : "?";
    const controller = new AbortController();
    const timerId = setTimeout(() => controller.abort(), 10000);
    try {
      const res = await fetch(WEBHOOK_URL + sep + "action=summary", {
        method: "GET",
        redirect: "follow",
        signal: controller.signal
      });
      if (!res.ok) throw new Error("http_" + res.status);
      const json = await res.json();
      if (!json || json.ok !== true) throw new Error("invalid_summary");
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
  // 7. MÉTRICAS CONSOLIDADAS (USADAS DE FORMA HUMANA NA VITRINE E TÉCNICA NO #ADMIN)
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
    let prom = 0, neut = 0, detr = 0, nNps = 0, sumNps = 0, pauseCount = 0;

    campo.forEach((r) => {
      sumPre += Number(r.prePct || 0);
      sumPos += Number(r.posPct || 0);
      sumAeDelta += Number(r.aeDelta || 0);
      sumTempo += Number(r.tempoMedioS || 0);
      if (r.houvePausa) pauseCount++;
      const nps = Number(r.nps);
      if (Number.isFinite(nps) && nps >= 0 && nps <= 10) {
        nNps++;
        sumNps += nps;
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
    const avgScore10 = nNps ? +(sumNps / nNps).toFixed(1) : null;

    let capitalMobilizado = 0, talentosCount = 0, receitaB2B = 0, curadoriaCount = 0;
    const desafiosMap = {};
    hub.forEach((ev) => {
      if (ev.subtipo === "aporte") capitalMobilizado = roundBRL(capitalMobilizado + Number(ev.valor || 0));
      if (ev.subtipo === "talento") {
        talentosCount++;
        receitaB2B = roundBRL(receitaB2B + Number(ev.valor || 0));
      }
      if (ev.subtipo === "curadoria") {
        curadoriaCount++;
        if (ev.gargalo) desafiosMap[ev.gargalo] = (desafiosMap[ev.gargalo] || 0) + 1;
      }
    });

    return {
      nTotal,
      nValidos,
      sessoesIniciadas: denom,
      pauseCount,
      avgScore10,
      pi4060: {
        meanPre,
        meanPos,
        deltaPP: +(meanPos - meanPre).toFixed(1),
        normChangePct,
        aeDeltaMedio: nValidos ? +(sumAeDelta / nValidos).toFixed(2) : 0
      },
      oi6213: {
        taxaConclusaoPct: completionPct,
        tempoMedioHesitacaoS: nValidos ? +(sumTempo / nValidos).toFixed(1) : 0
      },
      nps: { score: npsScore, validResponses: nNps, promotores: prom, neutros: neut, detratores: detr },
      hub: {
        fp1648Capital: capitalMobilizado,
        originationFee5Pct: roundBRL(capitalMobilizado * 0.05),
        pi1985Talentos: talentosCount,
        receitaB2B,
        curadoriaCount,
        desafiosMap
      },
      rows: allCampo
    };
  }

  function resolveHumanCommunityPulse() {
    const localReal = computeLocalMetrics(false, true);
    if (state.remoteSummary && state.remoteSummary.ok) {
      const cap = Math.max(state.remoteSummary.hub.fp1648Capital || 0, localReal.hub.fp1648Capital);
      return {
        fonte: "Atualizado com a comunidade",
        jogadores: state.remoteSummary.nValidosReal || 0,
        conclusaoPct: state.remoteSummary.oi6213.taxaConclusaoPct || 0,
        aprovacaoPositivaPct: state.remoteSummary.nps.validResponses > 0
          ? Math.round(((state.remoteSummary.nps.promotores + state.remoteSummary.nps.neutros) / state.remoteSummary.nps.validResponses) * 100)
          : null,
        apoioComunitario: cap
      };
    }
    if (DATA.SNAPSHOT_CAMPO_VERIFICADO) {
      const snap = DATA.SNAPSHOT_CAMPO_VERIFICADO;
      return {
        fonte: "Base verificada",
        jogadores: snap.nValidosReal || 0,
        conclusaoPct: (snap.oi6213 && snap.oi6213.taxaConclusaoPct) || 0,
        aprovacaoPositivaPct: null,
        apoioComunitario: Math.max((snap.hub && snap.hub.fp1648Capital) || 0, localReal.hub.fp1648Capital)
      };
    }
    return {
      fonte: localReal.nValidos > 0 ? "Seu navegador" : "Primeiros testes em andamento",
      jogadores: localReal.nValidos,
      conclusaoPct: localReal.oi6213.taxaConclusaoPct,
      aprovacaoPositivaPct: localReal.nps.validResponses > 0
        ? Math.round(((localReal.nps.promotores + localReal.nps.neutros) / localReal.nps.validResponses) * 100)
        : null,
      apoioComunitario: localReal.hub.fp1648Capital
    };
  }

  // --------------------------------------------------------------------------
  // 8. NAVEGAÇÃO & MODAIS
  // --------------------------------------------------------------------------
  function updateNavHighlight() {
    const btnJogo = document.getElementById("nav-tab-jogo");
    const btnHub = document.getElementById("nav-tab-hub");
    const base = "inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ";
    btnJogo.className = base + (state.activeTab === "jogo" ? "bg-ink text-paper shadow-xs" : "text-muted hover:text-ink");
    btnHub.className = base + (state.activeTab === "hub" ? "bg-ink text-paper shadow-xs" : "text-muted hover:text-ink");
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

    if (state.activeTab === "jogo" && targetTab !== "jogo") {
      pauseSceneTimer();
    }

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

  function closeBilateralModal() {
    document.getElementById("modal-bilateral").classList.add("hidden");
    try { sessionStorage.setItem(STORAGE_KEYS.guideSeen, "1"); } catch (_e) {}
  }

  function applyBilateralChoice(perfilKey) {
    closeBilateralModal();
    if (perfilKey === "jogador") {
      if (!state.activeSession) state.activeSession = createEmptySession("jogador");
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
  // 9. CAMADA 1: ENGINE DO JOGO "DIA 30" (LEVE, VISUAL E INTERATIVO)
  // --------------------------------------------------------------------------
  function deductSaldo(sess, amount) {
    const novo = roundBRL(sess.saldo - amount);
    if (novo < 0) {
      const deficit = roundBRL(Math.abs(novo));
      sess.saldo = 0;
      sess.divida = roundBRL(sess.divida + deficit);
      return deficit;
    }
    sess.saldo = novo;
    return 0;
  }

  function handleSceneChoice(letter) {
    const sess = state.activeSession;
    if (!sess || sess.awaitingNextDay) return;

    const scene = DATA.DIA30_SCENES[sess.sceneIdx];
    const opt = scene.opcoes.find((o) => o.letra === letter);
    if (!opt) return;

    const elapsedSec = stopSceneTimerSeconds();
    const prev = {
      saldo: sess.saldo,
      cofrinho: sess.cofrinho,
      divida: sess.divida,
      paz: sess.paz,
      conexoes: sess.conexoes,
      futuro: sess.futuro
    };

    let reacao = opt.reacao || "";
    let alertaTexto = "";

    // Validações condicionais
    if (opt.requerCofrinho && sess.cofrinho < opt.requerCofrinho) return;
    if (opt.requerDivida && sess.divida <= 0) return;
    if (opt.requerSemDividaESaldo && (sess.divida > 0 || sess.saldo < opt.requerSemDividaESaldo)) return;

    // Aplicação específica por cena
    if (opt.ativaParcela) {
      sess.parcelaAtiva = true;
      sess.parcelaCount = 3;
    }
    if (opt.usaSaldoSeTiver) {
      const custo = sess.saldo >= opt.usaSaldoSeTiver ? opt.usaSaldoSeTiver : 0;
      if (custo > 0) deductSaldo(sess, custo);
      else reacao = "Gabi: 'Sem estresse! A gente faz um rolê caseiro zero custo então.' — Conexão intacta sem estourar o bolso.";
    }
    if (opt.requerCofrinho) {
      const gasto = Math.min(sess.cofrinho, 400);
      sess.cofrinho = roundBRL(sess.cofrinho - gasto);
      const falta = roundBRL(400 - gasto);
      if (falta > 0) {
        const overflow = deductSaldo(sess, falta);
        if (overflow > 0) alertaTexto = `Faltou ${formatBRL(overflow)} no caixa e entrou na fatura.`;
      }
    }
    if (opt.usaSaldoExato) {
      const overflow = deductSaldo(sess, opt.usaSaldoExato);
      if (overflow > 0) alertaTexto = `Seu saldo não cobriu tudo: ${formatBRL(overflow)} foi para a fatura.`;
    }
    if (opt.betRecusou) {
      sess.betOutcome = "recusou";
    }
    if (opt.apostaValor) {
      const v = opt.apostaValor;
      const overflow = deductSaldo(sess, v);
      const ganhou = Math.random() < CFG.betWinProb;
      sess.betOutcome = ganhou ? "ganhou" : "perdeu";
      if (ganhou) {
        const premio = roundBRL(v * CFG.betOdd);
        sess.saldo = roundBRL(sess.saldo + premio);
        reacao = `Bruno: 'BATEU!! ${formatBRL(premio)} na conta!' — Deu bom hoje por pura sorte, mas cuidado com a armadilha de achar que isso se repete.`;
      } else {
        reacao = `Bruno: 'Putz, um gol aos 47 derrubou a combinada...' — ${formatBRL(v)} foram embora em segundos.`;
        if (overflow > 0) alertaTexto = `A aposta ainda puxou ${formatBRL(overflow)} pro cartão!`;
      }
    }
    if (opt.requerDivida) {
      const abatido = roundBRL(Math.min(sess.divida, 350));
      sess.divida = roundBRL(sess.divida - abatido);
      const sobra = roundBRL(350 - abatido);
      if (sobra > 0) sess.cofrinho = roundBRL(sess.cofrinho + sobra);
    }

    // Deltas padrão declarados na opção
    const d = opt.deltas || {};
    if (d.saldo) {
      if (d.saldo < 0) {
        const overflow = deductSaldo(sess, Math.abs(d.saldo));
        if (overflow > 0) alertaTexto = `Saldo zerou e ${formatBRL(overflow)} entrou na fatura.`;
      } else {
        sess.saldo = roundBRL(sess.saldo + d.saldo);
      }
    }
    if (d.cofrinho) sess.cofrinho = roundBRL(sess.cofrinho + d.cofrinho);
    if (d.divida) sess.divida = roundBRL(sess.divida + d.divida);
    if (d.paz) sess.paz = clamp(sess.paz + d.paz, 0, 100);
    if (d.conexoes) sess.conexoes = clamp(sess.conexoes + d.conexoes, 0, 100);
    if (d.futuro) sess.futuro = clamp(sess.futuro + d.futuro, 0, 100);

    sess.sceneLogs.push({ dia: scene.dia, choice: letter, seconds: elapsedSec });
    sess.lastReaction = {
      remetente: scene.remetente,
      reacao,
      alertaTexto,
      deltas: {
        saldo: roundBRL(sess.saldo - prev.saldo),
        cofrinho: roundBRL(sess.cofrinho - prev.cofrinho),
        divida: roundBRL(sess.divida - prev.divida),
        paz: sess.paz - prev.paz,
        conexoes: sess.conexoes - prev.conexoes,
        futuro: sess.futuro - prev.futuro
      }
    };
    sess.awaitingNextDay = true;
    saveDraft();
    renderJogo();
  }

  function advanceNextDay() {
    const sess = state.activeSession;
    if (!sess) return;
    sess.awaitingNextDay = false;
    sess.lastReaction = null;

    if (sess.sceneIdx < DATA.DIA30_SCENES.length - 1) {
      sess.sceneIdx += 1;
      const nextScene = DATA.DIA30_SCENES[sess.sceneIdx];

      // Eventos automáticos realistas ao virar o Dia 25 (fatura + freela + rendimento)
      if (nextScene.dia === 25) {
        const notes = [];
        sess.saldo = roundBRL(sess.saldo + CFG.sobraDia25);
        notes.push(`+${formatBRL(CFG.sobraDia25)} de um freela rápido entrou na conta`);
        if (sess.cofrinho > 0) {
          const rend = roundBRL(sess.cofrinho * CFG.rendimentoCofrinho);
          sess.cofrinho = roundBRL(sess.cofrinho + rend);
          notes.push(`Cofrinho rendeu +${formatBRL(rend)}`);
        }
        if (sess.parcelaAtiva) {
          const overflow = deductSaldo(sess, CFG.parcelaValor);
          notes.push(`Parcela do fone (${formatBRL(CFG.parcelaValor)}) caiu na fatura`);
          if (overflow > 0) notes.push(`Saldo não cobriu e ${formatBRL(overflow)} foi pro cartão`);
        }
        if (sess.divida > 0) {
          const juros = roundBRL(sess.divida * CFG.jurosRotativo);
          sess.divida = roundBRL(sess.divida + juros);
          notes.push(`Rotativo do cartão somou +${formatBRL(juros)} de juros`);
        }
        sess.day25Notes = notes;
      } else {
        sess.day25Notes = null;
      }

      saveDraft();
      renderJogo();
      startSceneTimer(sess.sceneIdx);
    } else {
      sess.step = "feedback";
      saveDraft();
      renderJogo();
    }
  }

  function finalizeDia30AndSubmit() {
    const sess = state.activeSession;
    if (!sess || sess.enviado) return;

    // Mapeia respostas humanas leves para o schema compatível com o Code.gs já implantado
    const prePct = clamp(Math.round(Number(sess.aePre || 3) * 20), 0, 100);
    const posPct = clamp(Math.round(((Number(sess.aePos || 3) + Number(sess.vontadeJogos || 3)) / 10) * 100), 0, 100);
    const deltaPP = +(posPct - prePct).toFixed(1);
    const normChangePct = calcNormalizedChange(prePct, posPct);
    const aeDelta = +(Number(sess.aePos) - Number(sess.aePre)).toFixed(2);

    const logs = sess.sceneLogs;
    const tempoTotalRodadas = +logs.reduce((acc, item) => acc + Number(item.seconds || 0), 0).toFixed(1);
    const tempoMedioS = logs.length ? +(Math.min(120, tempoTotalRodadas / logs.length)).toFixed(1) : 0;

    let slowest = logs[0] || { dia: 1, seconds: 0 };
    logs.forEach((l) => { if (l.seconds > slowest.seconds) slowest = l; });
    const rodadaMaisLenta = ("D" + slowest.dia + " (" + slowest.seconds + "s)").slice(0, 12);
    const trilha = logs.map((l) => "D" + l.dia + "-" + l.choice).join(", ").slice(0, 60);

    const perfilEconomico = classifyArchetype(sess.divida, sess.cofrinho, sess.futuro, sess.paz, sess.conexoes);
    const amostraValida = tempoTotalRodadas >= MIN_VALID_GAME_SECONDS;
    const feedbackClean = (sess.feedback || "").trim();
    const feedbackPayload = (`[Exp: ${sess.expectation}] ` + feedbackClean).trim().slice(0, 500);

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
      aePre: Number(sess.aePre),
      aePos: Number(sess.aePos),
      aeDelta,
      tempoMedioS,
      tempoTotalRodadas,
      rodadaMaisLenta,
      houvePausa: Boolean(sess.houvePausa),
      amostraValida,
      trilha,
      betOutcome: (sess.betOutcome || "").slice(0, 16),
      perfilEconomico: perfilEconomico.slice(0, 40),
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
          showToast("Obrigado! Seu retorno já chegou para a equipe.", "success");
        } else {
          sess.syncStatus = "error";
          showToast("Salvo aqui no aparelho — se quiser, copie o recibo abaixo.", "warning");
        }
        if (state.activeTab === "jogo" && state.activeSession && state.activeSession.step === "wrapped") {
          renderJogo();
        }
      });
    }
  }

  function buildReceiptText(record) {
    const tokenPayload = encodeBase64Utf8(JSON.stringify(record));
    return [
      "=== RECIBO ETHOSPLAY • DIA 30 ===",
      "Código: " + record.codigo + " | Perfil: " + record.perfil,
      "Estilo no Mês: " + record.perfilEconomico,
      "Nota de Experiência: " + record.nps + "/10",
      "<<<ETHOS-RECIBO:" + tokenPayload + ">>>"
    ].join("\n");
  }

  function renderMetersHtml(sess) {
    const meterItem = (icon, label, valText, pct, barColor, textTone) => `
      <div class="bg-sand/60 rounded-2xl p-2.5 border border-ink/8">
        <div class="flex items-center justify-between gap-1 text-[11px] text-muted mb-1">
          <span class="inline-flex items-center gap-1 font-medium">${icon}<span>${label}</span></span>
          <span class="font-mono font-semibold ${textTone || "text-ink"}">${valText}</span>
        </div>
        <div class="w-full h-1.5 bg-ink/10 rounded-full overflow-hidden">
          <div class="h-full ${barColor} transition-all duration-300 rounded-full" style="width:${clamp(pct, 0, 100)}%"></div>
        </div>
      </div>
    `;

    return `
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-4">
        ${meterItem(ICONS.wallet, "Bolso", formatBRL(sess.saldo), Math.round((sess.saldo / 700) * 100), "bg-forest", "text-forest")}
        ${meterItem(ICONS.heart, "Paz Mental", sess.paz + "%", sess.paz, sess.paz >= 50 ? "bg-ocre" : "bg-terracotta", "text-ink")}
        ${meterItem(ICONS.users, "Conexões", sess.conexoes + "%", sess.conexoes, "bg-plum", "text-ink")}
        ${meterItem(ICONS.compass, "Futuro", sess.futuro + "%", sess.futuro, "bg-forest", "text-ink")}
      </div>
      <div class="flex flex-wrap items-center justify-between gap-2 text-xs px-1 mb-4 text-muted">
        <span>Cofrinho: <strong class="text-forest font-mono">${formatBRL(sess.cofrinho)}</strong></span>
        ${sess.parcelaAtiva ? `<span class="px-2 py-0.5 rounded-full bg-ocre/15 text-ink font-medium text-[11px]">Parcela do fone ativa (${formatBRL(CFG.parcelaValor)})</span>` : ""}
        <span>Fatura no cartão: <strong class="${sess.divida > 0 ? "text-terracotta" : "text-ink"} font-mono">${formatBRL(sess.divida)}</strong></span>
      </div>
    `;
  }

  function renderJogo() {
    const container = document.getElementById("view-jogo");
    if (!state.activeSession) state.activeSession = createEmptySession(deepPerfil);
    const sess = state.activeSession;

    // 1. ENTRADA RÁPIDA (Sem cara de formulário burocrático)
    if (sess.step === "intro") {
      const isMinor = sess.faixaEtaria === "<18";
      container.innerHTML = `
        <div class="grid lg:grid-cols-12 gap-6 items-start">
          <!-- Coluna Visual: Capa do Piloto -->
          <div class="lg:col-span-5 space-y-4">
            <div class="card-editorial rounded-3xl overflow-hidden">
              <div class="relative aspect-video bg-sand">
                <img src="./cover-dia30.png" alt="Ilustração do jogo Dia 30" class="w-full h-full object-cover" />
                <span class="absolute top-3 left-3 px-3 py-1 rounded-full bg-paper/95 text-ink text-[11px] font-bold border border-ink/10 shadow-xs">
                  Piloto Jogável • ~3 min
                </span>
              </div>
              <div class="p-5">
                <div class="text-[11px] font-bold uppercase tracking-widest text-terracotta mb-1">Núcleo EthosPlay • São Paulo</div>
                <h1 class="font-display text-2xl sm:text-3xl font-bold text-ink leading-tight mb-2">Dia 30</h1>
                <p class="text-sm text-muted leading-relaxed">
                  Um mês inteiro cabe em 7 conversas reais no celular: salário caindo, grupo chamando pro feriado, notebook quebrando e aquela "combinada garantida". Sem prova chata — só suas escolhas e o estrago (ou alívio) no fim do mês.
                </p>
              </div>
            </div>
          </div>

          <!-- Coluna de Entrada Leve -->
          <div class="lg:col-span-7 card-editorial rounded-3xl p-5 sm:p-7">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
              <span class="inline-flex items-center gap-1.5 text-xs font-semibold text-forest bg-forest/10 px-3 py-1 rounded-full">
                ${ICONS.shield} <span>100% anônimo • Código ${escapeHtml(sess.codigo)}</span>
              </span>
              <span class="inline-flex items-center gap-1 text-xs text-muted">
                ${ICONS.clock} <span>7 cenas rápidas</span>
              </span>
            </div>

            <form id="form-intro-dia30" class="space-y-4">
              <div>
                <span class="block text-xs font-bold text-ink mb-2">Quem está jogando agora?</span>
                <div class="flex flex-wrap gap-2">
                  {PROFILES}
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
                <span class="block text-xs font-bold text-ink mb-1.5">O que você espera encontrar antes de apertar Play?</span>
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
                <span class="block text-xs font-bold text-ink mb-1.5">Antes de começar: quão tranquilo(a) você se sente hoje lidando com imprevistos de grana?</span>
                <div class="grid grid-cols-5 gap-2">
                  ${[1, 2, 3, 4, 5].map((n) => `
                    <button type="button" data-pre-conf="${n}"
                      class="py-2 rounded-xl border text-xs font-bold cursor-pointer transition ${sess.aePre === n ? "border-forest bg-forest text-paper" : "border-ink/15 bg-white text-ink hover:border-forest"}">
                      ${n}
                    </button>
                  `).join("")}
                </div>
                <div class="flex justify-between text-[10px] text-muted mt-1">
                  <span>1 = No sufoco</span>
                  <span>5 = Bem tranquilo(a)</span>
                </div>
              </div>

              <label class="flex items-start gap-2.5 p-3 rounded-2xl bg-sand/60 border border-ink/10 cursor-pointer">
                <input id="intro-lgpd" type="checkbox" ${sess.lgpdConsent ? "checked" : ""} required class="mt-0.5 w-4 h-4 accent-terracotta" />
                <span class="text-xs text-muted leading-relaxed">
                  Topar participar de forma anônima? Suas escolhas e impressões ajudam a melhorar o projeto (sem guardar dados pessoais).
                </span>
              </label>

              <button type="submit" class="w-full py-3.5 rounded-2xl bg-terracotta hover:bg-terracotta/90 text-paper font-bold text-sm sm:text-base btn-tactile cursor-pointer">
                Abrir meu celular — Começar Dia 01
              </button>
            </form>
          </div>
        </div>
      `.replace("{PROFILES}", ["Estudante/Jogador", "Desenvolvedor/Estúdio", "Investidor/Mentor", "Outro"].map((p) => `
        <button type="button" data-intro-perfil="${p}"
          class="px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition ${sess.perfil === p ? "border-ink bg-ink text-paper" : "border-ink/15 bg-white text-muted hover:text-ink"}">
          ${p}
        </button>
      `).join(""));

      container.querySelectorAll("[data-intro-perfil]").forEach((b) => {
        b.addEventListener("click", () => { sess.perfil = b.getAttribute("data-intro-perfil"); saveDraft(); renderJogo(); });
      });
      container.querySelectorAll("[data-age]").forEach((b) => {
        b.addEventListener("click", () => {
          sess.faixaEtaria = b.getAttribute("data-age");
          if (sess.faixaEtaria === "<18") sess.apelido = "";
          saveDraft();
          renderJogo();
        });
      });
      container.querySelectorAll("[data-exp]").forEach((b) => {
        b.addEventListener("click", () => { sess.expectation = b.getAttribute("data-exp"); saveDraft(); renderJogo(); });
      });
      container.querySelectorAll("[data-pre-conf]").forEach((b) => {
        b.addEventListener("click", () => { sess.aePre = Number(b.getAttribute("data-pre-conf")); saveDraft(); renderJogo(); });
      });

      document.getElementById("form-intro-dia30").addEventListener("submit", (e) => {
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
        sess.sceneIdx = 0;
        sess.awaitingNextDay = false;
        saveDraft();
        renderJogo();
        startSceneTimer(0);
      });
      return;
    }

    // 2. SIMULAÇÃO ESTILO CELULAR INTERATIVO ("DIA 30")
    if (sess.step === "play") {
      const scene = DATA.DIA30_SCENES[sess.sceneIdx];
      const progressPct = Math.round(((sess.sceneIdx + 1) / DATA.DIA30_SCENES.length) * 100);

      if (!sess.awaitingNextDay) {
        if (state.timer.sceneIdx !== sess.sceneIdx) startSceneTimer(sess.sceneIdx);
        else if (state.timer.paused && !document.hidden) resumeSceneTimer();
      }

      const day25Banner = (sess.day25Notes && sess.day25Notes.length && !sess.awaitingNextDay) ? `
        <div class="mb-4 p-3 rounded-2xl bg-ocre/15 border border-ocre/30 text-xs text-ink">
          <div class="font-bold mb-1">Atualização do dia 25:</div>
          <ul class="list-disc pl-4 space-y-0.5 text-muted">
            ${sess.day25Notes.map((n) => `<li>${escapeHtml(n)}</li>`).join("")}
          </ul>
        </div>
      ` : "";

      let bodyHtml = "";
      if (sess.awaitingNextDay && sess.lastReaction) {
        const lr = sess.lastReaction;
        const deltaChips = [];
        if (lr.deltas.saldo !== 0) deltaChips.push(`Bolso ${lr.deltas.saldo > 0 ? "+" : ""}${formatBRL(lr.deltas.saldo)}`);
        if (lr.deltas.cofrinho !== 0) deltaChips.push(`Cofrinho ${lr.deltas.cofrinho > 0 ? "+" : ""}${formatBRL(lr.deltas.cofrinho)}`);
        if (lr.deltas.divida !== 0) deltaChips.push(`Fatura ${lr.deltas.divida > 0 ? "+" : ""}${formatBRL(lr.deltas.divida)}`);
        if (lr.deltas.paz !== 0) deltaChips.push(`Paz ${lr.deltas.paz > 0 ? "+" : ""}${lr.deltas.paz}%`);
        if (lr.deltas.conexoes !== 0) deltaChips.push(`Conexões ${lr.deltas.conexoes > 0 ? "+" : ""}${lr.deltas.conexoes}%`);

        bodyHtml = `
          <div class="space-y-4">
            <div class="p-4 rounded-2xl bg-sand/70 border border-ink/10">
              <div class="text-[11px] font-bold uppercase tracking-wider text-muted mb-1">${escapeHtml(lr.remetente)}</div>
              <p class="text-sm sm:text-base font-medium text-ink leading-relaxed">${escapeHtml(lr.reacao)}</p>
            </div>
            ${lr.alertaTexto ? `
              <div class="p-3 rounded-2xl bg-terracotta/10 border border-terracotta/30 text-xs font-semibold text-terracotta">
                ${escapeHtml(lr.alertaTexto)}
              </div>
            ` : ""}
            ${deltaChips.length ? `
              <div class="flex flex-wrap gap-1.5">
                ${deltaChips.map((ch) => `<span class="px-2.5 py-1 rounded-full bg-paper border border-ink/10 text-[11px] font-mono text-ink">${escapeHtml(ch)}</span>`).join("")}
              </div>
            ` : ""}
            <button id="btn-next-day" type="button" class="w-full py-3.5 rounded-2xl bg-ink hover:bg-ink/90 text-paper font-bold text-sm btn-tactile cursor-pointer">
              ${sess.sceneIdx < DATA.DIA30_SCENES.length - 1 ? "Ir para o " + escapeHtml("Dia " + String(DATA.DIA30_SCENES[sess.sceneIdx + 1].dia).padStart(2, "0")) + " →" : "Fechar o Dia 30 →"}
            </button>
          </div>
        `;
      } else {
        bodyHtml = `
          ${day25Banner}
          <!-- Bolha de Mensagem no Celular -->
          <div class="bg-sand/50 rounded-2xl p-4 border border-ink/10 mb-4">
            <div class="flex items-center gap-3 mb-2.5">
              <div class="w-9 h-9 rounded-full ${escapeHtml(scene.avatarCor)} flex items-center justify-center font-bold text-xs shrink-0">
                ${escapeHtml(scene.avatarIniciais)}
              </div>
              <div>
                <div class="font-bold text-sm text-ink leading-tight">${escapeHtml(scene.remetente)}</div>
                <div class="text-[11px] text-muted">${escapeHtml(scene.contextoDia)} • ${escapeHtml(scene.hora)}</div>
              </div>
            </div>
            <p class="text-sm sm:text-base text-ink leading-relaxed font-medium">
              "${escapeHtml(scene.mensagem)}"
            </p>
          </div>

          <div class="space-y-2.5">
            ${scene.opcoes.map((op) => {
              let disabled = false;
              let lockReason = "";
              if (op.requerCofrinho && sess.cofrinho < op.requerCofrinho) {
                disabled = true;
                lockReason = `Precisa de ${formatBRL(op.requerCofrinho)} no cofrinho`;
              }
              if (op.requerDivida && sess.divida <= 0) {
                disabled = true;
                lockReason = "Você não tem fatura pendente";
              }
              if (op.requerSemDividaESaldo && (sess.divida > 0 || sess.saldo < op.requerSemDividaESaldo)) {
                disabled = true;
                lockReason = sess.divida > 0 ? "Disponível apenas com fatura zerada" : `Precisa de ${formatBRL(op.requerSemDividaESaldo)} no bolso`;
              }
              return `
                <button type="button" data-scene-choice="${op.letra}" ${disabled ? "disabled" : ""}
                  class="w-full text-left p-3.5 sm:p-4 rounded-2xl border transition ${disabled ? "bg-sand/40 border-ink/10 opacity-55 cursor-not-allowed" : "bg-white border-ink/15 hover:border-terracotta hover:bg-terracotta/5 cursor-pointer btn-tactile"}">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="font-semibold text-sm text-ink">${escapeHtml(op.texto)}</span>
                    <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${disabled ? "bg-terracotta/15 text-terracotta" : "bg-sand text-muted"}">
                      ${escapeHtml(disabled ? lockReason : op.tom)}
                    </span>
                  </div>
                </button>
              `;
            }).join("")}
          </div>
        `;
      }

      container.innerHTML = `
        <div class="max-w-xl mx-auto">
          <div class="flex items-center justify-between text-xs text-muted mb-2 px-1">
            <span class="font-display font-bold text-ink text-sm">Dia ${String(scene.dia).padStart(2, "0")} de 30</span>
            <span>Cena ${sess.sceneIdx + 1} de ${DATA.DIA30_SCENES.length}</span>
          </div>
          <div class="w-full h-1.5 bg-sand rounded-full overflow-hidden mb-4">
            <div class="h-full bg-terracotta transition-all duration-300" style="width:${progressPct}%"></div>
          </div>

          ${renderMetersHtml(sess)}

          <!-- Moldura estilo Celular Interativo -->
          <div class="card-editorial rounded-3xl p-4 sm:p-6">
            ${bodyHtml}
          </div>
        </div>
      `;

      container.querySelectorAll("[data-scene-choice]").forEach((b) => {
        b.addEventListener("click", () => handleSceneChoice(b.getAttribute("data-scene-choice")));
      });
      const nextBtn = document.getElementById("btn-next-day");
      if (nextBtn) nextBtn.addEventListener("click", advanceNextDay);
      return;
    }

    // 3. FEEDBACK HUMANO PÓS-JOGO (Rápido e sem prova escolar)
    if (sess.step === "feedback") {
      container.innerHTML = `
        <div class="max-w-xl mx-auto card-editorial rounded-3xl p-5 sm:p-7 space-y-5">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-widest text-forest">Fim do Mês • Sua Opinião</span>
            <h2 class="font-display text-2xl font-bold text-ink mt-1">Como foi viver esse Dia 30?</h2>
            <p class="text-xs text-muted mt-1">Sem gabarito, sem nota de prova — só seu retorno sincero para ajudar os criadores.</p>
          </div>

          <div>
            <label class="block text-xs font-bold text-ink mb-2">1. Depois de jogar, quão preparado(a) você se sente para lidar com pressões parecidas na vida real?</label>
            <div class="grid grid-cols-5 gap-2">
              ${[1, 2, 3, 4, 5].map((n) => `
                <button type="button" data-pos-ae="${n}"
                  class="py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${sess.aePos === n ? "bg-forest border-forest text-paper" : "bg-white border-ink/15 text-ink"}">${n}</button>
              `).join("")}
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-ink mb-2">2. O jogo te deu vontade de experimentar mais jogos brasileiros com propósito?</label>
            <div class="grid grid-cols-5 gap-2">
              ${[1, 2, 3, 4, 5].map((n) => `
                <button type="button" data-pos-vontade="${n}"
                  class="py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${sess.vontadeJogos === n ? "bg-terracotta border-terracotta text-paper" : "bg-white border-ink/15 text-ink"}">${n}</button>
              `).join("")}
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-ink mb-2">3. De 0 a 10, quanto você recomendaria o Dia 30 para um amigo?</label>
            <div class="grid grid-cols-6 sm:grid-cols-11 gap-1.5">
              ${Array.from({ length: 11 }, (_, i) => `
                <button type="button" data-nps="${i}"
                  class="py-2 rounded-xl border text-xs font-bold cursor-pointer ${sess.nps === i ? "bg-ink border-ink text-paper" : "bg-white border-ink/15 text-ink hover:border-ink/40"}">${i}</button>
              `).join("")}
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-ink mb-1.5" for="post-feedback-text">
              Qual cena te surpreendeu mais ou o que você mudaria no jogo? (opcional)
            </label>
            <textarea id="post-feedback-text" rows="3" maxlength="460"
              placeholder="Escreva livremente... (sem colocar nome completo ou telefone)"
              class="w-full p-3 bg-paper/50 border border-ink/15 rounded-2xl text-sm focus:ring-2 focus:ring-terracotta focus:outline-none">${escapeHtml(sess.feedback)}</textarea>
          </div>

          <button id="btn-ver-wrapped" type="button" ${sess.nps === null ? "disabled" : ""}
            class="w-full py-3.5 rounded-2xl font-bold text-sm transition ${sess.nps === null ? "bg-sand text-muted cursor-not-allowed" : "bg-terracotta hover:bg-terracotta/90 text-paper btn-tactile cursor-pointer"}">
            ${sess.nps === null ? "Escolha uma nota de 0 a 10 acima para continuar" : "Revelar meu Resumo do Dia 30 →"}
          </button>
        </div>
      `;

      container.querySelectorAll("[data-pos-ae]").forEach((b) => {
        b.addEventListener("click", () => { sess.aePos = Number(b.getAttribute("data-pos-ae")); saveDraft(); renderJogo(); });
      });
      container.querySelectorAll("[data-pos-vontade]").forEach((b) => {
        b.addEventListener("click", () => { sess.vontadeJogos = Number(b.getAttribute("data-pos-vontade")); saveDraft(); renderJogo(); });
      });
      container.querySelectorAll("[data-nps]").forEach((b) => {
        b.addEventListener("click", () => {
          sess.nps = Number(b.getAttribute("data-nps"));
          const fb = document.getElementById("post-feedback-text");
          if (fb) sess.feedback = fb.value;
          saveDraft();
          renderJogo();
        });
      });
      const fbEl = document.getElementById("post-feedback-text");
      if (fbEl) {
        fbEl.addEventListener("input", () => { sess.feedback = fbEl.value.slice(0, 460); saveDraft(); });
      }
      document.getElementById("btn-ver-wrapped").addEventListener("click", finalizeDia30AndSubmit);
      return;
    }

    // 4. WRAPPED FINAL DO DIA 30
    if (sess.step === "wrapped" && sess.finalRecord) {
      const rec = sess.finalRecord;
      const archetype = rec.perfilEconomico;
      const storySummary = describeArchetype(archetype, sess);
      const syncMsg = {
        synced: "Registrado com sucesso na nuvem do projeto.",
        sending: "Enviando seu retorno...",
        error: "Salvo no seu aparelho (use 'Copiar recibo' se precisar enviar à equipe).",
        local: "Salvo localmente neste navegador."
      }[sess.syncStatus] || "Salvo localmente.";

      const shareUrl = window.location.origin + window.location.pathname + "?perfil=jogador&ref=wrapped";
      const waMsg = encodeURIComponent(
        `Joguei "Dia 30" no EthosPlay e fechei o mês como "${archetype}"! Testa como você se sairia em 3 min: ${shareUrl}`
      );

      container.innerHTML = `
        <div class="max-w-xl mx-auto space-y-5">
          <div class="card-editorial rounded-3xl overflow-hidden">
            <div class="bg-ink text-paper p-6 sm:p-8 relative">
              <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span class="text-[11px] font-bold uppercase tracking-widest text-ocre">Seu Resumo • Dia 30</span>
                <span class="text-[11px] font-mono text-paper/70">${escapeHtml(rec.codigo)}</span>
              </div>
              <h2 class="font-display text-3xl sm:text-4xl font-bold text-paper mb-2">${escapeHtml(archetype)}</h2>
              <p class="text-sm text-paper/85 leading-relaxed">${escapeHtml(storySummary)}</p>
            </div>

            <div class="p-5 sm:p-7 space-y-5">
              ${renderMetersHtml(sess)}

              <div class="p-3 rounded-2xl bg-sand/70 border border-ink/10 text-xs text-muted flex flex-wrap items-center justify-between gap-2">
                <span>${escapeHtml(syncMsg)}</span>
                <span class="font-mono text-[11px]">Tempo médio: ${rec.tempoMedioS}s/cena</span>
              </div>

              <div class="grid sm:grid-cols-2 gap-2.5">
                <a href="https://wa.me/?text=${waMsg}" target="_blank" rel="noopener noreferrer"
                  class="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-forest hover:bg-forest/90 text-paper font-bold text-sm btn-tactile">
                  ${ICONS.share} <span>Compartilhar meu resultado</span>
                </a>
                <button id="btn-goto-hub-final" type="button"
                  class="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-terracotta hover:bg-terracotta/90 text-paper font-bold text-sm btn-tactile cursor-pointer">
                  ${ICONS.spark} <span>Conhecer Jogos &amp; Estúdios</span>
                </button>
              </div>

              <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-ink/10 text-xs">
                <button id="btn-play-again" type="button" class="font-semibold text-ink hover:text-terracotta underline cursor-pointer">
                  Jogar de novo com outras escolhas
                </button>
                <button id="btn-copy-receipt" type="button" class="inline-flex items-center gap-1 text-muted hover:text-ink underline cursor-pointer">
                  ${ICONS.copy} <span>Copiar recibo</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      `;

      document.getElementById("btn-goto-hub-final").addEventListener("click", () => switchTab("hub", true));
      document.getElementById("btn-play-again").addEventListener("click", () => {
        state.activeSession = createEmptySession(deepPerfil);
        renderJogo();
      });
      document.getElementById("btn-copy-receipt").addEventListener("click", async () => {
        const text = buildReceiptText(rec);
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
  // 10. CAMADA 2: VITRINE HUMANA DE JOGOS, MANIFESTOS & COMUNIDADE
  // --------------------------------------------------------------------------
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

        <!-- Manifesto do Estúdio: Conceito, Valores & Meio Ambiente -->
        <div class="p-5 rounded-2xl bg-white border border-ink/15 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="font-display text-lg font-bold text-ink">Manifesto do ${escapeHtml(proj.estudio.nome)}</h3>
            <span class="text-[11px] font-medium text-muted">Desde ${escapeHtml(proj.estudio.fundadoEm)}</span>
          </div>
          <blockquote class="text-sm italic text-ink/90 border-l-2 border-terracotta pl-3 leading-relaxed">
            "${escapeHtml(proj.estudio.manifesto)}"
          </blockquote>
          <div>
            <div class="text-xs font-bold text-ink mb-1.5">O que o estúdio defende na prática:</div>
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

        <!-- Barra de Apoio Humanizada -->
        <div class="p-4 rounded-2xl bg-sand/70 border border-ink/10">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
            <span class="font-bold text-ink">Fôlego para completar esta produção</span>
            <span class="font-mono font-semibold text-forest">${formatBRL(totalApoio)} de ${formatBRL(proj.metaCaptacao)}</span>
          </div>
          <div class="w-full h-2.5 bg-ink/10 rounded-full overflow-hidden mb-2">
            <div class="h-full bg-forest rounded-full transition-all duration-300" style="width:${pct}%"></div>
          </div>
          <p class="text-[11px] text-muted">Combina editais culturais abertos com apoio direto de parceiros — mantendo o estúdio 100% dono da obra.</p>
        </div>

        <div class="flex flex-wrap gap-2.5">
          ${proj.isLive ? `
            <button id="btn-story-play-dia30" type="button" class="flex-1 py-3 px-4 rounded-2xl bg-terracotta text-paper font-bold text-sm btn-tactile cursor-pointer">
              Jogar "Dia 30" agora
            </button>
            <button id="btn-story-apoiar" type="button" class="flex-1 py-3 px-4 rounded-2xl bg-forest text-paper font-bold text-sm btn-tactile cursor-pointer">
              Apoiar ou Mentorar
            </button>
          ` : `
            <button id="btn-story-apoiar-geral" type="button" class="flex-1 py-3 px-4 rounded-2xl bg-ink text-paper font-bold text-sm btn-tactile cursor-pointer">
              Demonstrar interesse em apoiar estúdios assim
            </button>
          `}
        </div>
      </div>
    `;

    document.getElementById("modal-project-story").classList.remove("hidden");
    document.getElementById("btn-close-story-modal").addEventListener("click", () => {
      document.getElementById("modal-project-story").classList.add("hidden");
    });

    const playBtn = document.getElementById("btn-story-play-dia30");
    if (playBtn) {
      playBtn.addEventListener("click", () => {
        document.getElementById("modal-project-story").classList.add("hidden");
        switchTab("jogo", true);
      });
    }
    const apBtn = document.getElementById("btn-story-apoiar") || document.getElementById("btn-story-apoiar-geral");
    if (apBtn) {
      apBtn.addEventListener("click", () => {
        document.getElementById("modal-project-story").classList.add("hidden");
        document.getElementById("modal-aporte").classList.remove("hidden");
      });
    }
  }

  function renderHub() {
    const container = document.getElementById("view-hub");
    const pulse = resolveHumanCommunityPulse();
    const localCuradorias = state.hubEvents.filter((h) => h.origem === "REAL" && h.subtipo === "curadoria");
    const vibes = ["Todos", "Cotidiano & Escolhas", "Natureza & Clima", "Saúde Mental", "Cidade & Trabalho"];

    const filtered = DATA.SHOWCASE_PROJECTS.filter((p) => state.hubFilterVibe === "Todos" || p.vibe === state.hubFilterVibe);

    container.innerHTML = `
      <div class="space-y-10">
        <!-- Hero Editorial Calmo e Humano -->
        <section class="card-editorial rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-white via-paper to-sand/70">
          <div class="max-w-3xl">
            <span class="text-[11px] font-bold uppercase tracking-widest text-terracotta">Vitrine de Jogos &amp; Estúdios</span>
            <h1 class="font-display text-2xl sm:text-4xl font-bold text-ink mt-1.5 mb-3 leading-tight">
              Jogos feitos para serem divertidos primeiro — e transformadores por natureza.
            </h1>
            <p class="text-sm sm:text-base text-muted leading-relaxed mb-5">
              Aqui cada estúdio apresenta o mundo do seu jogo, o que defende e como cuida das pessoas e do meio ambiente. Sem jargões corporativos na vitrine — só histórias que valem ser jogadas e apoiadas.
            </p>

            <!-- Pulso Humano da Comunidade -->
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div class="p-3.5 rounded-2xl bg-white border border-ink/10">
                <div class="text-[11px] text-muted">Pessoas que jogaram o Dia 30</div>
                <div class="font-display text-2xl font-bold text-ink mt-0.5">${pulse.jogadores}</div>
              </div>
              <div class="p-3.5 rounded-2xl bg-white border border-ink/10">
                <div class="text-[11px] text-muted">Chegaram até o final do mês</div>
                <div class="font-display text-2xl font-bold text-forest mt-0.5">${pulse.conclusaoPct}%</div>
              </div>
              <div class="p-3.5 rounded-2xl bg-white border border-ink/10 col-span-2 sm:col-span-1">
                <div class="text-[11px] text-muted">Aprovação da comunidade</div>
                <div class="font-display text-2xl font-bold text-terracotta mt-0.5">${pulse.aprovacaoPositivaPct === null ? "Em coleta" : pulse.aprovacaoPositivaPct + "%"}</div>
              </div>
            </div>
          </div>
        </section>

        ${state.hubFocusCuradoria ? `
          <div class="p-4 rounded-2xl bg-forest/10 border border-forest/25 flex flex-wrap items-center justify-between gap-3 text-xs text-ink">
            <span><strong>Espaço para Estúdios:</strong> Role até o formulário abaixo para inscrever o conceito e os valores do seu jogo, ou jogue o "Dia 30" para sentir nossa pegada.</span>
            <button id="btn-dev-try-game" type="button" class="px-3.5 py-2 rounded-xl bg-forest text-paper font-semibold cursor-pointer">
              Jogar Dia 30
            </button>
          </div>
        ` : ""}

        <!-- Galeria de Jogos & Manifestos -->
        <section class="space-y-5">
          <div class="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 class="font-display text-2xl font-bold text-ink">Histórias &amp; Estúdios em Destaque</h2>
              <p class="text-xs text-muted mt-0.5">Clique em qualquer jogo para ler o conceito completo e o manifesto ambiental/social do estúdio.</p>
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
                    <div class="text-xs font-semibold text-forest mb-1">
                      ${escapeHtml(proj.estudio.nome)} • ${escapeHtml(proj.estudio.cidade)}
                    </div>
                    <h3 class="font-display text-xl sm:text-2xl font-bold text-ink mb-2">${escapeHtml(proj.titulo)}</h3>
                    <p class="text-sm text-muted leading-relaxed mb-3">${escapeHtml(proj.gancho)}</p>
                    <div class="p-3 rounded-2xl bg-sand/60 border border-ink/8 text-xs text-ink/90">
                      <span class="inline-flex items-center gap-1 font-bold text-forest mb-0.5">${ICONS.leaf} <span>Postura do estúdio:</span></span>
                      <p class="text-muted line-clamp-2">${escapeHtml(proj.estudio.meioAmbiente)}</p>
                    </div>
                  </div>
                </div>
                <div class="px-5 sm:px-6 pb-5 flex flex-wrap gap-2">
                  <button type="button" data-open-story="${escapeHtml(proj.id)}"
                    class="flex-1 py-2.5 px-4 rounded-xl bg-ink hover:bg-ink/90 text-paper text-xs sm:text-sm font-semibold transition cursor-pointer">
                    Ler História &amp; Manifesto
                  </button>
                  ${proj.isLive ? `
                    <button type="button" id="btn-card-play-dia30"
                      class="py-2.5 px-4 rounded-xl bg-terracotta hover:bg-terracotta/90 text-paper text-xs sm:text-sm font-semibold btn-tactile cursor-pointer">
                      Jogar Agora
                    </button>
                  ` : ""}
                </div>
              </article>
            `).join("")}
          </div>
        </section>

        <!-- Inscrição de Estúdios (Conceito, Valores & Impacto) -->
        <section id="hub-curadoria-section" class="card-editorial rounded-3xl p-6 sm:p-8">
          <div class="max-w-2xl mb-5">
            <span class="text-[11px] font-bold uppercase tracking-widest text-forest">Para Estúdios &amp; Coletivos</span>
            <h2 class="font-display text-2xl font-bold text-ink mt-1">Tem um jogo com alma nascendo aí?</h2>
            <p class="text-xs sm:text-sm text-muted mt-1 leading-relaxed">
              Conte o conceito do seu jogo, os valores que seu estúdio defende e como vocês se posicionam em relação às pessoas e ao meio ambiente.
            </p>
          </div>

          <form id="form-curadoria" class="grid sm:grid-cols-2 gap-4">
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
                <option value="Cotidiano & Escolhas">Cotidiano &amp; Escolhas</option>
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
            <div class="sm:col-span-2">
              <button type="submit" class="px-6 py-3 rounded-2xl bg-forest hover:bg-forest/90 text-paper font-bold text-sm btn-tactile cursor-pointer">
                Enviar Conceito do Estúdio
              </button>
            </div>
          </form>

          ${localCuradorias.length > 0 ? `
            <div class="mt-6 pt-5 border-t border-ink/10 space-y-2.5">
              <h3 class="text-xs font-bold uppercase tracking-wider text-muted">Estúdios enviados por aqui</h3>
              ${localCuradorias.map((c) => `
                <div class="p-3.5 rounded-2xl bg-sand/50 border border-ink/10 text-xs flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <strong class="text-ink">${escapeHtml(c.titulo)}</strong> — ${escapeHtml(c.perfil)} (${escapeHtml(c.modalidade)})
                    <div class="text-muted mt-0.5">${escapeHtml(c.detalhe)}</div>
                  </div>
                  <span class="px-2.5 py-0.5 rounded-full bg-ocre/20 text-ink font-semibold text-[10px]">Recebido pela curadoria</span>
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
            <p class="text-xs text-muted mt-0.5">Perfis de criadores independentes alinhados com impacto humano e ambiental.</p>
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

    const btnDevPlay = document.getElementById("btn-dev-try-game");
    if (btnDevPlay) btnDevPlay.addEventListener("click", () => switchTab("jogo", true));

    const btnCardPlay = document.getElementById("btn-card-play-dia30");
    if (btnCardPlay) btnCardPlay.addEventListener("click", () => switchTab("jogo", true));

    container.querySelectorAll("[data-filter-vibe]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.hubFilterVibe = btn.getAttribute("data-filter-vibe");
        renderHub();
      });
    });

    container.querySelectorAll("[data-open-story]").forEach((btn) => {
      btn.addEventListener("click", () => openProjectStoryModal(btn.getAttribute("data-open-story")));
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

      const ev = {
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
      state.hubEvents.push(ev);
      saveLocalData();
      invalidateSummaryCache();
      postToWebhook(Object.assign({ tipo: "hub_event" }, ev));
      showToast("Conceito e manifesto do estúdio enviados!", "success");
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
  // 11. CAMADA 3: PAINEL DA EQUIPE (#ADMIN — MÉTRICAS IRIS+ & CSV PARA EDITAL)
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
            ${SHEETS_VIEW_URL ? `
              <a href="${escapeHtml(SHEETS_VIEW_URL)}" target="_blank" rel="noopener noreferrer"
                class="px-3 py-1.5 rounded-xl bg-paper/15 hover:bg-paper/25 text-xs font-semibold">
                Abrir Planilha Oficial
              </a>
            ` : ""}
          </div>
        </div>
        ${rs && rs.ok ? `
          <div class="grid grid-cols-2 sm:grid-cols-6 gap-2.5 text-xs">
            <div class="bg-paper/10 rounded-xl p-2.5">
              <div class="text-[10px] text-paper/70">Válidos / Total</div>
              <div class="font-bold text-sm">${rs.nValidosReal} / ${rs.nTotalReal}</div>
            </div>
            <div class="bg-paper/10 rounded-xl p-2.5">
              <div class="text-[10px] text-paper/70">PI4060 (M&amp;C)</div>
              <div class="font-bold text-ocre text-sm">${rs.pi4060.normChangePct === null ? "—" : rs.pi4060.normChangePct + "%"}</div>
            </div>
            <div class="bg-paper/10 rounded-xl p-2.5">
              <div class="text-[10px] text-paper/70">OI6213</div>
              <div class="font-bold text-paper text-sm">${rs.oi6213.taxaConclusaoPct}%</div>
            </div>
            <div class="bg-paper/10 rounded-xl p-2.5">
              <div class="text-[10px] text-paper/70">NPS Real</div>
              <div class="font-bold text-ocre text-sm">${rs.nps.score === null ? "—" : rs.nps.score}</div>
            </div>
            <div class="bg-paper/10 rounded-xl p-2.5">
              <div class="text-[10px] text-paper/70">FP1648 (Apoios)</div>
              <div class="font-bold text-paper text-sm">${formatBRL(rs.hub.fp1648Capital)}</div>
            </div>
            <div class="bg-paper/10 rounded-xl p-2.5">
              <div class="text-[10px] text-paper/70">PI1985 / Estúdios</div>
              <div class="font-bold text-sm">${rs.hub.pi1985Talentos} / ${rs.hub.curadoriaCount}</div>
            </div>
          </div>
        ` : `
          <p class="text-xs text-paper/80">
            ${state.remoteSourceStatus === "loading" ? "Carregando resumo remoto do Google Sheets..." : "Clique em 'Sincronizar Agora' para consultar a planilha oficial."}
          </p>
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
            <button id="btn-toggle-demo" type="button"
              class="px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${state.adminIncludeDemo ? "bg-ocre/20 border-ocre text-ink" : "bg-forest/15 border-forest/30 text-forest"}">
              ${state.adminIncludeDemo ? "Modo: REAL + DEMO" : "Apenas Dados REAIS"}
            </button>
            <button id="btn-toggle-valid" type="button"
              class="px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${state.adminOnlyValid ? "bg-ink text-paper border-ink" : "bg-white border-ink/20 text-muted"}">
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
            <p class="text-xs text-muted mt-1">
              Pré: <strong>${m.pi4060.meanPre}%</strong> → Pós: <strong>${m.pi4060.meanPos}%</strong> (${m.pi4060.deltaPP >= 0 ? "+" : ""}${m.pi4060.deltaPP} p.p.)
            </p>
          </div>
          <div class="card-editorial rounded-2xl p-4">
            <div class="text-xs font-bold text-terracotta mb-1">OI6213 — Engajamento &amp; Conclusão</div>
            <div class="font-display text-2xl font-bold text-ink">${m.oi6213.taxaConclusaoPct}%</div>
            <p class="text-xs text-muted mt-1">
              Concluídos/Iniciados: <strong>${m.nTotal}/${m.sessoesIniciadas}</strong> • Hesitação: <strong>${m.oi6213.tempoMedioHesitacaoS}s</strong>
            </p>
          </div>
          <div class="card-editorial rounded-2xl p-4">
            <div class="text-xs font-bold text-ink mb-1">NPS Real (${m.nps.validResponses} respostas)</div>
            <div class="font-display text-2xl font-bold text-ink">${m.nps.score === null ? "—" : m.nps.score}</div>
            <p class="text-xs text-muted mt-1">
              Promotores: <strong>${m.nps.promotores}</strong> | Neutros: <strong>${m.nps.neutros}</strong> | Detratores: <strong>${m.nps.detratores}</strong>
            </p>
          </div>
        </section>

        <section class="grid md:grid-cols-3 gap-4">
          <div class="card-editorial rounded-2xl p-4">
            <div class="text-xs font-bold text-forest mb-1">FP1648 — Apoios Simulados</div>
            <div class="font-display text-2xl font-bold text-ink">${formatBRL(m.hub.fp1648Capital)}</div>
            <p class="text-xs text-muted mt-1">Originação projetada (5%): <strong>${formatBRL(m.hub.originationFee5Pct)}</strong></p>
          </div>
          <div class="card-editorial rounded-2xl p-4">
            <div class="text-xs font-bold text-terracotta mb-1">PI1985 — Conexões Criativas</div>
            <div class="font-display text-2xl font-bold text-ink">${m.hub.pi1985Talentos} convites</div>
            <p class="text-xs text-muted mt-1">Referência B2B (1 salário): <strong>${formatBRL(m.hub.receitaB2B)}</strong></p>
          </div>
          <div class="card-editorial rounded-2xl p-4">
            <div class="text-xs font-bold text-ink mb-1">Estúdios na Curadoria</div>
            <div class="font-display text-2xl font-bold text-ink">${m.hub.curadoriaCount}</div>
            <p class="text-[11px] text-muted mt-1">
              ${desafiosEntries.length ? desafiosEntries.map(([g, cnt]) => `${escapeHtml(g)}: <strong>${cnt}</strong>`).join(" • ") : "Sem submissões locais filtradas."}
            </p>
          </div>
        </section>

        <section class="card-editorial rounded-2xl p-4 flex flex-wrap gap-2">
          <button id="btn-open-import" type="button" class="px-3.5 py-2 rounded-xl bg-forest text-paper text-xs font-semibold cursor-pointer">
            Importar Recibos
          </button>
          <button id="btn-export-campo" type="button" class="px-3.5 py-2 rounded-xl bg-ink text-paper text-xs font-semibold cursor-pointer">
            Exportar CSV — Campo (REAL)
          </button>
          <button id="btn-export-hub" type="button" class="px-3.5 py-2 rounded-xl bg-ink text-paper text-xs font-semibold cursor-pointer">
            Exportar CSV — Hub (REAL)
          </button>
          <button id="btn-load-demo" type="button" class="px-3.5 py-2 rounded-xl bg-ocre/20 text-ink text-xs font-semibold cursor-pointer">
            Carregar Dados DEMO
          </button>
          <button id="btn-clear-demo" type="button" class="px-3.5 py-2 rounded-xl bg-sand text-ink text-xs font-semibold cursor-pointer">
            Limpar DEMO
          </button>
          <button id="btn-reset-all" type="button" class="px-3.5 py-2 rounded-xl bg-terracotta/15 text-terracotta text-xs font-semibold cursor-pointer">
            Resetar Local
          </button>
        </section>

        <section class="card-editorial rounded-2xl overflow-hidden">
          <div class="px-4 py-3 border-b border-ink/10 flex items-center justify-between">
            <h3 class="text-sm font-bold text-ink">Registros Locais (${m.rows.length})</h3>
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
    const rows = realHub.map((h) => [
      h.origem, h.timestamp, h.eventId, h.subtipo, h.valor, h.modalidade, h.perfil, h.detalhe
    ]);
    downloadCsv("ethosplay_hub_REAL.csv", headers, rows);
    showToast("CSV do Hub exportado!", "success");
  }

  // --------------------------------------------------------------------------
  // 13. EVENTOS GLOBAIS & INICIALIZAÇÃO
  // --------------------------------------------------------------------------
  function bindGlobalModalsAndNav() {
    document.getElementById("brand-home-btn").addEventListener("click", () => switchTab("jogo", false));
    document.getElementById("nav-tab-jogo").addEventListener("click", () => switchTab("jogo", false));
    document.getElementById("nav-tab-hub").addEventListener("click", () => switchTab("hub", false));

    document.getElementById("btn-reset-draft").addEventListener("click", () => {
      clearDraft();
      state.activeSession = createEmptySession(deepPerfil);
      renderJogo();
      showToast("História reiniciada do Dia 01.", "info");
    });

    document.getElementById("btn-open-guide").addEventListener("click", () => {
      document.getElementById("modal-bilateral").classList.remove("hidden");
    });
    document.getElementById("btn-close-bilateral").addEventListener("click", closeBilateralModal);
    document.querySelectorAll("[data-bilateral]").forEach((btn) => {
      btn.addEventListener("click", () => applyBilateralChoice(btn.getAttribute("data-bilateral")));
    });

    document.getElementById("btn-open-governanca").addEventListener("click", () => {
      document.getElementById("modal-governanca").classList.remove("hidden");
    });
    document.getElementById("btn-close-governanca").addEventListener("click", () => {
      document.getElementById("modal-governanca").classList.add("hidden");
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
      if (document.getElementById("input-admin-pin").value.trim() === ADMIN_PIN) {
        state.adminUnlocked = true;
        try { sessionStorage.setItem(STORAGE_KEYS.adminUnlocked, "1"); } catch (_e) {}
        document.getElementById("modal-pin").classList.add("hidden");
        switchTab("admin", true);
      } else {
        document.getElementById("pin-error").classList.remove("hidden");
      }
    });

    // Modal Apoio / Mentoria (compatível com subtipo "aporte" no Code.gs)
    const aporteValorInput = document.getElementById("aporte-valor");
    const aporteFeePreview = document.getElementById("aporte-fee-preview");
    aporteValorInput.addEventListener("input", () => {
      const val = Number(aporteValorInput.value || 0);
      aporteFeePreview.textContent = `Apoio simulado de ${formatBRL(val)} para novos episódios (sem cobrança real).`;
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
        detalhe: "Dia 30 — " + nome,
        origem: "REAL"
      };
      state.hubEvents.push(ev);
      saveLocalData();
      invalidateSummaryCache();
      closeAporte();
      renderHub();
      postToWebhook(Object.assign({ tipo: "hub_event" }, ev)).then((res) => {
        showToast(res.ok ? "Apoio registrado na comunidade!" : "Apoio salvo localmente.", "success");
      });
    });

    // Modal Convidar Pessoa Criadora (compatível com subtipo "talento" no Code.gs)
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
        } catch (_e) {
          invalid++;
        }
      });
      saveLocalData();
      closeImport();
      renderAdmin();
      showToast(`Importação: ${imported} novos, ${duplicates} duplicados, ${invalid} inválidos.`, imported > 0 ? "success" : "info");
    });

    // Modal Confirmar Saída
    document.getElementById("btn-stay-game").addEventListener("click", () => {
      state.pendingTab = null;
      document.getElementById("modal-confirm-leave").classList.add("hidden");
      if (state.activeSession && state.activeSession.step === "play" && !state.activeSession.awaitingNextDay) {
        resumeSceneTimer();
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
    if (!restored) state.activeSession = createEmptySession(deepPerfil);

    if (window.location.hash === "#admin") {
      if (!state.adminUnlocked) switchTab("jogo", true);
      switchTab("admin", true);
      return;
    }

    if (deepPerfil === "dev") { applyBilateralChoice("dev"); return; }
    if (deepPerfil === "investidor") { applyBilateralChoice("investidor"); return; }
    if (deepPerfil === "jogador") { switchTab("jogo", true); return; }

    switchTab("jogo", true);
    if (!restored && sessionStorage.getItem(STORAGE_KEYS.guideSeen) !== "1") {
      document.getElementById("modal-bilateral").classList.remove("hidden");
    }
  }

  init();
})();
