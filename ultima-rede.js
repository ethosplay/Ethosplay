// ============================================================================
// EthosPlay v3.2 — Motor 60fps HTML5 Canvas: "Última Rede" (ultima-rede.js)
// Campanha náutica em tempo real (4 dias, ~3.5 a 5 min): navegação 360°,
// cardumes com comportamento vivo, limpeza de redes fantasma, 2 barcos rivais,
// loja de melhorias no porto, tempestade climática no Dia 4 e áudio WebAudio.
// ============================================================================

(function () {
  "use strict";

  const W = 800;
  const H = 500;

  const DAY_CONFIGS = [
    {
      day: 1,
      duration: 50,
      title: "Dia 1 — Maré Calma",
      subtitle: "Pesque perto do recife, recolha lixo flutuante e volte ao cais dourado.",
      skyTop: "#154D5E",
      skyBot: "#1E6B7B",
      trawlers: 1,
      trawlerDelay: 18,
      storm: 0
    },
    {
      day: 2,
      duration: 55,
      title: "Dia 2 — Frota Industrial",
      subtitle: "Dois arrastões rivais chegaram ao largo. Proteja os filhotes e os corais!",
      skyTop: "#124252",
      skyBot: "#1B5E70",
      trawlers: 2,
      trawlerDelay: 4,
      storm: 0
    },
    {
      day: 3,
      duration: 60,
      title: "Dia 3 — Entardecer Dourado",
      subtitle: "O recife reage às suas escolhas. Peixes raros surgem se o mar estiver saudável!",
      skyTop: "#2A3950",
      skyBot: "#1C5364",
      trawlers: 2,
      trawlerDelay: 2,
      storm: 0.15
    },
    {
      day: 4,
      duration: 65,
      title: "Dia 4 — Tempestade em Ponta Clara",
      subtitle: "Clímax final! Rajadas de vento, chuva forte e cardumes valiosos na escuridão.",
      skyTop: "#0D1E2B",
      skyBot: "#153644",
      trawlers: 2,
      trawlerDelay: 2,
      storm: 1.0
    }
  ];

  const UPGRADE_DEFS = [
    // Fim do Dia 1 — Equipando o Barco
    {
      id: "motor",
      day: 1,
      name: "Motor Elétrico Silencioso",
      cost: 140,
      desc: "+35% de velocidade e os peixes não fogem do barulho do motor."
    },
    {
      id: "rede",
      day: 1,
      name: "Rede Seletiva Artesanal",
      cost: 160,
      desc: "Rede 35% maior e solta filhotes em segurança (+2% Recife)."
    },
    {
      id: "porao",
      day: 1,
      name: "Porão Refrigerado",
      cost: 120,
      desc: "Aumenta o porão de 6 para 11 itens e dá +R$ 10 extras por peixe vendido."
    },
    {
      id: "sonar",
      day: 1,
      name: "Sonar de Cardumes & Lixo",
      cost: 110,
      desc: "Mostra marcadores brilhantes indicando peixes raros e redes fantasma."
    },
    // Fim do Dia 2 — Vila, Mercado & Limpeza
    {
      id: "coop",
      day: 2,
      name: "Acordo da Cooperativa",
      cost: 220,
      desc: "Converte 1 arrastão rival em aliado verde limpador e recupera +15% do Recife por dia."
    },
    {
      id: "ima",
      day: 2,
      name: "Braço Coletor de Lixo",
      cost: 160,
      desc: "Recolhe automaticamente plásticos e redes ao passar perto (+R$ 65 e +8% Recife)."
    },
    {
      id: "selo",
      day: 2,
      name: "Selo Pesca Sustentável",
      cost: 190,
      desc: "O cais paga +40% a mais por cada venda enquanto o Recife estiver com saúde ≥ 60%."
    },
    // Fim do Dia 3 — Preparo para a Tempestade Final (Dia 4)
    {
      id: "casco",
      day: 3,
      name: "Estabilizador de Tempestade",
      cost: 180,
      desc: "Reduz em 70% a força das rajadas de vento do Dia 4 e melhora o controle na chuva."
    },
    {
      id: "turbo",
      day: 3,
      name: "Guincho Rápido & Vela",
      cost: 200,
      desc: "Recarga da rede 2x mais rápida (0,3s) e +20% de velocidade extra contra a correnteza."
    },
    {
      id: "santuario",
      day: 3,
      name: "Boias de Santuário Marinho",
      cost: 210,
      desc: "Recupera +25% do Recife na hora e atrai peixes raros e tartarugas extras no Dia 4!"
    }
  ];

  const SHOP_THEMES = {
    1: { badge: "Fim do Dia 1 • Equipando o Barco", title: "Oficina do Cais — Escolha seus equipamentos" },
    2: { badge: "Fim do Dia 2 • Vila & Mercado", title: "Assembleia do Porto — Alianças & Limpeza" },
    3: { badge: "Fim do Dia 3 • Alerta de Tempestade", title: "Último Preparo antes da Tempestade!" }
  };

  const REEFS = [
    { x: 255, y: 165, r: 62, name: "Recife Norte" },
    { x: 560, y: 140, r: 72, name: "Banco dos Corais" },
    { x: 590, y: 365, r: 68, name: "Fenda Azul" }
  ];

  const PIER = { x: 88, y: 410, dockRadius: 68 };

  // --------------------------------------------------------------------------
  // Síntese de Áudio WebAudio (100% offline, sem arquivos MP3 externos)
  // --------------------------------------------------------------------------
  class SoundFX {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }
    unlock() {
      if (this.muted) return;
      try {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (AC) this.ctx = new AC();
        }
        if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
      } catch (_e) {}
    }
    tone(freq, dur, type, vol, endFreq) {
      if (this.muted || !this.ctx) return;
      try {
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type || "sine";
        osc.frequency.setValueAtTime(freq, t);
        if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
        gain.gain.setValueAtTime(vol || 0.08, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + dur);
      } catch (_e) {}
    }
    cast() { this.tone(320, 0.18, "triangle", 0.08, 130); }
    catchFish() { this.tone(520, 0.14, "sine", 0.09, 780); }
    catchTrash() { this.tone(440, 0.16, "triangle", 0.09, 880); }
    sell() {
      this.tone(523, 0.1, "sine", 0.09, 659);
      setTimeout(() => this.tone(659, 0.16, "sine", 0.09, 784), 85);
    }
    warn() { this.tone(180, 0.22, "sawtooth", 0.06, 110); }
    thunder() { this.tone(85, 0.45, "triangle", 0.1, 42); }
  }

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  function dist(ax, ay, bx, by) {
    return Math.hypot(bx - ax, by - ay);
  }

  function createUltimaRedeGame(mountEl, options) {
    const opts = options || {};
    const onComplete = typeof opts.onComplete === "function" ? opts.onComplete : () => {};
    const sfx = new SoundFX();

    // Estado da expedição
    const g = {
      phase: "playing", // playing | shop | paused | done
      dayIndex: 0,
      timeLeft: DAY_CONFIGS[0].duration,
      elapsedTotal: 0,
      dayDurationUsed: 0,
      cash: 80,
      totalCashEarned: 80,
      reefHealth: 78,
      fishCaught: 0,
      trashCleaned: 0,
      hold: [], // { kind, value, label }
      upgrades: {
        motor: false, rede: false, porao: false, sonar: false,
        coop: false, ima: false, selo: false,
        casco: false, turbo: false, santuario: false
      },
      houvePausa: false,
      lighthouseAngle: 0,
      windTimer: 0,
      windAngle: 0.4,
      windStrength: 0,
      lightningAlpha: 0,
      dayFishCaught: 0,
      dayTrashCleaned: 0,
      dayCashEarned: 0,
      boat: {
        x: 150,
        y: 345,
        vx: 0,
        vy: 0,
        angle: -0.5,
        castCooldown: 0,
        castAnim: 0,
        castRadius: 64
      },
      entities: [],
      trawlers: [],
      popups: [],
      rain: Array.from({ length: 75 }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        len: 12 + Math.random() * 14
      })),
      wake: []
    };

    // Input state
    const keys = {};
    const pointer = { active: false, x: W / 2, y: H / 2 };

    // Montagem da UI ao redor do Canvas
    mountEl.innerHTML = `
      <div class="space-y-3">
        <!-- HUD Superior -->
        <div class="card-editorial rounded-2xl p-3 sm:p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div class="flex flex-wrap items-center gap-2 sm:gap-4">
            <span id="ur-hud-day" class="px-2.5 py-1 rounded-full bg-ink text-paper font-bold">Dia 1/4</span>
            <span class="font-mono font-bold text-ink">Tempo: <span id="ur-hud-time">50s</span></span>
            <span class="font-mono font-bold text-forest">Caixa: <span id="ur-hud-cash">R$ 80</span></span>
            <span class="font-mono font-bold text-terracotta">Porão: <span id="ur-hud-hold">0/6</span></span>
          </div>
          <div class="flex items-center gap-2.5 min-w-[160px]">
            <span class="text-[11px] font-bold text-ink shrink-0">Recife: <span id="ur-hud-reef">78%</span></span>
            <div class="w-24 h-2 bg-sand rounded-full overflow-hidden border border-ink/10">
              <div id="ur-hud-reef-bar" class="h-full bg-forest transition-all" style="width:78%"></div>
            </div>
          </div>
        </div>

        <!-- Palco Canvas Responsivo + Overlays (Loja / Pausa) -->
        <div class="relative rounded-3xl overflow-hidden border-2 border-ink/15 shadow-soft bg-[#124252]">
          <canvas id="ur-canvas" class="block w-full aspect-[16/10] touch-none select-none cursor-crosshair"></canvas>

          <!-- Botão Contextual de Encerrar Dia no Cais -->
          <button id="ur-btn-dock-finish" type="button"
            class="hidden absolute bottom-3 left-3 px-3.5 py-2 rounded-xl bg-ocre text-paper font-bold text-xs shadow-lg hover:bg-ocre/90 cursor-pointer">
            Encerrar Dia no Cais →
          </button>

          <!-- Overlay da Loja do Porto (Entre Dias) -->
          <div id="ur-overlay-shop" class="hidden absolute inset-0 bg-ink/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
            <div id="ur-shop-card" class="bg-paper text-ink rounded-3xl max-w-2xl w-full p-4 sm:p-6 shadow-2xl border border-ink/15 max-h-full overflow-y-auto"></div>
          </div>

          <!-- Overlay de Pausa -->
          <div id="ur-overlay-pause" class="hidden absolute inset-0 bg-ink/75 backdrop-blur-xs flex items-center justify-center p-4">
            <div class="bg-paper rounded-3xl p-6 max-w-xs w-full text-center space-y-3 border border-ink/15">
              <h3 class="font-display text-xl font-bold text-ink">Jogo Pausado</h3>
              <p class="text-xs text-muted">O mar aguarda você voltar ao leme.</p>
              <button id="ur-btn-resume" type="button" class="w-full py-2.5 rounded-xl bg-terracotta text-paper font-bold text-sm cursor-pointer">
                Continuar Navegando
              </button>
            </div>
          </div>
        </div>

        <!-- Controles Táteis (Mobile + Teclado) -->
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="text-[11px] text-muted leading-snug">
            <strong class="text-ink">Controles:</strong> Setas / WASD ou arraste o dedo no mar para pilotar • <strong class="text-ink">Espaço</strong> ou botão ao lado para lançar a rede.
          </div>
          <div class="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button id="ur-btn-mute" type="button" class="px-3 py-2.5 rounded-xl bg-sand hover:bg-sand/80 text-ink text-xs font-bold cursor-pointer">
              Som: Ligado
            </button>
            <button id="ur-btn-pause" type="button" class="px-3 py-2.5 rounded-xl bg-sand hover:bg-sand/80 text-ink text-xs font-bold cursor-pointer">
              Pausar
            </button>
            <button id="ur-btn-cast" type="button" class="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl bg-terracotta hover:bg-terracotta/90 text-paper font-bold text-xs sm:text-sm btn-tactile cursor-pointer">
              LANÇAR REDE (Espaço)
            </button>
          </div>
        </div>
      </div>
    `;

    const canvas = document.getElementById("ur-canvas");
    const ctx = canvas.getContext("2d");

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeCanvas();

    function spawnPopup(x, y, text, color) {
      g.popups.push({ x, y, text, color: color || "#FBF7F0", life: 1.15 });
    }

    function maxHoldCap() {
      return g.upgrades.porao ? 11 : 6;
    }

    function spawnOceanEntitiesForDay(dayIdx) {
      g.entities = [];
      const healthFactor = clamp(g.reefHealth / 100, 0.25, 1.15);
      const commonCount = Math.round((8 + dayIdx * 2) * healthFactor);
      const babyCount = Math.round(4 * healthFactor) + 2;
      const rareBonus = g.upgrades.santuario ? 3 : 0;
      const rareCount = ((g.reefHealth >= 55 || dayIdx >= 2) ? (dayIdx >= 3 ? 4 : 2) : 0) + rareBonus;
      const trashCount = 3 + dayIdx * 2;
      const turtleCount = (g.reefHealth >= 55 ? 2 : 0) + (g.upgrades.santuario ? 2 : 0);

      const randomOceanSpot = (nearReef) => {
        if (nearReef) {
          const rf = REEFS[Math.floor(Math.random() * REEFS.length)];
          const ang = Math.random() * Math.PI * 2;
          const r = 18 + Math.random() * (rf.r + 25);
          return {
            x: clamp(rf.x + Math.cos(ang) * r, 150, W - 45),
            y: clamp(rf.y + Math.sin(ang) * r, 45, H - 45)
          };
        }
        return {
          x: 170 + Math.random() * (W - 210),
          y: 45 + Math.random() * (H - 95)
        };
      };

      for (let i = 0; i < commonCount; i++) {
        const p = randomOceanSpot(true);
        g.entities.push({
          kind: "fish", x: p.x, y: p.y,
          vx: (Math.random() - 0.5) * 34, vy: (Math.random() - 0.5) * 34,
          phase: Math.random() * 6
        });
      }
      for (let i = 0; i < babyCount; i++) {
        const p = randomOceanSpot(true);
        g.entities.push({
          kind: "baby", x: p.x, y: p.y,
          vx: (Math.random() - 0.5) * 28, vy: (Math.random() - 0.5) * 28,
          phase: Math.random() * 6
        });
      }
      for (let i = 0; i < rareCount; i++) {
        const p = randomOceanSpot(false);
        g.entities.push({
          kind: "rare", x: p.x, y: p.y,
          vx: (Math.random() - 0.5) * 48, vy: (Math.random() - 0.5) * 48,
          phase: Math.random() * 6
        });
      }
      for (let i = 0; i < trashCount; i++) {
        const p = randomOceanSpot(false);
        g.entities.push({
          kind: "trash", x: p.x, y: p.y,
          vx: (Math.random() - 0.5) * 8, vy: (Math.random() - 0.5) * 8,
          phase: Math.random() * 6
        });
      }
      for (let i = 0; i < turtleCount; i++) {
        const p = randomOceanSpot(true);
        g.entities.push({
          kind: "turtle", x: p.x, y: p.y,
          vx: (Math.random() - 0.5) * 22, vy: (Math.random() - 0.5) * 22,
          phase: Math.random() * 6,
          blessedCooldown: 0
        });
      }

      // Barcos rivais / aliado da cooperativa
      g.trawlers = [];
      const cfg = DAY_CONFIGS[dayIdx];
      for (let t = 0; t < cfg.trawlers; t++) {
        const isCoopAlly = (t === 0 && g.upgrades.coop);
        g.trawlers.push({
          id: t,
          isAlly: isCoopAlly,
          x: W + 60 + t * 140,
          y: 120 + t * 220,
          targetIdx: t % REEFS.length,
          angle: Math.PI,
          actionTimer: 3 + t * 2,
          enterTimer: t === 0 ? cfg.trawlerDelay : cfg.trawlerDelay + 6
        });
      }
    }

    function startDay(dayIdx) {
      g.dayIndex = dayIdx;
      const cfg = DAY_CONFIGS[dayIdx];
      g.timeLeft = cfg.duration;
      g.dayDurationUsed = 0;
      g.dayFishCaught = 0;
      g.dayTrashCleaned = 0;
      g.dayCashEarned = 0;
      g.boat.x = 155;
      g.boat.y = 355;
      g.boat.vx = 0;
      g.boat.vy = 0;
      g.boat.angle = -0.5;
      g.phase = "playing";

      if (g.upgrades.coop && dayIdx > 0) {
        g.reefHealth = clamp(g.reefHealth + 15, 0, 100);
        spawnPopup(PIER.x + 40, PIER.y - 40, "Cooperativa +15% Recife!", "#9AE6B4");
      }

      spawnOceanEntitiesForDay(dayIdx);
      document.getElementById("ur-overlay-shop").classList.add("hidden");
      document.getElementById("ur-overlay-pause").classList.add("hidden");
      if (cfg.storm > 0.5) sfx.thunder();
      updateHudDom();
    }

    function castNet() {
      if (g.phase !== "playing" || g.boat.castCooldown > 0) return;
      sfx.unlock();
      sfx.cast();
      const radius = g.upgrades.rede ? 86 : 64;
      g.boat.castRadius = radius;
      g.boat.castCooldown = g.upgrades.turbo ? 0.30 : 0.65;
      g.boat.castAnim = g.upgrades.turbo ? 0.30 : 0.45;

      let hitAnything = false;
      for (let i = g.entities.length - 1; i >= 0; i--) {
        const ent = g.entities[i];
        if (dist(g.boat.x, g.boat.y, ent.x, ent.y) > radius) continue;

        if (ent.kind === "trash") {
          g.entities.splice(i, 1);
          g.trashCleaned += 1;
          g.dayTrashCleaned += 1;
          g.reefHealth = clamp(g.reefHealth + 7, 0, 100);
          g.cash += 50;
          g.totalCashEarned += 50;
          g.dayCashEarned += 50;
          sfx.catchTrash();
          spawnPopup(ent.x, ent.y - 12, "Lixo limpo! +R$50 +7% Recife", "#68D391");
          hitAnything = true;
        } else if (ent.kind === "baby") {
          if (g.upgrades.rede) {
            // Rede seletiva libera filhotes com cuidado!
            g.reefHealth = clamp(g.reefHealth + 2, 0, 100);
            ent.vx = (ent.x - g.boat.x) * 2.2;
            ent.vy = (ent.y - g.boat.y) * 2.2;
            spawnPopup(ent.x, ent.y - 10, "Filhote salvo! +2% Recife", "#9AE6B4");
            hitAnything = true;
          } else if (g.hold.length < maxHoldCap()) {
            g.entities.splice(i, 1);
            g.hold.push({ kind: "baby", value: 15 });
            g.fishCaught += 1;
            g.dayFishCaught += 1;
            g.reefHealth = clamp(g.reefHealth - 6, 0, 100);
            sfx.warn();
            spawnPopup(ent.x, ent.y - 10, "Filhote capturado! -6% Recife", "#FEB2B2");
            hitAnything = true;
          }
        } else if (ent.kind === "fish" || ent.kind === "rare") {
          if (g.hold.length >= maxHoldCap()) {
            spawnPopup(g.boat.x, g.boat.y - 24, "Porão cheio! Volte ao cais!", "#FBD38D");
            sfx.warn();
            break;
          }
          g.entities.splice(i, 1);
          const val = ent.kind === "rare" ? 95 : 35;
          g.hold.push({ kind: ent.kind, value: val });
          g.fishCaught += 1;
          g.dayFishCaught += 1;
          g.reefHealth = clamp(g.reefHealth - (ent.kind === "rare" ? 2.5 : 1.5), 0, 100);
          sfx.catchFish();
          spawnPopup(ent.x, ent.y - 10, ent.kind === "rare" ? "Peixe Raro! (+R$95 no cais)" : "+Peixe no porão", "#FBF7F0");
          hitAnything = true;
        } else if (ent.kind === "turtle") {
          spawnPopup(ent.x, ent.y - 12, "Tartaruga desviou da rede!", "#FBD38D");
        }
      }

      if (!hitAnything) {
        spawnPopup(g.boat.x, g.boat.y - 20, "Água vazia...", "#CBD5E1");
      }
      updateHudDom();
    }

    function calcHoldValue() {
      let sum = 0;
      g.hold.forEach((h) => {
        sum += h.value + (g.upgrades.porao ? 10 : 0);
      });
      if (g.upgrades.selo && g.reefHealth >= 60) {
        sum = Math.round(sum * 1.4);
      }
      return sum;
    }

    function dockAtPierIfClose() {
      const d = dist(g.boat.x, g.boat.y, PIER.x, PIER.y);
      const dockBtn = document.getElementById("ur-btn-dock-finish");
      if (d <= PIER.dockRadius) {
        if (g.hold.length > 0) {
          const sum = calcHoldValue();
          g.hold = [];
          g.cash += sum;
          g.totalCashEarned += sum;
          g.dayCashEarned += sum;
          sfx.sell();
          const seloTag = (g.upgrades.selo && g.reefHealth >= 60) ? " (Selo +40%!)" : "";
          spawnPopup(PIER.x + 24, PIER.y - 30, `Entrega no cais: +R$ ${sum}!${seloTag}`, "#F6E05E");
          updateHudDom();
        }
        if (dockBtn && g.dayDurationUsed >= 12) dockBtn.classList.remove("hidden");
      } else if (dockBtn) {
        dockBtn.classList.add("hidden");
      }
    }

    function finishCurrentDay() {
      // Entrega automática caso tenha peixe no porão ao encerrar
      if (g.hold.length > 0 && dist(g.boat.x, g.boat.y, PIER.x, PIER.y) <= PIER.dockRadius + 40) {
        const sum = calcHoldValue();
        g.hold = [];
        g.cash += sum;
        g.totalCashEarned += sum;
        g.dayCashEarned += sum;
      } else {
        g.hold = []; // Peixe não descarregado estraga na virada
      }

      if (g.dayIndex >= DAY_CONFIGS.length - 1) {
        finishCampaign();
      } else {
        openHarborShop();
      }
    }

    function getShopUpgradesForDay(dayEnded) {
      const primary = UPGRADE_DEFS.filter((u) => u.day === dayEnded);
      const extras = [];
      if (dayEnded === 2) {
        const missedD1 = UPGRADE_DEFS.find((u) => u.day === 1 && !g.upgrades[u.id]);
        if (missedD1) extras.push(Object.assign({}, missedD1, { isCarryOver: true }));
      } else if (dayEnded === 3) {
        const coopDef = UPGRADE_DEFS.find((u) => u.id === "coop");
        if (coopDef && !g.upgrades.coop) extras.push(Object.assign({}, coopDef, { isCarryOver: true }));
      }
      return primary.concat(extras);
    }

    function openHarborShop() {
      g.phase = "shop";
      const overlay = document.getElementById("ur-overlay-shop");
      const card = document.getElementById("ur-shop-card");
      overlay.classList.remove("hidden");
      document.getElementById("ur-btn-dock-finish").classList.add("hidden");

      const dayEnded = g.dayIndex + 1;
      const nextDayNum = g.dayIndex + 2;
      const theme = SHOP_THEMES[dayEnded] || { badge: `Fim do Dia ${dayEnded}`, title: "Oficina do Porto" };
      const shopItems = getShopUpgradesForDay(dayEnded);
      const ownedNames = UPGRADE_DEFS.filter((u) => g.upgrades[u.id]).map((u) => u.name.split(" ")[0]);

      const reefMsg = g.reefHealth >= 70
        ? "Os corais estão vibrantes e cheios de vida!"
        : (g.reefHealth >= 45 ? "O recife sente a pressão dos arrastões. Cuidado!" : "Alerta: corais embranquecendo! Limpe redes e coopere.");

      card.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-widest text-terracotta">${theme.badge}</span>
            <h3 class="font-display text-lg sm:text-2xl font-bold text-ink">${theme.title}</h3>
          </div>
          <div class="px-3 py-1.5 rounded-xl bg-forest/10 border border-forest/25 text-xs font-mono font-bold text-forest">
            Caixa: R$ ${g.cash}
          </div>
        </div>

        <div class="grid grid-cols-3 gap-2 text-center text-xs mb-2.5">
          <div class="p-2 rounded-xl bg-sand/70"><div class="text-[10px] text-muted">Ganho Hoje</div><div class="font-bold text-ink">R$ ${g.dayCashEarned}</div></div>
          <div class="p-2 rounded-xl bg-sand/70"><div class="text-[10px] text-muted">Lixo Limpo</div><div class="font-bold text-forest">${g.dayTrashCleaned}</div></div>
          <div class="p-2 rounded-xl bg-sand/70"><div class="text-[10px] text-muted">Saúde Recife</div><div class="font-bold ${g.reefHealth >= 55 ? "text-forest" : "text-terracotta"}">${Math.round(g.reefHealth)}%</div></div>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-muted mb-3">
          <span>${reefMsg}</span>
          ${ownedNames.length ? `<span class="text-[10px] font-semibold text-forest">No barco: ${ownedNames.join(" • ")}</span>` : ""}
        </div>

        <div class="grid sm:grid-cols-2 gap-2.5 mb-4">
          ${shopItems.map((up) => {
            const owned = g.upgrades[up.id];
            const canBuy = !owned && g.cash >= up.cost;
            return `
              <button type="button" data-buy-upgrade="${up.id}" ${owned || !canBuy ? "disabled" : ""}
                class="text-left p-3 rounded-2xl border transition ${owned ? "bg-forest/12 border-forest/40" : (canBuy ? "bg-white border-ink/20 hover:border-terracotta cursor-pointer btn-tactile" : "bg-sand/50 border-ink/10 opacity-55 cursor-not-allowed")}">
                <div class="flex items-center justify-between gap-2 mb-1">
                  <span class="font-bold text-xs sm:text-sm text-ink">${up.name}</span>
                  <span class="font-mono text-[11px] font-bold ${owned ? "text-forest" : "text-terracotta"}">${owned ? "INSTALADO" : "R$ " + up.cost}</span>
                </div>
                ${up.isCarryOver ? `<div class="text-[10px] font-bold uppercase text-ocre mb-0.5">Ainda disponível na oficina</div>` : ""}
                <p class="text-[11px] text-muted leading-snug">${up.desc}</p>
              </button>
            `;
          }).join("")}
        </div>

        <button id="ur-btn-next-day" type="button" class="w-full py-3 rounded-2xl bg-terracotta hover:bg-terracotta/90 text-paper font-bold text-sm btn-tactile cursor-pointer">
          Zarpar para o Dia ${nextDayNum} ${nextDayNum === 4 ? "(Tempestade!)" : ""} →
        </button>
      `;

      card.querySelectorAll("[data-buy-upgrade]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-buy-upgrade");
          const def = UPGRADE_DEFS.find((u) => u.id === id);
          if (!def || g.upgrades[id] || g.cash < def.cost) return;
          g.cash -= def.cost;
          g.upgrades[id] = true;
          if (id === "santuario") {
            g.reefHealth = clamp(g.reefHealth + 25, 0, 100);
          }
          sfx.sell();
          updateHudDom();
          openHarborShop();
        });
      });

      document.getElementById("ur-btn-next-day").addEventListener("click", () => {
        startDay(g.dayIndex + 1);
      });
    }

    function finishCampaign() {
      g.phase = "done";
      stopLoop();
      const rh = Math.round(g.reefHealth);
      let archetype = "Pescador Solitário";
      if (rh >= 75 && g.upgrades.coop) archetype = "Líder da Cooperativa";
      else if (rh >= 70) archetype = "Guardião do Recife";
      else if (rh < 42) archetype = "Mar Exaurido";

      const boughtList = Object.keys(g.upgrades).filter((k) => g.upgrades[k]);
      onComplete({
        totalSeconds: Math.round(g.elapsedTotal),
        daysCompleted: g.dayIndex + 1,
        totalCashEarned: g.totalCashEarned,
        finalCash: g.cash,
        reefHealth: rh,
        fishCaught: g.fishCaught,
        trashCleaned: g.trashCleaned,
        upgrades: boughtList,
        hasCoop: Boolean(g.upgrades.coop),
        houvePausa: Boolean(g.houvePausa),
        archetype
      });
    }

    function updateHudDom() {
      const elDay = document.getElementById("ur-hud-day");
      const elTime = document.getElementById("ur-hud-time");
      const elCash = document.getElementById("ur-hud-cash");
      const elHold = document.getElementById("ur-hud-hold");
      const elReef = document.getElementById("ur-hud-reef");
      const elReefBar = document.getElementById("ur-hud-reef-bar");
      if (!elDay) return;
      elDay.textContent = `Dia ${g.dayIndex + 1}/4`;
      elTime.textContent = Math.max(0, Math.ceil(g.timeLeft)) + "s";
      elCash.textContent = "R$ " + g.cash;
      elHold.textContent = `${g.hold.length}/${maxHoldCap()}`;
      const rPct = Math.round(g.reefHealth);
      elReef.textContent = rPct + "%";
      elReefBar.style.width = rPct + "%";
      elReefBar.className = "h-full transition-all " + (rPct >= 55 ? "bg-forest" : (rPct >= 35 ? "bg-ocre" : "bg-terracotta"));
    }

    // ------------------------------------------------------------------------
    // Loop de Atualização Física (60 fps)
    // ------------------------------------------------------------------------
    function update(dt) {
      g.lighthouseAngle += dt * 1.1;
      if (g.phase !== "playing") return;

      g.elapsedTotal += dt;
      g.dayDurationUsed += dt;
      g.timeLeft -= dt;

      if (g.boat.castCooldown > 0) g.boat.castCooldown = Math.max(0, g.boat.castCooldown - dt);
      if (g.boat.castAnim > 0) g.boat.castAnim = Math.max(0, g.boat.castAnim - dt);

      const cfg = DAY_CONFIGS[g.dayIndex];

      // Movimento do barco (Teclado ou Toque/Mouse direcional)
      let ax = 0, ay = 0;
      if (keys.ArrowUp || keys.KeyW) ay -= 1;
      if (keys.ArrowDown || keys.KeyS) ay += 1;
      if (keys.ArrowLeft || keys.KeyA) ax -= 1;
      if (keys.ArrowRight || keys.KeyD) ax += 1;

      if (ax === 0 && ay === 0 && pointer.active) {
        const dx = pointer.x - g.boat.x;
        const dy = pointer.y - g.boat.y;
        const d = Math.hypot(dx, dy);
        if (d > 14) {
          ax = dx / d;
          ay = dy / d;
        }
      }

      const len = Math.hypot(ax, ay);
      if (len > 0) {
        ax /= len;
        ay /= len;
      }

      const speedBonus = (g.upgrades.motor ? 1.35 : 1) * (g.upgrades.turbo ? 1.2 : 1);
      const maxSpeed = 175 * speedBonus;
      const accel = 480 * speedBonus;
      g.boat.vx += ax * accel * dt;
      g.boat.vy += ay * accel * dt;

      // Tempestade no Dia 4 (rajadas de vento e chuva — amenizadas pelo Estabilizador)
      if (cfg.storm > 0) {
        g.windTimer += dt;
        if (g.windTimer > 3.5) {
          g.windTimer = 0;
          g.windAngle = Math.random() * Math.PI * 2;
          const damp = g.upgrades.casco ? 0.30 : 1.0;
          g.windStrength = cfg.storm * (35 + Math.random() * 45) * damp;
          if (cfg.storm >= 0.9 && Math.random() < 0.65) {
            g.lightningAlpha = 0.45;
            sfx.thunder();
          }
        }
        g.boat.vx += Math.cos(g.windAngle) * g.windStrength * dt;
        g.boat.vy += Math.sin(g.windAngle) * g.windStrength * dt;
      }
      if (g.lightningAlpha > 0) g.lightningAlpha = Math.max(0, g.lightningAlpha - dt * 1.4);

      // Atrito na água
      const drag = Math.pow(0.06, dt);
      g.boat.vx *= drag;
      g.boat.vy *= drag;

      const spd = Math.hypot(g.boat.vx, g.boat.vy);
      if (spd > maxSpeed) {
        g.boat.vx = (g.boat.vx / spd) * maxSpeed;
        g.boat.vy = (g.boat.vy / spd) * maxSpeed;
      }

      g.boat.x = clamp(g.boat.x + g.boat.vx * dt, 26, W - 26);
      g.boat.y = clamp(g.boat.y + g.boat.vy * dt, 26, H - 26);
      if (spd > 14) {
        g.boat.angle = Math.atan2(g.boat.vy, g.boat.vx);
        if (Math.random() < 0.45) {
          g.wake.push({ x: g.boat.x - Math.cos(g.boat.angle) * 14, y: g.boat.y - Math.sin(g.boat.angle) * 14, life: 0.7 });
        }
      }

      // Colisão suave com a ilha do porto (canto inferior esquerdo)
      const islandDist = dist(g.boat.x, g.boat.y, 44, H - 40);
      if (islandDist < 54) {
        const ang = Math.atan2(g.boat.y - (H - 40), g.boat.x - 44);
        g.boat.x = 44 + Math.cos(ang) * 54;
        g.boat.y = (H - 40) + Math.sin(ang) * 54;
      }

      dockAtPierIfClose();

      // Atualiza peixes, tartarugas e lixo
      let trashOnMap = 0;
      for (let i = g.entities.length - 1; i >= 0; i--) {
        const ent = g.entities[i];
        ent.phase += dt * 3;
        if (ent.kind === "trash") {
          // Braço Coletor de Lixo recolhe automaticamente ao passar perto
          if (g.upgrades.ima && dist(g.boat.x, g.boat.y, ent.x, ent.y) < 56) {
            g.entities.splice(i, 1);
            g.trashCleaned += 1;
            g.dayTrashCleaned += 1;
            g.reefHealth = clamp(g.reefHealth + 8, 0, 100);
            g.cash += 65;
            g.totalCashEarned += 65;
            g.dayCashEarned += 65;
            sfx.catchTrash();
            spawnPopup(ent.x, ent.y - 12, "Coletor! +R$65 +8% Recife", "#68D391");
            continue;
          }
          trashOnMap++;
        }

        // Peixes fogem do motor barulhento (sem upgrade motor)
        if ((ent.kind === "fish" || ent.kind === "rare") && !g.upgrades.motor) {
          const dBoat = dist(g.boat.x, g.boat.y, ent.x, ent.y);
          if (dBoat < 95 && dBoat > 1) {
            ent.vx += ((ent.x - g.boat.x) / dBoat) * 120 * dt;
            ent.vy += ((ent.y - g.boat.y) / dBoat) * 120 * dt;
          }
        }

        if (ent.kind === "turtle") {
          if (ent.blessedCooldown > 0) ent.blessedCooldown -= dt;
          if (dist(g.boat.x, g.boat.y, ent.x, ent.y) < 38 && ent.blessedCooldown <= 0) {
            ent.blessedCooldown = 6;
            g.reefHealth = clamp(g.reefHealth + 2, 0, 100);
            spawnPopup(ent.x, ent.y - 12, "Tartaruga feliz! +2% Recife", "#9AE6B4");
          }
        }

        ent.x += ent.vx * dt;
        ent.y += ent.vy * dt;
        if (ent.x < 130 || ent.x > W - 30) ent.vx *= -1;
        if (ent.y < 30 || ent.y > H - 30) ent.vy *= -1;
        ent.x = clamp(ent.x, 125, W - 28);
        ent.y = clamp(ent.y, 28, H - 28);

        const maxEntSpd = ent.kind === "trash" ? 10 : (ent.kind === "rare" ? 56 : 40);
        const curSpd = Math.hypot(ent.vx, ent.vy);
        if (curSpd > maxEntSpd) {
          ent.vx = (ent.vx / curSpd) * maxEntSpd;
          ent.vy = (ent.vy / curSpd) * maxEntSpd;
        }
      }

      // Lixo boiando degrada o recife lentamente
      if (trashOnMap > 0) {
        g.reefHealth = clamp(g.reefHealth - trashOnMap * 0.14 * dt, 0, 100);
      }

      // Atualiza barcos industriais / aliado da cooperativa
      for (let t = 0; t < g.trawlers.length; t++) {
        const tr = g.trawlers[t];
        if (tr.enterTimer > 0) {
          tr.enterTimer -= dt;
          continue;
        }
        const targetReef = REEFS[tr.targetIdx];
        const dx = targetReef.x - tr.x;
        const dy = targetReef.y - tr.y;
        const d = Math.hypot(dx, dy);
        if (d < 45) {
          tr.targetIdx = (tr.targetIdx + 1) % REEFS.length;
        } else {
          const tSpd = tr.isAlly ? 62 : 52;
          tr.x += (dx / d) * tSpd * dt;
          tr.y += (dy / d) * tSpd * dt;
          tr.angle = Math.atan2(dy, dx);
        }

        tr.actionTimer -= dt;
        if (tr.actionTimer <= 0) {
          tr.actionTimer = tr.isAlly ? 3.5 : 4.8;
          if (tr.isAlly) {
            // Aliado da cooperativa limpa lixo próximo!
            const idx = g.entities.findIndex((e) => e.kind === "trash" && dist(tr.x, tr.y, e.x, e.y) < 110);
            if (idx >= 0) {
              const removed = g.entities.splice(idx, 1)[0];
              g.reefHealth = clamp(g.reefHealth + 4, 0, 100);
              g.trashCleaned += 1;
              spawnPopup(removed.x, removed.y - 10, "Cooperativa limpou lixo!", "#68D391");
            }
          } else {
            // Arrastão rival consome peixe próximo e pode largar rede fantasma
            const fIdx = g.entities.findIndex((e) => (e.kind === "fish" || e.kind === "baby") && dist(tr.x, tr.y, e.x, e.y) < 85);
            if (fIdx >= 0) g.entities.splice(fIdx, 1);
            g.reefHealth = clamp(g.reefHealth - 2.2, 0, 100);
            if (Math.random() < 0.65 && g.entities.length < 48) {
              g.entities.push({
                kind: "trash", x: tr.x, y: tr.y,
                vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6, phase: 0
              });
            }
          }
        }
      }

      // Chuva, espuma e popups
      if (cfg.storm > 0.3) {
        g.rain.forEach((r) => {
          r.x -= 190 * dt;
          r.y += 420 * dt;
          if (r.y > H) { r.y = -20; r.x = Math.random() * (W + 120); }
        });
      }
      for (let i = g.wake.length - 1; i >= 0; i--) {
        g.wake[i].life -= dt;
        if (g.wake[i].life <= 0) g.wake.splice(i, 1);
      }
      for (let i = g.popups.length - 1; i >= 0; i--) {
        g.popups[i].y -= 26 * dt;
        g.popups[i].life -= dt;
        if (g.popups[i].life <= 0) g.popups.splice(i, 1);
      }

      updateHudDom();

      if (g.timeLeft <= 0) {
        finishCurrentDay();
      }
    }

    // ------------------------------------------------------------------------
    // Renderização Editorial no Canvas (60 fps)
    // ------------------------------------------------------------------------
    function draw() {
      const cfg = DAY_CONFIGS[g.dayIndex];
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, cfg.skyTop);
      grad.addColorStop(1, cfg.skyBot);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Ondas suaves de fundo
      ctx.strokeStyle = "rgba(251, 247, 240, 0.08)";
      ctx.lineWidth = 2;
      for (let wy = 45; wy < H; wy += 52) {
        ctx.beginPath();
        for (let wx = 0; wx <= W; wx += 40) {
          const yOff = Math.sin(wx * 0.02 + g.lighthouseAngle * 2 + wy) * 4;
          if (wx === 0) ctx.moveTo(wx, wy + yOff);
          else ctx.lineTo(wx, wy + yOff);
        }
        ctx.stroke();
      }

      // 3 Recifes Vivos (cor muda conforme reefHealth!)
      const hNorm = clamp(g.reefHealth / 100, 0, 1);
      REEFS.forEach((rf) => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(rf.x, rf.y, rf.r, 0, Math.PI * 2);
        ctx.fillStyle = hNorm > 0.55 ? "rgba(30, 107, 82, 0.34)" : (hNorm > 0.35 ? "rgba(200, 138, 30, 0.24)" : "rgba(160, 155, 148, 0.25)");
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 5]);
        ctx.strokeStyle = hNorm > 0.55 ? "rgba(104, 211, 145, 0.5)" : "rgba(203, 213, 225, 0.35)";
        ctx.stroke();
        ctx.setLineDash([]);

        // Pequenos corais desenhados dentro do recife
        for (let c = 0; c < 5; c++) {
          const ang = c * 1.25 + rf.x;
          const cx = rf.x + Math.cos(ang) * (rf.r * 0.48);
          const cy = rf.y + Math.sin(ang) * (rf.r * 0.42);
          ctx.beginPath();
          ctx.arc(cx, cy, 7, 0, Math.PI * 2);
          ctx.fillStyle = hNorm > 0.55 ? (c % 2 === 0 ? "#D95338" : "#C88A1E") : "#9E978E";
          ctx.fill();
        }
        ctx.fillStyle = "rgba(251, 247, 240, 0.72)";
        ctx.font = "600 11px 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(rf.name, rf.x, rf.y + rf.r - 8);
        ctx.restore();
      });

      // Zona dourada de entrega do Cais
      ctx.save();
      ctx.beginPath();
      ctx.arc(PIER.x, PIER.y, PIER.dockRadius, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(200, 138, 30, 0.16)";
      ctx.fill();
      ctx.strokeStyle = "#C88A1E";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#FBF7F0";
      ctx.font = "700 11px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("CAIS (Entregar)", PIER.x + 12, PIER.y + 38);
      ctx.restore();

      // Ilha da Vila & Farol no canto inferior esquerdo
      ctx.save();
      ctx.beginPath();
      ctx.arc(36, H - 34, 62, 0, Math.PI * 2);
      ctx.fillStyle = "#3E5C46";
      ctx.fill();
      // Trapiche de madeira
      ctx.fillStyle = "#8B5E3C";
      ctx.fillRect(58, PIER.y - 10, 44, 14);
      // Farol + feixe rotativo
      ctx.fillStyle = "#FBF7F0";
      ctx.fillRect(30, H - 68, 14, 28);
      ctx.fillStyle = "#D95338";
      ctx.fillRect(28, H - 72, 18, 6);
      ctx.fillStyle = "rgba(250, 225, 130, 0.14)";
      ctx.beginPath();
      ctx.moveTo(37, H - 70);
      ctx.arc(37, H - 70, 210, g.lighthouseAngle - 0.18, g.lighthouseAngle + 0.18);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Espuma do barco
      g.wake.forEach((w) => {
        ctx.beginPath();
        ctx.arc(w.x, w.y, 4 * w.life + 1, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(251, 247, 240, ${w.life * 0.45})`;
        ctx.fill();
      });

      // Entidades marinhas
      g.entities.forEach((ent) => {
        ctx.save();
        ctx.translate(ent.x, ent.y);
        if (ent.kind === "trash") {
          ctx.rotate(Math.sin(ent.phase * 0.4) * 0.25);
          ctx.strokeStyle = "#CBD5E1";
          ctx.lineWidth = 2;
          ctx.strokeRect(-8, -6, 16, 12);
          ctx.beginPath();
          ctx.moveTo(-8, -6); ctx.lineTo(8, 6);
          ctx.moveTo(8, -6); ctx.lineTo(-8, 6);
          ctx.stroke();
          ctx.fillStyle = "#D95338";
          ctx.beginPath(); ctx.arc(6, -5, 3.5, 0, Math.PI * 2); ctx.fill();
        } else if (ent.kind === "turtle") {
          ctx.rotate(Math.atan2(ent.vy, ent.vx));
          ctx.fillStyle = "#2F855A";
          ctx.beginPath(); ctx.ellipse(0, 0, 10, 7, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#9AE6B4";
          ctx.beginPath(); ctx.arc(10, 0, 3.5, 0, Math.PI * 2); ctx.fill();
        } else {
          const ang = Math.atan2(ent.vy, ent.vx);
          ctx.rotate(ang);
          const sz = ent.kind === "baby" ? 0.65 : (ent.kind === "rare" ? 1.25 : 1);
          ctx.scale(sz, sz);
          ctx.fillStyle = ent.kind === "rare" ? "#4FD1C5" : (ent.kind === "baby" ? "#FBD38D" : "#F6AD55");
          ctx.beginPath();
          ctx.ellipse(0, 0, 9, 5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(-8, 0); ctx.lineTo(-14, -5); ctx.lineTo(-14, 5);
          ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      });

      // Sonar (setas na borda se upgrade ativo)
      if (g.upgrades.sonar) {
        g.entities.forEach((ent) => {
          if (ent.kind !== "rare" && ent.kind !== "trash") return;
          const d = dist(g.boat.x, g.boat.y, ent.x, ent.y);
          if (d < 130) return;
          const ang = Math.atan2(ent.y - g.boat.y, ent.x - g.boat.x);
          const sx = g.boat.x + Math.cos(ang) * 44;
          const sy = g.boat.y + Math.sin(ang) * 44;
          ctx.fillStyle = ent.kind === "rare" ? "#4FD1C5" : "#F56565";
          ctx.beginPath(); ctx.arc(sx, sy, 3.5, 0, Math.PI * 2); ctx.fill();
        });
      }

      // Barcos industriais / aliado da cooperativa
      g.trawlers.forEach((tr) => {
        if (tr.enterTimer > 0) return;
        ctx.save();
        ctx.translate(tr.x, tr.y);
        ctx.rotate(tr.angle);
        ctx.fillStyle = tr.isAlly ? "#1E6B52" : "#2D3748";
        ctx.beginPath();
        ctx.moveTo(22, 0); ctx.lineTo(-18, -12); ctx.lineTo(-22, 12);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = tr.isAlly ? "#9AE6B4" : "#E53E3E";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = "#FBF7F0";
        ctx.font = "600 10px 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(tr.isAlly ? "Cooperativa" : "Arrastão", tr.x, tr.y - 18);
      });

      // Animação da rede lançada
      if (g.boat.castAnim > 0) {
        const p = 1 - g.boat.castAnim / 0.45;
        ctx.save();
        ctx.beginPath();
        ctx.arc(g.boat.x, g.boat.y, g.boat.castRadius * p, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(251, 247, 240, ${1 - p})`;
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 4]);
        ctx.stroke();
        ctx.restore();
      }

      // Barco do jogador
      ctx.save();
      ctx.translate(g.boat.x, g.boat.y);
      ctx.rotate(g.boat.angle);
      // Casco madeira & terracota
      ctx.fillStyle = "#D95338";
      ctx.beginPath();
      ctx.moveTo(19, 0);
      ctx.quadraticCurveTo(6, -12, -16, -9);
      ctx.lineTo(-16, 9);
      ctx.quadraticCurveTo(6, 12, 19, 0);
      ctx.fill();
      ctx.strokeStyle = "#FBF7F0";
      ctx.lineWidth = 2;
      ctx.stroke();
      // Cabine
      ctx.fillStyle = "#FBF7F0";
      ctx.fillRect(-7, -5, 11, 10);
      ctx.restore();

      // Chuva da tempestade
      if (cfg.storm > 0.3) {
        ctx.strokeStyle = `rgba(226, 232, 240, ${0.35 * cfg.storm})`;
        ctx.lineWidth = 1.4;
        g.rain.forEach((r) => {
          ctx.beginPath();
          ctx.moveTo(r.x, r.y);
          ctx.lineTo(r.x - r.len * 0.4, r.y + r.len);
          ctx.stroke();
        });
      }

      // Flash de raio no Dia 4
      if (g.lightningAlpha > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${g.lightningAlpha})`;
        ctx.fillRect(0, 0, W, H);
      }

      // Popups flutuantes
      g.popups.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = clamp(p.life, 0, 1);
        ctx.font = "700 12px 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "#1D1B18";
        ctx.fillText(p.text, p.x + 1, p.y + 1);
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, p.x, p.y);
        ctx.restore();
      });

      // Título da fase discreto no topo do canvas
      ctx.save();
      ctx.fillStyle = "rgba(29, 27, 24, 0.55)";
      ctx.fillRect(14, 12, 330, 36);
      ctx.fillStyle = "#FBF7F0";
      ctx.font = "700 12px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(cfg.title, 24, 28);
      ctx.fillStyle = "rgba(251, 247, 240, 0.85)";
      ctx.font = "500 10px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(cfg.subtitle.slice(0, 62), 24, 42);
      ctx.restore();
    }

    // ------------------------------------------------------------------------
    // Eventos de Controle & Ciclo de Vida
    // ------------------------------------------------------------------------
    let rafId = null;
    let lastTs = performance.now();
    let destroyed = false;

    function loop(ts) {
      if (destroyed) return;
      const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
      lastTs = ts;
      update(dt);
      draw();
      rafId = requestAnimationFrame(loop);
    }

    function stopLoop() {
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      document.removeEventListener("visibilitychange", onVisChange);
    }

    function togglePause(forcePause) {
      if (g.phase === "shop" || g.phase === "done") return;
      const wantPause = typeof forcePause === "boolean" ? forcePause : g.phase === "playing";
      if (wantPause && g.phase === "playing") {
        g.phase = "paused";
        g.houvePausa = true;
        document.getElementById("ur-overlay-pause").classList.remove("hidden");
      } else if (!wantPause && g.phase === "paused") {
        g.phase = "playing";
        lastTs = performance.now();
        document.getElementById("ur-overlay-pause").classList.add("hidden");
      }
    }

    function onKeyDown(e) {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
        if (g.phase === "playing") e.preventDefault();
      }
      keys[e.code] = true;
      if (e.code === "Space" || e.code === "Enter") castNet();
      if (e.code === "KeyP") togglePause();
    }

    function onKeyUp(e) {
      keys[e.code] = false;
    }

    function onVisChange() {
      if (document.hidden && g.phase === "playing") togglePause(true);
    }

    function updatePointerPos(ev) {
      const rect = canvas.getBoundingClientRect();
      const clientX = ev.touches ? ev.touches[0].clientX : ev.clientX;
      const clientY = ev.touches ? ev.touches[0].clientY : ev.clientY;
      pointer.x = ((clientX - rect.left) / rect.width) * W;
      pointer.y = ((clientY - rect.top) / rect.height) * H;
    }

    canvas.addEventListener("pointerdown", (e) => {
      sfx.unlock();
      pointer.active = true;
      updatePointerPos(e);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (pointer.active) updatePointerPos(e);
    });
    window.addEventListener("pointerup", () => { pointer.active = false; });

    document.getElementById("ur-btn-cast").addEventListener("click", castNet);
    document.getElementById("ur-btn-dock-finish").addEventListener("click", finishCurrentDay);
    document.getElementById("ur-btn-pause").addEventListener("click", () => togglePause());
    document.getElementById("ur-btn-resume").addEventListener("click", () => togglePause(false));
    document.getElementById("ur-btn-mute").addEventListener("click", () => {
      sfx.muted = !sfx.muted;
      document.getElementById("ur-btn-mute").textContent = sfx.muted ? "Som: Mudo" : "Som: Ligado";
    });

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    document.addEventListener("visibilitychange", onVisChange);

    startDay(0);
    rafId = requestAnimationFrame(loop);

    return {
      destroy: stopLoop,
      pause: () => togglePause(true)
    };
  }

  window.UltimaRedeEngine = { mount: createUltimaRedeGame };
})();
