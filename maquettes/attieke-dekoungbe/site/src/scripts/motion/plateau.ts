/**
 * Moment signature — « le plateau se compose ».
 * Une zone de la photo passe en pleine lumière (trou dans un voile sombre, masque SVG dessiné
 * sur la zone), le reste descend à 40 %, un trait relie la zone à son nom.
 *  - ≥ 1024 px : section épinglée, l'étape suit la progression du scroll (≈ 1,5 écran).
 *  - en dessous : photo collante (CSS), chaque zone s'allume quand son libellé entre à l'écran.
 * Les transitions (350 ms, trait 250 ms) sont en CSS : interruptibles, sur le compositeur.
 * Mouvement réduit / sans JS : aucun voile, les 7 libellés posés (état par défaut du CSS).
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { MotionModule } from './boot';

const ALL = 'all';
const INTRO = 'intro';

function controller(tray: HTMLElement) {
  const zoneIds = [...tray.querySelectorAll<HTMLElement>('.zone[data-zone]')].map((z) => z.dataset.zone!);
  const parts = [...tray.querySelectorAll<HTMLElement | SVGElement>('[data-zone]')];
  let current = '';
  const set = (state: string) => {
    if (state === current) return;
    current = state;
    tray.dataset.state = state;
    tray.dataset.dim = zoneIds.includes(state) ? 'on' : 'off';
    for (const el of parts) {
      const on = state === ALL || el.getAttribute('data-zone') === state;
      el.classList.toggle('is-on', on);
    }
  };
  return { zoneIds, set };
}

export const plateau: MotionModule = {
  name: 'plateau',
  init: () => {
    const section = document.querySelector<HTMLElement>('[data-plateau]');
    const stage = section?.querySelector<HTMLElement>('[data-plateau-stage]');
    const tray = section?.querySelector<HTMLElement>('[data-tray]');
    if (!section || !stage || !tray) return;

    const { zoneIds, set } = controller(tray);
    tray.classList.add('is-live');
    set(INTRO);

    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      const steps = zoneIds.length + 1; // 7 zones puis le plateau entier
      const st = ScrollTrigger.create({
        trigger: stage,
        start: 'top top',
        end: '+=150%',
        pin: true,
        anticipatePin: 1,
        onUpdate: (self) => {
          const i = Math.min(steps - 1, Math.floor(self.progress * steps));
          set(i < zoneIds.length ? zoneIds[i]! : ALL);
        },
        onLeaveBack: () => set(INTRO),
        onLeave: () => set(ALL),
      });
      return () => st.kill();
    });

    mm.add('(max-width: 1023.98px)', () => {
      const items = [...tray.querySelectorAll<HTMLElement>('.zone[data-zone]')];
      const triggers = items.map((item, i) =>
        ScrollTrigger.create({
          trigger: item,
          start: 'top 82%',
          end: 'bottom 82%',
          onToggle: (self) => {
            if (self.isActive) set(item.dataset.zone!);
            else if (i === 0 && self.direction < 0) set(INTRO);
            else if (i === items.length - 1 && self.direction > 0) set(ALL);
          },
        }),
      );
      return () => triggers.forEach((t) => t.kill());
    });

    return () => {
      mm.revert();
      tray.classList.remove('is-live');
      tray.removeAttribute('data-state');
      tray.removeAttribute('data-dim');
      tray.querySelectorAll('.is-on').forEach((el) => el.classList.remove('is-on'));
    };
  },
  // Mouvement réduit : la version statique du CSS (photo entière, libellés posés) suffit.
};
