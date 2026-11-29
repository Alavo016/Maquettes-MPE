/**
 * Numéros béninois.
 * Depuis le 30 novembre 2024, tous les numéros ont 10 chiffres : préfixe « 01 » + l'ancien numéro à 8 chiffres.
 * On accepte en entrée : « 01 46 46 46 90 », « 46 46 46 90 » (ancien format), « +229 01 46… », « 229014646… ».
 */

export interface BeninPhone {
  /** Format international sans « + », pour wa.me et tel: (ex. 2290146464690). */
  e164: string;
  /** Format d'affichage national (ex. 01 46 46 46 90). */
  display: string;
  /** Format d'affichage international (ex. +229 01 46 46 46 90). */
  international: string;
  /** Vrai si le numéro fourni était à l'ancien format à 8 chiffres. */
  wasLegacy: boolean;
}

export class InvalidPhoneError extends Error {
  constructor(input: string) {
    super(`Numéro béninois invalide : « ${input} ». Attendu : 10 chiffres commençant par 01 (ou ancien format à 8 chiffres).`);
    this.name = 'InvalidPhoneError';
  }
}

export function parseBeninPhone(input: string): BeninPhone {
  let digits = input.replace(/\D/g, '');
  if (digits.startsWith('00229')) digits = digits.slice(5);
  else if (digits.startsWith('229') && digits.length > 10) digits = digits.slice(3);

  let wasLegacy = false;
  if (digits.length === 8) {
    digits = `01${digits}`;
    wasLegacy = true;
  }
  if (!/^01\d{8}$/.test(digits)) throw new InvalidPhoneError(input);

  const display = digits.replace(/(\d{2})(?=\d)/g, '$1 ').trim();
  return {
    e164: `229${digits}`,
    display,
    international: `+229 ${display}`,
    wasLegacy,
  };
}
