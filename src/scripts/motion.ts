/**
 * ==========================================================================
 * INTERACTIVE MOTION & WORKBENCH RUNTIME (motion.ts)
 * Tab peran hero, filter proyek, jembatan skill-ke-proyek, lanyard 3D,
 * modal, reveal saat scroll, dan count-up.
 * ==========================================================================
 */

import { PROJECTS, SKILL_CONTEXT_NOTES } from '../data/projects';
import { interpolateCountUp } from './reactbits-math';

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/* --------------------------------------------------------------------------
   1. DISCRETE OVERLAY DISPLAY PROBE (modern-web-guidance Firefox fallback)
   -------------------------------------------------------------------------- */
let supportsDisplayTransition: boolean | undefined;

export function canTransitionDisplay(): boolean {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    supportsDisplayTransition = false;
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransition;
}

export function animateOpenOverlay(el: HTMLElement): void {
  el.removeAttribute('data-closing');
  el.classList.add('open');
}

export async function animateCloseOverlay(el: HTMLElement): Promise<void> {
  if (prefersReducedMotion() || canTransitionDisplay()) {
    el.removeAttribute('data-closing');
    el.classList.remove('open');
    return;
  }

  el.setAttribute('data-closing', '');
  const dialog = el.querySelector<HTMLElement>('.dialog');
  const animations = [
    ...el.getAnimations(),
    ...(dialog ? dialog.getAnimations() : [])
  ];

  if (animations.length > 0) {
    await Promise.race([
      Promise.allSettled(animations.map(a => a.finished)),
      new Promise<void>(resolve => window.setTimeout(resolve, 420))
    ]);
  }

  if (el.hasAttribute('data-closing')) {
    el.removeAttribute('data-closing');
    el.classList.remove('open');
  }
}

/* --------------------------------------------------------------------------
   2. ACCESSIBLE TABLIST KEYBOARD HELPER (fallback untuk non-focusgroup browsers)
   -------------------------------------------------------------------------- */
function bindTabKeyboard(
  tablist: HTMLElement,
  tabs: HTMLButtonElement[],
  onActivate: (tab: HTMLButtonElement) => void
): void {
  tablist.addEventListener('keydown', (e: KeyboardEvent) => {
    const current = (e.target as HTMLElement | null)?.closest('button[role="tab"]') as HTMLButtonElement | null;
    if (!current) return;
    const idx = tabs.indexOf(current);
    if (idx === -1) return;

    let nextIdx = idx;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIdx = (idx + 1) % tabs.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIdx = (idx - 1 + tabs.length) % tabs.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = tabs.length - 1;
    } else {
      return;
    }

    e.preventDefault();
    const nextTab = tabs[nextIdx];
    nextTab.focus();
    onActivate(nextTab);
  });
}

/* --------------------------------------------------------------------------
   4. HERO INTERACTIVE ROLE & PROOF DOCK
   -------------------------------------------------------------------------- */
