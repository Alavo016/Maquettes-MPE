/**
 * Données de l'établissement : une seule source de vérité (src/data/business.json),
 * validée au build. Une donnée manquante ou mal formée fait échouer le build
 * plutôt que d'afficher un site faux.
 */
import { z } from 'astro/zod';
import raw from '../data/business.json';
import { parseBeninPhone, type BeninPhone } from './phone';

const url = z.string().regex(/^https?:\/\/\S+$/, 'URL http(s) attendue');
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date AAAA-MM-JJ attendue');

const priceSchema = z
  .object({
    price: z.number().int().positive().optional(),
    priceFrom: z.number().int().positive().optional(),
    priceTo: z.number().int().positive().optional(),
  })
  .refine((p) => p.price !== undefined || p.priceFrom !== undefined, {
    message: 'chaque article doit avoir « price » ou « priceFrom »',
  });

const menuItemSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/, 'id en minuscules, chiffres et tirets'),
    name: z.string().min(1),
    description: z.string().optional(),
    tags: z.array(z.string()).default([]),
    /** Peut être commandé via le panier WhatsApp. */
    orderable: z.boolean().default(true),
  })
  .and(priceSchema);

export const businessSchema = z.object({
  name: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  category: z.string().min(1),
  tagline: z.string().optional(),
  description: z.string().min(1),
  lang: z.string().default('fr'),
  contact: z.object({
    phones: z.array(z.string()).min(1),
    /** Numéro WhatsApp s'il diffère du premier numéro. */
    whatsapp: z.string().optional(),
    email: z.email().optional(),
  }),
  locations: z
    .array(
      z.object({
        label: z.string(),
        address: z.string(),
        landmark: z.string().optional(),
        mapsUrl: url,
        hours: z.string(),
      }),
    )
    .min(1),
  socials: z
    .array(
      z.object({
        platform: z.enum(['tiktok', 'instagram', 'facebook', 'youtube', 'snapchat', 'x', 'autre']),
        handle: z.string(),
        url,
      }),
    )
    .default([]),
  menu: z
    .array(
      z.object({
        id: z.string().regex(/^[a-z0-9-]+$/),
        title: z.string(),
        note: z.string().optional(),
        items: z.array(menuItemSchema).min(1),
      }),
    )
    .default([]),
  events: z
    .array(
      z.object({
        title: z.string(),
        when: z.string(),
        description: z.string().optional(),
      }),
    )
    .default([]),
  reviews: z
    .array(
      z.object({
        /** Prénom ou initiale uniquement. Texte reformulé, jamais inventé. */
        author: z.string(),
        rating: z.number().min(1).max(5),
        text: z.string(),
        source: z.string(),
      }),
    )
    .default([]),
  order: z
    .object({
      enabled: z.boolean().default(false),
      /** Phrase ajoutée au message WhatsApp (ex. « Livraison à préciser. »). */
      note: z.string().optional(),
    })
    .default({ enabled: false }),
  /** Provenance de chaque information : obligatoire pour une maquette de prospect. */
  sources: z
    .array(z.object({ label: z.string(), url, consultedAt: isoDate }))
    .min(1),
  demo: z.object({
    /** Mention de bas de page (maquette non officielle, auteur, origine des photos). */
    credit: z.string().min(1),
    /** Vrai tant que le site n'est pas validé par l'établissement : ajoute noindex. */
    noindex: z.boolean().default(true),
  }),
});

export type Business = z.infer<typeof businessSchema>;
export type MenuItem = Business['menu'][number]['items'][number];

function load(): Business & { phones: BeninPhone[]; whatsapp: BeninPhone } {
  const parsed = businessSchema.safeParse(raw);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `  - ${i.path.join('.') || '(racine)'} : ${i.message}`).join('\n');
    throw new Error(`src/data/business.json invalide :\n${issues}`);
  }
  const data = parsed.data;
  const phones = data.contact.phones.map(parseBeninPhone);
  const whatsapp = data.contact.whatsapp ? parseBeninPhone(data.contact.whatsapp) : phones[0]!;
  return { ...data, phones, whatsapp };
}

export const business = load();
