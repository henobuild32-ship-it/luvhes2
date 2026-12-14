import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import {
  getSettings,
  fetchPageInfo,
  exchangeLongLivedPageToken,
  syncFacebook,
} from '@/lib/facebook'
import { fail, readJson, requireAuth } from '@/lib/api-utils'

export const dynamic = 'force-dynamic'

/** État de la configuration Facebook (session admin requise). */
export async function GET(req: NextRequest) {
  const auth = await requireAuth('facebook', req)
  if (!auth.ok) return auth.res

  const s = await getSettings()
  return NextResponse.json({
    ok: true,
    config: {
      facebookPageId: s.facebookPageId || '',
      facebookPageName: s.facebookPageName || '',
      facebookUsername: s.facebookUsername || '',
      facebookAppId: s.facebookAppId || '',
      facebookAppSecret: s.facebookAppSecret ? '********' : '',
      hasToken: Boolean(s.facebookToken),
      tokenType: s.facebookTokenType || '',
      tokenExp: s.facebookTokenExp ? s.facebookTokenExp.toISOString() : null,
      lastSyncAt: s.lastSyncAt ? s.lastSyncAt.toISOString() : null,
      lastSyncStatus: s.lastSyncStatus,
      lastSyncError: s.lastSyncError,
    },
  })
}

/** Actions admin : save (connexion page), test, sync, disconnect. */
export async function POST(req: NextRequest) {
  const auth = await requireAuth('facebook', req)
  if (!auth.ok) return auth.res

  const body = await readJson<Record<string, unknown>>(req)
  if (!body) return fail('Requête invalide.')
  const action = String(body.action || '')

  // ---- Test rapide d'une combinaison Page ID + Token avant enregistrement
  if (action === 'test') {
    const pageId = String(body.pageId || '').trim()
    const token = String(body.token || '').trim()
    if (!pageId || !token) {
      return fail('Renseignez l’ID de la page et le token d’accès.')
    }
    const info = await fetchPageInfo(pageId, token)
    if (!info.ok) return NextResponse.json({ ok: false, error: info.error })
    return NextResponse.json({ ok: true, name: info.name, username: info.username, id: info.id })
  }

  // ---- Enregistrement de la connexion Facebook (+ échange token longue durée)
  if (action === 'save') {
    const pageId = String(body.pageId || '').trim()
    let token = String(body.token || '').trim()
    const appId = String(body.appId || '').trim() || null
    const appSecret = String(body.appSecret || '').trim() || null
    const keepExistingSecret = appSecret === '********'
    if (!pageId || !token) {
      return fail('Renseignez l’ID de la page et le token d’accès.')
    }

    // Si App ID + Secret fournis et que le token semble courte durée, on tente l'échange
    let tokenType = 'page'
    let tokenExp: Date | null = null
    if (appId && appSecret && !keepExistingSecret) {
      const ex = await exchangeLongLivedPageToken(token, appId, appSecret, pageId)
      if (ex.ok && ex.token) {
        token = ex.token
        tokenType = 'long'
        // Token utilisateur/page longue durée : ~60 jours
        tokenExp = new Date(Date.now() + 60 * 24 * 3600 * 1000)
      } else if (body.exchangeIfPossible === true) {
        return fail(`Échange de token échoué : ${ex.error}`)
      }
    }

    const info = await fetchPageInfo(pageId, token)
    if (!info.ok) {
      return fail(`Connexion impossible : ${info.error}`)
    }

    await db.settings.update({
      where: { id: 'main' },
      data: {
        facebookPageId: pageId,
        facebookToken: token,
        facebookTokenType: tokenType,
        facebookTokenExp: tokenExp,
        facebookAppId: appId,
        facebookAppSecret: keepExistingSecret ? undefined : appSecret,
        facebookPageName: info.name || null,
        facebookUsername: info.username || null,
      },
    })

    const sync = await syncFacebook(true)
    return NextResponse.json({
      ok: true,
      pageName: info.name,
      username: info.username,
      tokenType,
      synced: sync.synced,
      syncError: sync.error || null,
    })
  }

  // ---- Synchronisation manuelle
  if (action === 'sync') {
    const res = await syncFacebook(true)
    return NextResponse.json(res)
  }

  // ---- Déconnexion de la page Facebook
  if (action === 'disconnect') {
    await db.settings.update({
      where: { id: 'main' },
      data: {
        facebookPageId: null,
        facebookToken: null,
        facebookTokenType: null,
        facebookTokenExp: null,
        facebookPageName: null,
        facebookUsername: null,
      },
    })
    return NextResponse.json({ ok: true })
  }

  return fail('Action inconnue.')
}
