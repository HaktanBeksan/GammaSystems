/* ==========================================================================
   GammaSystems — Frameless Scroll-Reactive 3D Sculptural Block Canvas
   Zero boxy borders: renders seamlessly inside hero & page backdrop.
   Supports both:
     - data-scene="studio"       (Silver anodized + frosted translucent glass cubes)
     - data-scene="block-master" (Glossy tactile Block Master signature color cubes)
   Morphs formation, rotation direction, and spatial position smoothly on scroll.
   ========================================================================== */

(function () {
  const canvases = Array.from(document.querySelectorAll('canvas[data-scene]'));
  if (!canvases.length) return;

  const prefersReduced = false;

  // Unit cube geometry (8 vertices, 6 quad faces with outward winding)
  const CUBE_VERTS = [
    [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
    [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
  ];

  const CUBE_FACES = [
    { idx: [0, 3, 2, 1], n: [0, 0, -1] }, // back
    { idx: [4, 5, 6, 7], n: [0, 0, 1] },  // front
    { idx: [0, 1, 5, 4], n: [0, -1, 0] }, // top
    { idx: [3, 7, 6, 2], n: [0, 1, 0] },  // bottom
    { idx: [0, 4, 7, 3], n: [-1, 0, 0] }, // left
    { idx: [1, 2, 6, 5], n: [1, 0, 0] },  // right
  ];

  function rotVec(v, rx, ry, rz) {
    let [x, y, z] = v;
    // Rotate X
    const cx = Math.cos(rx), sx = Math.sin(rx);
    let y1 = y * cx - z * sx;
    let z1 = y * sx + z * cx;
    y = y1; z = z1;
    // Rotate Y
    const cy = Math.cos(ry), sy = Math.sin(ry);
    let x1 = x * cy + z * sy;
    z1 = -x * sy + z * cy;
    x = x1; z = z1;
    // Rotate Z
    const cz = Math.cos(rz), sz = Math.sin(rz);
    x1 = x * cz - y * sz;
    y1 = x * sz + y * cz;
    return [x1, y1, z];
  }

  function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    const n = parseInt(clean, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function mixRgb(a, b, f) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * f),
      Math.round(a[1] + (b[1] - a[1]) * f),
      Math.round(a[2] + (b[2] - a[2]) * f),
    ];
  }

  function getStudioPalette() {
    const html = document.documentElement;
    const siteTheme = html.getAttribute('data-site-theme') || 'light';
    if (siteTheme === 'game-block-master') {
      return {
        isDark: true,
        silver: ['#CBD5E1', '#64748B', '#1E3A68'],
        glass: 'rgba(186, 230, 253, ',
        glassStroke: 'rgba(224, 242, 254, 0.45)',
        ceramic: ['#E2E8F0', '#94A3B8', '#334155'],
        accent: ['#38BDF8', '#2563EB', '#FF5E45'],
        shadow: 'rgba(4, 10, 24, 0.28)',
      };
    }
    if (siteTheme === 'midnight') {
      return {
        isDark: true,
        silver: ['#EDE9FE', '#9C8CC9', '#312554'],
        glass: 'rgba(221, 214, 254, ',
        glassStroke: 'rgba(237, 233, 254, 0.36)',
        ceramic: ['#DDD6FE', '#7C6FA6', '#211A3A'],
        accent: ['#A78BFA', '#8B5CF6', '#C4B5FD'],
        shadow: 'rgba(6, 4, 16, 0.36)',
      };
    }
    if (siteTheme === 'ember') {
      return {
        isDark: true,
        silver: ['#F5EDE4', '#A89784', '#3B3128'],
        glass: 'rgba(253, 230, 188, ',
        glassStroke: 'rgba(255, 240, 214, 0.32)',
        ceramic: ['#E5D8C9', '#8A7866', '#28211B'],
        accent: ['#F59E0B', '#D97706', '#FBBF24'],
        shadow: 'rgba(0, 0, 0, 0.38)',
      };
    }
    if (siteTheme === 'dark' || siteTheme === 'nordic') {
      return {
        isDark: true,
        silver: ['#E5E7EB', '#8A93A2', '#2D3440'],
        glass: 'rgba(215, 232, 255, ',
        glassStroke: 'rgba(255, 255, 255, 0.34)',
        ceramic: ['#CBD5E1', '#6B7280', '#1F242D'],
        accent: ['#60A5FA', '#94A3B8', '#38BDF8'],
        shadow: 'rgba(0, 0, 0, 0.32)',
      };
    }
    if (siteTheme === 'ocean') {
      return {
        isDark: false,
        silver: ['#F4FAFD', '#B0D0E2', '#648CA4'],
        glass: 'rgba(214, 239, 252, ',
        glassStroke: 'rgba(255, 255, 255, 0.82)',
        ceramic: ['#FAFDFF', '#D1E6F2', '#82A7BE'],
        accent: ['#0284C7', '#7DD3FC', '#94A3B8'],
        shadow: 'rgba(15, 36, 51, 0.08)',
      };
    }
    if (siteTheme === 'sunset') {
      return {
        isDark: false,
        silver: ['#FFF9F4', '#DFC5B4', '#9A7967'],
        glass: 'rgba(254, 233, 216, ',
        glassStroke: 'rgba(255, 255, 255, 0.84)',
        ceramic: ['#FFFCFA', '#EEDAC9', '#AD8C79'],
        accent: ['#FDBA74', '#FB923C', '#E8D5C4'],
        shadow: 'rgba(36, 25, 20, 0.08)',
      };
    }
    if (siteTheme === 'rose') {
      return {
        isDark: false,
        silver: ['#FFF8FA', '#DEC2CD', '#9B7585'],
        glass: 'rgba(252, 228, 237, ',
        glassStroke: 'rgba(255, 255, 255, 0.84)',
        ceramic: ['#FFFBFD', '#EED7E0', '#B08999'],
        accent: ['#FDA4AF', '#F472B6', '#EAD7DF'],
        shadow: 'rgba(38, 22, 28, 0.08)',
      };
    }
    if (siteTheme === 'sage') {
      return {
        isDark: false,
        silver: ['#F1F5F3', '#B4C6BE', '#6B8279'],
        glass: 'rgba(220, 244, 236, ',
        glassStroke: 'rgba(255, 255, 255, 0.78)',
        ceramic: ['#FAFCFB', '#D7E3DD', '#8EA49B'],
        accent: ['#0F766E', '#5EEAD4', '#94A3B8'],
        shadow: 'rgba(15, 45, 36, 0.08)',
      };
    }
    return {
      isDark: false,
      silver: ['#F8FAFC', '#C7CFD9', '#7B8494'],
      glass: 'rgba(235, 244, 255, ',
      glassStroke: 'rgba(255, 255, 255, 0.85)',
      ceramic: ['#FFFFFF', '#E2E6EC', '#9AA2B1'],
      accent: ['#D8E5F8', '#B8C4D4', '#E8EDF5'],
      shadow: 'rgba(15, 23, 42, 0.085)',
    };
  }

  function createStudioBlocks() {
    // 11 sculptural blocks: cluster coordinates (a) -> scroll-morphed wide diagonal formation (b)
    return [
      { kind: 'silver', sz: 54, ax: 0, ay: -6, az: 0, bx: -140, by: -30, bz: 45, rx: 0.55, ry: 0.72, rz: 0.1, spd: 0.45, dir: 1 },
      { kind: 'glass', sz: 48, ax: 62, ay: -38, az: 52, bx: 155, by: -65, bz: 95, rx: 0.35, ry: -0.6, rz: 0.25, spd: 0.55, dir: -1 },
      { kind: 'glass', sz: 62, ax: -86, ay: 36, az: -20, bx: -260, by: 58, bz: 30, rx: 0.7, ry: 0.45, rz: -0.15, spd: 0.38, dir: 1 },
      { kind: 'ceramic', sz: 52, ax: -115, ay: -68, az: -45, bx: -225, by: -92, bz: -35, rx: 0.48, ry: 0.9, rz: 0.2, spd: 0.42, dir: -1 },
      { kind: 'silver', sz: 44, ax: 18, ay: -94, az: -30, bx: 48, by: -120, bz: -10, rx: 0.82, ry: 0.35, rz: -0.22, spd: 0.52, dir: 1 },
      { kind: 'ceramic', sz: 56, ax: 138, ay: 56, az: -15, bx: 270, by: 72, bz: 35, rx: 0.25, ry: 1.1, rz: 0.12, spd: 0.36, dir: -1 },
      { kind: 'glass', sz: 38, ax: 156, ay: -68, az: 35, bx: 285, by: -85, bz: 70, rx: 0.65, ry: -0.8, rz: 0.3, spd: 0.62, dir: 1 },
      { kind: 'silver', sz: 46, ax: 6, ay: 96, az: 25, bx: -42, by: 118, bz: 60, rx: 0.4, ry: -0.45, rz: 0.18, spd: 0.48, dir: -1 },
      { kind: 'glass', sz: 34, ax: -175, ay: 72, az: 45, bx: -315, by: 15, bz: 85, rx: 0.9, ry: 0.5, rz: -0.3, spd: 0.58, dir: 1 },
      { kind: 'silver', sz: 28, ax: -215, ay: -18, az: 20, bx: -105, by: -125, bz: 65, rx: 0.3, ry: 0.8, rz: 0.22, spd: 0.68, dir: -1 },
      { kind: 'silver', sz: 30, ax: 215, ay: 4, az: 15, bx: 180, by: 112, bz: 55, rx: 0.72, ry: -0.5, rz: -0.18, spd: 0.64, dir: 1 },
    ];
  }

  function createBlockMasterBlocks() {
    // Authentic Block Master tactile colors: coral, amber, cobalt, sky cyan, emerald
    const cols = ['#FF5E45', '#FBBF24', '#2563EB', '#38BDF8', '#18C479'];
    return [
      { kind: 'glossy', col: cols[1], sz: 46, ax: 0, ay: -42, az: 10, bx: -110, by: -70, bz: 55, rx: 0.55, ry: 0.75, rz: 0.08, spd: 0.48, dir: 1 },
      { kind: 'glossy', col: cols[0], sz: 48, ax: -62, ay: 18, az: 42, bx: -195, by: 48, bz: 82, rx: 0.42, ry: -0.62, rz: 0.18, spd: 0.54, dir: -1 },
      { kind: 'glossy', col: cols[3], sz: 48, ax: 64, ay: 16, az: 38, bx: 185, by: -25, bz: 78, rx: 0.6, ry: 0.5, rz: -0.15, spd: 0.5, dir: 1 },
      { kind: 'glossy', col: cols[2], sz: 42, ax: -18, ay: 78, az: -10, bx: 55, by: 105, bz: 35, rx: 0.36, ry: 0.9, rz: 0.22, spd: 0.46, dir: -1 },
      { kind: 'glossy', col: cols[4], sz: 40, ax: 82, ay: -68, az: -25, bx: 210, by: -105, bz: 25, rx: 0.75, ry: -0.45, rz: 0.14, spd: 0.58, dir: 1 },
      { kind: 'glossy', col: cols[2], sz: 38, ax: -96, ay: -58, az: -35, bx: -220, by: -88, bz: -10, rx: 0.62, ry: 0.4, rz: -0.25, spd: 0.44, dir: 1 },
      { kind: 'glossy', col: cols[1], sz: 36, ax: 122, ay: 68, az: 10, bx: 245, by: 84, bz: 48, rx: 0.3, ry: -0.82, rz: 0.2, spd: 0.6, dir: -1 },
      { kind: 'glossy', col: cols[4], sz: 34, ax: -130, ay: 82, az: -15, bx: -115, by: 118, bz: 30, rx: 0.8, ry: 0.55, rz: -0.12, spd: 0.52, dir: 1 },
      { kind: 'glossy', col: cols[0], sz: 32, ax: 32, ay: -108, az: 35, bx: 118, by: -118, bz: 72, rx: 0.48, ry: -0.35, rz: 0.26, spd: 0.64, dir: -1 },
      { kind: 'glossy', col: cols[3], sz: 30, ax: -152, ay: -4, az: 55, bx: -265, by: -18, bz: 95, rx: 0.25, ry: 0.78, rz: -0.2, spd: 0.66, dir: 1 },
    ];
  }

  function initScene(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sceneType = canvas.dataset.scene || 'studio';
    const blocks = sceneType === 'block-master' ? createBlockMasterBlocks() : createStudioBlocks();

    let width = 0;
    let height = 0;
    let dpr = 1;

    let targetScroll = 0;
    let smoothScroll = 0;
    let ptrX = 0;
    let ptrY = 0;
    let smoothPtrX = 0;
    let smoothPtrY = 0;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(280, rect.width);
      height = Math.max(240, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function updateScroll() {
      const heroEl = canvas.closest('section') || document.body;
      const rect = heroEl.getBoundingClientRect();
      const span = Math.max(420, rect.height + 220);
      const raw = (-rect.top) / span;
      targetScroll = Math.max(0, Math.min(1.15, raw));
    }

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener(
      'pointermove',
      (e) => {
        ptrX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        ptrY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      },
      { passive: true }
    );

    resize();
    updateScroll();

    const lightDir = [0.42, -0.68, 0.6];
    const lightLen = Math.hypot(...lightDir);
    const L = lightDir.map((v) => v / lightLen);

    let rafId = null;
    const isReduced = () => Boolean(prefersReduced || window.GAMMA_A11Y?.isReducedMotion?.());

    function drawFrame(nowMs) {
      rafId = null;
      const reduced = isReduced();
      const t = reduced ? 0 : nowMs * 0.001;
      if (reduced) {
        smoothScroll = 0;
        smoothPtrX = 0;
        smoothPtrY = 0;
      } else {
        smoothScroll += (targetScroll - smoothScroll) * 0.085;
        smoothPtrX += (ptrX - smoothPtrX) * 0.06;
        smoothPtrY += (ptrY - smoothPtrY) * 0.06;
      }

      ctx.clearRect(0, 0, width, height);

      const scaleFactor = Math.min(1.15, Math.max(0.56, width / 960));
      const fov = 760 * scaleFactor;
      const cx = width * 0.5 + smoothScroll * (sceneType === 'block-master' ? -28 : 22) * scaleFactor + smoothPtrX * 14;
      const cy = height * 0.5 + smoothScroll * 32 * scaleFactor + smoothPtrY * 10;

      const studioPal = sceneType === 'studio' ? getStudioPalette() : null;

      // Global scroll-driven scene rotation (changes orientation & direction on scroll)
      const gRotY = smoothScroll * 1.35 + smoothPtrX * 0.16;
      const gRotX = smoothScroll * -0.45 + smoothPtrY * 0.12;

      const drawItems = [];

      blocks.forEach((b, idx) => {
        const s = Math.min(1, smoothScroll);
        // Smooth ease morph between cluster (a) and expanded sculptural orbit (b)
        const easeS = s * s * (3 - 2 * s);
        const floatY = Math.sin(t * b.spd + idx * 1.15) * 8;
        const floatX = Math.cos(t * (b.spd * 0.72) + idx * 0.85) * 5;

        let px = (b.ax + (b.bx - b.ax) * easeS + floatX) * scaleFactor;
        let py = (b.ay + (b.by - b.ay) * easeS + floatY) * scaleFactor;
        let pz = (b.az + (b.bz - b.az) * easeS) * scaleFactor;

        // Rotate block center in global formation
        [px, py, pz] = rotVec([px, py, pz], gRotX, gRotY, easeS * 0.25 * b.dir);

        // Local spin reverses direction dynamically as scroll progresses
        const scrollSpin = easeS * 1.9 * b.dir;
        const lrx = b.rx + t * 0.22 * b.dir + scrollSpin * 0.65;
        const lry = b.ry + t * 0.30 * b.dir - scrollSpin;
        const lrz = b.rz + Math.sin(t * 0.4 + idx) * 0.12 + scrollSpin * 0.35;

        const half = b.sz * 0.5 * scaleFactor * (1 - easeS * 0.08);
        const worldVerts = CUBE_VERTS.map((v) => {
          const rv = rotVec([v[0] * half, v[1] * half, v[2] * half], lrx, lry, lrz);
          return [rv[0] + px, rv[1] + py, rv[2] + pz];
        });

        const projVerts = worldVerts.map(([vx, vy, vz]) => {
          const zCam = vz + 620;
          const persp = fov / Math.max(120, zCam);
          return [cx + vx * persp, cy + vy * persp, zCam];
        });

        CUBE_FACES.forEach((face) => {
          const rn = rotVec(face.n, lrx, lry, lrz);
          const pts = face.idx.map((i) => projVerts[i]);
          const wPts = face.idx.map((i) => worldVerts[i]);

          // Screen-space signed area (backface culling for opaque cubes, keep all for glass)
          const area =
            (pts[1][0] - pts[0][0]) * (pts[2][1] - pts[0][1]) -
            (pts[1][1] - pts[0][1]) * (pts[2][0] - pts[0][0]);

          const isGlass = b.kind === 'glass';
          if (!isGlass && area <= 0) return;

          const avgZ = (pts[0][2] + pts[1][2] + pts[2][2] + pts[3][2]) * 0.25;
          const ndotl = Math.max(0, rn[0] * L[0] + rn[1] * L[1] + rn[2] * L[2]);
          const spec = Math.pow(Math.max(0, ndotl), 5);

          drawItems.push({
            block: b,
            pts,
            avgZ,
            ndotl,
            spec,
            isGlass,
            isFront: area > 0,
            wY: (wPts[0][1] + wPts[2][1]) * 0.5,
          });
        });
      });

      // Painter's algorithm (far to near)
      drawItems.sort((a, b) => b.avgZ - a.avgZ);

      // Subtle grounded ambient shadow beneath the sculpture
      const shGrad = ctx.createRadialGradient(cx, cy + 125 * scaleFactor, 12, cx, cy + 125 * scaleFactor, 220 * scaleFactor);
      shGrad.addColorStop(0, studioPal ? studioPal.shadow : 'rgba(4, 10, 26, 0.36)');
      shGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = shGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 125 * scaleFactor, 215 * scaleFactor, 34 * scaleFactor, 0, 0, Math.PI * 2);
      ctx.fill();

      drawItems.forEach((item) => {
        const { block, pts, ndotl, spec, isGlass, isFront } = item;

        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        ctx.lineTo(pts[1][0], pts[1][1]);
        ctx.lineTo(pts[2][0], pts[2][1]);
        ctx.lineTo(pts[3][0], pts[3][1]);
        ctx.closePath();

        if (isGlass && studioPal) {
          const alpha = isFront ? 0.22 + ndotl * 0.24 + spec * 0.2 : 0.08 + ndotl * 0.08;
          ctx.fillStyle = `${studioPal.glass}${alpha.toFixed(3)})`;
          ctx.fill();
          ctx.strokeStyle = isFront ? studioPal.glassStroke : 'rgba(255,255,255,0.12)';
          ctx.lineWidth = isFront ? 1.15 : 0.7;
          ctx.stroke();

          if (isFront && spec > 0.25) {
            ctx.fillStyle = `rgba(255,255,255,${(spec * 0.28).toFixed(3)})`;
            ctx.fill();
          }
          return;
        }

        if (block.kind === 'glossy') {
          const base = hexToRgb(block.col);
          const lit = mixRgb(base, [255, 255, 255], ndotl * 0.34 + spec * 0.32);
          const shaded = mixRgb(lit, [10, 20, 44], (1 - ndotl) * 0.42);
          const grad = ctx.createLinearGradient(pts[0][0], pts[0][1], pts[2][0], pts[2][1]);
          grad.addColorStop(0, `rgb(${lit[0]},${lit[1]},${lit[2]})`);
          grad.addColorStop(1, `rgb(${shaded[0]},${shaded[1]},${shaded[2]})`);
          ctx.fillStyle = grad;
          ctx.fill();
          ctx.strokeStyle = `rgba(255,255,255,${(0.16 + spec * 0.34).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
          return;
        }

        // Studio Silver or Ceramic
        const ramp = block.kind === 'silver' ? studioPal.silver : studioPal.ceramic;
        const cHi = hexToRgb(ramp[0]);
        const cMid = hexToRgb(ramp[1]);
        const cLo = hexToRgb(ramp[2]);
        const colA = ndotl > 0.5 ? mixRgb(cMid, cHi, (ndotl - 0.5) * 2) : mixRgb(cLo, cMid, ndotl * 2);
        const colB = mixRgb(colA, cLo, 0.26);

        const grad = ctx.createLinearGradient(pts[0][0], pts[0][1], pts[2][0], pts[2][1]);
        grad.addColorStop(0, `rgb(${colA[0]},${colA[1]},${colA[2]})`);
        grad.addColorStop(1, `rgb(${colB[0]},${colB[1]},${colB[2]})`);
        ctx.fillStyle = grad;
        ctx.fill();

        if (block.kind === 'silver' && spec > 0.18) {
          ctx.fillStyle = `rgba(255,255,255,${(spec * 0.34).toFixed(3)})`;
          ctx.fill();
        }

        ctx.strokeStyle = studioPal.isDark
          ? `rgba(255,255,255,${(0.1 + spec * 0.22).toFixed(3)})`
          : `rgba(255,255,255,${(0.35 + spec * 0.35).toFixed(3)})`;
        ctx.lineWidth = 0.9;
        ctx.stroke();
      });

      if (!isReduced()) {
        rafId = requestAnimationFrame(drawFrame);
      }
    }

    function scheduleScene() {
      if (!rafId) rafId = requestAnimationFrame(drawFrame);
    }

    window.GAMMA_A11Y?.onChange?.(() => {
      scheduleScene();
    });

    scheduleScene();
  }

  canvases.forEach(initScene);
})();
