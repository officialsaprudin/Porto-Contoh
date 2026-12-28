(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STORAGE_KEY = 'sahrudin_photo_custom_items_v1';
  // shortcut: client-side URL flag only (not real auth); upgrade to backend auth if public hosting needs protection.
  const isAdminMode = (() => {
    const { pathname, search, hash } = window.location;
    return /(?:^|\/)admin01\/?$/i.test(pathname)
      || /(?:^\?|&)admin01(?:=|$|&)/i.test(search)
      || /^#admin01$/i.test(hash);
  })();

  // Build crisp offline SVG placeholder covers so gallery looks polished immediately
  const makePoster = (title, subtitle, c1, c2, badge) => {
    const safe = (s) => String(s).replace(/[<>&'"]/g, '');
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 500'>
      <defs>
        <linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0%' stop-color='${c1}'/>
          <stop offset='100%' stop-color='${c2}'/>
        </linearGradient>
        <radialGradient id='glow' cx='78%' cy='24%' r='55%'>
          <stop offset='0%' stop-color='#3DFFA2' stop-opacity='0.35'/>
          <stop offset='100%' stop-color='#02122F' stop-opacity='0'/>
        </radialGradient>
      </defs>
      <rect width='800' height='500' fill='url(#g)'/>
      <rect width='800' height='500' fill='url(#glow)'/>
      <circle cx='660' cy='110' r='110' fill='none' stroke='rgba(255,255,255,0.14)' stroke-width='2'/>
      <circle cx='660' cy='110' r='165' fill='none' stroke='rgba(255,255,255,0.08)' stroke-width='1.5'/>
      <path d='M0 390 Q220 310 420 375 T800 330 L800 500 L0 500 Z' fill='rgba(2,18,47,0.42)'/>
      <text x='48' y='285' fill='#3DFFA2' font-family='system-ui,sans-serif' font-size='18' font-weight='700' letter-spacing='3'>${safe(badge)}</text>
      <text x='48' y='342' fill='#FFFFFF' font-family='system-ui,sans-serif' font-size='44' font-weight='700'>${safe(title)}</text>
      <text x='48' y='386' fill='rgba(245,236,221,0.82)' font-family='system-ui,sans-serif' font-size='22'>${safe(subtitle)}</text>
    </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  };

  // Ganti item di bawah ini dengan foto, video, atau link Instagram Reels/Post asli Anda.
  const DEFAULT_ITEMS = [
    {
      id: 'foto-1',
      category: 'foto',
      title: 'Wedding Photography: Cerita Hari Bahagia',
      meta: 'Foto · Wedding · 2026 · 1 hari shoot, 2 hari editing',
      description: 'Dokumentasi momen emosional dan candid sepanjang acara pernikahan dengan pendekatan visual storytelling. Ganti dengan link post Instagram atau foto asli Anda.',
      tags: ['Wedding', 'Candid', 'Instagram'],
      tools: ['Kamera Mirrorless', 'Lensa Fix', 'Lightroom', 'Photoshop'],
      url: makePoster('Wedding Story', 'Candid & momen emosional', '#0b2545', '#134e5e', 'CONTOH FOTO'),
      thumb: makePoster('Wedding Story', 'Candid & momen emosional', '#0b2545', '#134e5e', 'CONTOH FOTO'),
    },
    {
      id: 'foto-2',
      category: 'foto',
      title: 'Event & Corporate Documentation',
      meta: 'Foto · Event · 2026 · 1 hari shoot, 2 hari editing',
      description: 'Liputan resmi kegiatan acara, panggung, interaksi peserta, hingga arsip publikasi media sosial dan instansi.',
      tags: ['Event', 'Corporate', 'Instagram'],
      tools: ['Kamera Mirrorless', 'Flash Eksternal', 'Lightroom'],
      url: makePoster('Event & Stage', 'Liputan acara & publikasi', '#1e293b', '#334155', 'CONTOH FOTO'),
      thumb: makePoster('Event & Stage', 'Liputan acara & publikasi', '#1e293b', '#334155', 'CONTOH FOTO'),
    },
    {
      id: 'video-1',
      category: 'video',
      title: 'Highlight Event & Cinematic Recap',
      meta: 'Video · Instagram Reels · 2026',
      description: 'Video rangkuman suasana dan energi acara. Tempel link Instagram Reels asli lewat mode ?admin01 atau di DEFAULT_ITEMS agar langsung diputar di halaman ini.',
      tags: ['Highlight', 'Reels', 'Instagram'],
      tools: ['Kamera Video', 'Gimbal / Stabilizer', 'Premiere Pro'],
      url: '',
      thumb: makePoster('Highlight Event', 'Tempel link Instagram Reels', '#0f172a', '#312e81', 'CONTOH VIDEO'),
    },
    {
      id: 'video-2',
      category: 'video',
      title: 'Video Wisuda & Angkatan Sekolah',
      meta: 'Video · Instagram Reels · 2026',
      description: 'Slot untuk dokumentasi wisuda, video angkatan, atau profil kegiatan sekolah yang disematkan langsung dari Instagram.',
      tags: ['Wisuda', 'Reels', 'Storytelling'],
      tools: ['Kamera Video', 'Audio Mic', 'CapCut / Premiere'],
      url: '',
      thumb: makePoster('Wisuda & Angkatan', 'Dokumentasi Reels sekolah', '#111827', '#065f46', 'CONTOH VIDEO'),
    },
    {
      id: 'footage-1',
      category: 'footage',
      title: 'Footage Lanskap & B-Roll Sinematik',
      meta: 'Footage · Instagram Reels · 2026',
      description: 'Kumpulan footage rekaman yang diputar langsung di website ini dari link Instagram Reels / Post Anda.',
      tags: ['Footage', 'B-Roll', 'Instagram'],
      tools: ['Kamera', 'ND Filter', 'Color Grading'],
      url: '',
      thumb: makePoster('Footage B-Roll', 'Embed langsung dari Instagram', '#02122F', '#1d4ed8', 'FOOTAGE IG'),
    },
    {
      id: 'footage-2',
      category: 'footage',
      title: 'Behind the Scenes & Arsip Rekaman',
      meta: 'Footage · Instagram Reels · 2026',
      description: 'Potongan rekaman lapangan, cek alat, dan proses kreatif di balik layar yang disematkan langsung dari Instagram.',
      tags: ['BTS', 'Rekaman', 'Instagram'],
      tools: ['Handheld', 'Smartphone / Kamera', 'Instagram Reels'],
      url: '',
      thumb: makePoster('Behind The Scenes', 'Rekaman proses kreatif', '#172554', '#0f766e', 'FOOTAGE IG'),
    },
  ];

  const parseInstagramEmbed = (raw) => {
    if (!raw) return '';
    try {
      const u = new URL(raw);
      const host = u.hostname.replace(/^(?:www\.|m\.)/, '');
      if (host !== 'instagram.com' && host !== 'instagr.am') return '';
      const m = u.pathname.match(/^\/(?:[A-Za-z0-9._-]+\/)?(p|reel|reels|tv)\/([A-Za-z0-9_-]+)/i);
      if (!m) return '';
      const rawType = m[1].toLowerCase();
      const type = rawType === 'reels' ? 'reel' : rawType;
      return `https://www.instagram.com/${type}/${m[2]}/embed/`;
    } catch (e) {}
    return '';
  };

  const isSafeUrl = (raw) => {
    if (!raw) return false;
    return /^(https?:|data:image\/)/i.test(raw) || /^assets\//i.test(raw);
  };

  const loadCustomItems = () => {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  };

  const saveCustomItems = (items) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {}
  };

  let customItems = loadCustomItems();
  let currentFilter = 'all';

  const getAllItems = () => [...customItems, ...DEFAULT_ITEMS];

  // 0. Interactive Frosted Glass Wipe Intro ("Wipe the glass")
  const frostIntro = document.getElementById('frostIntro');
  const frostCanvas = document.getElementById('frostCanvas');
  const introStage = document.getElementById('introStage');
  const introProgressFill = document.getElementById('introProgressFill');
  const introSkipBtn = document.getElementById('introSkipBtn');

  if (frostIntro && frostCanvas) {
    if (prefersReducedMotion) {
      frostIntro.remove();
    } else {
      const fctx = frostCanvas.getContext('2d');
      const cols = 32;
      const rows = 20;
      const targetRatio = 0.42;
      const wipedCells = new Set();
      let lastPt = null;
      let pressed = false;
      let state = 'frost';

      document.documentElement.classList.add('intro-playing');

      const paintFrost = (w, h, dpr) => {
        fctx.globalCompositeOperation = 'source-over';
        const base = fctx.createLinearGradient(0, 0, w, h);
        base.addColorStop(0, 'rgba(222, 234, 246, 0.96)');
        base.addColorStop(0.5, 'rgba(205, 222, 238, 0.95)');
        base.addColorStop(1, 'rgba(232, 241, 249, 0.96)');
        fctx.fillStyle = base;
        fctx.fillRect(0, 0, w, h);

        for (let i = 0; i < 28; i += 1) {
          const cx = Math.random() * w;
          const cy = Math.random() * h;
          const r = (140 + Math.random() * 260) * dpr;
          const g = fctx.createRadialGradient(cx, cy, 0, cx, cy, r);
          g.addColorStop(0, i % 3 === 0 ? 'rgba(255, 255, 255, 0.52)' : 'rgba(176, 200, 224, 0.28)');
          g.addColorStop(1, 'rgba(255, 255, 255, 0)');
          fctx.fillStyle = g;
          fctx.beginPath();
          fctx.arc(cx, cy, r, 0, Math.PI * 2);
          fctx.fill();
        }

        fctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        const specks = Math.min(900, Math.round((w * h) / (1800 * dpr * dpr)));
        for (let i = 0; i < specks; i += 1) {
          const sx = Math.random() * w;
          const sy = Math.random() * h;
          const sr = (0.6 + Math.random() * 1.4) * dpr;
          fctx.fillRect(sx, sy, sr, sr);
        }
      };

      const resizeFrost = () => {
        if (state !== 'frost') return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        frostCanvas.width = Math.round(window.innerWidth * dpr);
        frostCanvas.height = Math.round(window.innerHeight * dpr);
        paintFrost(frostCanvas.width, frostCanvas.height, dpr);
        wipedCells.clear();
        if (introProgressFill) introProgressFill.style.transform = 'scaleX(0)';
        if (introStage) introStage.style.opacity = '1';
      };

      const meltIntro = () => {
        if (state !== 'frost') return;
        state = 'melt';
        frostIntro.classList.remove('intro--frost');
        frostIntro.classList.add('intro--melt');
        document.documentElement.classList.remove('intro-playing');
        window.removeEventListener('resize', resizeFrost);
        window.removeEventListener('keydown', onIntroKey);
        setTimeout(() => {
          state = 'done';
          if (frostIntro.parentNode) frostIntro.remove();
        }, 950);
      };

      const wipeAt = (clientX, clientY) => {
        if (state !== 'frost') return;
        const scale = frostCanvas.width / window.innerWidth;
        const x = clientX * scale;
        const y = clientY * scale;
        const radius = Math.max(46, Math.min(window.innerWidth, window.innerHeight) * 0.085) * scale;
        const prev = lastPt || { x, y };

        fctx.globalCompositeOperation = 'destination-out';
        fctx.lineCap = 'round';
        fctx.lineJoin = 'round';
        fctx.lineWidth = radius * 2;
        fctx.shadowColor = '#000';
        fctx.shadowBlur = radius * 0.6;
        fctx.beginPath();
        fctx.moveTo(prev.x, prev.y);
        fctx.lineTo(x + 0.01, y);
        fctx.stroke();
        fctx.shadowBlur = 0;
        lastPt = { x, y };

        const cw = frostCanvas.width / cols;
        const ch = frostCanvas.height / rows;
        const steps = Math.max(1, Math.ceil(Math.hypot(x - prev.x, y - prev.y) / (radius / 2)));
        for (let s = 0; s <= steps; s += 1) {
          const px = prev.x + ((x - prev.x) * s) / steps;
          const py = prev.y + ((y - prev.y) * s) / steps;
          for (let c = Math.floor((px - radius) / cw); c <= Math.floor((px + radius) / cw); c += 1) {
            for (let r = Math.floor((py - radius) / ch); r <= Math.floor((py + radius) / ch); r += 1) {
              if (c >= 0 && r >= 0 && c < cols && r < rows) {
                if (Math.hypot((c + 0.5) * cw - px, (r + 0.5) * ch - py) <= radius) {
                  wipedCells.add(r * cols + c);
                }
              }
            }
          }
        }

        const ratio = wipedCells.size / (cols * rows);
        const progress = Math.min(1, ratio / targetRatio);
        if (introProgressFill) introProgressFill.style.transform = `scaleX(${progress.toFixed(3)})`;
        if (introStage) introStage.style.opacity = String(Math.max(0, 1 - progress * 1.8));
        if (ratio >= targetRatio) meltIntro();
      };

      const onIntroKey = (e) => {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
          e.preventDefault();
          meltIntro();
        }
      };

      frostIntro.addEventListener('pointerdown', (e) => { pressed = true; lastPt = null; wipeAt(e.clientX, e.clientY); });
      frostIntro.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || pressed) wipeAt(e.clientX, e.clientY); });
      const endWipe = (e) => { pressed = false; if (e.pointerType !== 'mouse') lastPt = null; };
      frostIntro.addEventListener('pointerup', endWipe);
      frostIntro.addEventListener('pointercancel', endWipe);
      frostIntro.addEventListener('pointerleave', () => { lastPt = null; });

      if (introSkipBtn) {
        introSkipBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
        introSkipBtn.addEventListener('click', meltIntro);
      }

      resizeFrost();
      window.addEventListener('resize', resizeFrost);
      window.addEventListener('keydown', onIntroKey);
    }
  }

  // 1. Dark / Light Theme Toggle
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isDark = document.documentElement.classList.toggle('dark-mode');
      try { localStorage.setItem('sahrudin_photo_theme', isDark ? 'dark' : 'light'); } catch (e) {}
    });
  }

  // 2. Morphing Navbar + Reading Progress + Scroll-to-Top
  const navbar = document.getElementById('navbar');
  const progressBar = document.getElementById('readingProgress');
  const scrollTopBtn = document.getElementById('scrollTopBtn');

  const onScroll = () => {
    const y = window.scrollY || document.documentElement.scrollTop;
    if (navbar) navbar.classList.toggle('navbar--scrolled', y > 48);
    if (scrollTopBtn) scrollTopBtn.classList.toggle('show', y > 360);
    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, Math.max(0, (y / max) * 100)) : 0;
      progressBar.style.width = `${pct.toFixed(1)}%`;
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  // 3. Mobile Hamburger Menu
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('navMenu');
  if (hamburger && navMenu) {
    const closeMenu = () => {
      hamburger.classList.remove('is-open');
      navMenu.classList.remove('is-open');
      hamburger.setAttribute('aria-expanded', 'false');
    };
    hamburger.addEventListener('click', () => {
      const open = hamburger.classList.toggle('is-open');
      navMenu.classList.toggle('is-open', open);
      hamburger.setAttribute('aria-expanded', String(open));
    });
    navMenu.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
  }

  // 4. Active Nav Section Highlight
  const navLinks = Array.from(document.querySelectorAll('.nav-menu a[href^="#"]'));
  if (typeof IntersectionObserver === 'function' && navLinks.length > 0) {
    const sections = Array.from(document.querySelectorAll('main section[id]'));
    const navObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
          }
        }
      },
      { rootMargin: '-32% 0px -58% 0px' }
    );
    sections.forEach((s) => navObserver.observe(s));
  }

  // 5. Scroll-triggered Reveal Animations
  const revealItems = Array.from(document.querySelectorAll('[data-reveal]'));
  if (prefersReducedMotion || typeof IntersectionObserver !== 'function') {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );
    revealItems.forEach((el) => revealObs.observe(el));
  }

  // 6. Hero Typed Text Effect
  const typedEl = document.getElementById('typedText');
  if (typedEl) {
    const phrases = ['Wedding & Event', 'Highlight Videography', 'Instagram Reels', 'Visual Storytelling'];
    if (prefersReducedMotion) {
      typedEl.textContent = phrases[0];
    } else {
      let phraseIdx = 0;
      let charIdx = 0;
      let deleting = false;
      const tick = () => {
        const current = phrases[phraseIdx];
        if (!deleting) {
          charIdx += 1;
          typedEl.textContent = current.slice(0, charIdx);
          if (charIdx === current.length) { deleting = true; setTimeout(tick, 1700); return; }
          setTimeout(tick, 68);
        } else {
          charIdx -= 1;
          typedEl.textContent = current.slice(0, charIdx);
          if (charIdx === 0) { deleting = false; phraseIdx = (phraseIdx + 1) % phrases.length; setTimeout(tick, 320); return; }
          setTimeout(tick, 36);
        }
      };
      tick();
    }
  }

  // 7. Ambient Falling Winter Snow Canvas
  const snowCanvas = document.getElementById('winterSnow');
  if (snowCanvas && !prefersReducedMotion) {
    const ctx = snowCanvas.getContext('2d');
    let w = 0;
    let h = 0;
    const flakes = [];
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      snowCanvas.width = Math.floor(w * dpr);
      snowCanvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const seed = () => {
      flakes.length = 0;
      const count = w < 640 ? 28 : 54;
      for (let i = 0; i < count; i += 1) {
        flakes.push({ x: Math.random() * w, y: Math.random() * h, r: 1.2 + Math.random() * 2.6, vy: 0.35 + Math.random() * 0.85, vx: (Math.random() - 0.5) * 0.35, drift: Math.random() * Math.PI * 2, alpha: 0.25 + Math.random() * 0.5 });
      }
    };
    const draw = (t) => {
      ctx.clearRect(0, 0, w, h);
      const isDark = document.documentElement.classList.contains('dark-mode');
      ctx.fillStyle = isDark ? '#eaf2fa' : '#6c8ab3';
      for (const f of flakes) {
        f.y += f.vy;
        f.x += f.vx + Math.sin(t * 0.0008 + f.drift) * 0.22;
        if (f.y > h + 8) { f.y = -8; f.x = Math.random() * w; }
        if (f.x > w + 8) f.x = -8;
        if (f.x < -8) f.x = w + 8;
        ctx.globalAlpha = isDark ? f.alpha : f.alpha * 0.45;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(draw);
    };
    window.addEventListener('resize', () => { resize(); seed(); });
    resize();
    seed();
    requestAnimationFrame(draw);
  }

  // 8. Interactive Click-to-Shake Snow Globe
  const snowGlobe = document.getElementById('snowGlobe');
  const globeCanvas = document.getElementById('globeSnow');
  if (snowGlobe && globeCanvas) {
    const gctx = globeCanvas.getContext('2d');
    const size = 340;
    globeCanvas.width = size;
    globeCanvas.height = size;
    const particles = Array.from({ length: 42 }, () => ({
      x: Math.random() * size, y: Math.random() * size, r: 1.5 + Math.random() * 2.8,
      vy: 0.4 + Math.random() * 0.9, vx: (Math.random() - 0.5) * 0.5, phase: Math.random() * Math.PI * 2,
    }));
    let swirl = 0;

    snowGlobe.addEventListener('click', () => {
      snowGlobe.classList.remove('is-shaken');
      void snowGlobe.offsetWidth;
      snowGlobe.classList.add('is-shaken');
      swirl = 1;
    });

    const drawGlobeSnow = (t) => {
      gctx.clearRect(0, 0, size, size);
      const isDark = document.documentElement.classList.contains('dark-mode');
      gctx.fillStyle = isDark ? 'rgba(234, 242, 250, 0.85)' : 'rgba(255, 255, 255, 0.92)';
      for (const p of particles) {
        const boost = 1 + swirl * 4.2;
        p.y += p.vy * boost;
        p.x += p.vx * boost + Math.sin(t * 0.002 + p.phase) * (0.4 + swirl * 2.2);
        if (p.y > size + 6) { p.y = -6; p.x = Math.random() * size; }
        if (p.x > size + 6) p.x = -6;
        if (p.x < -6) p.x = size + 6;
        gctx.beginPath();
        gctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        gctx.fill();
      }
      swirl *= 0.96;
      if (swirl < 0.01) swirl = 0;
      if (!prefersReducedMotion) requestAnimationFrame(drawGlobeSnow);
    };
    drawGlobeSnow(0);
  }

  // 9. Gallery Rendering, Counts & Category Filter
  const projectsGrid = document.getElementById('projects-grid');
  const filterBar = document.getElementById('filterBar');
  const filterStatus = document.getElementById('filter-status');
  const previewDialog = document.getElementById('preview-dialog');
  const previewTitle = document.getElementById('preview-title');
  const previewCategory = document.getElementById('preview-category');
  const previewMeta = document.getElementById('preview-meta');
  const previewDesc = document.getElementById('preview-desc');
  const previewTools = document.getElementById('preview-tools');
  const previewExternal = document.getElementById('preview-external');
  const lightboxStage = document.getElementById('lightbox-stage');

  const categoryLabel = { foto: 'Foto', video: 'Video', footage: 'Footage' };

  const openLightbox = (item) => {
    if (!previewDialog || !lightboxStage || typeof previewDialog.showModal !== 'function') return;
    lightboxStage.innerHTML = '';
    if (previewTitle) previewTitle.textContent = item.title;
    if (previewCategory) previewCategory.textContent = categoryLabel[item.category] || item.category;
    if (previewMeta) previewMeta.textContent = item.meta || '';
    if (previewDesc) previewDesc.textContent = item.description || '';
    if (previewTools) {
      previewTools.innerHTML = '';
      const tools = Array.isArray(item.tools) ? item.tools.filter(Boolean) : [];
      previewTools.hidden = tools.length === 0;
      tools.forEach((tool) => {
        const sp = document.createElement('span');
        sp.textContent = tool;
        previewTools.appendChild(sp);
      });
    }

    const igEmbed = parseInstagramEmbed(item.url);
    if (previewExternal) {
      if (item.url && /^https?:\/\//i.test(item.url)) {
        previewExternal.href = item.url;
        previewExternal.textContent = igEmbed ? 'Buka di Instagram ↗' : 'Buka Asli ↗';
        previewExternal.hidden = false;
      } else {
        previewExternal.hidden = true;
      }
    }

    if (igEmbed) {
      const iframe = document.createElement('iframe');
      iframe.className = 'lightbox-embed lightbox-ig';
      iframe.src = igEmbed;
      iframe.title = item.title;
      iframe.loading = 'lazy';
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      iframe.setAttribute('allowtransparency', 'true');
      lightboxStage.appendChild(iframe);
    } else if (item.category !== 'foto' && /\.(mp4|webm|ogg)(\?|$)/i.test(item.url || '') && isSafeUrl(item.url)) {
      const video = document.createElement('video');
      video.className = 'lightbox-embed';
      video.src = item.url;
      video.controls = true;
      video.playsInline = true;
      lightboxStage.appendChild(video);
    } else {
      const img = document.createElement('img');
      img.src = isSafeUrl(item.url) ? item.url : item.thumb;
      img.alt = item.title;
      lightboxStage.appendChild(img);
    }

    previewDialog.showModal();
  };

  if (previewDialog && lightboxStage) {
    previewDialog.addEventListener('close', () => {
      lightboxStage.innerHTML = '';
    });
  }

  const updateCounts = (items) => {
    const counts = { all: items.length, foto: 0, video: 0, footage: 0 };
    items.forEach((it) => { if (counts[it.category] !== undefined) counts[it.category] += 1; });

    const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = String(val); };
    setText('statFoto', counts.foto);
    setText('statVideo', counts.video);
    setText('statFootage', counts.footage);
    setText('heroWorkCount', `${counts.all} Karya`);

    if (filterBar) {
      filterBar.querySelectorAll('.filter-btn').forEach((btn) => {
        const key = btn.dataset.filter || 'all';
        const label = key === 'all' ? 'Semua' : categoryLabel[key] || key;
        btn.textContent = `${label} (${counts[key] ?? 0})`;
      });
    }
  };

  const renderGallery = () => {
    if (!projectsGrid) return;
    const items = getAllItems();
    updateCounts(items);
    projectsGrid.innerHTML = '';

    let shown = 0;
    items.forEach((item) => {
      const visible = currentFilter === 'all' || item.category === currentFilter;
      if (visible) shown += 1;

      const card = document.createElement('article');
      card.className = 'pcard glass-card';
      card.dataset.category = item.category;
      card.hidden = !visible;

      const media = document.createElement('button');
      media.type = 'button';
      media.className = 'pcard-media';
      media.setAttribute('aria-label', `Buka ${item.title}`);

      const img = document.createElement('img');
      img.src = isSafeUrl(item.thumb) ? item.thumb : makePoster(item.title, item.meta || '', '#0b2545', '#1d4ed8', categoryLabel[item.category] || 'KARYA');
      img.alt = item.title;
      img.width = 800;
      img.height = 500;
      img.loading = 'lazy';
      media.appendChild(img);

      const badge = document.createElement('span');
      badge.className = 'pcard-badge';
      badge.textContent = categoryLabel[item.category] || item.category;
      media.appendChild(badge);

      if (item.category !== 'foto') {
        const play = document.createElement('span');
        play.className = 'pcard-play';
        play.setAttribute('aria-hidden', 'true');
        play.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
        media.appendChild(play);
      }

      const openHandler = () => openLightbox(item);
      media.addEventListener('click', openHandler);

      const head = document.createElement('div');
      head.className = 'pcard-head';
      const h3 = document.createElement('h3');
      h3.textContent = item.title;
      head.appendChild(h3);

      if (isAdminMode && item.custom) {
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'pcard-delete';
        del.title = 'Hapus karya ini';
        del.setAttribute('aria-label', `Hapus ${item.title}`);
        del.textContent = '✕';
        del.addEventListener('click', () => {
          customItems = customItems.filter((c) => c.id !== item.id);
          saveCustomItems(customItems);
          renderGallery();
        });
        head.appendChild(del);
      }

      const p = document.createElement('p');
      p.textContent = item.description || '';

      const tagsWrap = document.createElement('div');
      tagsWrap.className = 'ptags';
      (item.tags || []).forEach((t) => {
        const sp = document.createElement('span');
        sp.textContent = t;
        tagsWrap.appendChild(sp);
      });

      const foot = document.createElement('div');
      foot.className = 'pcard-foot';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'project-link';
      btn.textContent = item.category === 'foto' ? 'Lihat Foto ↗' : 'Putar Video ↗';
      btn.addEventListener('click', openHandler);

      const hint = document.createElement('span');
      hint.className = 'domain-hint';
      hint.textContent = parseInstagramEmbed(item.url) ? 'instagram.com' : (item.meta || '');

      foot.append(btn, hint);
      card.append(media, head, p, tagsWrap, foot);
      projectsGrid.appendChild(card);
    });

    if (shown === 0) {
      const empty = document.createElement('div');
      empty.className = 'gallery-empty glass-card';
      empty.setAttribute('role', 'status');
      const eh = document.createElement('h3');
      eh.textContent = 'Belum ada karya di kategori ini';
      const ep = document.createElement('p');
      ep.textContent = isAdminMode
        ? 'Klik "+ Tambah Karya Instagram" untuk menambahkan foto, video, atau footage baru.'
        : 'Silakan pilih kategori lain untuk melihat karya yang tersedia.';
      empty.append(eh, ep);
      projectsGrid.appendChild(empty);
    }

    if (filterStatus) {
      filterStatus.textContent = currentFilter === 'all'
        ? `Menampilkan semua ${shown} karya.`
        : `Menampilkan ${shown} karya pada kategori ${categoryLabel[currentFilter] || currentFilter}.`;
    }
  };

  if (filterBar) {
    filterBar.addEventListener('click', (event) => {
      const btn = event.target.closest('.filter-btn');
      if (!btn) return;
      currentFilter = btn.dataset.filter || 'all';
      filterBar.querySelectorAll('.filter-btn').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderGallery();
    });
  }

  // 10. Add Item Dialog (Foto URL / YouTube Video & Footage)
  const addDialog = document.getElementById('add-item-dialog');
  const openAddBtn = document.getElementById('openAddBtn');
  const addForm = document.getElementById('addItemForm');
  const addCategory = document.getElementById('addCategory');
  const addUrlLabel = document.getElementById('addUrlLabel');
  const addUrlInput = document.getElementById('addUrlInput');
  const addFormError = document.getElementById('addFormError');

  if (addCategory && addUrlLabel && addUrlInput) {
    const syncUrlField = () => {
      if (addCategory.value === 'foto') {
        addUrlLabel.textContent = 'Link Instagram Post (atau URL Gambar)';
        addUrlInput.placeholder = 'https://www.instagram.com/p/...';
      } else {
        addUrlLabel.textContent = 'Link Instagram Reels / Video (atau URL MP4)';
        addUrlInput.placeholder = 'https://www.instagram.com/reel/...';
      }
    };
    addCategory.addEventListener('change', syncUrlField);
    syncUrlField();
  }

  if (openAddBtn && addDialog) {
    openAddBtn.hidden = !isAdminMode;
    if (isAdminMode) {
      openAddBtn.addEventListener('click', () => {
        if (addFormError) addFormError.textContent = '';
        if (typeof addDialog.showModal === 'function') addDialog.showModal();
      });
    }
  }

  if (addForm && addDialog) {
    addForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (addFormError) addFormError.textContent = '';
      const fd = new FormData(addForm);
      const category = String(fd.get('category') || 'footage');
      const title = String(fd.get('title') || '').trim();
      const url = String(fd.get('url') || '').trim();
      const customThumb = String(fd.get('thumb') || '').trim();
      const meta = String(fd.get('meta') || '').trim() || (category === 'foto' ? 'Foto' : 'Instagram Reels');
      const tools = String(fd.get('tools') || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const description = String(fd.get('description') || '').trim();

      if (!title || !isSafeUrl(url)) {
        if (addFormError) addFormError.textContent = 'Masukkan judul dan URL https:// yang valid.';
        return;
      }

      const igEmbed = parseInstagramEmbed(url);
      if (category !== 'foto' && !igEmbed && !/\.(mp4|webm|ogg)(\?|$)/i.test(url)) {
        if (addFormError) addFormError.textContent = 'Gunakan link Instagram Reels/Post/TV atau file video (.mp4/.webm).';
        return;
      }

      const thumb = isSafeUrl(customThumb)
        ? customThumb
        : (category === 'foto' && !igEmbed
          ? url
          : makePoster(title, meta, '#0b2545', '#0f766e', igEmbed ? 'INSTAGRAM' : (categoryLabel[category] || 'KARYA')));

      customItems.unshift({
        id: `custom-${Date.now()}`,
        category,
        title,
        meta,
        description,
        tags: [categoryLabel[category] || category, igEmbed ? 'Instagram' : 'Karya Baru'],
        tools,
        url,
        thumb,
        custom: true,
      });
      saveCustomItems(customItems);
      addForm.reset();
      addDialog.close();
      renderGallery();
    });
  }

  renderGallery();

  // 11. Contact Form (Copy draft to clipboard)
  const contactForm = document.getElementById('contactForm');
  const formFeedback = document.getElementById('formFeedback');
  if (contactForm && formFeedback) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = new FormData(contactForm);
      const name = String(data.get('name') || '').trim();
      const message = String(data.get('message') || '').trim();
      if (!name || !message) return;

      const draft = `Halo Saprudin,\nSaya ${name}.\n\n${message}`;
      try {
        await navigator.clipboard.writeText(draft);
        formFeedback.textContent = 'Draf pesan berhasil disalin ke clipboard!';
        contactForm.reset();
      } catch (err) {
        formFeedback.textContent = 'Gagal menyalin otomatis. Silakan salin pesan Anda secara manual.';
      }
    });
  }

  // 12. Dynamic copyright year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(Math.max(2026, new Date().getFullYear()));

  // 13. Interactive Staggered Reveal Indices
  const staggerGroups = document.querySelectorAll('.bento-grid, .journey-track, .projects-grid, .contact-cards');
  staggerGroups.forEach((group) => {
    Array.from(group.children).forEach((child, idx) => {
      child.style.setProperty('--stagger-i', String(idx % 6));
    });
  });

  // 14. Interactive 3D Tilt + Cursor Spotlight (pointer devices only)
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!prefersReducedMotion && canHover) {
    const tiltSelector = '.bcard, .journey-stop, .pcard, .ct';
    let activeCard = null;

    const resetCard = (card) => {
      if (!card) return;
      card.classList.remove('is-tilting');
      card.style.removeProperty('--rx');
      card.style.removeProperty('--ry');
    };

    document.addEventListener('pointermove', (e) => {
      const card = e.target.closest(tiltSelector);
      if (card !== activeCard) {
        resetCard(activeCard);
        activeCard = card;
      }
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      card.style.setProperty('--rx', `${((0.5 - py) * 7).toFixed(2)}deg`);
      card.style.setProperty('--ry', `${((px - 0.5) * 7).toFixed(2)}deg`);
      card.classList.add('is-tilting');
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      resetCard(activeCard);
      activeCard = null;
    });

    // 15. Subtle Magnetic Pull on Primary Controls
    document.querySelectorAll('.btn, .nav-cta, .theme-toggle, .scroll-top-btn').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const rect = el.getBoundingClientRect();
        const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
        const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 6;
        el.style.setProperty('--mag-x', `${dx.toFixed(1)}px`);
        el.style.setProperty('--mag-y', `${dy.toFixed(1)}px`);
      }, { passive: true });
      el.addEventListener('pointerleave', () => {
        el.style.setProperty('--mag-x', '0px');
        el.style.setProperty('--mag-y', '0px');
      });
    });
  }

  // 16. Scroll-Linked Parallax (Hero blobs + Snow Globe) & Pinned Section (#pendekatan)
  const heroBlobs = Array.from(document.querySelectorAll('.hero-blob'));
  const heroVisual = document.querySelector('.hero-visual');
  const pinWrapper = document.getElementById('pinWrapper');
  const pinStops = Array.from(document.querySelectorAll('#pinTrack .journey-stop'));
  const pinProgressFill = document.getElementById('pinProgressFill');
  const pinStepLabel = document.getElementById('pinStepLabel');

  const updateScrollFX = () => {
    const y = window.scrollY || document.documentElement.scrollTop;

    if (!prefersReducedMotion) {
      if (y < window.innerHeight * 1.4) {
        heroBlobs.forEach((blob, idx) => {
          const speed = (idx + 1) * 0.08;
          blob.style.translate = `0 ${(y * speed).toFixed(1)}px`;
        });
        if (heroVisual) {
          heroVisual.style.translate = `0 ${(y * -0.05).toFixed(1)}px`;
        }
      }
    }

    if (pinWrapper && pinStops.length > 0) {
      const rect = pinWrapper.getBoundingClientRect();
      const scrollable = Math.max(1, pinWrapper.offsetHeight - window.innerHeight);
      const isDesktopPin = window.innerWidth > 960 && !prefersReducedMotion;

      if (isDesktopPin) {
        const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
        const activeIdx = Math.min(pinStops.length - 1, Math.floor(progress * pinStops.length));

        if (pinProgressFill) {
          pinProgressFill.style.setProperty('--pin-progress', Math.max(0.08, progress).toFixed(3));
        }
        if (pinStepLabel) {
          pinStepLabel.textContent = `Langkah 0${activeIdx + 1} / 0${pinStops.length}`;
        }
        pinStops.forEach((stop, idx) => {
          stop.classList.toggle('is-pin-active', idx === activeIdx);
        });
      } else {
        if (pinProgressFill) pinProgressFill.style.setProperty('--pin-progress', '1');
        if (pinStepLabel) pinStepLabel.textContent = `${pinStops.length} Pilar Kreatif`;
        pinStops.forEach((stop) => stop.classList.add('is-pin-active'));
      }
    }
  };

  if (pinWrapper && pinStops.length > 0) {
    pinStops.forEach((stop, idx) => {
      stop.addEventListener('click', () => {
        if (window.innerWidth <= 960 || prefersReducedMotion) return;
        const scrollable = Math.max(0, pinWrapper.offsetHeight - window.innerHeight);
        const targetRatio = (idx + 0.25) / pinStops.length;
        const top = pinWrapper.getBoundingClientRect().top + window.scrollY + scrollable * targetRatio;
        window.scrollTo({ top, behavior: 'smooth' });
      });
    });
  }

  let fxTicking = false;
  const onScrollFX = () => {
    if (fxTicking) return;
    fxTicking = true;
    requestAnimationFrame(() => {
      updateScrollFX();
      fxTicking = false;
    });
  };
  window.addEventListener('scroll', onScrollFX, { passive: true });
  window.addEventListener('resize', onScrollFX, { passive: true });
  updateScrollFX();

  // 17. About Section Typewriter Title & Sequential Item Stagger
  document.querySelectorAll('#tentang .bcard').forEach((card) => {
    const items = card.querySelectorAll('.timeline li, .stat-box, .bquote, .meta-list > div');
    items.forEach((el, idx) => {
      el.style.setProperty('--item-i', String(idx));
    });
  });

  const aboutTitle = document.getElementById('aboutTypedTitle');
  if (aboutTitle && !prefersReducedMotion && typeof IntersectionObserver === 'function') {
    const fullText = aboutTitle.dataset.typewriter || aboutTitle.textContent.trim();
    let started = false;

    const startTyping = () => {
      if (started) return;
      started = true;
      aboutTitle.style.minHeight = `${aboutTitle.getBoundingClientRect().height}px`;
      aboutTitle.textContent = '';
      aboutTitle.classList.add('is-typing');
      let i = 0;
      const typeNext = () => {
        i += 1;
        aboutTitle.textContent = fullText.slice(0, i);
        if (i < fullText.length) {
          setTimeout(typeNext, 42);
        } else {
          setTimeout(() => aboutTitle.classList.remove('is-typing'), 900);
          aboutTitle.style.minHeight = '';
        }
      };
      typeNext();
    };

    const aboutObs = new IntersectionObserver(
      (entries, obs) => {
        if (entries.some((e) => e.isIntersecting)) {
          startTyping();
          obs.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    aboutObs.observe(aboutTitle);
  }
})();
