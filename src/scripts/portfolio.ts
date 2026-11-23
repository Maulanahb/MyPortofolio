/**
 * ==========================================================================
 * CLIENT-SIDE INTERACTION RUNTIME (portfolio.ts)
 * Menangani palet warna, dialog modal, formulir kontak, & inisialisasi motion.
 * ==========================================================================
 */

import { PROJECTS, SITE_CONFIG } from '../data/projects';
import {
  prefersReducedMotion,
  animateOpenOverlay,
  animateCloseOverlay,
  initPointerSpotlight,
  initHeroRoleDock,
  initPageSwarm,
  initInteractiveLanyard,
  initProjectFilterAndSkillBridge,
  initMagnetElements,
  initClickSpark,
  initAnimatedContent,
  initDecryptedText,
  initRotatingText,
  initEditorialMotion,
  initCountUp
} from './motion';
import { techIconIds } from '../data/tech-icon-ids';
import { normalizePaletteId, computeRadialBloomRadius } from './reactbits-math';

// State
const overlayStack: HTMLElement[] = [];
let priorFocus: HTMLElement | null = null;
let toastTimer: number | null = null;
let fitPreviewsCached: (() => void) | null = null;

// Notifikasi Toast
export function notify(msg: string): void {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.textContent = msg;
  toast.classList.add('visible');

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.classList.remove('visible');
  }, 3200);
}

// Dialog Management
export function openOverlay(el: HTMLElement, focusEl?: HTMLElement | null): void {
  priorFocus = document.activeElement as HTMLElement;
  animateOpenOverlay(el);
  if (!overlayStack.includes(el)) {
    overlayStack.push(el);
  }
  document.body.style.overflow = 'hidden';

  requestAnimationFrame(() => {
    (focusEl || el.querySelector<HTMLElement>('button, input, [tabindex]'))?.focus();
  });
}

export function closeOverlay(el: HTMLElement): void {
  const idx = overlayStack.indexOf(el);
  if (idx > -1) overlayStack.splice(idx, 1);

  if (!overlayStack.length) {
    document.body.style.overflow = '';
  }

  void animateCloseOverlay(el);
  if (priorFocus && !overlayStack.length) {
    priorFocus.focus?.();
  }
}

