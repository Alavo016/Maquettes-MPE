/** Liens WhatsApp et téléphone, et formatage des prix en francs CFA. */

export function waLink(e164: string, text?: string): string {
  const base = `https://wa.me/${e164}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function telLink(e164: string): string {
  return `tel:+${e164}`;
}

const fcfa = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });

/** 2500 → « 2 500 F » (espace insécable fine selon le navigateur). */
export function formatFcfa(amount: number): string {
  return `${fcfa.format(amount)} F`;
}
