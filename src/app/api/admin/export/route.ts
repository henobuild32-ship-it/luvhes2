import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { fail, requireAuth } from '@/lib/api-utils'
import { EXPORTABLE } from '@/lib/resources'

export const dynamic = 'force-dynamic'

type Row = Record<string, unknown>

// Colonnes CSV explicites (libellés français) — aucune donnée secrète
// (les hachages de mots de passe ne sont jamais exportés).
const COLUMNS: Record<string, { header: string; get: (r: Row) => string }[]> = {
  projets: [
    { header: 'Titre', get: (r) => String(r.title ?? '') },
    { header: 'Catégorie', get: (r) => String(r.category ?? '') },
    { header: 'Localisation', get: (r) => String(r.location ?? '') },
    { header: 'Statut', get: (r) => String(r.status ?? '') },
    { header: 'Avancement (%)', get: (r) => String(r.progress ?? '') },
    { header: 'Budget', get: (r) => String(r.budget ?? '') },
    { header: 'Début', get: (r) => fmtDate(r.startDate) },
    { header: 'Fin prévue', get: (r) => fmtDate(r.endDate) },
    { header: 'Partenaires', get: (r) => String(r.partners ?? '') },
    { header: 'Description', get: (r) => String(r.description ?? '') },
  ],
  activites: [
    { header: 'Titre', get: (r) => String(r.title ?? '') },
    { header: 'Date', get: (r) => fmtDate(r.date) },
    { header: 'Lieu', get: (r) => String(r.location ?? '') },
    { header: 'Résumé', get: (r) => String(r.summary ?? '') },
    { header: 'Personnes concernées', get: (r) => String(r.people ?? '') },
    { header: 'Résultats', get: (r) => String(r.results ?? '') },
  ],
  beneficiaires: [
    { header: 'Nom complet', get: (r) => String(r.fullName ?? '') },
    { header: 'Sexe', get: (r) => String(r.sex ?? '') },
    { header: 'Date de naissance', get: (r) => fmtDate(r.birthDate) },
    { header: 'Téléphone', get: (r) => String(r.phone ?? '') },
    { header: 'Localisation', get: (r) => String(r.location ?? '') },
    { header: 'Catégorie d’assistance', get: (r) => String(r.category ?? '') },
    { header: 'Inscrit le', get: (r) => fmtDate(r.registeredAt) },
    { header: 'Observations', get: (r) => String(r.notes ?? '') },
  ],
  benevoles: [
    { header: 'Nom', get: (r) => String(r.lastName ?? '') },
    { header: 'Postnom', get: (r) => String(r.postName ?? '') },
    { header: 'Prénom', get: (r) => String(r.firstName ?? '') },
    { header: 'Sexe', get: (r) => String(r.sex ?? '') },
    { header: 'Téléphone', get: (r) => String(r.phone ?? '') },
    { header: 'E-mail', get: (r) => String(r.email ?? '') },
    { header: 'Profession', get: (r) => String(r.profession ?? '') },
    { header: 'Compétences', get: (r) => String(r.skills ?? '') },
    { header: 'Domaine souhaité', get: (r) => String(r.desiredDomain ?? '') },
    { header: 'Disponibilité', get: (r) => String(r.availability ?? '') },
    { header: 'Statut', get: (r) => String(r.status ?? '') },
    { header: 'Reçue le', get: (r) => fmtDate(r.createdAt) },
  ],
  dons: [
    { header: 'Donateur', get: (r) => String(r.donorName ?? '') },
    { header: 'Contact', get: (r) => String(r.donorContact ?? '') },
    { header: 'Montant', get: (r) => String(r.amount ?? '') },
    { header: 'Devise', get: (r) => String(r.currency ?? '') },
    { header: 'Méthode', get: (r) => String(r.method ?? '') },
    { header: 'Date', get: (r) => fmtDate(r.date) },
    { header: 'Statut', get: (r) => String(r.status ?? '') },
    { header: 'Note', get: (r) => String(r.note ?? '') },
  ],
  partenaires: [
    { header: 'Nom', get: (r) => String(r.name ?? '') },
    { header: 'Type', get: (r) => String(r.type ?? '') },
    { header: 'Site web', get: (r) => String(r.website ?? '') },
    { header: 'Présentation', get: (r) => String(r.description ?? '') },
  ],
  publications: [
    { header: 'Titre', get: (r) => String(r.title ?? '') },
    { header: 'Type', get: (r) => String(r.type ?? '') },
    { header: 'Résumé', get: (r) => String(r.excerpt ?? '') },
    { header: 'Contenu', get: (r) => String(r.content ?? '') },
    { header: 'Créée le', get: (r) => fmtDate(r.createdAt) },
  ],
  galerie: [
    { header: 'Titre', get: (r) => String(r.title ?? '') },
    { header: 'Album', get: (r) => String(r.album ?? '') },
    { header: 'Type de média', get: (r) => String(r.mediaType ?? '') },
    { header: 'Légende', get: (r) => String(r.caption ?? '') },
    { header: 'URL', get: (r) => String(r.url ?? '') },
  ],
  messages: [
    { header: 'Nom', get: (r) => String(r.name ?? '') },
    { header: 'E-mail', get: (r) => String(r.email ?? '') },
    { header: 'Téléphone', get: (r) => String(r.phone ?? '') },
    { header: 'Sujet', get: (r) => String(r.subject ?? '') },
    { header: 'Message', get: (r) => String(r.message ?? '') },
    { header: 'Lu', get: (r) => (r.read ? 'Oui' : 'Non') },
    { header: 'Reçu le', get: (r) => fmtDate(r.createdAt) },
  ],
  utilisateurs: [
    { header: 'Nom', get: (r) => String(r.name ?? '') },
    { header: 'E-mail', get: (r) => String(r.email ?? '') },
    { header: 'Rôle', get: (r) => String(r.role ?? '') },
    { header: 'Actif', get: (r) => (r.active ? 'Oui' : 'Non') },
    { header: 'Dernière connexion', get: (r) => fmtDate(r.lastLoginAt) },
  ],
}

function fmtDate(v: unknown): string {
  if (!v) return ''
  const d = new Date(String(v))
  return isNaN(d.getTime()) ? '' : d.toLocaleDateString('fr-FR')
}

function csvCell(v: string): string {
  const s = v.replace(/\r?\n/g, ' ').replace(/"/g, '""')
  return `"${s}"`
}

// Export CSV (compatible Excel : séparateur ";" + BOM UTF-8).
export async function GET(req: NextRequest) {
  const url = new URL(req.url)
  const type = url.searchParams.get('type') || ''
  const entry = EXPORTABLE[type]
  if (!entry) return fail('Type d’export inconnu.')

  const auth = await requireAuth(entry.permission, req)
  if (!auth.ok) return auth.res

  const delegate = (db as unknown as Record<string, { findMany: (a?: unknown) => Promise<Row[]> }>)[
    entry.model
  ]
  if (!delegate) return fail('Ressource indisponible.', 500)

  const rows = await delegate.findMany({ orderBy: { createdAt: 'desc' } as never })
  const cols = COLUMNS[type] || []

  const lines = [cols.map((c) => csvCell(c.header)).join(';')]
  for (const row of rows) {
    lines.push(cols.map((c) => csvCell(c.get(row))).join(';'))
  }

  const csv = '\uFEFF' + lines.join('\r\n')
  const date = new Date().toISOString().slice(0, 10)
  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="luvhes-${type}-${date}.csv"`,
    },
  })
}