export function showProjectDetail(key: string): void {
  const project = PROJECTS.find(p => p.id === key);
  const projectOverlay = document.getElementById('project-overlay');
  if (!project || !projectOverlay) return;

  const detailCategory = document.getElementById('detail-category');
  const detailName = document.getElementById('detail-name');
  const detailType = document.getElementById('detail-type');
  const detailRole = document.getElementById('detail-role');
  const detailArtifacts = document.getElementById('detail-artifacts');
  const detailProblem = document.getElementById('detail-problem');
  const detailApproach = document.getElementById('detail-approach');
  const detailProcessAnalysis = document.getElementById('detail-process-analysis');
  const detailProcessDesign = document.getElementById('detail-process-design');
  const detailProcessImpl = document.getElementById('detail-process-impl');
  const detailImpactList = document.getElementById('detail-impact-list');
  const detailHighlights = document.getElementById('detail-highlights');
  const detailStack = document.getElementById('detail-stack');
  const detailBrandBar = document.getElementById('detail-brand-bar');
  const detailPreview = document.getElementById('detail-preview');
  const detailPreviewBadge = document.getElementById('detail-preview-badge');

  if (detailCategory) detailCategory.textContent = project.category;
  if (detailName) detailName.textContent = project.title;
  if (detailType) detailType.textContent = project.projectType;
  if (detailRole) detailRole.textContent = project.role;
  if (detailProblem) detailProblem.textContent = project.problem;
  if (detailApproach) detailApproach.textContent = project.approach;
  if (detailProcessAnalysis) detailProcessAnalysis.textContent = project.process.analysis;
  if (detailProcessDesign) detailProcessDesign.textContent = project.process.design;
  if (detailProcessImpl) detailProcessImpl.textContent = project.process.implementation;
  if (detailPreviewBadge) detailPreviewBadge.textContent = project.badge;
  if (detailBrandBar && project.brandColor) {
    detailBrandBar.style.backgroundColor = project.brandColor;
  }

  if (detailArtifacts) {
    detailArtifacts.replaceChildren(
      ...(project.artifacts || []).map(art => {
        const pill = document.createElement('span');
        pill.className = 'artifact-pill mono';
        pill.innerHTML = `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`;
        const txt = document.createElement('span');
        txt.textContent = art;
        pill.appendChild(txt);
        return pill;
      })
    );
  }

  if (detailPreview) {
    const sourceArt = document.querySelector(`.project-art[data-art="${key}"]`);
    detailPreview.replaceChildren();
    if (sourceArt) {
      const clonedArt = sourceArt.cloneNode(true) as HTMLElement;
      clonedArt.removeAttribute('data-art');
      delete clonedArt.dataset.switcherBound;
      detailPreview.appendChild(clonedArt);

      import('./live-demo').then(({ initCuciinSwitchers, fitProjectPreviews }) => {
        initCuciinSwitchers(detailPreview);
        requestAnimationFrame(() => {
          fitProjectPreviews();
        });
      });
    }
  }

  if (detailImpactList) {
    detailImpactList.replaceChildren(
      ...(project.impactMetrics || []).map(metric => {
        const li = document.createElement('li');
        li.textContent = metric;
        return li;
      })
    );
  }

  if (detailHighlights) {
    detailHighlights.replaceChildren(
      ...(project.highlights || []).map(item => {
        const li = document.createElement('li');
        li.textContent = item;
        return li;
      })
    );
  }

  if (detailStack) {
    detailStack.replaceChildren(
      ...project.stack.map(tech => {
        const tag = document.createElement('span');
        tag.className = 'tag mono';

        for (const id of techIconIds(tech)) {
          const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          svg.setAttribute('class', 'tag-icon');
          svg.setAttribute('data-icon', id);
          svg.setAttribute('viewBox', '0 0 24 24');
          svg.setAttribute('aria-hidden', 'true');
          svg.setAttribute('focusable', 'false');

          const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
          use.setAttribute('href', `#tech-${id}`);
          svg.appendChild(use);
          tag.appendChild(svg);
        }

        const label = document.createElement('span');
        label.className = 'tag-label';
        label.textContent = tech;
        tag.appendChild(label);

        return tag;
      })
    );
  }

  const detailRepo = document.getElementById('detail-repo') as HTMLAnchorElement | null;
  if (detailRepo) {
    if (project.repoUrl) {
      detailRepo.href = project.repoUrl;
      detailRepo.style.display = 'inline-flex';
    } else {
      detailRepo.style.display = 'none';
    }
  }

  const detailDemoUrl = document.getElementById('detail-demo-url') as HTMLAnchorElement | null;
  if (detailDemoUrl) {
    if (project.demoUrl) {
      detailDemoUrl.href = project.demoUrl;
      detailDemoUrl.style.display = 'inline-flex';
    } else {
      detailDemoUrl.style.display = 'none';
    }
  }

  const detailFigmaUrl = document.getElementById('detail-figma-url') as HTMLAnchorElement | null;
  if (detailFigmaUrl) {
    if (project.figmaUrl) {
      detailFigmaUrl.href = project.figmaUrl;
      detailFigmaUrl.style.display = 'inline-flex';
    } else {
      detailFigmaUrl.style.display = 'none';
    }
  }

  const closeBtn = projectOverlay.querySelector('[data-close]') as HTMLElement;
  openOverlay(projectOverlay, closeBtn);
}

// Theme Palette Engine (Apple Daylight & Framer Obsidian)
export const PALETTES = [
  { id: 'daylight', name: 'Daylight', themeColor: '#f5f5f7' },
  { id: 'obsidian', name: 'Obsidian', themeColor: '#09090b' }
] as const;

let currentPaletteIdx = 0;

