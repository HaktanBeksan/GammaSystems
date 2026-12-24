/* ==========================================================================
   Block Master Interactive In-Game Theme & Tactile Block Preview Studio
   Uses the authentic 8 UI themes and 8 tactile block themes extracted
   directly from Block Master's src/data/themes.ts & src/styles/main.css.
   ========================================================================== */

(function () {
  const canvas = document.getElementById('bm-theme-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const UI_THEMES = [
    { id: 'dark', name: 'Gece Lacivert', bg: '#101829', well: '#0B111E', cell: '#152035', text: '#F2F6FC', accent: '#38BDF8', swatches: ['#101829', '#38BDF8', '#FF7050'] },
    { id: 'light', name: 'Bulut Aydınlık', bg: '#F4F7FC', well: '#D2DFEE', cell: '#E8F0F9', text: '#132033', accent: '#2563EB', swatches: ['#F4F7FC', '#2563EB', '#FF5E45'] },
    { id: 'ocean', name: 'Ege Turkuaz', bg: '#EDF8FE', well: '#BEDFF3', cell: '#D8EFFB', text: '#0C253A', accent: '#0284C7', swatches: ['#EDF8FE', '#0284C7', '#06B6D4'] },
    { id: 'sunset', name: 'Gün Batımı', bg: '#FFF6F0', well: '#F3D2BE', cell: '#FCE8DB', text: '#2C160C', accent: '#EA580C', swatches: ['#FFF5EE', '#F97316', '#E11D48'] },
    { id: 'mint', name: 'Zümrüt Bahçe', bg: '#EFFCF6', well: '#C1E8D6', cell: '#DCF5E9', text: '#0C2B1F', accent: '#059669', swatches: ['#EFFCF6', '#10B981', '#0D9488'] },
    { id: 'sand', name: 'Altın Çöl', bg: '#FDF8EE', well: '#E5D1AC', cell: '#F3E5C8', text: '#2D1E0B', accent: '#D97706', swatches: ['#FDF8EE', '#D97706', '#B45309'] },
    { id: 'sakura', name: 'Kiraz Baharı', bg: '#FFF2F6', well: '#F3C4D4', cell: '#FCE0EA', text: '#2E101D', accent: '#E11D48', swatches: ['#FFF2F6', '#F43F5E', '#EC4899'] },
    { id: 'graphite', name: 'Karbon Altın', bg: '#14161A', well: '#0D0F13', cell: '#181B22', text: '#F8FAFC', accent: '#F59E0B', swatches: ['#14161A', '#F59E0B', '#D97706'] },
  ];

  const BLOCK_THEMES = [
    { id: 'classic', name: 'Klasik Parlak', style: 'glossy', colors: ['#FF5E45', '#FFAA1D', '#18C479', '#2E86FF', '#6366F1', '#F43F7E', '#14B8A6'] },
    { id: 'wood', name: 'Ahşap Zanaat', style: 'wood', colors: ['#C26D2D', '#D98A3C', '#9E5422', '#E0A44E', '#85421B', '#B66F33', '#CD7B37'] },
    { id: 'pastel', name: 'Şeker Pastel', style: 'glossy', colors: ['#FF7B89', '#FFB647', '#34D399', '#5CA8FF', '#818CF8', '#FB7185', '#2DD4BF'] },
    { id: 'ice', name: 'Kristal Buz', style: 'frost', colors: ['#38BDF8', '#0EA5E9', '#0284C7', '#7DD3FC', '#3B82F6', '#2DD4BF', '#64748B'] },
    { id: 'magma', name: 'Magma Lav', style: 'magma', colors: ['#EF4444', '#F97316', '#F59E0B', '#DC2626', '#EA580C', '#B91C1C', '#FACC15'] },
    { id: 'cyber', name: 'Siber Matris', style: 'cyber', colors: ['#10B981', '#059669', '#34D399', '#06B6D4', '#22D3EE', '#14B8A6', '#84CC16'] },
    { id: 'marble', name: 'Altın Mermer', style: 'marble', colors: ['#FDE047', '#F59E0B', '#E2E8F0', '#CBD5E1', '#D97706', '#94A3B8', '#FBBF24'] },
    { id: 'galaxy', name: 'Kozmik Prizma', style: 'cosmic', colors: ['#2563EB', '#0EA5E9', '#14B8A6', '#F59E0B', '#F43F5E', '#6366F1', '#10B981'] },
  ];

  // Sample 8x8 BLAST board with 2 indestructible steel obstacle cells (-1)
  const SAMPLE_BOARD = [
    [-1, null, 0, 0, null, null, 3, -1],
    [null, 1, 0, 2, 2, null, 3, null],
    [1, 1, null, 2, 3, 3, 3, null],
    [null, null, 0, 0, 0, 4, null, 2],
    [5, 5, null, 1, 4, 4, 2, 2],
    [5, null, 1, 1, 6, null, null, 0],
    [null, 3, 3, 6, 6, 6, 0, 0],
    [-1, 3, null, null, 1, 1, null, -1],
  ];

  let activeUi = UI_THEMES[0];
  let activeBlock = BLOCK_THEMES[0];

  const uiChipsMount = document.getElementById('bm-ui-theme-chips');
  const blockChipsMount = document.getElementById('bm-block-theme-chips');
  const previewDevice = document.getElementById('bm-preview-device');
  const previewWrap = document.getElementById('bm-preview-canvas-wrap');
  const previewUiName = document.getElementById('bm-preview-ui-name');
  const previewBlockName = document.getElementById('bm-preview-block-name');

  function drawRoundedRect(c, x, y, w, h, r) {
    c.beginPath();
    if (typeof c.roundRect === 'function') {
      c.roundRect(x, y, w, h, r);
    } else {
      c.rect(x, y, w, h);
    }
  }

  function paintBlock(c, x, y, size, col, style) {
    const pad = Math.max(1.5, size * 0.055);
    const bs = size - pad * 2;
    const rad = Math.max(4, bs * 0.24);
    const bx = x + pad;
    const by = y + pad;

    drawRoundedRect(c, bx, by, bs, bs, rad);
    c.fillStyle = col;
    c.fill();

    // Tactile bottom bevel depth
    drawRoundedRect(c, bx, by + bs * 0.76, bs, bs * 0.24, [0, 0, rad, rad]);
    c.fillStyle = 'rgba(15, 23, 42, 0.25)';
    c.fill();

    // Inner body sheen
    drawRoundedRect(c, bx + bs * 0.09, by + bs * 0.1, bs * 0.82, bs * 0.65, rad * 0.65);
    c.fillStyle = 'rgba(255, 255, 255, 0.12)';
    c.fill();

    // Top specular highlight
    drawRoundedRect(c, bx + bs * 0.12, by + bs * 0.08, bs * 0.76, bs * 0.2, rad * 0.5);
    c.fillStyle = style === 'wood' ? 'rgba(255, 245, 225, 0.22)' : 'rgba(255, 255, 255, 0.40)';
    c.fill();

    if (style === 'wood') {
      c.strokeStyle = 'rgba(69, 26, 3, 0.2)';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(bx + 4, by + bs * 0.45);
      c.lineTo(bx + bs - 4, by + bs * 0.45);
      c.moveTo(bx + 5, by + bs * 0.65);
      c.lineTo(bx + bs - 5, by + bs * 0.65);
      c.stroke();
    } else if (style === 'frost') {
      c.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(bx + bs * 0.22, by + bs * 0.68);
      c.lineTo(bx + bs * 0.68, by + bs * 0.22);
      c.stroke();
    } else if (style === 'cyber') {
      c.strokeStyle = 'rgba(255, 255, 255, 0.36)';
      c.lineWidth = 1.2;
      c.strokeRect(bx + bs * 0.22, by + bs * 0.24, bs * 0.56, bs * 0.46);
    }
  }

  function paintObstacle(c, x, y, size) {
    const pad = Math.max(1.5, size * 0.055);
    const bx = x + pad;
    const by = y + pad;
    const bs = size - pad * 2;
    const rad = Math.max(4, bs * 0.2);

    const grad = c.createLinearGradient(bx, by, bx + bs, by + bs);
    grad.addColorStop(0, '#64748B');
    grad.addColorStop(0.5, '#475569');
    grad.addColorStop(1, '#1E293B');

    drawRoundedRect(c, bx, by, bs, bs, rad);
    c.fillStyle = grad;
    c.fill();

    const inset = bs * 0.15;
    drawRoundedRect(c, bx + inset, by + inset, bs - inset * 2, bs - inset * 2, rad * 0.55);
    c.fillStyle = '#334155';
    c.fill();

    c.strokeStyle = 'rgba(203, 213, 225, 0.46)';
    c.lineWidth = 1.6;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(bx + bs * 0.32, by + bs * 0.32);
    c.lineTo(bx + bs * 0.68, by + bs * 0.68);
    c.moveTo(bx + bs * 0.68, by + bs * 0.32);
    c.lineTo(bx + bs * 0.32, by + bs * 0.68);
    c.stroke();
  }

  function renderPreview() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const sizePx = 320;
    canvas.width = sizePx * dpr;
    canvas.height = sizePx * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (previewDevice) {
      previewDevice.style.background = activeUi.bg;
      previewDevice.style.color = activeUi.text;
    }
    if (previewWrap) {
      previewWrap.style.backgroundColor = activeUi.well;
    }
    if (previewUiName) previewUiName.textContent = activeUi.name;
    if (previewBlockName) previewBlockName.textContent = activeBlock.name;

    ctx.clearRect(0, 0, sizePx, sizePx);
    const cellSize = sizePx / 8;

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const x = c * cellSize;
        const y = r * cellSize;
        drawRoundedRect(ctx, x + 2.5, y + 2.5, cellSize - 5, cellSize - 5, 7);
        ctx.fillStyle = activeUi.cell;
        ctx.fill();

        const val = SAMPLE_BOARD[r][c];
        if (val === -1) {
          paintObstacle(ctx, x, y, cellSize);
        } else if (typeof val === 'number') {
          const color = activeBlock.colors[val % activeBlock.colors.length];
          paintBlock(ctx, x, y, cellSize, color, activeBlock.style);
        }
      }
    }
  }

  function renderChips() {
    if (uiChipsMount) {
      uiChipsMount.innerHTML = UI_THEMES.map(
        (t) => `
        <button type="button" class="bm-chip-btn ${t.id === activeUi.id ? 'active' : ''}" data-ui-theme="${t.id}">
          <span class="bm-chip-swatches">${t.swatches.map((s) => `<span style="background:${s}"></span>`).join('')}</span>
          <span>${t.name}</span>
        </button>`
      ).join('');
      uiChipsMount.querySelectorAll('[data-ui-theme]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeUi = UI_THEMES.find((t) => t.id === btn.dataset.uiTheme) || UI_THEMES[0];
          renderChips();
          renderPreview();
        });
      });
    }

    if (blockChipsMount) {
      blockChipsMount.innerHTML = BLOCK_THEMES.map(
        (b) => `
        <button type="button" class="bm-chip-btn ${b.id === activeBlock.id ? 'active' : ''}" data-block-theme="${b.id}">
          <span class="bm-chip-swatches">${b.colors.slice(0, 3).map((s) => `<span style="background:${s}"></span>`).join('')}</span>
          <span>${b.name}</span>
        </button>`
      ).join('');
      blockChipsMount.querySelectorAll('[data-block-theme]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeBlock = BLOCK_THEMES.find((b) => b.id === btn.dataset.blockTheme) || BLOCK_THEMES[0];
          renderChips();
          renderPreview();
        });
      });
    }
  }

  renderChips();
  renderPreview();
})();