export function initHeroRoleDock(): void {
  const tablist = document.querySelector<HTMLElement>('.hero-role-tabs');
  if (!tablist) return;

  const tabs = Array.from(tablist.querySelectorAll<HTMLButtonElement>('[data-role-tab]'));
  const panels = Array.from(document.querySelectorAll<HTMLElement>('[id^="hero-role-panel-"]'));

  const positionFocus = () => {
    const selected = tabs.find(tab => tab.getAttribute('aria-selected') === 'true');
    if (!selected || !tablist.hasAttribute('data-true-focus')) return;
    tablist.style.setProperty('--tf-x', `${selected.offsetLeft}px`);
    tablist.style.setProperty('--tf-y', `${selected.offsetTop}px`);
    tablist.style.setProperty('--tf-width', `${selected.offsetWidth}px`);
    tablist.style.setProperty('--tf-height', `${selected.offsetHeight}px`);
    tablist.dataset.focusReady = 'true';
  };

  const selectRole = (selectedTab: HTMLButtonElement) => {
    const roleId = selectedTab.dataset.roleTab;
    if (!roleId) return;

    tabs.forEach(tab => {
      const active = tab === selectedTab;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      tab.toggleAttribute('focusgroupstart', active);
    });

    panels.forEach(panel => {
      const match = panel.id === `hero-role-panel-${roleId}`;
      panel.dataset.panelActive = match ? 'true' : 'false';
      panel.setAttribute('aria-hidden', String(!match));
      panel.inert = !match;
      if (match) {
        panel.removeAttribute('hidden');
        panel.setAttribute('tabindex', '0');
      } else {
        panel.removeAttribute('tabindex');
      }
    });

    positionFocus();
    tablist.dispatchEvent(
      new CustomEvent('hero-role-change', {
        bubbles: true,
        detail: { roleId }
      })
    );
  };

  tabs.forEach(tab => {
    tab.addEventListener('click', () => selectRole(tab));
  });

  // Ensure initial panel inert state aligns cleanly before interactions
  const initialRoleId = tabs.find(t => t.getAttribute('aria-selected') === 'true')?.dataset.roleTab;
  if (initialRoleId) {
    panels.forEach(panel => {
      const match = panel.id === `hero-role-panel-${initialRoleId}`;
      panel.dataset.panelActive = match ? 'true' : 'false';
      panel.setAttribute('aria-hidden', String(!match));
      panel.inert = !match;
    });
  }

  bindTabKeyboard(tablist, tabs, selectRole);
  tabs.forEach(tab => { tab.tabIndex = tab.getAttribute('aria-selected') === 'true' ? 0 : -1; });
  positionFocus();
  if (typeof ResizeObserver === 'function') {
    const observer = new ResizeObserver(positionFocus);
    observer.observe(tablist);
    tabs.forEach(tab => observer.observe(tab));
  } else {
    window.addEventListener('resize', positionFocus, { passive: true });
  }
}

/** Word float fallback, staggered list entries, and viewport-aware timeline nodes. */
export function initEditorialMotion(): void {
  if (typeof IntersectionObserver !== 'function') return;
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const lists = document.querySelectorAll<HTMLElement>('[data-animated-list]');
  const floats = document.querySelectorAll<HTMLElement>('[data-scroll-float]');
  const supportsView = window.CSS?.supports('(animation-timeline: view()) and (animation-range: entry)');
  const reveal = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-entered');
      reveal.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  lists.forEach(el => reveal.observe(el));
  if (!supportsView) floats.forEach(el => reveal.observe(el));

  const nodes = document.querySelectorAll<HTMLElement>('[data-timeline-node]');
  const active = new IntersectionObserver(entries => {
    entries.forEach(entry => entry.target.classList.toggle('is-timeline-active', entry.isIntersecting));
  }, { rootMargin: '-15% 0px -35% 0px', threshold: 0.1 });
  nodes.forEach(el => active.observe(el));

  const syncMotion = () => {
    document.documentElement.toggleAttribute('data-editorial-motion', !media.matches);
    if (media.matches) {
      lists.forEach(el => el.classList.add('is-entered'));
      floats.forEach(el => el.classList.add('is-entered'));
    }
  };
  syncMotion();
  media.addEventListener('change', syncMotion);
}

/* --------------------------------------------------------------------------
   5. PROJECT CATEGORY FILTERS (VIEW TRANSITIONS) & SKILL BRIDGE
   -------------------------------------------------------------------------- */
