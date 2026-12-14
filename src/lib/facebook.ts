import { db } from '@/lib/db'

export const GRAPH_VERSION = 'v21.0'
export const GRAPH_BASE = `https://graph.facebook.com/${GRAPH_VERSION}`

export type Settings = {
  id: string
  facebookPageId: string | null
  facebookPageName: string | null
  facebookUsername: string | null
  facebookToken: string | null
  facebookTokenType: string | null
  facebookTokenExp: Date | null
  facebookAppId: string | null
  facebookAppSecret: string | null
  lastSyncAt: Date | null
  lastSyncStatus: string | null
  lastSyncError: string | null
  // Configuration générale (dons, carte…)
  donationGoal: number
  donationCurrency: string
  donationMessage: string | null
  mapEmbedUrl: string | null
  updatedAt: Date
}

export async function getSettings(): Promise<Settings> {
  let s = await db.settings.findUnique({ where: { id: 'main' } })
  if (!s) {
    s = await db.settings.create({ data: { id: 'main' } })
  }
  return s
}

export function isConfigured(s: Settings): boolean {
  return Boolean(s.facebookPageId && s.facebookToken)
}

/** Vérifie la validité du token et renvoie les infos de la page. */
export async function fetchPageInfo(
  pageId: string,
  token: string,
): Promise<{ ok: boolean; id?: string; name?: string; username?: string; error?: string }> {
  try {
    const res = await fetch(
      `${GRAPH_BASE}/${encodeURIComponent(pageId)}?fields=id,name,username&access_token=${encodeURIComponent(token)}`,
      { cache: 'no-store' },
    )
    const json = await res.json()
    if (json.error) return { ok: false, error: json.error.message || 'Erreur Graph API' }
    return { ok: true, id: json.id, name: json.name, username: json.username }
  } catch {
    return { ok: false, error: 'Impossible de joindre graph.facebook.com' }
  }
}

/** Échange un token courte durée contre un token de page longue durée (~60 jours). */
export async function exchangeLongLivedPageToken(
  shortToken: string,
  appId: string | null | undefined,
  appSecret: string | null | undefined,
  pageId: string | null | undefined,
): Promise<{ ok: boolean; token?: string; expiresAt?: Date; error?: string }> {
  if (!appId || !appSecret) {
    return { ok: false, error: "App ID / App Secret requis pour l'échange automatique (sinon utilisez un token de page longue durée)." }
  }
  try {
    // 1) token utilisateur longue durée
    const url =
      `${GRAPH_BASE}/oauth/access_token?grant_type=fb_exchange_token` +
      `&client_id=${encodeURIComponent(appId)}` +
      `&client_secret=${encodeURIComponent(appSecret)}` +
      `&fb_exchange_token=${encodeURIComponent(shortToken)}`
    const res = await fetch(url, { cache: 'no-store' })
    const json = await res.json()
    if (json.error) return { ok: false, error: json.error.message }
    const userToken: string = json.access_token

    if (pageId) {
      // 2) token de la page via /me/accounts
      const res2 = await fetch(
        `${GRAPH_BASE}/me/accounts?access_token=${encodeURIComponent(userToken)}`,
        { cache: 'no-store' },
      )
      const json2 = await res2.json()
      if (json2.error) return { ok: false, error: json2.error.message }
      const page = (json2.data || []).find((p: { id: string }) => p.id === pageId)
      if (!page) return { ok: false, error: `La page ${pageId} n'apparaît pas dans /me/accounts (droits manquants ?).` }
      return { ok: true, token: page.access_token }
    }
    return { ok: true, token: userToken }
  } catch {
    return { ok: false, error: 'Échec de la connexion à graph.facebook.com' }
  }
}

type GraphMedia = { picture?: string; source?: string }
type GraphAttachment = {
  media_type?: string
  type?: string
  title?: string
  media?: GraphMedia
  subattachments?: { data?: GraphMedia[] }
}
type GraphPost = {
  id: string
  message?: string
  story?: string
  created_time: string
  permalink_url?: string
  type?: string
  full_picture?: string
  attachments?: { data?: GraphAttachment[] }
}

