/* ==========================================================================
   Block Master — Canlı Oynanış & Mod Demosu (BLAST 8x8, FALL, 1v1)
   Oyun sayfasındaki tema önizleyicinin yerini alan canlı etkileşimli demo.
   ========================================================================== */

(function () {
  const canvas = document.getElementById('bm-demo-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const COLORS = ['#FF5E45', '#FBBF24', '#18C479', '#2563EB', '#38BDF8'];
  // Scientifically validated Okabe-Ito colorblind-safe palette
  const CVD_COLORS = ['#E69F00', '#56B4E9', '#009E73', '#F0E442', '#CC79A7'];
  const scoreEl = document.getElementById('bm-demo-score');
  const linesEl = document.getElementById('bm-demo-lines');
  const comboEl = document.getElementById('bm-demo-combo');
  const hintEl = document.getElementById('bm-demo-hint');
  const fallCtrlBar = document.getElementById('bm-demo-fall-ctrls');
  const autoBtn = document.getElementById('bm-demo-auto');
  const tabBtns = Array.from(document.querySelectorAll('[data-demo-mode]'));

  let mode = 'blast'; // 'blast' | 'fall' | 'duel'
  let autoPlay = true;
  let lastTick = 0;

  function t(key) {
    return window.GAMMA_I18N ? window.GAMMA_I18N.t(key) : key;
  }

  function rrect(x, y, w, h, r) {
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  }

  function paintCvdSymbol(cx, cy, r, idx) {
    ctx.save();
    ctx.fillStyle = 'rgba(11, 21, 40, 0.82)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = Math.max(1.2, r * 0.24);
    ctx.beginPath();
    const s = idx % 5;
    if (s === 0) {
      // Circle
      ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
    } else if (s === 1) {
      // Triangle
      ctx.moveTo(cx, cy - r * 0.8);
      ctx.lineTo(cx + r * 0.78, cy + r * 0.66);
      ctx.lineTo(cx - r * 0.78, cy + r * 0.66);
      ctx.closePath();
    } else if (s === 2) {
      // Square
      ctx.rect(cx - r * 0.62, cy - r * 0.62, r * 1.24, r * 1.24);
    } else if (s === 3) {
      // Diamond
      ctx.moveTo(cx, cy - r * 0.82);
      ctx.lineTo(cx + r * 0.75, cy);
      ctx.lineTo(cx, cy + r * 0.82);
      ctx.lineTo(cx - r * 0.75, cy);
      ctx.closePath();
    } else {
      // Plus / Cross
      const w = r * 0.32;
      ctx.rect(cx - w, cy - r * 0.75, w * 2, r * 1.5);
      ctx.rect(cx - r * 0.75, cy - w, r * 1.5, w * 2);
    }
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function paintBlock(x, y, sz, colOrIdx, flash) {
    const cvdPaletteOn = Boolean(window.GAMMA_A11Y?.isCvdPaletteActive?.() ?? window.GAMMA_A11Y?.isCvdActive?.());
    const cvdShapesOn = Boolean(window.GAMMA_A11Y?.isCvdShapesActive?.() ?? cvdPaletteOn);
    const idx = typeof colOrIdx === 'number' ? colOrIdx % COLORS.length : Math.max(0, COLORS.indexOf(colOrIdx));
    const col = cvdPaletteOn ? CVD_COLORS[idx] : (typeof colOrIdx === 'number' ? COLORS[idx] : colOrIdx);
    const pad = Math.max(1.2, sz * 0.055);
    const bs = sz - pad * 2;
    const rad = Math.max(3, bs * 0.24);
    const bx = x + pad;
    const by = y + pad;

    rrect(bx, by, bs, bs, rad);
    ctx.fillStyle = col;
    ctx.fill();

    // Bottom tactile bevel
    rrect(bx, by + bs * 0.76, bs, bs * 0.24, [0, 0, rad, rad]);
    ctx.fillStyle = 'rgba(10, 18, 36, 0.28)';
    ctx.fill();

    // Top specular gloss
    rrect(bx + bs * 0.12, by + bs * 0.08, bs * 0.76, bs * 0.2, rad * 0.5);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.40)';
    ctx.fill();

    if (cvdShapesOn && bs >= 12) {
      paintCvdSymbol(bx + bs * 0.5, by + bs * 0.52, bs * 0.26, idx);
    }

    if (flash > 0.02 && !window.GAMMA_A11Y?.isReducedMotion?.()) {
      rrect(bx, by, bs, bs, rad);
      ctx.fillStyle = `rgba(254, 240, 138, ${Math.min(0.85, flash).toFixed(2)})`;
      ctx.fill();
    }
  }

  function paintObstacle(x, y, sz) {
    const pad = Math.max(1.2, sz * 0.055);
    const bs = sz - pad * 2;
    const rad = Math.max(3, bs * 0.2);
    const bx = x + pad;
    const by = y + pad;

    const grad = ctx.createLinearGradient(bx, by, bx + bs, by + bs);
    grad.addColorStop(0, '#64748B');
    grad.addColorStop(1, '#1E293B');
    rrect(bx, by, bs, bs, rad);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.strokeStyle = 'rgba(203, 213, 225, 0.5)';
    ctx.lineWidth = Math.max(1.2, bs * 0.06);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx + bs * 0.3, by + bs * 0.3);
    ctx.lineTo(bx + bs * 0.7, by + bs * 0.7);
    ctx.moveTo(bx + bs * 0.7, by + bs * 0.3);
    ctx.lineTo(bx + bs * 0.3, by + bs * 0.7);
    ctx.stroke();
  }

  /* ========================================================================
     MODE 1: BLAST 8x8 STATE
     ======================================================================== */
  const BLAST_SHAPES = [
    [[0, 0], [0, 1], [0, 2]],
    [[0, 0], [1, 0], [2, 0]],
    [[0, 0], [0, 1], [1, 0], [1, 1]],
    [[0, 0], [0, 1], [1, 1]],
    [[0, 0], [1, 0], [1, 1]],
    [[0, 0], [0, 1]],
    [[0, 0]],
  ];

  let blast = null;

  function initBlast() {
    const grid = Array.from({ length: 8 }, () => Array(8).fill(null));
    // Indestructible corner steel blocks
    grid[0][0] = -1;
    grid[7][7] = -1;
    // Seed a nearly-full row so first demo move pops quickly!
    const seed = [
      [3, 0, 0], [3, 1, 0], [3, 2, 1], [3, 4, 2], [3, 5, 3], [3, 6, 4], [3, 7, 1],
      [4, 2, 2], [4, 3, 2], [5, 2, 4], [5, 5, 0], [6, 5, 0], [2, 4, 3], [1, 4, 3],
    ];
    seed.forEach(([r, c, col]) => { grid[r][c] = col; });
    blast = { grid, score: 120, lines: 2, combo: 1, flashRows: [], flashCols: [], flashAlpha: 0, lastPlaced: [] };
  }

  function clearBlastLines(state) {
    const fullRows = [];
    const fullCols = [];
    for (let r = 0; r < 8; r++) {
      if (state.grid[r].every((v) => v !== null)) fullRows.push(r);
    }
    for (let c = 0; c < 8; c++) {
      let ok = true;
      for (let r = 0; r < 8; r++) if (state.grid[r][c] === null) { ok = false; break; }
      if (ok) fullCols.push(c);
    }
    const total = fullRows.length + fullCols.length;
    if (total > 0) {
      fullRows.forEach((r) => {
        for (let c = 0; c < 8; c++) if (state.grid[r][c] !== -1) state.grid[r][c] = null;
      });
      fullCols.forEach((c) => {
        for (let r = 0; r < 8; r++) if (state.grid[r][c] !== -1) state.grid[r][c] = null;
      });
      const gained = total * 120 * state.combo;
      state.lines += total;
      state.combo = Math.min(8, state.combo + 1);
      state.score += gained;
      state.flashRows = fullRows;
      state.flashCols = fullCols;
      state.flashAlpha = 1;
      if (window.GAMMA_A11Y) {
        const modeTag = mode === 'duel' ? '1v1' : 'BLAST';
        window.GAMMA_A11Y.caption(
          `${modeTag}: +${gained} ${t('demoScoreLabel')} • ${total} ${t('demoLinesLabel')} • ${t('demoComboLabel')} x${state.combo}`,
          t('a11yCcDemoTag')
        );
        window.GAMMA_A11Y.flash();
      }
    } else {
      state.combo = 1;
    }
  }

  function stepBlast(state) {
    // Pick a shape and choose the highest-scoring valid placement (preferring line clears!)
    const shape = BLAST_SHAPES[Math.floor(Math.random() * BLAST_SHAPES.length)];
    const color = Math.floor(Math.random() * COLORS.length);
    let best = null;
    let bestScore = -1;

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        let fits = true;
        for (const [dr, dc] of shape) {
          const nr = r + dr, nc = c + dc;
          if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8 || state.grid[nr][nc] !== null) {
            fits = false;
            break;
          }
        }
        if (!fits) continue;
        // Count how close rows/cols get to full
        let s = Math.random() * 2;
        for (const [dr, dc] of shape) {
          let rCnt = 0, cCnt = 0;
          for (let k = 0; k < 8; k++) {
            if (state.grid[r + dr][k] !== null) rCnt++;
            if (state.grid[k][c + dc] !== null) cCnt++;
          }
          if (rCnt >= 6) s += 16;
          if (cCnt >= 6) s += 16;
          s += (rCnt + cCnt) * 0.4;
        }
        if (s > bestScore) {
          bestScore = s;
          best = { r, c };
        }
      }
    }

    if (!best) {
      initBlast();
      return;
    }

    state.lastPlaced = [];
    for (const [dr, dc] of shape) {
      state.grid[best.r + dr][best.c + dc] = color;
      state.lastPlaced.push([best.r + dr, best.c + dc]);
    }
    state.score += shape.length * 10;
    clearBlastLines(state);
  }

  /* ========================================================================
     MODE 2: FALL (TETROMINO ARCADE) STATE
     ======================================================================== */
  const TETROS = [
    { col: 4, m: [[1, 1, 1, 1]] },
    { col: 1, m: [[1, 1], [1, 1]] },
    { col: 0, m: [[0, 1, 0], [1, 1, 1]] },
    { col: 2, m: [[0, 1, 1], [1, 1, 0]] },
    { col: 3, m: [[1, 0, 0], [1, 1, 1]] },
    { col: 0, m: [[0, 0, 1], [1, 1, 1]] },
  ];

  const FALL_W = 10;
  const FALL_H = 16;
  let fall = null;

  function rotateMat(m) {
    const h = m.length, w = m[0].length;
    const out = Array.from({ length: w }, () => Array(h).fill(0));
    for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) out[c][h - 1 - r] = m[r][c];
    return out;
  }

  function fallCollides(grid, mat, px, py) {
    for (let r = 0; r < mat.length; r++) {
      for (let c = 0; c < mat[r].length; c++) {
        if (!mat[r][c]) continue;
        const nx = px + c, ny = py + r;
        if (nx < 0 || nx >= FALL_W || ny >= FALL_H) return true;
        if (ny >= 0 && grid[ny][nx] !== null) return true;
      }
    }
    return false;
  }

  function spawnFallPiece() {
    const def = TETROS[Math.floor(Math.random() * TETROS.length)];
    const m = def.m.map((row) => row.slice());
    const x = Math.floor((FALL_W - m[0].length) / 2);
    // Choose a target column for AI auto-demo
    let bestX = x;
    let bestH = -1;
    for (let cx = 0; cx <= FALL_W - m[0].length; cx++) {
      let y = 0;
      while (!fallCollides(fall.grid, m, cx, y + 1)) y++;
      if (y > bestH) { bestH = y; bestX = cx; }
    }
    fall.piece = { m, col: def.col, x, y: 0, targetX: bestX };
    if (fallCollides(fall.grid, m, x, 0)) initFall();
  }

  function initFall() {
    const grid = Array.from({ length: FALL_H }, () => Array(FALL_W).fill(null));
    // Pre-seed bottom 3 rows with small gaps
    for (let r = FALL_H - 3; r < FALL_H; r++) {
      const gap = (r * 3) % FALL_W;
      for (let c = 0; c < FALL_W; c++) {
        if (c !== gap && c !== (gap + 1) % FALL_W) {
          grid[r][c] = (r + c) % COLORS.length;
        }
      }
    }
    fall = { grid, score: 450, lines: 4, combo: 1, flashAlpha: 0, piece: null };
    spawnFallPiece();
  }

  function lockFallPiece() {
    const { m, col, x, y } = fall.piece;
    for (let r = 0; r < m.length; r++) {
      for (let c = 0; c < m[r].length; c++) {
        if (m[r][c] && y + r >= 0 && y + r < FALL_H) {
          fall.grid[y + r][x + c] = col;
        }
      }
    }
    let cleared = 0;
    for (let r = FALL_H - 1; r >= 0; r--) {
      if (fall.grid[r].every((v) => v !== null)) {
        fall.grid.splice(r, 1);
        fall.grid.unshift(Array(FALL_W).fill(null));
        cleared++;
        r++;
      }
    }
    fall.score += 30 + cleared * 180;
    if (cleared > 0) {
      fall.lines += cleared;
      fall.combo = Math.min(6, fall.combo + 1);
      fall.flashAlpha = 1;
    } else {
      fall.combo = 1;
    }
    spawnFallPiece();
  }

  function stepFall() {
    if (!fall || !fall.piece) return;
    if (autoPlay && fall.piece.x !== fall.piece.targetX) {
      const dx = fall.piece.targetX > fall.piece.x ? 1 : -1;
      if (!fallCollides(fall.grid, fall.piece.m, fall.piece.x + dx, fall.piece.y)) {
        fall.piece.x += dx;
      }
    }
    if (!fallCollides(fall.grid, fall.piece.m, fall.piece.x, fall.piece.y + 1)) {
      fall.piece.y += 1;
    } else {
      lockFallPiece();
    }
  }

  /* ========================================================================
     MODE 3: 1v1 SYNCHRONIZED DUAL BOARD DEMO
     ======================================================================== */
  let duel = null;

  function makeMiniBoard() {
    const grid = Array.from({ length: 8 }, () => Array(8).fill(null));
    grid[0][0] = -1;
    grid[7][7] = -1;
    for (let c = 0; c < 6; c++) grid[5][c] = c % COLORS.length;
    return { grid, score: 180, lines: 2, combo: 1, flashRows: [], flashCols: [], flashAlpha: 0, lastPlaced: [] };
  }

  function initDuel() {
    duel = { p1: makeMiniBoard(), p2: makeMiniBoard(), turn: 0 };
  }

  function stepDuel() {
    if (!duel) initDuel();
    stepBlast(duel.p1);
    if (Math.random() > 0.15) stepBlast(duel.p2);
    duel.turn++;
  }

  /* ========================================================================
     HUD & RENDER LOOP
     ======================================================================== */
  function syncHud() {
    if (mode === 'blast' && blast) {
      if (scoreEl) scoreEl.textContent = String(blast.score);
      if (linesEl) linesEl.textContent = String(blast.lines);
      if (comboEl) comboEl.textContent = `x${blast.combo}`;
      if (hintEl) hintEl.textContent = t('demoHintBlast');
    } else if (mode === 'fall' && fall) {
      if (scoreEl) scoreEl.textContent = String(fall.score);
      if (linesEl) linesEl.textContent = String(fall.lines);
      if (comboEl) comboEl.textContent = `x${fall.combo}`;
      if (hintEl) hintEl.textContent = t('demoHintFall');
    } else if (mode === 'duel' && duel) {
      if (scoreEl) scoreEl.textContent = `${duel.p1.score} : ${duel.p2.score}`;
      if (linesEl) linesEl.textContent = `${duel.p1.lines} / ${duel.p2.lines}`;
      if (comboEl) comboEl.textContent = '1v1';
      if (hintEl) hintEl.textContent = t('demoHint1v1');
    }
    if (fallCtrlBar) fallCtrlBar.style.display = mode === 'fall' ? 'flex' : 'none';
    if (autoBtn) autoBtn.textContent = autoPlay ? t('demoBtnPause') : t('demoBtnAuto');
  }

  function drawBlastBoard(state, ox, oy, boardPx) {
    const cell = boardPx / 8;
    rrect(ox - 6, oy - 6, boardPx + 12, boardPx + 12, 14);
    ctx.fillStyle = '#0B1325';
    ctx.fill();

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const x = ox + c * cell;
        const y = oy + r * cell;
        rrect(x + 2, y + 2, cell - 4, cell - 4, 6);
        ctx.fillStyle = '#152340';
        ctx.fill();

        const v = state.grid[r][c];
        const isFlashing = state.flashAlpha > 0.02 && (state.flashRows.includes(r) || state.flashCols.includes(c));
        if (v === -1) {
          paintObstacle(x, y, cell);
        } else if (typeof v === 'number') {
          paintBlock(x, y, cell, COLORS[v % COLORS.length], isFlashing ? state.flashAlpha : 0);
        } else if (isFlashing) {
          rrect(x + 2, y + 2, cell - 4, cell - 4, 6);
          ctx.fillStyle = `rgba(254, 240, 138, ${(state.flashAlpha * 0.55).toFixed(2)})`;
          ctx.fill();
        }
      }
    }
    if (state.flashAlpha > 0) state.flashAlpha = Math.max(0, state.flashAlpha - 0.045);
  }

  function drawFallBoard(w, h) {
    const cell = Math.min(20, (h - 24) / FALL_H);
    const bw = cell * FALL_W;
    const bh = cell * FALL_H;
    const ox = (w - bw) * 0.5;
    const oy = (h - bh) * 0.5;

    rrect(ox - 8, oy - 8, bw + 16, bh + 16, 14);
    ctx.fillStyle = '#0B1325';
    ctx.fill();

    for (let r = 0; r < FALL_H; r++) {
      for (let c = 0; c < FALL_W; c++) {
        const x = ox + c * cell;
        const y = oy + r * cell;
        rrect(x + 1.5, y + 1.5, cell - 3, cell - 3, 4);
        ctx.fillStyle = '#152340';
        ctx.fill();
        const v = fall.grid[r][c];
        if (typeof v === 'number') paintBlock(x, y, cell, COLORS[v % COLORS.length], fall.flashAlpha * 0.45);
      }
    }

    if (fall.piece) {
      // Ghost drop preview
      let gy = fall.piece.y;
      while (!fallCollides(fall.grid, fall.piece.m, fall.piece.x, gy + 1)) gy++;
      for (let r = 0; r < fall.piece.m.length; r++) {
        for (let c = 0; c < fall.piece.m[r].length; c++) {
          if (!fall.piece.m[r][c]) continue;
          rrect(ox + (fall.piece.x + c) * cell + 2, oy + (gy + r) * cell + 2, cell - 4, cell - 4, 4);
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.42)';
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
      }
      // Active piece
      for (let r = 0; r < fall.piece.m.length; r++) {
        for (let c = 0; c < fall.piece.m[r].length; c++) {
          if (!fall.piece.m[r][c]) continue;
          paintBlock(
            ox + (fall.piece.x + c) * cell,
            oy + (fall.piece.y + r) * cell,
            cell,
            COLORS[fall.piece.col % COLORS.length],
            0
          );
        }
      }
    }
    if (fall.flashAlpha > 0) fall.flashAlpha = Math.max(0, fall.flashAlpha - 0.05);
  }

  function drawDuelBoards(w, h) {
    const gap = 28;
    const boardPx = Math.min(208, (w - gap - 36) * 0.5, h - 68);
    const totalW = boardPx * 2 + gap;
    const ox1 = (w - totalW) * 0.5;
    const ox2 = ox1 + boardPx + gap;
    const oy = (h - boardPx) * 0.5 + 14;

    // Labels & score bars above each board
    ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#38BDF8';
    ctx.fillText(`${t('demoP1')}  •  ${duel.p1.score}`, ox1, oy - 14);
    ctx.fillStyle = '#FF5E45';
    ctx.fillText(`${t('demoP2')}  •  ${duel.p2.score}`, ox2, oy - 14);

    drawBlastBoard(duel.p1, ox1, oy, boardPx);
    drawBlastBoard(duel.p2, ox2, oy, boardPx);
  }

  function renderFrame(now) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width));
    const h = Math.max(300, Math.round(rect.height));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const reduced = Boolean(window.GAMMA_A11Y?.isReducedMotion?.());
    const stepInterval = mode === 'fall' ? (reduced ? 680 : 320) : (reduced ? 1850 : 1050);
    if (autoPlay && now - lastTick >= stepInterval) {
      lastTick = now;
      if (mode === 'blast') stepBlast(blast);
      else if (mode === 'fall') stepFall();
      else stepDuel();
      syncHud();
    }

    if (mode === 'blast') {
      const boardPx = Math.min(w - 32, h - 24, 310);
      drawBlastBoard(blast, (w - boardPx) * 0.5, (h - boardPx) * 0.5, boardPx);
    } else if (mode === 'fall') {
      drawFallBoard(w, h);
    } else {
      drawDuelBoards(w, h);
    }

    requestAnimationFrame(renderFrame);
  }

  // Interactive click on BLAST board to place a block manually!
  canvas.addEventListener('click', (e) => {
    if (mode !== 'blast' || !blast) return;
    const rect = canvas.getBoundingClientRect();
    const boardPx = Math.min(rect.width - 32, rect.height - 24, 310);
    const ox = (rect.width - boardPx) * 0.5;
    const oy = (rect.height - boardPx) * 0.5;
    const c = Math.floor(((e.clientX - rect.left) - ox) / (boardPx / 8));
    const r = Math.floor(((e.clientY - rect.top) - oy) / (boardPx / 8));
    if (r >= 0 && r < 8 && c >= 0 && c < 8 && blast.grid[r][c] === null) {
      blast.grid[r][c] = Math.floor(Math.random() * COLORS.length);
      blast.score += 15;
      clearBlastLines(blast);
      syncHud();
    }
  });

  // Tab switching
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      mode = btn.getAttribute('data-demo-mode') || 'blast';
      tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
      syncHud();
      window.GAMMA_A11Y?.caption?.(`${btn.textContent?.trim() || mode} — ${hintEl?.textContent || ''}`, t('a11yCcDemoTag'));
    });
  });

  autoBtn?.addEventListener('click', () => {
    autoPlay = !autoPlay;
    syncHud();
  });

  document.getElementById('bm-demo-step')?.addEventListener('click', () => {
    if (mode === 'blast') stepBlast(blast);
    else if (mode === 'fall') stepFall();
    else stepDuel();
    syncHud();
  });

  document.getElementById('bm-demo-reset')?.addEventListener('click', () => {
    if (mode === 'blast') initBlast();
    else if (mode === 'fall') initFall();
    else initDuel();
    syncHud();
  });

  // Interactive FALL mini controls
  document.getElementById('bm-fall-left')?.addEventListener('click', () => {
    if (mode === 'fall' && fall?.piece && !fallCollides(fall.grid, fall.piece.m, fall.piece.x - 1, fall.piece.y)) {
      fall.piece.x -= 1;
      fall.piece.targetX = fall.piece.x;
    }
  });
  document.getElementById('bm-fall-right')?.addEventListener('click', () => {
    if (mode === 'fall' && fall?.piece && !fallCollides(fall.grid, fall.piece.m, fall.piece.x + 1, fall.piece.y)) {
      fall.piece.x += 1;
      fall.piece.targetX = fall.piece.x;
    }
  });
  document.getElementById('bm-fall-rot')?.addEventListener('click', () => {
    if (mode === 'fall' && fall?.piece) {
      const rot = rotateMat(fall.piece.m);
      if (!fallCollides(fall.grid, rot, fall.piece.x, fall.piece.y)) fall.piece.m = rot;
    }
  });
  document.getElementById('bm-fall-drop')?.addEventListener('click', () => {
    if (mode === 'fall' && fall?.piece) {
      while (!fallCollides(fall.grid, fall.piece.m, fall.piece.x, fall.piece.y + 1)) fall.piece.y++;
      lockFallPiece();
      syncHud();
    }
  });

  initBlast();
  initFall();
  initDuel();
  syncHud();
  if (window.GAMMA_I18N) window.GAMMA_I18N.onChange(syncHud);
  requestAnimationFrame(renderFrame);
})();
