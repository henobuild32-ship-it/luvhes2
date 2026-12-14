// ============================================================
// Registre des ressources administrables (côté serveur)
// Chaque ressource : délégue Prisma, clé de permission, champs
// de recherche, filtres autorisés et validation zod.
// ============================================================
import { z } from 'zod'

export type ResourceDef = {
  model: string
  permission: string
  searchFields: string[]
  filters?: Record<string, 'string' | 'number'>
  defaultOrder: Array<Record<string, 'asc' | 'desc'>>
  create?: z.ZodTypeAny
  update?: z.ZodTypeAny
}

// '' → null (permet d'effacer une date), sinon conversion en Date
const dateStr = z
  .preprocess((v) => (v === '' || v === undefined ? null : v), z.coerce.date().nullable().optional())

const mediaArray = z
  .array(z.string().max(2000))
  .max(20)
  .optional()
  .transform((v) => (v ? JSON.stringify(v) : '[]'))

// Accepte true/'true'/1 mais refuse "false" (contrairement à coerce.boolean)
const boolish = z
  .preprocess((v) => v === true || v === 'true' || v === 1 || v === '1', z.boolean())
const published = boolish.default(true)
const boolOpt = boolish.optional()

// '' → null pour les nombres optionnels
const numOpt = (schema: z.ZodTypeAny) =>
  z.preprocess((v) => (v === '' || v === undefined ? null : v), schema.nullable().optional())

