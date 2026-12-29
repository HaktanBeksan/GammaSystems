/* ==========================================================================
   GammaGames (GG) — Sayfayla Bütünleşik, 60fps Hareketli & Doğrudan Tıklanabilir
   Reklam / Stüdyo Vitrin Motoru
   - Sol & Sağ Boydan Boya Hareketli Sütunlar ([data-ad-rail])
   - Sayfa İçi Boydan Boya Panoramik Hareketli Bant ([data-ad-slot])
   - Alt buton yok: reklam yüzeyinin tamamı doğrudan tıklanabilir.
   - 3D dönen küpler, ışık süzmeleri, enerji dalgaları ve paralaks ile canlı görsel.
   - Tipografi görselin atmosferi ve derinliği içine bütünleşik konumlanır.
   ========================================================================== */

(function () {
  if (!window.GAMMA_CONFIG?.adSlots) return;

  const rootPrefix = document.documentElement.dataset.root || './';
  const resolvePath = (p) => (/^(https?:|mailto:|#)/.test(p) ? p : rootPrefix + p);
  const adCfg = window.GAMMA_CONFIG.adSlots;
  const t = (k) => (window.GAMMA_I18N ? window.GAMMA_I18N.t(k) : k);
  const ROTATE_MS = adCfg.rotationIntervalMs || 7200;

  /* ========================================================================
     1. Shared Lightweight 3D Isometric Cube + Volumetric Motion Engine
        One unified rAF loop powers all visible ad canvases cleanly.
     ======================================================================== */
  const CUBE_VERTS = [
    [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
    [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
  ];
  const CUBE_FACES = [
    { idx: [0, 3, 2, 1], n: [0, 0, -1] },
    { idx: [4, 5, 6, 7], n: [0, 0, 1] },
    { idx: [0, 1, 5, 4], n: [0, -1, 0] },
    { idx: [3, 7, 6, 2], n: [0, 1, 0] },
    { idx: [0, 4, 7, 3], n: [-1, 0, 0] },
    { idx: [1, 2, 6, 5], n: [1, 0, 0] },
  ];

  function rotVec(v, rx, ry, rz) {
    let [x, y, z] = v;
    const cx = Math.cos(rx), sx = Math.sin(rx);
    let y1 = y * cx - z * sx;
    let z1 = y * sx + z * cx;
    y = y1; z = z1;
    const cy = Math.cos(ry), sy = Math.sin(ry);
    let x1 = x * cy + z * sy;
    z1 = -x * sy + z * cy;
    x = x1; z = z1;
    const cz = Math.cos(rz), sz = Math.sin(rz);
    x1 = x * cz - y * sz;
    y1 = x * sz + y * cz;
    return [x1, y1, z];
  }

  function hexToRgb(hex) {
    const c = hex.replace('#', '');
    const n = parseInt(c, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function drawShadedCube(ctx, cx, cy, size, rx, ry, rz, colorHex, alpha, isGlass) {
    const verts = CUBE_VERTS.map((v) => rotVec(v, rx, ry, rz));
    const proj = verts.map(([x, y, z]) => {
      const fov = 4.6 / (4.6 - z * 0.45);
      return [cx + x * size * fov, cy + y * size * fov, z];
    });
    const light = [-0.42, -0.68, 0.6];
    const baseRgb = hexToRgb(colorHex);

    const faces = CUBE_FACES.map((f) => {
      const rn = rotVec(f.n, rx, ry, rz);
      const depth = f.idx.reduce((acc, i) => acc + verts[i][2], 0) / 4;
      return { f, rn, depth };
    }).sort((a, b) => a.depth - b.depth);

    for (let i = 0; i < faces.length; i++) {
      const { f, rn } = faces[i];
      if (!isGlass && rn[2] < -0.15) continue;
      const dot = Math.max(0, rn[0] * light[0] + rn[1] * light[1] + rn[2] * light[2]);
      const shade = 0.48 + dot * 0.68;
      const r = Math.min(255, Math.round(baseRgb[0] * shade + (dot > 0.72 ? 26 : 0)));
      const g = Math.min(255, Math.round(baseRgb[1] * shade + (dot > 0.72 ? 26 : 0)));
      const b = Math.min(255, Math.round(baseRgb[2] * shade + (dot > 0.72 ? 26 : 0)));

      ctx.beginPath();
      f.idx.forEach((vi, k) => {
        const [px, py] = proj[vi];
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();

      ctx.fillStyle = `rgba(${r},${g},${b},${(isGlass ? alpha * (0.28 + dot * 0.25) : alpha).toFixed(3)})`;
      ctx.fill();
      ctx.strokeStyle = isGlass
        ? `rgba(240,248,255,${(alpha * 0.52).toFixed(3)})`
        : `rgba(255,255,255,${(alpha * 0.24).toFixed(3)})`;
      ctx.lineWidth = 0.85;
      ctx.stroke();
    }
  }

  function makeParticles(count, seed) {
    const out = [];
    let s = seed || 1337;
    const rnd = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    for (let i = 0; i < count; i++) {
      out.push({
        x: rnd(),
        y: rnd(),
        r: 0.7 + rnd() * 2.1,
        vy: 0.008 + rnd() * 0.018,
        vx: (rnd() - 0.5) * 0.006,
        phase: rnd() * Math.PI * 2,
        size: 6 + rnd() * 10,
        rx: rnd() * Math.PI,
        ry: rnd() * Math.PI,
        vrx: (rnd() - 0.5) * 0.65,
        vry: (rnd() - 0.5) * 0.75,
        glass: rnd() > 0.48,
        colorIdx: i,
      });
    }
    return out;
  }

  const activeCanvases = new Set();
  let rafId = null;

  function drawSceneFrame(inst, timeSec) {
    const { canvas, ctx, mode, isBanner, particles } = inst;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const w = rect.width;
    const h = rect.height;
    ctx.clearRect(0, 0, w, h);

    const scrollShift = ((window.scrollY || 0) * 0.00055);
    const hoverBoost = inst.hovered ? 1.35 : 1;

    // 1. Subtle diagonal volumetric light beam gliding across the artwork
    const sweepPos = ((timeSec * 0.14 + (isBanner ? 0.2 : 0)) % 1.8) - 0.4;
    const beamX = sweepPos * w;
    const beamGrad = ctx.createLinearGradient(beamX - w * 0.35, 0, beamX + w * 0.35, h * 0.85);
    beamGrad.addColorStop(0, 'rgba(255,255,255,0)');
    beamGrad.addColorStop(0.5, `rgba(210,234,255,${isBanner ? 0.065 : 0.075})`);
    beamGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = beamGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Mode-specific living 3D motion
    if (mode === 'bm-beta') {
      const cols = ['#FF5E45', '#38BDF8', '#FBBF24', '#18C479', '#2563EB'];
      const cubeCount = isBanner ? 7 : 6;
      for (let i = 0; i < cubeCount; i++) {
        const p = particles[i];
        const px = isBanner
          ? (0.48 + ((p.x * 0.5 + timeSec * 0.012) % 0.52)) * w
          : (0.14 + p.x * 0.72 + Math.sin(timeSec * 0.5 + p.phase) * 0.06) * w;
        const py = isBanner
          ? (0.18 + ((p.y - timeSec * p.vy * 0.8 + 10) % 0.72)) * h
          : ((p.y - timeSec * p.vy - scrollShift * 0.35 + 10) % 0.78) * h + h * 0.04;
        const sz = (isBanner ? 7.5 : 8.5) + (i % 3) * 3.2;
        const fadeEdge = Math.sin(Math.min(1, Math.max(0, py / (h * 0.85))) * Math.PI);
        drawShadedCube(
          ctx,
          px,
          py,
          sz,
          p.rx + timeSec * p.vrx * hoverBoost + scrollShift * 1.4,
          p.ry + timeSec * p.vry * hoverBoost,
          timeSec * 0.18,
          cols[i % cols.length],
          (0.32 + fadeEdge * 0.36) * (p.glass ? 0.85 : 0.62),
          p.glass
        );
      }
    } else if (mode === 'bm-demo') {
      // Glowing line-clear light pulse + rising radiant blocks
      const pulse = (Math.sin(timeSec * 1.8) + 1) * 0.5;
      const lineY = isBanner ? h * (0.46 + Math.sin(timeSec * 0.5) * 0.14) : h * (0.34 + Math.sin(timeSec * 0.45) * 0.08);
      const streak = ctx.createLinearGradient(0, lineY - 22, w, lineY + 22);
      streak.addColorStop(0, 'rgba(56,189,248,0)');
      streak.addColorStop(0.35, `rgba(251,191,36,${(0.12 + pulse * 0.18).toFixed(3)})`);
      streak.addColorStop(0.65, `rgba(56,189,248,${(0.14 + pulse * 0.18).toFixed(3)})`);
      streak.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.save();
      ctx.translate(w * 0.5, lineY);
      ctx.rotate(isBanner ? -0.06 : 0.28);
      ctx.fillStyle = streak;
      ctx.fillRect(-w * 0.7, -14, w * 1.4, 28);
      ctx.restore();

      const cols = ['#38BDF8', '#FBBF24', '#FF5E45', '#A78BFA'];
      for (let i = 0; i < 5; i++) {
        const p = particles[i];
        const px = isBanner ? (0.44 + p.x * 0.52) * w : (0.16 + p.x * 0.68) * w;
        const py = ((p.y - timeSec * p.vy * 1.2 + 10) % 0.72) * h + h * 0.08;
        drawShadedCube(
          ctx,
          px,
          py,
          7 + (i % 2) * 3,
          p.rx + timeSec * 0.55,
          p.ry + timeSec * 0.65,
          0.2,
          cols[i % cols.length],
          0.42,
          true
        );
      }
    } else if (mode === 'bm-online') {
      // Flowing dual-channel online multiplayer light arcs + signal packets
      const cy = h * 0.36;
      const amp = Math.min(w * 0.28, 42);
      for (let strand = 0; strand < 2; strand++) {
        ctx.beginPath();
        for (let step = 0; step <= 28; step++) {
          const u = step / 28;
          const x = u * w;
          const wave = Math.sin(u * Math.PI * 2.2 - timeSec * (strand === 0 ? 2.1 : -1.7) + strand * 1.6) * amp * Math.sin(u * Math.PI);
          const y = cy + wave + (strand === 0 ? -12 : 14);
          if (step === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = strand === 0 ? 'rgba(56,189,248,0.42)' : 'rgba(255,112,88,0.38)';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Traveling signal orb
        const tOrb = ((timeSec * (strand === 0 ? 0.36 : 0.29) + strand * 0.5) % 1);
        const ox = strand === 0 ? tOrb * w : (1 - tOrb) * w;
        const oy = cy + Math.sin(tOrb * Math.PI * 2.2 - timeSec * (strand === 0 ? 2.1 : -1.7) + strand * 1.6) * amp * Math.sin(tOrb * Math.PI) + (strand === 0 ? -12 : 14);
        const og = ctx.createRadialGradient(ox, oy, 0, ox, oy, 11);
        og.addColorStop(0, strand === 0 ? 'rgba(186,230,253,0.9)' : 'rgba(254,205,211,0.9)');
        og.addColorStop(1, 'rgba(56,189,248,0)');
        ctx.fillStyle = og;
        ctx.beginPath();
        ctx.arc(ox, oy, 11, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (mode === 'gg-roadmap') {
      // Architectural brushed silver & translucent cobalt cubes matching homepage scene3d.js!
      const cols = ['#E2E8F0', '#94A3B8', '#3B82F6', '#CBD5E1', '#60A5FA'];
      const count = isBanner ? 7 : 6;
      for (let i = 0; i < count; i++) {
        const p = particles[i];
        const px = isBanner
          ? (0.5 + ((p.x * 0.46 + Math.sin(timeSec * 0.3 + p.phase) * 0.04))) * w
          : (0.16 + p.x * 0.68 + Math.sin(timeSec * 0.4 + p.phase) * 0.05) * w;
        const py = isBanner
          ? (0.15 + ((p.y - timeSec * p.vy * 0.7 + 10) % 0.72)) * h
          : ((p.y - timeSec * p.vy * 0.9 - scrollShift * 0.3 + 10) % 0.76) * h + h * 0.05;
        drawShadedCube(
          ctx,
          px,
          py,
          (isBanner ? 8 : 9.5) + (i % 3) * 2.8,
          p.rx + timeSec * p.vrx * 0.7 + scrollShift,
          p.ry + timeSec * p.vry * 0.7,
          timeSec * 0.12,
          cols[i % cols.length],
          p.glass ? 0.58 : 0.45,
          p.glass
        );
      }
    } else if (mode === 'gg-themes') {
      // Flowing liquid-glass prismatic color ribbons
      const hues = [
        'rgba(56,189,248,0.16)',
        'rgba(249,115,22,0.13)',
        'rgba(167,139,250,0.16)',
        'rgba(52,211,153,0.13)',
      ];
      hues.forEach((col, i) => {
        const cx = w * (0.3 + 0.4 * Math.sin(timeSec * 0.42 + i * 1.6));
        const cy = h * (0.2 + i * 0.14 + 0.05 * Math.cos(timeSec * 0.55 + i));
        const rad = Math.max(w * 0.65, 90);
        const gr = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
        gr.addColorStop(0, col);
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gr;
        ctx.fillRect(0, 0, w, h);
      });
    } else {
      // Optical crystal concentric rings & delicate prism shimmer (gg-a11y)
      const cx = w * 0.5;
      const cy = h * 0.34;
      for (let r = 0; r < 3; r++) {
        const radius = 26 + r * 24 + Math.sin(timeSec * 1.1 + r * 1.2) * 5;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, timeSec * (0.35 - r * 0.1), timeSec * (0.35 - r * 0.1) + Math.PI * 1.55);
        ctx.strokeStyle = `rgba(186,230,253,${(0.28 - r * 0.06).toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    }

    // 3. Delicate ambient depth motes (floating gracefully across full height including soft shimmer over typography!)
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const mx = ((p.x + Math.sin(timeSec * 0.35 + p.phase) * 0.04 + 1) % 1) * w;
      const my = ((p.y - timeSec * p.vy * 0.75 + 10) % 1) * h;
      const twinkle = 0.22 + 0.55 * ((Math.sin(timeSec * 1.6 + p.phase) + 1) * 0.5);
      ctx.beginPath();
      ctx.arc(mx, my, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(226,240,255,${(twinkle * 0.45).toFixed(3)})`;
      ctx.fill();
    }
  }

  function tickCanvases(nowMs) {
    if (!activeCanvases.size) {
      rafId = null;
      return;
    }
    const reduced = Boolean(window.GAMMA_A11Y?.isReducedMotion?.());
    const tSec = reduced ? 1.6 : nowMs * 0.001;

    if (!document.hidden) {
      activeCanvases.forEach((inst) => {
        if (!document.contains(inst.canvas)) {
          activeCanvases.delete(inst);
          return;
        }
        if (reduced && inst.staticDrawn) return;
        drawSceneFrame(inst, tSec);
        if (reduced) inst.staticDrawn = true;
      });
    }

    if (!reduced) {
      rafId = requestAnimationFrame(tickCanvases);
    } else {
      rafId = null;
    }
  }

  function registerCanvas(canvas, mode, isBanner, hostEl) {
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const inst = {
      canvas,
      ctx,
      mode: mode || 'gg-roadmap',
      isBanner: Boolean(isBanner),
      hovered: false,
      staticDrawn: false,
      particles: makeParticles(isBanner ? 22 : 16, (mode || 'gg').length * 917 + (isBanner ? 73 : 19)),
    };
    if (hostEl) {
      hostEl.addEventListener('mouseenter', () => { inst.hovered = true; });
      hostEl.addEventListener('mouseleave', () => { inst.hovered = false; });
    }
    activeCanvases.add(inst);
    if (!rafId) rafId = requestAnimationFrame(tickCanvases);
    return inst;
  }

  if (window.GAMMA_A11Y?.onChange) {
    window.GAMMA_A11Y.onChange(() => {
      activeCanvases.forEach((inst) => { inst.staticDrawn = false; });
      if (!rafId && activeCanvases.size) rafId = requestAnimationFrame(tickCanvases);
    });
  }

  /* Subtle pointer parallax inside living ad canvases */
  function attachParallax(container) {
    if (!container) return;
    container.addEventListener('pointermove', (e) => {
      if (window.GAMMA_A11Y?.isReducedMotion?.()) return;
      const r = container.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      container.style.setProperty('--ad-px', `${(nx * -8).toFixed(1)}px`);
      container.style.setProperty('--ad-py', `${(ny * -8).toFixed(1)}px`);
    }, { passive: true });
    container.addEventListener('pointerleave', () => {
      container.style.setProperty('--ad-px', '0px');
      container.style.setProperty('--ad-py', '0px');
    });
  }

  function renderExternalAd(adObj, isRail) {
    const label = adObj.label || t('adBadge');
    if (adObj.html) {
      return `
        <div class="${isRail ? 'ad-rail-inner ad-rail-external' : 'promo-slot-banner'}">
          <span class="ad-rail-kicker ad-ext-kicker">${label}</span>
          <div class="external-ad-body">${adObj.html}</div>
        </div>
      `;
    }
    if (isRail) {
      return `
        <div class="ad-rail-inner">
          <a class="ad-rail-hit" href="${adObj.href || '#'}" target="_blank" rel="noopener noreferrer sponsored" aria-label="${adObj.title || label}">
            ${adObj.imageUrl ? `<img src="${adObj.imageUrl}" alt="${adObj.alt || label}" class="ad-rail-bg-img" />` : ''}
            <div class="ad-rail-scrim" aria-hidden="true"></div>
            <div class="ad-rail-top-label"><span class="ad-rail-kicker">${label}</span></div>
            ${
              adObj.title || adObj.desc
                ? `<div class="ad-rail-embedded">
                    ${adObj.title ? `<div class="ad-rail-title">${adObj.title}</div>` : ''}
                    ${adObj.desc ? `<p class="ad-rail-desc">${adObj.desc}</p>` : ''}
                  </div>`
                : ''
            }
          </a>
        </div>
      `;
    }
    return `
      <div class="promo-slot-banner">
        <a class="promo-banner-hit" href="${adObj.href || '#'}" target="_blank" rel="noopener noreferrer sponsored" aria-label="${adObj.title || label}">
          ${adObj.imageUrl ? `<img src="${adObj.imageUrl}" alt="${adObj.alt || label}" class="promo-bg-img" />` : ''}
          <div class="promo-bg-scrim" aria-hidden="true"></div>
          <div class="container promo-slot-card">
            <div class="promo-slot-copy">
              <div class="promo-slot-meta"><span class="promo-slot-badge">${label}</span></div>
              ${adObj.title ? `<div class="promo-slot-title">${adObj.title}</div>` : ''}
              ${adObj.desc ? `<div class="promo-slot-desc">${adObj.desc}</div>` : ''}
            </div>
          </div>
        </a>
      </div>
    `;
  }

  /* ========================================================================
     2. Seamless Living Skyscraper Side Rails (Directly Clickable, No Button)
     ======================================================================== */
  const rails = Array.from(document.querySelectorAll('[data-ad-rail]'));
  rails.forEach((railEl) => {
    const side = railEl.getAttribute('data-ad-rail');
    const slotKey = side === 'right' ? 'home-right' : 'home-left';
    const hiddenClass = side === 'right' ? 'rail-right-hidden' : 'rail-left-hidden';
    const slides = side === 'right' ? (adCfg.rightRailSlides || []) : (adCfg.leftRailSlides || []);
    const externalAd = adCfg.adNetworkEnabled ? adCfg.externalAds?.[slotKey] : null;
    if (!externalAd && !slides.length) return;

    let idx = 0;
    let paused = false;
    let dismissed = false;
    let timer = null;
    let currentCanvasInst = null;

    function cleanupCanvas() {
      if (currentCanvasInst) {
        activeCanvases.delete(currentCanvasInst);
        currentCanvasInst = null;
      }
    }

    function renderRail() {
      cleanupCanvas();
      if (dismissed) {
        railEl.classList.add('is-dismissed');
        document.documentElement.classList.add(hiddenClass);
        railEl.innerHTML = '';
        return;
      }
      railEl.classList.remove('is-dismissed');
      document.documentElement.classList.remove(hiddenClass);

      if (externalAd) {
        railEl.innerHTML = renderExternalAd(externalAd, true);
        return;
      }

      const slide = slides[idx % slides.length];
      const href = resolvePath(slide.href);
      const isAction = Boolean(slide.action);
      const imgSrc = slide.imagePath ? resolvePath(slide.imagePath) : '';
      const slideTitle = t(slide.titleKey);
      const slideCta = t(slide.ctaKey);

      const transitionTarget =
        isAction || slide.externalDownload
          ? ''
          : slide.href.includes('block-master') && !slide.href.includes('#')
            ? 'data-card-transition="block-master"'
            : slide.href.includes('roadmap') && !slide.href.includes('#')
              ? 'data-card-transition="roadmap"'
              : '';

      const innerArtworkHtml = `
        ${imgSrc ? `<img src="${imgSrc}" alt="" class="ad-rail-bg-img" aria-hidden="true" />` : ''}
        <canvas class="ad-live-canvas" aria-hidden="true"></canvas>
        <div class="ad-rail-scrim" aria-hidden="true"></div>
        <div class="ad-rail-top-label">
          <span class="ad-rail-kicker">${t('adRailLabel')}</span>
        </div>
        <div class="ad-rail-embedded">
          <div class="ad-rail-tag" style="--slide-accent:${slide.accent}">
            <span class="ad-tag-bar" aria-hidden="true"></span>
            <span>${t(slide.badgeKey)}</span>
          </div>
          <div class="ad-rail-title">${slideTitle}</div>
          <p class="ad-rail-desc">${t(slide.descKey)}</p>
          <div class="ad-inline-cue" style="--slide-accent:${slide.accent}">
            <span>${slideCta}</span>
            <svg class="ad-cue-arrow" width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M4.5 11.5L11.5 4.5M11.5 4.5H6M11.5 4.5V10" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
        </div>
        <div class="ad-foreground-sheen" aria-hidden="true"></div>
      `;

      const hitTag = isAction
        ? `<button type="button" class="ad-rail-hit" data-rail-action="${slide.action}" aria-label="${slideTitle} — ${slideCta}">${innerArtworkHtml}</button>`
        : `<a
            href="${href}"
            ${transitionTarget}
            ${slide.externalDownload ? `download="${slide.downloadName || 'BlockMaster-Beta.apk'}" rel="noopener noreferrer"` : ''}
            class="ad-rail-hit"
            aria-label="${slideTitle} — ${slideCta}"
          >${innerArtworkHtml}</a>`;

      railEl.innerHTML = `
        <div class="ad-rail-inner" data-rail-slide="${slide.id}" style="--rot-ms:${ROTATE_MS}ms">
          ${hitTag}
          <button type="button" class="rail-dismiss-btn" aria-label="${t('adRailHide')}" title="${t('adRailHide')}">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
          <div class="ad-rail-progress" role="tablist" aria-label="${t('adRailLabel')}">
            ${slides
              .map(
                (_, i) =>
                  `<button type="button" class="rail-seg ${i === idx ? 'active' : ''}" data-rail-idx="${i}" aria-label="Slayt ${i + 1}"><span></span></button>`
              )
              .join('')}
          </div>
        </div>
      `;

      const innerEl = railEl.querySelector('.ad-rail-inner');
      attachParallax(innerEl);
      currentCanvasInst = registerCanvas(railEl.querySelector('.ad-live-canvas'), slide.visual, false, innerEl);

      railEl.querySelector('.rail-dismiss-btn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        dismissed = true;
        if (timer) clearInterval(timer);
        renderRail();
      });

      railEl.querySelector('[data-rail-action]')?.addEventListener('click', (e) => {
        const act = e.currentTarget.getAttribute('data-rail-action');
        if (act === 'open-drawer') window.GAMMA_NAV?.openDrawer?.();
        if (act === 'open-a11y') window.GAMMA_A11Y?.open?.();
      });

      railEl.querySelectorAll('[data-rail-idx]').forEach((seg) => {
        seg.addEventListener('click', (e) => {
          e.stopPropagation();
          idx = Number(seg.getAttribute('data-rail-idx')) || 0;
          renderRail();
          resetRailTimer();
        });
      });
    }

    function resetRailTimer() {
      if (timer) clearInterval(timer);
      if (externalAd || dismissed) return;
      timer = setInterval(() => {
        if (paused || dismissed || window.GAMMA_A11Y?.isReducedMotion?.()) return;
        idx = (idx + 1) % slides.length;
        renderRail();
      }, ROTATE_MS);
    }

    railEl.addEventListener('mouseenter', () => {
      paused = true;
      railEl.classList.add('is-paused');
    });
    railEl.addEventListener('mouseleave', () => {
      paused = false;
      railEl.classList.remove('is-paused');
    });
    railEl.addEventListener('focusin', () => { paused = true; });
    railEl.addEventListener('focusout', () => { paused = false; });

    renderRail();
    if (side === 'right') {
      setTimeout(resetRailTimer, Math.round(ROTATE_MS * 0.5));
    } else {
      resetRailTimer();
    }

    if (window.GAMMA_I18N) window.GAMMA_I18N.onChange(renderRail);
  });

  /* ========================================================================
     3. Editorial News, Announcements & Site Briefing Hub ([data-newsroom-mount])
        Pure informational section (NOT an ad): filters + living 60fps 3D
        featured briefing stage + interactive story selector strip below.
     ======================================================================== */
  const newsMounts = Array.from(document.querySelectorAll('[data-newsroom-mount]'));
  const newsCfg = window.GAMMA_CONFIG?.newsroom;
  const allNewsItems = newsCfg?.items || [];
  const NEWS_ROTATE_MS = newsCfg?.rotationIntervalMs || 8200;

  newsMounts.forEach((mountEl) => {
    if (!allNewsItems.length) return;

    let filterCat = 'all'; // 'all' | 'news' | 'site'
    let idx = 0;
    let paused = false;
    let timer = null;
    let currentCanvasInst = null;

    function getVisibleItems() {
      if (filterCat === 'all') return allNewsItems;
      return allNewsItems.filter((item) => item.category === filterCat);
    }

    function cleanupCanvas() {
      if (currentCanvasInst) {
        activeCanvases.delete(currentCanvasInst);
        currentCanvasInst = null;
      }
    }

    function renderNewsroom() {
      cleanupCanvas();
      const items = getVisibleItems();
      if (!items.length) return;
      if (idx >= items.length) idx = 0;

      const active = items[idx];
      const href = resolvePath(active.href);
      const isAction = Boolean(active.action);
      const imgSrc = active.imagePath ? resolvePath(active.imagePath) : '';
      const imgPos = active.imagePos || 'center center';
      const titleText = t(active.titleKey);
      const descText = t(active.descKey);
      const cueText = t(active.cueKey);

      const transitionTarget =
        isAction
          ? ''
          : active.href.includes('block-master') && !active.href.includes('#')
            ? 'data-card-transition="block-master"'
            : active.href.includes('roadmap') && !active.href.includes('#')
              ? 'data-card-transition="roadmap"'
              : '';

      const stageInnerHtml = `
        ${imgSrc ? `<img src="${imgSrc}" alt="" class="promo-bg-img" style="object-position:${imgPos}" aria-hidden="true" />` : ''}
        <canvas class="ad-live-canvas" aria-hidden="true"></canvas>
        <div class="promo-bg-scrim news-hero-scrim" aria-hidden="true"></div>
        <div class="container news-hero-inner">
          <div class="news-hero-copy">
            <div class="news-hero-meta" style="--slide-accent:${active.accent}">
              <span class="ad-tag-bar" aria-hidden="true"></span>
              <span class="news-hero-tag">${t(active.tagKey)}</span>
              <span class="promo-meta-dot" aria-hidden="true">&middot;</span>
              <span class="news-hero-status">${t(active.statusKey)}</span>
            </div>
            <h3 class="news-hero-title">${titleText}</h3>
            <p class="news-hero-desc">${descText}</p>
            <div class="ad-inline-cue news-inline-cue" style="--slide-accent:${active.accent}">
              <span>${cueText}</span>
              <svg class="ad-cue-arrow" width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M4.5 11.5L11.5 4.5M11.5 4.5H6M11.5 4.5V10" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
          </div>
        </div>
        <div class="ad-foreground-sheen" aria-hidden="true"></div>
      `;

      const hitHtml = isAction
        ? `<button type="button" class="news-hero-hit" data-news-action="${active.action}" aria-label="${titleText} — ${cueText}">${stageInnerHtml}</button>`
        : `<a href="${href}" ${transitionTarget} class="news-hero-hit" aria-label="${titleText} — ${cueText}">${stageInnerHtml}</a>`;

      mountEl.innerHTML = `
        <div class="container">
          <div class="newsroom-head">
            <div>
              <div class="eyebrow">${t('newsSectionEyebrow')}</div>
              <h2 class="newsroom-heading">${t('newsSectionTitle')}</h2>
            </div>
            <div class="news-filter-pills" role="tablist" aria-label="${t('newsSectionEyebrow')}">
              <button type="button" role="tab" aria-selected="${filterCat === 'all'}" class="news-filter-pill ${filterCat === 'all' ? 'active' : ''}" data-news-filter="all">${t('nsFilterAll')}</button>
              <button type="button" role="tab" aria-selected="${filterCat === 'news'}" class="news-filter-pill ${filterCat === 'news' ? 'active' : ''}" data-news-filter="news">${t('newsFilterNews')}</button>
              <button type="button" role="tab" aria-selected="${filterCat === 'site'}" class="news-filter-pill ${filterCat === 'site' ? 'active' : ''}" data-news-filter="site">${t('newsFilterSite')}</button>
            </div>
          </div>
        </div>

        <div class="news-hero-stage" data-news-slide="${active.id}" style="--rot-ms:${NEWS_ROTATE_MS}ms">
          ${hitHtml}
          <div class="news-nav-controls" aria-label="${t('newsSectionEyebrow')}">
            <button type="button" class="news-nav-btn" data-news-dir="-1" aria-label="${t('newsPrevLabel')}" title="${t('newsPrevLabel')}">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M10 3.5L5.5 8L10 12.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
            <span class="news-nav-counter">${String(idx + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}</span>
            <button type="button" class="news-nav-btn" data-news-dir="1" aria-label="${t('newsNextLabel')}" title="${t('newsNextLabel')}">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
          </div>
        </div>

        <div class="container">
          <div class="news-story-strip" role="tablist" aria-label="${t('newsSectionEyebrow')}">
            ${items
              .map(
                (item, i) => `
              <button
                type="button"
                role="tab"
                aria-selected="${i === idx}"
                class="news-story-tab ${i === idx ? 'is-active' : ''}"
                data-news-pick="${i}"
                style="--slide-accent:${item.accent};--rot-ms:${NEWS_ROTATE_MS}ms"
              >
                <span class="news-tab-progress" aria-hidden="true"><span></span></span>
                <span class="news-tab-meta">
                  <span class="news-tab-tag">${t(item.tagKey)}</span>
                  <span class="news-tab-idx">${String(i + 1).padStart(2, '0')}</span>
                </span>
                <span class="news-tab-title">${t(item.shortTitleKey)}</span>
              </button>`
              )
              .join('')}
          </div>
        </div>
      `;

      const stageEl = mountEl.querySelector('.news-hero-stage');
      attachParallax(stageEl);
      currentCanvasInst = registerCanvas(mountEl.querySelector('.ad-live-canvas'), active.visual, true, stageEl);

      mountEl.querySelectorAll('[data-news-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const next = btn.getAttribute('data-news-filter') || 'all';
          if (filterCat === next) return;
          filterCat = next;
          idx = 0;
          renderNewsroom();
          resetNewsTimer();
        });
      });

      mountEl.querySelectorAll('[data-news-pick]').forEach((tab) => {
        tab.addEventListener('click', () => {
          idx = Number(tab.getAttribute('data-news-pick')) || 0;
          renderNewsroom();
          resetNewsTimer();
        });
      });

      mountEl.querySelectorAll('[data-news-dir]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const dir = Number(btn.getAttribute('data-news-dir')) || 1;
          const total = getVisibleItems().length;
          idx = (idx + dir + total) % total;
          renderNewsroom();
          resetNewsTimer();
        });
      });

      mountEl.querySelector('[data-news-action]')?.addEventListener('click', (e) => {
        const act = e.currentTarget.getAttribute('data-news-action');
        if (act === 'open-drawer') window.GAMMA_NAV?.openDrawer?.();
        if (act === 'open-a11y') window.GAMMA_A11Y?.open?.();
      });
    }

    function resetNewsTimer() {
      if (timer) clearInterval(timer);
      timer = setInterval(() => {
        if (paused || window.GAMMA_A11Y?.isReducedMotion?.()) return;
        const total = getVisibleItems().length;
        if (total <= 1) return;
        idx = (idx + 1) % total;
        renderNewsroom();
      }, NEWS_ROTATE_MS);
    }

    mountEl.addEventListener('mouseenter', () => {
      paused = true;
      mountEl.classList.add('is-paused');
    });
    mountEl.addEventListener('mouseleave', () => {
      paused = false;
      mountEl.classList.remove('is-paused');
    });
    mountEl.addEventListener('focusin', () => { paused = true; });
    mountEl.addEventListener('focusout', () => { paused = false; });

    renderNewsroom();
    resetNewsTimer();

    if (window.GAMMA_I18N) {
      window.GAMMA_I18N.onChange(renderNewsroom);
    }
  });
})();