export function setPalette(
  paletteId: string,
  showNotification = false,
  origin?: { x: number; y: number }
): void {
  const normalized = normalizePaletteId(paletteId);
  const validPalette = PALETTES.find(p => p.id === normalized) || PALETTES[0];
  const root = document.documentElement;
  const isChanging = document.body.dataset.palette !== validPalette.id;
  if (!isChanging) return;

  const updateDOM = () => {
    root.dataset.palette = validPalette.id;
    document.body.dataset.palette = validPalette.id;

    try {
      localStorage.setItem('porto_palette', validPalette.id);
    } catch {
      // Ignore storage write errors in restricted browsing contexts
    }

    currentPaletteIdx = PALETTES.findIndex(p => p.id === validPalette.id);

    document.querySelectorAll<HTMLButtonElement>('[data-palette-option]').forEach(btn => {
      const isActive = btn.dataset.paletteOption === validPalette.id;
      btn.setAttribute('aria-checked', String(isActive));
      btn.tabIndex = isActive ? 0 : -1;
    });

    const colorSchemeMeta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
    if (colorSchemeMeta) {
      colorSchemeMeta.content = validPalette.id === 'obsidian' ? 'dark' : 'light';
    }

    const themeMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.content = validPalette.themeColor;
    }
  };

  if (showNotification) {
    notify(`Tampilan: ${validPalette.name}`);
  }

  // Type-safe View Transitions reference
  const doc = document as Document & {
    startViewTransition?: (callback: () => Promise<void> | void) => {
      ready: Promise<void>;
      finished: Promise<void>;
    };
  };

  // If prefers-reduced-motion is active, apply immediately without animation
  if (prefersReducedMotion()) {
    updateDOM();
    return;
  }

  // Fallback for browsers without View Transitions API
  if (typeof doc.startViewTransition !== 'function') {
    root.classList.add('is-theme-transitioning');
    updateDOM();
    window.setTimeout(() => {
      root.classList.remove('is-theme-transitioning');
    }, 380);
    return;
  }

  // Smooth View Transition with gentle radial bloom if origin is available
  const transition = doc.startViewTransition(() => {
    updateDOM();
  });

  if (origin && typeof document.documentElement.animate === 'function') {
    transition.ready
      .then(() => {
        const { x, y } = origin;
        const endRadius = computeRadialBloomRadius(x, y, window.innerWidth, window.innerHeight);

        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`
            ]
          },
          {
            duration: 400,
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
            pseudoElement: '::view-transition-new(root)'
          }
        );
      })
      .catch(() => {
        // Silently fall back to standard CSS fade
      });
  }
}

export function cyclePalette(manual = false, origin?: { x: number; y: number }): void {
  currentPaletteIdx = (currentPaletteIdx + 1) % PALETTES.length;
  let targetOrigin = origin;
  if (!targetOrigin && manual) {
    const switcher = document.getElementById('theme-switcher');
    if (switcher) {
      const rect = switcher.getBoundingClientRect();
      targetOrigin = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
      };
    }
  }
  setPalette(PALETTES[currentPaletteIdx].id, manual, targetOrigin);
}

// Navigasi Smooth
export function goToSection(hash: string): void {
  const target = document.querySelector(hash);
  if (target) {
    target.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth'
    });
  }
  document.getElementById('header-inner')?.classList.remove('is-expanded');
}

// Sticky Frosted Navbar & Zero-Reflow Scroll Spy
export function initStickyAdaptiveNavbar(): void {
  const header = document.getElementById('site-header');
  const nav = document.getElementById('nav');
  if (!header || !nav) return;

  const navLinks = Array.from(nav.querySelectorAll<HTMLAnchorElement>('a[data-nav]'));
  const sectionIds = navLinks.map(link => link.dataset.nav).filter(Boolean) as string[];
  const sections = sectionIds
    .map(id => document.getElementById(id))
    .filter((sec): sec is HTMLElement => Boolean(sec));

  let ticking = false;
  let measureRaf = 0;
  let lastScrolled = header.classList.contains('is-scrolled');
  let lastActiveId = '';
  let sectionOffsets: Array<{ id: string; top: number }> = [];

  const ENTER_THRESHOLD = 40;
  const EXIT_THRESHOLD = 20;

  const measureSectionOffsets = () => {
    measureRaf = 0;
    const scrollY = window.scrollY || window.pageYOffset;
    sectionOffsets = sections.map(sec => ({
      id: sec.id,
      top: sec.getBoundingClientRect().top + scrollY
    }));
  };

  const scheduleMeasure = () => {
    if (!measureRaf) {
      measureRaf = window.requestAnimationFrame(() => {
        measureSectionOffsets();
        updateHeaderState();
      });
    }
  };

  const updateHeaderState = () => {
    const scrollY = window.scrollY || window.pageYOffset;

    if (!lastScrolled && scrollY > ENTER_THRESHOLD) {
      lastScrolled = true;
      header.classList.add('is-scrolled');
      header.setAttribute('data-scrolled', 'true');
    } else if (lastScrolled && scrollY <= EXIT_THRESHOLD) {
      lastScrolled = false;
      header.classList.remove('is-scrolled');
      header.setAttribute('data-scrolled', 'false');
    }

    if (!sectionOffsets.length) measureSectionOffsets();

    const scrollPos = scrollY + 150;
    let currentId = '';

    for (let i = sectionOffsets.length - 1; i >= 0; i--) {
      if (sectionOffsets[i].top <= scrollPos) {
        currentId = sectionOffsets[i].id;
        break;
      }
    }

    if (currentId !== lastActiveId) {
      lastActiveId = currentId;
      navLinks.forEach(link => {
        const match = Boolean(currentId) && link.dataset.nav === currentId;
        link.classList.toggle('active', match);
        link.setAttribute('aria-current', match ? 'true' : 'false');
      });
    }

    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateHeaderState);
        ticking = true;
      }
    },
    { passive: true }
  );

  window.addEventListener('resize', scheduleMeasure, { passive: true });
  if (typeof ResizeObserver === 'function' && document.body) {
    const ro = new ResizeObserver(scheduleMeasure);
    ro.observe(document.body);
  }

  measureSectionOffsets();
  updateHeaderState();
}

// Inisialisasi Utama saat DOM Siap
export function initPortfolioApp(): void {
  // 1. Inisialisasi Mode Tampilan (Migrasi nilai lama ke Daylight + bind segmented switch)
  let savedPalette: string | null = null;
  try {
    savedPalette = localStorage.getItem('porto_palette');
  } catch {
    savedPalette = null;
  }
  const resolvedPalette = normalizePaletteId(savedPalette);
  if (savedPalette !== resolvedPalette) {
    savedPalette = resolvedPalette;
    try {
      localStorage.setItem('porto_palette', resolvedPalette);
    } catch {
      // Ignore storage write errors
    }
  }
  setPalette(resolvedPalette, false);

  const themeSwitcher = document.getElementById('theme-switcher');
  const paletteButtons = [...document.querySelectorAll<HTMLButtonElement>('[data-palette-option]')];

  paletteButtons.forEach(btn => {
    btn.addEventListener('click', (e: MouseEvent) => {
      const optionId = btn.dataset.paletteOption;
      if (optionId && optionId !== document.body.dataset.palette) {
        setPalette(optionId, true, { x: e.clientX, y: e.clientY });
      }
    });
  });

  themeSwitcher?.addEventListener('keydown', e => {
    if (!paletteButtons.length) return;
    const currentIdx = Math.max(
      0,
      paletteButtons.findIndex(btn => btn.getAttribute('aria-checked') === 'true')
    );
    let nextIdx: number | null = null;

    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIdx = (currentIdx + 1) % paletteButtons.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIdx = (currentIdx - 1 + paletteButtons.length) % paletteButtons.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = paletteButtons.length - 1;
    }

    if (nextIdx !== null) {
      e.preventDefault();
      const targetBtn = paletteButtons[nextIdx];
      const optionId = targetBtn?.dataset.paletteOption;
      if (optionId) {
        const rect = targetBtn.getBoundingClientRect();
        setPalette(optionId, true, {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2
        });
        targetBtn.focus();
      }
    }
  });

  window.addEventListener('storage', e => {
    if (e.key === 'porto_palette' && e.newValue && PALETTES.some(p => p.id === e.newValue)) {
      setPalette(e.newValue, false);
    }
  });

  // 2. Modals & Project Click Bindings
  document.querySelectorAll('[data-project]').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = (btn as HTMLElement).dataset.project;
      if (key) showProjectDetail(key);
    });
  });

  const projectOverlay = document.getElementById('project-overlay');
  if (projectOverlay) {
    projectOverlay.querySelector('[data-close]')?.addEventListener('click', () => {
      closeOverlay(projectOverlay);
    });
    projectOverlay.addEventListener('mousedown', e => {
      if (e.target === projectOverlay) closeOverlay(projectOverlay);
    });
    const demoJumpBtn = document.getElementById('detail-demo-jump');
    demoJumpBtn?.addEventListener('click', () => {
      const previewWrap = projectOverlay.querySelector<HTMLElement>('.dialog-preview-wrap');
      previewWrap?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    });
  }

  // 3. Unified Sticky Frosted Navbar & Scroll Spy
  initStickyAdaptiveNavbar();
  const nav = document.getElementById('nav');
  nav?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      document.getElementById('header-inner')?.classList.remove('is-expanded');
    });
  });

  // 6. Contact Buttons & Simple Contact Form
  const emailBtn = document.getElementById('email-button');
  if (emailBtn) {
    emailBtn.addEventListener('click', () => {
      if (SITE_CONFIG.email) {
        window.location.href = 'mailto:' + SITE_CONFIG.email;
      } else {
        notify('Lengkapi email pada src/data/projects.ts.');
      }
    });
  }

  const githubBtn = document.getElementById('github-button');
  if (githubBtn) {
    githubBtn.addEventListener('click', () => {
      if (SITE_CONFIG.github) {
        window.open(SITE_CONFIG.github, '_blank', 'noopener,noreferrer');
      } else {
        notify('Lengkapi github pada src/data/projects.ts.');
      }
    });
  }

  const contactForm = document.getElementById('contact-form') as HTMLFormElement | null;
  const contactStatus = document.getElementById('contact-form-status');
  if (contactForm) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();
      const nameInput = document.getElementById('contact-name') as HTMLInputElement | null;
      const emailInput = document.getElementById('contact-email') as HTMLInputElement | null;
      const subjectSelect = document.getElementById('contact-subject') as HTMLSelectElement | null;
      const msgInput = document.getElementById('contact-message') as HTMLTextAreaElement | null;

      const name = nameInput?.value.trim() || '';
      const senderEmail = emailInput?.value.trim() || '';
      const subject = subjectSelect?.value || 'Diskusi Portofolio SI';
      const message = msgInput?.value.trim() || '';

      if (!name || !senderEmail || !message) {
        if (contactStatus) {
          contactStatus.textContent = '⚠ Mohon lengkapi nama, email balasan, dan isi pesan Anda.';
          contactStatus.className = 'form-status mono error';
        }
        notify('Lengkapi nama, email, dan pesan terlebih dahulu.');
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(senderEmail)) {
        if (contactStatus) {
          contactStatus.textContent = '⚠ Format alamat email balasan belum valid.';
          contactStatus.className = 'form-status mono error';
        }
        notify('Masukkan format email yang valid.');
        return;
      }

      const mailSubject = encodeURIComponent(`[Portofolio SI] ${subject} dari ${name}`);
      const mailBody = encodeURIComponent(
        `Halo Maulana,\n\nNama / Instansi: ${name}\nEmail Balasan: ${senderEmail}\nKeperluan: ${subject}\n\nPesan:\n${message}\n`
      );

      if (contactStatus) {
        contactStatus.textContent = `✓ Siap dikirim ke ${SITE_CONFIG.email}! Membuka aplikasi email Anda...`;
        contactStatus.className = 'form-status mono success';
      }
      notify(`Pesan dari ${name} siap dikirim!`);
      window.location.href = `mailto:${SITE_CONFIG.email}?subject=${mailSubject}&body=${mailBody}`;
      contactForm.reset();
    });
  }

  // 7. Global Shortcuts (Theme T, Escape, Modal Tab Trap)
  document.addEventListener('keydown', e => {
    // Shortcut 'T' untuk ganti tema warna secara manual (hanya saat tidak mengetik)
    if (
      (e.key === 't' || e.key === 'T') &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      !['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName || '')
    ) {
      cyclePalette(true);
      return;
    }

    if (e.key === 'Escape') {
      if (overlayStack.length) {
        closeOverlay(overlayStack[overlayStack.length - 1]);
      }
    }

    if (e.key === 'Tab' && overlayStack.length) {
      const topOverlay = overlayStack[overlayStack.length - 1];
      const focusable = [
        ...topOverlay.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')
      ].filter(el => el.offsetParent !== null);

      if (focusable.length) {
        if (e.shiftKey && document.activeElement === focusable[0]) {
          focusable[focusable.length - 1].focus();
          e.preventDefault();
        } else if (!e.shiftKey && document.activeElement === focusable[focusable.length - 1]) {
          focusable[0].focus();
          e.preventDefault();
        }
      }
    }
  });

  // 8. Footer Year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // 9. Editorial Poster Showcase Runtime (Code-split async chunk)
  import('./live-demo').then(m => {
    m.initLiveDemo(showProjectDetail);
    fitPreviewsCached = m.fitProjectPreviews;
  });

  // 10. Interactive Motion & Workbench Runtime (Spotlight, Role Dock, Page Swarm, Lanyard, React Bits Ports, Project Filters)
  initPointerSpotlight();
  initHeroRoleDock();
  initPageSwarm();
  initInteractiveLanyard(notify);
  initProjectFilterAndSkillBridge(showProjectDetail, () => {
    fitPreviewsCached?.();
  });
  initMagnetElements();
  initClickSpark();
  initAnimatedContent();
  initDecryptedText();
  initRotatingText();
  initEditorialMotion();
  initCountUp();
}

