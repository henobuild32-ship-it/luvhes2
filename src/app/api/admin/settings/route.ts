import { NextRequest } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { fail, ok, readJson, requireAuth } from '@/lib/api-utils'
import { getSettings } from '@/lib/facebook'

export const dynamic = 'force-dynamic'

const updateSchema = z.object({
  donationCurrency: z.enum(['USD', 'CDF', 'EUR']).optional(),
  donationMessage: z.string().max(4000).nullable().optional(),
  mapEmbedUrl: z.string().max(2000).nullable().optional(),
})

// Paramètres publics du site (dons, carte...) — admin.
export async function GET(req: NextRequest) {
  const auth = await requireAuth('settings', req)
  if (!auth.ok) return auth.res

  const s = await getSettings()
  return ok({
    settings: {
      donationCurrency: s.donationCurrency,
      donationMessage: s.donationMessage,
      mapEmbedUrl: s.mapEmbedUrl,
    },
  })
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAuth('settings', req)
  if (!auth.ok) return auth.res

  const body = await readJson<Record<string, unknown>>(req)
  if (!body) return fail('Requête invalide.')

  const parsed = updateSchema.safeParse(body)
  if (!parsed.success) {
    const first = parsed.error.issues[0]
    return fail(`Donnée invalide (${first.path.join('.') || 'champ'}) : ${first.message}`)
  }

  await db.settings.update({ where: { id: 'main' }, data: parsed.data })
  return ok({ saved: true })
}
