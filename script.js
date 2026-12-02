/* Halcyon Astrolabe (G1409) - Core 2D Game Engine & UI Controller */
(function () {
  const WORLD_W = 1200;
  const WORLD_H = 720;
  const SAVE_KEY = "halcyon_astrolabe_save_v1";
  const LEVELS = window.HALCYON_LEVELS;
  const AudioSys = window.HalcyonAudio;

  // ---------- Save & Settings State ----------
  function defaultSave() {
    return {
      unlockedLevel: 1,
      completedLevels: {},
      bestScores: {},
      bestRatings: {},
      settings: {
        musicEnabled: true,
        sfxEnabled: true,
        volume: 0.7,
        touchMode: "auto" // 'auto' | 'on' | 'off'
      }
    };
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultSave();
      const parsed = JSON.parse(raw);
      const base = defaultSave();
      return {
        unlockedLevel: Math.max(1, Math.min(LEVELS.length, parsed.unlockedLevel || 1)),
        completedLevels: parsed.completedLevels || {},
        bestScores: parsed.bestScores || {},
        bestRatings: parsed.bestRatings || {},
        settings: Object.assign(base.settings, parsed.settings || {})
      };
    } catch (_err) {
      return defaultSave();
    }
  }

  function persistSave() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
    } catch (_err) {
      // Ignore storage quota errors
    }
  }

  let saveData = loadSave();
  AudioSys.applySettings(saveData.settings);

  // ---------- DOM References ----------
  const screens = {
    menu: document.getElementById("screen-menu"),
    levels: document.getElementById("screen-levels"),
    howto: document.getElementById("screen-howto"),
    settings: document.getElementById("screen-settings"),
    credits: document.getElementById("screen-credits"),
    game: document.getElementById("screen-game")
  };

  const overlays = {
    pause: document.getElementById("overlay-pause"),
    victory: document.getElementById("overlay-victory"),
    gameover: document.getElementById("overlay-gameover")
  };

  const menuBgCanvas = document.getElementById("menu-bg-canvas");
  const menuBgCtx = menuBgCanvas.getContext("2d");
  const gameCanvas = document.getElementById("game-canvas");
  const ctx = gameCanvas.getContext("2d");
  const tunerCanvas = document.getElementById("tuner-canvas");
  const tunerCtx = tunerCanvas.getContext("2d");

  const els = {
    menuProgressPill: document.getElementById("menu-progress-pill"),
    menuScorePill: document.getElementById("menu-score-pill"),
    levelsGrid: document.getElementById("levels-grid"),
    hudLevelNum: document.getElementById("hud-level-num"),
    hudLevelName: document.getElementById("hud-level-name"),
    hudObjective: document.getElementById("hud-objective"),
    hudTimerBox: document.getElementById("hud-timer-box"),
    hudTimer: document.getElementById("hud-timer"),
    hudProgress: document.getElementById("hud-progress"),
    hudBatA: document.getElementById("hud-bat-a"),
    hudBatB: document.getElementById("hud-bat-b"),
    batAPct: document.getElementById("bat-a-pct"),
    batBPct: document.getElementById("bat-b-pct"),
    batAFill: document.getElementById("bat-a-fill"),
    batBFill: document.getElementById("bat-b-fill"),
    hudToast: document.getElementById("hud-toast"),
    starSequenceList: document.getElementById("star-sequence-list"),
    astrolabeTuner: document.getElementById("astrolabe-tuner"),
    tunerNodeName: document.getElementById("tuner-node-name"),
    tunerRingsControls: document.getElementById("tuner-rings-controls"),
    mobileControls: document.getElementById("mobile-controls"),
    touchJoystick: document.getElementById("touch-joystick"),
    touchKnob: document.getElementById("touch-knob"),
    toggleMusic: document.getElementById("toggle-music"),
    toggleSfx: document.getElementById("toggle-sfx"),
    volumeSlider: document.getElementById("volume-slider"),
    volumeValue: document.getElementById("volume-value"),
    toggleTouch: document.getElementById("toggle-touch")
  };

  let previousScreenBeforeSettings = "menu";

  // ---------- Screen & Overlay Navigation ----------
  function showScreen(name) {
    Object.keys(screens).forEach((key) => {
      screens[key].classList.toggle("active", key === name);
    });
    if (name === "menu") updateMenuStats();
    if (name === "levels") renderLevelSelection();
    if (name === "settings") syncSettingsUI();
  }

  function hideAllOverlays() {
    Object.values(overlays).forEach((ov) => ov.classList.add("hidden"));
  }

  function updateMenuStats() {
    const completedCount = Object.keys(saveData.completedLevels).length;
    const totalBest = Object.values(saveData.bestScores).reduce((sum, v) => sum + (v || 0), 0);
    els.menuProgressPill.textContent = `Progress: ${completedCount} / ${LEVELS.length} Levels`;
    els.menuScorePill.textContent = `Total Best: ${totalBest.toLocaleString()}`;
  }

  function renderLevelSelection() {
    els.levelsGrid.innerHTML = "";
    LEVELS.forEach((lvl) => {
      const unlocked = lvl.id <= saveData.unlockedLevel;
      const completed = Boolean(saveData.completedLevels[lvl.id]);
      const best = saveData.bestScores[lvl.id] || 0;
      const rating = saveData.bestRatings[lvl.id] || "-";

      const card = document.createElement("button");
      card.type = "button";
      card.className = `level-card${unlocked ? "" : " locked"}${completed ? " completed" : ""}`;
      card.disabled = !unlocked;
      card.innerHTML = `
        <div class="level-card-top">
          <span class="level-num">LEVEL ${lvl.id}</span>
          <span class="level-diff">${lvl.difficulty}</span>
        </div>
        <h3>${lvl.name}</h3>
        <div class="level-card-meta">
          <span>${unlocked ? (completed ? `Best: ${best}` : "Unlocked") : "Locked"}</span>
          <span class="level-stars">${completed ? `★ ${rating}` : (unlocked ? "Play →" : "🔒")}</span>
        </div>
      `;
      if (unlocked) {
        card.addEventListener("click", () => {
          AudioSys.startAmbient();
          startLevel(lvl.id);
        });
      }
      els.levelsGrid.appendChild(card);
    });
  }

  function syncSettingsUI() {
    const s = saveData.settings;
    els.toggleMusic.textContent = s.musicEnabled ? "ON" : "OFF";
    els.toggleMusic.classList.toggle("on", s.musicEnabled);
    els.toggleMusic.setAttribute("aria-pressed", String(s.musicEnabled));

    els.toggleSfx.textContent = s.sfxEnabled ? "ON" : "OFF";
    els.toggleSfx.classList.toggle("on", s.sfxEnabled);
    els.toggleSfx.setAttribute("aria-pressed", String(s.sfxEnabled));

    const pct = Math.round(s.volume * 100);
    els.volumeSlider.value = String(pct);
    els.volumeValue.textContent = `${pct}%`;

    els.toggleTouch.textContent = s.touchMode.toUpperCase();
    els.toggleTouch.classList.toggle("on", s.touchMode === "on");
    updateMobileControlsVisibility();
  }

  function updateMobileControlsVisibility() {
    const isTouchDevice = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    const mode = saveData.settings.touchMode;
    const show = mode === "on" || (mode === "auto" && isTouchDevice);
    els.mobileControls.classList.toggle("hidden", !show);
  }

  // ---------- Menu Background Animation ----------
  const bgStars = Array.from({ length: 95 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.7 + Math.random() * 1.8,
    phase: Math.random() * Math.PI * 2,
    speed: 0.6 + Math.random() * 1.4
  }));

  function renderMenuBackground(timeSec) {
    const w = (menuBgCanvas.width = window.innerWidth);
    const h = (menuBgCanvas.height = window.innerHeight);
    menuBgCtx.clearRect(0, 0, w, h);

    const grad = menuBgCtx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#030a18");
    grad.addColorStop(0.55, "#071a33");
    grad.addColorStop(1, "#08293d");
    menuBgCtx.fillStyle = grad;
    menuBgCtx.fillRect(0, 0, w, h);

    bgStars.forEach((st) => {
      const alpha = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(timeSec * st.speed + st.phase));
      menuBgCtx.fillStyle = `rgba(186, 230, 253, ${alpha.toFixed(2)})`;
      menuBgCtx.beginPath();
      menuBgCtx.arc(st.x * w, st.y * h * 0.75, st.r, 0, Math.PI * 2);
      menuBgCtx.fill();
    });

    // Subtle ocean wave ribbons
    menuBgCtx.strokeStyle = "rgba(34, 211, 238, 0.08)";
    menuBgCtx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      menuBgCtx.beginPath();
      const baseY = h * (0.72 + i * 0.07);
      for (let x = 0; x <= w; x += 28) {
        const y = baseY + Math.sin(x * 0.008 + timeSec * (0.7 + i * 0.15) + i) * 12;
        if (x === 0) menuBgCtx.moveTo(x, y);
        else menuBgCtx.lineTo(x, y);
      }
      menuBgCtx.stroke();
    }
  }

  // ---------- Active Game State ----------
  let game = null;
  let toastTimeout = null;
  const keys = {};
  const touchInput = { x: 0, y: 0, activeId: null };
  let viewTransform = { scale: 1, offsetX: 0, offsetY: 0, dpr: 1 };

  function showToast(msg, durationMs = 3400) {
    els.hudToast.textContent = msg;
    els.hudToast.classList.remove("hidden");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      els.hudToast.classList.add("hidden");
    }, durationMs);
  }

  function cloneLevelState(levelDef) {
    return {
      def: levelDef,
      status: "playing", // 'playing' | 'paused' | 'victory' | 'gameover'
      elapsed: 0,
      timeLeft: levelDef.timeLimit,
      scorePenalty: 0,
      shakeTimer: 0,
      hitFlash: 0,
      sunriseProgress: 0,
      player: {
        x: levelDef.spawn.x,
        y: levelDef.spawn.y,
        r: 17,
        vx: 0,
        vy: 0,
        speed: 225,
        facing: 0,
        dashTimer: 0,
        dashCooldown: 0,
        invulnTimer: 0
      },
      batteries: {
        A: 100,
        B: 100,
        active: "A",
        warnCooldown: 0
      },
      astrolabes: levelDef.astrolabes.map((a) => ({
        id: a.id,
        name: a.name,
        x: a.x,
        y: a.y,
        r: 36,
        aligned: false,
        rings: a.rings.map((rg) => ({
          label: rg.label,
          angle: rg.initialAngle,
          targetAngle: rg.targetAngle,
          aligned: false
        }))
      })),
      activeTunerId: null,
      stars: levelDef.stars.map((s) => ({ ...s, visibleAlpha: 1 })),
      constellations: levelDef.constellations,
      completedConstellations: [],
      currentConstellationIdx: 0,
      selectedStarIds: [],
      recharges: levelDef.recharges.map((rc) => ({
        x: rc.x,
        y: rc.y,
        r: 32,
        chargesLeft: rc.maxCharges,
        cooldownTimer: 0,
        maxCooldown: rc.cooldown
      })),
      eddies: levelDef.eddies.map((ed) => ({
        ...ed,
        cx: ed.x,
        cy: ed.y,
        spin: 0
      })),
      particles: []
    };
  }

  function startLevel(levelId) {
    const def = LEVELS.find((l) => l.id === levelId) || LEVELS[0];
    game = cloneLevelState(def);
    hideAllOverlays();
    els.astrolabeTuner.classList.add("hidden");
    showScreen("game");
    updateMobileControlsVisibility();
    updateHUD();
    renderStarChartUI();
    if (def.tutorial) showToast(def.tutorial, 5200);
  }

  function normalizeAngle(deg) {
    return ((deg % 360) + 360) % 360;
  }

  function angleDiff(a, b) {
    const d = Math.abs(normalizeAngle(a) - normalizeAngle(b));
    return Math.min(d, 360 - d);
  }

  function allAstrolabesAligned() {
    return game && game.astrolabes.every((a) => a.aligned);
  }

  // ---------- Astrolabe Tuner ----------
  function openTuner(astrolabe) {
    if (!game || game.status !== "playing") return;
    game.activeTunerId = astrolabe.id;
    els.tunerNodeName.textContent = astrolabe.name;
    els.astrolabeTuner.classList.remove("hidden");
    renderTunerControls();
    drawTunerCanvas();
  }

  function closeTuner() {
    if (!game) return;
    game.activeTunerId = null;
    els.astrolabeTuner.classList.add("hidden");
  }

  function rotateAstrolabeRing(ringIndex, deltaDeg) {
    if (!game || !game.activeTunerId || game.status !== "playing") return;
    const node = game.astrolabes.find((a) => a.id === game.activeTunerId);
    if (!node || !node.rings[ringIndex]) return;

    const ring = node.rings[ringIndex];
    const wasAligned = ring.aligned;
    ring.angle = normalizeAngle(ring.angle + deltaDeg);
    ring.aligned = angleDiff(ring.angle, ring.targetAngle) <= game.def.ringTolerance;

    AudioSys.playRingRotate();
    if (ring.aligned && !wasAligned) {
      AudioSys.playRingAlign();
      spawnBurst(node.x, node.y, "#22d3ee", 14);
    }

    const wasNodeAligned = node.aligned;
    node.aligned = node.rings.every((r) => r.aligned);
    if (node.aligned && !wasNodeAligned) {
      AudioSys.playConstellationComplete();
      spawnBurst(node.x, node.y, "#f5b942", 26);
      showToast(`${node.name} aligned!`);
      setTimeout(() => {
        if (game && game.activeTunerId === node.id) closeTuner();
      }, 420);
    }

    renderTunerControls();
    drawTunerCanvas();
    updateHUD();
  }

  function renderTunerControls() {
    if (!game || !game.activeTunerId) return;
    const node = game.astrolabes.find((a) => a.id === game.activeTunerId);
    if (!node) return;
    els.tunerRingsControls.innerHTML = "";

    node.rings.forEach((ring, idx) => {
      const row = document.createElement("div");
      row.className = `ring-control-row${ring.aligned ? " aligned" : ""}`;
      row.innerHTML = `
        <span>${ring.label} ${ring.aligned ? "✓" : `${Math.round(ring.angle)}°`}</span>
        <div class="ring-btn-group">
          <button class="btn btn-ghost btn-xs" data-dir="-15" type="button">-15°</button>
          <button class="btn btn-ghost btn-xs" data-dir="-5" type="button">-5°</button>
          <button class="btn btn-ghost btn-xs" data-dir="5" type="button">+5°</button>
          <button class="btn btn-ghost btn-xs" data-dir="15" type="button">+15°</button>
        </div>
      `;
      row.querySelectorAll("button").forEach((btn) => {
        btn.addEventListener("click", () => {
          rotateAstrolabeRing(idx, Number(btn.dataset.dir));
        });
      });
      els.tunerRingsControls.appendChild(row);
    });
  }

  function drawTunerCanvas() {
    if (!game || !game.activeTunerId) return;
    const node = game.astrolabes.find((a) => a.id === game.activeTunerId);
    if (!node) return;

    const w = tunerCanvas.width;
    const h = tunerCanvas.height;
    const cx = w / 2;
    const cy = h / 2;
    tunerCtx.clearRect(0, 0, w, h);

    const radii = [86, 60, 36];
    node.rings.forEach((ring, idx) => {
      const r = radii[idx] || 30;
      // Target notch
      const tRad = ((ring.targetAngle - 90) * Math.PI) / 180;
      const tx = cx + Math.cos(tRad) * r;
      const ty = cy + Math.sin(tRad) * r;

      tunerCtx.strokeStyle = ring.aligned ? "#34d399" : "rgba(245, 185, 66, 0.55)";
      tunerCtx.lineWidth = 6;
      tunerCtx.beginPath();
      tunerCtx.arc(cx, cy, r, 0, Math.PI * 2);
      tunerCtx.stroke();

      // Target marker on ring
      tunerCtx.fillStyle = "#22d3ee";
      tunerCtx.beginPath();
      tunerCtx.arc(tx, ty, 6.5, 0, Math.PI * 2);
      tunerCtx.fill();

      // Current angle indicator
      const cRad = ((ring.angle - 90) * Math.PI) / 180;
      const px = cx + Math.cos(cRad) * r;
      const py = cy + Math.sin(cRad) * r;
      tunerCtx.fillStyle = ring.aligned ? "#34d399" : "#fde68a";
      tunerCtx.beginPath();
      tunerCtx.arc(px, py, 5.5, 0, Math.PI * 2);
      tunerCtx.fill();
    });

    // Center hub
    tunerCtx.fillStyle = node.aligned ? "#34d399" : "#f5b942";
    tunerCtx.beginPath();
    tunerCtx.arc(cx, cy, 8, 0, Math.PI * 2);
    tunerCtx.fill();
  }

  tunerCanvas.addEventListener("click", (e) => {
    if (!game || !game.activeTunerId) return;
    const node = game.astrolabes.find((a) => a.id === game.activeTunerId);
    if (!node) return;
    const rect = tunerCanvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * tunerCanvas.width - tunerCanvas.width / 2;
    const y = ((e.clientY - rect.top) / rect.height) * tunerCanvas.height - tunerCanvas.height / 2;
    const dist = Math.hypot(x, y);
    const radii = [86, 60, 36];
    let bestIdx = 0;
    let bestDiff = Infinity;
    node.rings.forEach((_r, i) => {
      const d = Math.abs(dist - radii[i]);
      if (d < bestDiff) {
        bestDiff = d;
        bestIdx = i;
      }
    });
    rotateAstrolabeRing(bestIdx, 15);
  });

  // ---------- Star Triangulation ----------
  function renderStarChartUI() {
    if (!game) return;
    const seq = game.constellations[game.currentConstellationIdx] || [];
    els.starSequenceList.innerHTML = "";
    seq.forEach((starId, idx) => {
      const star = game.stars.find((s) => s.id === starId);
      const done = idx < game.selectedStarIds.length;
      const current = idx === game.selectedStarIds.length;
      const div = document.createElement("div");
      div.className = `star-step${done ? " done" : ""}${current ? " current" : ""}`;
      div.textContent = `${idx + 1}. ${star ? star.name : starId}`;
      els.starSequenceList.appendChild(div);
    });
  }

  function handleStarClick(star) {
    if (!game || game.status !== "playing") return;
    if (!allAstrolabesAligned()) {
      AudioSys.playStarError();
      showToast("Align all Astrolabe rigs before triangulating stars!");
      return;
    }
    if (star.visibleAlpha < 0.3) {
      AudioSys.playStarError();
      showToast(`${star.name} has vanished! Wait for it to reappear.`);
      return;
    }

    const seq = game.constellations[game.currentConstellationIdx];
    if (!seq) return;
    const expectedId = seq[game.selectedStarIds.length];

    if (star.id === expectedId) {
      game.selectedStarIds.push(star.id);
      AudioSys.playStarSelect(game.selectedStarIds.length - 1);
      spawnBurst(star.x, star.y, "#22d3ee", 16);

      if (game.selectedStarIds.length === seq.length) {
        game.completedConstellations.push([...seq]);
        game.selectedStarIds = [];
        game.currentConstellationIdx += 1;
        AudioSys.playConstellationComplete();
        spawnBurst(star.x, star.y, "#fde68a", 30);

        if (game.currentConstellationIdx >= game.constellations.length) {
          triggerVictory();
        } else {
          showToast("Constellation locked! Proceed to the next bearing sequence.");
        }
      }
      renderStarChartUI();
      updateHUD();
    } else {
      AudioSys.playStarError();
      game.selectedStarIds = [];
      game.scorePenalty += 150;
      game.hitFlash = 0.25;
      showToast(`Incorrect bearing (${star.name}). Sequence reset!`);
      renderStarChartUI();
    }
  }

  // ---------- Dash & Battery Management ----------
  function switchBattery(target) {
    if (!game || game.status !== "playing") return;
    game.batteries.active = target || (game.batteries.active === "A" ? "B" : "A");
    updateHUD();
  }

  function triggerDash() {
    if (!game || game.status !== "playing") return;
    const p = game.player;
    if (p.dashCooldown > 0 || p.dashTimer > 0) return;

    const cost = game.def.dashCost;
    const active = game.batteries.active;
    const other = active === "A" ? "B" : "A";
    let usedKey = null;

    if (game.batteries[active] >= cost) {
      usedKey = active;
    } else if (game.batteries[other] >= cost) {
      usedKey = other;
      game.batteries.active = other;
    }

    if (!usedKey) {
      AudioSys.playBatteryWarn();
      showToast("Insufficient battery energy to Dash! Visit a recharge buoy.");
      return;
    }

    game.batteries[usedKey] = Math.max(0, game.batteries[usedKey] - cost);
    p.dashTimer = 0.24;
    p.dashCooldown = 0.48;
    AudioSys.playDash();
    spawnBurst(p.x, p.y, "#22d3ee", 14);
    updateHUD();
  }

  function interactNearestAstrolabe() {
    if (!game || game.status !== "playing") return;
    if (game.activeTunerId) {
      closeTuner();
      return;
    }
    let nearest = null;
    let bestDist = 105;
    game.astrolabes.forEach((a) => {
      const d = Math.hypot(a.x - game.player.x, a.y - game.player.y);
      if (d < bestDist) {
        bestDist = d;
        nearest = a;
      }
    });
    if (nearest) {
      openTuner(nearest);
    } else {
      showToast("Move closer to an Astrolabe rig to align its rings.");
    }
  }

  // ---------- Particles ----------
  function spawnBurst(x, y, color, count) {
    if (!game) return;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 150;
      game.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.4 + Math.random() * 0.45,
        maxLife: 0.85,
        r: 2 + Math.random() * 3.5,
        color
      });
    }
  }

  // ---------- Victory & Game Over ----------
  function triggerVictory() {
    if (!game || game.status !== "playing") return;
    game.status = "victory";
    closeTuner();
    AudioSys.playVictory();

    const timeBonus = Math.round(game.timeLeft * 25);
    const batBonus = Math.round((game.batteries.A + game.batteries.B) * 5);
    const basePts = 1000 * game.def.id;
    const score = Math.max(100, basePts + timeBonus + batBonus - game.scorePenalty);

    const ratio = game.timeLeft / game.def.timeLimit;
    let stars = "★☆☆";
    let rating = "B";
    if (ratio >= 0.45) {
      stars = "★★★";
      rating = "S";
    } else if (ratio >= 0.22) {
      stars = "★★☆";
      rating = "A";
    }

    saveData.completedLevels[game.def.id] = true;
    if (game.def.id >= saveData.unlockedLevel && game.def.id < LEVELS.length) {
      saveData.unlockedLevel = game.def.id + 1;
    }
    if (!saveData.bestScores[game.def.id] || score > saveData.bestScores[game.def.id]) {
      saveData.bestScores[game.def.id] = score;
      saveData.bestRatings[game.def.id] = rating;
    }
    persistSave();

    const isFinal = game.def.id === LEVELS.length;
    document.getElementById("victory-eyebrow").textContent = isFinal ? "OBSERVATORY RESTORED" : "CONSTELLATION LOCKED";
    document.getElementById("victory-title").textContent = isFinal ? "The Final Dawn Restored!" : "Level Completed!";
    document.getElementById("victory-stars").textContent = stars;
    document.getElementById("victory-flavor").textContent = isFinal
      ? "All celestial bearings aligned before sunrise. The Halcyon Observatory shines once more!"
      : `${game.def.name} cleared.`;
    document.getElementById("vic-score").textContent = score.toLocaleString();
    document.getElementById("vic-time").textContent = formatTime(game.timeLeft);
    document.getElementById("vic-rating").textContent = rating;

    const nextBtn = document.getElementById("btn-next-level");
    nextBtn.style.display = isFinal ? "none" : "block";

    setTimeout(() => {
      if (game && game.status === "victory") {
        overlays.victory.classList.remove("hidden");
      }
    }, isFinal ? 1600 : 500);
  }

  function triggerGameOver(reason) {
    if (!game || game.status !== "playing") return;
    game.status = "gameover";
    closeTuner();
    AudioSys.playGameOver();

    const doneSteps =
      game.astrolabes.filter((a) => a.aligned).length + game.completedConstellations.length;
    const totalSteps = game.astrolabes.length + game.constellations.length;

    document.getElementById("gameover-reason").textContent = reason;
    document.getElementById("go-score").textContent = String(Math.max(0, doneSteps * 300 - game.scorePenalty));
    document.getElementById("go-progress").textContent = `${doneSteps}/${totalSteps}`;
    overlays.gameover.classList.remove("hidden");
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  }

  function updateHUD() {
    if (!game) return;
    els.hudLevelNum.textContent = `LVL ${game.def.id}`;
    els.hudLevelName.textContent = game.def.name;

    const alignedCount = game.astrolabes.filter((a) => a.aligned).length;
    const constCount = game.completedConstellations.length;
    const totalDone = alignedCount + constCount;
    const totalNeed = game.astrolabes.length + game.constellations.length;

    els.hudProgress.textContent = `${totalDone}/${totalNeed}`;
    els.hudObjective.textContent =
      alignedCount < game.astrolabes.length
        ? `Align Astrolabes (${alignedCount}/${game.astrolabes.length})`
        : `Triangulate Stars (${constCount}/${game.constellations.length})`;

    els.hudTimer.textContent = formatTime(game.timeLeft);
    els.hudTimerBox.classList.toggle("urgent", game.timeLeft <= 20);

    const aPct = Math.round(game.batteries.A);
    const bPct = Math.round(game.batteries.B);
    els.batAPct.textContent = `${aPct}%`;
    els.batBPct.textContent = `${bPct}%`;
    els.batAFill.style.width = `${aPct}%`;
    els.batBFill.style.width = `${bPct}%`;
    els.hudBatA.classList.toggle("active", game.batteries.active === "A");
    els.hudBatB.classList.toggle("active", game.batteries.active === "B");
    els.hudBatA.classList.toggle("low", aPct <= 25);
    els.hudBatB.classList.toggle("low", bPct <= 25);
  }

  // ---------- Physics & Update ----------
  function resolveReefCollision(p, reef) {
    const closestX = Math.max(reef.x, Math.min(p.x, reef.x + reef.w));
    const closestY = Math.max(reef.y, Math.min(p.y, reef.y + reef.h));
    const dx = p.x - closestX;
    const dy = p.y - closestY;
    const distSq = dx * dx + dy * dy;
    if (distSq < p.r * p.r) {
      const dist = Math.sqrt(distSq) || 0.001;
      const overlap = p.r - dist;
      p.x += (dx / dist) * overlap;
      p.y += (dy / dist) * overlap;
    }
  }

  function updateGame(dt) {
    if (!game) return;

    if (game.status === "victory") {
      game.sunriseProgress = Math.min(1, game.sunriseProgress + dt * 0.7);
      updateParticles(dt);
      return;
    }
    if (game.status !== "playing") return;

    game.elapsed += dt;
    game.timeLeft = Math.max(0, game.timeLeft - dt);
    if (game.timeLeft <= 0) {
      triggerGameOver("The dawn countdown reached zero before all star bearings were locked.");
      return;
    }

    // Player movement
    const p = game.player;
    let mx = 0;
    let my = 0;
    if (keys["KeyW"] || keys["ArrowUp"]) my -= 1;
    if (keys["KeyS"] || keys["ArrowDown"]) my += 1;
    if (keys["KeyA"] || keys["ArrowLeft"]) mx -= 1;
    if (keys["KeyD"] || keys["ArrowRight"]) mx += 1;
    if (Math.abs(touchInput.x) > 0.1 || Math.abs(touchInput.y) > 0.1) {
      mx = touchInput.x;
      my = touchInput.y;
    }

    const mag = Math.hypot(mx, my);
    if (mag > 0.05) {
      mx /= Math.max(1, mag);
      my /= Math.max(1, mag);
      p.facing = Math.atan2(my, mx);
      AudioSys.playWaterStep();
    }

    if (p.dashCooldown > 0) p.dashCooldown = Math.max(0, p.dashCooldown - dt);
    if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    if (game.shakeTimer > 0) game.shakeTimer = Math.max(0, game.shakeTimer - dt);
    if (game.hitFlash > 0) game.hitFlash = Math.max(0, game.hitFlash - dt);

    let speedMult = 1;
    if (p.dashTimer > 0) {
      p.dashTimer = Math.max(0, p.dashTimer - dt);
      speedMult = 2.75;
      if (Math.random() < 0.75) {
        game.particles.push({
          x: p.x,
          y: p.y,
          vx: (Math.random() - 0.5) * 30,
          vy: (Math.random() - 0.5) * 30,
          life: 0.28,
          maxLife: 0.28,
          r: 4,
          color: "#22d3ee"
        });
      }
    }

    p.x += mx * p.speed * speedMult * dt;
    p.y += my * p.speed * speedMult * dt;
    p.x = Math.max(p.r + 12, Math.min(WORLD_W - p.r - 12, p.x));
    p.y = Math.max(p.r + 12, Math.min(WORLD_H - p.r - 12, p.y));

    game.def.reefs.forEach((reef) => resolveReefCollision(p, reef));

    // Recharge buoys
    game.recharges.forEach((rc) => {
      if (rc.cooldownTimer > 0) {
        rc.cooldownTimer = Math.max(0, rc.cooldownTimer - dt);
        return;
      }
      const d = Math.hypot(p.x - rc.x, p.y - rc.y);
      if (d < rc.r + p.r && rc.chargesLeft > 0) {
        const needA = game.batteries.A < 100;
        const needB = game.batteries.B < 100;
        if (needA || needB) {
          game.batteries.A = Math.min(100, game.batteries.A + 34 * dt);
          game.batteries.B = Math.min(100, game.batteries.B + 34 * dt);
          if (Math.random() < 0.25) AudioSys.playRecharge();
          if (game.batteries.A >= 99.5 && game.batteries.B >= 99.5 && rc.chargesLeft < 50) {
            rc.chargesLeft -= 1;
            rc.cooldownTimer = rc.maxCooldown;
          }
        }
      }
    });

    // Low battery warning ping
    if (game.batteries.warnCooldown > 0) {
      game.batteries.warnCooldown -= dt;
    } else if (game.batteries.A <= 20 && game.batteries.B <= 20) {
      AudioSys.playBatteryWarn();
      game.batteries.warnCooldown = 3.2;
    }

    // Moon-Tide Eddies
    game.eddies.forEach((ed) => {
      ed.spin += dt * 3.4;
      if (ed.type === "patrol") {
        const dx = ed.x2 - ed.x;
        const dy = ed.y2 - ed.y;
        const dist = Math.hypot(dx, dy) || 1;
        const t = 0.5 + 0.5 * Math.sin((game.elapsed * ed.speed) / dist + ed.phase);
        ed.cx = ed.x + dx * t;
        ed.cy = ed.y + dy * t;
      } else if (ed.type === "orbit") {
        const ang = game.elapsed * ed.speed + ed.phase;
        ed.cx = ed.x + Math.cos(ang) * ed.rx;
        ed.cy = ed.y + Math.sin(ang) * ed.ry;
      } else if (ed.type === "figure8") {
        const ang = game.elapsed * ed.speed + ed.phase;
        ed.cx = ed.x + Math.sin(ang) * ed.rx;
        ed.cy = ed.y + Math.sin(ang * 2) * ed.ry;
      }

      if (p.invulnTimer <= 0) {
        const dist = Math.hypot(p.x - ed.cx, p.y - ed.cy);
        if (dist < p.r + ed.radius * 0.78) {
          p.invulnTimer = 0.95;
          game.shakeTimer = 0.28;
          game.hitFlash = 0.35;
          const drain = game.def.batteryDrainOnHit;
          const act = game.batteries.active;
          game.batteries[act] = Math.max(0, game.batteries[act] - drain);
          const nx = (p.x - ed.cx) / (dist || 1);
          const ny = (p.y - ed.cy) / (dist || 1);
          p.x = Math.max(p.r + 12, Math.min(WORLD_W - p.r - 12, p.x + nx * 36));
          p.y = Math.max(p.r + 12, Math.min(WORLD_H - p.r - 12, p.y + ny * 36));
          AudioSys.playCollision();
          spawnBurst(p.x, p.y, "#fb7185", 18);
          showToast(`Moon-Tide Eddy hit! -${drain}% Battery ${act}`, 2000);
        }
      }
    });

    // Vanishing stars (Levels 7 & 8)
    game.stars.forEach((st) => {
      if (st.vanishPeriod > 0) {
        const wave = Math.sin(((game.elapsed + st.vanishOffset) / st.vanishPeriod) * Math.PI * 2);
        st.visibleAlpha = Math.max(0.08, Math.min(1, wave * 0.65 + 0.55));
      } else {
        st.visibleAlpha = 1;
      }
    });

    updateParticles(dt);
    updateHUD();
  }

  function updateParticles(dt) {
    for (let i = game.particles.length - 1; i >= 0; i--) {
      const pt = game.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) game.particles.splice(i, 1);
    }
  }

  // ---------- Canvas Rendering ----------
  function resizeGameCanvas() {
    const stage = document.getElementById("canvas-stage");
    const rect = stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    gameCanvas.width = Math.max(1, Math.floor(rect.width * dpr));
    gameCanvas.height = Math.max(1, Math.floor(rect.height * dpr));
    const scale = Math.min(gameCanvas.width / WORLD_W, gameCanvas.height / WORLD_H);
    viewTransform = {
      scale,
      offsetX: (gameCanvas.width - WORLD_W * scale) / 2,
      offsetY: (gameCanvas.height - WORLD_H * scale) / 2,
      dpr
    };
  }

  function clientToWorld(clientX, clientY) {
    const rect = gameCanvas.getBoundingClientRect();
    const cx = (clientX - rect.left) * viewTransform.dpr;
    const cy = (clientY - rect.top) * viewTransform.dpr;
    return {
      x: (cx - viewTransform.offsetX) / viewTransform.scale,
      y: (cy - viewTransform.offsetY) / viewTransform.scale
    };
  }

  function renderGame() {
    if (!game) return;
    resizeGameCanvas();
    ctx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);

    ctx.save();
    ctx.translate(viewTransform.offsetX, viewTransform.offsetY);
    ctx.scale(viewTransform.scale, viewTransform.scale);

    if (game.shakeTimer > 0) {
      ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
    }

    // Sky-mirror tidepool background
    const bg = ctx.createLinearGradient(0, 0, 0, WORLD_H);
    if (game.sunriseProgress > 0) {
      bg.addColorStop(0, "#1e295b");
      bg.addColorStop(0.45, "#0f3454");
      bg.addColorStop(1, "#0d4a58");
    } else {
      bg.addColorStop(0, "#040d1e");
      bg.addColorStop(0.45, "#061d38");
      bg.addColorStop(1, "#083047");
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    // Dawn horizon glow when time < 25s or final sunrise
    const dawnGlow = Math.max(game.sunriseProgress, game.timeLeft < 25 ? (25 - game.timeLeft) / 25 : 0);
    if (dawnGlow > 0) {
      const sunGrad = ctx.createRadialGradient(WORLD_W / 2, 0, 20, WORLD_W / 2, 0, 520);
      sunGrad.addColorStop(0, `rgba(251, 191, 36, ${(0.48 * dawnGlow).toFixed(2)})`);
      sunGrad.addColorStop(0.5, `rgba(244, 114, 182, ${(0.22 * dawnGlow).toFixed(2)})`);
      sunGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    }

    // Subtle water caustic grid
    ctx.strokeStyle = "rgba(34, 211, 238, 0.05)";
    ctx.lineWidth = 1.5;
    for (let y = 80; y < WORLD_H; y += 64) {
      ctx.beginPath();
      for (let x = 0; x <= WORLD_W; x += 40) {
        const wy = y + Math.sin(x * 0.015 + game.elapsed * 1.4 + y) * 5;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }

    // Completed & active constellation lines
    const drawStarLine = (ids, color, width) => {
      if (ids.length < 2) return;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ids.forEach((sid, idx) => {
        const st = game.stars.find((s) => s.id === sid);
        if (!st) return;
        if (idx === 0) ctx.moveTo(st.x, st.y);
        else ctx.lineTo(st.x, st.y);
      });
      ctx.stroke();
      ctx.restore();
    };

    game.completedConstellations.forEach((seq) => drawStarLine(seq, "#f5b942", 3));
    drawStarLine(game.selectedStarIds, "#22d3ee", 2.5);

    // Stars
    const unlockedStars = allAstrolabesAligned();
    game.stars.forEach((st) => {
      const alpha = st.visibleAlpha;
      const isSelected = game.selectedStarIds.includes(st.id);
      ctx.save();
      ctx.globalAlpha = alpha;
      const pulse = 1 + 0.16 * Math.sin(game.elapsed * 3 + st.x);
      ctx.fillStyle = isSelected ? "#fde68a" : (unlockedStars ? "#22d3ee" : "#94a3b8");
      ctx.shadowColor = isSelected ? "#f5b942" : "#22d3ee";
      ctx.shadowBlur = unlockedStars ? 14 : 4;
      ctx.beginPath();
      ctx.arc(st.x, st.y, 7 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = "600 12px Inter, sans-serif";
      ctx.fillStyle = "rgba(230, 244, 255, 0.88)";
      ctx.textAlign = "center";
      ctx.fillText(st.name, st.x, st.y + 22);
      ctx.restore();
    });

    // Tidepool Reefs
    game.def.reefs.forEach((rf) => {
      ctx.fillStyle = "#0a2238";
      ctx.strokeStyle = "rgba(20, 184, 166, 0.35)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(rf.x, rf.y, rf.w, rf.h, 14);
      ctx.fill();
      ctx.stroke();
    });

    // Recharge Buoys
    game.recharges.forEach((rc) => {
      const ready = rc.cooldownTimer <= 0 && rc.chargesLeft > 0;
      ctx.save();
      ctx.strokeStyle = ready ? "rgba(52, 211, 153, 0.75)" : "rgba(148, 163, 184, 0.3)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(rc.x, rc.y, rc.r + Math.sin(game.elapsed * 3) * 3, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = ready ? "rgba(20, 184, 166, 0.25)" : "rgba(15, 23, 42, 0.4)";
      ctx.beginPath();
      ctx.arc(rc.x, rc.y, rc.r - 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = ready ? "#6ee7b7" : "#64748b";
      ctx.font = "700 11px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(ready ? "CHARGE" : `${Math.ceil(rc.cooldownTimer)}s`, rc.x, rc.y + 4);
      ctx.restore();
    });

    // Astrolabe Rigs
    game.astrolabes.forEach((a) => {
      ctx.save();
      ctx.translate(a.x, a.y);
      const near = Math.hypot(game.player.x - a.x, game.player.y - a.y) < 105;

      if (near && !a.aligned) {
        ctx.strokeStyle = "rgba(34, 211, 238, 0.65)";
        ctx.setLineDash([5, 5]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, a.r + 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      a.rings.forEach((ring, idx) => {
        const rr = a.r - idx * 9;
        ctx.save();
        ctx.rotate((ring.angle * Math.PI) / 180);
        ctx.strokeStyle = ring.aligned ? "#34d399" : "#f5b942";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, rr, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#22d3ee";
        ctx.beginPath();
        ctx.arc(0, -rr, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      ctx.fillStyle = a.aligned ? "#34d399" : "#fde68a";
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = "600 12px Inter, sans-serif";
      ctx.fillStyle = a.aligned ? "#6ee7b7" : "#fde68a";
      ctx.textAlign = "center";
      ctx.fillText(a.aligned ? `${a.name} ✓` : a.name, 0, a.r + 24);
      ctx.restore();
    });

    // Moon-Tide Eddies
    game.eddies.forEach((ed) => {
      ctx.save();
      ctx.translate(ed.cx, ed.cy);
      ctx.rotate(ed.spin);
      ctx.strokeStyle = "rgba(251, 113, 133, 0.72)";
      ctx.lineWidth = 2.5;
      for (let arm = 0; arm < 3; arm++) {
        ctx.rotate((Math.PI * 2) / 3);
        ctx.beginPath();
        ctx.arc(ed.radius * 0.35, 0, ed.radius * 0.58, 0, Math.PI * 1.15);
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(244, 63, 94, 0.16)";
      ctx.beginPath();
      ctx.arc(0, 0, ed.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Player Character
    const p = game.player;
    ctx.save();
    ctx.translate(p.x, p.y);
    if (p.invulnTimer > 0 && Math.floor(p.invulnTimer * 14) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }
    ctx.shadowColor = "#22d3ee";
    ctx.shadowBlur = 16;
    ctx.fillStyle = "#0ea5e9";
    ctx.beginPath();
    ctx.arc(0, 0, p.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#fde68a";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.rotate(p.facing);
    ctx.fillStyle = "#fde68a";
    ctx.beginPath();
    ctx.moveTo(p.r + 4, 0);
    ctx.lineTo(4, -6);
    ctx.lineTo(4, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Particles
    game.particles.forEach((pt) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Hit flash border
    if (game.hitFlash > 0) {
      ctx.strokeStyle = `rgba(251, 113, 133, ${(game.hitFlash * 2).toFixed(2)})`;
      ctx.lineWidth = 14;
      ctx.strokeRect(0, 0, WORLD_W, WORLD_H);
    }

    ctx.restore();
  }

  // ---------- Input Listeners ----------
  window.addEventListener("keydown", (e) => {
    keys[e.code] = true;
    if (!game || !screens.game.classList.contains("active")) return;

    if (e.code === "Escape") {
      e.preventDefault();
      if (game.activeTunerId) {
        closeTuner();
      } else if (game.status === "playing") {
        game.status = "paused";
        overlays.pause.classList.remove("hidden");
      } else if (game.status === "paused") {
        game.status = "playing";
        overlays.pause.classList.add("hidden");
      }
    } else if (e.code === "Space") {
      e.preventDefault();
      triggerDash();
    } else if (e.code === "KeyE") {
      e.preventDefault();
      interactNearestAstrolabe();
    } else if (e.code === "Tab") {
      e.preventDefault();
      switchBattery();
    }
  });

  window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
  });

  gameCanvas.addEventListener("pointerdown", (e) => {
    if (!game || game.status !== "playing") return;
    AudioSys.startAmbient();
    const pos = clientToWorld(e.clientX, e.clientY);

    // Check star click first
    for (const st of game.stars) {
      if (Math.hypot(pos.x - st.x, pos.y - st.y) <= 26) {
        handleStarClick(st);
        return;
      }
    }

    // Check astrolabe click
    for (const a of game.astrolabes) {
      if (Math.hypot(pos.x - a.x, pos.y - a.y) <= a.r + 16) {
        if (Math.hypot(game.player.x - a.x, game.player.y - a.y) <= 135) {
          openTuner(a);
        } else {
          showToast(`Move closer to ${a.name} to align it!`);
        }
        return;
      }
    }
  });

  // Mobile Touch Joystick
  function updateJoystick(clientX, clientY) {
    const rect = els.touchJoystick.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.38;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    els.touchKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    touchInput.x = dx / maxR;
    touchInput.y = dy / maxR;
  }

  els.touchJoystick.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    AudioSys.startAmbient();
    touchInput.activeId = e.pointerId;
    els.touchJoystick.setPointerCapture(e.pointerId);
    updateJoystick(e.clientX, e.clientY);
  });

  els.touchJoystick.addEventListener("pointermove", (e) => {
    if (touchInput.activeId !== e.pointerId) return;
    updateJoystick(e.clientX, e.clientY);
  });

  function resetJoystick() {
    touchInput.activeId = null;
    touchInput.x = 0;
    touchInput.y = 0;
    els.touchKnob.style.transform = "translate(-50%, -50%)";
  }

  els.touchJoystick.addEventListener("pointerup", resetJoystick);
  els.touchJoystick.addEventListener("pointercancel", resetJoystick);

  document.getElementById("btn-mobile-dash").addEventListener("click", triggerDash);
  document.getElementById("btn-mobile-interact").addEventListener("click", interactNearestAstrolabe);

  // ---------- UI Button Bindings ----------
  document.getElementById("btn-play").addEventListener("click", () => {
    AudioSys.startAmbient();
    startLevel(saveData.unlockedLevel);
  });
  document.getElementById("btn-levels").addEventListener("click", () => showScreen("levels"));
  document.getElementById("btn-howto").addEventListener("click", () => showScreen("howto"));
  document.getElementById("btn-settings").addEventListener("click", () => {
    previousScreenBeforeSettings = "menu";
    showScreen("settings");
  });
  document.getElementById("btn-credits").addEventListener("click", () => showScreen("credits"));

  document.getElementById("btn-levels-back").addEventListener("click", () => showScreen("menu"));
  document.getElementById("btn-howto-back").addEventListener("click", () => showScreen("menu"));
  document.getElementById("btn-credits-back").addEventListener("click", () => showScreen("menu"));
  document.getElementById("btn-settings-back").addEventListener("click", () => {
    showScreen(previousScreenBeforeSettings);
  });

  els.hudBatA.addEventListener("click", () => switchBattery("A"));
  els.hudBatB.addEventListener("click", () => switchBattery("B"));
  document.getElementById("btn-close-tuner").addEventListener("click", closeTuner);
  document.getElementById("btn-clear-stars").addEventListener("click", () => {
    if (!game) return;
    game.selectedStarIds = [];
    renderStarChartUI();
  });

  document.getElementById("btn-pause").addEventListener("click", () => {
    if (!game || game.status !== "playing") return;
    game.status = "paused";
    overlays.pause.classList.remove("hidden");
  });
  document.getElementById("btn-resume").addEventListener("click", () => {
    if (!game) return;
    game.status = "playing";
    overlays.pause.classList.add("hidden");
  });
  document.getElementById("btn-pause-restart").addEventListener("click", () => startLevel(game.def.id));
  document.getElementById("btn-pause-settings").addEventListener("click", () => {
    previousScreenBeforeSettings = "game";
    overlays.pause.classList.add("hidden");
    showScreen("settings");
  });
  document.getElementById("btn-pause-menu").addEventListener("click", () => {
    hideAllOverlays();
    game = null;
    showScreen("menu");
  });

  document.getElementById("btn-next-level").addEventListener("click", () => {
    if (!game) return;
    startLevel(Math.min(LEVELS.length, game.def.id + 1));
  });
  document.getElementById("btn-vic-replay").addEventListener("click", () => startLevel(game.def.id));
  document.getElementById("btn-vic-menu").addEventListener("click", () => {
    hideAllOverlays();
    game = null;
    showScreen("menu");
  });

  document.getElementById("btn-retry").addEventListener("click", () => startLevel(game.def.id));
  document.getElementById("btn-go-levels").addEventListener("click", () => {
    hideAllOverlays();
    game = null;
    showScreen("levels");
  });
  document.getElementById("btn-go-menu").addEventListener("click", () => {
    hideAllOverlays();
    game = null;
    showScreen("menu");
  });

  // Settings Listeners
  els.toggleMusic.addEventListener("click", () => {
    saveData.settings.musicEnabled = !saveData.settings.musicEnabled;
    AudioSys.applySettings(saveData.settings);
    persistSave();
    syncSettingsUI();
  });
  els.toggleSfx.addEventListener("click", () => {
    saveData.settings.sfxEnabled = !saveData.settings.sfxEnabled;
    AudioSys.applySettings(saveData.settings);
    persistSave();
    syncSettingsUI();
  });
  els.volumeSlider.addEventListener("input", () => {
    saveData.settings.volume = Number(els.volumeSlider.value) / 100;
    AudioSys.applySettings(saveData.settings);
    persistSave();
    syncSettingsUI();
  });
  els.toggleTouch.addEventListener("click", () => {
    const order = ["auto", "on", "off"];
    const next = order[(order.indexOf(saveData.settings.touchMode) + 1) % order.length];
    saveData.settings.touchMode = next;
    persistSave();
    syncSettingsUI();
  });
  document.getElementById("btn-reset-progress").addEventListener("click", () => {
    saveData = defaultSave();
    persistSave();
    AudioSys.applySettings(saveData.settings);
    syncSettingsUI();
    updateMenuStats();
    showToast("Saved progress reset.");
  });

  // ---------- Main Loop ----------
  let lastFrame = performance.now();
  function mainLoop(now) {
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;

    if (screens.game.classList.contains("active") && game) {
      updateGame(dt);
      renderGame();
    } else {
      renderMenuBackground(now / 1000);
    }
    requestAnimationFrame(mainLoop);
  }

  updateMenuStats();
  syncSettingsUI();
  requestAnimationFrame(mainLoop);
})();