export const RESOURCE_DEFS: Record<string, ResourceDef> = {
  team: {
    model: 'teamMember',
    permission: 'team',
    searchFields: ['name', 'role'],
    defaultOrder: [{ order: 'asc' }],
    create: z.object({
      name: z.string().min(2).max(120),
      role: z.string().min(2).max(120),
      level: z.coerce.number().int().min(1).max(5).default(1),
      photo: z.string().max(2000).nullable().optional(),
      bio: z.string().max(2000).nullable().optional(),
      order: z.coerce.number().int().default(0),
      published,
    }),
    update: z.object({
      name: z.string().min(2).max(120).optional(),
      role: z.string().min(2).max(120).optional(),
      level: z.coerce.number().int().min(1).max(5).optional(),
      photo: z.string().max(2000).nullable().optional(),
      bio: z.string().max(2000).nullable().optional(),
      order: z.coerce.number().int().optional(),
      published: boolOpt,
    }),
  },
  domains: {
    model: 'domain',
    permission: 'domains',
    searchFields: ['title', 'description'],
    defaultOrder: [{ order: 'asc' }],
    create: z.object({
      title: z.string().min(2).max(150),
      description: z.string().min(2).max(3000),
      icon: z.string().max(60).default('HeartHandshake'),
      color: z.string().max(20).default('#c8102e'),
      order: z.coerce.number().int().default(0),
      published,
    }),
    update: z.object({
      title: z.string().min(2).max(150).optional(),
      description: z.string().min(2).max(3000).optional(),
      icon: z.string().max(60).optional(),
      color: z.string().max(20).optional(),
      order: z.coerce.number().int().optional(),
      published: boolOpt,
    }),
  },
  projects: {
    model: 'project',
    permission: 'projects',
    searchFields: ['title', 'description', 'location', 'category'],
    filters: { status: 'string' },
    defaultOrder: [{ createdAt: 'desc' }],
    create: z.object({
      title: z.string().min(2).max(200),
      description: z.string().min(2).max(8000),
      objectives: z.string().max(5000).nullable().optional(),
      category: z.string().max(150).nullable().optional(),
      location: z.string().max(150).nullable().optional(),
      startDate: dateStr,
      endDate: dateStr,
      budget: numOpt(z.coerce.number().min(0)),
      progress: z.coerce.number().int().min(0).max(100).default(0),
      partners: z.string().max(2000).nullable().optional(),
      status: z.enum(['PREPARATION', 'EN_COURS', 'TERMINE', 'SUSPENDU']).default('PREPARATION'),
      images: mediaArray,
      published,
    }),
    update: z.object({
      title: z.string().min(2).max(200).optional(),
      description: z.string().min(2).max(8000).optional(),
      objectives: z.string().max(5000).nullable().optional(),
      category: z.string().max(150).nullable().optional(),
      location: z.string().max(150).nullable().optional(),
      startDate: dateStr,
      endDate: dateStr,
      budget: numOpt(z.coerce.number().min(0)),
      progress: z.coerce.number().int().min(0).max(100).optional(),
      partners: z.string().max(2000).nullable().optional(),
      status: z.enum(['PREPARATION', 'EN_COURS', 'TERMINE', 'SUSPENDU']).optional(),
      images: mediaArray,
      published: boolOpt,
    }),
  },
  activities: {
    model: 'activity',
    permission: 'activities',
    searchFields: ['title', 'summary', 'location'],
    defaultOrder: [{ date: 'desc' }],
    create: z.object({
      title: z.string().min(2).max(200),
      date: z.coerce.date(),
      location: z.string().max(150).nullable().optional(),
      summary: z.string().min(5).max(8000),
      people: z.string().max(2000).nullable().optional(),
      results: z.string().max(5000).nullable().optional(),
      images: mediaArray,
      published,
    }),
    update: z.object({
      title: z.string().min(2).max(200).optional(),
      date: z.coerce.date().optional(),
      location: z.string().max(150).nullable().optional(),
      summary: z.string().min(5).max(8000).optional(),
      people: z.string().max(2000).nullable().optional(),
      results: z.string().max(5000).nullable().optional(),
      images: mediaArray,
      published: boolOpt,
    }),
  },
  beneficiaries: {
    model: 'beneficiary',
    permission: 'beneficiaries',
    searchFields: ['fullName', 'location', 'category'],
    filters: { category: 'string', sex: 'string' },
    defaultOrder: [{ registeredAt: 'desc' }],
    create: z.object({
      fullName: z.string().min(2).max(150),
      sex: z.enum(['F', 'M']).default('F'),
      birthDate: dateStr,
      address: z.string().max(300).nullable().optional(),
      phone: z.string().max(60).nullable().optional(),
      location: z.string().max(150).nullable().optional(),
      category: z.string().min(2).max(120),
      registeredAt: dateStr,
      notes: z.string().max(3000).nullable().optional(),
    }),
    update: z.object({
      fullName: z.string().min(2).max(150).optional(),
      sex: z.enum(['F', 'M']).optional(),
      birthDate: dateStr,
      address: z.string().max(300).nullable().optional(),
      phone: z.string().max(60).nullable().optional(),
      location: z.string().max(150).nullable().optional(),
      category: z.string().min(2).max(120).optional(),
      registeredAt: dateStr,
      notes: z.string().max(3000).nullable().optional(),
    }),
  },
  volunteers: {
    model: 'volunteer',
    permission: 'volunteers',
    searchFields: ['lastName', 'firstName', 'postName', 'profession', 'email'],
    filters: { status: 'string' },
    defaultOrder: [{ createdAt: 'desc' }],
    create: z.object({
      lastName: z.string().min(2).max(100),
      postName: z.string().max(100).nullable().optional(),
      firstName: z.string().min(2).max(100),
      sex: z.enum(['F', 'M']).default('F'),
      birthDate: dateStr,
      address: z.string().max(300).nullable().optional(),
      phone: z.string().min(6).max(60),
      email: z.string().email().max(200).nullable().optional(),
      profession: z.string().max(150).nullable().optional(),
      skills: z.string().max(2000).nullable().optional(),
      desiredDomain: z.string().max(150).nullable().optional(),
      availability: z.string().max(200).nullable().optional(),
      message: z.string().max(5000).nullable().optional(),
      cvFile: z.string().max(2000).nullable().optional(),
      status: z.enum(['EN_ATTENTE', 'APPROUVEE', 'REJETEE']).default('EN_ATTENTE'),
    }),
    update: z.object({
      lastName: z.string().min(2).max(100).optional(),
      postName: z.string().max(100).nullable().optional(),
      firstName: z.string().min(2).max(100).optional(),
      sex: z.enum(['F', 'M']).optional(),
      birthDate: dateStr,
      address: z.string().max(300).nullable().optional(),
      phone: z.string().min(6).max(60).optional(),
      email: z.string().email().max(200).nullable().optional(),
      profession: z.string().max(150).nullable().optional(),
      skills: z.string().max(2000).nullable().optional(),
      desiredDomain: z.string().max(150).nullable().optional(),
      availability: z.string().max(200).nullable().optional(),
      message: z.string().max(5000).nullable().optional(),
      cvFile: z.string().max(2000).nullable().optional(),
      status: z.enum(['EN_ATTENTE', 'APPROUVEE', 'REJETEE']).optional(),
    }),
  },
  partners: {
    model: 'partner',
    permission: 'partners',
    searchFields: ['name', 'description', 'type'],
    filters: { type: 'string' },
    defaultOrder: [{ order: 'asc' }],
    create: z.object({
      name: z.string().min(2).max(150),
      logo: z.string().max(2000).nullable().optional(),
      description: z.string().max(2000).nullable().optional(),
      website: z.string().max(300).nullable().optional(),
      type: z.enum(['INSTITUTIONNEL', 'TECHNIQUE', 'FINANCIER']).default('TECHNIQUE'),
      order: z.coerce.number().int().default(0),
      published,
    }),
    update: z.object({
      name: z.string().min(2).max(150).optional(),
      logo: z.string().max(2000).nullable().optional(),
      description: z.string().max(2000).nullable().optional(),
      website: z.string().max(300).nullable().optional(),
      type: z.enum(['INSTITUTIONNEL', 'TECHNIQUE', 'FINANCIER']).optional(),
      order: z.coerce.number().int().optional(),
      published: boolOpt,
    }),
  },
  donations: {
    model: 'donation',
    permission: 'donations',
    searchFields: ['donorName', 'note'],
    filters: { status: 'string', method: 'string' },
    defaultOrder: [{ date: 'desc' }],
    create: z.object({
      donorName: z.string().min(2).max(150),
      donorContact: z.string().max(200).nullable().optional(),
      amount: z.coerce.number().positive().max(10_000_000),
      currency: z.enum(['USD', 'CDF', 'EUR']).default('USD'),
      method: z.enum(['VIREMENT', 'ESPECES', 'MOBILE', 'MPESA', 'AIRTEL', 'ORANGE', 'AUTRE']).default('VIREMENT'),
      date: z.coerce.date().default(() => new Date()),
      status: z.enum(['EN_ATTENTE', 'VERIFIE', 'REJETE']).default('EN_ATTENTE'),
      note: z.string().max(2000).nullable().optional(),
    }),
    update: z.object({
      donorName: z.string().min(2).max(150).optional(),
      donorContact: z.string().max(200).nullable().optional(),
      amount: z.coerce.number().positive().max(10_000_000).optional(),
      currency: z.enum(['USD', 'CDF', 'EUR']).optional(),
      method: z.enum(['VIREMENT', 'ESPECES', 'MOBILE', 'MPESA', 'AIRTEL', 'ORANGE', 'AUTRE']).optional(),
      date: z.coerce.date().optional(),
      status: z.enum(['EN_ATTENTE', 'VERIFIE', 'REJETE']).optional(),
      note: z.string().max(2000).nullable().optional(),
    }),
  },
  publications: {
    model: 'publication',
    permission: 'publications',
    searchFields: ['title', 'content', 'excerpt'],
    filters: { type: 'string' },
    defaultOrder: [{ createdAt: 'desc' }],
    create: z.object({
      title: z.string().min(2).max(200),
      type: z.enum(['ACTUALITE', 'COMMUNIQUE', 'RAPPORT', 'ANNONCE', 'EVENEMENT', 'TEMOIGNAGE']).default('ACTUALITE'),
      excerpt: z.string().max(500).nullable().optional(),
      content: z.string().min(2).max(30000),
      images: mediaArray,
      documents: mediaArray,
      published,
    }),
    update: z.object({
      title: z.string().min(2).max(200).optional(),
      type: z.enum(['ACTUALITE', 'COMMUNIQUE', 'RAPPORT', 'ANNONCE', 'EVENEMENT', 'TEMOIGNAGE']).optional(),
      excerpt: z.string().max(500).nullable().optional(),
      content: z.string().min(2).max(30000).optional(),
      images: mediaArray,
      documents: mediaArray,
      published: boolOpt,
    }),
  },
  gallery: {
    model: 'galleryItem',
    permission: 'gallery',
    searchFields: ['title', 'caption', 'album'],
    filters: { album: 'string', mediaType: 'string' },
    defaultOrder: [{ order: 'asc' }],
    create: z.object({
      title: z.string().min(1).max(200),
      caption: z.string().max(1000).nullable().optional(),
      album: z.string().min(1).max(100).default('Terrain'),
      mediaType: z.enum(['IMAGE', 'VIDEO']).default('IMAGE'),
      url: z.string().min(1).max(2000),
      order: z.coerce.number().int().default(0),
      published,
    }),
    update: z.object({
      title: z.string().min(1).max(200).optional(),
      caption: z.string().max(1000).nullable().optional(),
      album: z.string().min(1).max(100).optional(),
      mediaType: z.enum(['IMAGE', 'VIDEO']).optional(),
      url: z.string().min(1).max(2000).optional(),
      order: z.coerce.number().int().optional(),
      published: boolOpt,
    }),
  },
  events: {
    model: 'event',
    permission: 'events',
    searchFields: ['title', 'description', 'location'],
    defaultOrder: [{ startDate: 'desc' }],
    create: z.object({
      title: z.string().min(2).max(200),
      description: z.string().max(5000).nullable().optional(),
      location: z.string().max(150).nullable().optional(),
      startDate: z.coerce.date(),
      endDate: dateStr,
      published,
    }),
    update: z.object({
      title: z.string().min(2).max(200).optional(),
      description: z.string().max(5000).nullable().optional(),
      location: z.string().max(150).nullable().optional(),
      startDate: z.coerce.date().optional(),
      endDate: dateStr,
      published: boolOpt,
    }),
  },
  documents: {
    model: 'document',
    permission: 'documents',
    searchFields: ['title', 'description', 'category'],
    filters: { category: 'string' },
    defaultOrder: [{ createdAt: 'desc' }],
    create: z.object({
      title: z.string().min(2).max(200),
      description: z.string().max(2000).nullable().optional(),
      file: z.string().min(1).max(2000),
      category: z.string().max(100).nullable().optional(),
      published,
    }),
    update: z.object({
      title: z.string().min(2).max(200).optional(),
      description: z.string().max(2000).nullable().optional(),
      file: z.string().min(1).max(2000).optional(),
      category: z.string().max(100).nullable().optional(),
      published: boolOpt,
    }),
  },
  messages: {
    model: 'contactMessage',
    permission: 'messages',
    searchFields: ['name', 'email', 'subject', 'message'],
    filters: { read: 'string' },
    defaultOrder: [{ createdAt: 'desc' }],
    update: z.object({ read: boolOpt }),
  },
}

/** Ressources lisibles publiquement (uniquement les éléments publiés). */
export const PUBLIC_RESOURCES: Record<string, string> = {
  domains: 'domain',
  projects: 'project',
  activities: 'activity',
  publications: 'publication',
  gallery: 'galleryItem',
  partners: 'partner',
  team: 'teamMember',
  events: 'event',
  documents: 'document',
}

/** Ressources exportables en CSV. */
export const EXPORTABLE: Record<string, { model: string; permission: string }> = {
  projets: { model: 'project', permission: 'projects' },
  activites: { model: 'activity', permission: 'activities' },
  beneficiaires: { model: 'beneficiary', permission: 'beneficiaries' },
  benevoles: { model: 'volunteer', permission: 'volunteers' },
  dons: { model: 'donation', permission: 'donations' },
  partenaires: { model: 'partner', permission: 'partners' },
  publications: { model: 'publication', permission: 'publications' },
  galerie: { model: 'galleryItem', permission: 'gallery' },
  messages: { model: 'contactMessage', permission: 'messages' },
  utilisateurs: { model: 'user', permission: 'users' },
}
