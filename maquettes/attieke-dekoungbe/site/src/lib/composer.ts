/**
 * Composeur de plateau : options et message WhatsApp.
 * Un seul plateau configuré à la fois (quantité possible), pas de panier multi-articles.
 * Un prix n'est affiché que s'il correspond à une formule publiée par l'établissement
 * (article du menu de business.json) ; sinon « prix confirmé par WhatsApp ».
 */
import { formatFcfa } from './whatsapp';

export interface ProteinOption {
  id: string;
  label: string;
  /** Nom dans le message WhatsApp. */
  order: string;
  /** Article de business.json dont le prix est publié, s'il existe. */
  menuId?: string;
}

export const PROTEINS: readonly ProteinOption[] = [
  { id: 'poisson', label: 'Poisson braisé', order: 'poisson braisé' },
  { id: 'poisson-brochette', label: 'Poisson + brochette', order: 'poisson + brochette', menuId: 'attieke-poisson-brochette' },
  { id: 'poulet', label: 'Poulet braisé, plat complet', order: 'poulet braisé, plat complet', menuId: 'attieke-poulet-complet' },
  { id: 'lapin', label: 'Lapin braisé, plat complet', order: 'lapin braisé, plat complet', menuId: 'attieke-lapin-complet' },
  { id: 'ailerons', label: 'Ailerons', order: 'ailerons' },
  { id: 'brochette', label: 'Brochettes', order: 'brochettes' },
];

export const SIDES = [
  { id: 'alloco', label: 'Alloco' },
  { id: 'chou', label: 'Chou-oignons' },
] as const;

export const SAUCES = [
  { id: 'piment-rouge', label: 'Piment rouge', hot: true },
  { id: 'sauce-verte', label: 'Sauce verte', hot: true },
  { id: 'mayonnaise', label: 'Mayonnaise', hot: false },
] as const;

export const MODES = [
  { id: 'sur-place', label: 'Sur place' },
  { id: 'emporter', label: 'À emporter' },
  { id: 'livraison', label: 'Livraison' },
] as const;

export type ModeId = (typeof MODES)[number]['id'];

export const MAX_TRAYS = 20;

export interface Selection {
  protein: ProteinOption;
  /** Prix unitaire publié, s'il existe. */
  unitPrice?: number;
  sides: string[];
  sauces: string[];
  noChili: boolean;
  count: number;
  mode: ModeId;
  quartier?: string;
  repere?: string;
}

const clean = (s?: string) => (s ?? '').replace(/\s+/g, ' ').trim().slice(0, 120);

export function priceLine(sel: Selection): string {
  if (sel.unitPrice === undefined) return 'Prix confirmé par WhatsApp';
  const total = formatFcfa(sel.unitPrice * sel.count);
  return sel.count > 1 ? `${sel.count} × ${formatFcfa(sel.unitPrice)} = ${total}` : total;
}

export function buildMessage(sel: Selection, business: string, note?: string): string {
  const plural = sel.count > 1 ? 'plateaux' : 'plateau';
  const sauces = sel.sauces.length ? sel.sauces.join(', ') : 'aucune';
  const lines = [
    `Bonjour ${business}, je voudrais commander :`,
    `• ${sel.count} ${plural} attiéké + ${sel.protein.order}`,
    `  Avec : ${['attiéké', ...sel.sides].join(', ')}`,
    `  Piments et sauces : ${sauces}${sel.noChili ? ' (sans piment)' : ''}`,
  ];
  const mode = MODES.find((m) => m.id === sel.mode)!.label;
  if (sel.mode === 'livraison') {
    lines.push(`Mode : livraison — quartier : ${clean(sel.quartier) || 'à préciser'}, repère : ${clean(sel.repere) || 'à préciser'}`);
  } else {
    lines.push(`Mode : ${mode.toLowerCase()}`);
  }
  if (sel.unitPrice !== undefined) {
    lines.push(`Prix vu sur le site : ${priceLine(sel)} (formule publiée, à confirmer)`);
  } else {
    lines.push('Merci de me confirmer le prix.');
  }
  if (note) lines.push(note);
  return lines.join('\n');
}
