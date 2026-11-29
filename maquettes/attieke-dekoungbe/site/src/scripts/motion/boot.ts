/**
 * Démarrage du motion, sans aucune animation fournie.
 * Chaque maquette écrit ses propres modules ; ce fichier garantit seulement que :
 *  - le contenu reste visible sans JavaScript et si le bundle plante (voir le garde-fou dans Base.astro) ;
 *  - « réduire les animations » est respecté (modules en version réduite, pas de smooth scroll) ;
 *  - un module qui plante n'empêche pas les autres de tourner ;
 *  - Lenis et GSAP partagent une seule boucle d'animation ;
 *  - ScrollTrigger se recalcule après le chargement des polices.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

export type Cleanup = () => void;

export interface MotionContext {
  /** Largeur ≥ 768 px. */
  desktop: boolean;
  /** Smooth scroll actif (null en mouvement réduit ou si désactivé). */
  lenis: Lenis | null;
}

export interface MotionModule {
  name: string;
  /** Version complète. Créer les ScrollTriggers dans l'ordre de la page. */
  init: (ctx: MotionContext) => Cleanup | void;
  /** Version « mouvement réduit » : moins, pas zéro (opacité, couleur). Facultative. */
  initReduced?: (ctx: MotionContext) => Cleanup | void;
}

export interface MotionOptions {
  smoothScroll?: boolean;
  /** Délai max d'attente des polices avant le recalcul (ms). */
  fontTimeoutMs?: number;
}

gsap.registerPlugin(ScrollTrigger);

function runModules(modules: MotionModule[], ctx: MotionContext, reduced: boolean): Cleanup[] {
  const cleanups: Cleanup[] = [];
  for (const m of modules) {
    const fn = reduced ? m.initReduced : m.init;
    if (!fn) continue;
    try {
      const c = fn(ctx);
      if (typeof c === 'function') cleanups.push(c);
    } catch (err) {
      console.error(`[motion] le module « ${m.name} » a échoué`, err);
    }
  }
  return cleanups;
}

function startLenis(): { lenis: Lenis; stop: Cleanup } {
  const lenis = new Lenis({ lerp: 0.1, syncTouch: false, anchors: true });
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return {
    lenis,
    stop: () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    },
  };
}

async function fontsReady(timeoutMs: number): Promise<void> {
  if (!('fonts' in document)) return;
  await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, timeoutMs))]);
}

/** Démarre le motion. À appeler une fois, après le rendu. Retourne un nettoyage global. */
export function startMotion(modules: MotionModule[], options: MotionOptions = {}): Cleanup {
  const { smoothScroll = true, fontTimeoutMs = 1200 } = options;
  const html = document.documentElement;
  const mm = gsap.matchMedia();

  mm.add(
    {
      full: '(prefers-reduced-motion: no-preference)',
      reduced: '(prefers-reduced-motion: reduce)',
      desktop: '(min-width: 768px)',
    },
    (context) => {
      const { reduced, desktop } = context.conditions as { full: boolean; reduced: boolean; desktop: boolean };
      const smooth = !reduced && smoothScroll ? startLenis() : null;
      const ctx: MotionContext = { desktop, lenis: smooth?.lenis ?? null };
      html.classList.toggle('motion-on', !reduced);
      const cleanups = runModules(modules, ctx, reduced);
      return () => {
        cleanups.reverse().forEach((c) => c());
        smooth?.stop();
      };
    },
  );

  // Le garde-fou de Base.astro masque les éléments [data-enter] tant que le motion n'a pas démarré.
  html.classList.remove('motion-pending');
  html.classList.add('motion-started');

  void fontsReady(fontTimeoutMs).then(() => ScrollTrigger.refresh());

  return () => mm.revert();
}

/** Appelle `onChange(true|false)` quand l'élément entre ou sort de l'écran (pour mettre en pause boucles, canvas, WebGL). */
export function watchVisibility(el: Element, onChange: (visible: boolean) => void, rootMargin = '0px'): Cleanup {
  const io = new IntersectionObserver((entries) => entries.forEach((e) => onChange(e.isIntersecting)), { rootMargin });
  io.observe(el);
  const onVis = () => onChange(document.visibilityState === 'visible' && el.getBoundingClientRect().bottom > 0);
  document.addEventListener('visibilitychange', onVis);
  return () => {
    io.disconnect();
    document.removeEventListener('visibilitychange', onVis);
  };
}