export function initProjectFilterAndSkillBridge(
  onOpenProject: (key: string) => void,
  onLayoutChange?: () => void
): void {
  const projectsGrid = document.getElementById('projects-grid');
  const filterTablist = document.querySelector<HTMLElement>('.projects-filter-tabs');
  const filterTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-project-filter]'));
  const cards = Array.from(document.querySelectorAll<HTMLElement>('.project-card[data-project-id]'));

  const skillPillBar = document.getElementById('project-skill-filter-pill');
  const skillPillLabel = document.getElementById('project-skill-filter-label');
  const skillPillReset = document.getElementById('project-skill-filter-reset');

  const skillChips = Array.from(
    document.querySelectorAll<HTMLButtonElement>('.skill-chip[data-skill-id], .logo-loop-chip[data-skill-id]')
  );
  const bridgeBar = document.getElementById('skill-bridge-bar');
  const bridgeTitle = document.getElementById('skill-bridge-title');
  const bridgeSummary = document.getElementById('skill-bridge-summary');
  const bridgeProjects = document.getElementById('skill-bridge-projects');
  const bridgeFilterBtn = document.getElementById('skill-bridge-filter-btn') as HTMLButtonElement | null;
  const bridgeClearBtn = document.getElementById('skill-bridge-clear');

  let activeCategory = 'all';
  let activeSkillFilter: { id: string; name: string } | null = null;
  let inspectedSkill: { id: string; name: string } | null = null;

  const updateGrid = () => {
    let visibleCount = 0;
    const isFiltered = activeCategory !== 'all' || activeSkillFilter !== null;

    cards.forEach(card => {
      const domains = (card.dataset.domains || '').split(',').filter(Boolean);
      const skillIds = (card.dataset.skillIds || '').split(',').filter(Boolean);

      const categoryMatch = activeCategory === 'all' || domains.includes(activeCategory);
      const skillMatch = !activeSkillFilter || skillIds.includes(activeSkillFilter.id);
      const visible = categoryMatch && skillMatch;

      card.hidden = !visible;
      card.classList.toggle('is-filtered-match', Boolean(visible && activeSkillFilter));
      if (visible) visibleCount += 1;
    });

    if (projectsGrid) {
      projectsGrid.dataset.filtered = String(isFiltered);
      projectsGrid.dataset.visibleCount = String(visibleCount);
    }
    onLayoutChange?.();

    filterTabs.forEach(tab => {
      const isSelected = !activeSkillFilter && tab.dataset.projectFilter === activeCategory;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.toggleAttribute('focusgroupstart', isSelected);
    });

    if (skillPillBar && skillPillLabel) {
      if (activeSkillFilter) {
        skillPillLabel.textContent = `Stack: ${activeSkillFilter.name} (${visibleCount})`;
        skillPillBar.removeAttribute('hidden');
      } else {
        skillPillBar.setAttribute('hidden', '');
      }
    }
  };

  const applyFilterTransition = (runUpdate: () => void) => {
    const canVT =
      typeof document.startViewTransition === 'function' &&
      !prefersReducedMotion();

    if (canVT) {
      document.startViewTransition(() => {
        runUpdate();
      });
    } else {
      runUpdate();
    }
  };

  const selectCategory = (tab: HTMLButtonElement) => {
    const filter = tab.dataset.projectFilter || 'all';
    applyFilterTransition(() => {
      activeSkillFilter = null;
      activeCategory = filter;
      updateGrid();
    });
  };

  filterTabs.forEach(tab => {
    tab.addEventListener('click', () => selectCategory(tab));
  });

  if (filterTablist) {
    bindTabKeyboard(filterTablist, filterTabs, selectCategory);
  }

  skillPillReset?.addEventListener('click', () => {
    applyFilterTransition(() => {
      activeSkillFilter = null;
      activeCategory = 'all';
      updateGrid();
    });
  });

  // Skill-to-Project Bridge in #keahlian
  const closeSkillBridge = () => {
    inspectedSkill = null;
    skillChips.forEach(chip => chip.setAttribute('aria-pressed', 'false'));
    bridgeBar?.setAttribute('hidden', '');
  };

  skillChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const skillId = chip.dataset.skillId || '';
      const skillName = chip.dataset.skillName || '';
      if (!skillId) return;

      if (inspectedSkill?.id === skillId) {
        closeSkillBridge();
        return;
      }

      inspectedSkill = { id: skillId, name: skillName };
      skillChips.forEach(c => c.setAttribute('aria-pressed', String(c.dataset.skillId === skillId)));

      const matchedProjects = PROJECTS.filter(p => p.skillIds.includes(skillId));

      if (bridgeTitle) bridgeTitle.textContent = skillName;
      if (bridgeSummary && bridgeProjects && bridgeFilterBtn) {
        bridgeProjects.replaceChildren();
        if (matchedProjects.length > 0) {
          bridgeSummary.textContent = `Dipakai langsung pada ${matchedProjects.length} studi kasus proyek:`;
          matchedProjects.forEach(proj => {
            const pBtn = document.createElement('button');
            pBtn.type = 'button';
            pBtn.className = 'skill-bridge-proj-chip mono';
            pBtn.textContent = `${proj.title} ↗`;
            pBtn.addEventListener('click', () => onOpenProject(proj.id));
            bridgeProjects.appendChild(pBtn);
          });
          bridgeFilterBtn.removeAttribute('hidden');
        } else {
          bridgeSummary.textContent =
            SKILL_CONTEXT_NOTES[skillId] ||
            'Kompetensi pendukung di perkuliahan D-IV Sistem Informasi Bisnis Polinema.';
          bridgeFilterBtn.setAttribute('hidden', '');
        }
      }

      bridgeBar?.removeAttribute('hidden');
    });
  });

  bridgeFilterBtn?.addEventListener('click', () => {
    if (!inspectedSkill) return;
    const targetSkill = inspectedSkill;
    applyFilterTransition(() => {
      activeCategory = 'all';
      activeSkillFilter = targetSkill;
      updateGrid();
    });
    const projectSection = document.getElementById('pekerjaan');
    projectSection?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  });

  bridgeClearBtn?.addEventListener('click', closeSkillBridge);
}

