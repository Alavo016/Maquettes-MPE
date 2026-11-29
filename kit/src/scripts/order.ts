/**
 * Panier de commande WhatsApp, sans aucun style.
 * Le design de chaque maquette décide de l'apparence ; ce module ne gère que la logique.
 *
 * Contrat HTML (attributs data-*) :
 *   [data-order]                        conteneur du récapitulatif ; reçoit data-count et data-open="true|false"
 *   [data-order-add]                    bouton d'ajout ; data-id, data-name, data-price (entier, F CFA)
 *   [data-order-remove]                 bouton de retrait d'une unité ; data-id
 *   [data-order-qty="<id>"]             affiche la quantité d'un article
 *   [data-order-count]                  affiche « 3 articles »
 *   [data-order-total]                  affiche le total
 *   [data-order-send]                   lien <a> vers WhatsApp ; son href est mis à jour
 *   [data-order-clear]                  vide le panier
 *
 * Paramètres lus sur [data-order] : data-wa (numéro e164), data-business (nom), data-note (phrase finale facultative).
 */
import { formatFcfa, waLink } from '../lib/whatsapp';

interface Line {
  id: string;
  name: string;
  price: number;
  qty: number;
}

const STORAGE_KEY = 'order:v1';
const MAX_QTY = 50;

function readStore(): Map<string, Line> {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return new Map();
    const lines = JSON.parse(raw) as Line[];
    return new Map(
      lines
        .filter((l) => typeof l.id === 'string' && Number.isInteger(l.price) && Number.isInteger(l.qty) && l.qty > 0)
        .map((l) => [l.id, { ...l, qty: Math.min(l.qty, MAX_QTY) }]),
    );
  } catch {
    return new Map();
  }
}

function writeStore(lines: Map<string, Line>): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...lines.values()]));
  } catch {
    /* stockage indisponible (navigation privée, iframe) : le panier reste en mémoire */
  }
}

function plural(n: number, one: string, many: string): string {
  return `${n} ${n > 1 ? many : one}`;
}

export function buildOrderMessage(lines: Line[], business: string, note?: string): string {
  const body = lines.map((l) => `• ${l.qty} × ${l.name} — ${formatFcfa(l.price * l.qty)}`).join('\n');
  const total = lines.reduce((s, l) => s + l.price * l.qty, 0);
  return [
    `Bonjour ${business}, je souhaite commander :`,
    body,
    `Total : ${formatFcfa(total)}`,
    note ?? '',
  ]
    .filter(Boolean)
    .join('\n');
}

/** Initialise le panier. Retourne une fonction de nettoyage. Sans [data-order] dans la page, ne fait rien. */
export function initOrder(root: ParentNode = document): () => void {
  const panel = root.querySelector<HTMLElement>('[data-order]');
  if (!panel) return () => {};

  const wa = panel.dataset.wa;
  const businessName = panel.dataset.business ?? '';
  const note = panel.dataset.note;
  if (!wa) {
    console.error('[order] data-wa manquant sur [data-order]');
    return () => {};
  }

  const lines = readStore();

  const render = () => {
    const list = [...lines.values()];
    const count = list.reduce((s, l) => s + l.qty, 0);
    const total = list.reduce((s, l) => s + l.price * l.qty, 0);

    panel.dataset.count = String(count);
    panel.dataset.open = count > 0 ? 'true' : 'false';
    root.querySelectorAll<HTMLElement>('[data-order-count]').forEach((el) => (el.textContent = plural(count, 'article', 'articles')));
    root.querySelectorAll<HTMLElement>('[data-order-total]').forEach((el) => (el.textContent = formatFcfa(total)));
    root.querySelectorAll<HTMLElement>('[data-order-qty]').forEach((el) => {
      el.textContent = String(lines.get(el.dataset.orderQty ?? '')?.qty ?? 0);
    });
    root.querySelectorAll<HTMLAnchorElement>('[data-order-send]').forEach((a) => {
      a.href = waLink(wa, count > 0 ? buildOrderMessage(list, businessName, note) : `Bonjour ${businessName}, `);
      a.setAttribute('aria-disabled', count > 0 ? 'false' : 'true');
    });
    writeStore(lines);
  };

  const onClick = (event: Event) => {
    const target = (event.target as Element | null)?.closest<HTMLElement>('[data-order-add],[data-order-remove],[data-order-clear]');
    if (!target) return;

    if (target.hasAttribute('data-order-clear')) {
      lines.clear();
      render();
      return;
    }

    const id = target.dataset.id;
    if (!id) return;

    if (target.hasAttribute('data-order-add')) {
      const price = Number.parseInt(target.dataset.price ?? '', 10);
      const name = target.dataset.name ?? '';
      if (!Number.isInteger(price) || price <= 0 || !name) {
        console.error('[order] data-name ou data-price invalide sur', target);
        return;
      }
      const line = lines.get(id) ?? { id, name, price, qty: 0 };
      line.qty = Math.min(line.qty + 1, MAX_QTY);
      lines.set(id, line);
    } else {
      const line = lines.get(id);
      if (!line) return;
      line.qty -= 1;
      if (line.qty <= 0) lines.delete(id);
    }
    render();
  };

  document.addEventListener('click', onClick);
  render();
  return () => document.removeEventListener('click', onClick);
}