export type SyncResult = {
  ok: boolean
  synced: number
  skipped?: boolean
  pageName?: string
  error?: string
}

/** Synchronise les publications de la page Facebook vers la base de données du site. */
export async function syncFacebook(force = false): Promise<SyncResult> {
  const s = await getSettings()
  if (!isConfigured(s)) {
    return { ok: false, skipped: true, synced: 0, error: 'Page Facebook non connectée (voir Administration).' }
  }
  const pageId = s.facebookPageId as string
  const token = s.facebookToken as string

  const fields = [
    'id',
    'message',
    'story',
    'created_time',
    'permalink_url',
    'type',
    'full_picture',
    'attachments{media_type,type,title,media{picture,source},subattachments{media{picture,source}}}',
  ].join(',')

  try {
    const res = await fetch(
      `${GRAPH_BASE}/${encodeURIComponent(pageId)}/posts?fields=${encodeURIComponent(fields)}&limit=50&locale=fr_FR&access_token=${encodeURIComponent(token)}`,
      { cache: 'no-store' },
    )
    const json = await res.json()
    if (json.error) {
      const msg = json.error.message || 'Erreur Graph API'
      await db.settings.update({ where: { id: 'main' }, data: { lastSyncAt: new Date(), lastSyncStatus: 'error', lastSyncError: msg } })
      return { ok: false, synced: 0, error: msg }
    }

    const posts: GraphPost[] = json.data || []
    let synced = 0

    for (const p of posts) {
      const att: GraphAttachment | undefined = p.attachments?.data?.[0]
      const mediaType = att?.media_type || (p.type === 'photo' ? 'photo' : p.type === 'video' ? 'video' : 'none')

      // Rassemble toutes les URLs de médias (photo principale + album)
      const urls: string[] = []
      if (att?.media?.picture) urls.push(att.media.picture)
      if (att?.subattachments?.data) {
        for (const sub of att.subattachments.data) {
          if (sub.picture && !urls.includes(sub.picture)) urls.push(sub.picture)
        }
      }
      if (urls.length === 0 && p.full_picture) urls.push(p.full_picture)

      const videoUrl = att?.media?.source || (p.type === 'video' ? p.full_picture : undefined) || null

      await db.facebookPost.upsert({
        where: { id: p.id },
        create: {
          id: p.id,
          message: p.message || p.story || null,
          createdAt: new Date(p.created_time),
          permalink: p.permalink_url || null,
          postType: p.type || null,
          mediaType,
          thumbnail: p.full_picture || att?.media?.picture || null,
          mediaUrls: JSON.stringify(urls),
          videoUrl: videoUrl ?? null,
          rawJson: JSON.stringify(p).slice(0, 20000),
        },
        update: {
          message: p.message || p.story || null,
          createdAt: new Date(p.created_time),
          permalink: p.permalink_url || null,
          postType: p.type || null,
          mediaType,
          thumbnail: p.full_picture || att?.media?.picture || null,
          mediaUrls: JSON.stringify(urls),
          videoUrl: videoUrl ?? null,
        },
      })
      synced++
    }

    // Supprime les publications qui n'existent plus sur Facebook (max 200 conservées côté site)
    if (posts.length > 0) {
      const ids = posts.map((p) => p.id)
      await db.facebookPost.deleteMany({ where: { id: { notIn: ids } } })
    }

    await db.settings.update({
      where: { id: 'main' },
      data: { lastSyncAt: new Date(), lastSyncStatus: 'ok', lastSyncError: null },
    })
    return { ok: true, synced, pageName: s.facebookPageName || undefined }
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Erreur inconnue'
    await db.settings.update({ where: { id: 'main' }, data: { lastSyncAt: new Date(), lastSyncStatus: 'error', lastSyncError: msg } })
    return { ok: false, synced: 0, error: msg }
  }
}

/** Déclenche une synchro si les données sont considérées comme périmées. */
export async function syncIfStale(maxAgeMinutes = 10): Promise<void> {
  const s = await getSettings()
  if (!isConfigured(s)) return
  const stale = !s.lastSyncAt || Date.now() - s.lastSyncAt.getTime() > maxAgeMinutes * 60_000
  if (stale) await syncFacebook(true)
}