/* --------------------------------------------------------------------------
   6. HERO 3D WEBGL LANYARD
   Lazy-loads the Three.js lanyard engine with a DOM fallback for reduced
   motion, and pauses rendering while the hero is off screen.
   -------------------------------------------------------------------------- */
export function initInteractiveLanyard(onNotify?: (msg: string) => void): void {
  const heroPanel = document.getElementById('photo-panel');
  const heroThreeStage = document.getElementById('hero-lanyard-three');
  const heroFront = document.getElementById('hero-lanyard-front');
  const heroBack = document.getElementById('hero-lanyard-back');
  const heroFlipBtns = document.querySelectorAll<HTMLButtonElement>('[data-hero-flip]');

  if (!heroPanel || !heroFront || !heroBack) return;

  type LanyardModule = typeof import('./three-lanyard');
  type LanyardHandle = import('./three-lanyard').ThreeLanyardHandle;

  const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

  let modulePromise: Promise<LanyardModule> | null = null;
  let heroHandle: LanyardHandle | null = null;
  let isHeroPastViewport = false;
  let destroyed = false;

  const loadEngine = (): Promise<LanyardModule> => {
    if (!modulePromise) {
      modulePromise = import('./three-lanyard');
    }
    return modulePromise;
  };

  const syncFlipState = (flipped: boolean) => {
    heroPanel.dataset.lanyardFlipped = flipped ? 'true' : 'false';
    heroFront.inert = flipped;
    heroBack.inert = !flipped;
    heroFlipBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(flipped));
    });
  };

  const mountHeroThree = async () => {
    if (!heroThreeStage || heroHandle || destroyed) return;
    try {
      const { mountThreeLanyard } = await loadEngine();
      if (heroHandle || destroyed) return;
      const handle = mountThreeLanyard(heroThreeStage, {
        variant: 'hero',
        frontImage: '/foto-profil.webp',
        orientation: 'portrait',
        finish: 'holographic',
        foilIntensity: 0.35,
        cornerRadius: 0.3,
        size: 0.64,
        anchor: 'center',
        strapLength: 0.42,
        strapWidth: 0.65,
        metal: 'silver',
        gravity: 1,
        damping: 0.55,
        elasticity: 0.5,
        breeze: 0.25,
        interactive: true,
        intro: true,
        onReady: () => {
          heroPanel.dataset.lanyardReady = 'true';
        },
        onNotify,
        onDragChange: (dragging) => {
          heroPanel.dataset.dragging = dragging ? 'true' : 'false';
        },
        onFlipChange: (flipped) => {
          syncFlipState(flipped);
        }
      });
      if (!handle) {
        heroPanel.dataset.lanyardReady = 'pending';
        return;
      }
      heroHandle = handle;
      heroHandle.setVisible(!isHeroPastViewport);
    } catch {
      heroPanel.dataset.lanyardReady = 'pending';
    }
  };

  heroFlipBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (heroHandle && heroPanel.dataset.lanyardReady === 'true') {
        heroHandle.flip();
      } else {
        syncFlipState(heroPanel.dataset.lanyardFlipped !== 'true');
      }
    });
  });

  void mountHeroThree();

  // Pause the WebGL lanyard while the hero is off screen (0% idle CPU).
  const heroObserver = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      if (!entry) return;
      isHeroPastViewport = !entry.isIntersecting;
      heroHandle?.setVisible(!isHeroPastViewport);
    },
    { threshold: 0 }
  );
  heroObserver.observe(heroPanel);

  // Sinkronisasi warna kartu & tali WebGL saat tema Daylight / Obsidian berganti
  let paletteRaf: number | null = null;
  const paletteObserver = new MutationObserver(() => {
    heroHandle?.refreshPalette();
    if (paletteRaf !== null) cancelAnimationFrame(paletteRaf);
    paletteRaf = requestAnimationFrame(() => {
      paletteRaf = null;
      heroHandle?.refreshPalette();
    });
  });
  paletteObserver.observe(document.body, {
    attributes: true,
    attributeFilter: ['data-palette']
  });

  document.querySelectorAll<HTMLButtonElement>('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const email = btn.dataset.copyEmail;
      if (!email) return;
      try {
        await navigator.clipboard.writeText(email);
        onNotify?.(`Email disalin: ${email}`);
      } catch {
        onNotify?.(`Email: ${email}`);
      }
    });
  });

  reducedMotionMq.addEventListener('change', () => {
    if (!heroHandle) void mountHeroThree();
  });

  window.addEventListener('pagehide', () => {
    destroyed = true;
    heroHandle?.destroy();
  });
}

