/**
 * Composeur de plateau (client). Lit le formulaire [data-composer], tient le récapitulatif,
 * le prix (formules publiées uniquement) et le lien WhatsApp à jour.
 * Sans JavaScript, le lien d'envoi ouvre WhatsApp avec un message d'accueil.
 */
import { MAX_TRAYS, PROTEINS, buildMessage, priceLine, type ModeId, type Selection } from '../lib/composer';
import { waLink } from '../lib/whatsapp';

type Cleanup = () => void;

const DECODE_TIMEOUT_MS = 1500;

function withTimeout(p: Promise<unknown>, ms: number): Promise<void> {
  return Promise.race([p.then(() => undefined, () => undefined), new Promise<void>((r) => setTimeout(r, ms))]);
}

export function initComposer(root: ParentNode = document): Cleanup {
  const form = root.querySelector<HTMLFormElement>('[data-composer]');
  if (!form) return () => {};

  const wa = form.dataset.wa;
  const business = form.dataset.business ?? '';
  const note = form.dataset.note;
  if (!wa) {
    console.error('[composer] data-wa manquant');
    return () => {};
  }

  const send = form.querySelector<HTMLAnchorElement>('[data-compose-send]')!;
  const recap = form.querySelector<HTMLElement>('[data-compose-recap]')!;
  const price = form.querySelector<HTMLElement>('[data-compose-price]')!;
  const countInput = form.querySelector<HTMLInputElement>('input[name="count"]')!;
  const delivery = form.querySelector<HTMLElement>('[data-delivery]')!;
  const quartier = form.querySelector<HTMLInputElement>('input[name="quartier"]')!;
  const repere = form.querySelector<HTMLInputElement>('input[name="repere"]')!;
  const error = form.querySelector<HTMLElement>('[data-compose-error]')!;
  const noChili = form.querySelector<HTMLInputElement>('input[name="no-chili"]')!;
  const hotInputs = [...form.querySelectorAll<HTMLInputElement>('input[name="sauce"][data-hot]')];
  const visual = root.querySelector<HTMLElement>('[data-plates]');
  const caption = root.querySelector<HTMLElement>('[data-plate-caption]');
  const proteinGroup = form.querySelector<HTMLElement>('[data-protein-group]');

  const read = (): Selection => {
    const pid = (form.querySelector<HTMLInputElement>('input[name="protein"]:checked')?.value) ?? PROTEINS[0]!.id;
    const protein = PROTEINS.find((p) => p.id === pid) ?? PROTEINS[0]!;
    const input = form.querySelector<HTMLInputElement>(`input[name="protein"][value="${protein.id}"]`);
    const unit = Number.parseInt(input?.dataset.price ?? '', 10);
    const count = Math.min(MAX_TRAYS, Math.max(1, Number.parseInt(countInput.value, 10) || 1));
    const labelOf = (el: HTMLInputElement) => el.dataset.label ?? el.value;
    return {
      protein,
      unitPrice: Number.isInteger(unit) && unit > 0 ? unit : undefined,
      sides: [...form.querySelectorAll<HTMLInputElement>('input[name="side"]:checked')].map(labelOf),
      sauces: [...form.querySelectorAll<HTMLInputElement>('input[name="sauce"]:checked')].map(labelOf),
      noChili: noChili.checked,
      count,
      mode: ((form.querySelector<HTMLInputElement>('input[name="mode"]:checked')?.value) ?? 'sur-place') as ModeId,
      quartier: quartier.value,
      repere: repere.value,
    };
  };

  // Photos : seule la première est chargée ; les autres attendent un geste sur le choix de protéine.
  let warmed = false;
  const warm = () => {
    if (warmed || !visual) return;
    warmed = true;
    visual.querySelectorAll<HTMLElement>('[data-plate].is-cold').forEach((f) => f.classList.remove('is-cold'));
  };

  let swapToken = 0;
  const showPlate = async (id: string, label: string) => {
    if (!visual) return;
    const target = visual.querySelector<HTMLElement>(`[data-plate="${id}"]`);
    if (!target || target.classList.contains('is-current')) return;
    warm();
    const token = ++swapToken;
    const img = target.querySelector('img');
    if (img && !img.complete) await withTimeout(img.decode(), DECODE_TIMEOUT_MS);
    if (token !== swapToken) return; // un autre choix est arrivé entre-temps
    visual.querySelectorAll('[data-plate].is-current').forEach((f) => f.classList.remove('is-current'));
    target.classList.add('is-current');
    if (caption) caption.textContent = label;
  };

  const render = () => {
    const sel = read();
    countInput.value = String(sel.count);
    delivery.hidden = sel.mode !== 'livraison';
    quartier.required = sel.mode === 'livraison';

    const plural = sel.count > 1 ? 'plateaux' : 'plateau';
    recap.textContent = `${sel.count} ${plural} ${sel.protein.label.toLowerCase()}`;
    price.textContent = priceLine(sel);
    price.dataset.published = sel.unitPrice === undefined ? 'false' : 'true';
    send.href = waLink(wa, buildMessage(sel, business, note));
    void showPlate(sel.protein.id, sel.protein.label);
  };

  const onChange = (event: Event) => {
    const t = event.target as HTMLInputElement;
    if (t === noChili && noChili.checked) hotInputs.forEach((i) => (i.checked = false));
    if (t.name === 'sauce' && t.dataset.hot !== undefined && t.checked) noChili.checked = false;
    if (t === quartier && quartier.value.trim()) error.hidden = true;
    render();
  };

  const onClick = (event: Event) => {
    const step = (event.target as Element | null)?.closest<HTMLButtonElement>('[data-step]');
    if (step) {
      const next = (Number.parseInt(countInput.value, 10) || 1) + Number(step.dataset.step);
      countInput.value = String(Math.min(MAX_TRAYS, Math.max(1, next)));
      render();
      return;
    }
    if ((event.target as Element | null)?.closest('[data-compose-send]')) {
      const sel = read();
      if (sel.mode === 'livraison' && !quartier.value.trim()) {
        event.preventDefault();
        error.hidden = false;
        quartier.focus();
      }
    }
  };

  const onSubmit = (event: Event) => {
    event.preventDefault();
    send.click();
  };

  form.addEventListener('input', onChange);
  form.addEventListener('change', onChange);
  form.addEventListener('click', onClick);
  form.addEventListener('submit', onSubmit);
  proteinGroup?.addEventListener('pointerenter', warm, { once: true });
  proteinGroup?.addEventListener('focusin', warm, { once: true });
  proteinGroup?.addEventListener('touchstart', warm, { once: true, passive: true });
  render();

  return () => {
    form.removeEventListener('input', onChange);
    form.removeEventListener('change', onChange);
    form.removeEventListener('click', onClick);
    form.removeEventListener('submit', onSubmit);
  };
}
