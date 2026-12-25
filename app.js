/* ==========================================================================
   Data QA Academy — Application Logic & Micro-Interactions
   ========================================================================== */

(function () {
  const DATA = window.QA_DATA;

  const state = {
    tab: 'overview',
    theme: 'dark',
    activeModule: 0,
    completedModules: {},
    moduleQuizAnswers: {},
    checklist: {},
    trapChecks: {},
    activeLab: 'cv',
    activeCvTarget: 1,
    gammaBoost: false,
    cvAudits: {},
    nlpAudits: {},
    nlpConstraintChecks: {},
    audioAudits: {},
    examAnswers: {},
    robSub: 'types',
    robRead: {},
    robRca: {},
    robStarDone: {},
    robStarOpen: {},
    r2Sub: 'video',
    r2Case: 0,
    r2MaxWatched: { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0 },
    r2Unlocked: { 0: false, 1: false, 2: false, 3: false, 4: false, 5: false, 6: false, 7: false },
    r2Verdicts: {},
    r2Justs: {},
    r2Submitted: {},
    r2CasesRead: {},
    r2DrillsDone: {},
    r2DrillsOpen: {},
    r2Checks: {},
    glossaryDone: {},
    glossaryCat: 'all',
    glossaryQuery: '',
    glossaryOnlyUnlearned: false,
    glossaryCardIdx: 0,
    glossaryCardFlipped: false
  };

  // Persistence
  function loadState() {
    try {
      const savedTheme = localStorage.getItem('dqa_theme_brown_v1');
      if (savedTheme) {
        state.theme = savedTheme;
      } else {
        state.theme = 'dark';
      }
      const raw = localStorage.getItem('dqa_state_v2');
      if (raw) {
        const parsed = JSON.parse(raw);
        Object.assign(state, parsed);
        state.theme = savedTheme || 'dark';
      }
    } catch (e) {}
  }

  function saveState() {
    try {
      localStorage.setItem('dqa_theme_brown_v1', state.theme);
      localStorage.setItem('dqa_state_v2', JSON.stringify(state));
    } catch (e) {}
    updateProgressUI();
  }

  window.restartAllProgress = function () {
    const ok = confirm('Restart all progress & answers so you can practice everything again from 0%? (Your Dark/Light theme stays the same.)');
    if (!ok) return;

    if (typeof r2Pause === 'function') r2Pause();
    if (typeof csPauseAll === 'function') csPauseAll();

    const savedTheme = state.theme;
    const savedTab = state.tab;
    Object.assign(state, {
      theme: savedTheme,
      tab: savedTab,
      activeModule: 0,
      completedModules: {},
      moduleQuizAnswers: {},
      checklist: {},
      trapChecks: {},
      activeCvTarget: 1,
      gammaBoost: false,
      cvAudits: {},
      nlpAudits: {},
      nlpConstraintChecks: {},
      audioAudits: {},
      examAnswers: {},
      robRead: {},
      robRca: {},
      robStarDone: {},
      robStarOpen: {},
      r2Case: 0,
      r2MaxWatched: { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0 },
      r2Unlocked: { 0: false, 1: false, 2: false, 3: false, 4: false, 5: false, 6: false, 7: false },
      r2Verdicts: {},
      r2Justs: {},
      r2Submitted: {},
      r2CasesRead: {},
      r2DrillsDone: {},
      r2DrillsOpen: {},
      r2Checks: {},
      glossaryDone: {},
      glossaryCardIdx: 0,
      glossaryCardFlipped: false
    });
    r2Time = 0;

    try {
      localStorage.removeItem('dqa_state_v2');
      localStorage.setItem('dqa_theme_brown_v1', savedTheme);
    } catch (e) {}

    renderOverviewChecklist();
    renderModuleSidebar();
    renderModuleContent();
    renderCvInspector();
    renderNlpLab();
    renderAudioLab();
    renderHandbook();
    renderGlossary();
    renderExam();
    renderRoboticsTab();
    renderRound2Tab();
    updateProgressUI();

    spawnCartoonBurst();
    if (typeof qbotCelebrate === 'function') qbotCelebrate('↻ Fresh start! Let\'s practice again from 0%!');
    showToast('↻ Progress reset to 0% — ready to retry!');
  };

  // Playful Cartoon Confetti / Star Burst Micro-Animation
  let lastClickXY = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  document.addEventListener('pointerdown', (e) => {
    lastClickXY = { x: e.clientX, y: e.clientY };
  });

  window.spawnCartoonBurst = function (cx, cy) {
    const x = cx !== undefined ? cx : lastClickXY.x;
    const y = cy !== undefined ? cy : lastClickXY.y;
    const glyphs = ['★', '✦', '●', '★', '✓', '✦'];
    const colors = ['#fbbf24', '#34d399', '#fb923c', '#fb7185', '#fde047'];
    for (let i = 0; i < 11; i++) {
      const el = document.createElement('span');
      el.className = 'cartoon-particle';
      el.textContent = glyphs[i % glyphs.length];
      el.style.color = colors[i % colors.length];
      el.style.left = (x - 8) + 'px';
      el.style.top = (y - 8) + 'px';
      const angle = (Math.PI * 2 * i) / 11 + (Math.random() * 0.35);
      const dist = 42 + Math.random() * 58;
      el.style.setProperty('--tx', Math.cos(angle) * dist + 'px');
      el.style.setProperty('--ty', (Math.sin(angle) * dist - 18) + 'px');
      el.style.setProperty('--rot', Math.round((Math.random() - 0.5) * 260) + 'deg');
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 700);
    }
  };

  const SUBPAGE_TIPS = {
    'overview': [
      'Hi! I roam freely—drag me anywhere!',
      'Click Round 2 Sim to practice live video QA!',
      'Tick off your Day-1 Study Checklist below!'
    ],
    'curriculum': [
      'Read the Defect Table—tests love those edge cases!',
      'Scroll down to unlock the Active Recall Flashcard!',
      'Golden Rule: Audit strictly to the written spec!'
    ],
    'labs:cv': [
      'Toggle ☀ Gamma Boost to spot shadowed #6!',
      'Never include dark tire shadows in car boxes!',
      'Slide the IoU Sandbox above 0.85 for Strict Pass!'
    ],
    'labs:nlp': [
      'Watch out for Verbosity Bias in Response A!',
      'Tick each prompt constraint badge before grading!',
      'Linux "kill child process" = benign! No false refusal!'
    ],
    'labs:audio': [
      'Click ▶ Preview Boundary to hear clipped speech!',
      'True Verbatim keeps "um", stutters & [cough] tags!',
      'Check Seg 4—did Speaker_01 swap with Speaker_02?'
    ],
    'metrics': [
      'Click "Imbalance Paradox": 90% raw = κ 0.39!',
      'High Precision + Low Recall = rushing & missing FNs!',
      'Edit the WER transcript live to see word diffs!'
    ],
    'handbook': [
      'Formula: [Spec §] + [Observation] + [Concrete Fix]!',
      'One-click copy Escalation Tickets for ambiguous specs!',
      'Avoid Hammer Syndrome on 100% clean test tasks!'
    ],
    'glossary': [
      'Tap the Quick Flip Drill to quiz yourself fast!',
      'Every term uses simple everyday analogies—zero stress!',
      'Tick "Got It ✓" as you master each buzzword!'
    ],
    'robotics:types': [
      'Connect your UTM 3D MRI slices to 3D LiDAR cuboids!',
      '180° yaw heading flips are critical 3D LiDAR bugs!',
      'COMSOL .avi frames = Video Tracking drift intuition!'
    ],
    'robotics:sql': [
      'Copy these 5 SQL & pandas scripts for batch QA!',
      'Log-area Z-scores catch accidental 2x2px micro-boxes!',
      'Mention vectorized NumPy IoU checks in interviews!'
    ],
    'robotics:rca': [
      'Veterans splitting 50/50 = Guideline Ambiguity!',
      '60fps uniform box lag = Tool frame-decoding bug!',
      '4 PM Recall drop = Rater visual fatigue!'
    ],
    'robotics:star': [
      'Practice speaking aloud BEFORE revealing STAR!',
      'Highlight your 1,000+ PPD Kota Tinggi BMI records!',
      'Anchor disagreements on written spec sections, zero ego!'
    ],
    'round2:video': [
      'Watch 0:00 → 0:12 completely to unlock Submit!',
      'Cases 6–8 are 🔥 Hard Mode: watch for TWO defects or blur!',
      'If No: cite [Guideline §] + [Timestamp] + [Fix]!'
    ],
    'round2:cases': [
      'Read these step-by-step—no test pressure here!',
      'Compare the Written Answer Scheme vs. Spoken Script!',
      'Pay special attention to CS-01 (Multi-Defect) & CS-04!'
    ],
    'round2:drills': [
      'Start with: "There are three key points..."',
      'Say "First..., Second..., and Third..." out loud!',
      'Pause 2 seconds before answering client questions!'
    ],
    'round2:prep': [
      'Turn on Do Not Disturb before screen-sharing!',
      'Read Project Guidelines for 45s before Video #1!',
      'Copy those 3 polite clarifying phrases!'
    ],
    'exam': [
      '15 scenarios—aim for 12/15 (80%+) Certified!',
      'Watch for truncation vs. occlusion on Question 3!',
      'You got this! Let\'s crush this exam!'
    ]
  };

  // =====================================================
  // AUTONOMOUS FREE-ROAMING Q-BOT ENGINE
  // =====================================================
  const qbot = {
    x: Math.max(24, window.innerWidth - 140),
    y: Math.max(90, window.innerHeight - 175),
    tx: Math.max(24, window.innerWidth - 140),
    ty: Math.max(90, window.innerHeight - 175),
    vx: 0,
    vy: 0,
    roaming: false,
    dragging: false,
    movedDuringDrag: false,
    dragOffX: 0,
    dragOffY: 0,
    tipCursor: 0,
    bubbleTimer: null,
    nextWaypointAt: performance.now() + 3200
  };

  function getContextKey() {
    if (state.tab === 'labs') return 'labs:' + (state.activeLab || 'cv');
    if (state.tab === 'robotics') return 'robotics:' + (state.robSub || 'types');
    if (state.tab === 'round2') return 'round2:' + (state.r2Sub || 'video');
    return state.tab || 'overview';
  }

  window.qbotSay = function (msg, durationMs) {
    const b = document.getElementById('qbot-bubble');
    if (!b) return;
    b.textContent = msg;
    b.classList.add('visible');
    clearTimeout(qbot.bubbleTimer);
    qbot.bubbleTimer = setTimeout(() => {
      b.classList.remove('visible');
    }, durationMs || 4600);
  };

  window.qbotCelebrate = function (msg) {
    const actor = document.getElementById('qbot-actor');
    if (actor) {
      actor.classList.remove('celebrate');
      void actor.offsetWidth;
      actor.classList.add('celebrate');
    }
    qbotSay(msg || '★ Spot on! Great QA eye!', 3800);
  };

  window.qbotEncourage = function (msg) {
    qbotSay(msg || 'Ooh, check the spec rationale below!', 4000);
  };

  function getQBotSize() {
    const isMobile = window.innerWidth <= 639 || (window.innerHeight <= 520 && window.innerWidth > window.innerHeight);
    if (isMobile) return { w: 78, h: 105, minY: 66 };
    if (window.innerWidth <= 1024) return { w: 94, h: 126, minY: 74 };
    return { w: 126, h: 155, minY: 82 };
  }

  function pickNewQBotWaypoint() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const sz = getQBotSize();
    const padX = 12;
    const maxX = Math.max(padX + 6, w - sz.w);
    const minY = sz.minY;
    const maxY = Math.max(minY + 14, h - sz.h);

    // On narrow phones, keep Q-Bot anchored gently in bottom corners so he never drifts over reading text
    if (w <= 639) {
      const mobileCorners = [
        { x: maxX, y: maxY },
        { x: padX, y: maxY },
        { x: maxX, y: Math.round(maxY * 0.78) }
      ];
      const pick = mobileCorners[Math.floor(Math.random() * mobileCorners.length)];
      qbot.tx = Math.max(padX, Math.min(maxX, pick.x));
      qbot.ty = Math.max(minY, Math.min(maxY, pick.y));
      return;
    }

    // Prefer perimeter & margin patrol lanes so Q-Bot explores the whole page freely without blocking center reading
    const lanes = [
      { x: maxX, y: minY + 30 },
      { x: maxX - 30, y: Math.round((minY + maxY) * 0.5) },
      { x: maxX, y: maxY },
      { x: padX, y: maxY },
      { x: padX + 18, y: Math.round((minY + maxY) * 0.48) },
      { x: padX, y: minY + 36 },
      { x: Math.round(w * 0.72), y: maxY - 12 },
      { x: Math.round(w * 0.24), y: minY + 22 }
    ];
    const pick = lanes[Math.floor(Math.random() * lanes.length)];
    qbot.tx = Math.max(padX, Math.min(maxX, pick.x));
    qbot.ty = Math.max(minY, Math.min(maxY, pick.y));
  }

  window.announceQBotSubpage = function () {
    const key = getContextKey();
    const list = SUBPAGE_TIPS[key] || SUBPAGE_TIPS['overview'];
    qbot.tipCursor = (qbot.tipCursor + 1) % list.length;
    if (qbot.roaming && !qbot.dragging) pickNewQBotWaypoint();
    qbotSay(list[qbot.tipCursor], 4800);
  };

  window.pokeMascot = function () {
    const key = getContextKey();
    const list = SUBPAGE_TIPS[key] || SUBPAGE_TIPS['overview'];
    qbot.tipCursor = (qbot.tipCursor + 1) % list.length;
    qbotCelebrate(list[qbot.tipCursor]);
    spawnCartoonBurst(qbot.x + 52, qbot.y + 48);
  };

  window.summonQBotHere = function (e) {
    const bx = e ? e.clientX : window.innerWidth * 0.5;
    const by = e ? e.clientY : window.innerHeight * 0.4;
    qbot.tx = Math.max(20, Math.min(window.innerWidth - 126, bx + 40));
    qbot.ty = Math.max(82, Math.min(window.innerHeight - 155, by - 60));
    qbotCelebrate('Reporting for QA duty! ★');
    spawnCartoonBurst(bx, by);
  };

  window.toggleQBotMini = function (e) {
    if (e) e.stopPropagation();
    qbot.minimized = !qbot.minimized;
    const actor = document.getElementById('qbot-actor');
    const fab = document.getElementById('qbot-fab');
    if (actor) actor.style.display = qbot.minimized ? 'none' : 'flex';
    if (fab) fab.style.display = qbot.minimized ? 'grid' : 'none';
    if (qbot.minimized) {
      const sz = getQBotSize();
      qbot.x = Math.max(12, window.innerWidth - 56);
      qbot.y = Math.max(66, window.innerHeight - 64);
      qbot.tx = qbot.x;
      qbot.ty = qbot.y;
    } else {
      if (qbot.roaming) pickNewQBotWaypoint();
      else {
        const sz = getQBotSize();
        qbot.x = Math.max(12, window.innerWidth - sz.w);
        qbot.y = Math.max(sz.minY, window.innerHeight - sz.h);
        qbot.tx = qbot.x;
        qbot.ty = qbot.y;
      }
      qbotSay('I\'m back! Ready for QA!', 2500);
    }
  };

  window.toggleQBotRoam = function (e) {
    if (e) e.stopPropagation();
    qbot.roaming = !qbot.roaming;
    const btn = document.getElementById('qbot-roam-btn');
    if (btn) btn.textContent = qbot.roaming ? '🐾 Roaming' : '📌 Parked';
    if (qbot.roaming) {
      pickNewQBotWaypoint();
      qbotSay('Free roaming ON! Wheee!', 2600);
    } else {
      qbot.tx = qbot.x;
      qbot.ty = qbot.y;
      qbotSay('Parked right here! Click to chat!', 2600);
    }
  };

  function initQBotEngine() {
    const roamer = document.getElementById('qbot-roamer');
    const actor = document.getElementById('qbot-actor');
    const tilt = document.getElementById('qbot-tilt');
    const bubble = document.getElementById('qbot-bubble');
    const pupils = document.getElementById('qbot-pupils');
    const mouth = document.getElementById('qbot-mouth');
    if (!roamer || !actor) return;

    // Drag & Click handler
    actor.addEventListener('pointerdown', (e) => {
      if (e.target && e.target.id === 'qbot-roam-btn') return;
      qbot.dragging = true;
      qbot.movedDuringDrag = false;
      qbot.dragOffX = e.clientX - qbot.x;
      qbot.dragOffY = e.clientY - qbot.y;
      actor.setPointerCapture(e.pointerId);
    });

    actor.addEventListener('pointermove', (e) => {
      if (!qbot.dragging) return;
      const nx = Math.max(10, Math.min(window.innerWidth - 116, e.clientX - qbot.dragOffX));
      const ny = Math.max(60, Math.min(window.innerHeight - 140, e.clientY - qbot.dragOffY));
      if (Math.hypot(nx - qbot.x, ny - qbot.y) > 6) {
        if (!qbot.movedDuringDrag) {
          qbot.movedDuringDrag = true;
          if (mouth) mouth.setAttribute('d', 'M 66 74 A 4 4 0 1 1 74 74 A 4 4 0 1 1 66 74');
          qbotSay('Wheee!! Flying across the studio!', 2400);
        }
      }
      qbot.vx = (nx - qbot.x) * 0.4;
      qbot.x = nx;
      qbot.y = ny;
      qbot.tx = nx;
      qbot.ty = ny;
    });

    actor.addEventListener('pointerup', (e) => {
      if (!qbot.dragging) return;
      qbot.dragging = false;
      try { actor.releasePointerCapture(e.pointerId); } catch (err) {}
      if (mouth) mouth.setAttribute('d', 'M 61 73 Q 70 82 79 73');
      if (!qbot.movedDuringDrag && (!e.target || e.target.id !== 'qbot-bubble')) {
        pokeMascot();
      } else {
        qbot.nextWaypointAt = performance.now() + 4500;
      }
    });

    // Global eye-tracking toward cursor
    window.addEventListener('pointermove', (e) => {
      if (!pupils) return;
      const cx = qbot.x + 52;
      const cy = qbot.y + 46;
      const ang = Math.atan2(e.clientY - cy, e.clientX - cx);
      const dist = Math.min(4.2, Math.hypot(e.clientX - cx, e.clientY - cy) / 55);
      const px = (Math.cos(ang) * dist).toFixed(2);
      const py = (Math.sin(ang) * dist).toFixed(2);
      pupils.setAttribute('transform', `translate(${px}, ${py})`);
    });

    function clampQBotToViewport() {
      const sz = getQBotSize();
      const maxX = Math.max(12, window.innerWidth - (qbot.minimized ? 56 : sz.w));
      const maxY = Math.max(sz.minY, window.innerHeight - (qbot.minimized ? 64 : sz.h));
      qbot.x = Math.max(12, Math.min(qbot.x, maxX));
      qbot.y = Math.max(sz.minY, Math.min(qbot.y, maxY));
      qbot.tx = Math.max(12, Math.min(qbot.tx, maxX));
      qbot.ty = Math.max(sz.minY, Math.min(qbot.ty, maxY));
    }

    window.addEventListener('resize', clampQBotToViewport);
    window.addEventListener('orientationchange', () => {
      setTimeout(() => {
        clampQBotToViewport();
        updateNavIndicator();
      }, 140);
    });

    function stepRoamer(now) {
      if (!qbot.dragging) {
        if (qbot.roaming && now >= qbot.nextWaypointAt) {
          pickNewQBotWaypoint();
          qbot.nextWaypointAt = now + 5200 + Math.random() * 3400;
        }
        const dx = qbot.tx - qbot.x;
        const dy = qbot.ty - qbot.y;
        qbot.vx = qbot.vx * 0.86 + dx * 0.0042;
        qbot.vy = qbot.vy * 0.86 + dy * 0.0042;
        // Cap max cruising speed so Q-Bot glides gently like a friendly cartoon drone
        const speed = Math.hypot(qbot.vx, qbot.vy);
        if (speed > 2.6) {
          qbot.vx = (qbot.vx / speed) * 2.6;
          qbot.vy = (qbot.vy / speed) * 2.6;
        }
        qbot.x += qbot.vx;
        qbot.y += qbot.vy;
      }

      roamer.style.transform = `translate3d(${qbot.x.toFixed(1)}px, ${qbot.y.toFixed(1)}px, 0)`;
      if (tilt) {
        const bank = Math.max(-14, Math.min(14, qbot.vx * 4.2));
        tilt.style.transform = `rotate(${bank.toFixed(1)}deg)`;
      }
      if (bubble) {
        bubble.classList.toggle('flip-left', qbot.x < 240);
      }
      requestAnimationFrame(stepRoamer);
    }

    requestAnimationFrame(stepRoamer);
  }

  // Micro-Toast
  let toastTimer = null;
  window.showToast = function (msg) {
    const el = document.getElementById('micro-toast');
    const txt = document.getElementById('micro-toast-text');
    if (!el || !txt) return;
    txt.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  };

  // Theme Toggle
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    const sun = document.getElementById('icon-sun');
    const moon = document.getElementById('icon-moon');
    if (sun && moon) {
      sun.style.display = state.theme === 'dark' ? 'block' : 'none';
      moon.style.display = state.theme === 'dark' ? 'none' : 'block';
    }
  }

  window.toggleTheme = function () {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    saveState();
  };

  // Sliding Pill Navigation
  window.switchTab = function (tabId) {
    if (tabId !== 'round2') {
      if (typeof r2Pause === 'function') r2Pause();
      if (typeof csPauseAll === 'function') csPauseAll();
    }
    state.tab = tabId;
    document.querySelectorAll('.view-panel').forEach(p => {
      p.classList.toggle('active', p.id === 'view-' + tabId);
    });
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabId);
    });
    requestAnimationFrame(updateNavIndicator);
    if (typeof announceQBotSubpage === 'function') announceQBotSubpage();
    saveState();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  function updateNavIndicator() {
    const activeBtn = document.querySelector('.nav-btn.active');
    const ind = document.getElementById('nav-indicator');
    const rail = document.querySelector('.nav-rail');
    if (!activeBtn || !ind) return;
    ind.style.width = activeBtn.offsetWidth + 'px';
    ind.style.transform = `translateX(${activeBtn.offsetLeft - 5}px)`;
    if (rail && rail.scrollWidth > rail.clientWidth) {
      const targetLeft = activeBtn.offsetLeft - (rail.clientWidth / 2) + (activeBtn.offsetWidth / 2);
      rail.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }
  }

  window.addEventListener('resize', () => requestAnimationFrame(updateNavIndicator));

  // Progress Ring Calculation
  function updateProgressUI() {
    const modCount = Object.keys(state.completedModules).length;
    const labCount = Object.keys(state.cvAudits).length + Object.keys(state.nlpAudits).length + Object.keys(state.audioAudits).length;
    const examCount = Object.keys(state.examAnswers).length;
    const robCount =
      Object.keys(state.robRead).filter(k => state.robRead[k]).length +
      Object.keys(state.robRca).length +
      Object.keys(state.robStarDone).filter(k => state.robStarDone[k]).length;
    const r2VidTotal = (DATA.round2Videos || []).length;
    const r2DrillTotal = (DATA.round2Drills || []).length;
    const r2Total = r2VidTotal + r2DrillTotal;
    const r2Count =
      Object.keys(state.r2Submitted).filter(k => state.r2Submitted[k]).length +
      Object.keys(state.r2DrillsDone).filter(k => state.r2DrillsDone[k]).length;
    const total = 7 + 14 + 15 + 17 + r2Total; // 67 total milestones
    const done = modCount + labCount + examCount + robCount + r2Count;
    const pct = Math.min(100, Math.round((done / total) * 100));

    // Top ring (r=8 -> circumference ~ 50.265)
    const circ = 50.265;
    const ring = document.getElementById('top-ring-fg');
    if (ring) {
      ring.style.strokeDashoffset = (circ - (pct / 100) * circ).toFixed(2);
    }
    const pctLabel = document.getElementById('top-progress-pct');
    if (pctLabel) pctLabel.textContent = pct + '%';

    // Nav counts
    const navMod = document.getElementById('nav-count-modules');
    if (navMod) navMod.textContent = `${modCount}/7`;
    const navLab = document.getElementById('nav-count-labs');
    if (navLab) navLab.textContent = `${labCount}/14`;
    const navRob = document.getElementById('nav-count-robotics');
    if (navRob) navRob.textContent = `${robCount}/17`;
    const navR2 = document.getElementById('nav-count-round2');
    if (navR2) navR2.textContent = `${r2Count}/${r2Total}`;
    const navExam = document.getElementById('nav-count-exam');
    if (navExam) navExam.textContent = `${examCount}/15`;
    const gList = DATA.glossary || [];
    const gDone = gList.filter(g => state.glossaryDone[g.id]).length;
    const navGloss = document.getElementById('nav-count-glossary');
    if (navGloss) navGloss.textContent = `${gDone}/${gList.length}`;
    const glossBadge = document.getElementById('glossary-progress-badge');
    if (glossBadge) glossBadge.textContent = `${gDone} / ${gList.length} Learned`;

    // Overview stats
    const ovPct = document.getElementById('ov-stat-pct');
    if (ovPct) ovPct.textContent = pct + '%';
    const ovMods = document.getElementById('ov-stat-mods');
    if (ovMods) ovMods.textContent = `${modCount} / 7`;
    const ovLabs = document.getElementById('ov-stat-labs');
    if (ovLabs) ovLabs.textContent = `${labCount} / 14`;
    const examCorrect = Object.entries(state.examAnswers).filter(([k, v]) => v === DATA.exam[k].correct).length;
    const ovExam = document.getElementById('ov-stat-exam');
    if (ovExam) ovExam.textContent = examCount > 0 ? `${examCorrect} / 15` : 'Not started';
  }

  // =====================================================
  // 1. OVERVIEW VIEW
  // =====================================================
  window.toggleDayOneCheck = function (idx) {
    state.checklist[idx] = !state.checklist[idx];
    renderOverviewChecklist();
    saveState();
  };

  function renderOverviewChecklist() {
    const wrap = document.getElementById('overview-checklist');
    if (!wrap) return;
    wrap.innerHTML = DATA.dayOneChecklist.map((item, idx) => {
      const checked = !!state.checklist[idx];
      return `
        <div class="check-row ${checked ? 'checked' : ''}" onclick="toggleDayOneCheck(${idx})">
          <div class="check-box">✓</div>
          <span class="check-text" style="font-size:13px;">${escapeHtml(item)}</span>
        </div>
      `;
    }).join('');
  }

  // =====================================================
  // 1B. INTERACTIVE INFOGRAPHIC POSTER (BM / EN + REPLAY)
  // =====================================================
  const IG_I18N = {
    ms: {
      replay: 'Main Semula',
      badge: '★ AI & DATA SERIES',
      subtitle: 'Proses melabel, menanda & mengajar AI memahami data mentah — menjadi <strong style="color:var(--text);">"cikgu"</strong> kepada Artificial Intelligence.',
      heroLabel: 'Simulasi Computer Vision • Pengesanan Objek',
      boxCar: 'Kereta 98%',
      boxPed: 'Pejalan Kaki 97%',
      boxLight: 'Lampu Isyarat 99%',
      typesTitle: '4 Jenis Utama Data Annotation',
      imgTitle: 'Gambar (Image Annotation)',
      imgDesc: 'Lukis <strong style="color:var(--brand);">bounding box</strong> untuk kereta pandu sendiri & pemeriksaan bahagian rosak pada produk kilang.',
      vidTitle: 'Video (Video Annotation)',
      vidDesc: '<strong style="color:var(--success);">Tracking</strong> pergerakan objek <em>frame-by-frame</em> dalam CCTV & tanda bila aksi bermula/tamat.',
      txtTitle: 'Teks (Text Annotation)',
      txtDesc: 'Label emosi ayat (positif / negatif / neutral) & tandakan nama tempat, tarikh atau kata kunci penting.',
      audTitle: 'Audio (Audio Annotation)',
      audDesc: 'Transkripsi percakapan kepada teks serta tandakan emosi, nada suara dan bunyi latar.',
      compTitle: 'Apa Beza Dengan Data Analysis?',
      compLeft: 'Cari <strong style="color:var(--text);">corak, trend & insight</strong> daripada data bagi membantu manusia membuat keputusan.',
      compRight: 'Sediakan <strong style="color:var(--brand);">data latihan berkualiti tinggi</strong> supaya model AI dapat belajar dengan tepat.',
      dqaTitle: 'Peranan Data Quality Analyst',
      dqaDesc: 'Bukan sekadar melabel — tetapi menyemak & memastikan hasil anotasi <strong style="color:var(--success);">tepat, konsisten dan mengikut garis panduan</strong> (tiada objek terlepas, kotak kemas).',
      footerTag: 'SIMPAN & KONGSI'
    },
    en: {
      replay: 'Replay Poster',
      badge: '★ AI & DATA SERIES',
      subtitle: 'The process of labeling, tagging & teaching AI to understand raw data — acting as the <strong style="color:var(--text);">"teacher"</strong> for Artificial Intelligence.',
      heroLabel: 'Computer Vision Simulation • Object Detection',
      boxCar: 'Car 98%',
      boxPed: 'Pedestrian 97%',
      boxLight: 'Traffic Light 99%',
      typesTitle: '4 Core Types of Data Annotation',
      imgTitle: 'Image Annotation',
      imgDesc: 'Drawing <strong style="color:var(--brand);">bounding boxes</strong> for autonomous vehicles & factory product defect inspection.',
      vidTitle: 'Video Annotation',
      vidDesc: '<strong style="color:var(--success);">Tracking</strong> moving objects <em>frame-by-frame</em> in CCTV footage & marking action timestamps.',
      txtTitle: 'Text Annotation',
      txtDesc: 'Labeling sentiment (positive / negative / neutral) & tagging entities like names, dates, and keywords.',
      audTitle: 'Audio Annotation',
      audDesc: 'Transcribing speech to text while tagging speaker emotion, tone, and background sounds.',
      compTitle: 'Difference vs. Data Analysis',
      compLeft: 'Finds <strong style="color:var(--text);">patterns, trends & insights</strong> from data to help humans make informed decisions.',
      compRight: 'Prepares <strong style="color:var(--brand);">high-quality training data</strong> so AI models can learn accurately.',
      dqaTitle: 'Role of a Data Quality Analyst',
      dqaDesc: 'Not just labeling — auditing & ensuring annotations are <strong style="color:var(--success);">accurate, consistent, and follow guidelines</strong> (zero missed objects, clean boxes).',
      footerTag: 'SAVE & SHARE'
    }
  };

  let igLang = 'ms';
  let igTimers = [];

  function applyPosterLang(lang) {
    const dict = IG_I18N[lang];
    document.querySelectorAll('[data-ig-i18n]').forEach(el => {
      const k = el.getAttribute('data-ig-i18n');
      if (dict[k]) el.innerHTML = dict[k];
    });
    document.querySelectorAll('[data-ig-i18n-svg]').forEach(el => {
      const k = el.getAttribute('data-ig-i18n-svg');
      if (dict[k]) el.textContent = dict[k];
    });
    const btnLbl = document.getElementById('ig-lang-btn-lbl');
    if (btnLbl) btnLbl.textContent = lang === 'ms' ? 'Switch to EN' : 'Tukar ke BM';
  }

  window.togglePosterLang = function () {
    igLang = igLang === 'ms' ? 'en' : 'ms';
    applyPosterLang(igLang);
    spawnCartoonBurst();
    if (typeof qbotCelebrate === 'function') {
      qbotCelebrate(igLang === 'en' ? 'Poster switched to English! ★' : 'Poster ditukar ke Bahasa Melayu! ★');
    }
  };

  window.replayPosterAnim = function (silent) {
    igTimers.forEach(t => clearTimeout(t));
    igTimers = [];
    const reveals = document.querySelectorAll('#infographic-showcase .ig-reveal');
    const boxes = [
      document.getElementById('ig-bbox-car'),
      document.getElementById('ig-bbox-ped'),
      document.getElementById('ig-bbox-light')
    ];

    reveals.forEach(el => el.classList.remove('is-visible'));
    boxes.forEach(b => { if (b) b.classList.remove('active'); });

    reveals.forEach((el, idx) => {
      igTimers.push(setTimeout(() => el.classList.add('is-visible'), 75 * idx));
    });
    igTimers.push(setTimeout(() => { if (boxes[0]) boxes[0].classList.add('active'); }, 450));
    igTimers.push(setTimeout(() => { if (boxes[1]) boxes[1].classList.add('active'); }, 820));
    igTimers.push(setTimeout(() => { if (boxes[2]) boxes[2].classList.add('active'); }, 1180));

    if (!silent) {
      spawnCartoonBurst();
      if (typeof qbotCelebrate === 'function') qbotCelebrate('★ Scanning street objects: 98% / 97% / 99%!');
    }
  };

  // =====================================================
  // 2. CURRICULUM (7 MODULES)
  // =====================================================
  window.selectModule = function (idx) {
    state.activeModule = idx;
    renderModuleSidebar();
    renderModuleContent();
    if (typeof qbotSay === 'function') qbotSay(`Module 0${idx + 1}: ${DATA.modules[idx].title}!`, 3500);
    saveState();
  };

  window.answerModuleQuiz = function (modId, optIdx) {
    state.moduleQuizAnswers[modId] = optIdx;
    if (optIdx === DATA.modules[modId].quiz.correct) {
      spawnCartoonBurst();
      qbotCelebrate(`★ Module 0${modId + 1} nailed!`);
      if (!state.completedModules[modId]) {
        showToast(`★ Module 0${modId + 1} mastered!`);
      }
      state.completedModules[modId] = true;
    } else {
      qbotEncourage('Almost! Read the Audit Explanation below!');
    }
    renderModuleSidebar();
    renderModuleContent();
    saveState();
  };

  function renderModuleSidebar() {
    const rail = document.getElementById('module-sidebar-list');
    if (!rail) return;
    rail.innerHTML = DATA.modules.map((m, idx) => {
      const active = state.activeModule === idx;
      const done = !!state.completedModules[idx];
      return `
        <button class="module-item ${active ? 'active' : ''}" onclick="selectModule(${idx})">
          <div style="min-width:0;">
            <div class="mono" style="font-size:11px;color:var(--text-muted);">MODULE ${m.code} • ${m.readTime}</div>
            <div style="font-size:13px;font-weight:${active ? '600' : '500'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
              ${escapeHtml(m.title)}
            </div>
          </div>
          <span class="check-dot ${done ? 'done' : ''}">${done ? '✓' : m.code}</span>
        </button>
      `;
    }).join('');
  }

  function renderModuleContent() {
    const container = document.getElementById('module-reader');
    if (!container) return;
    const m = DATA.modules[state.activeModule];
    const ans = state.moduleQuizAnswers[m.id];
    const answered = ans !== undefined;

    const rulesHtml = m.rules.map(r => `
      <div class="card-subtle stack-xs">
        <div style="font-weight:600;font-size:13px;">${escapeHtml(r.title)}</div>
        <p style="font-size:13px;color:var(--text-secondary);">${escapeHtml(r.text)}</p>
      </div>
    `).join('');

    const tableRowsHtml = m.tableRows.map(row => `
      <tr>${row.map((cell, ci) => `<td style="${ci === 0 ? 'font-weight:600;white-space:nowrap;' : ''}">${escapeHtml(cell)}</td>`).join('')}</tr>
    `).join('');

    const quizHtml = m.quiz.options.map((opt, oIdx) => {
      let cls = '';
      if (answered) {
        if (oIdx === m.quiz.correct) cls = 'correct';
        else if (oIdx === ans) cls = 'wrong';
      }
      const letter = ['A', 'B', 'C'][oIdx];
      return `
        <button class="option-btn ${cls}" onclick="answerModuleQuiz(${m.id}, ${oIdx})">
          <span class="option-key">${letter}</span>
          <span>${escapeHtml(opt)}</span>
        </button>
      `;
    }).join('');

    container.innerHTML = `
      <div class="card stack-lg">
        <div class="stack-xs" style="border-bottom:1px solid var(--border);padding-bottom:18px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <span class="badge badge-brand">Module ${m.code} of 07 • ${m.readTime} read</span>
            ${state.completedModules[m.id] ? '<span class="badge badge-success">✓ Completed</span>' : '<span class="badge">Complete flashcard below</span>'}
          </div>
          <h2 style="font-size:22px;padding-top:4px;">${escapeHtml(m.title)}</h2>
          <p style="color:var(--text-secondary);font-size:14px;">${escapeHtml(m.subtitle)}</p>
        </div>

        <p style="font-size:14px;line-height:1.7;color:var(--text);">${escapeHtml(m.overview)}</p>

        <div class="stack-sm">
          <h3 style="font-size:12px;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-muted);">Core Audit Principles</h3>
          ${rulesHtml}
        </div>

        <div class="stack-sm">
          <h3 style="font-size:12px;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-muted);">${escapeHtml(m.tableTitle)}</h3>
          <div class="table-wrap">
            <table class="clean-table">
              <thead><tr>${m.tableHeaders.map(h => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>
              <tbody>${tableRowsHtml}</tbody>
            </table>
          </div>
        </div>

        <div class="grid-2">
          <div style="padding:14px 16px;border-radius:var(--radius-sm);background:var(--danger-soft);border:1px solid var(--danger-border);" class="stack-xs">
            <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--danger);">✗ Common Defect</div>
            <p style="font-size:13px;">${escapeHtml(m.failCase)}</p>
          </div>
          <div style="padding:14px 16px;border-radius:var(--radius-sm);background:var(--success-soft);border:1px solid var(--success-border);" class="stack-xs">
            <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--success);">✓ Job-Ready QA Standard</div>
            <p style="font-size:13px;">${escapeHtml(m.passCase)}</p>
          </div>
        </div>

        <div style="padding:13px 16px;border-radius:var(--radius-sm);background:var(--warning-soft);border:1px solid var(--warning-border);font-size:13px;">
          <strong style="color:var(--warning);">Senior QA Pro Tip:</strong> ${escapeHtml(m.proTip)}
        </div>

        <div class="stack-sm" style="border-top:1px solid var(--border);padding-top:20px;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-muted);">Active Recall Scenario</div>
          <p style="font-weight:600;font-size:14px;">${escapeHtml(m.quiz.q)}</p>
          <div class="stack-xs">${quizHtml}</div>
          ${answered ? `
            <div class="card-subtle" style="font-size:13px;">
              <strong>Audit Explanation:</strong> ${escapeHtml(m.quiz.explain)}
            </div>
          ` : ''}
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;border-top:1px solid var(--border);padding-top:16px;">
          <button class="btn" onclick="selectModule(${Math.max(0, m.id - 1)})" ${m.id === 0 ? 'disabled' : ''}>← Previous</button>
          ${m.id < DATA.modules.length - 1
            ? `<button class="btn btn-primary" onclick="selectModule(${m.id + 1})">Next Module →</button>`
            : `<button class="btn btn-primary" onclick="switchTab('labs')">Open QA Simulator Labs →</button>`
          }
        </div>
      </div>
    `;
  }

  // =====================================================
  // 3. HANDS-ON QA SIMULATOR WORKBENCHES
  // =====================================================
  window.switchLab = function (lab) {
    state.activeLab = lab;
    ['cv', 'nlp', 'audio'].forEach(id => {
      document.getElementById('lab-view-' + id).style.display = id === lab ? 'block' : 'none';
      const btn = document.getElementById('lab-pill-' + id);
      if (btn) btn.className = id === lab ? 'btn btn-primary btn-sm' : 'btn btn-sm';
    });
    if (typeof announceQBotSubpage === 'function') announceQBotSubpage();
    saveState();
  };

  window.toggleGammaBoost = function () {
    state.gammaBoost = !state.gammaBoost;
    const vp = document.getElementById('cv-viewport-wrap');
    const btn = document.getElementById('gamma-toggle-btn');
    if (vp) vp.classList.toggle('gamma-boost', state.gammaBoost);
    if (btn) {
      btn.textContent = state.gammaBoost ? '☀ Gamma Boost: ON' : '☀ Gamma Boost: OFF';
      btn.className = state.gammaBoost ? 'btn btn-primary btn-sm' : 'btn btn-sm';
    }
  };

  window.selectCvTarget = function (id) {
    state.activeCvTarget = id;
    renderCvInspector();
  };

  window.submitCvAudit = function (id, optIdx) {
    state.cvAudits[id] = optIdx;
    if (optIdx === DATA.cvTargets[id].correct) {
      spawnCartoonBurst();
      qbotCelebrate(`★ Box #${id} defect spotted!`);
      showToast(`★ Target #${id} audited accurately!`);
    } else {
      qbotEncourage(`Check QA Ruling on Target #${id}!`);
    }
    renderCvInspector();
    saveState();
  };

  function renderCvInspector() {
    const id = state.activeCvTarget;
    const t = DATA.cvTargets[id];
    const chosen = state.cvAudits[id];
    const done = chosen !== undefined;

    for (let i = 1; i <= 6; i++) {
      const g = document.getElementById('cv-svg-target-' + i);
      if (g) {
        const r = g.querySelector('rect.bbox-hit');
        if (r) r.style.strokeWidth = i === id ? '3.5px' : '2px';
      }
      const pBtn = document.getElementById('cv-num-btn-' + i);
      if (pBtn) {
        const isAudited = state.cvAudits[i] !== undefined;
        pBtn.className = i === id ? 'btn btn-primary btn-sm' : 'btn btn-sm';
        pBtn.textContent = `#${i}${isAudited ? ' ✓' : ''}`;
      }
    }

    const doneCount = Object.keys(state.cvAudits).length;
    const okCount = Object.entries(state.cvAudits).filter(([k, v]) => v === DATA.cvTargets[k].correct).length;
    const badge = document.getElementById('cv-audit-score');
    if (badge) badge.textContent = `${doneCount}/6 Audited (${okCount} Accurate)`;

    const optsHtml = t.options.map((opt, idx) => {
      let cls = '';
      if (done) {
        if (idx === t.correct) cls = 'correct';
        else if (idx === chosen) cls = 'wrong';
      }
      return `
        <button class="option-btn ${cls}" onclick="submitCvAudit(${id}, ${idx})">
          <span class="option-key">${idx + 1}</span>
          <span>${escapeHtml(opt)}</span>
        </button>
      `;
    }).join('');

    const panel = document.getElementById('cv-inspector-content');
    if (panel) {
      panel.innerHTML = `
        <div class="stack-xs">
          <div style="font-weight:600;font-size:14px;">${escapeHtml(t.label)}</div>
          <div class="mono" style="font-size:11px;color:var(--text-muted);">${escapeHtml(t.coords)}</div>
        </div>
        <div class="stack-xs">${optsHtml}</div>
        ${done ? `
          <div class="card-subtle" style="font-size:12.5px;">
            <strong>QA Ruling:</strong> ${escapeHtml(t.explain)}
          </div>
        ` : ''}
      `;
    }
  }

  // IoU Sandbox
  window.setIouPreset = function (dx, dy, pad) {
    document.getElementById('iou-dx').value = dx;
    document.getElementById('iou-dy').value = dy;
    document.getElementById('iou-pad').value = pad;
    updateIouSandbox();
  };

  window.updateIouSandbox = function () {
    const dx = parseInt(document.getElementById('iou-dx').value, 10);
    const dy = parseInt(document.getElementById('iou-dy').value, 10);
    const pad = parseInt(document.getElementById('iou-pad').value, 10);

    document.getElementById('iou-dx-lbl').textContent = (dx >= 0 ? '+' : '') + dx + 'px';
    document.getElementById('iou-dy-lbl').textContent = (dy >= 0 ? '+' : '') + dy + 'px';
    document.getElementById('iou-pad-lbl').textContent = (pad >= 0 ? '+' : '') + pad + 'px';

    const gx1 = 60, gy1 = 32, gw = 92, gh = 82;
    const gx2 = gx1 + gw, gy2 = gy1 + gh;

    const pw = Math.max(22, gw + pad * 2);
    const ph = Math.max(22, gh + pad * 2);
    const px1 = gx1 + dx - pad;
    const py1 = gy1 + dy - pad;
    const px2 = px1 + pw, py2 = py1 + ph;

    const pred = document.getElementById('iou-pred-box');
    pred.setAttribute('x', px1);
    pred.setAttribute('y', py1);
    pred.setAttribute('width', pw);
    pred.setAttribute('height', ph);

    const ix1 = Math.max(gx1, px1), iy1 = Math.max(gy1, py1);
    const ix2 = Math.min(gx2, px2), iy2 = Math.min(gy2, py2);
    const iw = Math.max(0, ix2 - ix1), ih = Math.max(0, iy2 - iy1);

    const over = document.getElementById('iou-over-box');
    over.setAttribute('x', ix1);
    over.setAttribute('y', iy1);
    over.setAttribute('width', iw);
    over.setAttribute('height', ih);

    const inter = iw * ih;
    const union = (gw * gh) + (pw * ph) - inter;
    const iou = union > 0 ? inter / union : 0;

    const badge = document.getElementById('iou-readout-badge');
    if (iou >= 0.85) {
      badge.className = 'badge badge-success mono';
      badge.textContent = `IoU ${iou.toFixed(3)} • Strict Pass (≥0.85)`;
    } else if (iou >= 0.70) {
      badge.className = 'badge badge-warning mono';
      badge.textContent = `IoU ${iou.toFixed(3)} • Std Pass / Strict Fail`;
    } else {
      badge.className = 'badge badge-danger mono';
      badge.textContent = `IoU ${iou.toFixed(3)} • Reject (<0.70)`;
    }
  };

  // NLP Lab
  window.toggleNlpCheck = function (key) {
    state.nlpConstraintChecks[key] = !state.nlpConstraintChecks[key];
    renderNlpLab();
  };

  window.submitNlpAudit = function (id, idx) {
    state.nlpAudits[id] = idx;
    const item = DATA.nlpCases.find(c => c.id === id);
    if (item && idx === item.correct) {
      spawnCartoonBurst();
      qbotCelebrate('★ Sharp RLHF eye! Zero bias!');
      showToast('★ Accurate RLHF/NLP audit!');
    } else {
      qbotEncourage('Watch out for Verbosity Bias or span edges!');
    }
    renderNlpLab();
    saveState();
  };

  function renderNlpLab() {
    const wrap = document.getElementById('nlp-lab-list');
    if (!wrap) return;
    wrap.innerHTML = DATA.nlpCases.map((c, idx) => {
      const chosen = state.nlpAudits[c.id];
      const done = chosen !== undefined;

      const checksHtml = c.checks.map((ck, ci) => {
        const key = `${c.id}_${ci}`;
        const on = !!state.nlpConstraintChecks[key];
        return `
          <button onclick="toggleNlpCheck('${key}')" class="badge ${on ? 'badge-success' : ''}" style="cursor:pointer;">
            ${on ? '✓ ' : '○ '}${escapeHtml(ck)}
          </button>
        `;
      }).join(' ');

      const optsHtml = c.options.map((opt, oIdx) => {
        let cls = '';
        if (done) {
          if (oIdx === c.correct) cls = 'correct';
          else if (oIdx === chosen) cls = 'wrong';
        }
        return `
          <button class="option-btn ${cls}" onclick="submitNlpAudit('${c.id}', ${oIdx})">
            <span class="option-key">${['A', 'B', 'C'][oIdx]}</span>
            <span>${escapeHtml(opt)}</span>
          </button>
        `;
      }).join('');

      return `
        <div class="card stack-md">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="badge badge-brand">Case 0${idx + 1} • ${escapeHtml(c.tag)}</span>
              <h3 style="font-size:15px;">${escapeHtml(c.title)}</h3>
            </div>
            ${done ? `<span class="badge ${chosen === c.correct ? 'badge-success' : 'badge-danger'}">${chosen === c.correct ? '✓ Accurate' : '✗ Review Critique'}</span>` : ''}
          </div>

          <div class="card-subtle stack-xs">
            <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:var(--text-muted);">Prompt / Guideline Specification</div>
            <div style="font-size:13px;font-weight:500;">${escapeHtml(c.prompt)}</div>
            <div style="padding-top:4px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
              <span style="font-size:11px;color:var(--text-muted);">Tick constraints:</span>
              ${checksHtml}
            </div>
          </div>

          <div class="grid-2">
            <div class="card-subtle stack-xs" style="background:var(--bg);">
              <div class="mono" style="font-size:11px;font-weight:600;color:var(--text-muted);">${escapeHtml(c.colAHeader)}</div>
              <div style="font-size:12.5px;white-space:pre-line;line-height:1.6;">${escapeHtml(c.colA)}</div>
            </div>
            <div class="card-subtle stack-xs" style="background:var(--bg);">
              <div class="mono" style="font-size:11px;font-weight:600;color:var(--text-muted);">${escapeHtml(c.colBHeader)}</div>
              <div style="font-size:12.5px;white-space:pre-line;line-height:1.6;">${escapeHtml(c.colB)}</div>
            </div>
          </div>

          <div style="padding:10px 14px;border-radius:var(--radius-sm);background:var(--warning-soft);border:1px solid var(--warning-border);font-size:12.5px;">
            <strong>Submitted by L1:</strong> ${escapeHtml(c.l1Claim)}
          </div>

          <div class="stack-xs">${optsHtml}</div>

          ${done ? `
            <div class="card-subtle" style="font-size:13px;">
              ${escapeHtml(c.rationale)}
            </div>
          ` : ''}
        </div>
      `;
    }).join('');
  }

  // Audio Lab — Real Spoken MP3 Playback (Two Distinct Voices + Real Clipped Onset & Cough!)
  let activeSegAudio = null;
  let activeSegBtnId = null;

  window.playSegmentAudio = function (segId) {
    const seg = DATA.audioSegments.find(s => s.id === segId);
    if (!seg || !seg.audioSrc) return;

    // If clicking the currently playing button, stop it
    if (activeSegAudio && activeSegBtnId === segId && !activeSegAudio.paused) {
      activeSegAudio.pause();
      activeSegAudio.currentTime = 0;
      const prevBtn = document.getElementById('aud-play-btn-' + segId);
      if (prevBtn) prevBtn.textContent = '▶ Play Audio Clip';
      activeSegBtnId = null;
      return;
    }

    if (activeSegAudio) {
      activeSegAudio.pause();
      if (activeSegBtnId) {
        const oldBtn = document.getElementById('aud-play-btn-' + activeSegBtnId);
        if (oldBtn) oldBtn.textContent = '▶ Play Audio Clip';
      }
    }

    const audio = new Audio(seg.audioSrc);
    activeSegAudio = audio;
    activeSegBtnId = segId;

    const btn = document.getElementById('aud-play-btn-' + segId);
    if (btn) btn.textContent = '◼ Playing...';

    const tips = {
      aud1: 'Listening: Male Agent (Speaker_01) with clean 100ms padding & verbatim "Um"!',
      aud2: 'Hear that?! "Pl-" in "Please" got sliced right off ("-ease check...")!',
      aud3: 'Listen for the stutter ("w- went") AND the cough before "afternoon"!',
      aud4: 'Wait—that\'s the Male Agent voice again, NOT Female Speaker_02!'
    };
    if (typeof qbotSay === 'function' && tips[segId]) qbotSay(tips[segId], 4500);

    audio.onended = () => {
      if (btn) btn.textContent = '▶ Play Audio Clip';
      activeSegBtnId = null;
    };
    audio.onerror = () => {
      if (btn) btn.textContent = '▶ Play Audio Clip';
      showToast('Audio clip loading...');
    };
    audio.play().catch(() => {
      if (btn) btn.textContent = '▶ Play Audio Clip';
    });
  };

  window.submitAudioAudit = function (id, idx) {
    state.audioAudits[id] = idx;
    const seg = DATA.audioSegments.find(s => s.id === id);
    if (seg && idx === seg.correct) {
      spawnCartoonBurst();
      qbotCelebrate('★ Crisp acoustic QA!');
      showToast('★ Audio segment audited accurately!');
    } else {
      qbotEncourage('Check timestamp padding & speaker IDs!');
    }
    renderAudioLab();
    saveState();
  };

  function renderAudioLab() {
    const wrap = document.getElementById('audio-lab-list');
    if (!wrap) return;
    wrap.innerHTML = DATA.audioSegments.map(s => {
      const chosen = state.audioAudits[s.id];
      const done = chosen !== undefined;
      const optsHtml = s.options.map((opt, idx) => {
        let cls = '';
        if (done) {
          if (idx === s.correct) cls = 'correct';
          else if (idx === chosen) cls = 'wrong';
        }
        return `
          <button class="option-btn ${cls}" onclick="submitAudioAudit('${s.id}', ${idx})">
            <span class="option-key">${idx + 1}</span>
            <span>${escapeHtml(opt)}</span>
          </button>
        `;
      }).join('');

      return `
        <div class="card stack-sm">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <h3 style="font-size:14px;">${escapeHtml(s.title)}</h3>
            <button id="aud-play-btn-${s.id}" class="btn btn-primary btn-sm" onclick="playSegmentAudio('${s.id}')">▶ Play Audio Clip</button>
          </div>
          <div class="mono" style="font-size:11.5px;color:var(--text-muted);">${escapeHtml(s.meta)}</div>
          <div class="card-subtle stack-xs">
            <div style="font-size:12.5px;color:var(--text-secondary);">${escapeHtml(s.spoken)}</div>
            <div class="mono" style="font-size:12.5px;font-weight:600;">${escapeHtml(s.submitted)}</div>
          </div>
          <div class="stack-xs">${optsHtml}</div>
          ${done ? `<div class="card-subtle" style="font-size:12.5px;"><strong>QA Key:</strong> ${escapeHtml(s.explain)}</div>` : ''}
        </div>
      `;
    }).join('');
  }

  // =====================================================
  // 4. LIVE QA METRICS CALCULATORS
  // =====================================================
  window.setKappaPreset = function (a, b, c, d) {
    document.getElementById('kap-a').value = a;
    document.getElementById('kap-b').value = b;
    document.getElementById('kap-c').value = c;
    document.getElementById('kap-d').value = d;
    calcKappa();
  };

  window.calcKappa = function () {
    const a = Math.max(0, Number(document.getElementById('kap-a').value) || 0);
    const b = Math.max(0, Number(document.getElementById('kap-b').value) || 0);
    const c = Math.max(0, Number(document.getElementById('kap-c').value) || 0);
    const d = Math.max(0, Number(document.getElementById('kap-d').value) || 0);
    const n = a + b + c + d;
    if (n === 0) return;

    const po = (a + d) / n;
    const pe = (((a + b) / n) * ((a + c) / n)) + (((c + d) / n) * ((b + d) / n));
    const kappa = (1 - pe) === 0 ? 1 : (po - pe) / (1 - pe);

    let label = 'Substantial Agreement';
    let badgeCls = 'badge badge-success mono';
    if (kappa < 0.21) { label = 'Slight / Chance — Halt & Rewrite Spec'; badgeCls = 'badge badge-danger mono'; }
    else if (kappa < 0.41) { label = 'Fair / Weak — Calibration Needed!'; badgeCls = 'badge badge-danger mono'; }
    else if (kappa < 0.61) { label = 'Moderate — Tighten Edge Cases'; badgeCls = 'badge badge-warning mono'; }
    else if (kappa >= 0.81) { label = 'Almost Perfect — Gold Standard'; badgeCls = 'badge badge-success mono'; }

    const bEl = document.getElementById('kappa-badge');
    if (bEl) {
      bEl.className = badgeCls;
      bEl.textContent = `κ = ${kappa.toFixed(3)}`;
    }

    const barWidth = Math.max(0, Math.min(100, Math.round(kappa * 100)));
    document.getElementById('kappa-output').innerHTML = `
      <div style="display:flex;justify-content:space-between;font-size:12.5px;"><span>Observed Raw Agreement (p₀)</span><strong class="mono">${(po * 100).toFixed(1)}%</strong></div>
      <div style="display:flex;justify-content:space-between;font-size:12.5px;"><span>Expected Chance Agreement (pₑ)</span><strong class="mono">${(pe * 100).toFixed(1)}%</strong></div>
      <div style="height:6px;border-radius:999px;background:var(--border);overflow:hidden;margin:8px 0;">
        <div style="height:100%;width:${barWidth}%;background:${kappa >= 0.61 ? 'var(--success)' : (kappa >= 0.41 ? 'var(--warning)' : 'var(--danger)')};transition:width 0.3s var(--ease-out);"></div>
      </div>
      <div style="font-size:12.5px;font-weight:600;">${label} (N = ${n})</div>
    `;
  };

  window.calcPrf = function () {
    const tp = Math.max(0, Number(document.getElementById('prf-tp').value) || 0);
    const fp = Math.max(0, Number(document.getElementById('prf-fp').value) || 0);
    const fn = Math.max(0, Number(document.getElementById('prf-fn').value) || 0);

    const p = (tp + fp) > 0 ? tp / (tp + fp) : 0;
    const r = (tp + fn) > 0 ? tp / (tp + fn) : 0;
    const f1 = (p + r) > 0 ? (2 * p * r) / (p + r) : 0;

    let diag = 'Balanced high accuracy — eligible for 10–15% steady-state sampling.';
    if (p >= 0.92 && r < 0.85) diag = 'Coaching Diagnosis: High Precision, Low Recall — Annotator is rushing and missing valid objects (False Negatives). Coach systematic background & shadow scanning.';
    else if (p < 0.85 && r >= 0.92) diag = 'Coaching Diagnosis: Low Precision, High Recall — Annotator is over-labeling reflections, shadows, or excluded classes (False Positives).';
    else if (p < 0.85 && r < 0.85) diag = 'Coaching Diagnosis: Both Precision & Recall < 85% — Keep on 100% Ramp-Up Audit Gate and hold 1-on-1 calibration.';

    document.getElementById('prf-output').innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(3,1fr);text-align:center;border-bottom:1px solid var(--border);padding-bottom:10px;">
        <div><div style="font-size:11px;color:var(--text-muted);">Precision</div><div class="mono" style="font-size:16px;font-weight:700;">${(p * 100).toFixed(1)}%</div></div>
        <div><div style="font-size:11px;color:var(--text-muted);">Recall</div><div class="mono" style="font-size:16px;font-weight:700;">${(r * 100).toFixed(1)}%</div></div>
        <div><div style="font-size:11px;color:var(--text-muted);">F₁ Score</div><div class="mono" style="font-size:16px;font-weight:700;">${(f1 * 100).toFixed(1)}%</div></div>
      </div>
      <p style="font-size:12.5px;padding-top:8px;">${diag}</p>
    `;
  };

  window.calcWer = function () {
    const ref = document.getElementById('wer-ref').value.trim().split(/\s+/).filter(Boolean);
    const hyp = document.getElementById('wer-hyp').value.trim().split(/\s+/).filter(Boolean);
    const N = ref.length, M = hyp.length;

    const dp = Array.from({ length: N + 1 }, () => Array(M + 1).fill(0));
    for (let i = 0; i <= N; i++) dp[i][0] = i;
    for (let j = 0; j <= M; j++) dp[0][j] = j;
    for (let i = 1; i <= N; i++) {
      for (let j = 1; j <= M; j++) {
        const cost = ref[i - 1] === hyp[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      }
    }

    const edits = dp[N][M];
    const wer = N > 0 ? (edits / N) * 100 : 0;
    const badge = document.getElementById('wer-badge');
    badge.className = (wer <= 5 ? 'badge badge-success' : (wer <= 12 ? 'badge badge-warning' : 'badge badge-danger')) + ' mono';
    badge.textContent = `WER ${wer.toFixed(1)}%`;

    const refSet = new Set(ref);
    const diffTokens = hyp.map(w => `<span class="word-token ${refSet.has(w) ? 'word-ok' : 'word-err'}">${escapeHtml(w)}</span>`).join('');

    document.getElementById('wer-output').innerHTML = `
      <div style="font-size:12px;color:var(--text-secondary);margin-bottom:6px;">
        Ref Words: <strong class="mono">${N}</strong> • Edits (S+D+I): <strong class="mono">${edits}</strong> • Word Accuracy: <strong class="mono">${Math.max(0, 100 - wer).toFixed(1)}%</strong>
      </div>
      <div>${diffTokens}</div>
    `;
  };

  // =====================================================
  // 5. DESK HANDBOOK, FEEDBACK BUILDER & COPY TEMPLATES
  // =====================================================
  window.updateFeedbackBuilder = function () {
    const spec = document.getElementById('fb-spec').value.trim() || 'Spec §2.4 Occlusion';
    const obs = document.getElementById('fb-obs').value.trim() || 'On Task #104 (Vehicle_07), box extends across the occluding bus bumper.';
    const fix = document.getElementById('fb-fix').value.trim() || 'Crop left edge tightly to visible sedan hood pixels (x = 1142).';
    document.getElementById('fb-preview').textContent = `[${spec}] ${obs} ${fix}`;
  };

  window.copyText = function (text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(label || 'Copied to clipboard'));
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast(label || 'Copied to clipboard');
    }
  };

  window.copyFeedbackPreview = function () {
    const txt = document.getElementById('fb-preview').textContent;
    copyText(txt, '3-part QA feedback copied');
  };

  window.copyTemplateIdx = function (idx) {
    copyText(DATA.templates[idx].body, `${DATA.templates[idx].tag} copied`);
  };

  window.toggleTrapCheck = function (idx) {
    state.trapChecks[idx] = !state.trapChecks[idx];
    renderHandbook();
    saveState();
  };

  function renderHandbook() {
    const tWrap = document.getElementById('handbook-templates');
    if (tWrap) {
      tWrap.innerHTML = DATA.templates.map((t, idx) => `
        <div class="card stack-sm">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <div>
              <span class="badge">${escapeHtml(t.tag)}</span>
              <h3 style="font-size:14px;margin-top:4px;">${escapeHtml(t.title)}</h3>
            </div>
            <button class="btn btn-sm" onclick="copyTemplateIdx(${idx})">Copy</button>
          </div>
          <pre class="card-subtle mono" style="margin:0;white-space:pre-wrap;font-size:12px;line-height:1.55;color:var(--text-secondary);">${escapeHtml(t.body)}</pre>
        </div>
      `).join('');
    }

    const trapWrap = document.getElementById('handbook-traps');
    if (trapWrap) {
      trapWrap.innerHTML = DATA.traps.map((tr, idx) => {
        const on = !!state.trapChecks[idx];
        return `
          <div class="check-row ${on ? 'checked' : ''}" onclick="toggleTrapCheck(${idx})">
            <div class="check-box">✓</div>
            <span class="check-text" style="font-size:13px;"><strong class="mono">#${idx + 1}</strong> ${escapeHtml(tr)}</span>
          </div>
        `;
      }).join('');
    }
  }

  // =====================================================
  // 6. FINAL 15-QUESTION CERTIFICATION EXAM
  // =====================================================
  window.answerExam = function (qIdx, optIdx) {
    state.examAnswers[qIdx] = optIdx;
    if (optIdx === DATA.exam[qIdx].correct) spawnCartoonBurst();
    const answered = Object.keys(state.examAnswers).length;
    if (answered === DATA.exam.length) {
      const ok = Object.entries(state.examAnswers).filter(([k, v]) => v === DATA.exam[k].correct).length;
      showToast(`★ Exam complete: ${ok}/15 (${Math.round((ok / 15) * 100)}%)`);
    }
    renderExam();
    saveState();
  };

  window.resetExam = function () {
    state.examAnswers = {};
    renderExam();
    saveState();
    showToast('Exam reset');
  };

  function renderExam() {
    const answered = Object.keys(state.examAnswers).length;
    const correct = Object.entries(state.examAnswers).filter(([k, v]) => v === DATA.exam[k].correct).length;
    const pct = Math.round((correct / DATA.exam.length) * 100);

    const pill = document.getElementById('exam-status-pill');
    if (pill) pill.textContent = `${answered}/15 Answered • Score: ${correct}/15`;

    const banner = document.getElementById('exam-result-card');
    if (banner) {
      if (answered === DATA.exam.length) {
        const passed = pct >= 80;
        // Domain breakdown
        const domains = {};
        DATA.exam.forEach((q, idx) => {
          if (!domains[q.domain]) domains[q.domain] = { total: 0, ok: 0 };
          domains[q.domain].total++;
          if (state.examAnswers[idx] === q.correct) domains[q.domain].ok++;
        });
        const domHtml = Object.entries(domains).map(([d, s]) => `
          <div class="card-subtle" style="text-align:center;">
            <div style="font-size:11px;color:var(--text-muted);">${escapeHtml(d)}</div>
            <div class="mono" style="font-size:15px;font-weight:700;">${s.ok}/${s.total}</div>
          </div>
        `).join('');

        banner.style.display = 'block';
        banner.innerHTML = `
          <div class="stack-md">
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
              <div>
                <span class="badge ${passed ? 'badge-success' : 'badge-warning'}">${passed ? '✓ CERTIFIED JOB-READY (≥80%)' : 'REVIEW MISSED RATIONALES BELOW'}</span>
                <h3 style="font-size:18px;margin-top:6px;">Final Score: ${correct} / 15 (${pct}%)</h3>
              </div>
              <button class="btn btn-primary" onclick="resetExam()">Retake Exam</button>
            </div>
            <div class="grid-3">${domHtml}</div>
          </div>
        `;
      } else {
        banner.style.display = 'none';
      }
    }

    const list = document.getElementById('exam-list');
    if (list) {
      list.innerHTML = DATA.exam.map((item, qIdx) => {
        const chosen = state.examAnswers[qIdx];
        const done = chosen !== undefined;
        const optsHtml = item.options.map((opt, oIdx) => {
          let cls = '';
          if (done) {
            if (oIdx === item.correct) cls = 'correct';
            else if (oIdx === chosen) cls = 'wrong';
          }
          return `
            <button class="option-btn ${cls}" onclick="answerExam(${qIdx}, ${oIdx})">
              <span class="option-key">${['A', 'B', 'C'][oIdx]}</span>
              <span>${escapeHtml(opt)}</span>
            </button>
          `;
        }).join('');

        return `
          <div class="card stack-sm">
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <span class="badge">${escapeHtml(item.domain)}</span>
              ${done ? `<span class="mono" style="font-size:12px;color:${chosen === item.correct ? 'var(--success)' : 'var(--danger)'};">${chosen === item.correct ? '✓ Correct' : '✗ Incorrect'}</span>` : ''}
            </div>
            <div style="font-weight:600;font-size:14px;">${escapeHtml(item.q)}</div>
            <div class="stack-xs">${optsHtml}</div>
            ${done ? `<div class="card-subtle" style="font-size:12.5px;"><strong>Rationale:</strong> ${escapeHtml(item.explain)}</div>` : ''}
          </div>
        `;
      }).join('');
    }
  }

  // =====================================================
  // 6B. ROBOTICS, SPATIAL CV, SQL/PYTHON & STAR Q&A TAB
  // =====================================================
  window.switchRobSub = function (sub) {
    state.robSub = sub;
    ['types', 'sql', 'rca', 'star'].forEach(id => {
      const panel = document.getElementById('rob-view-' + id);
      if (panel) panel.style.display = id === sub ? (id === 'types' ? 'grid' : 'block') : 'none';
      const pill = document.getElementById('rob-pill-' + id);
      if (pill) pill.className = id === sub ? 'btn btn-primary btn-sm' : 'btn btn-sm';
    });
    if (typeof announceQBotSubpage === 'function') announceQBotSubpage();
    saveState();
  };

  window.toggleRobRead = function (id) {
    state.robRead[id] = !state.robRead[id];
    if (state.robRead[id]) showToast('Modality card marked reviewed');
    renderRoboticsTab();
    saveState();
  };

  window.copySqlSnippet = function (idx) {
    copyText(DATA.sqlPythonSnippets[idx].code, `${DATA.sqlPythonSnippets[idx].badge} copied`);
  };

  window.answerRobRca = function (id, idx) {
    state.robRca[id] = idx;
    const sc = DATA.rcaScenarios.find(s => s.id === id);
    if (sc && idx === sc.correct) {
      spawnCartoonBurst();
      showToast('★ Root cause diagnosed accurately!');
    }
    renderRoboticsTab();
    saveState();
  };

  window.toggleStarOpen = function (idx) {
    state.robStarOpen[idx] = !state.robStarOpen[idx];
    renderRoboticsTab();
  };

  window.toggleStarDone = function (idx) {
    state.robStarDone[idx] = !state.robStarDone[idx];
    if (state.robStarDone[idx]) showToast('STAR answer marked practiced');
    renderRoboticsTab();
    saveState();
  };

  function renderRoboticsTab() {
    const tWrap = document.getElementById('rob-view-types');
    if (tWrap) {
      tWrap.innerHTML = DATA.roboticsTypes.map(item => {
        const done = !!state.robRead[item.id];
        return `
          <div class="card stack-sm">
            <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;">
              <div>
                <span class="badge badge-brand">${escapeHtml(item.tag)}</span>
                <h3 style="font-size:15px;margin-top:5px;">${escapeHtml(item.title)}</h3>
              </div>
              <button class="btn btn-sm ${done ? 'btn-primary' : ''}" onclick="toggleRobRead('${item.id}')">
                ${done ? '✓ Reviewed' : 'Mark Read'}
              </button>
            </div>
            <p style="font-size:13px;color:var(--text-secondary);">${escapeHtml(item.what)}</p>
            <details class="minimal-details" open>
              <summary>
                <span style="color:var(--warning);font-weight:600;">⚠ What Goes Wrong (QA Edge Cases)</span>
                <span class="chevron">▾</span>
              </summary>
              <div class="details-body stack-xs">
                ${item.edges.map(e => `<div style="font-size:12.5px;color:var(--text-secondary);">• ${escapeHtml(e)}</div>`).join('')}
                <div class="bridge-callout" style="margin-top:8px;">${escapeHtml(item.bridge)}</div>
              </div>
            </details>
          </div>
        `;
      }).join('');
    }

    const sqlWrap = document.getElementById('rob-view-sql');
    if (sqlWrap) {
      sqlWrap.innerHTML = DATA.sqlPythonSnippets.map((s, idx) => `
        <div class="card stack-sm">
          <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap;">
            <div>
              <span class="badge badge-brand">${escapeHtml(s.badge)}</span>
              <h3 style="font-size:15px;margin-top:5px;">${escapeHtml(s.title)}</h3>
            </div>
            <button class="btn btn-sm" onclick="copySqlSnippet(${idx})">Copy Code</button>
          </div>
          <p style="font-size:13px;color:var(--text-secondary);">${escapeHtml(s.why)}</p>
          <pre class="code-surface"><code>${escapeHtml(s.code)}</code></pre>
        </div>
      `).join('');
    }

    const rcaWrap = document.getElementById('rob-rca-list');
    if (rcaWrap) {
      rcaWrap.innerHTML = DATA.rcaScenarios.map(sc => {
        const chosen = state.robRca[sc.id];
        const done = chosen !== undefined;
        const optsHtml = sc.options.map((opt, idx) => {
          let cls = '';
          if (done) {
            if (idx === sc.correct) cls = 'correct';
            else if (idx === chosen) cls = 'wrong';
          }
          return `
            <button class="option-btn ${cls}" onclick="answerRobRca('${sc.id}', ${idx})">
              <span class="option-key">${['A', 'B', 'C'][idx]}</span>
              <span>${escapeHtml(opt)}</span>
            </button>
          `;
        }).join('');
        return `
          <div class="card stack-sm">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <h3 style="font-size:15px;">${escapeHtml(sc.title)}</h3>
              ${done ? `<span class="badge ${chosen === sc.correct ? 'badge-success' : 'badge-danger'}">${chosen === sc.correct ? '✓ Spot On' : '✗ Review Diagnosis'}</span>` : ''}
            </div>
            <p style="font-size:13px;color:var(--text-secondary);">${escapeHtml(sc.prompt)}</p>
            <div class="stack-xs">${optsHtml}</div>
            ${done ? `<div class="card-subtle" style="font-size:12.5px;"><strong>Root-Cause Ruling:</strong> ${escapeHtml(sc.explain)}</div>` : ''}
          </div>
        `;
      }).join('');
    }

    const starWrap = document.getElementById('rob-view-star');
    if (starWrap) {
      starWrap.innerHTML = DATA.starBank.map((item, idx) => {
        const done = !!state.robStarDone[idx];
        const open = !!state.robStarOpen[idx];
        return `
          <div class="card stack-sm">
            <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;">
              <h3 style="font-size:15px;line-height:1.4;">${escapeHtml(item.q)}</h3>
              <button class="btn btn-sm ${done ? 'btn-primary' : ''}" onclick="toggleStarDone(${idx})">
                ${done ? '✓ Practiced' : 'Mark Practiced'}
              </button>
            </div>
            <div style="font-size:12.5px;color:var(--brand);font-weight:500;">Target Angle: ${escapeHtml(item.angle)}</div>
            <div>
              <button class="btn btn-sm" onclick="toggleStarOpen(${idx})">
                ${open ? 'Hide STAR Sample Answer' : 'Reveal STAR Sample Answer'}
              </button>
            </div>
            <div class="star-panel ${open ? 'open' : ''} stack-xs">
              <div class="card-subtle" style="font-size:13px;"><strong class="mono" style="color:var(--brand);">[Situation]</strong> ${escapeHtml(item.s)}</div>
              <div class="card-subtle" style="font-size:13px;"><strong class="mono" style="color:var(--brand);">[Task]</strong> ${escapeHtml(item.t)}</div>
              <div class="card-subtle" style="font-size:13px;"><strong class="mono" style="color:var(--brand);">[Action]</strong> ${escapeHtml(item.a)}</div>
              <div class="card-subtle" style="font-size:13px;"><strong class="mono" style="color:var(--success);">[Result]</strong> ${escapeHtml(item.r)}</div>
            </div>
          </div>
        `;
      }).join('');
    }
  }

  // =====================================================
  // 6C. ROUND 2 CLIENT INTERVIEW & VIDEO QA SIMULATOR
  // =====================================================
  let r2Playing = false;
  let r2Time = 0;
  let r2LastTs = null;
  let r2Raf = null;

  window.switchR2Sub = function (sub) {
    if (sub !== 'video') r2Pause();
    if (sub !== 'cases' && typeof csPauseAll === 'function') csPauseAll();
    state.r2Sub = sub;
    ['video', 'cases', 'drills', 'prep'].forEach(id => {
      const p = document.getElementById('r2-view-' + id);
      if (p) p.style.display = id === sub ? 'block' : 'none';
      const btn = document.getElementById('r2-pill-' + id);
      if (btn) btn.className = id === sub ? 'btn btn-primary btn-sm' : 'btn btn-sm';
    });
    if (typeof announceQBotSubpage === 'function') announceQBotSubpage();
    saveState();
  };

  window.r2SelectCase = function (idx) {
    r2Pause();
    state.r2Case = idx;
    r2Time = 0;
    renderR2CasePills();
    r2SyncForm();
    r2DrawFrame(0);
    r2UpdatePlayerBar();
  };

  window.r2TogglePlay = function () {
    if (r2Playing) {
      r2Pause();
    } else {
      if (r2Time >= 12) r2Time = 0;
      r2Playing = true;
      r2LastTs = performance.now();
      const btn = document.getElementById('r2-play-btn');
      if (btn) btn.textContent = '❚❚ Pause';
      r2Raf = requestAnimationFrame(r2Tick);
    }
  };

  function r2Pause() {
    r2Playing = false;
    if (r2Raf) cancelAnimationFrame(r2Raf);
    const btn = document.getElementById('r2-play-btn');
    if (btn) btn.textContent = '▶ Play';
  }

  window.r2Replay = function () {
    r2Pause();
    r2Time = 0;
    r2DrawFrame(0);
    r2UpdatePlayerBar();
    r2TogglePlay();
  };

  window.r2Step = function (delta) {
    r2Pause();
    const c = state.r2Case;
    const cap = state.r2Unlocked[c] ? 12 : Math.min(12, (state.r2MaxWatched[c] || 0) + 1.5);
    r2Time = Math.max(0, Math.min(cap, r2Time + delta));
    r2RecordWatch(r2Time);
    r2DrawFrame(r2Time);
    r2UpdatePlayerBar();
  };

  window.r2Scrub = function (e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const target = ratio * 12;
    const c = state.r2Case;
    if (!state.r2Unlocked[c] && target > (state.r2MaxWatched[c] || 0) + 0.5) {
      showToast('Watch the clip through before skipping ahead');
      return;
    }
    r2Time = target;
    r2DrawFrame(r2Time);
    r2UpdatePlayerBar();
  };

  function r2RecordWatch(t) {
    const c = state.r2Case;
    if (t > (state.r2MaxWatched[c] || 0)) state.r2MaxWatched[c] = t;
    if (t >= 11.4 && !state.r2Unlocked[c]) {
      state.r2Unlocked[c] = true;
      r2SyncUnlockUI();
      saveState();
    }
  }

  function r2Tick(now) {
    if (!r2Playing) return;
    const dt = Math.min(0.1, (now - r2LastTs) / 1000);
    r2LastTs = now;
    r2Time = Math.min(12, r2Time + dt);
    r2RecordWatch(r2Time);
    r2DrawFrame(r2Time);
    r2UpdatePlayerBar();
    if (r2Time >= 12) r2Pause();
    else r2Raf = requestAnimationFrame(r2Tick);
  }

  function r2UpdatePlayerBar() {
    const fill = document.getElementById('r2-bar-fill');
    if (fill) fill.style.width = ((r2Time / 12) * 100).toFixed(1) + '%';
    const lbl = document.getElementById('r2-time-lbl');
    if (lbl) lbl.textContent = `0:${r2Time.toFixed(1).padStart(4, '0')} / 0:12.0`;
  }

  function r2DrawBox(ctx, x, y, w, h, color, label) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = color;
    ctx.font = 'bold 12px monospace';
    const tw = ctx.measureText(label).width + 12;
    ctx.fillRect(x - 1, y - 20, tw, 20);
    ctx.fillStyle = '#04101f';
    ctx.fillText(label, x + 5, y - 6);
    ctx.restore();
  }

  function r2DrawRobot(ctx, x, y, t) {
    const bob = Math.sin((t || 0) * 10) * 1.5;
    // Cartoon AMR body with thick dark-brown outline & friendly eyes
    ctx.save();
    ctx.fillStyle = '#f59e0b';
    ctx.strokeStyle = '#0c0603';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x, y + 10 + bob, 88, 32, 9) : ctx.rect(x, y + 10 + bob, 88, 32);
    ctx.fill(); ctx.stroke();
    // Cute turret head
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x + 18, y - 2 + bob, 52, 15, 6) : ctx.rect(x + 18, y - 2 + bob, 52, 15);
    ctx.fill(); ctx.stroke();
    // Antenna bulb
    ctx.beginPath(); ctx.moveTo(x + 44, y - 2 + bob); ctx.lineTo(x + 44, y - 10 + bob); ctx.stroke();
    ctx.fillStyle = '#34d399';
    ctx.beginPath(); ctx.arc(x + 44, y - 11 + bob, 3.5, 0, Math.PI * 2); ctx.fill();
    // Cartoon eyes on chassis
    ctx.fillStyle = '#0c0603';
    ctx.beginPath(); ctx.arc(x + 68, y + 23 + bob, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(x + 69, y + 22 + bob, 1.3, 0, Math.PI * 2); ctx.fill();
    // Spinning wheels
    ctx.fillStyle = '#1c1008';
    ctx.beginPath(); ctx.arc(x + 20, y + 44, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 68, y + 44, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.arc(x + 20, y + 44, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 68, y + 44, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function r2DrawPerson(ctx, x, y, alpha, t) {
    const swing = Math.sin((t || 0) * 9) * 7;
    ctx.save();
    ctx.globalAlpha = alpha !== undefined ? alpha : 1;
    ctx.strokeStyle = '#0c0603';
    ctx.lineWidth = 2;
    // Cartoon face & safety hard-hat
    ctx.fillStyle = '#fde68a';
    ctx.beginPath(); ctx.arc(x + 18, y + 13, 9.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.arc(x + 18, y + 10, 10.5, Math.PI, 0); ctx.fill(); ctx.stroke();
    ctx.fillRect(x + 6, y + 9, 25, 3);
    // High-vis vest torso
    ctx.fillStyle = '#fb923c';
    ctx.fillRect(x + 7, y + 24, 22, 31);
    ctx.strokeRect(x + 7, y + 24, 22, 31);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(x + 7, y + 36, 22, 5);
    // Animated walking cartoon legs
    ctx.strokeStyle = '#fdf4ea';
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 14, y + 56); ctx.lineTo(x + 14 - swing, y + 82);
    ctx.moveTo(x + 22, y + 56); ctx.lineTo(x + 22 + swing, y + 82);
    ctx.stroke();
    ctx.restore();
  }

  function r2DrawForklift(ctx, x, y, t) {
    const puff = ((t || 0) * 28) % 18;
    ctx.save();
    // Cute cartoon exhaust puff
    ctx.fillStyle = 'rgba(253, 244, 234, 0.35)';
    ctx.beginPath(); ctx.arc(x - 6 - puff * 0.6, y + 18 - puff * 0.5, 5 + puff * 0.25, 0, Math.PI * 2); ctx.fill();
    // Body
    ctx.fillStyle = '#f97316';
    ctx.strokeStyle = '#0c0603';
    ctx.lineWidth = 2.5;
    ctx.fillRect(x, y + 24, 82, 40);
    ctx.strokeRect(x, y + 24, 82, 40);
    ctx.strokeStyle = '#dec3aa';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 12, y + 2, 52, 24);
    ctx.fillStyle = '#d6d3d1';
    ctx.fillRect(x + 82, y - 4, 7, 68);
    ctx.fillRect(x + 89, y + 58, 23, 5);
    ctx.fillStyle = '#1c1008';
    ctx.strokeStyle = '#0c0603';
    ctx.beginPath(); ctx.arc(x + 20, y + 66, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 66, y + 66, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function r2DrawFrame(t) {
    const cv = document.getElementById('r2-canvas');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const c = state.r2Case;
    const p = t / 12;

    // Warm Dark-Cocoa Cartoon Warehouse Backdrop
    ctx.fillStyle = '#21130b';
    ctx.fillRect(0, 0, 720, 215);
    ctx.fillStyle = '#2e1b10';
    ctx.fillRect(0, 215, 720, 190);

    ctx.strokeStyle = 'rgba(251, 191, 36, 0.42)';
    ctx.setLineDash([16, 12]);
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, 265); ctx.lineTo(720, 265); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 365); ctx.lineTo(720, 365); ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#120a05';
    ctx.fillRect(650, 105, 58, 110);
    ctx.strokeStyle = '#6b442e';
    ctx.strokeRect(650, 105, 58, 110);

    ctx.fillStyle = 'rgba(18, 10, 5, 0.85)';
    ctx.fillRect(12, 12, 250, 28);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(`CAM_0${c + 1} • T = 0:${t.toFixed(1).padStart(4, '0')}s`, 20, 30);

    if (c === 0) {
      const rx = 60 + p * 520, ry = 278;
      ctx.fillStyle = 'rgba(8, 4, 2, 0.72)';
      ctx.beginPath(); ctx.ellipse(rx + 68, ry + 54, 62, 12, 0, 0, Math.PI * 2); ctx.fill();
      r2DrawRobot(ctx, rx, ry, t);
      r2DrawBox(ctx, rx - 1, ry - 14, 90, 68, '#34d399', 'Track #1 · Robot_AMR');
    } else if (c === 1) {
      const wx = 70 + p * 540, wy = 232;
      r2DrawPerson(ctx, wx, wy, 1, t);
      ctx.fillStyle = '#4a2f20';
      ctx.fillRect(325, 40, 70, 315);
      ctx.strokeStyle = '#8c5a3c';
      ctx.strokeRect(325, 40, 70, 315);
      ctx.fillStyle = '#fdf4ea';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('PILLAR', 341, 195);
      const visL = wx < 325 ? wx : Math.max(wx, 395);
      const visR = (wx + 36) > 395 ? (wx + 36) : Math.min(wx + 36, 325);
      if (visR - visL > 6) {
        const lbl = t < 5.8 ? 'Track #1 · Person' : 'Track #2 · Person';
        r2DrawBox(ctx, visL - 1, wy - 1, (visR - visL) + 2, 86, t < 5.8 ? '#34d399' : '#fbbf24', lbl);
      }
    } else if (c === 2) {
      ctx.fillStyle = 'rgba(254, 243, 199, 0.06)';
      ctx.beginPath(); ctx.moveTo(320, 0); ctx.lineTo(680, 0); ctx.lineTo(720, 405); ctx.lineTo(280, 405); ctx.fill();
      const fx = 55 + p * 450, fy = 250;
      const loose = t >= 5.2;
      if (loose) {
        ctx.fillStyle = 'rgba(8, 4, 2, 0.82)';
        ctx.fillRect(fx + 20, fy + 64, 148, 20);
      }
      r2DrawForklift(ctx, fx, fy, t);
      r2DrawBox(ctx, fx - 1, fy - 5, loose ? 170 : 114, loose ? 90 : 78, '#fbbf24', 'Track #1 · Forklift');
    } else if (c === 3) {
      const rx = 50 + p * 470, ry = 286;
      r2DrawRobot(ctx, rx, ry, t);
      r2DrawBox(ctx, rx - 1, ry - 14, 90, 68, '#34d399', 'Track #1 · Robot_AMR');
      if (t >= 7.5) {
        const sp = (t - 7.5) / 4.5;
        r2DrawPerson(ctx, 655 - sp * 175, 186 + sp * 32, 1, t);
      }
    } else if (c === 4) {
      ctx.fillStyle = '#150c07';
      ctx.fillRect(190, 62, 340, 128);
      ctx.strokeStyle = '#784d33'; ctx.lineWidth = 2.5;
      ctx.strokeRect(190, 62, 340, 128);
      ctx.fillStyle = '#dfc4aa'; ctx.font = 'bold 11px sans-serif';
      ctx.fillText('OBSERVATION GLASS PARTITION', 204, 80);
      const px = 80 + p * 520, py = 236;
      if (px > 195 && px < 495) {
        r2DrawPerson(ctx, px, 98, 0.34, t);
        r2DrawBox(ctx, px - 1, 97, 38, 86, '#fb7185', 'Track #2 · Person');
      }
      r2DrawPerson(ctx, px, py, 1, t);
      r2DrawBox(ctx, px - 1, py - 1, 38, 86, '#34d399', 'Track #1 · Person');
    } else if (c === 5) {
      // HARD CASE 6: Multi-Defect (Shadow Bleed starting 0:02.5 + Missed late Person at 0:08.0)
      ctx.fillStyle = 'rgba(254, 243, 199, 0.08)';
      ctx.beginPath(); ctx.moveTo(220, 0); ctx.lineTo(540, 0); ctx.lineTo(620, 405); ctx.lineTo(150, 405); ctx.fill();
      const rx = 55 + p * 450, ry = 282;
      const bleed = t >= 2.5;
      ctx.fillStyle = 'rgba(8, 4, 2, 0.8)';
      ctx.fillRect(rx + 28, ry + 42, bleed ? 112 : 66, 16);
      r2DrawRobot(ctx, rx, ry, t);
      r2DrawBox(ctx, rx - 1, ry - 14, bleed ? 142 : 90, 72, bleed ? '#fbbf24' : '#34d399', 'Track #1 · Robot_AMR');
      if (t >= 8.0) {
        const sp = (t - 8.0) / 4.0;
        r2DrawPerson(ctx, 650 - sp * 165, 190 + sp * 28, 1, t);
      }
      ctx.fillStyle = 'rgba(251, 146, 60, 0.9)';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('HARD MODE • CHECK WHOLE CLIP', 512, 30);
    } else if (c === 6) {
      // HARD CASE 7: Low-Light + Headlight Glare + Motion Blur Drop & Track ID Switch
      ctx.fillStyle = 'rgba(10, 6, 3, 0.42)';
      ctx.fillRect(0, 0, 720, 405);
      const glare = t >= 4.4 && t <= 7.0;
      const fx = 60 + p * 485, fy = 248;
      if (glare) {
        const grd = ctx.createRadialGradient(fx + 95, fy + 25, 10, fx + 95, fy + 25, 180);
        grd.addColorStop(0, 'rgba(254, 243, 199, 0.72)');
        grd.addColorStop(1, 'rgba(254, 243, 199, 0)');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, 720, 405);
        // Motion blur ghost trails
        ctx.save(); ctx.globalAlpha = 0.28;
        r2DrawForklift(ctx, fx - 18, fy, t);
        r2DrawForklift(ctx, fx - 9, fy, t);
        ctx.restore();
      }
      r2DrawForklift(ctx, fx, fy, t);
      if (t < 4.8) {
        r2DrawBox(ctx, fx - 1, fy - 5, 114, 78, '#34d399', 'Track #1 · Forklift');
      } else if (t >= 6.6) {
        r2DrawBox(ctx, fx - 1, fy - 5, 114, 78, '#fb7185', 'Track #2 · Forklift');
      }
      ctx.fillStyle = 'rgba(251, 146, 60, 0.9)';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('HARD MODE • LOW LIGHT / BLUR', 512, 30);
    } else if (c === 7) {
      // HARD CASE 8: Overlapping Foreground Workers (OK!) + Tiny <25x25px Background Figure (FP!)
      const p1x = 140 + p * 300;
      const p2x = 340 - p * 120;
      r2DrawPerson(ctx, p2x, 228, 1, t);
      r2DrawPerson(ctx, p1x, 238, 1, t);
      r2DrawBox(ctx, p2x - 1, 227, 38, 86, '#34d399', 'Track #2 · Person');
      r2DrawBox(ctx, p1x - 1, 237, 38, 86, '#34d399', 'Track #1 · Person');
      // Distant tiny figure (<25x25px -> ~18x20px)
      ctx.fillStyle = '#dec3aa';
      ctx.beginPath(); ctx.arc(602, 166, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(598, 170, 8, 12);
      if (t >= 3.0) {
        r2DrawBox(ctx, 593, 162, 18, 22, '#fb7185', 'Track #3 (18×20)');
      }
      ctx.fillStyle = 'rgba(251, 146, 60, 0.9)';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('HARD MODE • MIN SIZE 25×25px', 510, 30);
    }
  }

  function renderR2CasePills() {
    const wrap = document.getElementById('r2-case-pills');
    if (!wrap) return;
    wrap.innerHTML = DATA.round2Videos.map((v, idx) => {
      const active = idx === state.r2Case;
      const sub = !!state.r2Submitted[idx];
      const ok = state.r2Verdicts[idx] === v.expected;
      const mark = sub ? (ok ? ' ✓' : ' ✗') : '';
      return `<button class="btn btn-sm ${active ? 'btn-primary' : ''}" onclick="r2SelectCase(${idx})">${v.label}${mark}</button>`;
    }).join('');
  }

  function r2SyncUnlockUI() {
    const c = state.r2Case;
    const un = !!state.r2Unlocked[c];
    const b = document.getElementById('r2-lock-badge');
    const btn = document.getElementById('r2-submit-btn');
    if (!b || !btn) return;
    if (un) {
      b.className = 'badge badge-success';
      b.textContent = '✓ Full 0:12 watched — Unlocked';
      btn.disabled = false;
      btn.textContent = 'Submit & Reveal Model Answer';
    } else {
      b.className = 'badge badge-warning';
      b.textContent = '🔒 Watch full 0:12 to unlock';
      btn.disabled = true;
      btn.textContent = 'Watch Full Video (0:12) to Unlock Submit';
    }
  }

  window.r2PickVerdict = function (v) {
    const c = state.r2Case;
    state.r2Verdicts[c] = v;
    document.getElementById('r2-inp-yes').checked = v === 'Yes';
    document.getElementById('r2-inp-no').checked = v === 'No';
    document.getElementById('r2-yes-card').className = 'r2-radio-card' + (v === 'Yes' ? ' yes-on' : '');
    document.getElementById('r2-no-card').className = 'r2-radio-card' + (v === 'No' ? ' no-on' : '');
    saveState();
  };

  window.r2UpdateRubric = function () {
    const c = state.r2Case;
    const val = document.getElementById('r2-just-input').value;
    state.r2Justs[c] = val;
    const hasRule = /(§|1\.[123]|guideline|spec|rule|tight|shadow|track|id|occlu|reflect|miss|size)/i.test(val);
    const hasTime = /(0:\d\d|\d+(\.\d+)?\s*s|frame|mid|pillar|door|start|end)/i.test(val);
    const hasFix = /(fix|crop|delete|remove|reassign|add|box|change|keep|adjust|label)/i.test(val);

    const cr = document.getElementById('r2-chip-rule');
    const ct = document.getElementById('r2-chip-time');
    const cf = document.getElementById('r2-chip-fix');
    if (cr) { cr.className = 'badge ' + (hasRule ? 'badge-success' : ''); cr.textContent = (hasRule ? '✓ ' : '○ ') + 'Guideline §'; }
    if (ct) { ct.className = 'badge ' + (hasTime ? 'badge-success' : ''); ct.textContent = (hasTime ? '✓ ' : '○ ') + 'Timestamp'; }
    if (cf) { cf.className = 'badge ' + (hasFix ? 'badge-success' : ''); cf.textContent = (hasFix ? '✓ ' : '○ ') + 'Actionable Fix'; }
  };

  function r2SyncForm() {
    const c = state.r2Case;
    const item = DATA.round2Videos[c];
    const title = document.getElementById('r2-case-title');
    if (title) {
      title.innerHTML = `Video Case ${c + 1} of ${DATA.round2Videos.length}` + (item && item.hard ? ` <span class="badge badge-danger" style="margin-left:6px;vertical-align:middle;">🔥 HARD</span>` : '');
    }
    const v = state.r2Verdicts[c] || '';
    document.getElementById('r2-inp-yes').checked = v === 'Yes';
    document.getElementById('r2-inp-no').checked = v === 'No';
    document.getElementById('r2-yes-card').className = 'r2-radio-card' + (v === 'Yes' ? ' yes-on' : '');
    document.getElementById('r2-no-card').className = 'r2-radio-card' + (v === 'No' ? ' no-on' : '');
    document.getElementById('r2-just-input').value = state.r2Justs[c] || '';
    r2UpdateRubric();
    r2SyncUnlockUI();
    r2RenderFeedback();
  }

  window.r2SubmitCase = function () {
    const c = state.r2Case;
    if (!state.r2Unlocked[c]) return;
    const v = state.r2Verdicts[c];
    if (!v) { showToast('Select Yes or No first'); return; }
    const txt = (state.r2Justs[c] || '').trim();
    if (v === 'No' && txt.length < 12) {
      showToast('Write a justification citing rule + timestamp first');
      document.getElementById('r2-just-input').focus();
      return;
    }
    state.r2Submitted[c] = true;
    if (v === DATA.round2Videos[c].expected) {
      spawnCartoonBurst();
      qbotCelebrate(`★ Video Case ${c + 1} nailed!`);
      showToast(`★ Case ${c + 1} graded accurately!`);
    } else {
      qbotEncourage(`Compare yours with the Client Model Answer!`);
    }
    renderR2CasePills();
    r2RenderFeedback();
    saveState();
  };

  function r2RenderFeedback() {
    const c = state.r2Case;
    const box = document.getElementById('r2-feedback-box');
    if (!box) return;
    if (!state.r2Submitted[c]) { box.style.display = 'none'; return; }
    const item = DATA.round2Videos[c];
    const ok = state.r2Verdicts[c] === item.expected;
    box.style.display = 'block';
    box.innerHTML = `
      <div style="font-weight:700;color:${ok ? 'var(--success)' : 'var(--danger)'};">
        ${ok ? '✓ Accurate Verdict' : `✗ Expected "${item.expected}"`} — ${escapeHtml(item.ruleSummary)}
      </div>
      <div><strong>Model Client Justification:</strong> ${escapeHtml(item.modelAnswer)}</div>
      <div style="font-size:12px;color:var(--warning);"><strong>Coach Tip:</strong> ${escapeHtml(item.tip)}</div>
    `;
  }

  window.toggleR2DrillOpen = function (idx) {
    state.r2DrillsOpen[idx] = !state.r2DrillsOpen[idx];
    renderRound2Tab();
  };

  window.toggleR2DrillDone = function (idx) {
    state.r2DrillsDone[idx] = !state.r2DrillsDone[idx];
    if (state.r2DrillsDone[idx]) showToast('3-Key-Points answer practiced');
    renderRound2Tab();
    saveState();
  };

  window.toggleR2Check = function (idx) {
    state.r2Checks[idx] = !state.r2Checks[idx];
    renderRound2Tab();
    saveState();
  };

  window.copyR2Phrase = function (idx) {
    copyText(DATA.round2Phrases[idx].text, 'Clarifying phrase copied');
  };

  // =====================================================
  // INTERACTIVE WORKED CASE STUDY CANVAS SIMULATORS
  // =====================================================
  const csSim = {
    cs1: { dur: 12, t: 8.6, playing: false, fix: false, raf: null, lastTs: 0, jumps: [1.0, 5.0, 9.2] },
    cs2: { dur: 10, t: 3.8, playing: false, fix: false, raf: null, lastTs: 0, jumps: [3.8, 8.2, 9.5] },
    cs3: { dur: 10, t: 4.0, playing: false, fix: false, raf: null, lastTs: 0, jumps: [2.0, 5.0, 8.0] },
    cs4: { dur: 10, t: 5.0, playing: false, fix: false, raf: null, lastTs: 0, jumps: [4.2, 7.0] }
  };

  function csPause(id) {
    const s = csSim[id];
    if (!s) return;
    s.playing = false;
    if (s.raf) cancelAnimationFrame(s.raf);
    s.raf = null;
    const btn = document.getElementById('cs-play-' + id);
    if (btn) btn.textContent = '▶ Play';
  }

  function csPauseAll() {
    Object.keys(csSim).forEach(csPause);
  }

  function csUpdateBar(id) {
    const s = csSim[id];
    const fill = document.getElementById('cs-fill-' + id);
    const lbl = document.getElementById('cs-time-' + id);
    if (fill) fill.style.width = ((s.t / s.dur) * 100).toFixed(1) + '%';
    if (lbl) lbl.textContent = `0:${s.t.toFixed(1).padStart(4, '0')} / 0:${String(s.dur).padStart(2, '0')}.0`;
  }

  window.csTogglePlay = function (id) {
    const s = csSim[id];
    if (!s) return;
    if (s.playing) {
      csPause(id);
      return;
    }
    if (s.t >= s.dur) s.t = 0;
    s.playing = true;
    s.lastTs = performance.now();
    const btn = document.getElementById('cs-play-' + id);
    if (btn) btn.textContent = '❚❚ Pause';
    function tick(now) {
      if (!s.playing) return;
      const dt = Math.min(0.1, (now - s.lastTs) / 1000);
      s.lastTs = now;
      s.t = Math.min(s.dur, s.t + dt);
      csDrawFrame(id, s.t);
      csUpdateBar(id);
      if (s.t >= s.dur) csPause(id);
      else s.raf = requestAnimationFrame(tick);
    }
    s.raf = requestAnimationFrame(tick);
  };

  window.csReplay = function (id) {
    csPause(id);
    csSim[id].t = 0;
    csDrawFrame(id, 0);
    csUpdateBar(id);
    csTogglePlay(id);
  };

  window.csScrub = function (id, e) {
    const s = csSim[id];
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    s.t = ratio * s.dur;
    csDrawFrame(id, s.t);
    csUpdateBar(id);
  };

  window.csJump = function (id, sec) {
    const s = csSim[id];
    if (!s) return;
    csPause(id);
    s.t = Math.max(0, Math.min(s.dur, sec));
    csDrawFrame(id, s.t);
    csUpdateBar(id);
    const cv = document.getElementById('cs-canvas-' + id);
    if (cv) cv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  window.csToggleFix = function (id, showFix) {
    const s = csSim[id];
    if (!s) return;
    s.fix = showFix !== undefined ? showFix : !s.fix;
    const bL1 = document.getElementById('cs-mode-l1-' + id);
    const bFix = document.getElementById('cs-mode-fix-' + id);
    if (bL1) bL1.className = s.fix ? 'btn btn-sm' : 'btn btn-primary btn-sm';
    if (bFix) bFix.className = s.fix ? 'btn btn-primary btn-sm' : 'btn btn-sm';
    const note = document.getElementById('cs-mode-badge-' + id);
    if (note) {
      note.className = s.fix ? 'badge badge-success mono' : 'badge badge-danger mono';
      note.textContent = s.fix ? '✓ QA ANSWER SCHEME (FIXED)' : '⚠ L1 SUBMISSION (DEFECTS)';
    }
    csDrawFrame(id, s.t);
    spawnCartoonBurst();
  };

  function csDrawFrame(id, t) {
    const cv = document.getElementById('cs-canvas-' + id);
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const fix = csSim[id].fix;
    const W = 720, H = 340;
    ctx.clearRect(0, 0, W, H);

    // CS-01: Warehouse Double-Trap (Shadow Bleed + Late Doorway Entry)
    if (id === 'cs1') {
      const p = t / 12;
      ctx.fillStyle = '#21130b'; ctx.fillRect(0, 0, W, 175);
      ctx.fillStyle = '#2e1b10'; ctx.fillRect(0, 175, W, 165);
      // Skylight beam
      ctx.fillStyle = 'rgba(254, 243, 199, 0.08)';
      ctx.beginPath(); ctx.moveTo(210, 0); ctx.lineTo(520, 0); ctx.lineTo(600, H); ctx.lineTo(140, H); ctx.fill();
      // Right Doorway
      ctx.fillStyle = '#120a05'; ctx.fillRect(646, 95, 58, 108);
      ctx.strokeStyle = '#784d33'; ctx.lineWidth = 2; ctx.strokeRect(646, 95, 58, 108);
      ctx.fillStyle = '#dfc4aa'; ctx.font = 'bold 10px monospace'; ctx.fillText('DOOR', 661, 89);

      const rx = 50 + p * 430, ry = 228;
      const bleed = t >= 2.5;
      // Floor shadow
      ctx.fillStyle = 'rgba(8, 4, 2, 0.8)';
      ctx.fillRect(rx + 28, ry + 42, bleed ? 112 : 64, 16);
      r2DrawRobot(ctx, rx, ry, t);
      if (fix) {
        r2DrawBox(ctx, rx - 1, ry - 14, 90, 68, '#34d399', '✓ Track #1 · Tight (No Shadow)');
      } else {
        r2DrawBox(ctx, rx - 1, ry - 14, bleed ? 142 : 90, bleed ? 72 : 68, bleed ? '#fbbf24' : '#34d399', bleed ? '⚠ Track #1 (Shadow Bleed!)' : 'Track #1 · Robot_AMR');
      }

      if (t >= 8.0) {
        const sp = (t - 8.0) / 4.0;
        const px = 648 - sp * 150, py = 148 + sp * 28;
        r2DrawPerson(ctx, px, py, 1, t);
        if (fix) {
          r2DrawBox(ctx, px - 1, py - 1, 38, 86, '#34d399', '✓ Track #2 · Person Added');
        } else {
          ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 2.5;
          ctx.strokeRect(px - 2, py - 2, 40, 88); ctx.restore();
          ctx.fillStyle = '#fb7185'; ctx.font = 'bold 11px monospace';
          ctx.fillText('⚠ MISSED (FN §1.1)!', px - 42, py - 10);
        }
      }
      ctx.fillStyle = 'rgba(18,10,5,0.86)'; ctx.fillRect(12, 12, 275, 26);
      ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 12px monospace';
      ctx.fillText(`CS-01 · CAM_06 · 0:${t.toFixed(1).padStart(4, '0')}s`, 20, 29);
    }

    // CS-02: Nighttime Headlight Glare, Motion Blur & Truncation vs. Occlusion
    else if (id === 'cs2') {
      const p = t / 10;
      ctx.fillStyle = '#140c08'; ctx.fillRect(0, 0, W, 165);
      ctx.fillStyle = '#1f130c'; ctx.fillRect(0, 165, W, 175);
      // Rain streaks
      ctx.strokeStyle = 'rgba(223, 196, 170, 0.16)'; ctx.lineWidth = 1;
      for (let i = 0; i < 24; i++) {
        const rx = ((i * 53 + t * 180) % W);
        const ry = ((i * 37 + t * 240) % H);
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 8, ry + 18); ctx.stroke();
      }
      // Sedan + glare
      const sx = 80 + p * 440, sy = 206;
      const blur = t >= 3.2 && t <= 4.4;
      if (blur) {
        const grd = ctx.createRadialGradient(sx + 100, sy + 24, 8, sx + 100, sy + 24, 150);
        grd.addColorStop(0, 'rgba(254, 243, 199, 0.72)');
        grd.addColorStop(1, 'rgba(254, 243, 199, 0)');
        ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
        ctx.save(); ctx.globalAlpha = 0.3;
        ctx.fillStyle = '#d97706'; ctx.fillRect(sx - 22, sy, 108, 42);
        ctx.fillRect(sx - 10, sy, 108, 42);
        ctx.restore();
      }
      ctx.fillStyle = '#475569'; ctx.fillRect(sx, sy + 14, 112, 28);
      ctx.fillStyle = '#64748b'; ctx.fillRect(sx + 18, sy, 68, 16);
      ctx.fillStyle = '#0c0603';
      ctx.beginPath(); ctx.arc(sx + 24, sy + 42, 10, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(sx + 88, sy + 42, 10, 0, Math.PI * 2); ctx.fill();

      if (fix) {
        r2DrawBox(ctx, sx - 2, sy - 2, 116, 56, '#34d399', '✓ Track #4 · Kept Across Blur');
      } else {
        if (t < 3.2) r2DrawBox(ctx, sx - 2, sy - 2, 116, 56, '#34d399', 'Track #4 · Sedan');
        else if (blur) {
          ctx.fillStyle = '#fb7185'; ctx.font = 'bold 12px monospace';
          ctx.fillText('⚠ BOX DROPPED DURING BLUR!', sx - 18, sy - 10);
        } else r2DrawBox(ctx, sx - 2, sy - 2, 116, 56, '#fb7185', '⚠ Track #9 (ID Switch!)');
      }

      // Parked white van + Cyclist occlusion / truncation
      if (t >= 6.8) {
        // Van occluder
        ctx.fillStyle = '#e7e5e4'; ctx.fillRect(210, 148, 130, 82);
        ctx.fillStyle = '#334155'; ctx.fillRect(220, 158, 42, 24);
        ctx.fillStyle = '#1c1008'; ctx.font = 'bold 11px monospace'; ctx.fillText('PARKED VAN', 236, 208);

        let cx = 245, cy = 152, attrTxt = 'occluded=true';
        if (t >= 9.0) {
          cx = -10;
          attrTxt = fix ? '✓ truncated=true (Frame Edge)' : '⚠ truncated=false (WRONG!)';
          r2DrawPerson(ctx, cx, cy, 1, t);
          r2DrawBox(ctx, 2, cy - 2, 30, 84, fix ? '#34d399' : '#fb7185', attrTxt);
        } else {
          r2DrawPerson(ctx, cx, cy, 1, t);
          // Re-draw van lower front so cyclist looks behind it
          ctx.fillStyle = '#e7e5e4'; ctx.fillRect(210, 186, 130, 44);
          ctx.fillStyle = '#1c1008'; ctx.font = 'bold 10px monospace'; ctx.fillText('OCCLUDED BY VAN', 224, 212);
          r2DrawBox(ctx, cx - 2, cy - 2, 40, 38, '#34d399', '✓ occluded=true (PASS)');
        }
      }

      ctx.fillStyle = 'rgba(18,10,5,0.86)'; ctx.fillRect(12, 12, 285, 26);
      ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 12px monospace';
      ctx.fillText(`CS-02 · NIGHT/BLUR · 0:${t.toFixed(1).padStart(4, '0')}s`, 20, 29);
    }

    // CS-03: Side-by-side RGB Camera + 3D LiDAR BEV (Yaw Flip + Overlapping Workers)
    else if (id === 'cs3') {
      // Split panel background
      ctx.fillStyle = '#1f120b'; ctx.fillRect(0, 0, 358, H);
      ctx.fillStyle = '#120a05'; ctx.fillRect(362, 0, 358, H);
      ctx.strokeStyle = '#784d33'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(360, 0); ctx.lineTo(360, H); ctx.stroke();

      // Left: RGB Camera View — 2 Overlapping Workers
      ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 11px monospace';
      ctx.fillText('RGB 2D VIEW • OVERLAPPING WORKERS', 16, 26);
      const bob = Math.sin(t * 2.2) * 4;
      r2DrawPerson(ctx, 132 + bob, 142, 1, t);
      r2DrawPerson(ctx, 160 - bob, 152, 1, t);
      if (fix) {
        r2DrawBox(ctx, 130 + bob, 140, 38, 86, '#34d399', '✓ Track #1');
        r2DrawBox(ctx, 158 - bob, 150, 38, 86, '#38bdf8', '✓ Track #2');
      } else {
        r2DrawBox(ctx, 126, 138, 76, 102, '#fb7185', '⚠ MERGED (1 Box!)');
      }
      ctx.fillStyle = '#dfc4aa'; ctx.font = '11px sans-serif';
      ctx.fillText(fix ? 'Split into 2 separate Track IDs' : 'Never wrap 2 people in 1 group box', 88, 286);

      // Right: Top-Down View (Like a Drone) — Clear White Delivery Van + Front/Back Heading Arrow
      ctx.fillStyle = '#34d399'; ctx.font = 'bold 11px monospace';
      ctx.fillText('TOP-DOWN VIEW (LIKE A DRONE) • VAN DIRECTION', 376, 26);
      // Subtle Ground Grid
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.12)'; ctx.lineWidth = 1;
      for (let gx = 380; gx < 710; gx += 32) { ctx.beginPath(); ctx.moveTo(gx, 40); ctx.lineTo(gx, 320); ctx.stroke(); }
      for (let gy = 50; gy < 320; gy += 32) { ctx.beginPath(); ctx.moveTo(375, gy); ctx.lineTo(710, gy); ctx.stroke(); }

      // Loading Dock at top
      ctx.fillStyle = '#784d33'; ctx.fillRect(452, 42, 180, 22);
      ctx.fillStyle = '#fdf4ea'; ctx.font = 'bold 10px monospace';
      ctx.fillText('▲ LOADING DOCK (VAN FACES UP)', 460, 57);

      // --- Clearly recognizable top-down WHITE DELIVERY VAN ---
      const vx = 502, vy = 116, vw = 80, vh = 136;

      // Subtle glowing headlight beams pointing UP (front)
      const beam = ctx.createLinearGradient(0, vy - 28, 0, vy);
      beam.addColorStop(0, 'rgba(253, 224, 71, 0)');
      beam.addColorStop(1, 'rgba(253, 224, 71, 0.34)');
      ctx.fillStyle = beam;
      ctx.beginPath(); ctx.moveTo(vx + 6, vy); ctx.lineTo(vx - 6, vy - 28); ctx.lineTo(vx + 28, vy - 28); ctx.lineTo(vx + 22, vy); ctx.fill();
      ctx.beginPath(); ctx.moveTo(vx + vw - 22, vy); ctx.lineTo(vx + vw - 28, vy - 28); ctx.lineTo(vx + vw + 6, vy - 28); ctx.lineTo(vx + vw - 6, vy); ctx.fill();

      // 4 black tires peeking out on left & right
      ctx.fillStyle = '#0c0603';
      ctx.fillRect(vx - 6, vy + 22, 7, 24);
      ctx.fillRect(vx + vw - 1, vy + 22, 7, 24);
      ctx.fillRect(vx - 6, vy + 94, 7, 24);
      ctx.fillRect(vx + vw - 1, vy + 94, 7, 24);

      // Side mirrors (front cab sides)
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(vx - 11, vy + 36, 11, 6);
      ctx.fillRect(vx + vw, vy + 36, 11, 6);

      // White van main body + rounded front hood
      ctx.fillStyle = '#f1f5f9';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(vx, vy, vw, vh, [18, 18, 8, 8]);
      ctx.fill();
      ctx.stroke();

      // Front hood seam & yellow headlights
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(vx + 6, vy + 6, vw - 12, 16);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(vx + 6, vy + 2, 18, 6);
      ctx.fillRect(vx + vw - 24, vy + 2, 18, 6);

      // Front blue windshield
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.roundRect(vx + 9, vy + 24, vw - 18, 19, 4);
      ctx.fill();

      // Roof separation line (cab vs cargo box) + subtle roof ribs
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(vx + 4, vy + 54); ctx.lineTo(vx + vw - 4, vy + 54); ctx.stroke();
      ctx.fillStyle = '#64748b'; ctx.font = 'bold 9px sans-serif';
      ctx.fillText('DELIVERY', vx + 18, vy + 86);
      ctx.fillText('VAN', vx + 29, vy + 98);

      // Rear red brake lights (BACK end at bottom!)
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(vx + 6, vy + vh - 6, 18, 6);
      ctx.fillRect(vx + vw - 24, vy + vh - 6, 18, 6);

      // Outer LiDAR 3D Box outline + subtle laser edge dots
      ctx.strokeStyle = fix ? '#34d399' : '#fb7185';
      ctx.lineWidth = 3;
      ctx.strokeRect(vx - 12, vy - 8, vw + 24, vh + 16);
      ctx.fillStyle = '#fbbf24';
      for (let i = 0; i < 16; i++) {
        ctx.fillRect(vx - 10 + (i * 6.4), vy - 5, 2.5, 2.5);
        ctx.fillRect(vx - 10 + (i * 6.4), vy + vh + 3, 2.5, 2.5);
      }

      // Clear FRONT / BACK tags
      ctx.fillStyle = '#fef08a'; ctx.font = 'bold 10px monospace';
      ctx.fillText('FRONT (Lights)', vx + vw + 16, vy + 16);
      ctx.fillStyle = '#fca5a5';
      ctx.fillText('BACK (Red)', vx + vw + 16, vy + vh - 4);

      // Bold Heading Direction Arrow (WRONG = points DOWN to Back, FIXED = points UP to Front!)
      ctx.save();
      ctx.strokeStyle = fix ? '#34d399' : '#fb7185';
      ctx.fillStyle = fix ? '#34d399' : '#fb7185';
      ctx.lineWidth = 6;
      ctx.beginPath();
      if (fix) {
        ctx.moveTo(542, 224); ctx.lineTo(542, 88); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(542, 72); ctx.lineTo(528, 98); ctx.lineTo(556, 98); ctx.closePath(); ctx.fill();
        ctx.font = 'bold 11px monospace';
        ctx.fillText('✓ RIGHT! Arrow points to FRONT', 428, 294);
        ctx.fillStyle = '#dfc4aa'; ctx.font = '10.5px sans-serif';
        ctx.fillText('Rotated +180° to match headlights & dock', 435, 314);
      } else {
        ctx.moveTo(542, 146); ctx.lineTo(542, 272); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(542, 286); ctx.lineTo(528, 260); ctx.lineTo(556, 260); ctx.closePath(); ctx.fill();
        ctx.font = 'bold 11px monospace';
        ctx.fillText('✗ WRONG! Arrow points to BACK!', 425, 304);
        ctx.fillStyle = '#dfc4aa'; ctx.font = '10.5px sans-serif';
        ctx.fillText('AI thinks this van is facing backwards (180° flip)', 412, 322);
      }
      ctx.restore();
    }

    // CS-04: Glass Reflection (Shape X) vs Real Person Behind Glass (Shape Y -> Escalate)
    else if (id === 'cs4') {
      const p = t / 10;
      ctx.fillStyle = '#21130b'; ctx.fillRect(0, 0, W, 195);
      ctx.fillStyle = '#2e1b10'; ctx.fillRect(0, 195, W, 145);

      // Observation glass wall
      ctx.fillStyle = '#150c07'; ctx.fillRect(140, 48, 440, 138);
      ctx.strokeStyle = '#784d33'; ctx.lineWidth = 3; ctx.strokeRect(140, 48, 440, 138);
      ctx.fillStyle = '#dfc4aa'; ctx.font = 'bold 11px monospace';
      ctx.fillText('TINTED GLASS OBSERVATION WALL (CONTROL ROOM BEHIND)', 158, 66);

      // Shape Y: Real stationary person sitting behind glass at desk
      ctx.fillStyle = '#3e2618'; ctx.fillRect(455, 132, 85, 14);
      r2DrawPerson(ctx, 480, 88, 0.72, 0);
      if (fix) {
        r2DrawBox(ctx, 474, 86, 44, 62, '#fbbf24', 'ESCALATE: Option A / B');
        ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 10px monospace';
        ctx.fillText('Pause penalty · Ask Lead', 442, 168);
      } else {
        r2DrawBox(ctx, 474, 86, 44, 62, '#fb923c', '? Shape Y (50/50 Split)');
      }

      // Worker #1 walking in front + Mirror Reflection Shape X inside glass
      const wx = 90 + p * 430;
      if (wx > 155 && wx < 425) {
        r2DrawPerson(ctx, wx, 92, 0.34, t);
        if (fix) {
          ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(wx, 94); ctx.lineTo(wx + 34, 174); ctx.moveTo(wx + 34, 94); ctx.lineTo(wx, 174); ctx.stroke();
          ctx.fillStyle = '#fb7185'; ctx.font = 'bold 10px monospace';
          ctx.fillText('✗ EXCLUDE §1.1 (Mirror)', wx - 36, 86);
        } else {
          r2DrawBox(ctx, wx - 1, 90, 38, 86, '#fb7185', '⚠ Shape X (Boxed!)');
        }
      }
      r2DrawPerson(ctx, wx, 204, 1, t);
      r2DrawBox(ctx, wx - 1, 202, 38, 86, '#34d399', '✓ Worker #1 (Real)');

      ctx.fillStyle = 'rgba(18,10,5,0.86)'; ctx.fillRect(12, 12, 265, 26);
      ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 12px monospace';
      ctx.fillText(`CS-04 · GLASS EDGE · 0:${t.toFixed(1).padStart(4, '0')}s`, 20, 29);
    }
  }

  window.toggleCaseStudyRead = function (id) {
    state.r2CasesRead[id] = !state.r2CasesRead[id];
    if (state.r2CasesRead[id]) {
      spawnCartoonBurst();
      if (typeof qbotCelebrate === 'function') qbotCelebrate('★ Case study mastered! Ready for complex clips!');
      showToast('✓ Case study marked as read');
    }
    renderCaseStudies();
    saveState();
  };

  function renderCaseStudies() {
    const wrap = document.getElementById('r2-cases-list');
    const prog = document.getElementById('r2-cs-progress');
    const list = DATA.caseStudies || [];
    const readCount = list.filter(cs => state.r2CasesRead[cs.id]).length;
    if (prog) prog.textContent = `${readCount} / ${list.length} Read`;
    if (!wrap) return;

    wrap.innerHTML = list.map(cs => {
      const done = !!state.r2CasesRead[cs.id];
      const sim = csSim[cs.id] || { dur: 10, t: 0, fix: false, jumps: [0, 3, 6] };
      const rows = cs.timeline.map((tr, rIdx) => {
        const badgeCls = tr.status === 'PASS' ? 'badge-success' : (tr.status === 'ESCALATE' ? 'badge-warning' : 'badge-danger');
        const jumpSec = sim.jumps[rIdx] !== undefined ? sim.jumps[rIdx] : 0;
        return `
          <tr style="cursor:pointer;" onclick="csJump('${cs.id}', ${jumpSec})" title="Click to jump simulator to this moment">
            <td class="mono" style="white-space:nowrap;font-weight:700;color:var(--brand);">▶ ${escapeHtml(tr.time)}</td>
            <td>${escapeHtml(tr.what)}</td>
            <td style="white-space:nowrap;"><span class="badge ${badgeCls}">${escapeHtml(tr.status)}</span></td>
            <td style="font-size:12px;color:var(--text-secondary);">${escapeHtml(tr.note)}</td>
          </tr>
        `;
      }).join('');

      return `
        <article class="card stack-md" style="${done ? 'border-color:var(--success-border);' : ''}">
          <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;">
            <div class="stack-xs">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <span class="badge badge-brand mono">${escapeHtml(cs.code)}</span>
                <span class="badge">${escapeHtml(cs.level)}</span>
                <span class="badge">${escapeHtml(cs.domain)}</span>
              </div>
              <h3 style="font-size:18px;">${escapeHtml(cs.title)}</h3>
            </div>
            <button class="btn btn-sm ${done ? 'btn-primary' : ''}" onclick="toggleCaseStudyRead('${cs.id}')">
              ${done ? '✓ Finished Reading' : 'Mark Read'}
            </button>
          </div>

          <!-- Interactive Visual Case Study Simulator -->
          <div class="stack-xs">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <span id="cs-mode-badge-${cs.id}" class="badge ${sim.fix ? 'badge-success' : 'badge-danger'} mono">
                ${sim.fix ? '✓ QA ANSWER SCHEME (FIXED)' : '⚠ L1 SUBMISSION (DEFECTS)'}
              </span>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button id="cs-mode-l1-${cs.id}" class="btn btn-sm ${sim.fix ? '' : 'btn-primary'}" onclick="csToggleFix('${cs.id}', false)">⚠ Show L1 Defect</button>
                <button id="cs-mode-fix-${cs.id}" class="btn btn-sm ${sim.fix ? 'btn-primary' : ''}" onclick="csToggleFix('${cs.id}', true)">✓ Show QA Fix</button>
              </div>
            </div>

            <div class="r2-video-box">
              <canvas id="cs-canvas-${cs.id}" width="720" height="340" style="width:100%;height:auto;display:block;"></canvas>
              <div class="r2-controls">
                <button id="cs-play-${cs.id}" class="btn btn-primary btn-sm" onclick="csTogglePlay('${cs.id}')">▶ Play</button>
                <button class="btn btn-sm" onclick="csReplay('${cs.id}')">↺ Replay</button>
                <div class="r2-bar" onclick="csScrub('${cs.id}', event)">
                  <div id="cs-fill-${cs.id}" class="r2-bar-fill" style="width:${((sim.t / sim.dur) * 100).toFixed(1)}%;"></div>
                </div>
                <span id="cs-time-${cs.id}" class="mono" style="font-size:12px;min-width:92px;text-align:right;">0:${sim.t.toFixed(1).padStart(4, '0')} / 0:${String(sim.dur).padStart(2, '0')}.0</span>
              </div>
            </div>
            <div style="font-size:11.5px;color:var(--text-muted);">💡 Tip: Click any row in the <strong>Frame-by-Frame Breakdown</strong> table below to jump the visual player straight to that timestamp!</div>
          </div>

          <div class="card-subtle stack-xs">
            <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:var(--brand);">Scenario Setup</div>
            <p style="font-size:13.5px;line-height:1.6;">${escapeHtml(cs.scenario)}</p>
          </div>

          <div class="stack-xs">
            <div style="font-size:12px;font-weight:700;color:var(--text-secondary);">Frame-by-Frame Breakdown (Click row to jump!)</div>
            <div class="table-wrap">
              <table class="clean-table">
                <thead>
                  <tr><th>Window / View</th><th>What Happened</th><th>Ruling</th><th>QA Takeaway</th></tr>
                </thead>
                <tbody>${rows}</tbody>
              </table>
            </div>
          </div>

          <div class="bridge-callout" style="border-left-color:var(--warning);background:var(--warning-soft);">
            <strong>⚠ Common Beginner Trap:</strong> ${escapeHtml(cs.commonTrap)}
          </div>

          <div class="grid-2">
            <div class="card-subtle stack-xs" style="border-color:var(--success-border);background:var(--success-soft);">
              <div style="font-size:11px;font-weight:800;text-transform:uppercase;color:var(--success);">✓ Official Written Answer Scheme</div>
              <div style="font-size:12.5px;white-space:pre-line;line-height:1.6;">${escapeHtml(cs.writtenScheme)}</div>
            </div>
            <div class="card-subtle stack-xs" style="border-color:var(--brand-border);background:var(--brand-soft);">
              <div style="font-size:11px;font-weight:800;text-transform:uppercase;color:var(--brand);">🎙 Sample Spoken Script (Live Screen-Share)</div>
              <p style="font-size:12.5px;font-style:italic;line-height:1.6;">"${escapeHtml(cs.spokenScheme)}"</p>
            </div>
          </div>

          <div style="font-size:12.5px;color:var(--text-secondary);">
            <strong style="color:var(--success);">Why this scores 10/10:</strong> ${escapeHtml(cs.why10)}
          </div>
        </article>
      `;
    }).join('');

    list.forEach(cs => {
      if (csSim[cs.id]) csDrawFrame(cs.id, csSim[cs.id].t);
    });
  }

  function renderRound2Tab() {
    renderR2CasePills();
    r2SyncForm();
    r2DrawFrame(r2Time);
    r2UpdatePlayerBar();
    renderCaseStudies();

    const dWrap = document.getElementById('r2-drills-list');
    if (dWrap) {
      dWrap.innerHTML = DATA.round2Drills.map((d, idx) => {
        const done = !!state.r2DrillsDone[idx];
        const open = !!state.r2DrillsOpen[idx];
        return `
          <div class="card stack-sm">
            <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;">
              <h3 style="font-size:15px;line-height:1.4;">${escapeHtml(d.q)}</h3>
              <button class="btn btn-sm ${done ? 'btn-primary' : ''}" onclick="toggleR2DrillDone(${idx})">
                ${done ? '✓ Spoken Out Loud' : 'Mark Practiced'}
              </button>
            </div>
            <div style="font-size:12px;color:var(--text-muted);">Speak aloud first: <em>"There are three key points: First..., Second..., and Third..."</em></div>
            <div>
              <button class="btn btn-sm" onclick="toggleR2DrillOpen(${idx})">
                ${open ? 'Hide Sample Strong Answer' : 'Reveal Sample Strong Answer'}
              </button>
            </div>
            <div class="star-panel ${open ? 'open' : ''} stack-xs">
              <div class="card-subtle" style="font-size:13px;"><strong class="mono" style="color:var(--brand);">[Point 1]</strong> ${escapeHtml(d.p1)}</div>
              <div class="card-subtle" style="font-size:13px;"><strong class="mono" style="color:var(--brand);">[Point 2]</strong> ${escapeHtml(d.p2)}</div>
              <div class="card-subtle" style="font-size:13px;"><strong class="mono" style="color:var(--success);">[Point 3]</strong> ${escapeHtml(d.p3)}</div>
            </div>
          </div>
        `;
      }).join('');
    }

    const cWrap = document.getElementById('r2-checklist-wrap');
    if (cWrap) {
      cWrap.innerHTML = DATA.round2Checklist.map((item, idx) => {
        const on = !!state.r2Checks[idx];
        return `
          <div class="check-row ${on ? 'checked' : ''}" onclick="toggleR2Check(${idx})">
            <div class="check-box">✓</div>
            <span class="check-text" style="font-size:13px;">${escapeHtml(item)}</span>
          </div>
        `;
      }).join('');
    }

    const pWrap = document.getElementById('r2-phrases-wrap');
    if (pWrap) {
      pWrap.innerHTML = DATA.round2Phrases.map((p, idx) => `
        <div class="card-subtle stack-xs">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <span style="font-size:12px;font-weight:700;color:var(--brand);">${escapeHtml(p.when)}</span>
            <button class="btn btn-sm" onclick="copyR2Phrase(${idx})">Copy</button>
          </div>
          <p style="font-size:13px;font-style:italic;">"${escapeHtml(p.text)}"</p>
        </div>
      `).join('');
    }
  }

  // =====================================================
  // 6B. LAYMAN JARGON & TERMS DICTIONARY
  // =====================================================
  const GLOSS_CATS = [
    { id: 'all', label: 'All Terms' },
    { id: 'basics', label: 'Basics & Workflow' },
    { id: 'vision', label: 'Vision & Video' },
    { id: 'metrics', label: 'Metrics & Scoring' },
    { id: 'ai', label: 'AI, NLP & Audio' }
  ];

  const GLOSS_CAT_LABEL = {
    basics: 'Basics & Workflow',
    vision: 'Vision & Video',
    metrics: 'Metrics & Scoring',
    ai: 'AI, NLP & Audio'
  };

  function getFilteredGlossary() {
    const list = DATA.glossary || [];
    const q = (state.glossaryQuery || '').toLowerCase().trim();
    return list.filter(item => {
      if (state.glossaryCat !== 'all' && item.cat !== state.glossaryCat) return false;
      if (state.glossaryOnlyUnlearned && state.glossaryDone[item.id]) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        (item.short && item.short.toLowerCase().includes(q)) ||
        item.simple.toLowerCase().includes(q) ||
        item.analogy.toLowerCase().includes(q) ||
        item.example.toLowerCase().includes(q)
      );
    });
  }

  function renderGlossaryFlashcard() {
    const list = DATA.glossary || [];
    const card = document.getElementById('glossary-flashcard');
    const ctr = document.getElementById('glossary-card-counter');
    if (!card || !list.length) return;
    const idx = ((state.glossaryCardIdx % list.length) + list.length) % list.length;
    state.glossaryCardIdx = idx;
    const item = list[idx];
    const done = !!state.glossaryDone[item.id];
    if (ctr) ctr.textContent = `Card ${idx + 1} / ${list.length}`;

    card.className = 'glossary-flashcard' + (state.glossaryCardFlipped ? ' flipped' : '');
    if (!state.glossaryCardFlipped) {
      card.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <span class="badge">${escapeHtml(GLOSS_CAT_LABEL[item.cat] || item.cat)}</span>
          <span class="mono" style="font-size:11px;color:var(--text-muted);">Tap to reveal plain-English meaning ↻</span>
        </div>
        <div style="font-size:21px;font-weight:800;letter-spacing:-0.02em;">
          ${escapeHtml(item.term)}
          ${item.short ? `<span class="badge badge-brand mono" style="margin-left:6px;vertical-align:middle;">${escapeHtml(item.short)}</span>` : ''}
        </div>
        <div style="font-size:12.5px;color:var(--text-secondary);">Pause 2 seconds—try explaining this in one simple sentence before flipping!</div>
      `;
    } else {
      card.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <strong style="font-size:15px;color:var(--success);">${escapeHtml(item.term)}</strong>
          <button class="btn btn-sm ${done ? 'btn-primary' : ''}" onclick="event.stopPropagation(); toggleGlossaryDone('${item.id}')">
            ${done ? '✓ Got It!' : 'Mark Got It'}
          </button>
        </div>
        <div style="font-size:14px;font-weight:600;">${escapeHtml(item.simple)}</div>
        <div class="glossary-analogy"><strong>Think of it like:</strong> ${escapeHtml(item.analogy)}</div>
        <div style="font-size:12px;color:var(--text-secondary);"><strong>Example:</strong> ${escapeHtml(item.example)}</div>
      `;
    }
  }

  window.flipGlossaryCard = function () {
    state.glossaryCardFlipped = !state.glossaryCardFlipped;
    renderGlossaryFlashcard();
  };

  window.nextGlossaryCard = function () {
    state.glossaryCardIdx += 1;
    state.glossaryCardFlipped = false;
    renderGlossaryFlashcard();
  };

  window.prevGlossaryCard = function () {
    state.glossaryCardIdx -= 1;
    state.glossaryCardFlipped = false;
    renderGlossaryFlashcard();
  };

  window.shuffleGlossaryCard = function () {
    const list = DATA.glossary || [];
    if (!list.length) return;
    let next = Math.floor(Math.random() * list.length);
    if (list.length > 1 && next === state.glossaryCardIdx) next = (next + 1) % list.length;
    state.glossaryCardIdx = next;
    state.glossaryCardFlipped = false;
    renderGlossaryFlashcard();
    spawnCartoonBurst();
  };

  window.setGlossaryCat = function (catId) {
    state.glossaryCat = catId;
    renderGlossary();
  };

  window.onGlossarySearch = function (val) {
    state.glossaryQuery = val;
    renderGlossaryListOnly();
  };

  window.toggleGlossaryUnlearned = function () {
    state.glossaryOnlyUnlearned = !state.glossaryOnlyUnlearned;
    renderGlossary();
  };

  window.toggleGlossaryDone = function (id) {
    state.glossaryDone[id] = !state.glossaryDone[id];
    if (state.glossaryDone[id]) {
      spawnCartoonBurst();
      if (typeof qbotCelebrate === 'function') qbotCelebrate('★ One more jargon word mastered!');
      showToast('✓ Marked as learned!');
    }
    renderGlossaryFlashcard();
    renderGlossaryListOnly();
    saveState();
  };

  window.resetGlossaryProgress = function () {
    state.glossaryDone = {};
    renderGlossary();
    saveState();
    showToast('Glossary progress reset');
  };

  function renderGlossaryListOnly() {
    const grid = document.getElementById('glossary-grid');
    if (!grid) return;
    const filtered = getFilteredGlossary();
    if (!filtered.length) {
      grid.innerHTML = `<div class="card" style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:26px;">No matching terms found. Try another keyword or clear your filter.</div>`;
      return;
    }
    grid.innerHTML = filtered.map(item => {
      const done = !!state.glossaryDone[item.id];
      return `
        <article class="card glossary-card ${done ? 'done' : ''}">
          <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;">
            <div style="min-width:0;">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px;">
                <span class="badge">${escapeHtml(GLOSS_CAT_LABEL[item.cat] || item.cat)}</span>
                ${item.short ? `<span class="badge badge-brand mono">${escapeHtml(item.short)}</span>` : ''}
              </div>
              <h3 style="font-size:16px;">${escapeHtml(item.term)}</h3>
            </div>
            <button class="btn btn-sm ${done ? 'btn-primary' : ''}" style="flex-shrink:0;" onclick="toggleGlossaryDone('${item.id}')">
              ${done ? '✓ Got It' : 'Got It?'}
            </button>
          </div>
          <p style="font-size:13.5px;color:var(--text);font-weight:500;">${escapeHtml(item.simple)}</p>
          <div class="glossary-analogy">
            <strong>💡 Think of it like:</strong> ${escapeHtml(item.analogy)}
          </div>
          <div class="glossary-meta-row">
            <div><strong style="color:var(--brand);">Example:</strong> ${escapeHtml(item.example)}</div>
            <div><strong style="color:var(--success);">Why it matters:</strong> ${escapeHtml(item.why)}</div>
          </div>
        </article>
      `;
    }).join('');
  }

  function renderGlossary() {
    const pills = document.getElementById('glossary-cat-pills');
    const all = DATA.glossary || [];
    if (pills) {
      pills.innerHTML = GLOSS_CATS.map(c => {
        const count = c.id === 'all' ? all.length : all.filter(i => i.cat === c.id).length;
        const active = state.glossaryCat === c.id;
        return `<button class="btn btn-sm ${active ? 'btn-primary' : ''}" onclick="setGlossaryCat('${c.id}')">${escapeHtml(c.label)} (${count})</button>`;
      }).join('');
    }
    const unBtn = document.getElementById('glossary-unlearned-btn');
    if (unBtn) {
      unBtn.className = state.glossaryOnlyUnlearned ? 'btn btn-primary btn-sm' : 'btn btn-sm';
      unBtn.textContent = state.glossaryOnlyUnlearned ? '✓ Unlearned Only' : 'Show Unlearned Only';
    }
    const sInp = document.getElementById('glossary-search');
    if (sInp && sInp.value !== state.glossaryQuery) sInp.value = state.glossaryQuery || '';

    renderGlossaryFlashcard();
    renderGlossaryListOnly();
  }

  // =====================================================
  // 7. COMMAND-K QUICK SEARCH PALETTE
  // =====================================================
  const SEARCH_ITEMS = [
    { title: 'Infographic Poster: Data Annotation 4:5 Bento Grid (BM / EN)', sub: 'Animated Computer Vision street scan + 4 core annotation types', action: () => { switchTab('overview'); setTimeout(() => { const el = document.getElementById('infographic-showcase'); if (el) el.scrollIntoView({ behavior: 'smooth' }); replayPosterAnim(true); }, 120); } },
    ...DATA.modules.map(m => ({ title: `Module ${m.code}: ${m.title}`, sub: m.subtitle, action: () => { switchTab('curriculum'); selectModule(m.id); } })),
    { title: 'Lab A: Computer Vision Street Scene & Live IoU Sandbox', sub: 'Audit 6 bounding boxes + Gamma Boost + IoU slider', action: () => { switchTab('labs'); switchLab('cv'); } },
    { title: 'Lab B: NLP, NER & RLHF Preference Ranking Audit', sub: 'Verbosity bias, Python hallucination, false safety refusal, NER spans', action: () => { switchTab('labs'); switchLab('nlp'); } },
    { title: 'Lab C: Audio Transcription & Diarization Audit', sub: 'Waveform timestamps, audio boundary preview, True Verbatim rules', action: () => { switchTab('labs'); switchLab('audio'); } },
    { title: 'Calculator: Cohen\'s Kappa (κ) & Class-Imbalance Paradox', sub: 'Inter-Annotator Agreement 2×2 contingency matrix', action: () => switchTab('metrics') },
    { title: 'Calculator: Precision, Recall, F1 & Coaching Diagnostic', sub: 'Diagnose False Negative rushing vs False Positive over-labeling', action: () => switchTab('metrics') },
    { title: 'Calculator: Live Word-Diff ASR Word Error Rate (WER)', sub: 'Levenshtein edit distance word accuracy', action: () => switchTab('metrics') },
    { title: 'Desk Handbook: 3-Part QA Feedback Builder & Escalation Templates', sub: 'Copy ready-to-paste QA comments & edge-case tickets', action: () => switchTab('handbook') },
    { title: 'Desk Handbook: Top 10 Hiring Assessment Traps Checklist', sub: 'Avoid Hammer Syndrome, shadow boxes, and clipped audio plosives', action: () => switchTab('handbook') },
    { title: 'Jargon & Terms: Plain-English Data QA Dictionary (43 Terms)', sub: 'Easy layman explanations, analogies & flashcard drill', action: () => switchTab('glossary') },
    ...(DATA.glossary || []).map(g => ({ title: `Term: ${g.term}`, sub: g.simple, action: () => { switchTab('glossary'); state.glossaryCat = 'all'; state.glossaryOnlyUnlearned = false; state.glossaryQuery = g.term; renderGlossary(); } })),
    { title: 'Final 15-Question Data QA Certification Mock Exam', sub: 'Test job readiness across all modalities (target ≥80%)', action: () => switchTab('exam') },
    { title: 'Robotics & Spatial CV: 3D LiDAR, Video Tracking & Keypoints', sub: '6 spatial annotation types + edge cases & mathematical bridges', action: () => { switchTab('robotics'); switchRobSub('types'); } },
    { title: 'SQL & Python (pandas/NumPy) Data QA Audit Scripts', sub: '5 copyable queries: duplicates, null gates, Z-score outliers & batch IoU', action: () => { switchTab('robotics'); switchRobSub('sql'); } },
    { title: 'Root Cause Analysis (RCA) & Closed-Loop QA Scenarios', sub: 'Guideline ambiguity vs 60fps frame-sync bug vs rater fatigue', action: () => { switchTab('robotics'); switchRobSub('rca'); } },
    { title: 'Case Studies & Tailored STAR Interview Q&A Bank', sub: '8 structured STAR answers connecting 3D MRI, COMSOL & data standardization', action: () => { switchTab('robotics'); switchRobSub('star'); } },
    { title: 'Round 2 Sim: Live Screen-Shared Video Assessment (8 Clips incl. Hard Mode)', sub: '5 core + 3 Hard Mode clips (Multi-Defect, Motion Blur/Glare, Min-Size Overlap)', action: () => { switchTab('round2'); switchR2Sub('video'); } },
    { title: 'Round 2 Sim: Worked Case Studies & Answer Schemes (4 Complex Reads)', sub: 'Guided breakdowns + official written & spoken 10/10 answer schemes', action: () => { switchTab('round2'); switchR2Sub('cases'); } },
    { title: 'Round 2 Sim: "3-Key-Points" English Client Interview Drill', sub: '6 client questions structured strictly as First, Second, and Third', action: () => { switchTab('round2'); switchR2Sub('drills'); } },
    { title: 'Round 2 Sim: Screen-Share Checklist & Proactive Clarifying Phrases', sub: 'Pre-call setup + polite English edge-case questions', action: () => { switchTab('round2'); switchR2Sub('prep'); } }
  ];

  window.openCmd = function () {
    const modal = document.getElementById('cmd-modal');
    const input = document.getElementById('cmd-input');
    if (!modal || !input) return;
    modal.classList.add('open');
    input.value = '';
    renderCmdList('');
    setTimeout(() => input.focus(), 20);
  };

  window.closeCmd = function (e) {
    if (e && e.target !== document.getElementById('cmd-modal')) return;
    document.getElementById('cmd-modal').classList.remove('open');
  };

  window.renderCmdList = function (q) {
    const term = (q || '').toLowerCase().trim();
    const matches = SEARCH_ITEMS.filter(it => !term || it.title.toLowerCase().includes(term) || it.sub.toLowerCase().includes(term));
    const list = document.getElementById('cmd-results');
    if (!list) return;
    list.innerHTML = matches.length ? matches.map((it, idx) => `
      <button class="cmd-item" onclick="runCmdItem(${SEARCH_ITEMS.indexOf(it)})">
        <div style="min-width:0;">
          <div style="font-size:13px;font-weight:500;">${escapeHtml(it.title)}</div>
          <div style="font-size:11.5px;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(it.sub)}</div>
        </div>
        <span class="kbd">↵</span>
      </button>
    `).join('') : `<div style="padding:18px;text-align:center;color:var(--text-muted);font-size:13px;">No matching topics found</div>`;
  };

  window.runCmdItem = function (idx) {
    document.getElementById('cmd-modal').classList.remove('open');
    if (SEARCH_ITEMS[idx]) SEARCH_ITEMS[idx].action();
  };

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openCmd();
    } else if (e.key === 'Escape') {
      document.getElementById('cmd-modal').classList.remove('open');
    }
  });

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // =====================================================
  // 8. PWA INSTALL & SERVICE WORKER (PHONE, TABLET & PC)
  // =====================================================
  let deferredInstallPrompt = null;

  function isStandaloneApp() {
    return (
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true
    );
  }

  function syncInstallBtnVisibility() {
    const btn = document.getElementById('pwa-install-btn');
    if (!btn) return;
    if (isStandaloneApp()) {
      btn.style.display = 'none';
    }
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    const btn = document.getElementById('pwa-install-btn');
    if (btn && !isStandaloneApp()) btn.style.display = 'inline-flex';
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    syncInstallBtnVisibility();
    spawnCartoonBurst();
    if (typeof qbotCelebrate === 'function') qbotCelebrate('★ Data QA Academy installed as an App!');
    showToast('★ App installed! Open anytime from your Home Screen.');
  });

  window.installPwaApp = async function () {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice;
      if (choice && choice.outcome === 'accepted') {
        deferredInstallPrompt = null;
      }
      return;
    }
    const ua = navigator.userAgent || '';
    const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (isIOS) {
      showToast('iPhone/iPad: Tap Share (↑) → "Add to Home Screen"');
      if (typeof qbotSay === 'function') qbotSay('On iPhone/iPad Safari: tap Share (↑) then "Add to Home Screen"!', 5500);
    } else {
      showToast('Browser Menu (⋮) → "Install app" or "Add to Home screen"');
      if (typeof qbotSay === 'function') qbotSay('Open browser menu (⋮) and tap "Install app" / "Add to Home screen"!', 5500);
    }
  };

  function registerPwaServiceWorker() {
    syncInstallBtnVisibility();
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  // Boot
  function init() {
    loadState();
    applyTheme();
    applyPosterLang(igLang);
    replayPosterAnim(true);
    renderOverviewChecklist();
    renderModuleSidebar();
    renderModuleContent();
    renderCvInspector();
    updateIouSandbox();
    renderNlpLab();
    renderAudioLab();
    calcKappa();
    calcPrf();
    calcWer();
    renderHandbook();
    updateFeedbackBuilder();
    renderGlossary();
    renderExam();
    renderRoboticsTab();
    switchRobSub(state.robSub || 'types');
    renderRound2Tab();
    switchR2Sub(state.r2Sub || 'video');
    switchLab(state.activeLab || 'cv');
    if (window.location.hash === '#robotics') state.tab = 'robotics';
    if (window.location.hash === '#round2') state.tab = 'round2';
    initQBotEngine();
    registerPwaServiceWorker();
    switchTab(state.tab || 'overview');
    updateProgressUI();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