/* --------------------------------------------------------------------------
   7. SCROLL REVEAL & COUNT-UP
   -------------------------------------------------------------------------- */

/**
 * Observes [data-reveal] containers ONLY as a progressive enhancement fallback
 * when CSS scroll-driven `animation-timeline: view()` is unsupported.
 */
export function initAnimatedContent(): void {
  if (prefersReducedMotion()) return;
  const supportsViewTimeline =
    typeof window.CSS?.supports === 'function' &&
    window.CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
  if (supportsViewTimeline) return;

  const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
  if (!targets.length || typeof IntersectionObserver !== 'function') return;

  document.documentElement.dataset.revealFallback = 'true';

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        (entry.target as HTMLElement).classList.add('is-revealed');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -28px 0px' }
  );

  targets.forEach((el) => observer.observe(el));
}

/**
 * Animates factual counters [data-countup-target] once when entering viewport.
 */
export function initCountUp(): void {
  const elements = Array.from(document.querySelectorAll<HTMLElement>('[data-countup-target]'));
  if (!elements.length) return;

  const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const formatText = (el: HTMLElement, value: number) => {
    const prefix = el.dataset.countupPrefix || '';
    const suffix = el.dataset.countupSuffix || '';
    return `${prefix}${value}${suffix}`;
  };

  if (reducedMotionMq.matches || typeof IntersectionObserver !== 'function') {
    elements.forEach((el) => {
      const target = Number(el.dataset.countupTarget);
      if (Number.isFinite(target)) el.textContent = formatText(el, target);
    });
    return;
  }

  const DURATION_MS = 680;
  const runCounter = (el: HTMLElement) => {
    const target = Number(el.dataset.countupTarget);
    const start = Number(el.dataset.countupStart ?? '0');
    if (!Number.isFinite(target) || !Number.isFinite(start)) return;

    const startTime = performance.now();
    const tick = (now: number) => {
      if (reducedMotionMq.matches) {
        el.textContent = formatText(el, target);
        return;
      }
      const progress = Math.min(1, (now - startTime) / DURATION_MS);
      el.textContent = formatText(el, interpolateCountUp(start, target, progress));
      if (progress < 1) {
        window.requestAnimationFrame(tick);
      } else {
        el.textContent = formatText(el, target);
      }
    };
    window.requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target as HTMLElement;
        observer.unobserve(el);
        runCounter(el);
      });
    },
    { threshold: 0.35 }
  );

  elements.forEach((el) => observer.observe(el));
}
